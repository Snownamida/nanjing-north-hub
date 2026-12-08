import { buildMap, Trains, COLORS, W, H } from './map.js';

const svg = document.getElementById('map');
const { items, trainLayer, routePaths } = buildMap(svg);
const trains = new Trains(trainLayer, routePaths);

// ---------- 场景定义 ----------
const GEO = ['l_w', 'l_s', 'l_ne', 'l_river', 'p_gaoli'];
const OLD = [...GEO, 'jh_w', 'jh_old_mid', 'jh_s', 'nq_ne', 'corr', 'nq_old_s', 'loop_e', 'loop_w', 'yixi', 'linpu',
  'p_pkb', 'p_lc_old', 'huaqi', 't_jh', 't_nq', 't_yixi', 't_linpu', 't_huaqi'];
const NOYIXI = OLD.filter(i => i !== 'yixi' && i !== 't_yixi');
const NEW_DET = ['det_w', 'det_tri', 'tri_by', 'det_s', 'jh_s_new', 'p_bz', 'p_yjl', 'p_pkb_s', 'p_lc_new'];
const FINAL = [...GEO, 'jh_w', 'nq_ne', 'corr', ...NEW_DET, 'stn', 'psc', 'nq_new', 'hsr', 'ic', 'p_gld',
  't_det', 't_psc', 't_hsr', 't_ic', 't_tri'];
const VB = [0, 0, W, H];

const T = {
  jhP: (n = 2, route = 'jh_old') => ({ route, color: '#fecaca', label: '京沪普客', n, speed: 150 }),
  jhF: (n = 1, route = 'jh_old') => ({ route, color: '#fb923c', label: '货车', n, speed: 110, phase: 0.37 }),
  nqP: (n = 1, route = 'nq_old') => ({ route, color: '#ddd6fe', label: '宁启客车', n, speed: 140, phase: 0.6 }),
};

