import { buildMap, Trains, OSM_TIME, placeLabels } from './map.js';

const mapEl = document.getElementById('map');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const { map, items, trainLayer } = buildMap(mapEl);
const trains = new Trains(trainLayer, mapEl, reduceMotion);
for (const it of Object.values(items)) it.addTo(map);

// ---------- 视野（真实经纬度） ----------
const B = {
  ov:    [[32.112, 118.572], [32.212, 118.745]],
  core:  [[32.140, 118.600], [32.208, 118.705]],
  huaqi: [[32.150, 118.622], [32.174, 118.682]],
  conf:  [[32.152, 118.622], [32.178, 118.684]],
  linpu: [[32.095, 118.630], [32.175, 118.725]],
  yixi:  [[32.145, 118.640], [32.275, 118.790]],
  s1:    [[32.146, 118.598], [32.200, 118.700]],
  s2:    [[32.140, 118.640], [32.195, 118.712]],
  s3:    [[32.163, 118.640], [32.212, 118.712]],
  yards: [[32.160, 118.640], [32.176, 118.680]],
  dem:   [[32.145, 118.618], [32.180, 118.702]],
};

// ---------- 场景定义 ----------
const GEO = ['l_w', 'l_s', 'l_ne', 'l_river', 'p_gaoli', 'p_yongning'];
const OLD = [...GEO, 'jh_w', 'jh_mid', 'jh_lc', 'jh_s', 'nq_ne', 'nq_mid', 'nq_old_s', 'yixi', 'yixi_n', 'linpu', 'linpu3', 'lingao',
  'p_pkb', 'p_lc_old', 'huaqi', 'p_huaqi_st', 't_jh', 't_nq', 't_yixi', 't_linpu', 't_huaqi'];
const OLD2 = OLD.map(x => (x === 'p_lc_old' ? 'p_lc_old2' : x));     // 北站出场后，老林场站改叫“原林场站”
const NOYIXI = OLD2.filter(i => i !== 'yixi' && i !== 't_yixi');
const NOPKB = NOYIXI.filter(i => i !== 'p_pkb');
const YL = ['yl_w', 'yl_ne', 'yl_se'];
const NQN = ['nq_new_n', 'nq_new_stn'];
const NEW_DET = [...YL, 'bz', 'nq_new_n', 'p_bz', 'p_yjl', 'p_pkb_s', 'p_lc_new'];
const STN = ['stn', 'p_njb'];
const FINAL = [...GEO, 'jh_w', 'jh_lc', 'jh_s', 'nq_ne', 'nq_mid', 'linpu', 't_linpu_q', 'yixi_n', ...NEW_DET, ...STN, 'nq_new_stn', 'jh_new', 'jh_new_w',
  'hsr', 'ic', 'p_gld', 't_yl', 't_psc', 't_hsr', 't_ic', 't_nqn', 't_nq', 't_jh'];

const T = {
  jhP: (n = 2, route = 'jh_old', showLabel = false) => ({ route, color: '#fecaca', label: '京沪客车', n, speed: 1.8, showLabel }),
  jhF: (n = 1, route = 'jh_old', showLabel = false) => ({ route, color: '#fb923c', label: '货车', n, speed: 1.2, phase: 0.37, showLabel }),
  nqP: (n = 1, route = 'nq_old', showLabel = false) => ({ route, color: '#ddd6fe', label: '宁启客车', n, speed: 1.6, phase: 0.6, showLabel }),
  hsr: () => ({ route: 'hsr', color: '#fbcfe8', label: '高铁列车', speed: 3 }),
  ic: () => ({ route: 'ic', color: '#bae6fd', label: '城际列车', speed: 2.6, phase: .5 }),
};

