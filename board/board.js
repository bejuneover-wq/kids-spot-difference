'use strict';
const HUB = '../';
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
const START_MONEY = +(Q.get('start') || 50), SALARY = 15, DONATE = 5, SAVE = 'wt-save-v3';
const TOLLK = (Q.get('tk') || '0.6,2.5,5.5,9,14').split(',').map(Number); // 통행료 = 나라 값 × (땅, 집1, 집2, 집3, 랜드마크)
const BUILD = (Q.get('bc') || '3,4,5,6').split(',').map(Number);      // 집 1채 값 (판의 네 줄)
const LMK = +(Q.get('lm') || 2);    // 랜드마크 값 = 집 값 × LMK
const SETX = +(Q.get('sx') || 2);   // 대륙을 다 모으면 통행료 × SETX
const FESTX = 2;                    // 축제 나라 통행료 × 2
const ISL = 8, FUND = 16, PLANE = 24, NSQ = 32; // 9×9 판 테두리 32칸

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
{
  const jack = `<svg width="15" height="10" viewBox="0 0 30 20" preserveAspectRatio="none">${FLAGS.gb}</svg>`;
  FLAGS.jp = '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>';
  FLAGS.au = `<rect width="30" height="20" fill="#012169"/>${jack}${star(7.5, 15, 2.6, 0, '#fff')}` +
    [[22.5, 16.8, 1.4], [18.6, 8.8, 1.4], [22.5, 3.6, 1.4], [26.4, 7.6, 1.4], [24.2, 11, 0.8]].map(([x, y, r]) => star(x, y, r, 0, '#fff')).join('');
  FLAGS.nz = `<rect width="30" height="20" fill="#012169"/>${jack}` +
    [[22.5, 16.4, 1.8], [19, 9, 1.6], [22.5, 4, 1.6], [26, 8.2, 1.4]].map(([x, y, r]) => star(x, y, r, 0, '#fff') + star(x, y, r * 0.68, 0, '#c8102e')).join('');
  FLAGS.mx = vt('#006847', '#fff', '#ce1126') + '<circle cx="15" cy="9.6" r="2.4" fill="#8c5a2b"/><path d="M12.4 11.2Q15 13.8 17.6 11.2" stroke="#006847" stroke-width=".7" fill="none"/>';
  FLAGS.ke = '<rect width="30" height="20" fill="#fff"/><rect width="30" height="6" fill="#000"/><rect y="7" width="30" height="6" fill="#bb0000"/><rect y="14" width="30" height="6" fill="#006600"/>' +
    '<path d="M11 3.5L19 16.5M19 3.5L11 16.5" stroke="#fff" stroke-width=".7"/><ellipse cx="15" cy="10" rx="3.2" ry="6.8" fill="#000"/><path d="M15 3.6Q17.6 10 15 16.4Q12.4 10 15 3.6Z" fill="#bb0000"/><ellipse cx="15" cy="10" rx=".7" ry="1.6" fill="#fff"/>';
  FLAGS.id = hz('#ce1126', '#fff');
  FLAGS.ma = '<rect width="30" height="20" fill="#c1272d"/>' + star(15, 10.4, 5, 0, 'none').replace('fill="none"', 'fill="none" stroke="#006233" stroke-width=".9" stroke-linejoin="round"');
  FLAGS.ar = hz('#74acdf', '#fff', '#74acdf') + '<circle cx="15" cy="10" r="2.1" fill="#f6b40e" stroke="#85340a" stroke-width=".3"/>';
  FLAGS.nl = hz('#ae1c28', '#fff', '#21468b');
}
const flag = k => `<svg class="flag" viewBox="0 0 30 20" preserveAspectRatio="none">${FLAGS[k]}</svg>`;

/* ---------- 판 32칸 (9×9): 출발에서 왼쪽으로, 시계 방향 ---------- */
// 대륙 묶음: 같은 색 나라를 모두 가지면 통행료 2배
const SETS = {
  a1: { name: '아시아 ①', col: '#ff8fab' },
  a2: { name: '아시아 ②', col: '#ef7864' },
  a3: { name: '아시아 ③', col: '#f4d25c' },
  af: { name: '아프리카', col: '#ffb347' },
  e1: { name: '유럽 ①', col: '#5ec8f2' }, e2: { name: '유럽 ②', col: '#5b7cff' },
  oc: { name: '오세아니아', col: '#c39bff' },
  am1: { name: '아메리카 ①', col: '#7bd389' }, am2: { name: '아메리카 ②', col: '#2ec4b6' },
};
const C = (name, cap, price, fl, sym, set, lm) => ({ type: 'city', name, cap, price, flag: fl, sym, set, lm });
const CARD = () => ({ type: 'card', name: '깜짝 카드', img: 'wrapped_gift' });
// 이전 칸 번호는 이어 하기와 나라별 건설 비용에 쓰여요.
const LEGACY_SQUARES = [
  { type: 'start', name: '출발', img: 'world_map', sub: `월급 +${SALARY} · 이벤트` },
  C('태국', '방콕', 4, 'th', 'elephant', 'a1', '방콕 왕궁'), C('베트남', '하노이', 4, 'vn', 'bowl_with_spoon', 'a1', '하롱베이 배'), CARD(),
  C('인도네시아', '자카르타', 5, 'id', 'coconut', 'a1', '보로부두르 사원'), C('인도', '뉴델리', 5, 'in', 'tiger', 'a1', '타지마할'),
  C('이집트', '카이로', 6, 'eg', 'sun', 'af', '피라미드'), C('모로코', '라바트', 6, 'ma', 'tangerine', 'af', '하산 탑'),
  { type: 'island', name: '무인도', img: 'palm_tree', sub: '쉬어 가요' },
  C('케냐', '나이로비', 7, 'ke', 'giraffe', 'af', '사파리 공원'), C('튀르키예', '앙카라', 7, 'tr', 'teacup_without_handle', 'e1', '아야 소피아'), C('그리스', '아테네', 7, 'gr', 'dove', 'e1', '파르테논 신전'),
  C('스페인', '마드리드', 8, 'es', 'guitar', 'e1', '가우디 성당'), C('이탈리아', '로마', 8, 'it', 'pizza', 'e1', '콜로세움'),
  C('브라질', '브라질리아', 9, 'br', 'parrot', 'am1', '예수상'), C('아르헨티나', '부에노스아이레스', 9, 'ar', 'cow', 'am1', '오벨리스코'),
  { type: 'fund', name: '기부함', img: 'money_bag', sub: '' },
  C('멕시코', '멕시코시티', 9, 'mx', 'cactus', 'am1', '마야 피라미드'), CARD(),
  C('캐나다', '오타와', 10, 'ca', 'maple_leaf', 'am2', 'CN 타워'), C('미국', '워싱턴 D.C.', 10, 'us', 'hamburger', 'am2', '자유의 여신상'),
  C('호주', '캔버라', 11, 'au', 'tropical_fish', 'oc', '오페라 하우스'), C('뉴질랜드', '웰링턴', 11, 'nz', 'kiwi_fruit', 'oc', '스카이 타워'), C('네덜란드', '암스테르담', 11, 'nl', 'tulip', 'e2', '풍차 마을'),
  { type: 'plane', name: '풍선 여행', img: 'balloon', sub: '가고 싶은 곳으로' },
  C('독일', '베를린', 12, 'de', 'pretzel', 'e2', '브란덴부르크 문'), C('영국', '런던', 12, 'gb', 'teapot', 'e2', '빅벤'), C('프랑스', '파리', 12, 'fr', 'croissant', 'e2', '에펠탑'),
  { type: 'donate', name: '기부하기', img: 'red_heart', sub: `${DONATE}코인 넣기` },
  C('중국', '베이징', 13, 'cn', 'chopsticks', 'a2', '만리장성'), C('일본', '도쿄', 13, 'jp', 'cherry_blossom', 'a2', '후지산'), C('대한민국', '서울', 14, 'kr', 'kite', 'a2', '경복궁'),
].map((s, i) => ({ ...s, oldIndex: i }));
const previousSetOrder = ['a1', 'af', 'e1', 'e2', 'am1', 'am2', 'oc', 'a2'];
const previousCities = LEGACY_SQUARES.filter(s => s.type === 'city')
  .sort((a, b) => previousSetOrder.indexOf(a.set) - previousSetOrder.indexOf(b.set));
