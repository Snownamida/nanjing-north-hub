// 示意地图：坐标按视频里卫星底图描摹（1280×720 画面，北在上），只求相对位置大致正确，不是测绘图。
export const W = 1280, H = 720;

export const COLORS = {
  jhOld: '#ef4444',   // 既有京沪线
  nq: '#a78bfa',      // 宁启线
  yixi: '#f97316',    // 乙烯专用线
  linpu: '#b08968',   // 林浦线
  detour: '#facc15',  // 新京沪线（北绕 / 大弯道）
  psc: '#2dd4bf',     // 进北站普速场的客线
  hsr: '#f472b6',     // 北沿江高铁
  ic: '#38bdf8',      // 城际
};

// 线段：id → [d, color, width, extra class]
export const SEGS = {
  jh_w:       ['M -20 700 L 415 567 L 470 548', COLORS.jhOld, 5],
  jh_old_mid: ['M 470 548 C 540 525 600 492 658 480 C 720 468 800 455 855 454 C 905 454 940 520 995 640', COLORS.jhOld, 5],
  jh_s:       ['M 995 640 L 1060 740', COLORS.jhOld, 5],
  nq_ne:      ['M 1300 10 C 1150 60 1060 90 1007 112', COLORS.nq, 4],
  corr:       ['M 1007 112 C 960 140 880 230 790 280', COLORS.nq, 4],
  nq_old_s:   ['M 790 280 C 730 315 680 360 662 415', COLORS.nq, 4],
  loop_e:     ['M 662 415 C 650 470 630 522 680 522 C 722 522 742 470 800 457', COLORS.nq, 3.5],
  loop_w:     ['M 662 415 C 655 455 620 492 560 516', COLORS.nq, 3.5],
  yixi:       ['M 1075 -10 C 1025 120 968 230 952 330 C 940 420 948 520 1005 625 L 1075 740', COLORS.yixi, 3.5],
  linpu:      ['M 855 454 C 872 520 862 620 832 740', COLORS.linpu, 3.5],
  // 新建 / 改建
  det_w:      ['M 470 548 C 560 500 640 360 790 280', COLORS.detour, 5],
  det_n:      ['M 1007 112 C 960 140 880 230 790 280', COLORS.detour, 5],
  det_tri:    ['M 790 280 C 880 225 980 200 985 250 C 988 280 960 300 940 315', COLORS.detour, 5],
  tri_by:     ['M 1007 112 C 1000 180 975 262 940 315', COLORS.nq, 4],
  det_s:      ['M 940 315 C 915 380 905 470 935 545 C 950 580 958 596 967 607 L 995 640', COLORS.detour, 5],
  jh_s_new:   ['M 995 640 L 1060 740', COLORS.detour, 5],
  psc:        ['M 470 548 C 540 512 600 455 680 447 L 800 447 C 862 447 905 480 935 545', COLORS.psc, 5],
  nq_new:     ['M 940 315 C 915 372 870 440 800 447', COLORS.nq, 4],
  hsr:        ['M -20 408 C 300 410 600 418 680 420 L 800 420 C 950 420 1100 402 1300 392', COLORS.hsr, 4],
  ic:         ['M -20 432 C 300 432 600 434 680 434 L 800 434 C 950 434 1100 424 1300 416', COLORS.ic, 4],
};

// 列车运行路线（把几段线拼起来）
export const ROUTES = {
  jh_old: 'M -20 700 L 415 567 L 470 548 C 540 525 600 492 658 480 C 720 468 800 455 855 454 C 905 454 940 520 995 640 L 1060 740',
  nq_old: 'M 1300 10 C 1150 60 1060 90 1007 112 C 960 140 880 230 790 280 C 730 315 680 360 662 415 C 650 470 630 522 680 522 C 722 522 742 470 800 457 L 855 454 C 905 454 940 520 995 640 L 1060 740',
  nq_old_w: 'M 1300 10 C 1150 60 1060 90 1007 112 C 960 140 880 230 790 280 C 730 315 680 360 662 415 C 655 455 620 492 560 516 L 470 548 L 415 567 L -20 700',
  detour: 'M -20 700 L 415 567 L 470 548 C 560 500 640 360 790 280 C 880 225 980 200 985 250 C 988 280 960 300 940 315 C 915 380 905 470 935 545 C 950 580 958 596 967 607 L 995 640 L 1060 740',
  nq_tmp: 'M 1300 10 C 1150 60 1060 90 1007 112 C 1000 180 975 262 940 315 C 915 380 905 470 935 545 C 950 580 958 596 967 607 L 995 640 L 1060 740',
  jh_final: 'M -20 700 L 415 567 L 470 548 C 540 512 600 455 680 447 L 800 447 C 862 447 905 480 935 545 C 950 580 958 596 967 607 L 995 640 L 1060 740',
  nq_final: 'M 1300 10 C 1150 60 1060 90 1007 112 C 1000 180 975 262 940 315 C 915 372 870 440 800 447 L 700 447',
  hsr: 'M -20 408 C 300 410 600 418 680 420 L 800 420 C 950 420 1100 402 1300 392',
  ic: 'M 1300 416 C 1100 424 950 434 800 434 L 680 434 C 600 434 300 432 -20 432',
};