const STAGE_OF = {
  north: 'plan', conflict: 'plan', window: 'plan', now: 'plan',
  yixi_rm: 'video', step1: 'video', step2: 'video', step3: 'video', run: 'video', demolish: 'video', direct: 'video',
  split: 'final', yards: 'final', end: 'final',
};
const STAGE_TEXT = {
  old: ['改造前（实况）', '实线＝在用的线'],
  plan: ['现在：新线还在规划、施工', '实线＝现在在用的线；虚线＝规划或在建；灰色点线＝将来要拆的'],
  video: ['视频动画里的施工阶段（现实中还没到这一步）', '实线＝这个阶段里在用的线（不代表现在已建成）；虚线＝还没修通；灰色点线＝要拆的'],
  final: ['全部完成后的样子（规划，北站预计 2027 年开通）', '实线＝完成后在用的线（不代表现在已建成）'],
};

const STEPS = {
  intro:    { show: OLD, b: 'ov', trains: [T.jhP(), T.nqP()] },
  names:    { show: OLD, b: 'ov', hl: ['t_jh', 't_nq', 't_yixi', 't_linpu', 'l_w', 'l_s', 'l_ne', 'jh_w', 'nq_ne', 'yixi', 'linpu'] },
  kinds:    { show: OLD, b: 'ov', trains: [T.jhP(2, 'jh_old', true), T.jhF(2, 'jh_old', true), T.nqP(1, 'nq_old', true)] },
  place:    { show: OLD, b: 'ov', hl: [...GEO, 'p_pkb', 'p_lc_old'] },
  jinghu:   { show: [...OLD, 't_lingao'], b: 'ov', hl: ['jh_w', 't_jh', 'l_w', 'l_s', 'l_river', 'p_gaoli', 'p_yongning', 'p_lc_old', 'p_huaqi_st', 'lingao', 't_lingao'], trains: [T.jhP(2)] },
  ningqi:   { show: OLD, b: 'ov', hl: ['nq_ne', 't_nq', 'l_ne', 'p_pkb', 'p_lc_old', 'huaqi', 'p_huaqi_st', 'p_gaoli'], trains: [T.nqP(1), T.nqP(1, 'nq_old_w')] },
  linpu:    { show: [...OLD, 't_lingao', 't_linpu3', 'p_puzhen', 'p_pukou'], b: 'linpu', hl: ['linpu', 'linpu3', 't_linpu', 't_linpu3', 'lingao', 't_lingao', 'p_lc_old', 'p_puzhen', 'p_pukou', 'l_river'], trains: [{ route: 'linpu', color: '#fb923c', label: '货车', speed: 0.9 }] },
  yixi:     { show: [...OLD, 't_yixi_n', 'p_dachang'], b: 'yixi', hl: ['yixi', 't_yixi', 't_yixi_n', 'p_dachang', 'p_lc_old'] },
  posts:    { show: [...OLD, 'p_hqs'], b: 'huaqi', hl: ['huaqi', 't_huaqi', 'p_hqs', 'nq_ne'] },
  huaqi:    { show: OLD, b: 'huaqi', hl: ['huaqi', 't_huaqi', 'nq_ne', 'jh_w', 'p_huaqi_st', 'p_lc_old'], trains: [T.nqP(1, 'nq_old'), T.nqP(1, 'nq_old_w'), T.jhP(1, 'jh_old')] },
  mixed:    { show: OLD, b: 'core', hl: ['jh_w', 'nq_ne', 'p_lc_old'], trains: [T.jhP(3, 'jh_old'), T.jhF(2, 'jh_old'), T.nqP(1, 'nq_old')] },
  north:    { show: [...OLD2, ...STN, ...YL, ...NQN, 'jh_new', 'jh_new_w', 'hsr', 'ic', 't_hsr', 't_ic', 't_yl', 't_psc', 't_nqn'], b: 'core', plan: ['stn', ...YL, ...NQN, 'jh_new', 'jh_new_w', 'hsr', 'ic'], hl: [...STN, ...YL, ...NQN, 'jh_new', 'hsr', 'ic', 't_hsr', 't_ic', 't_yl', 't_psc', 't_nqn'] },
  conflict: { show: [...OLD2, ...STN, ...YL, 'p_conf', 'jh_new', 'jh_new_w', 't_psc', 't_throat', 'p_lc_new'], b: 'core', plan: ['stn', 'jh_new', 'jh_new_w', ...YL], removed: ['jh_mid', 'nq_old_s'], hl: [...STN, 'p_conf', 'huaqi', 't_huaqi', 'jh_new', 'jh_new_w', 't_psc', 't_throat', 'nq_old_s', 'jh_mid', 'p_lc_old2', 'p_lc_new', ...YL], exact: true },
  window:   { show: [...OLD2, ...STN, 'p_lc_new', 'p_jan'], b: 's2', plan: ['stn'], hl: ['jh_w', 'p_lc_new', 'p_jan', 'p_lc_old2'], trains: [T.jhP(2), T.jhF(1)] },
  yixi_rm:  { show: [...OLD2, ...STN, 'x_yixi', 't_corr'], b: 's2', plan: ['stn'], removed: ['yixi'], hl: ['yixi', 'x_yixi', 't_corr', 'p_lc_old2'], exact: true },
  step1:    { show: [...NOYIXI, ...STN, ...YL, 'p_lk_w', 't_yl'], b: 's1', plan: ['stn', 'yl_ne', 'yl_se'], draw: ['yl_w'], hl: [...YL, 'p_lk_w', 't_yl', 'jh_w', 'p_gaoli'], trains: [T.jhP(2)] },
  step2:    { show: [...NOYIXI, ...STN, ...YL, 'p_lk_w', 'p_lk_e', 'p_lc_new', 't_yl', 't_corr'], b: 's2', plan: ['stn', 'yl_ne'], draw: ['yl_se'], hl: [...YL, 'p_lk_e', 'p_lc_new', 'jh_w', 't_yl', 't_corr'] },
  step3:    { show: [...NOPKB, ...STN, ...NEW_DET, 't_tri', 't_bz', 't_nqn'], b: 's3', plan: ['stn'], draw: ['yl_ne', 'bz', 'nq_new_n'], hl: ['yl_ne', 'bz', 'nq_new_n', 'nq_mid', 'p_bz', 'p_yjl', 'p_pkb_s', 't_tri', 't_bz', 't_nqn'], exact: true },
  run:      { show: [...NOPKB, ...STN, ...NEW_DET, 't_bend', 't_yl', 't_nqn'], b: 'core', plan: ['stn'], disused: ['jh_mid', 'nq_old_s', 'lingao', 'p_lc_old2', 'linpu3'], hl: [...YL, 'bz', 'nq_new_n', 'jh_w', 'jh_lc', 'jh_s', 'nq_ne', 't_bend', 't_yl', 't_nqn', 'p_lc_new', 'p_pkb_s', 'p_yjl', 'p_bz', 'p_gaoli'], exact: true, trains: [T.jhP(2, 'detour'), T.jhF(1, 'detour'), T.nqP(1, 'nq_tmp')] },
  demolish: { show: [...NOPKB.filter(i => i !== 'p_lc_old2' && i !== 't_huaqi'), ...STN, ...NEW_DET, 'x_lc', 'x_hq1', 'x_jh', 'x_lp', 'x_lg', 'x_nq'], b: 'dem', plan: ['stn'], removed: ['jh_mid', 'nq_old_s', 'lingao', 'linpu3', 'p_lc_old2', 'huaqi'] },
  direct:   { show: FINAL, b: 'core', draw: ['jh_new', 'jh_new_w', 'nq_new_stn'], hl: ['jh_new', 'jh_new_w', 'nq_new_stn', 'nq_new_n', ...STN, 't_psc', 't_nqn', 'p_gld', 'hsr', 'ic', 't_hsr', 't_ic', 'jh_w', 'jh_lc', 'jh_s', 'nq_ne', 'p_bz', 'p_yjl', 'p_lc_new'], exact: true, trains: [T.jhP(2, 'jh_final'), T.nqP(1, 'nq_final'), T.hsr(), T.ic()] },
  split:    { show: [...FINAL, 't_bend'], b: 'core', hl: ['jh_new', 'nq_new_stn', 'nq_new_n', ...STN, ...YL, 'jh_w', 'jh_lc', 'jh_s', 't_yl', 't_psc', 't_nqn'], trains: [T.jhP(2, 'jh_final'), T.nqP(1, 'nq_final'), { route: 'detour', color: '#fb923c', label: '货车（走北绕线）', n: 3, speed: 1.3, showLabel: true }] },
  yards:    { show: [...FINAL, 't_hsy', 't_icy', 't_pcy'], b: 'yards', hl: [...STN, 'hsr', 'ic', 'jh_new', 'nq_new_stn', 't_hsy', 't_icy', 't_pcy'], trains: [T.hsr(), T.ic(), T.jhP(1, 'jh_final')] },
  now:      { show: [...OLD2, ...STN, ...YL, ...NQN, 'bz', 'jh_new', 'jh_new_w', 'hsr', 'ic', 'p_lc_new', 't_yl', 't_psc', 't_hsr', 't_ic'], b: 'ov', plan: ['stn', ...YL, ...NQN, 'bz', 'jh_new', 'jh_new_w', 'hsr', 'ic'], trains: [T.jhP(2), T.jhF(1), T.nqP(1)] },
  end:      { show: [...FINAL], b: 'ov', trains: [T.jhP(2, 'jh_final'), T.nqP(1, 'nq_final'), { route: 'detour', color: '#fb923c', label: '货车', n: 2, speed: 1.3 }, T.hsr(), T.ic()] },
};

