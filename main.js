import { buildMap, Trains, OSM_TIME } from './map.js';

const { map, items, trainLayer } = buildMap(document.getElementById('map'));
const trains = new Trains(trainLayer);
for (const it of Object.values(items)) it.addTo(map);

// ---------- 视野（真实经纬度） ----------
const B = {
  ov:    [[32.128, 118.572], [32.215, 118.735]],
  core:  [[32.140, 118.600], [32.200, 118.705]],
  huaqi: [[32.150, 118.622], [32.174, 118.682]],
  conf:  [[32.155, 118.628], [32.177, 118.676]],
  linpu: [[32.095, 118.630], [32.175, 118.725]],
  yixi:  [[32.145, 118.640], [32.275, 118.790]],
  s1:    [[32.146, 118.598], [32.194, 118.682]],
  s2:    [[32.140, 118.650], [32.185, 118.708]],
  s3:    [[32.163, 118.640], [32.212, 118.712]],
  yards: [[32.160, 118.638], [32.176, 118.684]],
};

// ---------- 场景定义 ----------
const GEO = ['l_w', 'l_s', 'l_ne', 'p_gaoli', 'p_yongning'];
const OLD = [...GEO, 'jh_w', 'jh_mid', 'jh_lc', 'jh_s', 'nq_ne', 'nq_mid', 'nq_old_s', 'yixi', 'yixi_n', 'linpu', 'linpu3', 'lingao',
  'p_pkb', 'p_lc_old', 'huaqi', 'p_huaqi_st', 't_jh', 't_nq', 't_yixi', 't_linpu', 't_huaqi'];
const NOYIXI = OLD.filter(i => i !== 'yixi' && i !== 't_yixi');
const NOPKB = NOYIXI.filter(i => i !== 'p_pkb');
const YL = ['yl_w', 'yl_ne', 'yl_se'];
const NEW_DET = [...YL, 'bz', 'nq_new_n', 'p_bz', 'p_yjl', 'p_pkb_s', 'p_lc_new'];
const STN = ['stn', 'p_njb'];
const FINAL = [...GEO, 'jh_w', 'jh_lc', 'jh_s', 'nq_ne', 'nq_mid', 'linpu', 'yixi_n', ...NEW_DET, ...STN, 'nq_new_stn', 'jh_new', 'jh_new_w',
  'hsr', 'ic', 'p_gld', 't_yl', 't_psc', 't_hsr', 't_ic', 't_tri', 't_nq', 't_jh'];

const T = {
  jhP: (n = 2, route = 'jh_old') => ({ route, color: '#fecaca', label: '京沪普客', n, speed: 1.8 }),
  jhF: (n = 1, route = 'jh_old') => ({ route, color: '#fb923c', label: '货车', n, speed: 1.2, phase: 0.37 }),
  nqP: (n = 1, route = 'nq_old') => ({ route, color: '#ddd6fe', label: '宁启客车', n, speed: 1.6, phase: 0.6 }),
  hsr: () => ({ route: 'hsr', color: '#fbcfe8', label: '高铁', speed: 3 }),
  ic: () => ({ route: 'ic', color: '#bae6fd', label: '城际', speed: 2.6, phase: .5 }),
};