// 点位：id → { x, y, label, kind, dx, dy, anchor }
export const POINTS = {
  gaoli:   { x: 415, y: 567, label: '高里', kind: 'station', dx: -8, dy: 26, anchor: 'end' },
  pkb:     { x: 790, y: 280, label: '浦口北站', kind: 'station', dx: -12, dy: -12, anchor: 'end' },
  pkb_s:   { x: 790, y: 280, label: '浦口北所', kind: 'post', dx: -12, dy: -12, anchor: 'end' },
  lc_old:  { x: 855, y: 454, label: '原林场站', kind: 'station', dx: 10, dy: -14, anchor: 'start' },
  lc_new:  { x: 967, y: 607, label: '新林场站', kind: 'station', dx: -14, dy: 6, anchor: 'end' },
  bz:      { x: 1007, y: 112, label: '毕庄所', kind: 'post', dx: 14, dy: 4, anchor: 'start' },
  yjl:     { x: 940, y: 315, label: '永锦路所', kind: 'post', dx: 14, dy: 4, anchor: 'start' },
  gld:     { x: 590, y: 478, label: '高里东所', kind: 'post', dx: 12, dy: 26, anchor: 'start' },
  lk_w:    { x: 470, y: 548, label: '西侧龙口', kind: 'cut', dx: 0, dy: 34, anchor: 'middle' },
  lk_e:    { x: 995, y: 640, label: '东侧龙口', kind: 'cut', dx: 16, dy: 5, anchor: 'start' },
};

// 文字标签：id → [x, y, text, color, size, anchor]
export const LABELS = {
  l_w:      [16, 660, '← 往徐州 · 北京（经永宁镇）', '#93a4b8', 17, 'start'],
  l_s:      [1052, 712, '往南京站（过长江大桥）→', '#93a4b8', 17, 'end'],
  l_ne:     [1262, 52, '往扬州 · 南通 →', '#93a4b8', 17, 'end'],
  l_river:  [400, 704, '长 江 在 更 南 边  ↓', '#4b6382', 15, 'middle'],
  t_jh:     [250, 585, '既有京沪线', COLORS.jhOld, 22, 'middle'],
  t_nq:     [905, 168, '既有宁启线', COLORS.nq, 22, 'start'],
  t_yixi:   [1080, 300, '乙烯专用线', COLORS.yixi, 20, 'start'],
  t_linpu:  [872, 690, '林浦线 → 浦口站', COLORS.linpu, 18, 'start'],
  t_det:    [600, 330, '京沪新线（北绕）', COLORS.detour, 21, 'end'],
  t_bend:   [610, 362, '京沪大弯道 +2.8 km', COLORS.detour, 17, 'end'],
  t_tri:    [1000, 205, '新三角疏解', COLORS.detour, 18, 'start'],
  t_hsr:    [60, 398, '北沿江高铁', COLORS.hsr, 18, 'start'],
  t_ic:     [60, 458, '城际（宁淮等）', COLORS.ic, 18, 'start'],
  t_psc:    [600, 560, '京沪客线 → 普速场', COLORS.psc, 18, 'start'],
  t_conf:   [612, 360, '平面冲突！', '#fda4af', 22, 'end'],
  t_huaqi:  [662, 553, '花旗营疏解', '#d8c8ff', 21, 'middle'],
  t_hsy:    [870, 412, '高铁场', COLORS.hsr, 16, 'start'],
  t_icy:    [870, 436, '城际场', COLORS.ic, 16, 'start'],
  t_pcy:    [740, 478, '普速场', COLORS.psc, 16, 'middle'],
};

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
};

