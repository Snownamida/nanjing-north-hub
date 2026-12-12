// 真实地图：Leaflet + 卫星底图，线路几何来自 OpenStreetMap（见 tools/build_data.py）。
import { RAIL } from './data/rail.js';

const L = window.L;

export const COLORS = {
  jh: '#ef4444',     // 京沪线（老）
  nq: '#a78bfa',     // 宁启线（老）
  nqn: '#a78bfa',    // 宁启新线：和老宁启同色，但加白边（见 CASED），一眼能分开
  yixi: '#e7e5e4',   // 乙烯专用线（浅灰白，和林浦线、货车的橙棕色拉开）
  linpu: '#c9a66b',  // 林浦线（土黄，避开货车的橙色）
  linpu3: '#7fb58f', // 林浦三线（灰绿）
  lingao: '#fca5a5', // 林高联络线（原京沪上行线，用浅红，和高铁的粉色拉开）
  yl: '#facc15',     // 永林联络线（北绕）
  bz: '#a3e635',     // 毕庄联络线
  psc: '#2dd4bf',    // 京沪客线（进北站普速场）
  hsr: '#f472b6',    // 北沿江高铁
  ic: '#38bdf8',     // 宁淮城际
};

// 逻辑线路 → 颜色、粗细
const STYLE = {
  jh_w: [COLORS.jh, 4], jh_mid: [COLORS.jh, 4], jh_lc: [COLORS.jh, 4], jh_s: [COLORS.jh, 4],
  nq_ne: [COLORS.nq, 3.5], nq_mid: [COLORS.nq, 3.5], nq_old_s: [COLORS.nq, 3],
  yixi: [COLORS.yixi, 3], yixi_n: [COLORS.yixi, 3], linpu: [COLORS.linpu, 3], linpu3: [COLORS.linpu3, 3], lingao: [COLORS.lingao, 2.5],
  yl_w: [COLORS.yl, 4], yl_ne: [COLORS.yl, 4], yl_se: [COLORS.yl, 4], bz: [COLORS.bz, 3.5],
  nq_new_n: [COLORS.nqn, 3.5], nq_new_stn: [COLORS.nqn, 3.5],
  jh_new: [COLORS.psc, 4], jh_new_w: [COLORS.psc, 4],
  hsr: [COLORS.hsr, 3.5], ic: [COLORS.ic, 3.5],
};

// 点位（WGS84，取自 OSM 车站节点；线路所取线路交汇处）
export const POINTS = {
  gaoli:   { ll: [32.1520, 118.6097], label: '高里站', kind: 'station', pos: 'bottom' },
  yongning:{ ll: [32.1405, 118.5791], label: '永宁镇站', kind: 'station', pos: 'top' },
  lc_old:  { ll: [32.1624, 118.6752], label: '林场站', kind: 'station', pos: 'right' },
  lc_old2: { ll: [32.1624, 118.6752], label: '原林场站', kind: 'station', pos: 'right' },
  lc_new:  { ll: [32.1490, 118.6890], label: '新林场站', kind: 'station', pos: 'right' },
  njb:     { ll: [32.1683, 118.6578], label: '南京北站', kind: 'hub', pos: 'top' },
  huaqi_st:{ ll: [32.1647, 118.6409], label: '花旗营（地名）', kind: 'place', pos: 'left' },
  pkb:     { ll: [32.1836, 118.6620], label: '浦口北站', kind: 'station', pos: 'left' },
  pkb_s:   { ll: [32.1851, 118.6628], label: '浦口北所', kind: 'post', pos: 'left' },
  bz:      { ll: [32.2040, 118.6940], label: '毕庄所', kind: 'post', pos: 'right' },
  yjl:     { ll: [32.1714, 118.6796], label: '永锦路所', kind: 'post', pos: 'right' },
  gld:     { ll: [32.1580, 118.6234], label: '高里东所', kind: 'post', pos: 'top' },
  lk_w:    { ll: [32.1541, 118.6164], label: '西侧龙口', kind: 'cut', pos: 'bottom' },
  lk_e:    { ll: [32.1458, 118.6919], label: '东侧龙口', kind: 'cut', pos: 'right' },
  conf:    { ll: [32.1666, 118.6460], label: '平面冲突', kind: 'conflict', pos: 'top' },
  jan:     { ll: [32.1470, 118.6905], label: '2026 年 1 月拨接处', kind: 'cut', pos: 'right' },
  hqs:     { ll: [32.1636, 118.6476], label: '花旗营线路所（大致位置）', kind: 'post', pos: 'right' },
  puzhen:  { ll: [32.1187, 118.6897], label: '浦镇站（货运，中车浦镇）', kind: 'station', pos: 'right' },
  dachang: { ll: [32.2311, 118.7350], label: '大厂', kind: 'place', pos: 'left' },
  pukou:   { ll: [32.0993, 118.7135], label: '浦口站（老“南京北站”）', kind: 'station', pos: 'right' },
};