const previousRoute = LEGACY_SQUARES.map(s => s.type === 'city' ? previousCities.shift() : s);
const ROUTE_VERSION = 3;
const route = [
  0, 2, 29, 3, 1, 4, 5, null,
  8, 6, 7, 9, 20, 11, 13, 12,
  16, 27, 25, 23, 19, 18, 21, 22,
  24, 15, 14, null, 17, 28, 30, 31,
];
const SQ = route.map((oldIndex, i) => oldIndex == null ? { ...CARD(), i } : { ...LEGACY_SQUARES[oldIndex], i });
for (const s of SQ) {
  if ([30, 31].includes(s.oldIndex)) s.set = 'a1';
  else if ([2, 29].includes(s.oldIndex)) s.set = 'a3';
  else if (s.set === 'a1') s.set = 'a2';
  if (s.oldIndex === 29) s.price = 6;
}
const currentByOldIndex = new Map(SQ.filter(s => s.oldIndex != null).map(s => [s.oldIndex, s.i]));
SQ.forEach(s => {
  if (s.type === 'city') { s.build = BUILD[Math.floor(s.oldIndex / 8)]; s.lmCost = s.build * LMK; s.tolls = TOLLK.map(k => Math.max(1, Math.round(s.price * k))); }
});
const CITIES = SQ.filter(s => s.type === 'city');
CITIES.forEach(s => { s.mates = CITIES.filter(t => t.set === s.set); });
const cellRC = i => i <= 8 ? [8, 8 - i] : i <= 16 ? [16 - i, 0] : i <= 24 ? [0, i - 16] : [i - 24, 8];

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
  stamp: () => { tone(90, 0.22, 'square', 0.18); tone(140, 0.12, 'sine', 0.14, 0.02); tone(1600, 0.05, 'triangle', 0.05, 0.04); },
  hint: () => { tone(660, 0.11, 'sine', 0.1); tone(1047, 0.18, 'sine', 0.09, 0.08); },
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
const animalName = a => ANIMALS.find(x => x[0] === a)[1];
const newGame = (picks, names = {}) => ({
  players: picks.map((a, k) => ({ idx: k, animal: a, name: (names[a] || '').trim() || animalName(a), color: PCOL[k], money: START_MONEY, pos: 0, island: 0, pass: 0, bankrupt: false, stamps: [], setStamp: [], tollIn: 0, lm: 0 })),
  own: SQ.map(() => null), lvl: SQ.map(() => 0), fund: 0, deck: [], cur: 0, dbl: 0, turns: 0, over: false, bankIn: 0, bankOut: 0, fest: null,
  earn: SQ.map(() => 0), routeVersion: ROUTE_VERSION, news: null, newsExpires: null, firstLapDone: false, startDeck: [],
});
const save = () => { if (!NOSAVE && G && !G.over) try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (e) {} };
const loadSaved = () => { if (NOSAVE) return null; try { const g = JSON.parse(localStorage.getItem(SAVE) || 'null'); return g && !g.over && g.players ? g : null; } catch (e) { return null; } };
function updateSavedRoute(g) {
  if (g.routeVersion === ROUTE_VERSION) return;
  const splitOnly = g.routeVersion === 2;
  if (!splitOnly) remapSavedBoard(g);
  for (const p of g.players) {
    p.stamps ??= [];
    p.setStamp ??= [];
    const paidOldAsia = splitOnly && p.setStamp.includes('a2');
    for (const key of Object.keys(SETS)) {
      if (p.setStamp.includes(key) || !CITIES.filter(s => s.set === key).every(s => p.stamps.includes(s.i))) continue;
      p.setStamp.push(key);
      // 이미 보상받은 지역에 포함됐던 중국·베트남 도장은 다시 지급하지 않아요.
      if (!p.bankrupt && !(paidOldAsia && key === 'a3')) {
        p.money += STAMP_BONUS;
        g.bankOut = (g.bankOut || 0) + STAMP_BONUS;
      }
    }
  }
  g.routeVersion = ROUTE_VERSION;
}
function remapSavedBoard(g) {
  const from = g.routeVersion === 1 ? previousRoute : LEGACY_SQUARES;
  const fromByOldIndex = new Map(from.map((s, i) => [s.oldIndex, i]));
  const remap = i => currentByOldIndex.get(from[i]?.oldIndex);
  const relocate = { 10: 12, 26: 20 };
  for (const p of g.players) {
    p.pos = remap(p.pos) ?? relocate[from[p.pos]?.oldIndex] ?? 0;
    p.stamps = (p.stamps || []).map(remap).filter(i => i != null);
    p.setStamp = (p.setStamp || []).map(set => set === 'a1' ? 'a2' : set === 'a2' ? 'a1' : set);
  }
  for (const oldIndex of [10, 26]) {
    const i = fromByOldIndex.get(oldIndex), owner = g.players[g.own[i]];
    if (!owner || owner.bankrupt) continue;
    const level = g.lvl[i] || 0, build = BUILD[Math.floor(oldIndex / 8)];
    const refund = LEGACY_SQUARES[oldIndex].price + build * (Math.min(3, level) + (level >= 4 ? LMK : 0));
    owner.money += refund;
    g.bankOut = (g.bankOut || 0) + refund;
  }
  g.own = SQ.map(s => g.own[fromByOldIndex.get(s.oldIndex)] ?? null);
  g.lvl = SQ.map(s => g.lvl[fromByOldIndex.get(s.oldIndex)] || 0);
  g.earn = SQ.map(s => g.earn?.[fromByOldIndex.get(s.oldIndex)] || 0);
  g.fest = g.fest == null ? null : remap(g.fest) ?? null;
  g.firstLapDone ??= g.news != null;
  if (g.news != null) g.newsExpires ??= g.turns + g.players.filter(p => !p.bankrupt).length * NEWS_ROUNDS;
}
const owned = p => CITIES.filter(s => G.own[s.i] === p.idx);
const invested = s => s.price + s.build * Math.min(G.lvl[s.i], 3) + (G.lvl[s.i] >= 4 ? s.lmCost : 0);
const setDone = s => G.own[s.i] != null && s.mates.every(t => G.own[t.i] === G.own[s.i]);
/* ---------- 세계 뉴스 ---------- */
const NEWS_ROUNDS = 2;
const NEWS_CHANCE = 0.2;
const BUILD_DISCOUNT_NEWS = { img: 'hammer', t: '건축비 50% 할인', d: '모두의 집과 랜드마크 건축비 반값', build: 0.5 };
const NEWS = [
  { img: 'sports_medal', s: '올림픽', t: '올림픽이 열려요!', d: '유럽 나라 통행료 2배', sets: ['e1', 'e2'], k: 2 },
  { img: 'soccer_ball', s: '월드컵', t: '월드컵이 열려요!', d: '아메리카 나라 통행료 2배', sets: ['am1', 'am2'], k: 2 },
  { img: 'cherry_blossom', s: '벚꽃 축제', t: '벚꽃 축제!', d: '아시아 ① 나라 통행료 2배', sets: ['a1'], k: 2 },
  { img: 'giraffe', s: '사파리 여행 철', t: '사파리 여행 철!', d: '아프리카·오세아니아 통행료 2배', sets: ['af', 'oc'], k: 2 },
  { img: 'umbrella', s: '태풍', t: '태풍이 왔어요', d: '아시아 나라 통행료 반값', sets: ['a1', 'a2', 'a3'], k: 0.5 },
  { img: 'snowflake', s: '눈보라', t: '눈보라가 쳐요', d: '유럽 나라 통행료 반값', sets: ['e1', 'e2'], k: 0.5 },
  { img: 'balloon', t: '여행 붐!', d: '출발 칸을 지나면 월급 2배', pay: 2 },
  BUILD_DISCOUNT_NEWS,
];
const newsNow = () => (G && G.news != null ? NEWS[G.news] : null);
const newsK = (s, n) => n?.sets?.includes(s.set) ? n.k : 1;
const salaryNow = () => SALARY * ((newsNow() || {}).pay || 1);
const buildCost = c => Math.ceil(c * ((newsNow() || {}).build || 1));
// 통행료 = 기본 × (대륙 완성·축제·뉴스 2배 중 하나만, 겹쳐도 2배) → 뉴스 반값이면 반으로(올림)
function tollInfo(s, news = newsNow()) {
  const base = s.tolls[G.lvl[s.i]], sd = setDone(s), fe = G.fest === s.i, nk = newsK(s, news);
  const up = sd || fe || nk > 1 ? 2 : 1, half = nk < 1, toll = half ? Math.ceil(base * up / 2) : base * up;
  const why = [sd ? `${SETS[s.set].name} 완성` : '', fe ? '축제' : '', nk > 1 ? news.s : ''].filter(Boolean);
  return { base, up, half, toll, why };
}
const tollOf = s => tollInfo(s).toll;
const lvlTxt = L => (L >= 4 ? '랜드마크' : L ? `집 ${L}채` : '땅만');
const unown = i => { G.own[i] = null; G.lvl[i] = 0; if (G.fest === i) G.fest = null; };
const SELL_PERCENT = 65;
const sellVal = s => Math.max(1, Math.ceil(invested(s) * SELL_PERCENT / 100));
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
      d.style.setProperty('--band', SETS[s.set].col);
      d.innerHTML = `<div class="band"></div>${flag(s.flag)}<div class="nm${s.name.length >= 5 ? ' long' : ''}">${s.name}</div>
        <div class="pr" title="가격 ${s.price}코인">${coin()}<span class="note banknote-stack" aria-hidden="true"></span><span class="pr-amount">${s.price}</span></div>`;
    } else {
      d.classList.add('sp'); if (s.i % 8 === 0) d.classList.add('corner');
      d.innerHTML = `<img src="${IMG(s.img)}" alt=""><div class="nm">${s.name}</div>${s.sub != null ? `<div class="sub">${s.sub}</div>` : ''}`;
    }
    d.addEventListener('click', () => onSquare(s.i));
    b.insertBefore(d, $('#center'));
    s.el = d;
  }
  const die = () => [1, 2, 3, 4, 5, 6].map(n => `<div class="face f${n}">${Array.from({ length: 9 }, (_, k) => `<i class="${PIPS[n].includes(k) ? 'on' : ''}"></i>`).join('')}</div>`).join('');
  $('#d1').innerHTML = die(); $('#d2').innerHTML = die();
  const rollFromPlayer = () => { if (!$('#roll').disabled) doRoll(); };
  $('#roll').onclick = rollFromPlayer; $('#dice').onclick = rollFromPlayer;
  $('#bHome').onclick = () => { save(); location.href = HUB; };
  $('#bRules').onclick = () => showRules();
  $('#bLast').onclick = lastRound;
  $('#bSound').onclick = () => { SET.sound = !SET.sound; localStorage.setItem('wt-set', JSON.stringify(SET)); if (!SET.sound) try { speechSynthesis.cancel(); } catch (e) {} soundIcon(); };
  soundIcon();
}
const soundIcon = () => { $('#bSound').innerHTML = SET.sound ? '소리 켬' : '소리 끔'; };

function renderSquares() {
  for (const s of CITIES) {
    const o = G.own[s.i], d = s.el, band = d.querySelector('.band');
    const price = d.querySelector('.pr'), sold = o != null, amount = sold ? tollOf(s) : s.price;
    price.querySelector('.pr-amount').textContent = amount;
    price.title = `${sold ? '통행료' : '가격'} ${amount}코인`;
    d.classList.toggle('owned', o != null);
    d.querySelectorAll('.ow,.x2,.fest').forEach(e => e.remove());
    if (o == null) { band.innerHTML = ''; continue; }
    const p = G.players[o], L = G.lvl[s.i];
    d.style.setProperty('--oc', p.color);
    d.append(el('div', 'ow', `<img src="${IMG(p.animal)}" alt="">`));
    if (setDone(s)) d.append(el('div', 'x2', `×${SETX}`));
    if (G.fest === s.i) d.append(el('div', 'fest', `<img src="${IMG('confetti_ball')}" alt="">`));
    band.innerHTML = L >= 4 ? `<img class="lm" src="${IMG('crown')}" alt="">` : Array.from({ length: L }, () => `<img src="${IMG('house')}" alt="">`).join('');
  }
  SQ[FUND].el.querySelector('.sub').innerHTML = G.fund ? `${G.fund}코인 모였어요` : '비어 있어요';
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
    c.dataset.v = p.money; c.onclick = () => passport(p);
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
    if (PEL[p.idx].pawn) PEL[p.idx].pawn.style.display = p.bankrupt ? 'none' : '';
    countTo(c.querySelector('.money b'), +c.dataset.v, p.money); c.dataset.v = p.money;
    c.querySelector('.cashrow').innerHTML = cashHTML(p.money, 4);
    c.querySelector('.lands').innerHTML = owned(p).map(s => flag(s.flag)).join('');
    c.querySelector('.tags').innerHTML = (p.island ? `<span class="tag"><img src="${IMG('palm_tree')}" alt="">무인도</span>` : '') + (p.pass ? `<span class="tag"><img src="${IMG('sparkles')}" alt="">면제권${p.pass > 1 ? ' ×' + p.pass : ''}</span>` : '') +
      `<span class="tag pp"><img src="${IMG('notebook_with_decorative_cover')}" alt="">${p.stamps.length}/${CITIES.length}</span>`;
  }
}
const cashAnimations = new WeakMap();
function countTo(e, from, to) {
  if (AUTO) { e.textContent = to; return; }
  if (from === to && cashAnimations.has(e)) return;
  if (from === to) { e.textContent = to; return; }
  if (cashAnimations.has(e)) from = +e.textContent;
  const t0 = performance.now(), dur = 600;
  const frame = t => {
    const k = Math.min(1, (t - t0) / dur);
    e.textContent = Math.round(from + (to - from) * k);
    if (k < 1) cashAnimations.set(e, requestAnimationFrame(frame));
    else cashAnimations.delete(e);
  };
  cancelAnimationFrame(cashAnimations.get(e));
  cashAnimations.set(e, requestAnimationFrame(frame));
}
const render = () => { renderSquares(); renderPlayers(); };