// ---------- 场景切换 ----------
const FAMILIES = [
  ['jh_w', 'jh_mid', 'jh_lc', 'jh_s'],                       // 京沪线
  ['nq_ne', 'nq_mid', 'nq_old_s'],                          // 老宁启线
  ['nq_new_n', 'nq_new_stn'],                              // 宁启新线
  ['yl_w', 'yl_ne', 'yl_se'],                                // 永林联络线
  ['jh_new', 'jh_new_w'],                                    // 京沪客线
  ['yixi', 'yixi_n'], ['linpu'],
];
function elsOf(layer) {
  if (layer.getLayers) return layer.getLayers().flatMap(elsOf);
  const el = layer.getElement && layer.getElement();
  return el ? [el] : [];
}

let activeStep = null;
let mapScene = null;
let flying = false;
let pendingFly = false;
const resetBtn = document.getElementById('reset-view');

function flyToScene(id, duration = 1.1) {
  const s = STEPS[id];
  if (!s) return;
  if (resetBtn) resetBtn.hidden = true;
  // 地图容器不可见（宽高为 0，比如页面在后台标签或隐藏面板里载入）时没法计算视野，等尺寸恢复后再补
  const size = map.getSize();
  if (!size.x || !size.y) { pendingFly = true; return; }
  pendingFly = false;
  flying = true;
  // Leaflet 把 duration: 0 当作“没给”，会照常飞；要瞬间到位得用 fitBounds
  if (reduceMotion || duration === 0) map.fitBounds(B[s.b || 'ov'], { padding: [16, 16], animate: false });
  else map.flyToBounds(B[s.b || 'ov'], { duration, padding: [16, 16] });
}