const STEPS = {
  intro:    { show: OLD, b: 'ov', trains: [T.jhP(), T.nqP()] },
  names:    { show: OLD, b: 'ov', hl: ['t_jh', 't_nq', 't_yixi', 't_linpu', 'l_w', 'l_s', 'l_ne', 'jh_w', 'jh_mid', 'jh_lc', 'jh_s', 'nq_ne', 'nq_mid', 'nq_old_s'] },
  kinds:    { show: OLD, b: 'ov', trains: [T.jhP(2), T.jhF(2), T.nqP()] },
  place:    { show: OLD, b: 'ov', hl: [...GEO, 'p_pkb', 'p_lc_old'] },
  jinghu:   { show: OLD, b: 'ov', hl: ['jh_w', 'jh_mid', 'jh_lc', 'jh_s', 't_jh', 'l_w', 'l_s', 'p_gaoli', 'p_yongning', 'p_lc_old'], trains: [T.jhP(2)] },
  ningqi:   { show: OLD, b: 'ov', hl: ['nq_ne', 'nq_mid', 'nq_old_s', 't_nq', 'l_ne', 'p_pkb', 'p_lc_old'], trains: [T.nqP(1), T.nqP(1, 'nq_old_w')] },
  linpu:    { show: [...OLD, 't_lingao', 't_linpu3', 'p_puzhen', 'p_pukou', 'p_lc_new'], b: 'linpu', hl: ['linpu', 'linpu3', 't_linpu', 't_linpu3', 'lingao', 't_lingao', 'p_lc_old', 'p_lc_new', 'p_puzhen', 'p_pukou'], trains: [{ route: 'linpu', color: '#fb923c', label: '货车', speed: 0.9 }] },
  yixi:     { show: [...OLD, 't_yixi_n', 'p_dachang'], b: 'yixi', hl: ['yixi', 'yixi_n', 't_yixi', 't_yixi_n', 'p_dachang'], trains: [{ route: 'jh_old', color: '#fb923c', label: '货车', speed: 1.1 }] },
  posts:    { show: [...OLD, 'p_bz', 'p_yjl', 'p_gld', 'p_lc_new'], b: 'core', hl: ['p_bz', 'p_yjl', 'p_gld', 'p_pkb', 'p_gaoli', 'p_lc_old', 'p_lc_new'] },
  huaqi:    { show: OLD, b: 'huaqi', hl: ['huaqi', 't_huaqi', 'nq_old_s', 'jh_mid', 'lingao', 'p_huaqi_st'], trains: [T.nqP(1), T.nqP(1, 'nq_old_w'), T.jhP(1)] },
  mixed:    { show: OLD, b: 'core', hl: ['jh_mid', 'jh_w', 'jh_lc', 'jh_s', 'p_lc_old', 'nq_old_s'], trains: [T.jhP(3), T.jhF(2), T.nqP(1)] },
  north:    { show: [...OLD, ...STN, ...YL, 'hsr', 'ic', 't_hsr', 't_ic'], b: 'core', plan: ['stn', ...YL, 'hsr', 'ic'], hl: [...STN, ...YL, 'hsr', 'ic', 't_hsr', 't_ic'] },
  conflict: { show: [...OLD, ...STN, 'p_conf', 'jh_new'], b: 'conf', plan: ['stn', 'jh_new'], hl: [...STN, 'p_conf', 'huaqi', 't_huaqi', 'jh_new', 'nq_old_s', 'lingao'] },
  window:   { show: [...OLD, ...STN], b: 'core', plan: ['stn'], hl: ['jh_w', 'jh_mid', 'jh_lc', 'jh_s'], trains: [T.jhP(4), T.jhF(3)] },
  yixi_rm:  { show: [...OLD, ...STN, 'x_yixi', 't_yixi_n', 'p_dachang'], b: 'yixi', plan: ['stn'], removed: ['yixi'], hl: ['yixi', 'yixi_n', 't_yixi', 't_yixi_n', 'p_dachang', 'x_yixi'] },
  step1:    { show: [...NOYIXI, ...STN, 'yl_w', 'p_lk_w', 't_yl'], b: 's1', plan: ['stn'], draw: ['yl_w'], hl: ['yl_w', 'p_lk_w', 't_yl', 'jh_w'], trains: [T.jhP(2)] },
  step2:    { show: [...NOYIXI, ...STN, 'yl_w', 'yl_se', 'p_lk_w', 'p_lk_e', 'p_lc_new', 'p_yjl'], b: 's2', plan: ['stn'], draw: ['yl_se'], hl: ['yl_se', 'p_lk_e', 'p_lc_new', 'p_yjl', 'jh_lc', 'jh_s'] },
  step3:    { show: [...NOPKB, ...STN, ...NEW_DET, 't_tri', 't_bz'], b: 's3', plan: ['stn'], draw: ['yl_ne', 'bz', 'nq_new_n'], hl: ['yl_ne', 'bz', 'nq_new_n', 'nq_mid', 'p_bz', 'p_yjl', 'p_pkb_s', 't_tri', 't_bz'] },
  run:      { show: [...NOPKB, ...STN, ...NEW_DET, 't_bend', 't_yl'], b: 'core', plan: ['stn'], disused: ['jh_mid', 'nq_old_s', 'lingao', 'p_lc_old', 'linpu3'], hl: [...YL, 'bz', 'nq_new_n', 'jh_w', 'jh_lc', 'jh_s', 'nq_ne', 't_bend', 't_yl'], trains: [T.jhP(2, 'detour'), T.jhF(1, 'detour'), T.nqP(1, 'nq_tmp')] },
  demolish: { show: [...NOPKB, ...STN, ...NEW_DET, 'x_lc', 'x_hq1', 'x_hq2', 'x_jh', 'x_lp', 'x_lg', 't_linpu3'], b: 'core', plan: ['stn'], removed: ['jh_mid', 'nq_old_s', 'lingao', 'linpu3', 'p_lc_old', 'huaqi'], hl: ['x_lc', 'x_hq1', 'x_hq2', 'x_jh', 'x_lp', 'x_lg', 't_huaqi', 'huaqi', 'p_lc_old', 'jh_mid', 'nq_old_s', 'lingao', 'linpu3'] },
  direct:   { show: FINAL, b: 'core', draw: ['jh_new', 'jh_new_w', 'nq_new_stn'], hl: ['jh_new', 'jh_new_w', 'nq_new_stn', ...STN, 't_psc', 'p_gld', 'hsr', 'ic', 't_hsr', 't_ic'], trains: [T.jhP(2, 'jh_final'), T.nqP(1, 'nq_final'), T.hsr(), T.ic()] },
  split:    { show: [...FINAL, 't_bend'], b: 'core', hl: ['jh_new', 'jh_new_w', 'nq_new_stn', ...STN, ...YL, 'jh_w', 'jh_lc', 'jh_s', 't_bend', 't_yl'], counter: true, trains: [T.jhP(2, 'jh_final'), T.nqP(1, 'nq_final'), { route: 'detour', color: '#fb923c', label: '货车 北绕', n: 3, speed: 1.3 }] },
  yards:    { show: [...FINAL, 't_hsy', 't_icy', 't_pcy'], b: 'yards', hl: [...STN, 'hsr', 'ic', 'jh_new', 'nq_new_stn', 't_hsy', 't_icy', 't_pcy'], trains: [T.hsr(), T.ic(), T.jhP(1, 'jh_final')] },
  end:      { show: [...FINAL, 't_bend'], b: 'ov', trains: [T.jhP(2, 'jh_final'), T.nqP(1, 'nq_final'), { route: 'detour', color: '#fb923c', label: '货车', n: 2, speed: 1.3 }, T.hsr(), T.ic()] },
};