// 文字标签（线名、方向）
export const LABELS = {
  l_w:     { ll: [32.1350, 118.5720], text: '← 往徐州 · 北京', color: '#e2e8f0' },
  l_s:     { ll: [32.1320, 118.7080], text: '往南京站（过长江大桥）↘', color: '#e2e8f0' },
  l_ne:    { ll: [32.2080, 118.7060], text: '往扬州 · 南通 ↗', color: '#e2e8f0' },
  l_river: { ll: [32.1150, 118.7400], text: '长江', color: '#93c5fd' },
  t_throat:{ ll: [32.1640, 118.6500], text: '北站西咽喉 ↗', color: '#f8fafc' },
  t_corr:  { ll: [32.1600, 118.6860], text: '东走廊', color: '#fef3c7' },

  t_jh:    { ll: [32.1455, 118.5960], text: '京沪铁路', color: COLORS.jh },
  t_nq:    { ll: [32.1990, 118.6760], text: '宁启铁路', color: COLORS.nq },
  t_yixi:  { ll: [32.1700, 118.6900], text: '乙烯专用线', color: COLORS.yixi },
  t_yixi_n:{ ll: [32.2520, 118.7560], text: '乙烯专用线 → 大厂化工区', color: COLORS.yixi },
  t_linpu: { ll: [32.1330, 118.6800], text: '林浦线', color: COLORS.linpu },
  t_linpu3:{ ll: [32.1500, 118.6945], text: '林浦三线', color: COLORS.linpu3 },
  t_lingao:{ ll: [32.1600, 118.6290], text: '林高联络线', color: COLORS.lingao },
  t_yl:    { ll: [32.1790, 118.6330], text: '永林联络线（北绕）', color: COLORS.yl },
  t_bend:  { ll: [32.1755, 118.6330], text: '比老线多绕约 2.8 km', color: COLORS.yl },
  t_bz:    { ll: [32.1925, 118.6650], text: '毕庄联络线', color: COLORS.bz },
  t_tri:   { ll: [32.1850, 118.6800], text: '新三角', color: '#fef3c7' },
  t_psc:   { ll: [32.1625, 118.6110], text: '京沪客线（进北站）', color: COLORS.psc },
  t_nqn:   { ll: [32.1950, 118.6950], text: '宁启新线', color: COLORS.nqn },
  t_hsr:   { ll: [32.1718, 118.5850], text: '北沿江高铁', color: COLORS.hsr },
  t_ic:    { ll: [32.1965, 118.6150], text: '宁淮城际', color: COLORS.ic },
  t_huaqi: { ll: [32.1530, 118.6455], text: '花旗营疏解', color: '#ddd6fe' },
  t_hsy:   { ll: [32.1704, 118.6648], text: '← 高铁场', color: COLORS.hsr },
  t_icy:   { ll: [32.1687, 118.6648], text: '← 城际场', color: COLORS.ic },
  t_pcy:   { ll: [32.1669, 118.6648], text: '← 普速场', color: COLORS.psc },
  t_linpu_q:{ ll: [32.1450, 118.6800], text: '林浦线（以后怎么接入，未定）', color: COLORS.linpu },
};

// 线名标签挂在哪条线上：标签原位置跑出画面时，沿这条线找一个画面内的位置
const LABEL_LINE = {
  t_jh: ['jh_w', 'jh_mid'], t_nq: ['nq_mid', 'nq_ne'], t_yixi: ['yixi'], t_yixi_n: ['yixi_n'], t_linpu: ['linpu'], t_linpu3: ['linpu3'],
  t_lingao: ['lingao'], t_yl: ['yl_w', 'yl_ne'], t_bend: ['yl_w', 'yl_ne'], t_bz: ['bz'], t_psc: ['jh_new_w', 'jh_new'], t_nqn: ['nq_new_n'],
  t_hsr: ['hsr'], t_ic: ['ic'],
};