export function buildMap(svg) {
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const defs = el('defs', {}, svg);
  const glow = el('filter', { id: 'glow', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
  el('feGaussianBlur', { stdDeviation: 4, result: 'b' }, glow);
  const m = el('feMerge', {}, glow);
  el('feMergeNode', { in: 'b' }, m);
  el('feMergeNode', { in: 'SourceGraphic' }, m);

  // 底：淡网格 + 南面的江
  const bg = el('g', { class: 'bg' }, svg);
  el('rect', { x: -400, y: -400, width: W + 800, height: H + 800, fill: 'var(--map-bg)' }, bg);
  for (let x = 0; x <= W; x += 80) el('line', { x1: x, y1: -400, x2: x, y2: H + 400, class: 'grid' }, bg);
  for (let y = 0; y <= H; y += 80) el('line', { x1: -400, y1: y, x2: W + 400, y2: y, class: 'grid' }, bg);
  el('path', { d: 'M -400 790 C 200 760 700 770 1680 740 L 1680 1200 L -400 1200 Z', class: 'river' }, bg);

  const items = {};
  // 北站站区
  const stn = el('g', { class: 'item', id: 'stn' }, svg);
  el('rect', { x: 672, y: 400, width: 136, height: 62, rx: 18, class: 'stn-box' }, stn);
  el('text', { x: 740, y: 390, class: 'stn-label', 'text-anchor': 'middle' }, stn).textContent = '南京北站';
  items.stn = stn;

  // 花旗营疏解圈
  const hq = el('g', { class: 'item', id: 'huaqi' }, svg);
  el('circle', { cx: 662, cy: 470, r: 62, class: 'huaqi-ring' }, hq);
  items.huaqi = hq;

  const segLayer = el('g', {}, svg);
  for (const [id, [d, color, w]] of Object.entries(SEGS)) {
    const g = el('g', { class: 'item seg', id }, segLayer);
    el('path', { d, stroke: color, 'stroke-width': w + 7, class: 'halo' }, g);
    const p = el('path', { d, stroke: color, 'stroke-width': w, class: 'line' }, g);
    p.style.setProperty('--len', Math.ceil(p.getTotalLength ? 2000 : 2000));
    items[id] = g;
  }

  // 平面冲突标记
  const conf = el('g', { class: 'item', id: 'conf' }, svg);
  el('circle', { cx: 657, cy: 430, r: 14, class: 'conf-dot' }, conf);
  el('circle', { cx: 657, cy: 430, r: 14, class: 'conf-pulse' }, conf);
  items.conf = conf;

  const ptLayer = el('g', {}, svg);
  for (const [id, p] of Object.entries(POINTS)) {
    const g = el('g', { class: `item pt ${p.kind}`, id: 'p_' + id }, ptLayer);
    if (p.kind === 'station') {
      el('circle', { cx: p.x, cy: p.y, r: 8, class: 'st-o' }, g);
      el('circle', { cx: p.x, cy: p.y, r: 3, class: 'st-i' }, g);
    } else if (p.kind === 'post') {
      el('rect', { x: p.x - 6, y: p.y - 6, width: 12, height: 12, transform: `rotate(45 ${p.x} ${p.y})`, class: 'post-d' }, g);
    } else {
      el('circle', { cx: p.x, cy: p.y, r: 9, class: 'cut-d' }, g);
      el('circle', { cx: p.x, cy: p.y, r: 9, class: 'cut-pulse' }, g);
    }
    el('text', { x: p.x + p.dx, y: p.y + p.dy, 'text-anchor': p.anchor, class: 'pt-label' }, g).textContent = p.label;
    items['p_' + id] = g;
  }

  const lblLayer = el('g', {}, svg);
  for (const [id, [x, y, t, c, s, a]] of Object.entries(LABELS)) {
    const tx = el('text', { x, y, fill: c, 'text-anchor': a, class: 'item lbl', id, style: `--fs:${Math.round(s * 1.15)}px` }, lblLayer);
    tx.textContent = t;
    items[id] = tx;
  }

  // 拆除标记
  const xLayer = el('g', {}, svg);
  const XS = { x1: [560, 516], x2: [720, 470], x3: [855, 454], x4: [662, 420], x5: [940, 560], x6: [858, 600], x7: [952, 330] };
  for (const [id, [x, y]] of Object.entries(XS)) {
    const g = el('g', { class: 'item xmark', id }, xLayer);
    el('circle', { cx: x, cy: y, r: 12 }, g);
    el('path', { d: `M ${x - 5} ${y - 5} L ${x + 5} ${y + 5} M ${x + 5} ${y - 5} L ${x - 5} ${y + 5}` }, g);
    items[id] = g;
  }

  const trainLayer = el('g', {}, svg);
  const routePaths = {};
  const hidden = el('g', { style: 'display:none' }, svg);
  for (const [id, d] of Object.entries(ROUTES)) routePaths[id] = el('path', { d }, hidden);

  return { items, trainLayer, routePaths };
}

// ---- 列车动画 ----
export class Trains {
  constructor(layer, routePaths) { this.layer = layer; this.paths = routePaths; this.list = []; this.t0 = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop); }
  set(specs) {
    for (const t of this.list) t.g.remove();
    this.list = [];
    for (const s of specs) {
      const path = this.paths[s.route];
      const len = path.getTotalLength();
      const n = s.n || 1;
      for (let i = 0; i < n; i++) {
        const g = el('g', { class: 'train' }, this.layer);
        el('circle', { r: 13, fill: s.color, opacity: 0.25 }, g);
        el('circle', { r: 7, fill: s.color, stroke: '#0b1220', 'stroke-width': 2 }, g);
        if (s.label && i === 0) {
          const tx = el('text', { x: 14, y: -12, class: 'train-label' }, g);
          tx.textContent = s.label;
        }
        this.list.push({ g, path, len, speed: s.speed || 160, phase: (i / n) + (s.phase || 0), once: s.once });
      }
    }
  }
  loop(now) {
    const t = (now - this.t0) / 1000;
    for (const tr of this.list) {
      const period = tr.len / tr.speed + 1.2;
      let f = ((t / period) + tr.phase) % 1;
      const dist = Math.min(f * period * tr.speed, tr.len);
      const p = tr.path.getPointAtLength(dist);
      tr.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      tr.g.style.opacity = dist >= tr.len ? 0 : (f < 0.03 ? f / 0.03 : 1);
    }
    requestAnimationFrame(this.loop);
  }
}
