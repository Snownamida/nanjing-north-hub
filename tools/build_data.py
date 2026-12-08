"""把 OpenStreetMap 铁路数据整理成网页用的 data/rail.js。

用法：
  python3 tools/build_data.py            # 用已下载的 tools/osm-rail.json
  python3 tools/build_data.py --fetch    # 先从 Overpass 重新下载

每条“逻辑线路”由一组 OSM way 组成（按名字、状态、位置筛选），
列车路线用这些 way 拼成的图做最短路求出来。
"""
import heapq
import json
import math
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'tools' / 'osm-rail.json'
OUT = ROOT / 'data' / 'rail.js'
BBOX = (32.08, 118.55, 32.28, 118.82)  # 下载范围 s,w,n,e
CLIP = (32.092, 118.555, 32.235, 118.745)  # 输出范围
YIXI_CLIP = (32.092, 118.555, 32.280, 118.800)  # 乙烯专用线一直通到大厂，单独放宽

QUERY = f"""[out:json][timeout:90];
(way["railway"~"^(rail|construction|proposed|disused|abandoned|razed)$"]{BBOX};
 node["railway"~"^(station|halt|junction)$"]{BBOX};);
out geom tags;"""


def fetch():
    data = urllib.parse.urlencode({'data': QUERY}).encode()
    for url in ('https://overpass-api.de/api/interpreter',
                'https://maps.mail.ru/osm/tools/overpass/api/interpreter'):
        try:
            req = urllib.request.Request(url, data, headers={'User-Agent': 'rail-explainer/0.1'})
            body = urllib.request.urlopen(req, timeout=180).read()
            json.loads(body)
            SRC.write_bytes(body)
            print('fetched from', url)
            return
        except Exception as e:  # noqa: BLE001
            print('fail', url, e)
    sys.exit('download failed')


if '--fetch' in sys.argv:
    fetch()

osm = json.loads(SRC.read_text())
ways = [e for e in osm['elements'] if e['type'] == 'way']
stamp = osm.get('osm3s', {}).get('timestamp_osm_base', '')


def pts(w):
    return [(p['lat'], p['lon']) for p in w['geometry']]


def inside(p, box=CLIP):
    return box[0] <= p[0] <= box[2] and box[1] <= p[1] <= box[3]


def name(w): return w['tags'].get('name', '')
def status(w): return w['tags'].get('railway')
def svc(w): return w['tags'].get('service', '')


def mid(w):
    g = pts(w)
    return g[len(g) // 2]


# ---------- 逻辑线路 ----------
def classify(w):
    n, st = name(w), status(w)
    lat, lon = mid(w)
    if svc(w) in ('yard', 'spur', 'crossover', 'siding') and n not in ('乙烯专用线',):
        return None
    if n == '京沪线' and st == 'rail':
        if lon < 118.625:
            return 'jh_w'
        if lat < 32.1415 and lon > 118.694:
            return 'jh_s'
        if lat < 32.1535 and lon > 118.684:
            return 'jh_lc'   # 新林场一带，改造后保留
        return 'jh_mid'
    if n == '京沪线' and st == 'construction':
        return 'jh_new_w' if lon < 118.617 else 'jh_new'
    if n == '宁启线' and st == 'rail':
        if lat >= 32.195:
            return 'nq_ne'
        if lat >= 32.1845 and lon > 118.663:
            return 'nq_mid'
        return 'nq_old_s'
    if n == '宁启线' and st == 'construction':
        return 'nq_new_n' if lat > 32.1716 else 'nq_new_stn'
    if n == '乙烯专用线':
        return 'yixi' if lat < 32.19 else 'yixi_n'
    if n == '林浦线':
        return 'linpu'
    if n == '林浦三线':
        return 'linpu3'
    if n == '林高联络线':
        return 'lingao'
    if n == '永林联络线':
        if lon < 118.664 and lat < 32.186:
            return 'yl_w'
        if lat > 32.1695:
            return 'yl_ne'
        return 'yl_se'
    if n == '毕庄联络线':
        return 'bz'
    if n == '沪渝蓉高速线':
        return 'hsr'
    if n == '宁淮城际线':
        return 'ic'
    if n == '永全线':
        return 'yq'
    return None


groups = {}
way_group = {}
for w in ways:
    g = classify(w)
    if not g:
        continue
    way_group[w['id']] = g
    groups.setdefault(g, []).append(w)


def clip_line(line, box=CLIP):
    """只保留落在输出范围内的连续片段（两端各多留一个点）。"""
    segs, cur = [], []
    for i, p in enumerate(line):
        if inside(p, box):
            if not cur and i > 0:
                cur.append(line[i - 1])
            cur.append(p)
        elif cur:
            cur.append(p)
            segs.append(cur)
            cur = []
    if cur:
        segs.append(cur)
    return [s for s in segs if len(s) > 1]


def r5(p):
    return [round(p[0], 5), round(p[1], 5)]


def dist(a, b):
    return math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 94.3)


def densify(g, step):
    """两个点之间按 step 公里加密，免得只有两个端点的长直线被误判。"""
    out = []
    for a, b in zip(g, g[1:]):
        n = max(1, int(dist(a, b) / step))
        out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
    out.append(g[-1])
    return out