// ---------- 场景切换 ----------
const FAMILIES = [
  ['jh_w', 'jh_mid', 'jh_lc', 'jh_s'],                       // 京沪线
  ['nq_ne', 'nq_mid', 'nq_old_s', 'nq_new_n', 'nq_new_stn'], // 宁启线
  ['yl_w', 'yl_ne', 'yl_se'],                                // 永林联络线
  ['jh_new', 'jh_new_w'],                                    // 京沪新客线
  ['yixi', 'yixi_n'], ['linpu'],
];
function elsOf(layer) {
  if (layer.getLayers) return layer.getLayers().flatMap(elsOf);
  const el = layer.getElement && layer.getElement();
  return el ? [el] : [];
}

let current = null;
function apply(id) {
  if (id === current || !STEPS[id]) return;
  const prev = current ? STEPS[current] : null;
  current = id;
  const s = STEPS[id];
  const show = new Set(s.show || []);
  const hl = s.hl ? new Set(s.hl) : null;
  // 同一条线被切成了好几段数据；只要高亮其中一段，就整条一起高亮，免得一条线半亮半暗
  if (hl) for (const fam of FAMILIES) if (fam.some(k => hl.has(k))) fam.forEach(k => hl.add(k));
  const sets = k => new Set(s[k] || []);
  const plan = sets('plan'), removed = sets('removed'), draw = sets('draw'), disused = sets('disused');
  const prevShow = new Set(prev ? prev.show : []);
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
      if (draw.has(k) && !prevShow.has(k) && el.getTotalLength) {
        el.style.setProperty('--len', Math.ceil(el.getTotalLength()));
        void el.getBoundingClientRect();
        c.add('draw');
      }
    }
  }
  map.flyToBounds(B[s.b || 'ov'], { duration: 1.1, padding: [16, 16] });
  trains.set(s.trains || []);
  document.getElementById('counter').classList.toggle('on', !!s.counter);
  if (s.counter) runCounter();
  document.querySelectorAll('.step').forEach(el => el.classList.toggle('active', el.dataset.step === id));
  const idx = ORDER.indexOf(id);
  document.querySelectorAll('#dots button').forEach((b, i) => b.classList.toggle('on', i === idx));
}
// 地图缩放后线长会变，“画线”动画结束就去掉，避免残留虚线
map.on('zoomend', () => setTimeout(() => document.querySelectorAll('#map .draw').forEach(e => e.classList.remove('draw')), 1600));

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
map.fitBounds(B.ov);
const io = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) apply(e.target.dataset.step);
}, { rootMargin: '-45% 0px -45% 0px' });
stepsEls.forEach(e => io.observe(e));
apply(ORDER[0]);