function apply(id, preview = false) {
  if (!STEPS[id]) return;
  if (!preview && id === activeStep && mapScene === id) return;
  const prev = mapScene ? STEPS[mapScene] : null;
  mapScene = id;
  if (!preview) activeStep = id;
  const s = STEPS[id];
  const show = new Set(s.show || []);
  const hl = s.hl ? new Set(s.hl) : null;
  // 同一条线被切成了好几段数据；只要高亮其中一段，就整条一起高亮，免得一条线半亮半暗
  if (hl && !s.exact) for (const fam of FAMILIES) if (fam.some(k => hl.has(k))) fam.forEach(k => hl.add(k));
  const sets = k => new Set(s[k] || []);
  const plan = sets('plan'), removed = sets('removed'), draw = sets('draw'), disused = sets('disused');
  const prevShow = new Set(prev ? prev.show : []);
  const prevPlan = new Set(prev ? prev.plan : []);
  for (const [k, layer] of Object.entries(items)) {
    for (const el of elsOf(layer)) {
      const c = el.classList;
      c.add('nh');
      c.toggle('on', show.has(k));
      c.toggle('dim', show.has(k) && !!hl && !hl.has(k));
      c.toggle('plan', plan.has(k));
      c.toggle('removed', removed.has(k));
      c.toggle('disused', disused.has(k));
      c.remove('draw');
      const shouldDraw = draw.has(k) && (!prevShow.has(k) || (prevPlan.has(k) && !plan.has(k)));
      if (!reduceMotion && shouldDraw && el.getTotalLength) {
        el.style.setProperty('--len', Math.ceil(el.getTotalLength()));
        void el.getBoundingClientRect();
        c.add('draw');
        el.addEventListener('animationend', () => c.remove('draw'), { once: true });
      }
    }
  }
  for (const k of (hl || show)) if (items[k] && items[k].bringToFront && /^(yl|bz|nq_new|jh_new)/.test(k)) items[k].bringToFront();
  flyToScene(id);
  placeLabels(map, items);
  trains.set(s.trains || []);
  const stage = STAGE_OF[id] || 'old';
  const badge = document.getElementById('stage');
  badge.className = 'stage ' + stage;
  badge.textContent = STAGE_TEXT[stage][0];
  document.getElementById('legend').textContent = STAGE_TEXT[stage][1];
  if (preview) return;
  document.querySelectorAll('[data-compare]').forEach(x => x.classList.toggle('on', id === 'end' && x.dataset.compare === 'end'));
  document.querySelectorAll('.step').forEach(el => el.classList.toggle('active', el.dataset.step === id));
  const idx = ORDER.indexOf(id);
  document.querySelectorAll('#dots button').forEach((b, i) => b.classList.toggle('on', i === idx));
  const prog = document.getElementById('mob-prog');
  if (prog && idx >= 0) prog.textContent = `${idx + 1} / ${ORDER.length}`;
  const mp = document.getElementById('mob-prev');
  const mn = document.getElementById('mob-next');
  if (mp) mp.disabled = idx <= 0;
  if (mn) mn.disabled = idx >= ORDER.length - 1;
}
// 地图缩放后线长会变，动画进行中更新 --len；人工拖动或缩放后显示“复位视野”按钮
map.on('moveend', () => { flying = false; placeLabels(map, items); });
map.on('zoomend', () => {
  document.querySelectorAll('#map .draw').forEach(el => {
    if (el.getTotalLength) el.style.setProperty('--len', Math.ceil(el.getTotalLength()));
  });
});
map.on('dragstart zoomstart', () => {
  if (!flying && resetBtn) resetBtn.hidden = false;
});
if (resetBtn) resetBtn.addEventListener('click', () => flyToScene(mapScene, 0.8));