// 让标签都完整地待在画面里
export function placeLabels(map, items) {
  const b = map.getBounds().pad(-0.12);
  for (const [id, t] of Object.entries(LABELS)) {
    const m = items[id];
    const el = m.getElement();
    if (!el || !el.classList.contains('on')) continue;
    let ll = L.latLng(t.ll);
    if (!b.contains(ll) && LABEL_LINE[id]) {
      let best = null, bd = Infinity;
      for (const g of LABEL_LINE[id]) for (const seg of RAIL.lines[g] || []) for (const p of seg) {
        const q = L.latLng(p);
        if (!b.contains(q)) continue;
        const d = q.distanceTo(ll);
        if (d < bd) { bd = d; best = q; }
      }
      if (best) ll = best;
    }
    m.setLatLng(ll);
  }
  // 任何文字超出地图边框，就往里推；再做避让：重叠时只留更重要的
  const box = map.getContainer().getBoundingClientRect();
  const taken = [...map.getContainer().querySelectorAll('.leaflet-control')].map(c => c.getBoundingClientRect());
  const stageEl = document.getElementById('stage');
  if (stageEl && stageEl.offsetWidth) taken.push(stageEl.getBoundingClientRect());
  const resetEl = document.getElementById('reset-view');
  if (resetEl && !resetEl.hidden && resetEl.offsetWidth) taken.push(resetEl.getBoundingClientRect());
  const cand = [];
  for (const [id, m] of Object.entries(items)) {
    const el = m.getElement && m.getElement();
    if (!el || !el.classList || !el.classList.contains('on')) continue;
    const dim = el.classList.contains('dim');
    if (dim && (el.classList.contains('lbl') || el.classList.contains('xmark'))) continue;
    for (const tx of el.querySelectorAll('b, span')) {
      tx.style.translate = '';
      tx.style.visibility = '';
      const r = tx.getBoundingClientRect();
      if (!r.width) continue;
      let dx = 0, dy = 0;
      if (r.left < box.left + 6) dx = box.left + 6 - r.left;
      else if (r.right > box.right - 6) dx = box.right - 6 - r.right;
      if (r.top < box.top + 6) dy = box.top + 6 - r.top;
      else if (r.bottom > box.bottom - 22) dy = box.bottom - 22 - r.bottom;
      if (dx || dy) tx.style.translate = `${dx}px ${dy}px`;
      // 优先级：亮的站/所/叉号 > 亮的线名 > 方向标签 > 暗的站名
      const kind = el.classList.contains('xmark') || el.classList.contains('pt') ? 3 : id.startsWith('l_') ? 1 : 2;
      cand.push({ tx, pri: (dim ? 0 : 10) + kind });
    }
  }
  cand.sort((a, b) => b.pri - a.pri);
  for (const c of cand) {
    const r = c.tx.getBoundingClientRect();
    const hit = taken.some(t => r.left < t.right + 2 && r.right > t.left - 2 && r.top < t.bottom + 1 && r.bottom > t.top - 1);
    if (hit) c.tx.style.visibility = 'hidden';
    else taken.push(r);
  }
}

export const ROUTES = RAIL.routes;
export const OSM_TIME = RAIL.osmTimestamp;

function dot(kind) {
  if (kind === 'post') return '<i class="mk post"></i>';
  if (kind === 'cut' || kind === 'conflict') return '<i class="mk cut"></i>';
  if (kind === 'hub') return '<i class="mk hub"></i>';
  if (kind === 'place') return '<i class="mk place"></i>';
  return '<i class="mk st"></i>';
}

export function buildMap(container) {
  const map = L.map(container, {
    zoomControl: true, scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false,
    zoomSnap: 0.25, attributionControl: true,
  });
  const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 18, className: 'tiles-sat',
    attribution: '影像 © Esri, Maxar, Earthstar Geographics',
  });
  const street = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 19, subdomains: 'abcd', className: 'tiles-street',
    attribution: '底图 © CARTO',
  });
  sat.addTo(map);
  L.control.layers({ '卫星图': sat, '街道图': street }, null, { position: 'topright', collapsed: L.Browser.mobile }).addTo(map);
  map.attributionControl.setPrefix(false);
  map.attributionControl.addAttribution('线路 © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');
  map.createPane('rail').style.zIndex = 420;
  map.createPane('pts').style.zIndex = 640;

  const items = {};
  items.huaqi = L.circle([32.1590, 118.6460], { radius: 750, pane: 'rail', className: 'huaqi-ring', interactive: false });
  items.stn = L.rectangle([[32.1654, 118.6540], [32.1712, 118.6616]], { pane: 'rail', className: 'stn-box', interactive: false });

  for (const [g, segs] of Object.entries(RAIL.lines)) {
    const [color, w] = STYLE[g] || ['#94a3b8', 2];
    const grp = L.featureGroup();
    const cased = /^nq_new/.test(g);   // 宁启新线：白边，和老宁启线、北沿江高铁区分
    grp.addLayer(L.polyline(segs, { pane: 'rail', color: cased ? '#ffffff' : color, weight: cased ? w + 4 : w + 6, opacity: cased ? 0.9 : 0.25, className: cased ? 'casing' : 'halo', interactive: false }));
    grp.addLayer(L.polyline(segs, { pane: 'rail', color, weight: w, className: 'line', interactive: false, lineCap: 'round' }));
    items[g] = grp;
  }

  for (const [id, p] of Object.entries(POINTS)) {
    items['p_' + id] = L.marker(p.ll, {
      pane: 'pts', interactive: false, keyboard: false,
      icon: L.divIcon({ className: `pt pt-${p.kind} pos-${p.pos}`, html: `${dot(p.kind)}<b>${p.label}</b>`, iconSize: [0, 0] }),
    });
  }
  for (const [id, t] of Object.entries(LABELS)) {
    items[id] = L.marker(t.ll, {
      pane: 'pts', interactive: false, keyboard: false,
      icon: L.divIcon({ className: 'lbl', html: `<span style="color:${t.color}">${t.text}</span>`, iconSize: [0, 0] }),
    });
  }
  const XS = {
    x_lc: [[32.1624, 118.6752], '拆：原林场站', 'r'], x_hq1: [[32.1560, 118.6470], '拆：花旗营疏解', 'b'],
    x_jh: [[32.1632, 118.6640], '拆：老京沪线（这一段）', 't'], x_lp: [[32.1530, 118.6865], '拆：林浦三线', 'r'],
    x_lg: [[32.1602, 118.6330], '拆：林高联络线', 'l'], x_nq: [[32.1730, 118.6500], '拆：老宁启线（这一段）', 'l'], x_yixi: [[32.1700, 118.6785], '拆：乙烯专用线（这一段）', 'r'],
  };
  for (const [id, [ll, t, pos]] of Object.entries(XS)) {
    items[id] = L.marker(ll, { pane: 'pts', interactive: false, keyboard: false, icon: L.divIcon({ className: `xmark xp-${pos}`, html: `<i>×</i><b>${t}</b>`, iconSize: [0, 0] }) });
  }

  const trainLayer = L.layerGroup().addTo(map);
  return { map, items, trainLayer };
}

