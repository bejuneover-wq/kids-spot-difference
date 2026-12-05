'use strict';
/* 지구 한 바퀴 — 나라 땅을 사고 통행료를 받는 세계 수도 여행 놀이 (7살, 태블릿 하나로 번갈아 하기)
   ?auto 를 붙이면 컴퓨터가 혼자 빠르게 끝까지 해 본다(시험용). */

const Q = new URLSearchParams(location.search);
const AUTO = Q.has('auto');
const NOSAVE = AUTO || Q.has('nosave'); // 시험할 때 저장된 게임을 건드리지 않기
const SP = () => (AUTO ? 0 : 1);
const wait = ms => new Promise(r => setTimeout(r, ms * SP()));
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const IMG = k => `../img/fluent/${k}.png`;
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// 받침에 따라 을/를, 이/가 …
const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
const coin = (h = '') => `<img src="${IMG('coin')}" alt="" ${h}>`;

/* ---------- 규칙 숫자 ---------- */
const START_MONEY = +(Q.get('start') || 50), SALARY = 10, DONATE = 5, SAVE = 'wt-save-v1';
const TOLLK = (Q.get('tk') || '0.6,2.5,5.5,9').split(',').map(Number); // 통행료 = 나라 값 × (땅, 집1, 집2, 집3)
const BUILD = (Q.get('bc') || '3,4,5,6').split(',').map(Number);      // 집 1채 값 (판의 네 줄)