/* ---------- 말 위치 ---------- */
const OFF = [[-0.21, -0.02], [0.21, -0.02], [-0.21, 0.27], [0.21, 0.27]];
function posXY(i, slot) {
  const S = $('#board').clientWidth, c = S / 9, [r, col] = cellRC(i), ps = c * 0.44;
  return [(col + 0.5 + OFF[slot][0]) * c - ps / 2, (r + 0.5 + OFF[slot][1]) * c - ps / 2];
}
const T = ([x, y], lift = 0, sc = 1) => `translate(${x}px, ${y - lift}px) scale(${sc})`;
function placeAll() { if (!G) return; for (const p of G.players) if (PEL[p.idx] && PEL[p.idx].pawn) PEL[p.idx].pawn.style.transform = T(posXY(p.pos, p.idx)); }
async function hop(p, from, to) {
  const e = PEL[p.idx].pawn, a = posXY(from, p.idx), b = posXY(to, p.idx), c = $('#board').clientWidth / 9;
  e.classList.add('me');
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!AUTO) await e.animate([{ transform: T(a) }, { transform: T(mid, c * 0.38, 1.12) }, { transform: T(b) }], { duration: 230, easing: 'ease-in-out' }).finished.catch(() => {});
  e.style.transform = T(b); e.classList.remove('me');
}
async function flyAnim(p, from, to) {
  const e = PEL[p.idx].pawn, a = posXY(from, p.idx), b = posXY(to, p.idx), c = $('#board').clientWidth / 9;
  e.classList.add('me'); SFX.whoosh();
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!AUTO) await e.animate([{ transform: T(a) }, { transform: T(mid, c * 1.4, 1.7) }, { transform: T(b) }], { duration: 1100, easing: 'ease-in-out' }).finished.catch(() => {});
  e.style.transform = T(b); e.classList.remove('me');
}
const flash = s => { s.el.classList.remove('hit'); void s.el.offsetWidth; s.el.classList.add('hit'); };

/* ---------- 동전 날리기 ---------- */
function anchor(who) {
  let r;
  if (who === 'fund') r = SQ[FUND].el.getBoundingClientRect();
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
  render();
  // 친구끼리 코인을 주고받을 때는 이동 효과가 다음 차례를 막지 않아요.
  if (!from || !to || from === 'fund' || to === 'fund') await wait(500);
}
async function pay(p, to, amt) {
  if (p.bankrupt || (to && to !== 'fund' && to.bankrupt)) return; // 파산한 친구는 내지도 받지도 않아요
  if (p.money < amt && !(await raise(p, amt))) {
    if (p.money > 0) await transfer(p, to, p.money);
    return bankrupt(p);
  }
  await transfer(p, to, amt);
}
// 파산: 나라는 은행으로. 둘 이상 남으면 계속할지 끝낼지 골라요
async function bankrupt(p) {
  p.bankrupt = true; p.outAt = G.turns + 1; p.money = 0; owned(p).forEach(c => unown(c.i)); render();
  const alive = G.players.filter(q => !q.bankrupt);
  if (alive.length < 2) return gameOver(p);
  say(`${jo(p.name, '이', '가')} 파산했어요. 남은 친구들끼리 계속할까요?`);
  const v = await ask(`<div class="head"><img src="${IMG(p.animal)}" alt="" style="filter:grayscale(1)"></div><h2>${p.name} 파산!</h2>
    <p>남은 친구 <b>${alive.map(q => q.name).join(', ')}</b>끼리 계속할까요?<br><small>계속하면 ${jo(p.name, '은', '는')} 구경하고, 끝내면 지금 재산으로 순위를 정해요</small></p>`,
    [{ label: '계속하기', value: 1, cls: 'go' }, { label: '여기서 끝내기', value: 0, cls: 'no' }], () => 1);
  if (!v) return gameOver(p);
  setMsg(`${p.name} 없이 계속해요!`, true); await wait(900);
}
// 나라를 은행에 팔거나 바로 파산을 선택할 수 있어요.
async function raise(p, amt) {
  const total = p.money + owned(p).reduce((t, s) => t + sellVal(s), 0);
  if (total < amt) {
    say(`${jo(p.name, '이', '가')} 파산했어요`);
    await ask(`<div class="head"><img src="${IMG(p.animal)}" alt=""><h2>파산이에요…</h2></div><p><b>${amt}</b>코인을 내야 하는데<br>나라를 모두 팔아도 <b>${total}</b>코인밖에 안 돼요.</p>`, [{ label: '알겠어요', value: 1, cls: 'no' }], null, !!p.ai);
    return false;
  }
  while (p.money < amt) {
    const list = owned(p);
    say('돈이 모자라요. 팔 나라를 고르거나 파산할 수 있어요.');
    const v = await ask(`<h2>돈이 모자라요!</h2><p><b>${amt}</b>코인을 내야 하는데 <b>${p.money}</b>코인밖에 없어요.<br>
      은행에 팔 나라를 골라요. <small>나라와 건물 정가 합계의 ${SELL_PERCENT}%를 받아요. 소수점은 올려요.</small></p>
      <p><small>파산하면 남은 나라를 은행에 돌려주고 이번 판에서 나가요.</small></p>`,
      [...list.map(s => ({ label: `${flag(s.flag)}<span>${s.name}</span><b>+${sellVal(s)}</b>`, value: s.i, cls: 'sell' })),
        { label: '파산하기', value: null, cls: 'no' }],
      () => list.reduce((a, b) => (sellVal(a) <= sellVal(b) ? a : b)).i, !!p.ai);
    if (v === null) return false;
    const s = SQ[v], val = sellVal(s);
    unown(v);
    setMsg(`${jo(s.name, '을', '를')} 은행에 팔고 ${val}코인을 받았어요`);
    await transfer(null, p, val);
  }
  return true;
}

/* ---------- 고르기 창 ---------- */
const computerTurn = () => !!G?.players[G.cur]?.ai;
function ask(html, buttons, autoPick, computer = computerTurn()) {
  if (!AUTO && computer) {
    return wait(650).then(() => autoPick ? autoPick(buttons) : buttons.find(b => !b.disabled).value);
  }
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
}

/* ---------- 주사위 ---------- */
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const FACE = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 2: [90, 0] };
const ROT = [[0, 0], [0, 0]];
let rollResolve = null;
function rollDice() {
  return new Promise(res => {
    const computer = computerTurn();
    rollResolve = res; $('#roll').disabled = computer; $('#sum').innerHTML = '';
    if (AUTO || computer) setTimeout(() => { if (rollResolve === res) doRoll(); }, AUTO ? 1 : 700);
  });
}
async function doRoll() {
  if (!rollResolve) return;
  const res = rollResolve; rollResolve = null; $('#roll').disabled = true; ac(); clearRiskHighlight();
  if (!$('#modal').hidden) { $('#modal').hidden = true; $('#modal').innerHTML = ''; } // 나라 정보 창이 열려 있으면 닫기
  const forcedRoll = AUTO ? window.__wt?.force?.shift() : null;
  const v = forcedRoll || [1 + rnd(6), 1 + rnd(6)];
  SFX.roll();
  [$('#d1'), $('#d2')].forEach((d, k) => {
    const [fx, fy] = FACE[v[k]], R = ROT[k];
    const nx = Math.ceil(R[0] / 360) * 360 + 720 + 360 * rnd(2) + fx, ny = Math.ceil(R[1] / 360) * 360 + 360 + 360 * rnd(2) + fy;
    ROT[k] = [nx, ny];
    d.style.transition = AUTO ? 'none' : '';
    d.style.transform = `rotateX(-20deg) rotateY(28deg) rotateX(${nx}deg) rotateY(${ny}deg)`;
    if (!AUTO) d.parentNode.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-45%) rotate(' + (k ? 12 : -12) + 'deg)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-12%)' }, { transform: 'translateY(0)' }], { duration: 650, easing: 'ease-out' });
  });
  await wait(700);
  $('#sum').innerHTML = `${v[0]} + ${v[1]} = <b>${v[0] + v[1]}</b>${v[0] === v[1] ? ' &nbsp;더블!' : ''}`;
  say(`${v[0] + v[1]}${v[0] === v[1] ? ', 더블!' : ''}`);
  await wait(150);
  res(v);
}

/* ---------- 칸 고르기 (풍선 여행) ---------- */
let pickResolve = null;
function pickSquare(ok, autoPref) {
  const list = SQ.filter(s => ok(s.i)), pref = autoPref ? list.filter(s => autoPref(s.i)) : [];
  if (computerTurn() && !AUTO) {
    const choices = pref.length ? pref : list;
    return wait(650).then(() => choices[rnd(choices.length)].i);
  }
  return new Promise(res => {
    list.forEach(s => s.el.classList.add('pick'));
    pickResolve = i => { if (!ok(i)) return; list.forEach(s => s.el.classList.remove('pick')); pickResolve = null; SFX.click(); res(i); };
    if (AUTO) { const l = pref.length ? pref : list; setTimeout(() => pickResolve(l[rnd(l.length)].i), 1); }
  });
}
const onSquare = i => { if (pickResolve) pickResolve(i); else if (G && SQ[i].type === 'city') peek(SQ[i]); };
// 게임 중에 나라 칸을 누르면 정보만 잠깐 보여 준다 (주사위 기다릴 때만)
function peek(s) {
  if (computerTurn() || !rollResolve || !$('#modal').hidden) return;
  const o = G.own[s.i];
  say(`${s.name}의 수도는 ${s.cap}`);
  ask(cityCard(s, o == null ? -1 : G.lvl[s.i]) + `<p>${o == null ? '아직 주인이 없어요' : `${G.players[o].name}의 나라예요 (${lvlTxt(G.lvl[s.i])}) · 지금 통행료 <b>${tollOf(s)}</b>코인`}</p>`, [{ label: '닫기', value: 0, cls: 'no' }]);
}