const dots = document.getElementById('dots');
const goTo = i => stepsEls[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
stepsEls.forEach((e, i) => {
  const b = document.createElement('button');
  b.title = e.querySelector('h3')?.textContent || '';
  b.setAttribute('aria-label', b.title);
  b.onclick = () => goTo(i);
  dots.appendChild(b);
});

// ---------- 键盘：↑ ↓ 翻到上一步 / 下一步 ----------
const scrollyEl = document.querySelector('.scrolly');
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  const down = e.key === 'ArrowDown' || e.key === 'PageDown';
  const up = e.key === 'ArrowUp' || e.key === 'PageUp';
  if (!down && !up) return;
  const r = scrollyEl.getBoundingClientRect();
  const before = r.top > innerHeight * 0.5;     // 还在开头
  const after = r.bottom < innerHeight * 0.5;   // 已到结尾的时间线、词典
  const idx = ORDER.indexOf(current);
  if (down) {
    if (after) return;
    e.preventDefault();
    if (before) goTo(0);
    else if (idx < ORDER.length - 1) goTo(idx + 1);
    else document.querySelector('.after').scrollIntoView({ behavior: 'smooth' });
  } else {
    if (before) return;
    e.preventDefault();
    if (after) goTo(ORDER.length - 1);
    else if (idx > 0) goTo(idx - 1);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

// ---------- 名词小词典 ----------
const GLOSS = {
  '永宁上改线': '“上改线”是“上行线改线”的简称：京沪线往北京方向的那条轨道换了一条新路走。因为新路经过永宁镇，所以叫永宁上改线，2007 年启用，长 12.8 公里。',
  '林浦三线': '林浦线在林场这头的第三条轨道。林浦上行线、下行线从原林场站西头出发；林浦三线从原林场站东头出发，先贴着京沪线往南，到新林场一带再并入前两条。视频标注它要拆除。',
  '到发线': '车站里供列车停下来的股道：停站上下客、等待会车或让别的车先过。直接穿站而过的叫正线。',
  '毕庄联络线': '这次新修的短线：从宁启线上的毕庄所，沿老宁启线的位置往西南，到浦口北所接上永林联络线。有了它，宁启方向（扬州）来的车可以不进北站，经永林联络线往西去高里、徐州。（走向按 OpenStreetMap 地图判断）',
  '永林联络线': '这次改造新修的绕行线。西头在高里东边接京沪线（西侧龙口），向北绕到浦口北所，再向东、向南到新林场接回京沪线（东侧龙口）；中途在浦口北所接毕庄联络线，在永锦路所接宁启新线。过渡期京沪客车、货车都走它；北站建成后，它成为京沪货车绕开北站的“外绕货线”。名字里的“永”“林”应取自永宁镇和林场（推测）。',
  '林高联络线': '林场站—高里站之间的一条单线。它原本是京沪线往北京方向的那条轨道；2007 年这条轨道在林场—高里之间改走更西边的新路（叫“永宁上改线”），旧轨道没拆，改名林高联络线，当备用线用。两头连的都是京沪线上的车站。',
  '既有交织': '视频第一幕的标题。“既有”是铁路行话，指已经在用的线路（既有线＝老线）；“交织”指几股车流在同一段线路上互相穿插、抢道。合起来就是“改造前，几条老线搅在一起”。',
  '拨线绕行': '视频第二幕的标题：把线路“拨”到新的位置，让火车暂时绕远路走，好腾出老线来施工。',
  '拆老建新': '视频第三幕的标题：老线没车了，拆掉老线、老站，在原地建新的。',
  '绕行': '火车暂时不走原来的路，改走一条更远的路。这里指京沪线的车改走北边的永林联络线。',
  '北绕': '从北边绕过去。这里指列车不穿过南京北站一带，而是沿北边的永林联络线绕一圈再南下。',
  '大弯道': '视频对北绕线的叫法：比原来的直线多绕了一个大弯，长 2.8 公里左右。',
  '拨移': '用机械把整段铁轨（连同轨枕）横着推到旁边的新位置。拨移量就是推了多远，这次最大 4 米。',
  '捣固': '用捣固机把轨枕下面的石子砸实、垫平。轨道挪过位置后必须捣固，否则列车压上去会沉陷、晃动。',
  '道岔': '铁轨上的“分叉开关”：扳动一段可以移动的轨道，让列车从一条线转到另一条线。',
  '外绕线': '从城区或车站外围绕过去的线路。规划里的“京沪客车外绕线”指的就是这类绕行新线。',
  '站房': '车站的房子：售票厅、候车室、进出站通道都在里面。站台和铁轨在站房旁边或下面。',
  '站场': '车站里铺着铁轨和站台的那一大片地方（相对于站房）。',
  '中间站': '线路中途的小站，主要让列车停靠、交会，不是起点、终点或编组的大站。',
  '动车组': '自带动力、首尾都能开的成组列车，高铁上跑的“和谐号”“复兴号”都是。',
  '立交': '立体交叉：一条路从另一条路上面跨过去，互不干扰，比如城市里的立交桥。',
  '走廊': '这里指一条狭长的、可以铺铁轨的空地带。乙烯线拆掉后，林场东边就空出一条南北走廊。',
  '落子': '下棋的说法，这里指南京北站选定位置、开始建设。',
  '三场合一': '高铁场、城际场、普速场三个车场建在同一个车站里，旅客换乘不用出站。官方说法叫“三场并设”。',
  '三场并设': '同“三场合一”：三个车场并排设在一个车站里。',
  '普速场': '车站里专门停普速列车的那一组站台和股道。南京北站的普速场是 5 个站台、9 条股道，接京沪、宁启的客车。',
  '轮渡': '用船运火车：把车厢开上专门的渡船，摆渡过江，再开下来接着走。南京长江大桥建成前就是这样过江的。',
  '字头': '车次号前面的字母：G、D 是高铁动车，K、T、Z 是普速客车。',
  '停办客运': '车站不再上下旅客、不卖客票，但可能还在办货运。',
  '宁启': '“宁”是南京的简称，“启”是启东（江苏南通下面的一个市）。宁启铁路＝南京到启东的铁路。听视频时容易听成“零起”。',
  '京沪': '“京”是北京，“沪”是上海。京沪铁路＝北京到上海的铁路。',
  '津浦': '“津”是天津，“浦”是浦口（南京江北的一个地方）。津浦铁路＝天津到浦口，是京沪铁路北段的前身。',
  '沪宁': '上海到南京。',
  '林浦': '“林”是林场站，“浦”是浦口站。林浦线＝林场到浦口的支线，中途经过浦镇站。现在不跑客车，只跑货车：给浦镇一带的工厂（如造列车的中车浦镇）运货、把新造的列车拉出来。',
  '宁淮': '南京到淮安。',
  '宁滁': '南京到滁州（安徽）。',
  '北沿江': '“沿着长江北岸”。北沿江高铁从上海出发，沿长江北岸经南通、扬州到南京北站，再往合肥。它是“沪渝蓉高铁”（上海—重庆—成都）的一段。',
  '乙烯': '一种基础化工原料。“乙烯专用线”是给化工厂运货的铁路，往北通到六合大厂一带的化工区。',
  '普速': '“普通速度”铁路，相对高铁而言。绿皮车、K/T/Z 字头客车和货车都跑在普速线上，时速一般不超过 160 公里。',
  '高铁': '高速铁路，时速 250—350 公里，只跑 G/D 字头的动车组，不跑货车。',
  '城际': '城际铁路：连接附近几座城市的快速铁路，站距比高铁短，像“跨城地铁”。',
  '普客': '普通旅客列车，也就是走普速线的客车（K、T、Z 字头，或没有字母的慢车）。',
  '班列': '有固定车次、固定时刻的货运列车，比如中欧班列。普通货车则是“攒够了就发”。',
  '枢纽': '几条铁路交汇、车站和线路成片的地区。“南京北枢纽”指南京北站及周边这一片线路。',
  '线路所': '不办理客货业务、只管道岔和信号的“岔路口”，名字写作“××所”。本页的四个：浦口北所（永林联络线接毕庄联络线）、毕庄所（宁启线分出毕庄联络线）、永锦路所（宁启新线接永林联络线）、高里东所（京沪新客线从京沪线分出）。位置是我按线路交汇处标的。',
  '联络线': '把两条线路（或同一条线上的两个车站）连起来的短线，让列车能换线走。本页出现三条：林高联络线（京沪线上林场—高里的备用线）、永林联络线（京沪线的北绕新线）、毕庄联络线（宁启线接永林联络线）。点开各自的名字看详情。',
  '专用线': '只给某个工厂或企业运货的铁路支线，不跑客车。',
  '支线': '从主要干线上分出去、通往某个地方的较短线路。',
  '干线': '连接大城市、运量很大的主要铁路，比如京沪铁路。',
  '疏解': '让几条线路交汇时不在平面上互相穿过的立体交叉工程：一条线从另一条线上面或下面绕过去。这里的花旗营疏解，是让宁启线能同时接到京沪线的西去（徐州）和南下（南京站）两个方向，又不横穿京沪线的轨道。',
  '咽喉': '车站两头、许多股道收拢成少数几条正线的那一段，形状像漏斗的颈部。列车进站出站都要挤过这里。',
  '平面冲突': '两条进路在同一个平面上交叉：一列车通过时，另一方向的车只能等。它会卡住通过能力，也是安全上的风险点。',
  '拨接': '把既有线路的轨道“拨”到新位置，再与新线接上。施工要在封锁线路的短时间里一口气完成，之后列车就改走新线。',
  '龙口': '新线与既有线最后接通的那个接口，取“合龙”的意思。这次有两个：西侧龙口在高里东边，永林联络线西头接京沪线的地方；东侧龙口在新林场，永林联络线东头接回京沪线的地方。',
  '割接': '在龙口处把老线断开、把新线接进来。',
  '并线': '新线与老线在某点合并成同一条线走。',
  '客货分流': '让客车和货车走不同的线路，互不干扰：客车跑得准点，货车也不用老是给客车让路。',
  '车场': '车站里一组并排的股道和站台。南京北站有三个车场：高铁场、城际场、普速场。',
  '股道': '车站里的一条条铁轨（一“线”）。“5 台 9 线”就是 5 个站台、9 条股道。',
  '正线': '直接连接两个车站、列车通过时走的主要线路（相对于站内的到发线等）。',
  '天窗': '运行图里专门留出的、不开行列车的时间段，用来施工和检修。拨接就要在“天窗”或专门批准的封锁时间里做完。',
  '封锁': '施工期间暂时禁止列车通过某段线路。',
  '上行': '铁路有方向：一般往北京方向叫“上行”，反方向叫“下行”。京沪线在这里是复线，上行、下行各一条轨道。2026 年 1 月 12 日先把上行线拨到新林场站，1 月 22 日再拨下行线。',
  '复线': '有两条并排轨道的铁路，上行、下行各走一条，互不等待。只有一条轨道的叫“单线”。',
  '三角线': '三条线两两相连构成三角形，列车可以在三个方向之间任意转向。这里的三角是：浦口北所—毕庄所（毕庄联络线）、毕庄所—永锦路所（宁启新线）、永锦路所—浦口北所（永林联络线）。宁启、京沪西去、京沪南下三个方向因此都能互通。',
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
  d.addEventListener('click', () => showTip(d));
  d.addEventListener('mouseleave', () => tip.hidden = true);
  d.addEventListener('blur', () => tip.hidden = true);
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