// ---------- 滚动驱动 ----------
const stepsEls = [...document.querySelectorAll('.step')];
const ORDER = stepsEls.map(e => e.dataset.step);
map.fitBounds(B.ov);
let io = null;
function setupObserver() {
  if (io) io.disconnect();
  const isMob = window.innerWidth <= 860;
  const stickyH = document.querySelector('.sticky')?.offsetHeight || 0;
  const topPct = isMob ? Math.min(72, Math.round((stickyH + 24) / window.innerHeight * 100)) : 45;
  const botPct = isMob ? Math.max(15, 92 - topPct) : 45;
  io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) apply(e.target.dataset.step);
  }, { rootMargin: `-${topPct}% 0px -${botPct}% 0px` });
  stepsEls.forEach(e => io.observe(e));
}
setupObserver();
let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    setupObserver();
    map.invalidateSize();
    if (pendingFly && mapScene) flyToScene(mapScene, 0);
  }, 150);
});
apply(ORDER[0]);

const dots = document.getElementById('dots');
const goTo = i => {
  const el = stepsEls[i];
  if (!el) return;
  const behavior = reduceMotion ? 'auto' : 'smooth';
  if (window.innerWidth <= 860) {
    const stickyH = document.querySelector('.sticky')?.offsetHeight || 0;
    const top = el.getBoundingClientRect().top + window.scrollY - stickyH - 12;
    window.scrollTo({ top: Math.max(0, top), behavior });
  } else {
    el.scrollIntoView({ behavior, block: 'center' });
  }
  if (ORDER[i] === activeStep) flyToScene(activeStep, 0.8);
};
stepsEls.forEach((e, i) => {
  const b = document.createElement('button');
  b.title = e.querySelector('h3')?.textContent || '';
  b.setAttribute('aria-label', b.title);
  b.onclick = () => goTo(i);
  dots.appendChild(b);
});