/* ---------- 이동 ---------- */
async function move(p, n) {
  const dir = n > 0 ? 1 : -1;
  for (let step = 1; step <= Math.abs(n); step++) {
    const to = (p.pos + dir + NSQ) % NSQ;
    await hop(p, p.pos, to);
    p.pos = to;
    SFX.step();
    if (to === 0) {
      const stopped = step === Math.abs(n);
      if (dir > 0) await crossStart(p, stopped);
      else if (stopped) await startEvent(p);
    }
  }
  flash(SQ[p.pos]); SFX.land();
}
async function paySalary(p, message = '출발 칸에서 월급') {
  const m = salaryNow();
  setMsg(`${message} ${m}코인!${m > SALARY ? ' (여행 붐 2배)' : ''}`, true);
  await transfer(null, p, m);
}
async function crossStart(p, stopped) {
  const first = !G.firstLapDone;
  await paySalary(p);
  G.firstLapDone = true;
  if (first || stopped) await startEvent(p);
  if (first || (!newsNow() && Math.random() < NEWS_CHANCE)) await newNews();
}
async function newNews(index = rnd(NEWS.length), announce = true) {
  G.news = index;
  const n = newsNow();
  const turns = G.players.filter(p => !p.bankrupt).length * NEWS_ROUNDS;
  const startsNow = n === BUILD_DISCOUNT_NEWS;
  G.newsExpires = G.turns + turns + (startsNow ? 0 : 1);
  renderNews();
  if (announce) {
    SFX.card(); say(`세계 뉴스! ${n.t} ${n.d}`);
    const timing = startsNow ? '이번 차례를 포함해' : '앞으로';
    await ask(`<div class="head"><img src="${IMG('world_map')}" alt=""><img src="${IMG(n.img)}" alt=""></div><h2>세계 뉴스: ${n.t}</h2><p>${n.d}<br><small>${timing} ${turns}차례 동안 계속돼요</small></p>`, [{ label: '알겠어요!', value: 1, cls: 'go' }]);
  }
  render();
}
function renderNews() {
  const n = newsNow(), e = $('#news'); if (!e) return;
  if (n === BUILD_DISCOUNT_NEWS) {
    e.innerHTML = `<img src="${IMG(n.img)}" alt=""><span><b>${n.t}</b> · 남은 차례 ${G.newsExpires - G.turns}</span>`;
    return;
  }
  e.innerHTML = n ? `<img src="${IMG(n.img)}" alt=""><span><b>${n.t}</b> ${n.d} · ${G.newsExpires - G.turns}차례</span>` : '';
}
async function flyTo(p, to, passStart = true) {
  if (passStart && to < p.pos) {
    await flyTo(p, 0, false);
    await crossStart(p, to === 0);
  }
  if (p.pos === to) return;
  await flyAnim(p, p.pos, to);
  p.pos = to;
  flash(SQ[to]);
}

/* ---------- 칸에 도착 ---------- */
async function land(p) {
  const s = SQ[p.pos];
  if (s.type === 'city') { await stamp(p, s); if (G.over) return; return cityFlow(p, s); }
  if (s.type === 'card') {
    setMsg('깜짝 카드 칸에 도착했어요!');
    await wait(350);
    return cardFlow(p);
  }
  if (s.type === 'island') { p.island = 3; render(); SFX.bad(); setMsg('무인도에 도착! 더블이 나오면 나갈 수 있어요', true); return wait(1600); }
  if (s.type === 'fund') {
    if (G.fund > 0) { setMsg(`기부함에 모인 ${G.fund}코인을 모두 받아요!`, true); SFX.win(); await wait(600); return transfer('fund', p, G.fund); }
    setMsg('기부함이 비어 있어요', true); return wait(1300);
  }
  if (s.type === 'donate') { setMsg(`기부하기! 기부함에 ${DONATE}코인을 넣어요`, true); await wait(900); return pay(p, 'fund', DONATE); }
  if (s.type === 'plane') return planeFlow(p);
}

/* ---------- 여권 도장: 처음 가 본 나라마다 쾅! 대륙 하나를 다 모으면 10코인 ---------- */
// 나라마다 한 줄 이야기: 도장 찍을 때 보여주고 읽어줘요
const FACTS = {
  태국: '코끼리를 아주 아끼는 나라예요', 베트남: '쌀국수가 유명해요', 인도네시아: '섬이 만 개도 넘어요', 인도: '타지마할이라는 하얀 궁전이 있어요',
  이집트: '아주 오래된 피라미드가 있어요', 모로코: '사막과 바다를 둘 다 볼 수 있어요', 케냐: '기린과 사자가 사는 초원이 있어요',
  튀르키예: '아시아와 유럽에 걸쳐 있어요', 그리스: '올림픽이 처음 시작된 나라예요', 스페인: '정열적인 춤 플라멩코가 유명해요', 이탈리아: '피자와 스파게티의 나라예요',
  브라질: '아마존 정글에 앵무새가 살아요', 아르헨티나: '남쪽 끝에 펭귄이 살아요', 멕시코: '선인장이 아주 많아요', 캐나다: '단풍잎이 국기에 있어요', 미국: '자유의 여신상이 있어요',
  호주: '캥거루가 뛰어다녀요', 뉴질랜드: '키위라는 날지 못하는 새가 살아요', 네덜란드: '풍차와 튤립 꽃밭이 있어요', 독일: '프레첼 빵과 동화 속 성이 있어요',
  영국: '빅벤이라는 큰 시계탑이 있어요', 프랑스: '에펠탑이 반짝여요', 중국: '아주 긴 만리장성이 있어요', 일본: '봄이면 벚꽃이 활짝 펴요', 대한민국: '우리나라! 한글을 만든 나라예요',
};
// 평생 여권: 이름마다 지금까지 가 본 나라를 모아요 (게임이 끝나도 남아요)
const LIFEK = 'wt-passport';
const loadLife = () => { try { return JSON.parse(localStorage.getItem(LIFEK) || '{}'); } catch (e) { return {}; } };
function addLife(name, country) {
  if (NOSAVE) return false;
  const L = loadLife(), arr = L[name] || (L[name] = []);
  if (arr.includes(country)) return false;
  arr.push(country); try { localStorage.setItem(LIFEK, JSON.stringify(L)); } catch (e) {}
  return true;
}
const STAMP_BONUS = 10;
const missingStamps = (p, s) => s.mates.filter(t => !p.stamps.includes(t.i)).length;
const completesPassport = (p, s) => s.type === 'city' && !p.stamps.includes(s.i)
  && !p.setStamp.includes(s.set) && missingStamps(p, s) === 1;
const stampHTML = (s, cls = '') => `<span class="stamp ${cls}" data-i="${s.i}" style="--sc:${SETS[s.set].col};--rot:${(s.i * 37) % 30 - 15}deg"><img src="${IMG(s.sym)}" alt=""><small>${s.name}</small></span>`;
async function stamp(p, s) {
  if (p.stamps.includes(s.i)) return;
  const complete = completesPassport(p, s);
  p.stamps.push(s.i); flash(s);
  const first = addLife(p.name, s.name);
  setMsg(`<img src="${IMG('notebook_with_decorative_cover')}" alt="" style="height:1.2em;vertical-align:-.25em"> 여권 도장 쾅! ${s.name} (${p.stamps.length}/${CITIES.length})${first ? ' <small>평생 첫 도장!</small>' : ''}`);
  // 게임 중엔 짧게만 알려요. 큰 도장은 여권에서 도장을 누를 때만 보여요
  SFX.stamp(); render(); await wait(500);
  if (complete) {
    p.setStamp.push(s.set); SFX.win();
    setMsg(`${SETS[s.set].name} 여권 완성! 여행 상 <b>${STAMP_BONUS}코인</b>`, true);
    await transfer(null, p, STAMP_BONUS);
  }
}
// 여권에서 도장을 누르면 크게 쾅! 나라 이야기와 함께 (아무 데나 누르면 닫혀요)
function bigStamp(s, first) {
  const w = el('div', 'bigwrap', `<div class="bigstamp">${stampHTML(s)}<div class="fact"><b>${s.name}</b> · 수도 ${s.cap}<br>${FACTS[s.name] || ''}${first ? '<em>평생 여권에 새 도장!</em>' : ''}</div></div>`);
  w.onclick = () => { SFX.click(); w.remove(); };
  document.body.append(w); SFX.stamp(); say(`${s.name}. 수도는 ${s.cap}. ${FACTS[s.name] || ''}`);
}
function passport(p) {
  if (computerTurn() || !rollResolve || !$('#modal').hidden) return;
  const life = (loadLife()[p.name] || []).length;
  say(`${p.name}의 여권. 이번 여행 도장 ${p.stamps.length}개`);
  ask(`<h2><img src="${IMG(p.animal)}" alt="" style="height:1.2em;vertical-align:-.25em"> ${p.name}의 여권 <small>이번 여행 ${p.stamps.length}/${CITIES.length}${life ? ` · 평생 ${life}/${CITIES.length}` : ''}</small></h2>
    <div class="pass">${Object.keys(SETS).map(k => { const m = CITIES.filter(c => c.set === k); return `<div class="pr" style="--sc:${SETS[k].col}"><span class="sn">${SETS[k].name}${p.setStamp.includes(k) ? '<br>완성!' : ''}</span>${m.map(c => p.stamps.includes(c.i) ? stampHTML(c, 'sm') : `<span class="stamp sm empty">${flag(c.flag)}<small>${c.name}</small></span>`).join('')}</div>`; }).join('')}</div>
    <p><small>도장을 누르면 크게 볼 수 있어요 · 한 대륙을 다 모으면 ${STAMP_BONUS}코인 · 평생 여권은 게임이 끝나도 남아요</small></p>`, [{ label: '닫기', value: 0, cls: 'no' }]);
  $('#modal').querySelectorAll('.stamp:not(.empty)').forEach(e => e.onclick = () => bigStamp(SQ[+e.dataset.i]));
}