/* ---------- 국기 (30×20) ---------- */
const star = (cx, cy, r, rot, fill) => { let d = ''; for (let k = 0; k < 10; k++) { const a = (rot - 90 + k * 36) * Math.PI / 180, rr = k % 2 ? r * 0.4 : r; d += (k ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2); } return `<path d="${d}Z" fill="${fill}"/>`; };
const hz = (...c) => { const h = 20 / c.length; return c.map((f, i) => `<rect y="${(i * h).toFixed(3)}" width="30" height="${(h + 0.05).toFixed(3)}" fill="${f}"/>`).join(''); };
const vt = (...c) => c.map((f, i) => `<rect x="${i * 10}" width="10.05" height="20" fill="${f}"/>`).join('');
const FLAGS = {
  th: hz('#a51931', '#f4f5f8', '#2d2a4a', '#2d2a4a', '#f4f5f8', '#a51931'),
  vn: `<rect width="30" height="20" fill="#da251d"/>${star(15, 10.4, 6, 0, '#ffde00')}`,
  in: hz('#ff9933', '#fff', '#138808') + '<circle cx="15" cy="10" r="2.5" fill="none" stroke="#000080" stroke-width=".55"/><circle cx="15" cy="10" r=".6" fill="#000080"/>',
  cn: `<rect width="30" height="20" fill="#de2910"/>${star(5, 5, 3, 0, '#ffde00')}${star(10, 2, 1, 20, '#ffde00')}${star(12, 4, 1, 40, '#ffde00')}${star(12, 7, 1, 0, '#ffde00')}${star(10, 9, 1, 20, '#ffde00')}`,
  eg: hz('#ce1126', '#fff', '#000') + '<circle cx="15" cy="10" r="1.9" fill="#c09300"/>',
  tr: '<rect width="30" height="20" fill="#e30a17"/><circle cx="11.2" cy="10" r="5" fill="#fff"/><circle cx="12.5" cy="10" r="4" fill="#e30a17"/>' + star(17.6, 10, 2.3, -90, '#fff'),
  gr: Array.from({ length: 9 }, (_, i) => `<rect y="${(i * 20 / 9).toFixed(3)}" width="30" height="${(20 / 9 + 0.05).toFixed(3)}" fill="${i % 2 ? '#fff' : '#0d5eaf'}"/>`).join('') +
    '<rect width="11.11" height="11.11" fill="#0d5eaf"/><rect x="4.44" width="2.22" height="11.11" fill="#fff"/><rect y="4.44" width="11.11" height="2.22" fill="#fff"/>',
  br: '<rect width="30" height="20" fill="#009c3b"/><path d="M15 1.8L28.2 10 15 18.2 1.8 10Z" fill="#ffdf00"/><circle cx="15" cy="10" r="5" fill="#002776"/><path d="M10.2 8.7Q15 7.4 19.8 10.9" stroke="#fff" stroke-width=".8" fill="none"/>',
  ca: '<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#d52b1e"/><rect x="22.5" width="7.5" height="20" fill="#d52b1e"/>' +
    '<path d="M15 4L16.2 6.4 17.6 5.8 17.2 9 19.4 7.4 19.8 8.6 21.6 8.2 21 10.2 22 10.8 18.6 13.4 19 14.6 15.6 14.2 15.6 17 14.4 17 14.4 14.2 11 14.6 11.4 13.4 8 10.8 9 10.2 8.4 8.2 10.2 8.6 10.6 7.4 12.8 9 12.4 5.8 13.8 6.4Z" fill="#d52b1e"/>',
  es: hz('#aa151b', '#f1bf00', '#f1bf00', '#aa151b'),
  it: vt('#009246', '#fff', '#ce2b37'),
  de: hz('#000', '#dd0000', '#ffce00'),
  gb: '<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.3"/>' +
    '<path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.4"/>',
  fr: vt('#0055a4', '#fff', '#ef4135'),
  us: Array.from({ length: 13 }, (_, i) => `<rect y="${(i * 20 / 13).toFixed(3)}" width="30" height="${(20 / 13 + 0.05).toFixed(3)}" fill="${i % 2 ? '#fff' : '#b22234'}"/>`).join('') +
    '<rect width="12.5" height="10.77" fill="#3c3b6e"/>' + Array.from({ length: 12 }, (_, k) => `<circle cx="${1.8 + (k % 4) * 3}" cy="${1.9 + Math.floor(k / 4) * 3.4}" r=".75" fill="#fff"/>`).join(''),
  kr: '<rect width="30" height="20" fill="#fff"/><g transform="rotate(33.7 15 10)"><circle cx="15" cy="10" r="5" fill="#0047a0"/><path d="M10 10A5 5 0 0 1 20 10A2.5 2.5 0 0 1 15 10A2.5 2.5 0 0 0 10 10Z" fill="#cd2e3a"/></g>' +
    [[6.6, 4.6, 33.7], [23.4, 15.4, 33.7], [23.4, 4.6, -33.7], [6.6, 15.4, -33.7]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${[-1.5, 0, 1.5].map(dy => `<rect x="-2.2" y="${dy - 0.5}" width="4.4" height="1" fill="#000"/>`).join('')}</g>`).join(''),
};
const flag = k => `<svg class="flag" viewBox="0 0 30 20" preserveAspectRatio="none">${FLAGS[k]}</svg>`;

/* ---------- 판 24칸: 출발에서 왼쪽으로, 시계 방향 ---------- */
const SIDE_COL = ['#ff8fab', '#5ec8f2', '#7bd389', '#b48cf2'];
const C = (name, cap, price, fl, sym) => ({ type: 'city', name, cap, price, flag: fl, sym });
const SQ = [
  { type: 'start', name: '출발', img: 'world_map', sub: `월급 +${SALARY}` },
  C('태국', '방콕', 4, 'th', 'elephant'), C('베트남', '하노이', 4, 'vn', 'bowl_with_spoon'), { type: 'card', name: '깜짝 카드', img: 'wrapped_gift' }, C('인도', '뉴델리', 5, 'in', 'tiger'), C('중국', '베이징', 6, 'cn', 'chopsticks'),
  { type: 'island', name: '무인도', img: 'palm_tree', sub: '쉬어 가요' },
  C('이집트', '카이로', 6, 'eg', 'sun'), C('튀르키예', '앙카라', 7, 'tr', 'teacup_without_handle'), { type: 'card', name: '깜짝 카드', img: 'wrapped_gift' }, C('그리스', '아테네', 7, 'gr', 'dove'), C('브라질', '브라질리아', 8, 'br', 'parrot'),
  { type: 'fund', name: '기부함', img: 'money_bag', sub: '' },
  C('캐나다', '오타와', 8, 'ca', 'maple_leaf'), C('스페인', '마드리드', 9, 'es', 'guitar'), { type: 'card', name: '깜짝 카드', img: 'wrapped_gift' }, C('이탈리아', '로마', 9, 'it', 'pizza'), C('독일', '베를린', 10, 'de', 'pretzel'),
  { type: 'plane', name: '풍선 여행', img: 'balloon', sub: '가고 싶은 곳으로' },
  C('영국', '런던', 11, 'gb', 'teapot'), C('프랑스', '파리', 11, 'fr', 'croissant'), { type: 'donate', name: '기부하기', img: 'red_heart', sub: `${DONATE}코인 넣기` }, C('미국', '워싱턴 D.C.', 12, 'us', 'hamburger'), C('대한민국', '서울', 14, 'kr', 'kite'),
];
SQ.forEach((s, i) => {
  s.i = i; s.side = Math.floor(i / 6);
  if (s.type === 'city') { s.build = BUILD[s.side]; s.tolls = TOLLK.map(k => Math.max(1, Math.round(s.price * k))); }
});
const CITIES = SQ.filter(s => s.type === 'city');
const cellRC = i => i <= 6 ? [6, 6 - i] : i <= 12 ? [12 - i, 0] : i <= 18 ? [0, i - 12] : [i - 18, 6];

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
  step: () => tone(700 + rnd(80), 0.07, 'triangle', 0.09),
  roll: () => { for (let k = 0; k < 9; k++) tone(180 + rnd(260), 0.05, 'square', 0.04, k * 0.09); },
  land: () => { tone(330, 0.1, 'sine', 0.12); tone(495, 0.14, 'sine', 0.1, 0.08); },
  coin: () => { tone(988, 0.08, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, 0.07); },
  buy: () => [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.16, 'triangle', 0.11, k * 0.09)),
  build: () => [392, 523, 659].forEach((f, k) => tone(f, 0.12, 'square', 0.06, k * 0.08)),
  bad: () => [392, 330, 262].forEach((f, k) => tone(f, 0.2, 'sawtooth', 0.05, k * 0.14)),
  win: () => [523, 659, 784, 659, 784, 1047].forEach((f, k) => tone(f, 0.18, 'triangle', 0.1, k * 0.11)),
  card: () => tone(400, 0.35, 'sine', 0.1, 0, 1200),
  whoosh: () => tone(300, 0.5, 'sine', 0.08, 0, 900),
};
let voiceKo = null;
const pickVoice = () => { try { voiceKo = speechSynthesis.getVoices().find(v => /^ko/i.test(v.lang)) || null; } catch (e) {} };
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(t) {
  if (AUTO || !SET.sound || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g, '')); u.lang = 'ko-KR'; u.rate = 1.02; u.pitch = 1.15; if (voiceKo) u.voice = voiceKo; speechSynthesis.speak(u); } catch (e) {}
}

/* ---------- 상태 ---------- */
let G = null;          // 저장되는 게임 상태
const PEL = [];        // 말 요소
const STATS = [];      // 시험용 기록
const newGame = picks => ({
  players: picks.map((a, k) => ({ idx: k, animal: a, name: ANIMALS.find(x => x[0] === a)[1], color: PCOL[k], money: START_MONEY, pos: 0, island: 0, pass: false, bankrupt: false })),
  own: SQ.map(() => null), lvl: SQ.map(() => 0), fund: 0, deck: [], cur: 0, dbl: 0, turns: 0, over: false, bankIn: 0, bankOut: 0,
});
const save = () => { if (!NOSAVE && G && !G.over) try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (e) {} };
const loadSaved = () => { if (NOSAVE) return null; try { const g = JSON.parse(localStorage.getItem(SAVE) || 'null'); return g && !g.over && g.players ? g : null; } catch (e) { return null; } };
const owned = p => CITIES.filter(s => G.own[s.i] === p.idx);
const invested = s => s.price + s.build * G.lvl[s.i];
const sellVal = s => Math.max(1, Math.floor(invested(s) / 2));
const assets = p => p.money + owned(p).reduce((t, s) => t + invested(s), 0);

/* ---------- 화면 크기 ---------- */
function layout() {
  const vw = innerWidth, vh = innerHeight, land = vw >= vh * 1.05;
  const S = Math.floor(land ? Math.min(vh - 20, vw * 0.63) : Math.min(vw - 20, vh * 0.62));
  const r = document.documentElement.style;
  r.setProperty('--S', S + 'px'); r.setProperty('--u', (S / 100) + 'px');
  $('#app').className = land ? 'land' : 'port';
  placeAll();
}
addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 120); });

/* ---------- 판 그리기 ---------- */
function buildBoard() {
  const b = $('#board');
  for (const s of SQ) {
    const [r, c] = cellRC(s.i), d = el('div', 'sq');
    d.style.gridRow = r + 1; d.style.gridColumn = c + 1;
    if (s.type === 'city') {
      d.style.setProperty('--band', SIDE_COL[s.side]);
      d.innerHTML = `<div class="band"></div>${flag(s.flag)}<div class="nm">${s.name}</div><div class="pr">${coin()}${s.price}</div>`;
    } else {
      d.classList.add('sp'); if (s.i % 6 === 0) d.classList.add('corner');
      d.innerHTML = `<img src="${IMG(s.img)}" alt=""><div class="nm">${s.name}</div>${s.sub != null ? `<div class="sub">${s.sub}</div>` : ''}`;
    }
    d.addEventListener('click', () => onSquare(s.i));
    b.insertBefore(d, $('#center'));
    s.el = d;
  }
  const die = () => [1, 2, 3, 4, 5, 6].map(n => `<div class="face f${n}">${Array.from({ length: 9 }, (_, k) => `<i class="${PIPS[n].includes(k) ? 'on' : ''}"></i>`).join('')}</div>`).join('');
  $('#d1').innerHTML = die(); $('#d2').innerHTML = die();
  $('#roll').onclick = doRoll; $('#dice').onclick = doRoll;
  $('#bHome').onclick = () => { save(); location.href = '../'; };
  $('#bRules').onclick = () => showRules();
  $('#bLast').onclick = lastRound;
  $('#bSound').onclick = () => { SET.sound = !SET.sound; localStorage.setItem('wt-set', JSON.stringify(SET)); if (!SET.sound) try { speechSynthesis.cancel(); } catch (e) {} soundIcon(); };
  soundIcon();
}
const soundIcon = () => { $('#bSound').innerHTML = SET.sound ? '소리 켬' : '소리 끔'; };

function renderSquares() {
  for (const s of CITIES) {
    const o = G.own[s.i], d = s.el, band = d.querySelector('.band');
    d.classList.toggle('owned', o != null);
    let ow = d.querySelector('.ow');
    if (o == null) { if (ow) ow.remove(); band.innerHTML = ''; continue; }
    const p = G.players[o];
    d.style.setProperty('--oc', p.color);
    if (!ow) { ow = el('div', 'ow'); d.append(ow); }
    ow.innerHTML = `<img src="${IMG(p.animal)}" alt="">`;
    band.innerHTML = Array.from({ length: G.lvl[s.i] }, () => `<img src="${IMG('house')}" alt="">`).join('');
  }
  SQ[12].el.querySelector('.sub').innerHTML = G.fund ? `${G.fund}코인 모였어요` : '비어 있어요';
}

/* 돈을 10짜리 지폐와 1짜리 동전으로 */
function cashHTML(n, maxNotes = 9) {
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10, notes = (k, cls, lab) => Array.from({ length: k }, () => `<span class="note ${cls}">${lab}</span>`).join('');
  return `<span class="cash">${notes(Math.min(h, maxNotes), 'h', '100')}${h > maxNotes ? `<span class="more">+${h - maxNotes}장</span>` : ''}${notes(t, '', '10')}${Array.from({ length: o }, () => coin()).join('')}</span>`;
}
function mathHTML(a, b, lab = '내는 돈') {
  const r = a - b;
  return `<div class="math"><div><small>내 돈</small><span class="n">${a}</span></div><i>−</i><div><small>${lab}</small><span class="n">${b}</span></div><i>=</i><div><small>남는 돈</small><span class="n ${r < 0 ? 'neg' : 'res'}">${r}</span></div></div>`;
}

function buildPlayers() {
  const box = $('#players'); box.innerHTML = '';
  for (const p of G.players) {
    const c = el('div', 'pl');
    c.style.setProperty('--pc', p.color);
    c.innerHTML = `<div class="av"><img src="${IMG(p.animal)}" alt=""></div><div class="info"><div class="top"><span class="nm">${p.name}</span><span class="money">${coin()}<b>${p.money}</b></span></div><div class="cashrow"></div><div class="lands"></div></div><div class="tags"></div>`;
    c.dataset.v = p.money;
    box.append(c); PEL[p.idx] = PEL[p.idx] || {}; PEL[p.idx].card = c;
  }
  const pw = $('#pawns'); pw.innerHTML = '';
  for (const p of G.players) {
    const d = el('div', 'pawn', `<img src="${IMG(p.animal)}" alt="">`);
    d.style.setProperty('--pc', p.color); pw.append(d); PEL[p.idx].pawn = d;
  }
}
function renderPlayers() {
  for (const p of G.players) {
    const c = PEL[p.idx].card;
    c.classList.toggle('cur', p.idx === G.cur && !G.over);
    c.classList.toggle('out', p.bankrupt);
    countTo(c.querySelector('.money b'), +c.dataset.v, p.money); c.dataset.v = p.money;
    c.querySelector('.cashrow').innerHTML = cashHTML(p.money, 4);
    c.querySelector('.lands').innerHTML = owned(p).map(s => flag(s.flag)).join('');
    c.querySelector('.tags').innerHTML = (p.island ? `<span class="tag"><img src="${IMG('palm_tree')}" alt="">무인도</span>` : '') + (p.pass ? `<span class="tag"><img src="${IMG('sparkles')}" alt="">통행료 면제권</span>` : '');
  }
}
function countTo(e, from, to) {
  if (from === to || AUTO) { e.textContent = to; return; }
  const t0 = performance.now(), dur = 600;
  const f = t => { const k = Math.min(1, (t - t0) / dur); e.textContent = Math.round(from + (to - from) * k); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
const render = () => { renderSquares(); renderPlayers(); };

/* ---------- 말 위치 ---------- */
const OFF = [[-0.21, -0.02], [0.21, -0.02], [-0.21, 0.27], [0.21, 0.27]];
function posXY(i, slot) {
  const S = $('#board').clientWidth, c = S / 7, [r, col] = cellRC(i), ps = c * 0.44;
  return [(col + 0.5 + OFF[slot][0]) * c - ps / 2, (r + 0.5 + OFF[slot][1]) * c - ps / 2];
}
const T = ([x, y], lift = 0, sc = 1) => `translate(${x}px, ${y - lift}px) scale(${sc})`;
function placeAll() { if (!G) return; for (const p of G.players) if (PEL[p.idx] && PEL[p.idx].pawn) PEL[p.idx].pawn.style.transform = T(posXY(p.pos, p.idx)); }
async function hop(p, from, to) {
  const e = PEL[p.idx].pawn, a = posXY(from, p.idx), b = posXY(to, p.idx), c = $('#board').clientWidth / 7;
  e.classList.add('me');
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!AUTO) await e.animate([{ transform: T(a) }, { transform: T(mid, c * 0.38, 1.12) }, { transform: T(b) }], { duration: 230, easing: 'ease-in-out' }).finished.catch(() => {});
  e.style.transform = T(b); e.classList.remove('me');
}
async function flyAnim(p, from, to) {
  const e = PEL[p.idx].pawn, a = posXY(from, p.idx), b = posXY(to, p.idx), c = $('#board').clientWidth / 7;
  e.classList.add('me'); SFX.whoosh();
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!AUTO) await e.animate([{ transform: T(a) }, { transform: T(mid, c * 1.4, 1.7) }, { transform: T(b) }], { duration: 1100, easing: 'ease-in-out' }).finished.catch(() => {});
  e.style.transform = T(b); e.classList.remove('me');
}
const flash = s => { s.el.classList.remove('hit'); void s.el.offsetWidth; s.el.classList.add('hit'); };

/* ---------- 동전 날리기 ---------- */
function anchor(who) {
  let r;
  if (who === 'fund') r = SQ[12].el.getBoundingClientRect();
  else if (who) r = PEL[who.idx].card.querySelector('.money').getBoundingClientRect();
  else r = $('#dice').getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
function floatTxt(who, n) {
  if (AUTO) return;
  const a = anchor(who), t = el('div', 'ft ' + (n > 0 ? 'plus' : 'minus'), (n > 0 ? '+' : '−') + Math.abs(n));
  t.style.left = a.x + 'px'; t.style.top = a.y + 'px'; $('#fly').append(t);
  t.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-110%) scale(1.15)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-230%) scale(1)', opacity: 0 }], { duration: 1500, easing: 'ease-out' }).finished.then(() => t.remove());
}
function flyCoins(from, to, amt) {
  if (AUTO) return;
  const a = anchor(from), b = anchor(to), n = Math.min(amt, 10), sz = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) * 4.4;
  for (let k = 0; k < n; k++) {
    const im = el('img'); im.src = IMG('coin'); im.style.width = sz + 'px'; $('#fly').append(im);
    const mx = (a.x + b.x) / 2 + (Math.random() - 0.5) * 80, my = Math.min(a.y, b.y) - 90 - Math.random() * 60;
    const P = (x, y, s) => `translate(${x - sz / 2}px, ${y - sz / 2}px) scale(${s})`;
    im.animate([{ transform: P(a.x, a.y, 0.6), opacity: 0 }, { transform: P(a.x, a.y, 1), opacity: 1, offset: 0.1 }, { transform: P(mx, my, 1.2), offset: 0.5 }, { transform: P(b.x, b.y, 0.8), opacity: 1 }],
      { duration: 750, delay: k * 70, easing: 'ease-in-out', fill: 'backwards' }).finished.then(() => im.remove());
    im.style.transform = P(b.x, b.y, 0.8); im.style.opacity = 0;
    setTimeout(() => im.remove(), 750 + k * 70 + 50);
  }
}

/* 돈 옮기기: from/to = 사람, null(은행), 'fund'(기부함) */
async function transfer(from, to, amt) {
  if (amt <= 0) return;
  if (from === 'fund') G.fund -= amt; else if (from) from.money -= amt; else G.bankOut += amt;
  if (to === 'fund') G.fund += amt; else if (to) to.money += amt; else G.bankIn += amt;
  flyCoins(from, to, amt); SFX.coin();
  if (from && from !== 'fund') floatTxt(from, -amt);
  if (to && to !== 'fund') floatTxt(to, amt);
  await wait(500); render(); await wait(400);
}
async function pay(p, to, amt) {
  if (p.money < amt && !(await raise(p, amt))) {
    if (p.money > 0) await transfer(p, to, p.money);
    p.bankrupt = true; owned(p).forEach(c => { G.own[c.i] = null; G.lvl[c.i] = 0; }); render(); // 파산하면 나라는 은행으로
    return gameOver(p);
  }
  await transfer(p, to, amt);
}
// 돈이 모자라면 나라를 은행에 반값에 판다. 다 팔아도 모자라면 false(파산)
async function raise(p, amt) {
  const total = p.money + owned(p).reduce((t, s) => t + sellVal(s), 0);
  if (total < amt) {
    say(`${jo(p.name, '이', '가')} 파산했어요`);
    await ask(`<div class="head"><img src="${IMG(p.animal)}" alt=""><h2>파산이에요…</h2></div><p><b>${amt}</b>코인을 내야 하는데<br>나라를 모두 팔아도 <b>${total}</b>코인밖에 안 돼요.</p>`, [{ label: '알겠어요', value: 1, cls: 'no' }]);
    return false;
  }
  while (p.money < amt) {
    const list = owned(p);
    say(`돈이 모자라요. 팔 나라를 골라요`);
    const v = await ask(`<h2>돈이 모자라요!</h2><p><b>${amt}</b>코인을 내야 하는데 <b>${p.money}</b>코인밖에 없어요.<br>은행에 팔 나라를 골라요 <small>(산 돈의 반을 받아요)</small></p>`,
      list.map(s => ({ label: `${flag(s.flag)}<span>${s.name}</span><b>+${sellVal(s)}</b>`, value: s.i, cls: 'sell' })),
      bs => bs.reduce((a, b) => (sellVal(SQ[a.value]) <= sellVal(SQ[b.value]) ? a : b)).value);
    const s = SQ[v], val = sellVal(s);
    G.own[v] = null; G.lvl[v] = 0;
    setMsg(`${jo(s.name, '을', '를')} 은행에 팔고 ${val}코인을 받았어요`);
    await transfer(null, p, val);
  }
  return true;
}

/* ---------- 고르기 창 ---------- */
function ask(html, buttons, autoPick) {
  return new Promise(res => {
    const m = $('#modal');
    m.innerHTML = `<div class="card">${html}<div class="btns"></div></div>`;
    const close = v => { m.hidden = true; m.innerHTML = ''; res(v); };
    const bx = m.querySelector('.btns');
    for (const b of buttons) {
      const e = el('button', 'btn ' + (b.cls || ''), b.label);
      if (b.disabled) e.disabled = true;
      e.onclick = () => { SFX.click(); close(b.value); };
      bx.append(e);
    }
    m.hidden = false;
    if (AUTO) setTimeout(() => close(autoPick ? autoPick(buttons) : buttons.find(b => !b.disabled).value), 1);
  });
}
const setMsg = (t, speak) => { $('#msg').innerHTML = t; if (speak) say(t); };
function setTurn(p) {
  const t = $('#turn'); t.classList.remove('none');
  t.style.setProperty('--pc', p.color);
  $('#tav').src = IMG(p.animal); $('#tname').textContent = `${p.name} 차례`;
  renderPlayers();
}

/* ---------- 주사위 ---------- */
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const FACE = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 2: [90, 0] };
const ROT = [[0, 0], [0, 0]];
let rollResolve = null;
function rollDice() {
  return new Promise(res => {
    rollResolve = res; $('#roll').disabled = false; $('#sum').innerHTML = '';
    if (AUTO) setTimeout(doRoll, 1);
  });
}
async function doRoll() {
  if (!rollResolve) return;
  const res = rollResolve; rollResolve = null; $('#roll').disabled = true; ac();
  if (!$('#modal').hidden) { $('#modal').hidden = true; $('#modal').innerHTML = ''; } // 나라 정보 창이 열려 있으면 닫기
  const f = window.__wt.force && window.__wt.force.shift();
  const v = f || [1 + rnd(6), 1 + rnd(6)];
  SFX.roll();
  [$('#d1'), $('#d2')].forEach((d, k) => {
    const [fx, fy] = FACE[v[k]], R = ROT[k];
    const nx = Math.ceil(R[0] / 360) * 360 + 720 + 360 * rnd(2) + fx, ny = Math.ceil(R[1] / 360) * 360 + 360 + 360 * rnd(2) + fy;
    ROT[k] = [nx, ny];
    d.style.transition = AUTO ? 'none' : '';
    d.style.transform = `rotateX(-20deg) rotateY(28deg) rotateX(${nx}deg) rotateY(${ny}deg)`;
    if (!AUTO) d.parentNode.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-45%) rotate(' + (k ? 12 : -12) + 'deg)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-12%)' }, { transform: 'translateY(0)' }], { duration: 950, easing: 'ease-out' });
  });
  await wait(1100);
  $('#sum').innerHTML = `${v[0]} + ${v[1]} = <b>${v[0] + v[1]}</b>${v[0] === v[1] ? ' &nbsp;더블!' : ''}`;
  say(`${v[0] + v[1]}${v[0] === v[1] ? ', 더블!' : ''}`);
  await wait(500);
  res(v);
}

/* ---------- 칸 고르기 (풍선 여행) ---------- */
let pickResolve = null;
function pickSquare(ok) {
  return new Promise(res => {
    const list = SQ.filter(s => ok(s.i));
    list.forEach(s => s.el.classList.add('pick'));
    pickResolve = i => { if (!ok(i)) return; list.forEach(s => s.el.classList.remove('pick')); pickResolve = null; SFX.click(); res(i); };
    if (AUTO) setTimeout(() => pickResolve(list[rnd(list.length)].i), 1);
  });
}
const onSquare = i => { if (pickResolve) pickResolve(i); else if (G && SQ[i].type === 'city') peek(SQ[i]); };
// 게임 중에 나라 칸을 누르면 정보만 잠깐 보여 준다 (주사위 기다릴 때만)
function peek(s) {
  if (!rollResolve || !$('#modal').hidden) return;
  const o = G.own[s.i];
  say(`${s.name}의 수도는 ${s.cap}`);
  ask(cityCard(s) + `<p>${o == null ? '아직 주인이 없어요' : `${G.players[o].name}의 나라예요 (집 ${G.lvl[s.i]}채)`}</p>`, [{ label: '닫기', value: 0, cls: 'no' }]);
}

/* ---------- 이동 ---------- */
async function move(p, n) {
  const dir = n > 0 ? 1 : -1;
  for (let k = 0; k < Math.abs(n); k++) {
    const from = p.pos; p.pos = (p.pos + dir + 24) % 24;
    await hop(p, from, p.pos); SFX.step();
    if (dir > 0 && p.pos === 0) await salary(p);
  }
  flash(SQ[p.pos]); SFX.land();
}
async function salary(p) { setMsg(`출발을 지나서 월급 ${SALARY}코인!`, true); await transfer(null, p, SALARY); }
async function flyTo(p, to, passStart = true) {
  const from = p.pos; await flyAnim(p, from, to); p.pos = to; flash(SQ[to]);
  if (passStart && to < from) await salary(p);
}

/* ---------- 칸에 도착 ---------- */
async function land(p) {
  const s = SQ[p.pos];
  if (s.type === 'city') return cityFlow(p, s);
  if (s.type === 'card') return cardFlow(p);
  if (s.type === 'island') { p.island = 3; render(); SFX.bad(); setMsg('무인도에 도착! 더블이 나오면 나갈 수 있어요', true); return wait(1600); }
  if (s.type === 'fund') {
    if (G.fund > 0) { setMsg(`기부함에 모인 ${G.fund}코인을 모두 받아요!`, true); SFX.win(); await wait(600); return transfer('fund', p, G.fund); }
    setMsg('기부함이 비어 있어요', true); return wait(1300);
  }
  if (s.type === 'donate') { setMsg(`기부하기! 기부함에 ${DONATE}코인을 넣어요`, true); await wait(900); return pay(p, 'fund', DONATE); }
  if (s.type === 'plane') return planeFlow(p);
  setMsg('출발 칸이에요!'); return wait(600);
}

function cityCard(s, lvl = -1) {
  const tl = s.tolls.map((t, k) => `<div class="${k === lvl ? 'now' : ''}">${k ? Array.from({ length: k }, () => `<img src="${IMG('house')}" alt="">`).join('') : '땅'} ${t}</div>`).join('');
  return `<div class="big">${flag(s.flag)}<img class="sym" src="${IMG(s.sym)}" alt=""></div>
    <h2>${s.name}</h2><div class="cap">수도는 <b>${s.cap}</b></div>
    <div class="tolls">${tl}</div><div style="font-size:.8em;color:#6b6690">친구가 오면 받는 통행료 (집이 많을수록 커져요)</div>`;
}

async function cityFlow(p, s) {
  const o = G.own[s.i];
  if (o == null) {
    const can = p.money >= s.price;
    say(`${s.name}! 수도는 ${s.cap}. ${s.price}코인이에요. ${can ? '살까요?' : '돈이 모자라요'}`);
    const v = await ask(cityCard(s) + (can ? mathHTML(p.money, s.price, '나라 값') : `<p class="warn">돈이 모자라서 살 수 없어요 (${p.money}코인 있어요)</p>`),
      can ? [{ label: `살래요! ${coin()}${s.price}`, value: 1, cls: 'go' }, { label: '안 살래요', value: 0, cls: 'no' }] : [{ label: '알겠어요', value: 0, cls: 'no' }],
      bs => (bs.length > 1 && Math.random() < 0.9 ? 1 : 0));
    if (!v) return;
    await transfer(p, null, s.price);
    G.own[s.i] = p.idx; G.lvl[s.i] = 0; render(); SFX.buy();
    setMsg(`${jo(s.name, '을', '를')} 샀어요! ${s.name}의 수도는 ${s.cap}!`, true);
    return wait(1800);
  }
  if (o === p.idx) {
    const L = G.lvl[s.i];
    if (L >= 3) { setMsg(`${s.name}에는 집이 가득해요!`, true); return wait(1300); }
    const can = p.money >= s.build;
    say(`내 나라 ${s.name}! 집을 지을까요? ${s.build}코인이에요`);
    const v = await ask(`<div class="head">${flag(s.flag).replace('class="flag"', 'class="flag" style="width:calc(var(--u)*11)"')}<h2>내 나라 ${s.name}!</h2></div>
      <p>집을 지으면 통행료가 <b>${s.tolls[L]}</b> → <b style="color:#e8336d">${s.tolls[L + 1]}</b>코인이 돼요</p>
      <div class="tolls">${s.tolls.map((t, k) => `<div class="${k === L + 1 ? 'now' : ''}">${k ? Array.from({ length: k }, () => `<img src="${IMG('house')}" alt="">`).join('') : '땅'} ${t}</div>`).join('')}</div>
      ${can ? mathHTML(p.money, s.build, '집 값') : `<p class="warn">돈이 모자라서 집을 못 지어요</p>`}`,
      can ? [{ label: `집 짓기 ${coin()}${s.build}`, value: 1, cls: 'go' }, { label: '다음에', value: 0, cls: 'no' }] : [{ label: '알겠어요', value: 0, cls: 'no' }],
      bs => (bs.length > 1 && Math.random() < 0.85 ? 1 : 0));
    if (!v) return;
    await transfer(p, null, s.build);
    G.lvl[s.i]++; render(); SFX.build();
    setMsg(`${s.name}에 집을 지었어요! 이제 통행료는 ${s.tolls[G.lvl[s.i]]}코인`, true);
    return wait(1500);
  }
  const owner = G.players[o], toll = s.tolls[G.lvl[s.i]];
  if (p.pass) { p.pass = false; render(); SFX.win(); setMsg(`통행료 면제권을 썼어요! ${s.name} 무사 통과~`, true); return wait(1800); }
  say(`${owner.name}의 ${s.name}! 통행료 ${toll}코인을 내요`);
  await ask(`<div class="head"><img src="${IMG(owner.animal)}" alt="">${flag(s.flag).replace('class="flag"', 'class="flag" style="width:calc(var(--u)*11)"')}</div>
    <h2>${owner.name}의 ${jo(s.name, '이에요', '예요')}</h2><p>통행료 <b>${toll}</b>코인을 ${owner.name}에게 내요 ${G.lvl[s.i] ? `(집 ${G.lvl[s.i]}채)` : ''}</p>
    ${p.money >= toll ? mathHTML(p.money, toll, '통행료') : `<p class="warn">돈이 모자라요! (${p.money}코인 있어요)</p>`}`,
    [{ label: `통행료 내기 ${coin()}${toll}`, value: 1, cls: 'pay' }]);
  await pay(p, owner, toll);
}

/* ---------- 깜짝 카드 ---------- */
const others = p => G.players.filter(q => q !== p);
const CARDS = [
  { t: '용돈을 받았어요!', d: '은행에서 5코인을 받아요', img: 'money_bag', f: p => transfer(null, p, 5) },
  { t: '생일 축하해요!', d: '친구들이 2코인씩 선물해요', img: 'birthday_cake', f: async p => { for (const q of others(p)) await pay(q, p, 2); } },
  { t: '맛있는 거 한턱!', d: '친구들에게 1코인씩 줘요', img: 'pizza', f: async p => { for (const q of others(p)) await pay(p, q, 1); } },
  { t: '감기에 걸렸어요', d: '약값 3코인을 은행에 내요', img: 'scarf', f: p => pay(p, null, 3) },
  { t: '출발 칸으로!', d: '출발 칸으로 날아가서 월급을 받아요', img: 'world_map', f: async p => { await flyTo(p, 0); } },
  { t: '풍선 타러 가요!', d: '풍선 여행 칸으로 날아가요', img: 'balloon', f: async p => { await flyTo(p, 18); await land(p); } },
  { t: '배가 떠내려가요', d: '무인도로 가요 (월급은 없어요)', img: 'sailboat', f: async p => { await flyTo(p, 6, false); p.island = 3; render(); await wait(800); } },
  { t: '뒤로 세 칸!', d: '뒤로 3칸 가요', img: 'snail', f: async p => { await move(p, -3); await land(p); } },
  { t: '통행료 면제권', d: '다음에 친구 나라에 서면 통행료를 안 내요', img: 'sparkles', f: async p => { p.pass = true; render(); } },
  { t: '수도 퀴즈!', d: '맞히면 5코인을 받아요', img: 'light_bulb', f: p => quiz(p) },
  { t: '수도 퀴즈!', d: '맞히면 5코인을 받아요', img: 'light_bulb', f: p => quiz(p) },
  { t: '착한 기부', d: '기부함에 3코인을 넣어요', img: 'red_heart', f: p => pay(p, 'fund', 3) },
  { t: '집 고치는 날', d: '내 집 1채마다 1코인을 내요', img: 'hammer', f: p => { const n = owned(p).reduce((t, s) => t + G.lvl[s.i], 0); return n ? pay(p, null, n) : (setMsg('고칠 집이 없어요! 휴~', true), wait(1200)); } },
  { t: '복권 당첨!', d: '은행에서 8코인을 받아요', img: 'party_popper', f: p => transfer(null, p, 8) },
];
async function cardFlow(p) {
  if (!G.deck.length) G.deck = shuffle(CARDS.map((_, i) => i));
  const c = CARDS[G.deck.pop()];
  SFX.card(); say(`${c.t} ${c.d}`);
  await ask(`<div class="head"><img src="${IMG('wrapped_gift')}" alt=""><img src="${IMG(c.img)}" alt=""></div><h2>${c.t}</h2><p>${c.d}</p>`, [{ label: '좋아요!', value: 1, cls: 'go' }]);
  await c.f(p);
}
async function quiz(p) {
  const q = CITIES[rnd(CITIES.length)];
  const opts = shuffle([q, ...shuffle(CITIES.filter(s => s !== q)).slice(0, 2)]);
  say(`${q.name}의 수도는 어디일까요?`);
  const v = await ask(`<div class="big">${flag(q.flag)}</div><h2>${q.name}의 수도는 어디일까요?</h2>`, opts.map(o => ({ label: o.cap, value: o.i, cls: 'opt' })), bs => bs[rnd(bs.length)].value);
  if (v === q.i) { SFX.win(); setMsg(`정답! ${q.name}의 수도는 ${q.cap}! 5코인!`, true); await transfer(null, p, 5); }
  else { SFX.bad(); setMsg(`아쉬워요! ${q.name}의 수도는 ${jo(q.cap, '이에요', '예요')}`, true); await wait(2200); }
}

async function planeFlow(p) {
  setMsg('풍선 여행! 가고 싶은 칸을 눌러요', true);
  const t = await pickSquare(i => i !== 18);
  await flyTo(p, t);
  await land(p);
}

/* ---------- 차례 ---------- */
async function turn(p) {
  for (;;) {
    render(); setTurn(p); save();
    if (p.island > 0) setMsg(`${jo(p.name, '은', '는')} 무인도에 있어요.<br>더블이 나오면 나갈 수 있어요!`, true);
    else setMsg(`${p.name} 차례! 주사위를 굴려요`, true);
    if (G.finalLeft != null) $('#msg').innerHTML += `<br><b style="color:#e8336d">마지막 바퀴! ${G.finalLeft === 1 ? '이번이 마지막 차례예요' : `${G.finalLeft}번 남았어요`}</b>`;
    lastBtn();
    const [a, b] = await rollDice(), dbl = a === b, n = a + b;
    if (p.island > 0) {
      if (dbl) { p.island = 0; SFX.win(); setMsg('더블! 무인도 탈출!', true); await wait(1000); await move(p, n); await land(p); return; }
      p.island--;
      if (p.island > 0) { SFX.bad(); setMsg(p.island === 1 ? '아직 못 나가요. 다음 차례엔 꼭 나가요!' : '아직 못 나가요…', true); render(); await wait(1500); return; }
      setMsg('이제 무인도를 떠나요!', true); render(); await wait(900); await move(p, n); await land(p); return;
    }
    if (dbl && ++G.dbl >= 3) { SFX.bad(); setMsg('더블 세 번! 무인도로 가요', true); await wait(900); await flyTo(p, 6, false); p.island = 3; render(); await wait(1000); return; }
    await move(p, n);
    await land(p);
    if (!dbl || p.island > 0) return;
    setMsg('더블! 한 번 더 굴려요!', true); await wait(1100);
  }
}
async function loop() {
  const g = G;
  while (!g.over && G === g) {
    await turn(G.players[G.cur]);
    G.dbl = 0; G.cur = (G.cur + 1) % G.players.length; G.turns++;
    if (AUTO && Q.get('last') && G.turns === +Q.get('last') && G.finalLeft == null) G.finalLeft = G.players.length + 1;
    if (G.finalLeft != null && !g.over && --G.finalLeft <= 0) { await gameOver(null); return; }
  }
}
function startGame(g) {
  G = g; $('#screen').hidden = true;
  buildPlayers(); layout(); render();
  ROT.forEach(r => { r[0] = 0; r[1] = 0; });
  loop();
}

/* ---------- 마지막 바퀴: 지금 차례부터 모두 한 번씩 더 하고 끝 ---------- */
function lastBtn() { const b = $('#bLast'); b.hidden = !G || G.over; b.disabled = !!(G && G.finalLeft != null); b.textContent = G && G.finalLeft != null ? '마지막 바퀴 중' : '마지막 바퀴'; }
async function lastRound() {
  if (!G || G.over || G.finalLeft != null || !$('#modal').hidden || !rollResolve) return; // 주사위 기다릴 때만
  const v = await ask(`<div class="head"><img src="${IMG('hourglass_done')}" alt=""><h2>마지막 바퀴로 할까요?</h2></div>
    <p>지금 차례부터 <b>모두 한 번씩만</b> 더 하고 끝나요.<br>끝나면 돈과 나라를 더해서 1등을 정해요.</p>`,
    [{ label: '네, 마지막 바퀴!', value: 1, cls: 'go' }, { label: '계속할래요', value: 0, cls: 'no' }]);
  if (!v || G.finalLeft != null) return;
  G.finalLeft = G.players.length; save(); SFX.card(); say('마지막 바퀴! 모두 한 번씩만 더 해요');
  setMsg(`${G.players[G.cur].name} 차례! 주사위를 굴려요<br><b style="color:#e8336d">마지막 바퀴! ${G.finalLeft}번 남았어요</b>`);
  lastBtn();
}

/* ---------- 끝 ---------- */
function gameOver(loser) {
  G.over = true; if (!NOSAVE) localStorage.removeItem(SAVE); render();
  const rank = G.players.filter(q => !q.bankrupt).sort((a, b) => assets(b) - assets(a)).concat(G.players.filter(q => q.bankrupt));
  if (AUTO) {
    STATS.push({ turns: G.turns, n: G.players.length, loser: loser ? loser.name : '(마지막 바퀴)', winner: rank[0].name, check: checkMoney(), neg: G.players.some(q => q.money < 0) || G.fund < 0 });
    setTimeout(autoNext, 0);
    return new Promise(() => {});
  }
  const why = loser ? `${jo(loser.name, '이', '가')} 파산해서 게임이 끝났어요.` : '마지막 바퀴가 끝났어요!';
  SFX.win(); say(`${why} ${rank[0].name} 1등!`); lastBtn();
  const sc = $('#screen'); sc.className = 'dim'; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h1><img src="${IMG('trophy')}" alt=""> ${rank.filter(q => !q.bankrupt && assets(q) === assets(rank[0])).map(q => q.name).join(', ')} 1등!</h1>
    <p class="sub">${why} 돈과 나라를 모두 더해 순위를 정해요.</p>
    <div class="rank">${rank.map((q, k) => `<div class="r ${!q.bankrupt && assets(q) === assets(rank[0]) ? 'first' : ''} ${q.bankrupt ? 'lose' : ''}"><span class="pos">${q.bankrupt ? '파산' : rank.findIndex(x => !x.bankrupt && assets(x) === assets(q)) + 1 + '등'}</span><img class="a" src="${IMG(q.animal)}" alt="">
      <span class="who">${q.name}<small>돈 ${q.money} + 나라 ${owned(q).length}개 ${owned(q).reduce((t, s) => t + invested(s), 0)}</small></span><span class="tot">${coin()} ${assets(q)}</span></div>`).join('')}</div>
    <div class="row"><button class="btn go" id="again">다시 하기</button><button class="btn no" id="home">처음 화면</button></div></div>`;
  $('#again').onclick = () => { SFX.click(); showSetup(); };
  $('#home').onclick = () => { location.href = '../'; };
  return new Promise(() => {}); // 이 게임의 차례 진행은 여기서 멈춘다
}
// 시험용: 은행에서 나온 돈 − 들어간 돈 = 지금 모두의 돈 − 처음 돈
const checkMoney = () => G.players.reduce((t, q) => t + q.money, 0) + G.fund - START_MONEY * G.players.length === G.bankOut - G.bankIn;

/* ---------- 시작 화면, 규칙 ---------- */
function showSetup() {
  const saved = loadSaved(), picks = [];
  const sc = $('#screen'); sc.className = ''; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><button class="ib x" id="sHome"><img src="${IMG('house')}" alt=""></button>
    <h1><img src="${IMG('world_map')}" alt=""> 지구 한 바퀴</h1>
    <p class="sub">나라를 사고 통행료를 받는 세계 수도 여행</p>
    <div>함께 할 친구를 골라요 <small>(2~4명, 누른 순서대로 해요)</small></div>
    <div class="animals">${ANIMALS.map(([k, n]) => `<button class="an" data-k="${k}"><img src="${IMG(k)}" alt="">${n}</button>`).join('')}</div>
    <div class="row">${saved ? `<button class="btn" id="cont">이어 하기</button>` : ''}<button class="btn go" id="go" disabled>시작!</button><button class="btn no" id="rl">규칙 보기</button></div></div>`;
  const refresh = () => {
    sc.querySelectorAll('.an').forEach(b => {
      const k = picks.indexOf(b.dataset.k); b.classList.toggle('on', k >= 0);
      b.style.setProperty('--pc', k >= 0 ? PCOL[k] : '#fff');
      const no = b.querySelector('.no'); if (no) no.remove();
      if (k >= 0) b.append(el('span', 'no', String(k + 1)));
    });
    $('#go').disabled = picks.length < 2;
  };
  sc.querySelectorAll('.an').forEach(b => b.onclick = () => {
    ac(); const k = picks.indexOf(b.dataset.k);
    if (k >= 0) picks.splice(k, 1); else if (picks.length < 4) { picks.push(b.dataset.k); say(ANIMALS.find(a => a[0] === b.dataset.k)[1]); }
    SFX.click(); refresh();
  });
  $('#go').onclick = () => { goFull(); SFX.buy(); startGame(newGame(picks)); };
  if (saved) $('#cont').onclick = () => { goFull(); SFX.click(); startGame(saved); };
  $('#rl').onclick = () => showRules(true);
  $('#sHome').onclick = () => { location.href = '../'; };
}
function showRules(fromSetup) {
  const sc = $('#screen'), prev = sc.hidden ? null : sc.innerHTML;
  sc.className = 'dim'; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h2>이렇게 놀아요</h2><ol class="rules">
    <li>가운데 <b>굴리기</b>를 누르면 주사위 두 개가 굴러요. 나온 숫자만큼 가요.</li>
    <li>두 주사위가 같으면 <b>더블</b>! 한 번 더 굴려요. 세 번 연속 더블이면 무인도로 가요.</li>
    <li>주인 없는 나라에 서면 그 나라를 <b>살 수 있어요</b>. 나라마다 수도를 배워요.</li>
    <li>내 나라에 다시 오면 <b>집</b>을 지어요(3채까지). 집이 많을수록 통행료가 커져요.</li>
    <li>친구 나라에 서면 친구에게 <b>통행료</b>를 내요.</li>
    <li>출발 칸을 지나가면 <b>월급 ${SALARY}코인</b>을 받아요. 처음엔 모두 ${START_MONEY}코인으로 시작해요.</li>
    <li>무인도: 더블이 나오면 바로 나가고, 아니면 세 번째 차례에 나가요.</li>
    <li>기부하기 칸에서 넣은 돈은 <b>기부함</b> 칸에 서는 사람이 모두 가져가요.</li>
    <li>풍선 여행: 가고 싶은 칸을 눌러 날아가요. 깜짝 카드: 좋은 일도, 아쉬운 일도 생겨요.</li>
    <li>돈이 모자라면 나라를 은행에 <b>반값</b>에 팔아요. 다 팔아도 모자라면 <b>파산</b>! 게임이 끝나고, 나머지 친구들은 돈과 나라를 더해 순위를 정해요.</li>
    <li>돈 그림: <span class="cash" style="font-size:1.1em"><span class="note h">100</span></span> 은 100코인, <span class="cash" style="font-size:1.1em"><span class="note">10</span></span> 은 10코인, ${coin('style="height:1.1em;vertical-align:-.2em"')} 은 1코인이에요.</li>
  </ol><div class="row"><button class="btn go" id="ok">알겠어요!</button></div></div>`;
  $('#ok').onclick = () => { SFX.click(); if (fromSetup) showSetup(); else if (prev && G && G.over) { sc.innerHTML = prev; } else sc.hidden = true; };
}
function goFull() {
  if (AUTO || document.fullscreenElement || !(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
  try { document.documentElement.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) {}
}

/* ---------- 시험용 자동 진행 ---------- */
function autoNext() {
  const want = +(Q.get('games') || 1);
  if (STATS.length >= want) { window.__wt.done = true; return; }
  const n = 2 + (STATS.length % 3);
  startGame(newGame(ANIMALS.slice(0, n).map(a => a[0])));
}
window.__wt = { get G() { return G; }, STATS, force: [], SQ, CARDS, startGame, newGame, checkMoney };

buildBoard();
layout();
if (AUTO) autoNext(); else showSetup();