const mobPrev = document.getElementById('mob-prev');
const mobNext = document.getElementById('mob-next');
if (mobPrev) mobPrev.addEventListener('click', () => {
  const idx = ORDER.indexOf(activeStep);
  if (idx > 0) goTo(idx - 1);
});
if (mobNext) mobNext.addEventListener('click', () => {
  const idx = ORDER.indexOf(activeStep);
  if (idx < ORDER.length - 1) goTo(idx + 1);
});

// 结尾的“改造前 / 改造后”对比按钮
document.querySelectorAll('[data-compare]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('[data-compare]').forEach(x => x.classList.toggle('on', x === b));
  apply(b.dataset.compare, true);
}));

// ---------- 键盘：↑ ↓ 翻到上一步 / 下一步 ----------
const scrollyEl = document.querySelector('.scrolly');
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { tip.hidden = true; return; }
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  const down = e.key === 'ArrowDown' || e.key === 'PageDown';
  const up = e.key === 'ArrowUp' || e.key === 'PageUp';
  if (!down && !up) return;
  const r = scrollyEl.getBoundingClientRect();
  const before = r.top > innerHeight * 0.5;     // 还在开头
  const after = r.bottom < innerHeight * 0.5;   // 已到结尾的时间线、词典
  const idx = ORDER.indexOf(activeStep);
  const behavior = reduceMotion ? 'auto' : 'smooth';
  if (down) {
    if (after) return;
    e.preventDefault();
    if (before) goTo(0);
    else if (idx < ORDER.length - 1) goTo(idx + 1);
    else document.querySelector('.after').scrollIntoView({ behavior });
  } else {
    if (before) return;
    e.preventDefault();
    if (after) goTo(ORDER.length - 1);
    else if (idx > 0) goTo(idx - 1);
    else window.scrollTo({ top: 0, behavior });
  }
});