const lvIcon = k => (k >= 4 ? `<img src="${IMG('crown')}" alt="">` : k ? Array.from({ length: k }, () => `<img src="${IMG('house')}" alt="">`).join('') : '땅');
const tollRow = (s, hi) => `<div class="tolls">${s.tolls.map((t, k) => `<div class="${k === hi ? 'now' : ''}">${lvIcon(k)} ${t}</div>`).join('')}</div>`;
const flagW = (s, w = 11) => flag(s.flag).replace('class="flag"', `class="flag" style="width:calc(var(--u)*${w})"`);
// 대륙 묶음 표시: 같은 색 나라들과 누가 가졌는지
function setRow(s) {
  const st = SETS[s.set];
  return `<div class="setrow" style="--sc:${st.col}"><span class="sn">${st.name}</span>${s.mates.map(t => {
    const o = G.own[t.i];
    return `<span class="sm ${t === s ? 'me' : ''}">${flag(t.flag)}${o != null ? `<img src="${IMG(G.players[o].animal)}" alt="">` : ''}</span>`;
  }).join('')}<small>다 모으면 통행료 ${SETX}배</small></div>`;
}
function cityCard(s, lvl = -1) {
  return `<div class="big">${flag(s.flag)}<img class="sym" src="${IMG(s.sym)}" alt=""></div>
    <h2>${s.name}</h2><div class="cap">수도는 <b>${s.cap}</b></div>
    ${tollRow(s, lvl)}<div style="font-size:.8em;color:#6b6690">친구가 오면 받는 통행료 (집이 많을수록 커져요, <img src="${IMG('crown')}" alt="" style="height:1em;vertical-align:-.15em"> 랜드마크 ${s.lm})</div>${setRow(s)}`;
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
    if (setDone(s)) {
      SFX.win(); setMsg(`${SETS[s.set].name}을 다 모았어요!<br>이제 ${SETS[s.set].name} 나라들 통행료가 ${SETX}배!`, true);
      await ask(`<div class="head">${s.mates.map(t => flagW(t, 9)).join('')}</div><h2>${SETS[s.set].name} 완성!</h2>
        <p>${s.mates.map(t => t.name).join(', ')}을(를) 모두 모았어요.<br>친구가 오면 통행료를 <b>${SETX}배</b>로 받아요!</p>`, [{ label: '야호!', value: 1, cls: 'go' }]);
      return;
    }
    setMsg(`${jo(s.name, '을', '를')} 샀어요! ${s.name}의 수도는 ${s.cap}!`, true);
    return wait(1800);
  }
  if (o === p.idx) {
    const L = G.lvl[s.i];
    if (L >= 4) { setMsg(`${s.name}에는 ${jo(s.lm, '이', '가')} 우뚝 서 있어요!`, true); return wait(1300); }
    const lmk = L === 3, regularCost = lmk ? s.lmCost : s.build;
    const cost = buildCost(regularCost), can = p.money >= cost;
    say(lmk ? `내 나라 ${s.name}! 랜드마크 ${jo(s.lm, '을', '를')} 세울까요? ${cost}코인이에요` : `내 나라 ${s.name}! 집을 지을까요? ${cost}코인이에요`);
    const v = await ask(`<div class="head">${flagW(s)}${lmk ? `<img src="${IMG('crown')}" alt="">` : ''}<h2>내 나라 ${s.name}!</h2></div>
      <p>${lmk ? `집이 3채 다 있어요! 랜드마크 <b style="color:#e8336d">${s.lm}</b>을(를) 세우면` : '집을 지으면'} 통행료가 <b>${s.tolls[L]}</b> → <b style="color:#e8336d">${s.tolls[L + 1]}</b>코인이 돼요</p>
      ${tollRow(s, L + 1)}
      ${cost < regularCost ? `<p>건축비 할인 · ${regularCost} → <b>${cost}코인</b></p>` : ''}
      ${can ? mathHTML(p.money, cost, lmk ? '랜드마크 값' : '집 값') : `<p class="warn">돈이 모자라서 ${lmk ? '랜드마크를 못 세워요' : '집을 못 지어요'}</p>`}`,
      can ? [{ label: `${lmk ? '랜드마크 세우기' : '집 짓기'} ${coin()}${cost}`, value: 1, cls: 'go' }, { label: '다음에', value: 0, cls: 'no' }] : [{ label: '알겠어요', value: 0, cls: 'no' }],
      bs => (bs.length > 1 && Math.random() < 0.85 ? 1 : 0));
    if (!v) return;
    await transfer(p, null, cost);
    G.lvl[s.i]++; render(); SFX.build();
    if (lmk) p.lm = (p.lm || 0) + 1;
    if (lmk) { SFX.win(); setMsg(`${s.name}에 ${jo(s.lm, '이', '가')} 생겼어요! 이제 통행료는 ${s.tolls[4]}코인`, true); return wait(1900); }
    setMsg(`${s.name}에 집을 지었어요! 이제 통행료는 ${s.tolls[G.lvl[s.i]]}코인`, true);
    return wait(1500);
  }
  const owner = G.players[o], L = G.lvl[s.i], ti = tollInfo(s), base = ti.base, toll = ti.toll, fe = G.fest === s.i;
  const why = [L ? lvlTxt(L) : '', ...ti.why, ti.half ? '뉴스: 반값' : ''].filter(Boolean).join(', ');
  const boost = ti.up > 1 || ti.half ? `<p class="boost">${base}${ti.up > 1 ? ' × 2' : ''}${ti.half ? ' ÷ 2' : ''} = <b>${toll}</b> <small>(${ti.up > 1 ? (ti.why.length > 1 ? `${ti.why.join(' + ')}라도 2배까지` : `${ti.why[0]} 2배`) : ''}${ti.up > 1 && ti.half ? ', ' : ''}${ti.half ? `${newsNow().s} 반값` : ''})</small></p>` : '';
  owner.tollIn = (owner.tollIn || 0) + toll; G.earn[s.i] = (G.earn[s.i] || 0) + toll;
  const head = `<div class="head"><img src="${IMG(owner.animal)}" alt="">${flagW(s)}${fe ? `<img src="${IMG('confetti_ball')}" alt="">` : ''}</div>
    <h2>${owner.name}의 ${jo(s.name, '이에요', '예요')}</h2><p>통행료 <b>${toll}</b>코인을 ${owner.name}에게 내요 ${why ? `<small>(${why})</small>` : ''}</p>${boost}`;
  if (p.pass > 0) {
    const short = p.money < toll;
    say(`${owner.name}의 ${s.name}! 통행료는 ${toll}코인이에요. 면제권을 쓸까요?`);
    const use = await ask(head + `<div class="passq"><img src="${IMG('sparkles')}" alt=""> 통행료 면제권이 <b>${p.pass}</b>장 있어요. 쓸까요?</div>
      ${short ? `<p class="warn">돈이 모자라요! (${p.money}코인 있어요) 면제권을 쓰면 안 내도 돼요</p>` : mathHTML(p.money, toll, '통행료')}`,
      [{ label: `<img src="${IMG('sparkles')}" alt=""> 면제권 쓰기`, value: 1, cls: 'go' }, { label: `그냥 내기 ${coin()}${toll}`, value: 0, cls: 'pay' }],
      () => (toll >= 8 || p.money < toll + 5 ? 1 : 0));
    if (use) { owner.tollIn -= toll; G.earn[s.i] -= toll; p.pass--; render(); SFX.win(); setMsg(`통행료 면제권을 썼어요! ${s.name} 무사 통과~`, true); return wait(1800); }
    return pay(p, owner, toll);
  }
  say(`${owner.name}의 ${s.name}! 통행료 ${toll}코인을 내요`);
  await ask(head + (p.money >= toll ? mathHTML(p.money, toll, '통행료') : `<p class="warn">돈이 모자라요! (${p.money}코인 있어요)</p>`),
    [{ label: `통행료 내기 ${coin()}${toll}`, value: 1, cls: 'pay' }]);
  await pay(p, owner, toll);
}

