/* 무지개 사다리 — 1부터 100까지, 사다리는 올라가고 미끄럼틀은 내려가요 (2~4명) */
'use strict';
const HUB = '../';

const Q = new URLSearchParams(location.search);
const AUTO = Q.has('auto');
const NOSAVE = AUTO || Q.has('nosave');
const SP = () => (AUTO ? 0 : 1);
const wait = ms => new Promise(r => setTimeout(r, ms * SP()));
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const IMG = k => `../img/fluent/${k}.png`;
const rnd = n => Math.floor(Math.random() * n);
const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
const SAVE = 'ld-save-v1', GOAL = 100;
// 숫자 뒤 '으로/로': 십·백(0), 삼(3), 육(6)으로 끝나면 '으로'
const ro = n => (n % 10 === 0 || n % 10 === 3 || n % 10 === 6 ? '으로' : '로');

/* ---------- 테마 판: 규칙은 같고 그림과 위치가 달라요 ----------
   위치는 시뮬레이션으로 골라서 세 판 모두 게임 길이가 같아요 (2명 중앙 약 10바퀴, 딱 맞춤 약 16바퀴) */
const THEMES = {
  rainbow: { name: '무지개 마을', icon: 'rainbow', up: '사다리', down: '미끄럼틀', upImg: null, downImg: null,
    L: { 3: 19, 7: 35, 15: 37, 22: 58, 41: 63, 50: 69, 66: 87, 72: 93 }, S: { 26: 5, 39: 18, 54: 32, 62: 43, 85: 64, 91: 72, 96: 77, 98: 83 }, T: [12, 47, 78],
    rows: ['#ffb3c1', '#ffd1a6', '#fff1a1', '#c9f2a8', '#a8e6f0', '#b8c8ff', '#d8b8ff', '#ffc2e2', '#ffd1a6', '#fff1a1'],
    slc: ['#ff6b9a', '#9b6bff', '#ff9f43', '#39b6ff', '#2fc56a'], rail: '#d98a2b', rung: '#ffd27a', bg: 'radial-gradient(circle at 30% 15%, #e9ffd9, #a8e08a 55%, #6cc25a)' },
  sea: { name: '바다 나라', icon: 'whale', up: '고래 물기둥', down: '문어 미끄럼', upImg: 'whale', downImg: 'octopus',
    L: { 2: 24, 14: 35, 21: 49, 22: 58, 27: 46, 37: 53, 50: 72, 70: 91 }, S: { 31: 12, 36: 15, 51: 32, 60: 41, 76: 54, 88: 67, 89: 74, 92: 71 }, T: [30, 42, 82],
    rows: ['#fff0c2', '#ffe7b0', '#c9f2e9', '#b5ecdf', '#a8e6f0', '#9fdcff', '#b8e1ff', '#a6d8f5', '#bfe3ff', '#d6f5ff'],
    slc: ['#ff7aa8', '#b06bff', '#ff8a4c', '#ff5d7a'], rail: '#2f86f6', rung: '#bfe9ff', bg: 'radial-gradient(circle at 30% 15%, #e6fbff, #7fd3f5 55%, #2f9bd8)' },
  space: { name: '우주 여행', icon: 'rocket', up: '로켓', down: '혜성 미끄럼', upImg: 'rocket', downImg: 'comet',
    L: { 2: 38, 3: 19, 11: 32, 24: 43, 28: 49, 40: 62, 51: 79, 60: 82 }, S: { 30: 15, 50: 29, 56: 37, 65: 44, 71: 52, 84: 63, 88: 69, 90: 68 }, T: [12, 59, 86],
    rows: ['#c7c2ff', '#b9b3f5', '#d2c9ff', '#c4d0ff', '#b8c4f7', '#d0c7f7', '#c7bdf2', '#bfc9ff', '#d6cfff', '#c9c4f5'],
    slc: ['#ffb84d', '#ff6b9a', '#4dd2ff', '#9bff6b'], rail: '#9aa3c2', rung: '#eef1ff', bg: 'radial-gradient(circle at 30% 15%, #4a3f9e, #2a2466 55%, #15123a)' },
};
let TH = THEMES.rainbow, LADDERS = TH.L, SLIDES = TH.S, TREASURE = TH.T;
const useTheme = k => { TH = THEMES[k] || THEMES.rainbow; LADDERS = TH.L; SLIDES = TH.S; TREASURE = TH.T; };

// 칸 번호 → 줄·칸 (아래에서 위로, 줄마다 방향이 바뀌는 지그재그)
const rc = n => { const i = n - 1, rb = Math.floor(i / 10), ci = i % 10; return [9 - rb, rb % 2 ? 9 - ci : ci]; };
const ctr = n => { const [r, c] = rc(n); return [c * 10 + 5, r * 10 + 5]; }; // 판 그림 좌표(0~100)