const STEPS = {
  intro:    { show: OLD, trains: [T.jhP(), T.nqP()] },
  place:    { show: OLD, hl: [...GEO, 'p_pkb', 'p_lc_old'] },
  jinghu:   { show: OLD, hl: ['jh_w', 'jh_old_mid', 'jh_s', 't_jh', 'l_w', 'l_s', 'p_gaoli', 'p_lc_old'], trains: [T.jhP(2)] },
  ningqi:   { show: OLD, hl: ['nq_ne', 'corr', 'nq_old_s', 'loop_e', 'loop_w', 't_nq', 'l_ne', 'p_pkb', 'p_lc_old'], trains: [T.nqP(1), T.nqP(1, 'nq_old_w')] },
  linpu:    { show: OLD, hl: ['linpu', 't_linpu', 'p_lc_old'] },
  yixi:     { show: OLD, hl: ['yixi', 't_yixi'], trains: [{ route: 'jh_old', color: '#fb923c', label: '货车', speed: 100 }] },
  posts:    { show: [...OLD, 'p_bz', 'p_yjl', 'p_gld', 'p_lc_new'], hl: ['p_bz', 'p_yjl', 'p_gld', 'p_pkb', 'p_gaoli', 'p_lc_old', 'p_lc_new'] },
  huaqi:    { show: OLD, hl: ['huaqi', 't_huaqi', 'loop_e', 'loop_w', 'nq_old_s', 'jh_old_mid', 'jh_w'], vb: [420, 300, 520, 292], trains: [T.nqP(1), T.nqP(1, 'nq_old_w'), T.jhP(1)] },
  mixed:    { show: OLD, hl: ['jh_old_mid', 'jh_w', 'jh_s', 'p_lc_old', 'loop_e', 'loop_w', 'nq_old_s'], trains: [T.jhP(3), T.jhF(2), T.nqP(1)] },
  north:    { show: [...OLD, 'stn', 'det_w', 'det_tri', 'det_s', 'hsr', 'ic', 't_hsr', 't_ic'], plan: ['stn', 'det_w', 'det_tri', 'det_s', 'hsr', 'ic'], hl: ['stn', 'det_w', 'det_tri', 'det_s', 'hsr', 'ic', 't_hsr', 't_ic'] },
  conflict: { show: [...OLD, 'stn', 'conf', 't_conf', 'psc'], plan: ['stn', 'psc'], hl: ['stn', 'conf', 't_conf', 'huaqi', 't_huaqi', 'psc', 'nq_old_s', 'loop_e', 'loop_w'], vb: [440, 280, 500, 281] },
  window:   { show: [...OLD, 'stn'], plan: ['stn'], hl: ['jh_w', 'jh_old_mid', 'jh_s'], trains: [T.jhP(4), T.jhF(3)] },
  yixi_rm:  { show: [...OLD, 'stn', 'x7'], plan: ['stn'], removed: ['yixi'], hl: ['yixi', 't_yixi', 'x7'] },
  step1:    { show: [...NOYIXI, 'stn', 'det_w', 'p_lk_w', 't_det'], plan: ['stn'], draw: ['det_w'], hl: ['det_w', 'p_lk_w', 't_det', 'jh_w'], vb: [300, 230, 640, 360], trains: [T.jhP(2)] },
  step2:    { show: [...NOYIXI, 'stn', 'det_w', 'det_s', 'jh_s_new', 'p_lk_w', 'p_lk_e', 'p_lc_new', 'p_yjl'], plan: ['stn'], draw: ['det_s'], hl: ['det_s', 'jh_s_new', 'p_lk_e', 'p_lc_new', 'p_yjl'], vb: [660, 280, 680, 382] },
  step3:    { show: [...NOYIXI.filter(i => i !== 'p_pkb'), 'stn', 'det_w', 'det_s', 'jh_s_new', 'det_tri', 'tri_by', 'p_bz', 'p_yjl', 'p_pkb_s', 'p_lc_new', 't_tri'], plan: ['stn'], draw: ['det_tri', 'tri_by'], hl: ['det_tri', 'tri_by', 'corr', 'p_bz', 'p_yjl', 'p_pkb_s', 't_tri'], vb: [680, 50, 560, 315] },
  run:      { show: [...NOYIXI.filter(i => i !== 'p_pkb'), 'stn', ...NEW_DET, 't_bend', 't_det'], plan: ['stn'], disused: ['jh_old_mid', 'loop_e', 'loop_w', 'nq_old_s', 'p_lc_old', 'linpu'], hl: ['det_w', 'det_tri', 'tri_by', 'det_s', 'jh_s_new', 't_bend', 't_det', 'jh_w', 'nq_ne'], trains: [T.jhP(2, 'detour'), T.jhF(1, 'detour'), T.nqP(1, 'nq_tmp')] },
  demolish: { show: [...NOYIXI.filter(i => i !== 'p_pkb'), 'stn', ...NEW_DET, 'x1', 'x2', 'x3', 'x4', 'x5', 'x6'], plan: ['stn'], removed: ['jh_old_mid', 'loop_e', 'loop_w', 'nq_old_s', 'p_lc_old', 'linpu', 'huaqi'], hl: ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 't_huaqi', 'huaqi', 'p_lc_old', 'jh_old_mid', 'linpu', 't_linpu'] },
  direct:   { show: FINAL, draw: ['psc', 'nq_new'], hl: ['psc', 'nq_new', 'stn', 't_psc', 'p_gld', 'hsr', 'ic', 't_hsr', 't_ic'], trains: [T.jhP(2, 'jh_final'), T.nqP(1, 'nq_final'), { route: 'hsr', color: '#fbcfe8', label: '高铁', speed: 260 }, { route: 'ic', color: '#bae6fd', label: '城际', speed: 220, phase: .5 }] },
  split:    { show: [...FINAL, 't_bend'], hl: ['psc', 'nq_new', 'stn', 'det_w', 'det_tri', 'det_s', 'jh_s_new', 't_bend', 'jh_w'], counter: true, trains: [T.jhP(2, 'jh_final'), T.nqP(1, 'nq_final'), { route: 'detour', color: '#fb923c', label: '货车 北绕', n: 3, speed: 120 }] },
  yards:    { show: [...FINAL, 't_hsy', 't_icy', 't_pcy'], hl: ['stn', 'hsr', 'ic', 'psc', 'nq_new', 't_hsy', 't_icy', 't_pcy'], vb: [520, 310, 460, 259], trains: [{ route: 'hsr', color: '#fbcfe8', label: '高铁', speed: 200 }, { route: 'ic', color: '#bae6fd', label: '城际', speed: 180, phase: .4 }, T.jhP(1, 'jh_final')] },
  end:      { show: [...FINAL, 't_bend'], trains: [T.jhP(2, 'jh_final'), T.nqP(1, 'nq_final'), { route: 'detour', color: '#fb923c', label: '货车', n: 2, speed: 120 }, { route: 'hsr', color: '#fbcfe8', speed: 260 }, { route: 'ic', color: '#bae6fd', speed: 220, phase: .5 }] },
};