/* ---------- 깜짝 카드 ---------- */
const others = p => G.players.filter(q => q !== p && !q.bankrupt);
const grantPass = p => { p.pass = (p.pass || 0) + 1; render(); };
const BUILD_DISCOUNT_EVENT = {
  t: BUILD_DISCOUNT_NEWS.t,
  d: `이번 차례부터 모두가 ${NEWS_ROUNDS}차례씩 플레이하는 동안 집과 랜드마크 건축비가 반값이에요.`,
  img: BUILD_DISCOUNT_NEWS.img,
  f: () => newNews(NEWS.indexOf(BUILD_DISCOUNT_NEWS), false),
};
async function freeHouse(p) {
  const eligible = i => G.own[i] === p.idx && G.lvl[i] < 3;
  if (!CITIES.some(s => eligible(s.i))) {
    setMsg('집을 더 지을 수 있는 내 나라가 없어요. 대신 3코인을 받아요!', true);
    return transfer(null, p, 3);
  }
  setMsg('무료로 집 한 채를 지을 내 나라를 골라요!', true);
  const i = await pickSquare(eligible, k => setDone(SQ[k]));
  G.lvl[i]++;
  render(); SFX.build();
  setMsg(`${SQ[i].name}에 집을 한 채 지었어요!`, true);
  await wait(950);
}
async function chooseTravelGift(p) {
  const pass = await ask('<h2>여행 선물을 골라요!</h2>', [
    { label: '3코인 받기', value: false, cls: 'go' },
    { label: '통행료 면제권 받기', value: true, cls: 'go' },
  ], () => p.money >= 15 && !p.pass);
  if (pass) grantPass(p);
  else await transfer(null, p, 3);
}
const START_EVENTS = [
  { t: '여행 장려금', d: '은행에서 3코인을 받아요.', img: 'money_bag', f: p => transfer(null, p, 3) },
  BUILD_DISCOUNT_EVENT,
  { t: '출발 선물', d: '3코인과 통행료 면제권 중 하나를 골라요.', img: 'wrapped_gift', f: chooseTravelGift },
  { t: '무료로 집 한 채!', d: '원하는 내 나라에 집을 한 채 지어요. 집을 지을 곳이 없으면 3코인을 받아요.', img: 'house', f: freeHouse },
  { t: '여권 도장 상', d: '이번 판에 모은 도장 수만큼, 최대 5코인을 받아요. 도장이 없어도 1코인을 받아요.', img: 'notebook_with_decorative_cover', f: p => transfer(null, p, Math.min(5, Math.max(1, p.stamps.length))) },
  { t: '여행자 면제권', d: '통행료 면제권을 한 장 받아요.', img: 'sparkles', f: grantPass },
];
async function startEvent(p) {
  if (!G.startDeck?.length) G.startDeck = shuffle(START_EVENTS.map((_, i) => i));
  return resolveEvent(p, START_EVENTS[G.startDeck.pop()], '출발 이벤트');
}
function nextCity(p, qualifies) {
  for (let steps = 1; steps < NSQ; steps++) {
    const s = SQ[(p.pos + steps) % NSQ];
    if (s.type === 'city' && qualifies(s)) return { s, steps };
  }
}
async function visitNext(p, qualifies) {
  const next = nextCity(p, qualifies);
  if (next) {
    await flyTo(p, next.s.i);
    return land(p);
  }
  setMsg('조건에 맞는 나라가 없어요. 대신 여행비 2코인을 받아요!', true);
  await transfer(null, p, 2);
}
async function choosePassportTrip(p, html) {
  const next = nextCity(p, s => !p.stamps.includes(s.i));
  if (!next) {
    await ask(`${html}<p>모든 나라에 다녀왔어요! 대신 여행비 2코인을 받아요.</p>`,
      [{ label: '좋아요!', value: true, cls: 'go' }]);
    return transfer(null, p, 2);
  }
  const { s, steps } = next, skipFee = 2;
  const canSkip = p.money >= skipFee;
  const owner = G.own[s.i];
  const toll = owner != null && owner !== p.idx ? tollOf(s) : 0;
  say(`가장 가까운 미방문 지역은 ${s.name}, 앞으로 ${steps}칸이에요. 갈까요?`);
  const go = await ask(`${html}<p>목적지 <b>${s.name}</b> · 앞으로 ${steps}칸</p>
    ${toll ? `<p>현재 통행료 <b>${toll}코인</b></p>` : ''}
    ${canSkip ? '' : '<p>2코인이 없어서 이동을 건너뛸 수 없어요.</p>'}`, [
    { label: `${s.name} 가기`, value: true, cls: 'go' },
    { label: '2코인 내고 건너뛰기', value: false, cls: 'no', disabled: !canSkip },
  ], () => !canSkip || p.pass > 0 || toll <= skipFee + (completesPassport(p, s) ? STAMP_BONUS : 0));
  if (!go) {
    setMsg('여행을 건너뛰고 2코인을 냈어요.', true);
    return transfer(p, null, skipFee);
  }
  await flyTo(p, s.i);
  return land(p);
}
async function visitOwnCountry(p) {
  if (!owned(p).length) {
    setMsg('아직 내 나라가 없어요. 대신 여행비 2코인을 받아요!', true);
    return transfer(null, p, 2);
  }
  setMsg('가고 싶은 내 나라를 골라요!', true);
  const i = await pickSquare(k => G.own[k] === p.idx);
  await flyTo(p, i);
  return land(p);
}
const CARDS = [
  { t: '용돈을 받았어요!', d: '은행에서 5코인을 받아요', img: 'money_bag', f: p => transfer(null, p, 5) },
  { t: '생일 축하해요!', d: '친구들이 2코인씩 선물해요', img: 'birthday_cake', f: async p => { for (const q of others(p)) await pay(q, p, 2); } },
  { t: '맛있는 거 한턱!', d: '친구들에게 1코인씩 줘요', img: 'pizza', f: async p => { for (const q of others(p)) await pay(p, q, 1); } },
  { t: '감기에 걸렸어요', d: '약값 3코인을 은행에 내요', img: 'scarf', f: p => pay(p, null, 3) },
  { t: '출발 칸으로 가요!', d: '출발 칸에서 월급을 받고 출발 이벤트를 열어요.', img: 'world_map', f: p => flyTo(p, 0) },
  { t: '풍선 타러 가요!', d: '풍선 여행 칸으로 날아가요', img: 'balloon', f: async p => { await flyTo(p, PLANE); await land(p); } },
  { t: '배가 떠내려가요', d: '무인도로 가요 (월급은 없어요)', img: 'sailboat', f: async p => { await flyTo(p, ISL, false); p.island = 3; render(); await wait(800); } },
  { t: '뒤로 세 칸!', d: '뒤로 3칸 가요', img: 'snail', f: async p => { await move(p, -3); await land(p); } },
  { t: '통행료 면제권', d: '면제권 1장을 받아요. 친구 나라에서 통행료를 낼 때 쓸지 골라요', img: 'sparkles', f: grantPass },
  { t: '축제를 열어요!', d: '내 나라 하나를 골라요. 그 나라 통행료가 2배가 돼요', img: 'confetti_ball', f: p => festival(p) },
  { t: '국기 퀴즈!', d: '국기를 보고 나라를 맞히면 5코인을 받아요.', img: 'world_map', f: p => quiz(p, 'flag') },
  { t: '수도 퀴즈!', d: '맞히면 5코인을 받아요', img: 'light_bulb', f: p => quiz(p) },
  { t: '착한 기부', d: '기부함에 3코인을 넣어요', img: 'red_heart', f: p => pay(p, 'fund', 3) },
  { t: '집 고치는 날', d: '내 집 1채마다 1코인 (랜드마크는 2코인)', img: 'hammer', f: p => { const n = owned(p).reduce((t, s) => t + Math.min(G.lvl[s.i], 3) + (G.lvl[s.i] >= 4 ? 2 : 0), 0); return n ? pay(p, null, n) : (setMsg('고칠 집이 없어요! 휴~', true), wait(1200)); } },
  { t: '복권 당첨!', d: '은행에서 8코인을 받아요', img: 'party_popper', f: p => transfer(null, p, 8) },
  { t: '여권 도장 상', d: '이번 판 도장 하나마다 1코인씩, 최대 5코인을 받아요.', img: 'notebook_with_decorative_cover', f: p => transfer(null, p, Math.min(5, p.stamps.length)) },
  { t: '임대 수입', d: '내 나라 하나마다 1코인씩, 최대 5코인을 받아요.', img: 'coin', f: p => transfer(null, p, Math.min(5, owned(p).length)) },
  { t: '무료로 집 한 채!', d: '집을 더 지을 수 있는 내 나라를 골라요. 지을 곳이 없으면 3코인을 받아요.', img: 'house', f: freeHouse },
  BUILD_DISCOUNT_EVENT,
  { t: '여행 선물을 골라요!', d: '3코인과 통행료 면제권 중 하나를 골라요.', img: 'wrapped_gift', f: chooseTravelGift },
  { t: '지름길 발견!', d: '앞으로 두 칸 가고 도착한 칸의 효과를 받아요.', img: 'rocket', f: async p => { await move(p, 2); await land(p); } },
  { t: '새 도장 찾아가기', d: '가장 가까운 방문하지 않은 지역으로 갑니다. 원치 않으시면 2코인을 내세요.', img: 'notebook_with_decorative_cover', choose: choosePassportTrip },
  { t: '빈 땅 찾아가기', d: '앞에 있는 첫 빈 땅으로 가요. 빈 땅이 없다면 2코인을 받아요.', img: 'world_map', f: p => visitNext(p, s => G.own[s.i] == null) },
  { t: '내 나라로 여행!', d: '내 나라를 골라 갈 수 있어요. 내 나라가 없다면 2코인을 받아요.', img: 'sailboat', f: visitOwnCountry },
  { t: '랜드마크 퀴즈!', d: '유명한 건물이 어느 나라에 있는지 맞히면 5코인을 받아요.', img: 'crown', f: p => quiz(p, 'landmark') },
  { t: '짐 보관료', d: '은행에 짐 보관료 2코인을 내요.', img: 'wrapped_gift', f: p => pay(p, null, 2) },
  { t: '우산을 잃어버렸어요', d: '면제권이 있으면 한 장 쓰고, 없으면 2코인을 내요.', img: 'umbrella', f: p => { if (p.pass) { p.pass--; render(); } else return pay(p, null, 2); } },
  { t: '나라 관리비', d: '내 나라 하나마다 1코인씩, 최대 4코인을 내요.', img: 'notebook_with_decorative_cover', f: p => pay(p, null, Math.min(4, owned(p).length)) },
  { t: '은행의 깜짝 기부', d: '은행이 기부함에 4코인을 넣어요.', img: 'red_heart', f: () => transfer(null, 'fund', 4) },
  { t: '여행 경비 지원', d: '15코인 미만이면 6코인, 그 외에는 3코인을 받아요.', img: 'money_bag', f: p => transfer(null, p, p.money < 15 ? 6 : 3) },
];
async function resolveEvent(p, c, category) {
  const start = category === '출발 이벤트';
  setMsg(`${category}: <b>${c.t}</b>`);
  SFX.card(); say(`${c.t} ${c.d}`);
  const html = `<div class="head"><img src="${IMG(c.img)}" alt=""></div><span class="event-kind${start ? ' start' : ''}">${category}</span><h2>${c.t}</h2><p>${c.d}</p>`;
  if (c.choose) return c.choose(p, html);
  await ask(html, [{ label: '좋아요!', value: 1, cls: 'go' }]);
  await c.f(p);
}
async function cardFlow(p) {
  if (!G.deck.length) G.deck = shuffle(CARDS.map((_, i) => i));
  return resolveEvent(p, CARDS[G.deck.pop()], '깜짝 카드');
}
async function festival(p) {
  const mine = owned(p);
  if (!mine.length) { setMsg('아직 내 나라가 없어서 축제를 못 열어요', true); return wait(1500); }
  setMsg('축제를 열 내 나라를 눌러요!<br><small>대륙을 다 모은 나라는 이미 2배라서, 다른 나라가 좋아요</small>', true);
  const i = await pickSquare(k => G.own[k] === p.idx, k => !setDone(SQ[k]));
  G.fest = i; render(); SFX.win();
  setMsg(`${SQ[i].name}에서 축제가 열려요! 통행료 ${FESTX}배!<br><small>다른 친구가 축제를 열면 옮겨 가요</small>`, true);
  return wait(1800);
}
async function quiz(p, type = 'capital') {
  const q = CITIES[rnd(CITIES.length)];
  const opts = shuffle([q, ...shuffle(CITIES.filter(s => s !== q)).slice(0, 2)]);
  const question = type === 'landmark' ? `${q.lm}은 어느 나라에 있을까요?`
    : type === 'flag' ? '어느 나라의 국기일까요?' : `${q.name}의 수도는 어디일까요?`;
  const answer = type === 'capital' ? q.cap : q.name;
  say(question);
  const v = await ask(`${type === 'landmark' ? '' : `<div class="big">${flag(q.flag)}</div>`}<h2>${question}</h2>`,
    opts.map(o => ({ label: type === 'capital' ? o.cap : o.name, value: o.i, cls: 'opt' })),
    bs => bs[rnd(bs.length)].value);
  if (v === q.i) { SFX.win(); setMsg(`정답! ${answer}! 5코인!`, true); await transfer(null, p, 5); }
  else { SFX.bad(); setMsg(`아쉬워요! 정답은 ${jo(answer, '이에요', '예요')}`, true); await wait(2200); }
}

async function planeFlow(p) {
  setMsg(p.ai ? '풍선 여행! 컴퓨터가 갈 곳을 골라요' : '풍선 여행! 가고 싶은 칸을 눌러요', true);
  const t = await pickSquare(i => i !== PLANE, p.ai ? i => SQ[i].type === 'city'
    && (G.own[i] === p.idx || (G.own[i] == null && p.money >= SQ[i].price)) : null);
  const crossedStart = t < p.pos;
  await flyTo(p, t, false);
  if (crossedStart) await paySalary(p, '풍선 여행 월급');
  await land(p);
}