def near_dup(g, kept):
    """双线铁路的两条轨道在 OSM 里是两条 way，贴得很近；画成两条虚线会叠成实线，所以只留一条。"""
    if not kept:
        return False
    samp = densify(g, 0.1)
    samp = samp[::max(1, len(samp) // 20)]
    hit = 0
    for p in samp:
        if any(dist(p, q) < 0.035 for k in kept for q in k):
            hit += 1
    return hit >= 0.9 * len(samp)


lines = {}
for g, ws in groups.items():
    out = []
    kept = []
    for w in sorted(ws, key=lambda w: -len(w['geometry'])):
        if near_dup(pts(w), kept):
            continue
        kept.append(densify(pts(w), 0.02))
        for s in clip_line(pts(w), YIXI_CLIP if g.startswith('yixi') else CLIP):
            out.append([r5(p) for p in s])
    if out:
        lines[g] = out

# ---------- 路线（最短路） ----------
def dist(a, b):
    return math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 94.3)


def graph(allowed):
    adj = {}
    for w in ways:
        if way_group.get(w['id']) not in allowed:
            continue
        g = pts(w)
        for a, b in zip(g, g[1:]):
            d = dist(a, b)
            adj.setdefault(a, []).append((b, d))
            adj.setdefault(b, []).append((a, d))
    # 上下行常是两条互不相连的 way：相距 30 m 以内的点之间补一条“渡线”，让路线能连起来
    cell = {}
    for p in adj:
        cell.setdefault((round(p[0] / 0.0004), round(p[1] / 0.0004)), []).append(p)
    for (ci, cj), ps in cell.items():
        near = [q for di in (-1, 0, 1) for dj in (-1, 0, 1) for q in cell.get((ci + di, cj + dj), [])]
        for p in ps:
            for q in near:
                if q != p and dist(p, q) < 0.03:
                    adj[p].append((q, dist(p, q) + 0.05))
    return adj


def nearest(adj, p):
    return min(adj, key=lambda q: dist(q, p))


def route(allowed, *stops):
    adj = graph(set(allowed))
    path = []
    for s, t in zip(stops, stops[1:]):
        a, b = nearest(adj, s), nearest(adj, t)
        prev, best = {a: None}, {a: 0}
        pq = [(0, a)]
        while pq:
            d, u = heapq.heappop(pq)
            if u == b:
                break
            if d > best[u]:
                continue
            for v, w in adj[u]:
                nd = d + w
                if nd < best.get(v, 1e9):
                    best[v], prev[v] = nd, u
                    heapq.heappush(pq, (nd, v))
        if b not in prev:
            raise SystemExit(f'no path {allowed} {s}->{t}')
        seg = []
        u = b
        while u is not None:
            seg.append(u)
            u = prev[u]
        seg.reverse()
        path += seg if not path else seg[1:]
    clipped = clip_line(path)
    best = max(clipped, key=len)
    return [r5(p) for p in best]


W_END = (32.1376, 118.566)      # 永宁镇以西
S_END = (32.121, 118.7277)      # 往长江大桥
NE_END = (32.2207, 118.7058)    # 往扬州
LC_OLD = (32.1624, 118.6752)
NJB = (32.1676, 118.6578)
GAOLI = (32.152, 118.6097)
BZ = (32.2031, 118.693)
YJL = (32.1714, 118.6796)
PKB = (32.1851, 118.6628)
LC_NEW = (32.1458, 118.6919)

routes = {
    'jh_old': route(['jh_w', 'jh_mid', 'jh_lc', 'jh_s'], W_END, LC_OLD, S_END),
    'nq_old': route(['nq_ne', 'nq_mid', 'nq_old_s', 'jh_mid', 'jh_lc', 'jh_s'], NE_END, (32.1687, 118.6457), LC_OLD, S_END),
    'nq_old_w': route(['nq_ne', 'nq_mid', 'nq_old_s', 'jh_w', 'jh_mid'], NE_END, (32.1687, 118.6457), (32.1618, 118.6461), GAOLI, W_END),
    'detour': route(['jh_w', 'yl_w', 'yl_ne', 'yl_se', 'jh_lc', 'jh_s'], W_END, PKB, YJL, LC_NEW, S_END),
    'nq_tmp': route(['nq_ne', 'nq_new_n', 'yl_ne', 'yl_se', 'jh_lc', 'jh_s', 'bz'], NE_END, BZ, YJL, LC_NEW, S_END),
    'jh_final': route(['jh_w', 'jh_new_w', 'jh_new', 'jh_lc', 'jh_s'], W_END, GAOLI, NJB, LC_NEW, S_END),
    'nq_final': route(['nq_ne', 'nq_new_n', 'nq_new_stn'], NE_END, BZ, YJL, NJB),
    'hsr': route(['hsr'], (32.1697, 118.56), (32.1697, 118.6449), (32.1734, 118.6801), (32.2, 118.70)),
    'linpu': route(['linpu', 'linpu3'], (32.1221, 118.6885), LC_OLD),
    'ic': route(['ic'], (32.17, 118.6158), (32.1685, 118.686), (32.11, 118.76)),
}

# 车站 / 线路所 / 关键点（来自 OSM 节点，线路所按线路交汇处取点）
nodes = {e['tags'].get('name'): (e['lat'], e['lon']) for e in osm['elements']
         if e['type'] == 'node' and e['tags'].get('railway') in ('station', 'junction')}

out = {
    'osmTimestamp': stamp,
    'lines': lines,
    'routes': routes,
}
OUT.parent.mkdir(exist_ok=True)
OUT.write_text('// 由 tools/build_data.py 生成，数据 © OpenStreetMap 贡献者（ODbL）\nexport const RAIL = '
               + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('groups:', {k: len(v) for k, v in lines.items()})
print('routes:', {k: len(v) for k, v in routes.items()})
print('bytes:', OUT.stat().st_size, 'osm:', stamp)
for k in ('花旗营', '林场', '高里', '永宁镇', '南京北站'):
    print(k, nodes.get(k))