// ---------- 场景切换 ----------
let current = null;
let vbNow = [...VB];
let vbAnim = null;

function setViewBox(target) {
  const from = [...vbNow];
  const t0 = performance.now();
  const dur = 900;
  cancelAnimationFrame(vbAnim);
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur);
    const e = ease(k);
    vbNow = from.map((v, i) => v + (target[i] - v) * e);
    svg.setAttribute('viewBox', vbNow.map(v => v.toFixed(1)).join(' '));
    // 放大时文字别跟着变大太多
    const small = Math.min(1.5, Math.max(1, 860 / (svg.clientWidth || 860)));
    svg.style.setProperty('--zf', ((0.45 + 0.7 * vbNow[2] / W) * small).toFixed(3));
    if (k < 1) vbAnim = requestAnimationFrame(step);
  };
  vbAnim = requestAnimationFrame(step);
}

function apply(id) {
  if (id === current || !STEPS[id]) return;
  const prev = current ? STEPS[current] : null;
  current = id;
  const s = STEPS[id];
  const show = new Set(s.show || []);
  const hl = s.hl ? new Set(s.hl) : null;
  const sets = k => new Set(s[k] || []);
  const plan = sets('plan'), removed = sets('removed'), draw = sets('draw'), disused = sets('disused');
  const prevShow = new Set(prev ? prev.show : []);
  for (const [k, node] of Object.entries(items)) {
    const c = node.classList;
    c.toggle('on', show.has(k));
    c.toggle('dim', show.has(k) && !!hl && !hl.has(k));
    c.toggle('plan', plan.has(k));
    c.toggle('removed', removed.has(k));
    c.toggle('disused', disused.has(k));
    c.remove('draw');
    if (draw.has(k) && !prevShow.has(k)) { void node.getBoundingClientRect(); c.add('draw'); }
  }
  setViewBox(s.vb || VB);
  trains.set(s.trains || []);
  document.getElementById('counter').classList.toggle('on', !!s.counter);
  if (s.counter) runCounter();
  document.querySelectorAll('.step').forEach(el => el.classList.toggle('active', el.dataset.step === id));
  const idx = ORDER.indexOf(id);
  document.querySelectorAll('#dots button').forEach((b, i) => b.classList.toggle('on', i === idx));
}

// 视频里的计数动画：先低后高
let counterTimer = null;
function runCounter() {
  const from = { a: 23, b: 0, c: 0, d: 0 }, to = { a: 65, b: 36, c: 67, d: 1 };
  const t0 = performance.now();
  cancelAnimationFrame(counterTimer);
  const tick = now => {
    const k = Math.min(1, (now - t0) / 2200);
    for (const key of Object.keys(to)) document.getElementById('c_' + key).textContent = Math.round(from[key] + (to[key] - from[key]) * k);
    if (k < 1) counterTimer = requestAnimationFrame(tick);
  };
  counterTimer = requestAnimationFrame(tick);
}