// ---- 列车动画 ----
const km = (a, b) => Math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 94.3);
const prepared = {};
function prep(id) {
  if (prepared[id]) return prepared[id];
  const pts = ROUTES[id];
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + km(pts[i - 1], pts[i]));
  return (prepared[id] = { pts, cum, len: cum[cum.length - 1] });
}
function at(r, d) {
  let lo = 0, hi = r.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.cum[m] <= d) lo = m; else hi = m; }
  const seg = r.cum[hi] - r.cum[lo] || 1, k = (d - r.cum[lo]) / seg;
  return [r.pts[lo][0] + (r.pts[hi][0] - r.pts[lo][0]) * k, r.pts[lo][1] + (r.pts[hi][1] - r.pts[lo][1]) * k];
}

export class Trains {
  constructor(layer, mapEl, reducedMotion = false) {
    this.layer = layer;
    this.list = [];
    this.t0 = performance.now();
    this.raf = 0;
    this.visible = true;
    this.reduced = reducedMotion;
    this.loop = this.loop.bind(this);
    document.addEventListener('visibilitychange', () => this._sync());
    if (mapEl && 'IntersectionObserver' in window) {
      new IntersectionObserver(es => {
        this.visible = es[0].isIntersecting;
        this._sync();
      }).observe(mapEl);
    }
  }
  _sync() {
    const run = this.list.length > 0 && !this.reduced && !document.hidden && this.visible;
    if (run && !this.raf) {
      this.raf = requestAnimationFrame(this.loop);
    } else if (!run && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }
  set(specs) {
    this.layer.clearLayers();
    this.list = [];
    for (const s of specs) {
      const r = prep(s.route);
      const n = s.n || 1;
      for (let i = 0; i < n; i++) {
        const startD = this.reduced ? r.len * ((0.25 + i / n + (s.phase || 0)) % 1) : 0;
        const m = L.marker(at(r, startD), {
          pane: 'pts', interactive: false, keyboard: false,
          icon: L.divIcon({ className: 'train', html: `<i style="background:${s.color}"></i>${s.label && s.showLabel && i === 0 ? `<b>${s.label}</b>` : ''}`, iconSize: [0, 0] }),
        }).addTo(this.layer);
        // speed：动画里每秒走多少公里
        this.list.push({ m, r, speed: s.speed || 1.6, phase: i / n + (s.phase || 0) });
      }
    }
    this._sync();
  }
  loop(now) {
    this.raf = 0;
    if (!this.list.length || this.reduced || document.hidden || !this.visible) return;
    const t = (now - this.t0) / 1000;
    for (const tr of this.list) {
      const period = tr.r.len / tr.speed + 1;
      const f = ((t / period) + tr.phase) % 1;
      const d = Math.min(f * period * tr.speed, tr.r.len);
      tr.m.setLatLng(at(tr.r, d));
      const el = tr.m.getElement();
      if (el) el.style.opacity = d >= tr.r.len ? 0 : 1;
    }
    this.raf = requestAnimationFrame(this.loop);
  }
}