/* ---------- 굴리기 전 안내 ---------- */
const WAYS = n => 6 - Math.abs(7 - n); // 주사위 두 개로 n이 나오는 경우 (36가지 중)
function rollDestinations(p) {
  return Array.from({ length: 11 }, (_, i) => {
    const n = i + 2, double = n % 2 === 0 ? 1 : 0;
    const ways = p.island > 1 ? double : WAYS(n) - (G.dbl === 2 ? double : 0);
    return { n, s: SQ[(p.pos + n) % NSQ], ways };
  });
}
function tollRange(p, s) {
  const news = newsNow();
  const possible = s.i < p.pos && !news ? (G.firstLapDone ? [null, ...NEWS] : NEWS) : [news];
  const tolls = possible.map(event => tollInfo(s, event).toll);
  return { low: Math.min(...tolls), high: Math.max(...tolls) };
}
function showRiskToast(p, destinations, delay = 0) {
  const danger = destinations
    .filter(({ s, ways }) => ways > 0 && s.type === 'city' && G.own[s.i] != null && G.own[s.i] !== p.idx)
    .map(r => {
      const toll = tollRange(p, r.s);
      const balance = p.money + (r.s.i < p.pos ? salaryNow() : 0) + (completesPassport(p, r.s) ? STAMP_BONUS : 0);
      return { ...r, ...toll, short: toll.high > balance };
    })
    .filter(r => r.high >= 25 || r.short)
    .sort((a, b) => b.short - a.short || b.high - a.high || b.ways - a.ways)
    .slice(0, 2);
  if (!danger.length) return;
  const places = danger.map(r =>
    `<div class="toast-row"><span class="note banknote-stack" aria-hidden="true"></span>${rollToastNumber(r.n)}
      <span><b>${r.s.name} 통행료</b><small>${r.low < r.high ? '최대 ' : ''}${r.high}코인</small></span>
    </div>`
  ).join('');
  showTurnToast($('#riskToast'), p, `${places}${p.pass ? '<small class="toast-pass">면제권 사용 가능</small>' : ''}`, delay);
  for (const r of danger) r.s.el.classList.add('risk');
}
function clearRiskHighlight() {
  for (const s of CITIES) s.el?.classList.remove('risk');
}

const toastTimers = new WeakMap();
function clearTurnToast(toast) {
  clearTimeout(toastTimers.get(toast));
  toastTimers.delete(toast);
  toast.classList.remove('on');
  toast.innerHTML = '';
}
function showTurnToast(toast, p, content, delay = 0) {
  clearTurnToast(toast);
  toast.style.setProperty('--pc', p.color);
  toast.style.setProperty('--toast-delay', `${delay}ms`);
  toast.innerHTML = `<div class="toast-body">${content}</div>`;
  toast.classList.add('on');
  toastTimers.set(toast, setTimeout(() => clearTurnToast(toast), 3000 + delay));
}
function rollToastNumber(n) {
  return `<span class="toast-roll" role="group" aria-label="주사위 합계 ${n}"><strong aria-hidden="true">${n}</strong></span>`;
}
function showPassportToast(p, destinations) {
  const target = destinations.filter(({ s, ways }) => ways > 0 && completesPassport(p, s))
    .sort((a, b) => b.ways - a.ways || a.n - b.n)[0];
  if (!target) return false;
  const { n, s } = target;
  showTurnToast($('#passportToast'), p, `<div class="toast-row"><img src="${IMG('notebook_with_decorative_cover')}" alt="">${rollToastNumber(n)}
    <span><b>${SETS[s.set].name} 여권 완성</b><small>${s.name} 도장 · +${STAMP_BONUS}코인</small></span>
  </div>`);
  SFX.hint();
  return true;
}

/* ---------- 차례 ---------- */
async function turn(p) {
  for (;;) {
    render(); setTurn(p); save();
    if (p.island > 0) setMsg(`${jo(p.name, '은', '는')} 무인도에 있어요.<br>더블이 나오면 나갈 수 있어요!`, true);
    else if (G.dbl > 0) setMsg('더블! 한 번 더 굴려요!', true);
    else setMsg(p.ai ? '컴퓨터가 주사위를 굴려요!' : `${p.name} 차례! 주사위를 굴려요`, true);
    if (G.finalLeft != null) $('#msg').innerHTML += `<br><b style="color:#e8336d">마지막 바퀴! ${G.finalLeft === 1 ? '이번이 마지막 차례예요' : `${G.finalLeft}번 남았어요`}</b>`;
    lastBtn();
    if (!AUTO && !p.ai) {
      const destinations = rollDestinations(p);
      const hasPassportToast = showPassportToast(p, destinations);
      showRiskToast(p, destinations, hasPassportToast ? 130 : 0);
    }
    const [a, b] = await rollDice(), dbl = a === b, n = a + b;
    if (p.island > 0) {
      if (dbl) { p.island = 0; SFX.win(); setMsg('더블! 무인도 탈출!', true); await wait(1000); await move(p, n); await land(p); return; }
      p.island--;
      if (p.island > 0) { SFX.bad(); setMsg(p.island === 1 ? '아직 못 나가요. 다음 차례엔 꼭 나가요!' : '아직 못 나가요…', true); render(); await wait(1500); return; }
      setMsg('이제 무인도를 떠나요!', true); render(); await wait(900); await move(p, n); await land(p); return;
    }
    if (dbl && ++G.dbl >= 3) { SFX.bad(); setMsg('더블 세 번! 무인도로 가요', true); await wait(900); await flyTo(p, ISL, false); p.island = 3; render(); await wait(1000); return; }
    await move(p, n);
    await land(p);
    if (G.over || !dbl || p.island > 0 || p.bankrupt) return;
  }
}
async function loop() {
  const g = G;
  while (!g.over && G === g) {
    if (G.newsExpires != null && G.turns >= G.newsExpires) {
      G.news = null; G.newsExpires = null;
    }
    renderNews();
    if (!G.players[G.cur].bankrupt) await turn(G.players[G.cur]);
    if (g.over || G !== g) return;
    G.dbl = 0; G.turns++;
    do G.cur = (G.cur + 1) % G.players.length; while (G.players[G.cur].bankrupt); // 파산한 친구는 건너뛰어요
    if (AUTO && Q.get('last') && G.turns === +Q.get('last') && G.finalLeft == null) G.finalLeft = G.players.filter(q => !q.bankrupt).length + 1;
    if (G.finalLeft != null && !g.over && --G.finalLeft <= 0) { await gameOver(null); return; }
  }
}
function startGame(g) {
  updateSavedRoute(g);
  clearTurnToast($('#passportToast'));
  clearTurnToast($('#riskToast'));
  clearRiskHighlight();
  for (const p of g.players) {
    p.stamps = p.stamps || []; p.setStamp = p.setStamp || []; p.tollIn = p.tollIn || 0; p.lm = p.lm || 0;
    delete p.buildDiscount;
  }
  g.earn = g.earn || SQ.map(() => 0); if (g.news === undefined) g.news = null;
  G = g; $('#screen').hidden = true;
  buildPlayers(); layout(); render(); renderNews();
  ROT.forEach(r => { r[0] = 0; r[1] = 0; });
  loop();
}

/* ---------- 마지막 바퀴: 지금 차례부터 모두 한 번씩 더 하고 끝 ---------- */
function lastBtn() { const b = $('#bLast'); b.hidden = !G || G.over; b.disabled = computerTurn() || !!(G && G.finalLeft != null); b.textContent = G && G.finalLeft != null ? '마지막 바퀴 중' : '마지막 바퀴'; }
async function lastRound() {
  if (!G || G.over || computerTurn() || G.finalLeft != null || !$('#modal').hidden || !rollResolve) return; // 사람의 주사위를 기다릴 때만
  const v = await ask(`<div class="head"><img src="${IMG('hourglass_done')}" alt=""><h2>마지막 바퀴로 할까요?</h2></div>
    <p>지금 차례부터 <b>모두 한 번씩만</b> 더 하고 끝나요.<br>끝나면 돈과 나라를 더해서 1등을 정해요.</p>`,
    [{ label: '네, 마지막 바퀴!', value: 1, cls: 'go' }, { label: '계속할래요', value: 0, cls: 'no' }]);
  if (!v || G.finalLeft != null) return;
  G.finalLeft = G.players.filter(q => !q.bankrupt).length; save(); SFX.card(); say('마지막 바퀴! 모두 한 번씩만 더 해요');
  setMsg(`${G.players[G.cur].name} 차례! 주사위를 굴려요<br><b style="color:#e8336d">마지막 바퀴! ${G.finalLeft}번 남았어요</b>`);
  lastBtn();
}