// ---------- 滚动驱动 ----------
const stepsEls = [...document.querySelectorAll('.step')];
const ORDER = stepsEls.map(e => e.dataset.step);
const io = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) apply(e.target.dataset.step);
}, { rootMargin: '-45% 0px -45% 0px' });
stepsEls.forEach(e => io.observe(e));
apply(ORDER[0]);

// 小圆点导航
const dots = document.getElementById('dots');
stepsEls.forEach((e, i) => {
  const b = document.createElement('button');
  b.title = e.querySelector('h3')?.textContent || '';
  b.setAttribute('aria-label', b.title);
  b.onclick = () => e.scrollIntoView({ behavior: 'smooth', block: 'center' });
  dots.appendChild(b);
});

// ---------- 名词小词典 ----------
const GLOSS = {
  '普速': '“普通速度”铁路，相对高铁而言。绿皮车、K/T/Z 字头客车和货车都跑在普速线上，时速一般不超过 160 公里。',
  '疏解': '让几条线路交汇时“各走各的、不在平面上互相穿过”的立体交叉工程。一条线从另一条线上面或下面绕过去，就叫疏解。',
  '咽喉': '车站两头、许多股道收拢成少数几条正线的那一段，形状像漏斗的颈部。列车进站出站都要挤过这里。',
  '平面冲突': '两条进路在同一个平面上交叉：一列车通过时，另一方向的车只能等。它会卡住通过能力，也是安全上的风险点。',
  '拨接': '把既有线路的轨道“拨”到新位置，再与新线接上。施工要在封锁线路的短时间里一口气完成，之后列车就改走新线。',
  '龙口': '新线与既有线最后接通的那个接口。“合龙”的“龙”。龙口一接，列车就从老线换到了新线。',
  '割接': '在龙口处把老线断开、把新线接进来。原本是通信/电力行业的词，铁路施工中也常用。',
  '并线': '新线与老线在某点合并成同一条线走。',
  '线路所': '不办理客货业务、只负责控制道岔和信号的“岔路口”。名字常写作“××所”，比如毕庄所、永锦路所。',
  '联络线': '把两条线路连接起来的短线，让列车能从一条线转到另一条线。',
  '客货分流': '让客车和货车走不同的线路，互不干扰：客车跑得准点，货车也不用老是给客车让路。',
  '车场': '车站里一组并排的股道和站台。南京北站有三个车场：高铁场、城际场、普速场。',
  '正线': '直接连接两个车站、列车通过时走的主要线路（相对于站内的到发线等）。',
  '天窗': '运行图里专门留出的、不开行列车的时间段，用来施工和检修。拨接就要在“天窗”或专门批准的封锁时间里做完。',
  '三角线': '三条线两两相连构成三角形，列车可以在三个方向之间任意转向。',
};
const tip = document.getElementById('tip');
document.querySelectorAll('dfn').forEach(d => {
  const key = d.dataset.g || d.textContent;
  if (!GLOSS[key]) return;
  d.tabIndex = 0;
  const show = () => {
    tip.innerHTML = `<b>${key}</b>${GLOSS[key]}`;
    tip.hidden = false;
    const r = d.getBoundingClientRect();
    const tw = Math.min(320, window.innerWidth - 24);
    tip.style.width = tw + 'px';
    tip.style.left = Math.max(12, Math.min(r.left, window.innerWidth - tw - 12)) + 'px';
    const below = r.bottom + 8;
    tip.style.top = (below + tip.offsetHeight > window.innerHeight ? r.top - tip.offsetHeight - 8 : below) + 'px';
  };
  d.addEventListener('mouseenter', show);
  d.addEventListener('focus', show);
  d.addEventListener('click', show);
  d.addEventListener('mouseleave', () => tip.hidden = true);
  d.addEventListener('blur', () => tip.hidden = true);
});
window.addEventListener('scroll', () => tip.hidden = true, { passive: true });

// 词典区
const gl = document.getElementById('glossary-list');
for (const [k, v] of Object.entries(GLOSS)) {
  const dt = document.createElement('dt'); dt.textContent = k;
  const dd = document.createElement('dd'); dd.textContent = v;
  gl.append(dt, dd);
}