const ANIMALS = [['rabbit', '토끼'], ['dog', '강아지'], ['cat', '고양이'], ['fox', '여우'], ['tiger', '호랑이'], ['penguin', '펭귄'], ['pig', '돼지'], ['lion', '사자']];
const PCOL = ['#ff4f6d', '#2f86f6', '#1fb36b', '#ff9a1a'];

/* ---------- 소리, 목소리 ---------- */
const SET = Object.assign({ sound: true }, JSON.parse(localStorage.getItem('wt-set') || '{}'));
let AC = null;
const ac = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, d = 0.12, type = 'sine', vol = 0.12, at = 0, f2) {
  if (AUTO || !SET.sound) return; const a = ac(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
const SFX = {
  click: () => tone(520, 0.07, 'triangle', 0.1),
  step: k => tone(560 + k * 40, 0.08, 'triangle', 0.09),
  roll: () => { for (let k = 0; k < 9; k++) tone(180 + rnd(260), 0.05, 'square', 0.04, k * 0.09); },
  up: () => [392, 494, 587, 698, 784, 988, 1175].forEach((f, k) => tone(f, 0.13, 'triangle', 0.1, k * 0.11)),
  down: () => { tone(1100, 1.0, 'sine', 0.12, 0, 220); tone(1650, 1.0, 'sine', 0.03, 0, 330); },
  six: () => [659, 880].forEach((f, k) => tone(f, 0.14, 'square', 0.06, k * 0.1)),
  bounce: () => tone(300, 0.25, 'square', 0.06, 0, 160),
  card: () => tone(400, 0.35, 'sine', 0.1, 0, 1200),
  win: () => [523, 659, 784, 659, 784, 1047].forEach((f, k) => tone(f, 0.18, 'triangle', 0.1, k * 0.11)),
};
let voiceKo = null;
const pickVoice = () => { try { voiceKo = speechSynthesis.getVoices().find(v => /^ko/i.test(v.lang)) || null; } catch (e) {} };
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(t) {
  if (AUTO || !SET.sound || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g, '')); u.lang = 'ko-KR'; u.rate = 1.02; u.pitch = 1.15; if (voiceKo) u.voice = voiceKo; speechSynthesis.speak(u); } catch (e) {}
}

/* ---------- 상태 ---------- */
let G = null;
const PEL = [];
const STATS = [];
const animalName = a => ANIMALS.find(x => x[0] === a)[1];
const newGame = (picks, names = {}, exact = false, theme = 'rainbow') => ({
  players: picks.map((a, k) => ({ idx: k, animal: a, name: (names[a] || '').trim() || animalName(a), color: PCOL[k], pos: 1, rank: 0, up: 0, down: 0, stars: 0 })),
  cur: 0, done: [], exact, turns: 0, over: false, firstAt: 0, theme: THEMES[theme] ? theme : 'rainbow',
});
const save = () => { if (!NOSAVE && G && !G.over) try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (e) {} };
const loadSaved = () => { if (NOSAVE) return null; try { const g = JSON.parse(localStorage.getItem(SAVE) || 'null'); return g && !g.over && g.players ? g : null; } catch (e) { return null; } };
const active = () => G.players.filter(q => !q.rank);

/* ---------- 화면 크기 ---------- */
function layout() {
  const vw = innerWidth, vh = innerHeight, land = vw >= vh * 1.05;
  const S = Math.floor(land ? Math.min(vh - 24, vw * 0.6) : Math.min(vw - 20, vh * 0.6));
  const r = document.documentElement.style;
  r.setProperty('--S', S + 'px'); r.setProperty('--u', (S / 100) + 'px');
  $('#app').className = land ? 'land' : 'port';
  placeAll();
}
addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 120); });