/* ---------- 끝 ---------- */
function gameOver(loser) {
  G.over = true; if (!NOSAVE) localStorage.removeItem(SAVE); render();
  const rank = G.players.filter(q => !q.bankrupt).sort((a, b) => assets(b) - assets(a)).concat(G.players.filter(q => q.bankrupt).sort((a, b) => (b.outAt || 0) - (a.outAt || 0)));
  if (AUTO) {
    STATS.push({ turns: G.turns, n: G.players.length, loser: loser ? loser.name : '(마지막 바퀴)', winner: rank[0].name, check: checkMoney(), neg: G.players.some(q => q.money < 0) || G.fund < 0 });
    setTimeout(autoNext, 0);
    return new Promise(() => {});
  }
  const why = loser ? `${jo(loser.name, '이', '가')} 파산해서 게임이 끝났어요.` : '마지막 바퀴가 끝났어요!';
  const rec = gameRecords(), winners = rank.filter(q => !q.bankrupt && assets(q) === assets(rank[0]));
  saveHof(winners, rec);
  SFX.win(); say(`${why} ${rank[0].name} 1등!`); lastBtn();
  const sc = $('#screen'); sc.className = 'dim'; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h1><img src="${IMG('trophy')}" alt=""> ${rank.filter(q => !q.bankrupt && assets(q) === assets(rank[0])).map(q => q.name).join(', ')} 1등!</h1>
    <p class="sub">${why} 돈과 나라를 모두 더해 순위를 정해요.</p>
    <div class="rank">${rank.map((q, k) => `<div class="r ${!q.bankrupt && assets(q) === assets(rank[0]) ? 'first' : ''} ${q.bankrupt ? 'lose' : ''}"><span class="pos">${q.bankrupt ? '파산' : rank.findIndex(x => !x.bankrupt && assets(x) === assets(q)) + 1 + '등'}</span><img class="a" src="${IMG(q.animal)}" alt="">
      <span class="who">${q.name}<small>돈 ${q.money} + 나라 ${owned(q).length}개 ${owned(q).reduce((t, s) => t + invested(s), 0)}</small></span><span class="tot">${coin()} ${assets(q)}</span></div>`).join('')}</div>
    ${rec.length ? `<div class="recs">${rec.map(r => `<div class="rc"><img src="${IMG(r.img)}" alt=""><span><small>${r.t}</small>${r.v}</span></div>`).join('')}</div>` : ''}
    <div class="row"><button class="btn go" id="again">다시 하기</button><button class="btn" id="hof"><img src="${IMG('trophy')}" alt="">명예의 전당</button><button class="btn no" id="home">처음 화면</button></div></div>`;
  $('#again').onclick = () => { SFX.click(); showSetup(); };
  $('#hof').onclick = () => { SFX.click(); const prev = sc.innerHTML; showHof(() => { sc.innerHTML = prev; gameOverButtons(); }); };
  $('#home').onclick = () => { location.href = HUB; };
  return new Promise(() => {}); // 이 게임의 차례 진행은 여기서 멈춘다
}
function gameOverButtons() {
  const sc = $('#screen');
  $('#again').onclick = () => { SFX.click(); showSetup(); };
  $('#home').onclick = () => { location.href = HUB; };
  $('#hof').onclick = () => { SFX.click(); const prev = sc.innerHTML; showHof(() => { sc.innerHTML = prev; gameOverButtons(); }); };
}
/* ---------- 이번 게임 기록, 명예의 전당 ---------- */
function gameRecords() {
  const out = [], top = (f, min = 1) => { const q = G.players.slice().sort((a, b) => f(b) - f(a))[0]; return f(q) >= min ? q : null; };
  const t = top(q => q.tollIn || 0); if (t) out.push({ img: 'money_bag', t: '통행료왕', v: `${t.name} (${t.tollIn}코인)`, who: t.name, n: t.tollIn, k: 'toll' });
  const bi = CITIES.slice().sort((a, b) => (G.earn[b.i] || 0) - (G.earn[a.i] || 0))[0];
  if (bi && G.earn[bi.i] > 0) out.push({ img: bi.sym, t: '가장 많이 번 나라', v: `${bi.name} (${G.earn[bi.i]}코인)` });
  const pp = top(q => q.stamps.length); if (pp) out.push({ img: 'notebook_with_decorative_cover', t: '여행왕', v: `${pp.name} (도장 ${pp.stamps.length}개)`, who: pp.name, n: pp.stamps.length, k: 'stamp' });
  const lm = top(q => q.lm || 0); if (lm) out.push({ img: 'crown', t: '랜드마크왕', v: `${lm.name} (${lm.lm}개)`, who: lm.name, n: lm.lm, k: 'lm' });
  return out;
}
const HOFK = 'wt-hof';
const loadHof = () => { try { return Object.assign({ wins: {}, games: 0, best: {}, recent: [] }, JSON.parse(localStorage.getItem(HOFK) || '{}')); } catch (e) { return { wins: {}, games: 0, best: {}, recent: [] }; } };
function saveHof(winners, rec) {
  if (NOSAVE) return;
  const h = loadHof(), d = new Date(), day = `${d.getMonth() + 1}/${d.getDate()}`;
  h.games++;
  for (const w of winners) h.wins[w.name] = { n: ((h.wins[w.name] || {}).n || 0) + 1, a: w.animal };
  for (const r of rec) if (r.k && (!h.best[r.k] || r.n > h.best[r.k].n)) h.best[r.k] = { who: r.who, n: r.n, day };
  h.recent.unshift({ day, win: winners.map(w => w.name).join(', '), who: G.players.map(q => q.name).join(' · ') }); h.recent = h.recent.slice(0, 6);
  try { localStorage.setItem(HOFK, JSON.stringify(h)); } catch (e) {}
}
function showHof(back) {
  const h = loadHof(), sc = $('#screen'); sc.className = 'dim'; sc.hidden = false;
  const wins = Object.entries(h.wins).sort((a, b) => b[1].n - a[1].n);
  const BL = { toll: ['money_bag', '통행료 가장 많이 받은 판', '코인'], stamp: ['notebook_with_decorative_cover', '여권 도장 가장 많이', '개'], lm: ['crown', '랜드마크 가장 많이', '개'] };
  sc.innerHTML = `<div class="panel"><h1><img src="${IMG('trophy')}" alt=""> 명예의 전당</h1><p class="sub">지금까지 ${h.games}판 했어요</p>
    ${wins.length ? `<div class="rank">${wins.map(([n, w], k) => `<div class="r ${k ? '' : 'first'}"><span class="pos">${k + 1}등</span><img class="a" src="${IMG(w.a)}" alt=""><span class="who">${n}</span><span class="tot">${w.n}번 우승</span></div>`).join('')}</div>` : '<p class="sub">아직 기록이 없어요. 한 판 끝내면 여기에 남아요!</p>'}
    ${Object.keys(h.best).length ? `<div class="recs">${Object.entries(h.best).map(([k, b]) => `<div class="rc"><img src="${IMG(BL[k][0])}" alt=""><span><small>${BL[k][1]}</small>${b.who} ${b.n}${BL[k][2]} <small>(${b.day})</small></span></div>`).join('')}</div>` : ''}
    ${(() => { const L = Object.entries(loadLife()).filter(e => e[1].length).sort((a, b) => b[1].length - a[1].length); return L.length ? `<div class="recent"><b>평생 여권</b>${L.map(([n, a]) => `<div>${n}: 도장 ${a.length}/${CITIES.length}${a.length >= CITIES.length ? ' · 세계 일주 완성!' : ''}</div>`).join('')}</div>` : ''; })()}
    ${h.recent.length ? `<div class="recent"><b>최근 게임</b>${h.recent.map(r => `<div>${r.day} · ${r.who} → <b>${r.win}</b> 우승</div>`).join('')}</div>` : ''}
    <div class="row"><button class="btn go" id="hb">돌아가기</button></div></div>`;
  $('#hb').onclick = () => { SFX.click(); back(); };
}
// 시험용: 은행에서 나온 돈 − 들어간 돈 = 지금 모두의 돈 − 처음 돈
const checkMoney = () => G.players.reduce((t, q) => t + q.money, 0) + G.fund - START_MONEY * G.players.length === G.bankOut - G.bankIn;

/* ---------- 시작 화면, 규칙 ---------- */
const NAMES = (() => { try { return JSON.parse(localStorage.getItem('wt-names') || '{}'); } catch (e) { return {}; } })();
const saveNames = () => { try { localStorage.setItem('wt-names', JSON.stringify(NAMES)); } catch (e) {} };
const cleanName = t => t.replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 6);
// 이름 쓰는 창: 고른 동물을 누르면 열린다. 그림은 동물 그대로, 이름만 바뀐다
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
  const sc = $('#screen'); sc.className = ''; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><button class="ib x" id="sHome"><img src="${IMG('house')}" alt=""></button>
    <h1><img src="${IMG('world_map')}" alt=""> 지구 한 바퀴</h1>
    <p class="sub">나라를 사고 통행료를 받는 세계 수도 여행</p>
    <div>내 동물과 함께 할 친구를 골라요 <small>(혼자 또는 2~4명 · 고른 동물을 누르면 이름을 써요)</small></div>
    <div class="animals">${ANIMALS.map(([k, n]) => `<button class="an" data-k="${k}"><img src="${IMG(k)}" alt=""><span class="lab">${n}</span></button>`).join('')}</div>
    <div class="row">${saved ? `<button class="btn" id="cont">이어 하기</button>` : ''}<button class="btn go" id="go" disabled>시작!</button><button class="btn no" id="rl">규칙 보기</button><button class="btn" id="hofb"><img src="${IMG('trophy')}" alt="">명예의 전당</button></div></div>`;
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
  $('#go').onclick = async () => {
    const solo = picks.length === 1;
    if (solo && !(await confirmSolo())) return;
    const opponent = solo ? ANIMALS.find(([animal]) => !picks.includes(animal))[0] : null;
    const game = newGame(solo ? [...picks, opponent] : picks, NAMES);
    if (solo) Object.assign(game.players[1], { ai: true, name: '컴퓨터' });
    goFull(); SFX.buy(); startGame(game);
  };
  if (saved) $('#cont').onclick = () => { goFull(); SFX.click(); startGame(saved); };
  $('#rl').onclick = () => showRules(true);
  $('#hofb').onclick = () => { SFX.click(); showHof(showSetup); };
  $('#sHome').onclick = () => { location.href = HUB; };
}
function showRules(fromSetup) {
  const sc = $('#screen'), prev = sc.hidden ? null : sc.innerHTML;
  sc.className = 'dim'; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h2>이렇게 놀아요</h2><ol class="rules">
    <li>가운데 <b>굴리기</b>를 누르면 주사위 두 개가 굴러요. 나온 숫자만큼 가요.</li>
    <li>두 주사위가 같으면 <b>더블</b>! 한 번 더 굴려요. 세 번 연속 더블이면 무인도로 가요.</li>
    <li>주인 없는 나라에 서면 그 나라를 <b>살 수 있어요</b>. 나라마다 수도를 배워요.</li>
    <li>내 나라에 다시 오면 <b>집</b>을 지어요(3채까지). 집이 3채면 <b>랜드마크</b>(에펠탑, 경복궁…)를 세워요. 통행료가 아주 커져요.</li>
    <li>같은 색 나라는 한 <b>지역 묶음</b>이에요. 같은 색을 모두 모으면 그 나라들 통행료가 <b>${SETX}배</b>!</li>
    <li>친구 나라에 서면 친구에게 <b>통행료</b>를 내요. <b>면제권</b>이 있으면 쓸지 말지 골라요.</li>
    <li>처음 가 본 나라에 서면 <b>여권 도장</b>을 찍어요. 같은 색 나라의 도장을 다 모으면 <b>${STAMP_BONUS}코인</b>! 이번 주사위로 완성할 수 있으면 굴리기 전에 잠깐 알려줘요. 친구 이름표를 누르면 여권을 볼 수 있어요.</li>
    <li>가장 먼저 출발 칸을 한 바퀴 돌아오면 <b>세계 뉴스</b>가 열려요. 모두가 두 차례씩 플레이할 동안 효과가 이어져요. 뉴스가 끝난 뒤 출발 칸을 지날 때마다 <b>${NEWS_CHANCE * 100}%</b> 확률로 새 뉴스가 열려요.</li>
    <li>출발 칸을 지나가면 <b>월급 ${SALARY}코인</b>을 받아요. 이번 판에서 가장 먼저 출발을 지나거나 출발 칸에 정확히 도착하면 <b>출발 이벤트</b>가 열려요. 처음엔 모두 ${START_MONEY}코인으로 시작해요.</li>
    <li>무인도: 더블이 나오면 바로 나가고, 아니면 세 번째 차례에 나가요.</li>
    <li>기부하기 칸에서 넣은 돈은 <b>기부함</b> 칸에 서는 사람이 모두 가져가요.</li>
    <li>풍선 여행: 가고 싶은 칸을 눌러 날아가요. 깜짝 카드: 좋은 일도, 아쉬운 일도 생겨요. <b>축제</b> 카드를 뽑으면 내 나라 하나의 통행료가 2배!</li>
    <li>돈이 모자라면 나라를 은행에 팔거나 바로 <b>파산</b>할 수 있어요. 매각가는 <b>나라와 건물 정가 합계의 ${SELL_PERCENT}%</b>예요. 소수점은 올려요. 파산하면 남은 친구들끼리 계속할지 골라요.</li>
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
if (AUTO) window.__wt = { get G() { return G; }, STATS, force: [], SQ, CARDS, startGame, newGame, checkMoney };

buildBoard();
layout();
if (AUTO) autoNext(); else showSetup();