// ---------- 名词小词典 ----------
const GLOSS = {
  '动车组': '自带动力、头尾都能开的成组列车，高铁上跑的“和谐号”“复兴号”都是。',
  '单线': '只有一条轨道的铁路，两个方向的车轮流走。',
  '京沪客线': '这次新修的、让京沪客车进南京北站普速场的线（地图上的青线）：从高里东所分出，穿过北站，出站后到新林场接回京沪线。',
  '宁启新线': '这次新修的宁启铁路进北站的线：从毕庄所往南，经永锦路所拐进南京北站。施工期间宁启客车也先走它的北段。',
  '拆老建新': '视频第三幕的标题：火车改走新线以后，拆掉空出来的老线、老站，在腾出的地上建北站的线路。',
  '拨线绕行': '视频第二幕的标题：把线路“拨”到新位置接上新线，让火车暂时绕远路走，好腾出老线施工。',
  '既有交织': '视频第一幕的标题。“既有”是铁路行话，指已经在用的线路；“交织”指几股车流在同一段线路上互相穿插、抢道。合起来就是“改造前，几条老线搅在一起”。',
  '永宁上改线': '“上改线”是“上行线改线”的简称：京沪线往北京方向的那条轨道改走外包永宁镇和高里的新路（林场—东葛，2007 年 11 月启用，长 12.8 公里）。所以今天高里一带京沪线的两条轨道有一段是分开走的。',
  '林浦三线': '林浦线在林场这头的第三条轨道，走法和另两条略有不同，在林场南边并到一起。视频标注它要拆除。',
  '毕庄联络线': '这次修的短线：从宁启线上的毕庄所到浦口北所，接上永林联络线。大部分沿用老宁启线的位置。有了它，宁启方向来的车可以不进北站，经永林联络线往西去高里、徐州。',
  '永林联络线': '这次改造新修的绕行线（地图上的黄线，OpenStreetMap 上标作永林联络线）：西头在高里东边接京沪线，向北绕到浦口北所，再向东、向南到新林场接回京沪线。施工期间京沪的车都走它；北站建成后留给货车，设计资料里叫“京沪外绕货线”。“永”“林”应取自永宁镇和林场（推测）。',
  '林高联络线': '林场站—高里站之间的一条单线，原本是京沪线往北京方向的那条轨道。2007 年这条轨道在林场—高里之间改走了一条新路（叫“永宁上改线”），旧轨道没拆，改名林高联络线，当备用线用。',
  '北绕': '从北边绕过去：沿永林联络线绕北站一圈再南下，比老线多走约 2.8 公里。施工期间京沪客车、货车都这么走；建成后只有货车这么走。',
  '拨移': '用机械把一整段铁轨（连同下面的轨枕）横着推到旁边的新位置。这次最大推了 4 米。',
  '道岔': '铁轨上的“分叉开关”：扳动一段可以移动的轨道，让列车从一条线转到另一条线。',
  '三场并设': '一个车站里并排设三组站台：高铁场、城际场、普速场，旅客换乘不用出站。视频叫“三场合一”。',
  '普速场': '南京北站里停普速列车的那一组站台和轨道：5 个站台、9 条轨道，接京沪、宁启的客车。高铁场、城际场同理。',
  '宁启': '“宁”是南京的简称，“启”是启东（江苏南通下面的一个市）。宁启铁路＝南京到启东的铁路。听视频时容易听成“零起”。',
  '京沪': '“京”是北京，“沪”是上海。京沪铁路＝北京到上海的铁路。',
  '津浦': '“津”是天津，“浦”是浦口（南京江北的一个地方）。津浦铁路＝天津到浦口，是京沪铁路北段的前身。',
  '林浦': '“林”是林场站，“浦”是浦口站。林浦线＝林场到浦口的支线（原为 1968 年长江大桥通车前的津浦铁路正线），中途经过浦镇站。现在不跑客车，只跑货车：给浦镇一带的工厂（如造列车的中车浦镇）运货、把新造的列车拉出来。',
  '宁淮': '南京到淮安。',
  '北沿江': '“沿着长江北岸”。北沿江高铁是正在建的新高铁，从上海宝山出发，过长江口到崇明、启东，沿长江北岸经南通、泰州、扬州到南京北站，再往西到合肥，全长约 555 公里，时速 350 公里。它是规划中“沪渝蓉沿江高铁”（上海—武汉—重庆—成都）的最东一段。',
  '乙烯': '一种基础化工原料。“乙烯专用线”（扬子乙烯专用线）1985 年建成、原从浦镇站出岔往东北通到六合大厂/长芦化工区；因北沿江高铁与南京北站建设，已改建约 2.575 公里单线并在 2025 年 1 月改由宁启线殷庄站接轨。',
  '普速': '“普通速度”铁路，相对高铁而言。绿皮车、K/T/Z 字头客车和货车都跑在普速线上，时速一般不超过 160 公里。',
  '高铁': '高速铁路，时速 250—350 公里，只跑 G/D 字头的动车组，不跑货车。',
  '城际': '城际铁路：连接附近几座城市的快速铁路，站距比高铁短，像“跨城地铁”。',
  '枢纽': '几条铁路交汇、车站和线路成片的地区。“南京北枢纽”指南京北站及周边这一片线路。',
  '线路所': '只管道岔和信号的“岔路口”，不上下客、不装卸货，名字写作“××所”。本页出现五个：花旗营线路所（老的，要拆）、浦口北所、毕庄所、永锦路所、高里东所。',
  '联络线': '把两条线路（或同一条线上的两个车站）连起来的短线，让列车能换线走。本页出现三条：林高联络线（京沪线上林场—高里的备用线）、永林联络线（京沪线的北绕新线）、毕庄联络线（宁启线接永林联络线）。点开各自的名字看详情。',
  '专用线': '只给某个工厂或企业运货的铁路支线，不跑客车。',
  '疏解': '把交汇处几股车流理顺、尽量不互相横穿的工程，常见做法是立体交叉：一条线从另一条线上面或下面绕过去。花旗营疏解就是这样。',
  '咽喉': '车站两头、许多股道收拢成少数几条正线的那一段，形状像漏斗的颈部。列车进站出站都要挤过这里。',
  '平面冲突': '原意是两条线在同一平面上交叉、一边过车另一边只能等。视频里用它标出：北站西头的新线和花旗营老弯道压在同一块地上，不能同时存在。',
  '拨接': '拨移加接通：把老线挪过去，和新线接上。',
  '龙口': '新线和老线接起来的那个接口，取“合龙”的意思。这次有两个：西侧龙口在高里东边，东侧龙口在新林场。',
  '割接': '在老线上开个口子（比如装一组道岔），把新线接进来。接上以后，可以两条都通，也可以断开老线、让车全改走新线。',
  '并线': '新线在某个点并进老线，两条合成一条走。',
  '客货分流': '让客车和货车走不同的线路，互不干扰：客车跑得准点，货车也不用老是给客车让路。',
  '封锁': '施工期间暂时禁止列车通过某段线路。',
  '上行': '铁路有方向：一般往北京方向叫“上行”，反方向叫“下行”。京沪线在这里是复线，上行、下行各一条轨道。',
  '复线': '两条轨道并排的铁路：往北京方向和往上海方向各走一条，互不等待。',
};