/* ---------- 판 그리기 ---------- */
const CELL = [];
function ladderSVG(a, b) {
  const [x1, y1] = ctr(a), [x2, y2] = ctr(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy * 1.8, ny = ux * 1.8;
  const s = 2.4, A = [x1 + ux * s, y1 + uy * s], B = [x2 - ux * s, y2 - uy * s];
  const rail = (k, w, c) => `<line x1="${(A[0] + nx * k).toFixed(2)}" y1="${(A[1] + ny * k).toFixed(2)}" x2="${(B[0] + nx * k).toFixed(2)}" y2="${(B[1] + ny * k).toFixed(2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const n = Math.max(2, Math.round((L - 2 * s) / 3.3)), rungs = (w, c) => Array.from({ length: n }, (_, k) => {
    const t = (k + 0.5) / n, px = A[0] + (B[0] - A[0]) * t, py = A[1] + (B[1] - A[1]) * t;
    return `<line x1="${(px - nx).toFixed(2)}" y1="${(py - ny).toFixed(2)}" x2="${(px + nx).toFixed(2)}" y2="${(py + ny).toFixed(2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  }).join('');
  const icon = TH.upImg ? `<image href="${IMG(TH.upImg)}" x="${x1 - 4}" y="${y1 - 3.2}" width="8" height="8"/>` : '';
  return `<g class="ladder" data-a="${a}">${rungs(1.5, '#1d1b4b')}${rail(1, 1.7, '#1d1b4b')}${rail(-1, 1.7, '#1d1b4b')}${rungs(0.8, TH.rung)}${rail(1, 0.95, TH.rail)}${rail(-1, 0.95, TH.rail)}${icon}</g>`;
}
// 미끄럼틀은 S자로 휘어진 길: 위(시작)에서 아래(끝)로
function slidePts(a, b) {
  const P0 = ctr(a), P3 = ctr(b), dx = P3[0] - P0[0], dy = P3[1] - P0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, k = Math.min(9, L * 0.28);
  return [P0, [P0[0] + dx * 0.33 + nx * k, P0[1] + dy * 0.33 + ny * k], [P0[0] + dx * 0.66 - nx * k, P0[1] + dy * 0.66 - ny * k], P3];
}
const bez = (P, t) => { const m = 1 - t; return [0, 1].map(j => m * m * m * P[0][j] + 3 * m * m * t * P[1][j] + 3 * m * t * t * P[2][j] + t * t * t * P[3][j]); };
function slideSVG(a, b, col) {
  const P = slidePts(a, b), d = `M${P[0].join(' ')} C${P[1].join(' ')} ${P[2].join(' ')} ${P[3].join(' ')}`;
  return `<g class="slide" data-a="${a}"><path d="${d}" fill="none" stroke="#1d1b4b" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="3 2.2"/>
    ${TH.downImg ? `<image href="${IMG(TH.downImg)}" x="${P[0][0] - 4}" y="${P[0][1] - 4.2}" width="8" height="8"/>` : `<circle cx="${P[0][0]}" cy="${P[0][1]}" r="2.9" fill="${col}" stroke="#1d1b4b" stroke-width=".7"/><circle cx="${P[0][0]}" cy="${P[0][1]}" r="1.1" fill="#fff"/>`}</g>`;
}
// 판(칸·그림)은 테마마다 새로 그려요
function drawBoard() {
  const cells = $('#cells'); cells.innerHTML = ''; $('#nums').innerHTML = '';
  document.body.style.background = TH.bg;
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
    const rb = 9 - r, n = rb * 10 + (rb % 2 ? 9 - c : c) + 1, d = el('div', 'cell');
    d.style.setProperty('--bg', TH.rows[rb]);
    if ((r + c) % 2) d.classList.add('alt');
    if (n === 1) { d.classList.add('start'); d.innerHTML = `<img class="deco" src="${IMG('house')}" alt="">`; }
    if (TREASURE.includes(n)) { d.classList.add('gift'); d.innerHTML = `<img class="deco" src="${IMG('wrapped_gift')}" alt="">`; }
    if (n === GOAL) { d.classList.add('goal'); d.innerHTML = `<img class="deco" src="${IMG('trophy')}" alt="">`; }
    const t = el('div', 'nc' + (n % 10 ? '' : ' ten') + (n === 1 || n === GOAL ? ' end' : ''), `<span class="n">${n}</span>${n === 1 ? '<span class="lab">출발</span>' : n === GOAL ? '<span class="lab">도착</span>' : ''}`);
    cells.append(d); $('#nums').append(t); CELL[n] = d;
  }
  let k = 0;
  $('#art').innerHTML = Object.entries(SLIDES).map(([a, b]) => slideSVG(+a, b, TH.slc[k++ % TH.slc.length])).join('') + Object.entries(LADDERS).map(([a, b]) => ladderSVG(+a, b)).join('');
}
function buildBoard() {
  drawBoard();
  $('#d1').innerHTML = $('#d2').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<div class="face f${n}">${Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`).join('');
  const rollFromPlayer = () => { if (!$('#roll').disabled) doRoll(); };
  $('#roll').onclick = rollFromPlayer; $('#dice').onclick = rollFromPlayer;
  $('#bHome').onclick = () => { save(); location.href = HUB; };
  $('#bRules').onclick = () => showRules();
  $('#bSound').onclick = () => { SET.sound = !SET.sound; localStorage.setItem('wt-set', JSON.stringify(SET)); if (!SET.sound) try { speechSynthesis.cancel(); } catch (e) {} soundIcon(); };
  soundIcon();
  document.body.append(Object.assign(el('div'), { id: 'modal', hidden: true }));
}
const soundIcon = () => { $('#bSound').innerHTML = SET.sound ? '소리 켬' : '소리 끔'; };

function buildPlayers() {
  const box = $('#players'); box.innerHTML = '';
  const pw = $('#pawns'); pw.innerHTML = '';
  for (const p of G.players) {
    const c = el('div', 'pl');
    c.style.setProperty('--pc', p.color);
    c.innerHTML = `<img src="${IMG(p.animal)}" alt=""><span class="nm">${p.name}</span><b class="pos"></b><span class="ex"></span>`;
    box.append(c);
    const d = el('div', 'pawn', `<img src="${IMG(p.animal)}" alt="">`);
    d.style.setProperty('--pc', p.color); pw.append(d);
    PEL[p.idx] = { card: c, pawn: d };
  }
}
function renderPlayers() {
  for (const p of G.players) {
    const c = PEL[p.idx].card;
    c.classList.toggle('cur', p.idx === G.cur && !G.over && !p.rank);
    c.classList.toggle('fin', !!p.rank);
    c.querySelector('.pos').innerHTML = p.rank ? `${p.rank}등` : p.pos;
    c.querySelector('.ex').innerHTML = (p.stars ? `<span class="st"><img src="${IMG('star')}" alt="">${p.stars}</span>` : '');
  }
}

/* ---------- 말 위치: 같은 칸에 여럿이면 나눠 서요 ---------- */
const OFF = { 1: [[0, 0.05]], 2: [[-0.2, 0.05], [0.2, 0.05]], 3: [[-0.2, -0.05], [0.2, -0.05], [0, 0.22]], 4: [[-0.2, -0.08], [0.2, -0.08], [-0.2, 0.22], [0.2, 0.22]] };
const px = () => $('#board').clientWidth / 100;
function slotXY(p, n = p.pos) {
  const same = G.players.filter(q => q.pos === n && (q === p || PEL[q.idx].still !== false)), k = Math.max(0, same.indexOf(p)), o = OFF[Math.min(4, same.length)][Math.min(k, 3)];
  const [x, y] = ctr(n), u = px(), ps = $('#board').clientWidth / 10 * 0.62;
  return [(x + o[0] * 10) * u - ps / 2, (y + o[1] * 10) * u - ps / 2];
}
const ptXY = ([x, y]) => { const u = px(), ps = $('#board').clientWidth / 10 * 0.62; return [x * u - ps / 2, y * u - ps / 2]; };
const T = ([x, y], lift = 0, sc = 1) => `translate(${x}px, ${y - lift}px) scale(${sc})`;
function placeAll() { if (!G) return; for (const p of G.players) if (PEL[p.idx] && PEL[p.idx].still !== false) PEL[p.idx].pawn.style.transform = T(slotXY(p)); }
async function hop(p, from, to, k) {
  const e = PEL[p.idx].pawn, a = ptXY(ctr(from)), b = ptXY(ctr(to)), c = $('#board').clientWidth / 10;
  e.classList.add('me'); SFX.step(k);
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!AUTO) await e.animate([{ transform: T(a) }, { transform: T(mid, c * 0.45, 1.15) }, { transform: T(b) }], { duration: 260, easing: 'ease-in-out' }).finished.catch(() => {});
  e.style.transform = T(b);
}
// 사다리·미끄럼틀은 평소엔 흐리게, 타는 동안만 진하게
const lit = (a, on) => { const g = $(`#art g[data-a="${a}"]`); if (g) g.classList.toggle('on', on); };
async function glide(p, pts, dur) {
  const e = PEL[p.idx].pawn;
  e.classList.add('me');
  if (!AUTO) await e.animate(pts.map((q, i) => ({ transform: T(ptXY(q), 0, 1 + 0.25 * Math.sin(Math.PI * i / (pts.length - 1))) })), { duration: dur, easing: 'ease-in-out' }).finished.catch(() => {});
  e.style.transform = T(ptXY(pts[pts.length - 1]));
}
function popNum(n, cls = '') {
  if (AUTO) return;
  const [x, y] = ctr(n), d = el('div', 'num ' + cls, String(n));
  d.style.left = Math.min(92, Math.max(8, x)) + '%'; d.style.top = Math.max(10, y) + '%';
  $('#pop').append(d); setTimeout(() => d.remove(), 1200);
  CELL[n].classList.remove('hit'); void CELL[n].offsetWidth; CELL[n].classList.add('hit');
}

/* ---------- 고르기 창 ---------- */
function ask(html, buttons, autoPick) {
  if (!AUTO && G?.players[G.cur]?.ai) {
    return wait(600).then(() => autoPick ?? buttons[0].value);
  }
  return new Promise(res => {
    const m = $('#modal');
    m.innerHTML = `<div class="card">${html}<div class="row"></div></div>`;
    const close = v => { m.hidden = true; m.innerHTML = ''; res(v); };
    for (const b of buttons) { const e = el('button', 'btn ' + (b.cls || ''), b.label); e.onclick = () => { SFX.click(); close(b.value); }; m.querySelector('.row').append(e); }
    m.hidden = false;
    if (AUTO) setTimeout(() => close(autoPick != null ? autoPick : buttons[0].value), 1);
  });
}
const setMsg = (t, speak) => { $('#msg').innerHTML = t; if (speak) say(t); };
function setTurn(p) {
  const t = $('#turn'); t.classList.remove('none');
  t.style.setProperty('--pc', p.color);
  $('#tav').src = IMG(p.animal); $('#tname').textContent = `${p.name} 차례`;
  renderPlayers();
}

/* ---------- 주사위 (하나) ---------- */
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const FACE = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 2: [90, 0] };
const ROT = [[0, 0], [0, 0]];
let rollResolve = null;
function rollDice() {
  const computer = G.players[G.cur].ai;
  return new Promise(res => {
    rollResolve = res;
    $('#roll').disabled = !!computer;
    if (AUTO || computer) setTimeout(() => { if (rollResolve === res) doRoll(); }, AUTO ? 1 : 700);
  });
}
// 주사위 두 개, 같은 숫자(더블)면 한 번 더
async function doRoll() {
  if (!rollResolve) return;
  const res = rollResolve; rollResolve = null; $('#roll').disabled = true; ac();
  const f = window.__ld.force && window.__ld.force.shift();
  const vs = [].concat(f || []).slice(0, 2);
  while (vs.length < 2) vs.push(1 + rnd(6));
  SFX.roll();
  vs.forEach((v, k) => {
    const d = $('#d' + (k + 1)), [fx, fy] = FACE[v], R = ROT[k];
    const nx = Math.ceil(R[0] / 360) * 360 + 720 + 360 * rnd(2) + fx, ny = Math.ceil(R[1] / 360) * 360 + 360 + 360 * rnd(2) + fy;
    ROT[k] = [nx, ny];
    d.style.transition = AUTO ? 'none' : '';
    d.style.transform = `rotateX(-20deg) rotateY(28deg) rotateX(${nx}deg) rotateY(${ny}deg)`;
    if (!AUTO) d.parentNode.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-40%) rotate(${k ? 12 : -12}deg)` }, { transform: 'translateY(0)' }, { transform: 'translateY(-10%)' }, { transform: 'translateY(0)' }], { duration: 950, easing: 'ease-out' });
  });
  await wait(1100);
  res({ vs, n: vs.reduce((t, v) => t + v, 0), dbl: vs[0] === vs[1] });
}

/* ---------- 움직이기 ---------- */
async function walk(p, n) {
  let dir = 1, k = 0;
  for (let s = 0; s < n; s++) {
    if (p.pos === GOAL) { dir = -1; if (!AUTO) { SFX.bounce(); setMsg('100을 넘어서 <b>뒤로</b> 돌아가요!'); } }
    const from = p.pos; p.pos += dir; PEL[p.idx].still = false;
    await hop(p, from, p.pos, k++);
  }
}
/* 보물 상자: 한 번 더 / 2칸 앞으로 / 별 1개 */
async function treasure(p, depth) {
  SFX.card();
  await ask(`<div class="head"><img src="${IMG('wrapped_gift')}" alt=""></div><h2>보물 상자!</h2><p>무엇이 들어 있을까요?</p>`, [{ label: '열어 보기!', value: 1, cls: 'go' }]);
  const k = depth ? ['again', 'star'][rnd(2)] : ['again', 'fwd2', 'star'][rnd(3)];
  if (k === 'again') { SFX.six(); setMsg('보물: <b>한 번 더</b> 굴려요!', true); await wait(1000); return true; }
  if (k === 'star') { p.stars = Math.min(3, p.stars + 1); renderPlayers(); SFX.six(); setMsg(`보물: <b>별 1개</b>를 받았어요! (${p.stars}/3)`, true); await wait(1300); return false; }
  SFX.up(); setMsg('보물: <b>2칸 앞으로</b> 가요!', true); await wait(900);
  await walk(p, G.exact ? 2 : Math.min(2, GOAL - p.pos));
  popNum(p.pos); await wait(600);
  return land(p, depth + 1);
}

// 선 칸의 사다리·미끄럼틀·보물 처리. 한 번 더 굴리면 true
async function land(p, depth = 0) {
  const at = p.pos, up = LADDERS[at], down = SLIDES[at];
  if (up) {
    lit(at, true); p.up++;
    setMsg(`<span class="up">${jo(TH.up, '이다', '다')}! ${at}에서 <b>${up}</b>${ro(up)} 올라가요</span>`, true); SFX.up();
    await wait(500);
    p.pos = up; await glide(p, [ctr(at), ctr(up)], 1100); popNum(up, 'up');
    await wait(700);
    lit(at, false);
  } else if (down) {
    lit(at, true);
    let block = 0;
    if (p.stars >= 3) block = await ask(`<div class="head"><img src="${IMG('star')}" alt=""><img src="${IMG('star')}" alt=""><img src="${IMG('star')}" alt=""></div><h2>${jo(TH.down, '이다', '다')}!</h2><p>별 3개를 쓰면 안 내려가요. 쓸까요?</p>`,
      [{ label: '별 쓰고 막기!', value: 1, cls: 'go' }, { label: '그냥 탈래요', value: 0, cls: 'no' }], 1);
    if (block) {
      p.stars -= 3; renderPlayers(); SFX.up(); setMsg(`<span class="up">별 3개로 ${TH.down}${jo(TH.down, '을', '를').slice(-1)} 막았어요!</span>`, true); await wait(1300);
    } else {
      const P = slidePts(at, down); p.down++;
      setMsg(`<span class="down">앗, ${TH.down}! ${at}에서 <b>${down}</b>${ro(down)} 내려가요</span>`, true); SFX.down();
      await wait(500);
      p.pos = down; await glide(p, Array.from({ length: 21 }, (_, i) => bez(P, i / 20)), 1300); popNum(down, 'down');
      p.stars = Math.min(3, p.stars + 1); renderPlayers();
      await wait(500);
      setMsg(`괜찮아요! 별을 1개 받았어요 (${p.stars}/3)${p.stars === 3 ? `<br>다음 ${TH.down}${jo(TH.down, '은', '는').slice(-1)} 막을 수 있어요` : ''}`, true);
      await wait(1300);
    }
    lit(at, false);
  } else if (TREASURE.includes(at)) return treasure(p, depth);
  return false;
}

// 친구가 있는 칸에 딱 서면 그 친구는 한 칸 뒤로 (출발·도착 칸은 빼고)
async function bump(p) {
  if (p.pos <= 1 || p.pos >= GOAL) return;
  const hit = G.players.filter(q => q !== p && !q.rank && q.pos === p.pos);
  for (const q of hit) {
    setMsg(`${q.name} 칸에 왔어요! ${jo(q.name, '아', '야')}, 미안해~ <b>한 칸 뒤로</b>`, true);
    await wait(900);
    const f = q.pos; PEL[q.idx].still = false; q.pos--;
    await hop(q, f, q.pos, 0);
    PEL[q.idx].still = true; PEL[q.idx].pawn.classList.remove('me');
  }
  if (hit.length) { placeAll(); renderPlayers(); await wait(800); }
}

async function move(p, r) {
  const n = r.n;
  setMsg(r.vs.length > 1 ? `${r.vs[0]} + ${r.vs[1]} = <b>${n}</b>! ${n}칸 가요` : `<b>${n}</b>! ${n}칸 가요`, false); say(String(n));
  await wait(350);
  const start = p.pos;
  if (G.exact || start + n <= GOAL) await walk(p, n);
  else await walk(p, GOAL - start); // 넘쳐도 도착
  popNum(p.pos); say(`${p.pos}`);
  await wait(650);
  const again = await land(p);
  PEL[p.idx].still = true; PEL[p.idx].pawn.classList.remove('me');
  placeAll(); renderPlayers();
  await bump(p);
  save();
  return again;
}

async function turn(p) {
  setTurn(p);
  setMsg(p.ai ? '컴퓨터가 주사위를 굴려요!' : `${p.name} 차례! 주사위를 굴려요`);
  if (!AUTO) say(`${p.name} 차례`);
  for (;;) {
    const r = await rollDice();
    const again = await move(p, r);
    if (p.pos === GOAL) { await finish(p); return; }
    if (r.dbl) { SFX.six(); setMsg(`<b>더블!</b> 같은 숫자가 나왔어요. <b>한 번 더</b> 굴려요`, true); }
    else if (again) setMsg(`${p.name}, <b>한 번 더</b> 굴려요!`);
    else return;
  }
}
async function finish(p) {
  G.done.push(p.idx); p.rank = G.done.length;
  if (!G.firstAt) G.firstAt = G.turns + 1;
  renderPlayers(); save();
  SFX.win(); setMsg(`<b>${p.name} 도착! ${p.rank}등!</b>`, true);
  await wait(800);
  if (active().length < 2) return gameOver();
  const v = await ask(`<div class="head"><img src="${IMG(p.animal)}" alt=""></div><h2>${p.name} 도착! ${p.rank}등!</h2>
    <p>남은 친구들은 계속해서 다음 등수를 정할까요?</p>`,
    [{ label: '계속 놀기', value: 1, cls: 'go' }, { label: '여기서 끝', value: 0, cls: 'no' }], 0);
  if (!v) return gameOver();
}

async function loop() {
  const g = G;
  while (!g.over && G === g) {
    const p = G.players[G.cur];
    if (!p.rank) await turn(p);
    if (g.over || G !== g) return;
    G.turns++;
    do G.cur = (G.cur + 1) % G.players.length; while (G.players[G.cur].rank);
    save();
  }
}
function startGame(g) {
  for (const p of g.players) p.stars = p.stars || 0;
  G = g; useTheme(g.theme || 'rainbow'); drawBoard(); $('#screen').hidden = true;
  buildPlayers(); layout(); renderPlayers();
  loop();
}

/* ---------- 끝 ---------- */
function gameOver() {
  G.over = true; if (!NOSAVE) localStorage.removeItem(SAVE);
  const rest = active().sort((a, b) => b.pos - a.pos);
  let r = G.done.length; for (const q of rest) q.rank = ++r;
  renderPlayers();
  if (AUTO) {
    STATS.push({ n: G.players.length, rounds: Math.ceil(G.firstAt / G.players.length), turns: G.turns, up: G.players.reduce((t, q) => t + q.up, 0), down: G.players.reduce((t, q) => t + q.down, 0), exact: G.exact });
    setTimeout(autoNext, 0);
    return new Promise(() => {});
  }
  const rank = G.players.slice().sort((a, b) => a.rank - b.rank);
  const sc = $('#screen'); sc.className = 'dim'; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h1><img src="${IMG('trophy')}" alt=""> ${rank[0].name} 1등!</h1>
    <div class="rank">${rank.map((q, k) => `<div class="r ${k ? '' : 'first'}"><span class="ps">${q.rank}등</span><img src="${IMG(q.animal)}" alt="">
      <span class="who">${q.name}</span><span class="at">${q.pos === GOAL ? '도착!' : q.pos + '번 칸'}</span></div>`).join('')}</div>
    <div class="row"><button class="btn go" id="again">다시 하기</button><button class="btn no" id="home">처음 화면</button></div></div>`;
  $('#again').onclick = () => { SFX.click(); showSetup(); };
  $('#home').onclick = () => { location.href = HUB; };
  return new Promise(() => {});
}

/* ---------- 시작 화면, 규칙 ---------- */
// 이름은 '지구 한 바퀴'와 같이 써요 (한 번 쓰면 두 게임 모두 기억)
const NAMES = (() => { try { return JSON.parse(localStorage.getItem('wt-names') || '{}'); } catch (e) { return {}; } })();
const saveNames = () => { try { localStorage.setItem('wt-names', JSON.stringify(NAMES)); } catch (e) {} };
const cleanName = t => t.replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 6);
function nameBox(k, onDone) {
  const sc = $('#screen'), box = el('div', 'namebox');
  box.innerHTML = `<div class="nb"><img src="${IMG(k)}" alt=""><h2>이름을 써요</h2>
    <input id="nmIn" maxlength="6" autocomplete="off" placeholder="${animalName(k)}" value="${NAMES[k] || ''}">
    <div class="hint">비워 두면 '${animalName(k)}'(으)로 해요 · 6글자까지</div>
    <div class="row"><button class="btn go" id="nmOk">좋아요</button><button class="btn no" id="nmOut">빼기</button></div></div>`;
  sc.append(box);
  const inp = box.querySelector('#nmIn');
  const close = keep => { NAMES[k] = cleanName(inp.value); saveNames(); box.remove(); SFX.click(); onDone(keep); };
  box.querySelector('#nmOk').onclick = () => close(true);
  box.querySelector('#nmOut').onclick = () => close(false);
  inp.onkeydown = e => { if (e.key === 'Enter') close(true); };
  setTimeout(() => inp.focus(), 50);
}
function showSetup() {
  const saved = loadSaved(), picks = [];
  let exact = localStorage.getItem('ld-exact') === '1', theme = THEMES[localStorage.getItem('ld-theme')] ? localStorage.getItem('ld-theme') : 'rainbow';
  const sc = $('#screen'); sc.className = ''; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><button class="ib x" id="sHome"><img src="${IMG('house')}" alt=""></button>
    <h1><img src="${IMG('rainbow')}" alt=""> 무지개 사다리</h1>
    <p class="sub">1부터 100까지! 사다리는 쑥 올라가고, 미끄럼틀은 쭉 내려가요</p>
    <div>내 동물과 함께 할 친구를 골라요 <small>(혼자 또는 2~4명 · 고른 동물을 누르면 이름을 써요)</small></div>
    <div class="animals">${ANIMALS.map(([k, n]) => `<button class="an" data-k="${k}"><img src="${IMG(k)}" alt=""><span class="lab">${n}</span></button>`).join('')}</div>
    <div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button class="th ${k === theme ? 'on' : ''}" data-k="${k}" style="background:${t.bg}"><img src="${IMG(t.icon)}" alt=""><span>${t.name}</span><small>${t.up} · ${t.down}</small></button>`).join('')}</div>
    <button class="opt ${exact ? 'on' : ''}" id="exact"><span class="sw"></span>100에 딱 맞춰 들어가기 <small>(넘치면 뒤로 · 더 오래 걸려요)</small></button>
    <div class="row">${saved ? `<button class="btn" id="cont">이어 하기</button>` : ''}<button class="btn go" id="go" disabled>시작!</button><button class="btn no" id="rl">규칙 보기</button></div></div>`;
  const refresh = () => {
    sc.querySelectorAll('.an').forEach(b => {
      const k = picks.indexOf(b.dataset.k); b.classList.toggle('on', k >= 0);
      b.style.setProperty('--pc', k >= 0 ? PCOL[k] : '#fff');
      const no = b.querySelector('.no'); if (no) no.remove();
      if (k >= 0) b.append(el('span', 'no', String(k + 1)));
      b.querySelector('.lab').textContent = (k >= 0 && NAMES[b.dataset.k]) || animalName(b.dataset.k);
    });
    $('#go').disabled = picks.length === 0;
  };
  sc.querySelectorAll('.an').forEach(b => b.onclick = () => {
    ac(); const a = b.dataset.k;
    if (picks.indexOf(a) < 0) { if (picks.length >= 4) return; picks.push(a); say(NAMES[a] || animalName(a)); }
    SFX.click(); refresh();
    nameBox(a, keep => { if (!keep) picks.splice(picks.indexOf(a), 1); else if (NAMES[a]) say(NAMES[a]); refresh(); });
  });
  $('#exact').onclick = () => { exact = !exact; localStorage.setItem('ld-exact', exact ? '1' : '0'); $('#exact').classList.toggle('on', exact); SFX.click(); };
  sc.querySelectorAll('.th').forEach(b => b.onclick = () => { theme = b.dataset.k; localStorage.setItem('ld-theme', theme); SFX.click(); say(THEMES[theme].name); sc.querySelectorAll('.th').forEach(x => x.classList.toggle('on', x === b)); useTheme(theme); drawBoard(); });
  $('#go').onclick = async () => {
    const solo = picks.length === 1;
    if (solo && !(await confirmSolo())) return;
    const opponent = solo ? ANIMALS.find(([animal]) => !picks.includes(animal))[0] : null;
    const game = newGame(solo ? [...picks, opponent] : picks, NAMES, exact, theme);
    if (solo) Object.assign(game.players[1], { ai: true, name: '컴퓨터' });
    goFull(); SFX.up(); startGame(game);
  };
  if (saved) $('#cont').onclick = () => { goFull(); SFX.click(); startGame(saved); };
  $('#rl').onclick = () => showRules(true);
  $('#sHome').onclick = () => { location.href = HUB; };
  refresh();
}
function showRules(fromSetup) {
  const sc = $('#screen'), prev = sc.hidden ? null : sc.innerHTML;
  sc.className = 'dim'; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h2>이렇게 놀아요</h2><ol class="rules">
    <li>모두 <b>1번 칸</b>에서 출발해요. <b>굴리기</b>를 누르면 주사위가 굴러요.</li>
    <li>한 칸씩 가요. 숫자가 점점 커지는 쪽으로 가요.</li>
    <li><b>사다리</b>(바다 판은 고래 물기둥, 우주 판은 로켓) 아래에 서면 위로 <b>쑥</b> 올라가요!</li>
    <li><b>미끄럼틀</b>(바다 판은 문어, 우주 판은 혜성) 꼭대기에 서면 아래로 <b>쭉</b> 내려가요. 대신 <b>별</b>을 1개 받아요. 별 3개를 모으면 한 번 막을 수 있어요.</li>
    <li>시작 화면에서 <b>판</b>을 골라요: 무지개 마을, 바다 나라, 우주 여행. 판마다 위치가 달라요.</li>
    <li>친구가 있는 칸에 딱 서면, 친구는 "미안해~" <b>한 칸 뒤로</b> 가요.</li>
    <li><b>보물 상자</b> 칸에 서면 한 번 더, 2칸 앞으로, 별 1개 중 하나가 나와요.</li>
    <li>주사위는 <b>2개</b>! 두 숫자를 더한 만큼 가요. 두 주사위가 같은 숫자(<b>더블</b>)면 한 번 더 굴려요.</li>
    <li><b>100번 칸</b>에 먼저 닿으면 1등! 남은 친구들은 계속해서 다음 등수를 정할 수 있어요.</li>
    <li>'100에 딱 맞춰 들어가기'를 켜면, 100을 넘친 만큼 <b>뒤로</b> 돌아가요.</li>
  </ol><div class="row"><button class="btn go" id="ok">알겠어요!</button></div></div>`;
  $('#ok').onclick = () => { SFX.click(); if (fromSetup) showSetup(); else if (prev && G && G.over) { sc.innerHTML = prev; } else sc.hidden = true; };
}
function goFull() {
  if (AUTO || document.fullscreenElement || !(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
  try { document.documentElement.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) {}
}

/* ---------- 시험용 자동 진행: ?auto&games=N (&exact) ---------- */
function autoNext() {
  const want = +(Q.get('games') || 1);
  if (STATS.length >= want) { window.__ld.done = true; return; }
  const n = 2 + (STATS.length % 3);
  startGame(newGame(ANIMALS.slice(0, n).map(a => a[0]), {}, Q.has('exact'), Q.get('theme') || 'rainbow'));
}
window.__ld = { get G() { return G; }, STATS, force: [], startGame, newGame, LADDERS, SLIDES };

buildBoard();
layout();
if (AUTO) autoNext(); else showSetup();