// 每一步里，生词第一次出现时自动变成可点开的解释
const TERMS = Object.keys(GLOSS).sort((a, b) => b.length - a.length);
function annotate(root) {
  const used = new Set([...root.querySelectorAll('dfn')].map(d => d.dataset.g || d.textContent));
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.parentElement.closest('dfn, h3, .yard, .no-gloss') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (let node of nodes) {
    for (;;) {
      let best = null;
      for (const t of TERMS) {
        if (used.has(t)) continue;
        const i = node.data.indexOf(t);
        if (i >= 0 && (!best || i < best.i)) best = { t, i };
      }
      if (!best) break;
      const hit = node.splitText(best.i);
      const rest = hit.splitText(best.t.length);
      const d = document.createElement('dfn');
      d.dataset.g = best.t;
      d.textContent = best.t;
      hit.replaceWith(d);
      used.add(best.t);
      node = rest;
    }
  }
}
document.querySelectorAll('.step, .hero .lede').forEach(annotate);

const tip = document.getElementById('tip');
function showTip(d) {
  const key = d.dataset.g || d.textContent;
  const txt = GLOSS[key];
  if (!txt) return;
  const b = document.createElement('b'); b.textContent = key;
  tip.replaceChildren(b, txt);
  tip.hidden = false;
  const r = d.getBoundingClientRect();
  const tw = Math.min(340, window.innerWidth - 24);
  tip.style.width = tw + 'px';
  tip.style.left = Math.max(12, Math.min(r.left, window.innerWidth - tw - 12)) + 'px';
  const below = r.bottom + 8;
  tip.style.top = (below + tip.offsetHeight > window.innerHeight ? r.top - tip.offsetHeight - 8 : below) + 'px';
}
document.querySelectorAll('dfn').forEach(d => {
  if (!GLOSS[d.dataset.g || d.textContent]) return;
  d.tabIndex = 0;
  d.addEventListener('mouseenter', () => showTip(d));
  d.addEventListener('focus', () => showTip(d));
  d.addEventListener('click', e => { e.stopPropagation(); showTip(d); });
  d.addEventListener('mouseleave', () => tip.hidden = true);
  d.addEventListener('blur', () => tip.hidden = true);
});
document.addEventListener('click', e => {
  if (!tip.hidden && !e.target.closest('dfn, #tip')) tip.hidden = true;
});
window.addEventListener('scroll', () => tip.hidden = true, { passive: true });

const gl = document.getElementById('glossary-list');
for (const [k, v] of Object.entries(GLOSS)) {
  const dt = document.createElement('dt'); dt.textContent = k;
  const dd = document.createElement('dd'); dd.textContent = v;
  gl.append(dt, dd);
}
const ts = document.getElementById('osm-time');
if (ts && OSM_TIME) ts.textContent = OSM_TIME.slice(0, 10);
