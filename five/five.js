/* 다섯 줄 잇기 — 그림 카드를 내고 칩을 놓아 같은 색 다섯 개를 한 줄로 (2~4명, 4명이면 2대2)
   한 기기로도, 방 코드로 여러 기기(판은 태블릿, 카드는 각자 폰)로도 놀 수 있어요. 방장 기기가 게임을 진행해요. */
'use strict';
const HUB = '../';

const Q = new URLSearchParams(location.search);
const AUTO = Q.has('auto');
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const IMG = k => `../img/fluent/${k}.png`;
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };

/* ---------- 그림 판 세 가지 (각 48가지, 판에 두 번씩) ---------- */
const P = t => t.trim().split(/\s+/).map(x => x.split(':'));
const PICSETS = {
  mix: { name: '섞어서', icon: 'red_apple', list: [
  ['red_apple', '사과'], ['banana', '바나나'], ['strawberry', '딸기'], ['grapes', '포도'], ['watermelon', '수박'], ['cherries', '체리'],
  ['pineapple', '파인애플'], ['carrot', '당근'], ['ear_of_corn', '옥수수'], ['doughnut', '도넛'], ['pizza', '피자'], ['birthday_cake', '케이크'],
  ['elephant', '코끼리'], ['giraffe', '기린'], ['monkey', '원숭이'], ['bear', '곰'], ['whale', '고래'], ['dolphin', '돌고래'],
  ['turtle', '거북이'], ['frog', '개구리'], ['butterfly', '나비'], ['octopus', '문어'], ['owl', '부엉이'], ['duck', '오리'],
  ['automobile', '자동차'], ['bicycle', '자전거'], ['rocket', '로켓'], ['sailboat', '돛단배'], ['locomotive', '기차'], ['umbrella', '우산'],
  ['balloon', '풍선'], ['kite', '연'], ['guitar', '기타'], ['drum', '북'], ['teddy_bear', '곰인형'], ['soccer_ball', '축구공'],
  ['sun', '해'], ['crescent_moon', '달'], ['cloud', '구름'], ['snowman', '눈사람'], ['snowflake', '눈송이'], ['sunflower', '해바라기'],
  ['tulip', '튤립'], ['mushroom', '버섯'], ['cactus', '선인장'], ['house', '집'], ['crown', '왕관'], ['gem_stone', '보석'],
] },
  zoo: { name: '동물 친구들', icon: 'elephant', list: P(`ant:개미 baby_chick:병아리 bear:곰 beetle:딱정벌레 bird:새 blowfish:복어 butterfly:나비 chicken:닭 chipmunk:다람쥐 cow:소 crab:게 cricket:귀뚜라미
    deer:사슴 dolphin:돌고래 dove:비둘기 duck:오리 elephant:코끼리 fish:물고기 flamingo:플라밍고 frog:개구리 giraffe:기린 hamster:햄스터 hedgehog:고슴도치 honeybee:꿀벌
    jellyfish:해파리 lady_beetle:무당벌레 leopard:표범 lobster:바닷가재 monkey:원숭이 mouse:생쥐 octopus:문어 owl:부엉이 parrot:앵무새 polar_bear:북극곰 sauropod:목긴공룡 seal:물범
    shark:상어 shrimp:새우 sloth:나무늘보 snail:달팽이 snake:뱀 spider:거미 squid:오징어 t_rex:티라노 tropical_fish:열대어 turtle:거북이 whale:고래 zebra:얼룩말`) },
  fun: { name: '탈것·놀잇감', icon: 'locomotive', list: P(`automobile:자동차 bicycle:자전거 rocket:로켓 sailboat:돛단배 locomotive:기차 ship:배 canoe:카누 kick_scooter:킥보드 skateboard:스케이트보드 roller_skate:롤러스케이트
    flying_saucer:비행접시 satellite:인공위성 kite:연 balloon:풍선 teddy_bear:곰인형 yo_yo:요요 puzzle_piece:퍼즐 video_game:게임기 joystick:조이스틱 soccer_ball:축구공 basketball:농구공 baseball:야구공
    tennis:테니스공 volleyball:배구공 american_football:럭비공 bowling:볼링 ping_pong:탁구 badminton:배드민턴 flying_disc:원반 ice_skate:스케이트 skis:스키 sled:썰매 guitar:기타 drum:북 violin:바이올린
    trumpet:트럼펫 saxophone:색소폰 accordion:아코디언 banjo:밴조 maracas:마라카스 flute:피리 musical_keyboard:건반 microphone:마이크 headphone:헤드폰 crayon:크레용 paintbrush:붓 artist_palette:팔레트 nesting_dolls:마트료시카`) },
};
let PSET = 'mix', PICS = PICSETS.mix.list;
const W = 'W', R = 'R'; // 무지개 카드(빈칸 아무 데나), 요술봉 카드(친구 칩 하나 없애기)
const CORNERS = [0, 9, 90, 99];
const isCorner = i => CORNERS.includes(i);
const cardImg = c => (c === W ? 'rainbow' : c === R ? 'magic_wand' : PICS[c][0]);
const cardName = c => (c === W ? '무지개' : c === R ? '요술봉' : PICS[c][1]);

// 판 배치는 그림 판마다 늘 같아요(익숙해지게). 같은 그림 두 칸은 서로 3칸 이상 떨어지게
const makeLayout = seed => {
  let s = seed; const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const cells = [...Array(100).keys()].filter(i => !isCorner(i)), pics = [];
  for (let k = 0; k < 48; k++) pics.push(k, k);
  for (let i = pics.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pics[i], pics[j]] = [pics[j], pics[i]]; }
  const L = Array(100).fill(-1); cells.forEach((c, k) => { L[c] = pics[k]; });
  const far = (a, b) => Math.max(Math.abs((a / 10 | 0) - (b / 10 | 0)), Math.abs(a % 10 - b % 10)) >= 3;
  for (let it = 0; it < 20000; it++) {
    let bad = -1;
    for (let k = 0; k < 48 && bad < 0; k++) { const [a, b] = cells.filter(c => L[c] === k); if (!far(a, b)) bad = b; }
    if (bad < 0) break;
    const o = cells[Math.floor(r() * cells.length)]; [L[bad], L[o]] = [L[o], L[bad]];
  }
  return L;
};
const LAYOUTS = {}; let LAYOUT = null;
function usePics(k) {
  PSET = PICSETS[k] ? k : 'mix'; PICS = PICSETS[PSET].list;
  LAYOUT = LAYOUTS[PSET] || (LAYOUTS[PSET] = makeLayout(20261206 + Object.keys(PICSETS).indexOf(PSET) * 7919));
  const cells = $('#board') && $('#board').children;
  if (cells && cells.length >= 100) for (let i = 0; i < 100; i++) if (!isCorner(i)) cells[i].querySelector('img.pic').src = IMG(PICS[LAYOUT[i]][0]);
}
usePics('mix');

const ANIMALS = [['rabbit', '토끼'], ['dog', '강아지'], ['cat', '고양이'], ['fox', '여우'], ['tiger', '호랑이'], ['penguin', '펭귄'], ['pig', '돼지'], ['lion', '사자']];
const animalName = a => ANIMALS.find(x => x[0] === a)[1];
const TCOL = ['#ff4f6d', '#2f86f6', '#1fb36b', '#ff9a1a'];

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
  put: () => { tone(330, 0.1, 'sine', 0.14); tone(660, 0.12, 'triangle', 0.08, 0.06); },
  rm: () => tone(900, 0.4, 'sine', 0.1, 0, 200),
  turn: () => [523, 784].forEach((f, k) => tone(f, 0.14, 'triangle', 0.08, k * 0.1)),
  win: () => [523, 659, 784, 659, 784, 1047].forEach((f, k) => tone(f, 0.18, 'triangle', 0.1, k * 0.11)),
  join: () => [392, 523, 659].forEach((f, k) => tone(f, 0.12, 'square', 0.06, k * 0.08)),
};
let voiceKo = null;
const pickVoice = () => { try { voiceKo = speechSynthesis.getVoices().find(v => /^ko/i.test(v.lang)) || null; } catch (e) {} };
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(t) {
  if (AUTO || !SET.sound || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g, '')); u.lang = 'ko-KR'; u.rate = 1.02; u.pitch = 1.15; if (voiceKo) u.voice = voiceKo; speechSynthesis.speak(u); } catch (e) {}
}

/* =========================================================
   게임 규칙 (방장 기기에서만 진행)
   ========================================================= */
let G = null;
const STATS = [];
const owns = (chip, i, t) => isCorner(i) || (chip[i] && chip[i].t === t);
function legalCells(chip, team, card) {
  const out = [];
  for (let i = 0; i < 100; i++) {
    if (isCorner(i)) continue;
    if (card === W) { if (!chip[i]) out.push(i); }
    else if (card === R) { if (chip[i] && chip[i].t !== team && !chip[i].L) out.push(i); } // 완성한 빙고 줄의 칩(L)은 못 지워요
    else if (LAYOUT[i] === card && !chip[i]) out.push(i);
  }
  return out;
}
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
// 방금 놓은 칸을 지나는, 같은 팀(귀퉁이 포함) need개 줄
// 새 빙고 줄 찾기: 방금 놓은 칸을 지나는 need칸 줄. 이미 완성한 줄과는 칸 하나까지만 겹쳐도 돼요
function findNewLines(chip, cell, t, need, mine) {
  const used = new Set((mine || []).flat()), out = [], r0 = cell / 10 | 0, c0 = cell % 10;
  for (const [dr, dc] of DIRS) {
    const run = [cell];
    for (const s of [1, -1]) for (let k = 1; ; k++) {
      const r = r0 + dr * k * s, c = c0 + dc * k * s, i = r * 10 + c;
      if (r < 0 || r > 9 || c < 0 || c > 9 || !owns(chip, i, t)) break;
      if (s > 0) run.push(i); else run.unshift(i);
    }
    if (run.length < need) continue;
    const at = run.indexOf(cell); let best = null;
    for (let st = Math.max(0, at - need + 1); st <= Math.min(at, run.length - need); st++) {
      const w = run.slice(st, st + need), ov = w.filter(i => used.has(i)).length;
      if (ov <= 1 && (!best || ov < best.ov)) best = { w, ov };
    }
    if (best) { out.push(best.w); best.w.forEach(i => used.add(i)); }
  }
  return out;
}
function findLine(chip, cell, t, need) {
  const r0 = cell / 10 | 0, c0 = cell % 10;
  for (const [dr, dc] of DIRS) {
    const run = [cell];
    for (const s of [1, -1]) for (let k = 1; ; k++) {
      const r = r0 + dr * k * s, c = c0 + dc * k * s, i = r * 10 + c;
      if (r < 0 || r > 9 || c < 0 || c > 9 || !owns(chip, i, t)) break;
      if (s > 0) run.push(i); else run.unshift(i);
    }
    if (run.length >= need) { const at = run.indexOf(cell), st = Math.max(0, Math.min(at, run.length - need)); return run.slice(st, st + need); }
  }
  return null;
}
function newGame(seats, need, pics = 'mix', ai = 'smart') {
  usePics(pics);
  // 4명이면 고른 팀(tm)대로, 차례는 빨강·파랑이 번갈아 오게 앉아요
  if (seats.length === 4) {
    const a = seats.filter(s => (s.tm || 0) === 0), b = seats.filter(s => s.tm === 1);
    if (a.length === 2 && b.length === 2) seats = [a[0], b[0], a[1], b[1]];
  }
  const n = seats.length, deck = [];
  for (let k = 0; k < 48; k++) deck.push(k, k);
  for (let k = 0; k < 4; k++) deck.push(W, R);
  shuffle(deck);
  const hs = n === 2 ? 6 : 5;
  G = {
    chip: Array(100).fill(null), need, target: seats.length === 4 ? 1 : 2, lines: {}, pics: PSET, ai, deck, disc: [], cur: 0, turns: 0, over: false, win: null, winner: null, last: null, seq: 0, note: '',
    seats: seats.map((s, k) => ({ name: s.name, animal: s.animal, kind: s.kind, cid: s.cid || null, secret: s.secret || null, team: n === 4 ? (seats[k].tm != null ? seats[k].tm : k % 2) : k, hand: [] })),
  };
  for (let k = 0; k < hs; k++) for (const s of G.seats) s.hand.push(G.deck.pop());
  startTurn();
}
function draw() {
  if (!G.deck.length) { G.deck = shuffle(G.disc); G.disc = []; }
  return G.deck.pop();
}
// 차례가 오면 놓을 곳이 없는 그림 카드는 새 카드로 바꿔 줘요
function startTurn() {
  const s = G.seats[G.cur]; let k = 0;
  s.hand = s.hand.map(c => { if (typeof c === 'number' && !legalCells(G.chip, s.team, c).length) { G.disc.push(c); k++; return draw(); } return c; }).filter(c => c != null);
  G.note = k ? `놓을 곳이 없는 카드 ${k}장을 새 카드로 바꿨어요` : '';
}
const canMove = s => s.hand.some(c => legalCells(G.chip, s.team, c).length);
function play(si, hi, cell) {
  if (!G || G.over || si !== G.cur) return false;
  const s = G.seats[si], card = s.hand[hi];
  if (card == null || !legalCells(G.chip, s.team, card).includes(cell)) return false;
  s.hand.splice(hi, 1); G.disc.push(card);
  if (card === R) { G.last = { cell, kind: 'rm', by: si, card, was: G.chip[cell] }; G.chip[cell] = null; }
  else { G.chip[cell] = { t: s.team, a: s.animal }; G.last = { cell, kind: 'put', by: si, card }; }
  G.moves = G.moves || {}; G.moves[si] = { cell, kind: G.last.kind }; // 친구마다 마지막으로 둔 칸
  const c = draw(); if (c != null) s.hand.push(c);
  (G.hist || (G.hist = [])).push({ c: cell, k: G.last.kind, t: s.team, a: s.animal }); // 다시 보기용
  G.seq++; G.turns++; G.note2 = '';
  if (card !== R) {
    const L = G.lines || (G.lines = {}), mine = L[s.team] || (L[s.team] = []), tg = G.target || 1;
    for (const w of findNewLines(G.chip, cell, s.team, G.need, mine)) { mine.push(w); w.forEach(i => { if (G.chip[i]) G.chip[i].L = 1; }); G.note2 = `${s.name} 빙고! (${Math.min(mine.length, tg)}/${tg})`; }
    if (mine.length >= tg) { G.over = true; G.win = mine.flat(); G.winner = s.team; return true; }
  }
  G.lastNote2 = G.note2 || '';
  nextTurn();
  return true;
}
function nextTurn() {
  for (let k = 0; k < G.seats.length; k++) {
    G.cur = (G.cur + 1) % G.seats.length; startTurn();
    if (canMove(G.seats[G.cur])) return;
  }
  // 아무도 놓을 수 없으면(판이 꽉 참) 가장 긴 줄을 만든 쪽이 이겨요. 길이가 같으면 칩이 많은 쪽, 그것도 같으면 비김
  G.over = true; G.full = true;
  const sc = t => { const run = longestRun(t), nb = ((G.lines || {})[t] || []).length; return { t, run, nb, k: nb * 1e6 + run.length * 1000 + G.chip.filter(c => c && c.t === t).length }; };
  const best = [...new Set(G.seats.map(s => s.team))].map(sc).sort((a, b) => b.k - a.k);
  if (best.length > 1 && best[0].k > best[1].k) { G.winner = best[0].t; G.win = best[0].nb > best[1].nb ? ((G.lines || {})[best[0].t] || []).flat() : best[0].run; G.tieChips = best[0].nb === best[1].nb && best[0].run.length === best[1].run.length; G.byBingo = best[0].nb > best[1].nb; } else G.winner = null;
}
function longestRun(t) {
  let best = [];
  const ok = (r, c) => r >= 0 && r <= 9 && c >= 0 && c <= 9 && owns(G.chip, r * 10 + c, t);
  for (let i = 0; i < 100; i++) for (const [dr, dc] of DIRS) {
    const run = []; let r = i / 10 | 0, c = i % 10;
    while (ok(r, c)) { run.push(r * 10 + c); r += dr; c += dc; }
    if (run.length > best.length && run.some(j => !isCorner(j))) best = run;
  }
  return best;
}

/* 컴퓨터 친구: 아직 막히지 않은 줄을 키우고, 친구 줄을 막아요 */
function windowsThrough(i, need) {
  const out = [], r0 = i / 10 | 0, c0 = i % 10;
  for (const [dr, dc] of DIRS) for (let st = -(need - 1); st <= 0; st++) {
    const w = [];
    for (let k = 0; k < need; k++) { const r = r0 + dr * (st + k), c = c0 + dc * (st + k); if (r < 0 || r > 9 || c < 0 || c > 9) break; w.push(r * 10 + c); }
    if (w.length === need) out.push(w);
  }
  return out;
}
function cellValue(chip, i, t, need, teams, bw = 0.9) {
  let v = 0;
  for (const w of windowsThrough(i, need)) {
    const mine = w.filter(j => j !== i && owns(chip, j, t)).length, theirs = w.some(j => chip[j] && chip[j].t !== t);
    if (!theirs) v += Math.pow(5, mine);
    for (const o of teams) if (o !== t) {
      const blk = w.some(j => j !== i && chip[j] && chip[j].t !== o), cnt = w.filter(j => j !== i && owns(chip, j, o)).length;
      if (!blk) v += bw * Math.pow(5, cnt);
    }
  }
  return v;
}
// 컴퓨터 친구 난이도: 아기(아무 데나) · 보통(가끔 놓쳐요) · 똑똑이
function aiMove(si) {
  const s = G.seats[si], teams = [...new Set(G.seats.map(q => q.team))], lv = G.ai || 'smart';
  if (lv === 'baby' || (lv === 'normal' && Math.random() < 0.45)) { // 보통은 절반쯤 아기처럼 둬요
    const opts = []; s.hand.forEach((c, hi) => { if (c === R) return; for (const i of legalCells(G.chip, s.team, c)) opts.push({ hi, i, w: c === W ? 1 : 4 }); });
    if (!opts.length) s.hand.forEach((c, hi) => legalCells(G.chip, s.team, c).forEach(i => opts.push({ hi, i, w: 1 })));
    if (!opts.length) return null;
    let k = Math.random() * opts.reduce((t, o) => t + o.w, 0); for (const o of opts) if ((k -= o.w) <= 0) return o; return opts[0];
  }
  // 시험 대전으로 맞춤: 막기보다 내 줄 키우기를 조금 더 챙길 때 가장 강했어요
  const bw = 0.4, noise = 1;
  let best = null;
  s.hand.forEach((c, hi) => {
    for (const i of legalCells(G.chip, s.team, c)) {
      let v;
      if (c === R) { const o = G.chip[i].t; v = 0; for (const w of windowsThrough(i, G.need)) if (!w.some(j => G.chip[j] && G.chip[j].t !== o)) v += 0.8 * Math.pow(5, w.filter(j => owns(G.chip, j, o)).length - 1); v -= 40; }
      else { v = cellValue(G.chip, i, s.team, G.need, teams, bw); if (c === W) v -= 30; }
      v += Math.random() * noise;
      if (!best || v > best.v) best = { v, hi, i };
    }
  });
  return best;
}

/* ---------- 보여줄 상태 (기기마다 자기 카드만) ---------- */
function viewFor(me) {
  return { ver: VER,
    chip: G.chip, pics: G.pics, deckN: G.deck.length, top: G.disc.length ? G.disc[G.disc.length - 1] : null, cur: G.cur, need: G.need, over: G.over, full: !!G.full, tieChips: !!G.tieChips, byBingo: !!G.byBingo, target: G.target || 1, bingo: Object.fromEntries(Object.entries(G.lines || {}).map(([t, l]) => [t, l.length])), win: G.win, winner: G.winner, last: G.last, seq: G.seq, note: G.note, note2: G.lastNote2,
    seats: G.seats.map(s => ({ name: s.name, animal: s.animal, kind: s.kind, team: s.team, n: s.hand.length, off: s.kind === 'remote' && !(HOST && HOST.conns.get(s.cid)) })),
    me, hand: me >= 0 ? G.seats[me].hand.slice() : null, moves: G.moves || {}, hist: G.over ? G.hist || [] : undefined,
  };
}

/* =========================================================
   화면 (방장, 참가자 모두 같은 그리기)
   ========================================================= */
let V = null, SEL = -1, lastSeq = -1;
let WATCH = false; // 구경하기(관전) 화면
let LOOK = -1;      // 기다리는 동안 눌러 본 카드
const PICS_AT = card => LAYOUT.map((p, i) => (p === card ? i : -1)).filter(i => i >= 0); // 그림이 있는 두 칸 (이미 칩이 있어도)
let OPEN = -1, PEEK = false; // 태블릿에서 열어 둔 카드 주인, 꾹 누르는 중
addEventListener('pointerup', () => { if (PEEK) { PEEK = false; render(V); } });
addEventListener('pointercancel', () => { if (PEEK) { PEEK = false; render(V); } });
const lockable = v => !!(HOST && !AUTO && v && v.me >= 0 && G && G.seats[v.me] && G.seats[v.me].kind === 'local' && G.seats[v.me].secret);
function layout() {
  const vw = innerWidth, vh = innerHeight, land = vw >= vh * 1.05;
  const wl = WATCH && land; // 관전 + 가로 화면: 판을 가운데, 네 사람을 네 변에
  const S = Math.floor(wl ? Math.min((vh - 24) / 1.5, (vw - 24) / 1.62) : land ? Math.min(vh - 24, vw * 0.6) : Math.min(vw - 16, vh * 0.54));
  const r = document.documentElement.style;
  r.setProperty('--S', S + 'px'); r.setProperty('--u', (S / 100) + 'px');
  $('#app').className = (land ? 'land' : 'port') + (wl ? ' watch' : '');
}
addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 120); });

function buildBoard() {
  const b = $('#board');
  for (let i = 0; i < 100; i++) {
    const d = el('div', 'c' + (isCorner(i) ? ' corner' : ''), `<img class="pic" src="${IMG(isCorner(i) ? 'glowing_star' : PICS[LAYOUT[i]][0])}" alt="">`);
    d.onclick = () => onCell(i);
    b.append(d);
  }
  $('#bHome').onclick = () => { if (!G || G.over || confirm('게임을 그만하고 처음 화면으로 갈까요?')) location.href = HUB; };
  $('#bRules').onclick = () => showRules();
  $('#bSound').onclick = () => { SET.sound = !SET.sound; localStorage.setItem('wt-set', JSON.stringify(SET)); soundIcon(); };
  soundIcon();
}
const soundIcon = () => { $('#bSound').innerHTML = SET.sound ? '소리 켬' : '소리 끔'; };

const myTeam = () => (V && V.me >= 0 ? V.seats[V.me].team : -1);
const myTurn = () => V && !V.over && V.me >= 0 && V.cur === V.me;
function render(v) {
  if (v.pics && v.pics !== PSET) usePics(v.pics);
  const fresh = v.seq !== lastSeq; V = v;
  if (fresh && myTurn()) LOOK = -1;
  if (fresh) SEL = -1;
  if (LOOK >= 0 && (!v.hand || LOOK >= v.hand.length)) LOOK = -1;
  const look = !myTurn() && LOOK >= 0 && typeof v.hand[LOOK] === 'number' ? PICS_AT(v.hand[LOOK]) : [];
  const ok = myTurn() && SEL >= 0 ? legalCells(v.chip, myTeam(), v.hand[SEL]) : [];
  const cells = $('#board').children;
  for (let i = 0; i < 100; i++) {
    const d = cells[i], ch = v.chip[i];
    let chip = d.querySelector('.chip');
    if (ch) {
      if (!chip || chip.dataset.k !== ch.t + ch.a) { if (chip) chip.remove(); chip = el('div', 'chip', `<img src="${IMG(ch.a)}" alt="">`); chip.dataset.k = ch.t + ch.a; chip.style.setProperty('--tc', TCOL[ch.t]); d.append(chip); }
    } else if (chip) chip.remove();
    d.classList.toggle('ok', ok.includes(i));
    d.classList.toggle('look', look.includes(i));
    d.classList.toggle('rm', SEL >= 0 && v.hand[SEL] === R);
    d.classList.toggle('dim', SEL >= 0 && !ok.includes(i) && !ch);
    d.classList.toggle('last', !!(v.last && v.last.cell === i && v.last.kind === 'put'));
    d.classList.remove('mv', 'mvrm', 'mvnow'); const ob = d.querySelector('.mvb'); if (ob) ob.remove();
    d.classList.toggle('win', !!(v.win && v.win.includes(i)));
    d.classList.toggle('lk', !!(ch && ch.L));
  }
  // 친구들이 마지막으로 둔 칸: 그 친구 팀 색 테두리 + 동물 표시 (방금 둔 칸은 반짝)
  for (const [k, m] of Object.entries(v.moves || {})) {
    if (+k === v.me || !v.seats[k]) continue;
    const d = cells[m.cell], sk = v.seats[k];
    d.classList.add('mv'); if (m.kind === 'rm') d.classList.add('mvrm'); if (v.last && v.last.by === +k) d.classList.add('mvnow');
    d.style.setProperty('--mc', TCOL[sk.team]);
    d.append(el('div', 'mvb', `<img src="${IMG(sk.animal)}" alt="">`));
  }
  if (fresh && v.last && v.last.kind === 'rm') { const d = cells[v.last.cell]; d.classList.remove('gone'); void d.offsetWidth; d.classList.add('gone'); }
  // 나를 중심으로 둘러앉기: 내 다음 차례부터 왼쪽 → 위 → 오른쪽 (나는 아래, 내 카드)
  const order = v.me >= 0 ? v.seats.map((_, k) => (v.me + 1 + k) % v.seats.length).filter(k => k !== v.me) : v.seats.map((_, k) => k);
  const WL = $('#app').classList.contains('watch'), n = order.length;
  const pos = WL ? (n === 2 ? ['wb', 'wt'] : n === 3 ? ['wb', 'wl', 'wr'] : ['wb', 'wl', 'wt', 'wr'])
    : v.me < 0 ? order.map(() => 'top') : n === 1 ? ['top'] : n === 2 ? ['left', 'right'] : ['left', 'top', 'right'];
  const box = $('#opps'); box.innerHTML = '';
  order.forEach((k, j) => {
    const s = v.seats[k], fan = Math.min(s.n, 7);
    const c = el('div', `op ${pos[j]}` + (k === v.cur && !v.over ? ' cur' : '') + (s.off ? ' off' : '') + (v.me >= 0 && s.team === v.seats[v.me].team ? ' mate' : ''),
      `<div class="fan">${Array.from({ length: fan }, (_, i) => `<i style="--a:${(i - (fan - 1) / 2) * 9}deg"></i>`).join('')}</div><img src="${IMG(s.animal)}" alt=""><span class="nm">${s.name}</span><span class="k">${s.kind === 'ai' ? '컴퓨터' : s.off ? '연결 끊김' : `카드 ${s.n}`}${v.me >= 0 && s.team === v.seats[v.me].team ? ' · 우리 팀' : ''}</span>${v.target > 1 ? `<span class="bg">빙고 ${(v.bingo || {})[s.team] || 0}/${v.target}</span>` : ''}`);
    c.dataset.seat = k; c.style.setProperty('--tc', TCOL[s.team]); box.append(c);
  });
  // 카드 더미(남은 장수)와 버린 카드(맨 위가 방금 낸 카드)
  $('#piles').innerHTML = `<div class="pile deck" style="--h:${Math.min(8, Math.ceil(v.deckN / 12))}"><span>${v.deckN}</span><small>남은 카드</small></div>
    <div class="pile disc">${v.top != null ? `<div class="cd ${v.top === W ? 'wild' : v.top === R ? 'rm' : ''}"><img src="${IMG(cardImg(v.top))}" alt="">${cardName(v.top)}</div>` : '<small>버린 카드</small>'}</div>`;
  const cs = v.seats[v.cur], t = $('#turn');
  t.classList.toggle('none', v.over); t.style.setProperty('--tc', TCOL[cs.team]);
  $('#tav').src = IMG(cs.animal); $('#tname').textContent = myTurn() ? '내 차례!' : `${cs.name} 차례`;
  // 메시지
  let m = '';
  if (v.last && v.note2 && !v.over) { m = `<b>${v.note2}</b>`; } else if (v.last) { const b = v.seats[v.last.by]; m = v.last.kind === 'rm' ? `${b.name}: <b>요술봉</b>으로 칩을 없앴어요` : `${b.name}: <b>${cardName(v.last.card)}</b> 카드`; }
  if (myTurn() && lockable(v) && OPEN !== v.me) m = (v.note ? v.note + '<br>' : '') + '<b>내 카드 보기</b>를 누르고 비밀 그림을 맞혀요';
  else if (myTurn()) m = SEL >= 0 ? (v.hand[SEL] === R ? '없앨 <b>친구 칩</b>을 눌러요' : '반짝이는 칸을 눌러 칩을 놓아요') : (v.note ? v.note + '<br>' : '') + '카드를 고르거나, 같은 그림 칸을 바로 눌러요';
  if (!myTurn() && LOOK >= 0 && v.hand && v.hand[LOOK] != null) { const c = v.hand[LOOK]; m = typeof c === 'number' ? `<b>${jo(cardName(c), '은', '는')}</b> 판에 두 군데! 파랗게 반짝이는 칸이에요` : c === W ? '<b>무지개</b>는 빈칸 아무 데나 놓을 수 있어요' : '<b>요술봉</b>은 친구 칩 하나를 없앨 수 있어요'; }
  $('#msg').innerHTML = m;
  // 내 카드
  const hw = $('#handwrap'); hw.hidden = !v.hand;
  if (v.hand) {
    const lab = $('#handlab'), h = $('#hand'), lk = lockable(v), open = !lk || (OPEN === v.me && (myTurn() || PEEK));
    lab.innerHTML = `${v.seats[v.me].name}의 카드${v.target > 1 ? ` <span class="bg">빙고 ${(v.bingo || {})[v.seats[v.me].team] || 0}/${v.target}</span>` : ''}`; h.innerHTML = '';
    if (lk) {
      // 태블릿을 같이 볼 때: 카드는 늘 뒤집혀 있고, 비밀 그림을 맞혀야 열려요
      const tools = el('div', 'lock');
      if (OPEN !== v.me) tools.innerHTML = `<button class="btn go" id="unlock"><img src="${IMG('locked')}" alt="">내 카드 보기</button>`;
      else if (!myTurn()) tools.innerHTML = `<button class="btn" id="peek">꾹 누르면 보여요</button><button class="btn no" id="shut">덮기</button>`;
      else tools.innerHTML = `<button class="btn no" id="shut">덮기</button>`;
      lab.append(tools);
      const u = tools.querySelector('#unlock'), pk = tools.querySelector('#peek'), sh = tools.querySelector('#shut');
      if (u) u.onclick = () => { ac(); SFX.click(); secretCheck(v.me, () => { OPEN = v.me; render(V); }); };
      if (pk) pk.onpointerdown = e => { e.preventDefault(); PEEK = true; render(V); };
      if (sh) sh.onclick = () => { SFX.click(); OPEN = -1; PEEK = false; SEL = -1; render(V); };
    }
    if (!open) { v.hand.forEach(() => h.append(el('div', 'cd back', `<img src="${IMG('glowing_star')}" alt="">`))); }
    else v.hand.forEach((c, k) => {
      const dead = !legalCells(v.chip, myTeam(), c).length;
      const b = el('button', 'cd' + (c === W ? ' wild' : c === R ? ' rm' : '') + (k === SEL ? ' sel' : '') + (dead ? ' dead' : ''), `<img src="${IMG(cardImg(c))}" alt="">${cardName(c)}`);
      b.onclick = () => {
        ac(); SFX.click();
        if (!myTurn()) { LOOK = LOOK === k ? -1 : k; if (LOOK >= 0) say(cardName(c)); render(V); return; } // 기다리는 동안: 이 그림이 판 어디에 있는지 보기
        if (dead) return; SEL = SEL === k ? -1 : k; if (SEL >= 0) say(cardName(c)); sendThink(SEL >= 0); render(V);
      };
      if (!myTurn() && k === LOOK) b.classList.add('look');
      h.append(b);
    });
  }
  if (fresh && v.last) THINK.delete(v.last.by);
  showThink();
  const rb = $('#reacts'); if (rb) { rb.hidden = !(v.me >= 0) || v.over; if (!rb.dataset.on) { rb.dataset.on = 1; rb.innerHTML = EMO.map(e => `<button>${e}</button>`).join(''); rb.querySelectorAll('button').forEach(b => b.onclick = () => { ac(); sendReact(b.textContent); }); } }
  if (fresh && lastSeq >= 0 && v.last && !AUTO) flyCards(v);
  if (fresh) {
    lastSeq = v.seq;
    if (v.last && v.last.by === OPEN) { OPEN = -1; PEEK = false; } // 내가 두고 나면 다시 덮어요
    if (v.last) { if (v.last.kind === 'rm') SFX.rm(); else { SFX.put(); if (!v.over) say(cardName(v.last.card)); } }
    if (v.over) setTimeout(() => showOver(v), AUTO ? 0 : 1400);
    else if (myTurn() && v.last) setTimeout(SFX.turn, 350);
  }
}
/* 카드 날아가기: 낸 사람 자리 → 판의 칸 → 버린 카드 더미, 그다음 더미 → 낸 사람 자리 */
function flyCards(v) {
  const L = v.last, who = L.by === v.me ? $('#handwrap') : $(`#opps .op[data-seat="${L.by}"]`) || $('#turn');
  const cell = $('#board').children[L.cell], disc = $('.pile.disc'), deck = $('.pile.deck');
  if (!who || !cell || !disc || !deck) return;
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const [a, b, c, d] = [mid(who), mid(cell), mid(disc), mid(deck)];
  const mk = html => { const e = el('div', 'flycard', html); document.body.append(e); return e; };
  const T = ([x, y], s = 1, r = 0) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s}) rotate(${r}deg)`;
  const f = mk(`<div class="cd ${L.card === W ? 'wild' : L.card === R ? 'rm' : ''}"><img src="${IMG(cardImg(L.card))}" alt="">${cardName(L.card)}</div>`);
  f.animate([{ transform: T(a, .6, -10), opacity: .3 }, { transform: T(b, 1.1, 0), opacity: 1, offset: .55 }, { transform: T(b, 1, 0), offset: .7 }, { transform: T(c, .7, 6), opacity: 1 }],
    { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => f.remove(), () => f.remove());
  const g = mk('<div class="cd back"></div>');
  g.animate([{ transform: T(d, .6), opacity: 0 }, { transform: T(d, .7), opacity: 1, offset: .15 }, { transform: T(a, .5, 8), opacity: .9 }],
    { duration: 650, delay: 1050, easing: 'ease-in-out', fill: 'both' }).finished.then(() => g.remove(), () => g.remove());
}
function onCell(i) {
  if (V && myTurn() && !(lockable(V) && OPEN !== V.me)) {
    let hi = SEL;
    if (hi < 0) hi = V.hand.findIndex(c => typeof c === 'number' && c === LAYOUT[i]); // 같은 그림 칸을 바로 눌러도 돼요
    if (hi >= 0 && legalCells(V.chip, myTeam(), V.hand[hi]).includes(i)) { ac(); act(hi, i); return; }
  }
  if (V && V.chip[i]) peekCell(i); // 칩을 누르면 밑에 무슨 그림이 있는지 잠깐 보여줘요
}
function peekCell(i) {
  const d = $('#board').children[i]; if (!d) return;
  const name = isCorner(i) ? '별 칸' : PICS[LAYOUT[i]][1];
  d.classList.add('peekc'); d.querySelectorAll('.peekb').forEach(e => e.remove());
  d.append(el('div', 'peekb', name)); SFX.click(); say(name);
  clearTimeout(d.pt); d.pt = setTimeout(() => { d.classList.remove('peekc'); d.querySelectorAll('.peekb').forEach(e => e.remove()); }, 1800);
}
function act(hi, cell) {
  if (HOST) { if (play(V.me, hi, cell)) afterChange(); }
  else if (CLIENT && CLIENT.conn) { CLIENT.conn.send({ t: 'play', cid: CID, hi, cell }); SEL = -1; }
}

/* =========================================================
   방장: 진행, 화면 가리기, 컴퓨터 차례, 보내기
   ========================================================= */
let HOST = null;      // { peer, code, conns: Map(cid→conn), seats, need, ready }
let SHOWN = -1;       // 방장 기기에서 보여주는 카드 주인
const localSeats = () => G.seats.map((s, k) => (s.kind === 'local' ? k : -1)).filter(k => k >= 0);
// 이어 하기: 판이 바뀔 때마다 방장 기기에 저장해요 (끝나면 지워요)
const FSAVE = 'five-save';
function saveGame() {
  if (AUTO || !G) return;
  try { if (G.over) localStorage.removeItem(FSAVE); else localStorage.setItem(FSAVE, JSON.stringify({ G, seats: HOST.seats, need: HOST.need, pics: HOST.pics, ai: HOST.ai, at: Date.now() })); } catch (e) {}
}
const loadGame = () => { try { const d = JSON.parse(localStorage.getItem(FSAVE) || 'null'); return d && d.G && !d.G.over && Date.now() - d.at < 3 * 864e5 ? d : null; } catch (e) { return null; } };
function resumeGame(d) {
  HOST.seats = d.seats; HOST.need = d.need; HOST.pics = d.pics; HOST.ai = d.ai;
  G = d.G; usePics(G.pics); SHOWN = -2; lastSeq = -1; THINK.clear();
  $('#screen').hidden = true; window.__busy = true; wake(); afterChange();
  say('하던 판을 이어서 해요');
}
function afterChange() {
  saveGame();
  // 원격 친구들에게 각자 화면 보내기
  for (const [cid, conn] of HOST.conns) { const k = G.seats.findIndex(s => s.cid === cid); try { conn.send({ t: 'view', v: viewFor(k) }); } catch (e) {} }
  if (HOST.watch && HOST.watch.size) { const wv = viewFor(-1); for (const conn of HOST.watch.values()) try { conn.send({ t: 'view', v: wv }); } catch (e) {} }
  const loc = localSeats(), cur = G.cur;
  if (G.seats[cur].kind === 'local') SHOWN = cur; else if (loc.length === 1) SHOWN = loc[0]; else SHOWN = -1;
  render(viewFor(SHOWN));
  if (!G.over && G.seats[cur].kind === 'ai') setTimeout(aiTurn, AUTO ? 0 : 1100);
  if (!G.over && G.seats[cur].kind === 'local' && !AUTO) say(`${G.seats[cur].name} 차례`);
}
function aiTurn() {
  if (!G || G.over || G.seats[G.cur].kind !== 'ai') return;
  const m = aiMove(G.cur);
  if (m) play(G.cur, m.hi, m.i); else nextTurn();
  afterChange();
}
function hostStart() {
  // 1:1:1은 다섯 개로 빙고 2개면 판이 꽉 차기 쉬워서(시험 80%) 네 개 잇기로 해요
  newGame(HOST.seats, HOST.seats.length === 3 ? 4 : HOST.need, HOST.pics, HOST.ai); SHOWN = -2; lastSeq = -1; THINK.clear(); REPLAY++; showOver.auto = false;
  $('#screen').hidden = true; window.__busy = true;
  wake();
  afterChange();
}
let WL = null;
const wake = () => { try { if (navigator.wakeLock && !WL) navigator.wakeLock.request('screen').then(l => { WL = l; l.addEventListener('release', () => { WL = null; }); }).catch(() => {}); } catch (e) {} };
document.addEventListener('visibilitychange', () => { if (!document.hidden && G && !G.over) wake(); });

/* ---------- 접속 (PeerJS: 기기끼리 직접, 방 코드 4자리) ---------- */
const VER = 37; // 방장·참가자 버전이 다르면 안내해요
const PEER_JS = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
const PREFIX = 'kidsfive-2026-';
let peerLib = null;
// 접속 도구 불러오기: 10초 안에 안 오면 실패로 보고, 다음 시도 때 다시 불러와요
const loadPeer = () => peerLib || (peerLib = new Promise((res, rej) => {
  if (window.Peer) return res();
  const s = document.createElement('script'); s.src = PEER_JS + '?t=' + Date.now() % 1e6;
  const to = setTimeout(() => { s.remove(); rej(new Error('timeout')); }, 10000);
  s.onload = () => { clearTimeout(to); res(); }; s.onerror = () => { clearTimeout(to); rej(new Error('load')); };
  document.head.append(s);
}).catch(e => { peerLib = null; throw e; }));
const CID = localStorage.getItem('five-cid') || (() => { const c = Math.random().toString(36).slice(2, 10); localStorage.setItem('five-cid', c); return c; })();

function lobbyMsg(cid) {
  return { t: 'lobby', ver: VER, seats: HOST.seats.map(s => ({ name: s.name, animal: s.animal, kind: s.kind, tm: s.tm || 0 })), you: HOST.seats.findIndex(s => s.cid === cid), need: HOST.seats.length === 3 ? 4 : HOST.need };
}
const sendLobby = () => {
  for (const [cid, conn] of HOST.conns) try { conn.send(lobbyMsg(cid)); } catch (e) {}
  if (HOST.watch) for (const conn of HOST.watch.values()) try { conn.send(Object.assign(lobbyMsg(''), { watch: true })); } catch (e) {}
};
function openRoom() {
  HOST.status = '방을 여는 중…'; renderLobby();
  loadPeer().then(() => {
    // 방 숫자는 이 기기에서 늘 같게(기억해 둬요) → TV는 한 번만 넣으면 돼요. 누가 쓰고 있으면 새 숫자
    let first = localStorage.getItem('five-room');
    const tryOpen = () => {
      const code = first || String(1000 + rnd(9000)), peer = new window.Peer(PREFIX + code, { debug: 0 }); first = null;
      peer.on('open', () => { HOST.peer = peer; HOST.code = code; HOST.status = ''; localStorage.setItem('five-room', code); renderLobby(); });
      peer.on('error', e => { if (e.type === 'unavailable-id') { peer.destroy(); tryOpen(); } else if (!HOST.code) { HOST.status = '접속 방을 못 열었어요 (인터넷 확인). 이 기기 친구·컴퓨터 친구와는 할 수 있어요'; renderLobby(); } });
      peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
      peer.on('connection', conn => {
        conn.on('data', d => onHostData(conn, d));
        conn.on('close', () => {
          if (HOST.watch) for (const [cid, c] of HOST.watch) if (c === conn) { HOST.watch.delete(cid); renderLobby(); }
          for (const [cid, c] of HOST.conns) if (c === conn) {
            HOST.conns.delete(cid);
            if (!G || G.over) { HOST.seats = HOST.seats.filter(s => s.cid !== cid); sendLobby(); renderLobby(); }
            else afterChange();
          }
        });
      });
    };
    tryOpen();
  }).catch(() => { HOST.status = '접속 기능을 못 불러왔어요 (인터넷 확인). 이 기기 친구·컴퓨터 친구와는 할 수 있어요'; renderLobby(); });
}
function onHostData(conn, d) {
  if (!d || !d.cid) return;
  if (d.t === 'ping') { try { conn.send({ t: 'pong' }); } catch (e) {} const s = G && G.seats.find(x => x.cid === d.cid); if (s) s.seen = Date.now(); return; }
  if (d.t === 'hi' && d.watch) { // 구경하기: 인원에 안 들어가고, 게임 중에도 들어와요
    (HOST.watch || (HOST.watch = new Map())).set(d.cid, conn);
    if (G && !G.over) conn.send({ t: 'view', v: viewFor(-1) }); else conn.send(Object.assign(lobbyMsg(''), { watch: true }));
    SFX.join(); renderLobby(); return;
  }
  if (d.t === 'hi') {
    HOST.conns.set(d.cid, conn);
    const k = G && !G.over ? G.seats.findIndex(s => s.cid === d.cid) : -1;
    if (k >= 0) { afterChange(); return; } // 다시 들어온 친구: 자기 자리로
    if (G && !G.over) { conn.send({ t: 'busy' }); return; }
    conn.send(lobbyMsg(d.cid));
  } else if (d.t === 'seat') {
    if (G && !G.over) return;
    const name = cleanName(d.name || '') || animalName(d.animal), old = HOST.seats.findIndex(s => s.cid === d.cid);
    if (old >= 0) HOST.seats.splice(old, 1);
    if (HOST.seats.length >= 4) { conn.send(Object.assign(lobbyMsg(d.cid), { full: true })); return; }
    if (HOST.seats.some(s => s.animal === d.animal) || !ANIMALS.some(a => a[0] === d.animal)) { conn.send(lobbyMsg(d.cid)); return; }
    HOST.seats.push({ kind: 'remote', cid: d.cid, name, animal: d.animal, tm: old >= 0 && d.tm != null ? d.tm : freeTeam() });
    SFX.join(); say(`${name} 들어왔어요`);
    sendLobby(); renderLobby();
  } else if (d.t === 'team') {
    if (G && !G.over) return;
    const s = HOST.seats.find(x => x.cid === d.cid); if (!s) return;
    s.tm = d.tm ? 1 : 0; SFX.click(); sendLobby(); renderLobby();
  } else if (d.t === 'react' || d.t === 'think') {
    const k = G ? G.seats.findIndex(s => s.cid === d.cid) : -1; if (k < 0) return;
    if (d.t === 'react') { hostBroadcast({ t: 'react', k, e: d.e }); showReact(k, d.e); }
    else { d.on ? THINK.add(k) : THINK.delete(k); hostBroadcast({ t: 'think', k, on: !!d.on }); showThink(); }
  } else if (d.t === 'play') {
    const k = G ? G.seats.findIndex(s => s.cid === d.cid) : -1;
    if (k >= 0 && play(k, d.hi, d.cell)) afterChange();
  }
}

/* ---------- 팀: 4명일 때 빨강 팀(0)·파랑 팀(1), 각자 골라요 ---------- */
const TEAMN = ['빨강 팀', '파랑 팀'];
const freeTeam = () => (HOST.seats.filter(s => (s.tm || 0) === 0).length <= HOST.seats.filter(s => s.tm === 1).length ? 0 : 1);
const teamsOk = seats => seats.length !== 4 || seats.filter(s => (s.tm || 0) === 0).length === 2;
// 팀 판: 두 칸에 팀원이 보이고, 누르면 팀을 옮겨요
function teamBoard(seats, me, canMove) {
  return `<div class="teams ${seats.length === 4 ? '' : 'idle'}">${[0, 1].map(t => `<div class="tcol" style="--tc:${TCOL[t]}"><div class="tt">${TEAMN[t]}</div>
    ${seats.map((s, k) => ({ s, k })).filter(x => (x.s.tm || 0) === t).map(({ s, k }) => `<button class="tm ${k === me ? 'me' : ''}" data-k="${k}" ${canMove(k) ? '' : 'disabled'}><img src="${IMG(s.animal)}" alt="">${s.name}${canMove(k) ? `<span class="sw">${t ? '◀' : '▶'}</span>` : ''}</button>`).join('')}
    </div>`).join('')}</div>
    <div class="tnote">${seats.length === 4 ? (teamsOk(seats) ? '2대2 팀전! 같은 팀은 칩 색이 같아요 · 빙고 1개면 이겨요' : '<b>팀을 2명씩</b> 맞춰야 시작할 수 있어요') : `${seats.length === 3 ? '1:1:1' : '1:1'} 개인전 · 빙고 <b>2개</b>를 먼저 만들면 이겨요 (4명이 되면 2대2 팀전)`}</div>`;
}

/* ---------- 방장 대기실 ---------- */
function hostLobby() {
  if (!HOST) { HOST = { conns: new Map(), seats: [], need: localStorage.getItem('five-easy') === '1' ? 4 : 5, pics: localStorage.getItem('five-pics') || 'mix', ai: localStorage.getItem('five-ai') || 'normal', status: '' }; if (!AUTO) openRoom(); }
  G = null; window.__busy = false;
  if (HOST.code) sendLobby();
  renderLobby();
}
function renderLobby() {
  if (G && !G.over) return;
  if (HOST.picking) { $('#room').innerHTML = HOST.code ? `방 <b>${HOST.code}</b>` : ''; return; } // 동물·비밀 그림 고르는 중엔 화면을 바꾸지 않아요
  const sc = $('#screen'); sc.className = ''; sc.hidden = false;
  const url = HOST.code ? `${location.origin}${location.pathname}?room=${HOST.code}` : '';
  const free = ANIMALS.filter(a => !HOST.seats.some(s => s.animal === a[0]));
  const solo = HOST.seats.length === 1 && HOST.seats[0].kind !== 'ai' ? HOST.seats[0] : null;
  sc.innerHTML = `<div class="panel"><button class="ib x" id="lHome"><img src="${IMG('house')}" alt=""></button>
    <h2>함께 할 친구 모으기</h2>
    ${HOST.code ? `<div>폰에서 <b>다섯 줄 잇기 → 방 들어가기</b>를 누르고 이 숫자를 넣어요</div><div class="code">${HOST.code}</div><div class="link">${url} <span class="wl">📺 TV로 구경: <b>${location.origin}${location.pathname.replace(/five\/.*$/, '')}tv</b> (방 숫자는 이 태블릿에서 늘 같아요)</span></div>` : `<div class="sub">${HOST.status || ''}</div>`}
    ${HOST.watch && HOST.watch.size ? `<div class="wcnt">👀 구경 ${HOST.watch.size}대</div>` : ''}
    <div class="seats">${HOST.seats.map((s, k) => `<div class="seat" style="--tc:${TCOL[HOST.seats.length === 4 ? s.tm || 0 : k]}"><button class="del" data-k="${k}">✕</button><img src="${IMG(s.animal)}" alt="">${s.name}<div class="kind">${s.kind === 'ai' ? '컴퓨터' : s.kind === 'local' ? (s.secret ? '이 기기 · 비밀 그림' : '이 기기 · 방장') : '폰으로 접속'}</div></div>`).join('')}
      ${HOST.seats.length < 4 ? `<div class="seat empty">빈자리</div>` : ''}</div>
    ${HOST.seats.length >= 2 ? teamBoard(HOST.seats, -1, () => true) : ''}
    ${HOST.seats.length === 3 ? `<div class="sub">1:1:1은 <b>네 개 잇기</b>로 해요 (다섯 개면 서로 막느라 판이 꽉 차요)</div>` : ''}
    <div class="row"><button class="btn" id="addLocal" ${HOST.seats.length >= 4 ? 'disabled' : ''}>+ 이 기기에서 할 친구</button><button class="btn" id="addAI" ${HOST.seats.length >= 4 ? 'disabled' : ''}>+ 컴퓨터 친구</button></div>
    <div class="row picks"><span>그림 판</span>${Object.entries(PICSETS).map(([k, t]) => `<button class="pk ${HOST.pics === k ? 'on' : ''}" data-pics="${k}"><img src="${IMG(t.icon)}" alt="">${t.name}</button>`).join('')}</div>
    ${HOST.seats.some(s => s.kind === 'ai') ? `<div class="row picks"><span>컴퓨터 친구</span>${[['baby', '아기', 'baby_bottle'], ['normal', '보통', 'robot'], ['smart', '똑똑이', 'crown']].map(([k, n, im]) => `<button class="pk ${HOST.ai === k ? 'on' : ''}" data-ai="${k}"><img src="${IMG(im)}" alt="">${n}</button>`).join('')}</div>` : ''}
    <div class="row"><button class="opt ${HOST.need === 4 ? 'on' : ''}" id="easy"><span class="sw"></span>쉬움: <b>네 개</b>만 이어도 이겨요</button></div>
    ${loadGame() ? `<div class="row"><button class="btn" id="resume" style="background:#ff9a1a">↩ 하던 판 이어 하기</button></div>` : ''}
    <div class="row"><button class="btn go" id="start" ${(!solo && HOST.seats.length < 2) || !teamsOk(HOST.seats) ? 'disabled' : ''}>${HOST.seats.length === 4 ? '2대2 팀전 시작!' : HOST.seats.length === 3 ? '1:1:1 시작!' : HOST.seats.length === 2 ? '1:1 시작!' : '시작!'}</button><button class="btn no" id="rl">규칙 보기</button><button class="btn" id="hofb"><img src="${IMG('trophy')}" alt="">명예의 전당</button></div></div>`;
  sc.querySelectorAll('.del').forEach(b => b.onclick = () => {
    const s = HOST.seats[+b.dataset.k]; HOST.seats.splice(+b.dataset.k, 1);
    if (s.kind === 'remote') { const c = HOST.conns.get(s.cid); if (c) try { c.send(lobbyMsg(s.cid)); } catch (e) {} }
    SFX.click(); sendLobby(); renderLobby();
  });
  sc.querySelectorAll('.tm').forEach(b => b.onclick = () => { const s = HOST.seats[+b.dataset.k]; s.tm = s.tm ? 0 : 1; SFX.click(); say(`${s.name} ${TEAMN[s.tm]}`); sendLobby(); renderLobby(); });
  const back = () => { HOST.picking = false; renderLobby(); };
  // 이 기기 첫 친구(방장)는 비밀 그림 없이 카드가 바로 보여요. 두 번째부터는 태블릿을 같이 쓰니 비밀 그림으로 가려요
  const addSeat = (a, name, secret) => { HOST.picking = false; if (HOST.seats.length < 4 && !HOST.seats.some(s => s.animal === a)) HOST.seats.push({ kind: 'local', name, animal: a, secret, host: !secret, tm: freeTeam() }); sendLobby(); renderLobby(); };
  $('#addLocal').onclick = () => { HOST.picking = true; pickAnimal(HOST.seats.map(s => s.animal), (a, name) => {
    if (!HOST.seats.some(s => s.kind === 'local')) return addSeat(a, name, null);
    secretPick(name, a, secret => addSeat(a, name, secret), back);
  }, back); };
  $('#addAI').onclick = () => { if (!free.length) return; const a = free[rnd(free.length)][0]; HOST.seats.push({ kind: 'ai', name: animalName(a), animal: a, tm: freeTeam() }); SFX.join(); sendLobby(); renderLobby(); };
  sc.querySelectorAll('[data-pics]').forEach(b => b.onclick = () => { HOST.pics = b.dataset.pics; localStorage.setItem('five-pics', HOST.pics); usePics(HOST.pics); SFX.click(); say(PICSETS[HOST.pics].name); renderLobby(); });
  sc.querySelectorAll('[data-ai]').forEach(b => b.onclick = () => { HOST.ai = b.dataset.ai; localStorage.setItem('five-ai', HOST.ai); SFX.click(); renderLobby(); });
  $('#easy').onclick = () => { HOST.need = HOST.need === 4 ? 5 : 4; localStorage.setItem('five-easy', HOST.need === 4 ? '1' : '0'); SFX.click(); sendLobby(); renderLobby(); };
  $('#start').onclick = async () => {
    if (solo) {
      if (!(await confirmSolo()) || HOST.seats.length !== 1 || HOST.seats[0] !== solo) return;
      const animal = free[rnd(free.length)][0];
      HOST.seats.push({ kind: 'ai', name: '컴퓨터', animal, tm: freeTeam() });
    }
    ac(); SFX.join(); goFull(); localStorage.removeItem(FSAVE); hostStart();
  };
  if ($('#resume')) $('#resume').onclick = () => { const d = loadGame(); if (!d) return renderLobby(); ac(); SFX.join(); goFull(); resumeGame(d); };
  if ($('#hofb')) $('#hofb').onclick = () => { SFX.click(); showHof(renderLobby); };
  $('#rl').onclick = () => showRules(renderLobby);
  $('#lHome').onclick = () => { location.href = location.pathname; };
  $('#room').innerHTML = HOST.code ? `방 <b>${HOST.code}</b>` : '';
}

/* ---------- 동물 고르고 이름 쓰기 ---------- */
const NAMES = (() => { try { return JSON.parse(localStorage.getItem('wt-names') || '{}'); } catch (e) { return {}; } })();
const saveNames = () => { try { localStorage.setItem('wt-names', JSON.stringify(NAMES)); } catch (e) {} };
const cleanName = t => String(t).replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 6);
function pickAnimal(taken, onDone, onBack) {
  const sc = $('#screen'); sc.className = ''; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h2>누가 할까요?</h2><div class="animals">${ANIMALS.map(([k, n]) => `<button class="an" data-k="${k}" ${taken.includes(k) ? 'disabled' : ''}><img src="${IMG(k)}" alt=""><span class="lab">${NAMES[k] || n}</span></button>`).join('')}</div>
    <div class="row"><button class="btn no" id="back">돌아가기</button></div></div>`;
  $('#back').onclick = () => { SFX.click(); onBack(); };
  sc.querySelectorAll('.an').forEach(b => b.onclick = () => {
    const k = b.dataset.k; ac(); SFX.click(); say(NAMES[k] || animalName(k));
    const box = el('div', 'namebox');
    box.innerHTML = `<div class="nb"><img src="${IMG(k)}" alt=""><h2>이름을 써요</h2><input id="nmIn" maxlength="6" autocomplete="off" placeholder="${animalName(k)}" value="${NAMES[k] || ''}">
      <div class="hint">비워 두면 '${animalName(k)}'(으)로 해요 · 6글자까지</div><div class="row"><button class="btn go" id="nmOk">좋아요</button><button class="btn no" id="nmNo">다시 고르기</button></div></div>`;
    sc.append(box);
    const inp = box.querySelector('#nmIn');
    const ok = () => { NAMES[k] = cleanName(inp.value); saveNames(); box.remove(); SFX.join(); onDone(k, NAMES[k] || animalName(k)); };
    box.querySelector('#nmOk').onclick = ok; inp.onkeydown = e => { if (e.key === 'Enter') ok(); };
    box.querySelector('#nmNo').onclick = () => box.remove();
    setTimeout(() => inp.focus(), 50);
  });
}

/* ---------- 비밀 그림: 이 기기 친구마다 하나씩, 나만 알아요 ---------- */
const SECRETS = ['soft_ice_cream', 'lollipop', 'cupcake', 't_rex', 'robot', 'alien', 'flamingo', 'sloth'];
function secretPick(name, animal, onDone, onBack) {
  const sc = $('#screen'); sc.className = 'dim'; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h2>${name}의 <b style="color:#e8336d;font-weight:normal">비밀 그림</b>을 골라요</h2>
    <p class="sub">다른 친구는 고개 돌리기! 카드를 볼 때 이 그림을 눌러야 열려요. 꼭 기억해요</p>
    <div class="animals">${SECRETS.map(k => `<button class="an" data-k="${k}"><img src="${IMG(k)}" alt=""></button>`).join('')}</div>
    <div class="row"><button class="btn no" id="back">돌아가기</button></div></div>`;
  say(`${name}, 비밀 그림을 골라요. 다른 친구는 고개 돌려요`);
  $('#back').onclick = () => { SFX.click(); onBack(); };
  sc.querySelectorAll('.an').forEach(b => b.onclick = () => { SFX.join(); onDone(b.dataset.k); });
}
function secretCheck(k, onOk) {
  const s = G.seats[k], sc = $('#screen'); sc.className = 'dim'; sc.hidden = false;
  const opts = shuffle([s.secret, ...shuffle(SECRETS.filter(x => x !== s.secret)).slice(0, 3)]);
  sc.innerHTML = `<div class="panel"><img src="${IMG(s.animal)}" alt="" style="width:14vmin"><h2>${s.name}의 비밀 그림은?</h2>
    <p class="sub">다른 친구는 고개 돌리기!</p>
    <div class="animals">${opts.map(o => `<button class="an" data-k="${o}"><img src="${IMG(o)}" alt=""></button>`).join('')}</div>
    <div class="sub" id="sm"></div><div class="row"><button class="btn no" id="back">취소</button></div></div>`;
  say(`${s.name}의 비밀 그림을 눌러요`);
  $('#back').onclick = () => { SFX.click(); sc.hidden = true; };
  sc.querySelectorAll('.an').forEach(b => b.onclick = () => {
    if (b.dataset.k === s.secret) { SFX.join(); sc.hidden = true; onOk(); }
    else { SFX.rm(); b.disabled = true; $('#sm').textContent = '아니에요! 다시 골라 봐요'; }
  });
}

/* =========================================================
   참가자 (폰): 방 코드 → 동물 고르기 → 기다리기 → 내 카드
   ========================================================= */
let CLIENT = null; // { peer, conn, code, seated }
function joinScreen(pre = '', watchPre = false) {
  const sc = $('#screen'); sc.className = ''; sc.hidden = false;
  let code = pre;
  sc.innerHTML = `<div class="panel"><button class="ib x" id="jHome"><img src="${IMG('house')}" alt=""></button><h2>방 숫자 4개를 넣어요</h2><div class="codein" id="cin"></div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '←', 0, '들어가기'].map(k => `<button data-k="${k}" ${k === '들어가기' ? 'style="font-size:4vmin;background:#2fc56a;color:#fff"' : ''}>${k}</button>`).join('')}</div>
    <div class="row"><button class="btn" id="wbtn">👀 구경하기 <small>(TV·남는 기기)</small></button></div>
    <div class="sub" id="jmsg"></div></div>`;
  const show = () => { $('#cin').textContent = code; $('#wbtn').disabled = code.length !== 4; if (code.length === 4) { const go = sc.querySelector('.pad [data-k="들어가기"]'); if (go && document.activeElement !== go) go.focus(); } };
  $('#wbtn').onclick = () => { ac(); SFX.click(); if (code.length === 4) connect(code, true); };
  sc.querySelectorAll('.pad button').forEach(b => b.onclick = () => {
    const k = b.dataset.k; ac(); SFX.click();
    if (k === '←') code = code.slice(0, -1); else if (k === '들어가기') { if (code.length === 4) connect(code, watchPre); } else if (code.length < 4) code += k;
    show();
  });
  $('#jHome').onclick = () => { location.href = location.pathname; };
  // TV 리모컨: 방향키로 숫자 사이를 움직이고 확인(Enter)으로 눌러요. 숫자 키도 돼요
  const pads = [...sc.querySelectorAll('.pad button')];
  sc.onkeydown = e => {
    const i = pads.indexOf(document.activeElement), mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
    if (/^[0-9]$/.test(e.key)) { if (code.length < 4) code += e.key; show(); e.preventDefault(); }
    else if (e.key === 'Backspace') { code = code.slice(0, -1); show(); e.preventDefault(); }
    else if (mv && i >= 0) { const j = i + mv; if (j >= 0 && j < pads.length) pads[j].focus(); e.preventDefault(); }
    else if (e.key === 'Enter' && code.length === 4 && (i < 0 || pads[i].dataset.k === '들어가기')) { e.preventDefault(); connect(code, watchPre); }
  };
  setTimeout(() => pads[0].focus(), 50);
  show();
  if (pre.length === 4) connect(pre, watchPre);
}
// TV 주소(tv/): 구경 전용. 한 번 넣은 방 숫자를 기억해서 다음부터는 바로 들어가요
const TV = Q.has('tv');
function tvWait(code, why) {
  const sc = $('#screen'); sc.className = ''; sc.hidden = false;
  sc.innerHTML = `<div class="panel wait"><img src="${IMG('glowing_star')}" alt=""><h2>📺 방 <b style="color:#e8336d;font-weight:normal">${code}</b> 기다리는 중</h2>
    <p class="sub">${why}<br>태블릿에서 <b>판 만들기</b>를 누르면 저절로 연결돼요</p><div class="row"><button class="btn no" id="tvc">방 숫자 바꾸기</button></div></div>`;
  $('#tvc').onclick = () => { localStorage.removeItem('five-tvroom'); clearTimeout(tvWait.t); if (CLIENT && CLIENT.peer) try { CLIENT.peer.destroy(); } catch (e) {} CLIENT = null; joinScreen('', true); };
  setTimeout(() => $('#tvc').focus(), 50);
  clearTimeout(tvWait.t); tvWait.t = setTimeout(() => connect(code, true), 5000);
}
// 연결 3단계: ① 접속 도구 → ② 인터넷 중계 서버 → ③ 방장 태블릿과 직접 연결. 단계마다 시간을 재서 어디서 막혔는지 알려줘요
function jmsg(html) { const m = $('#jmsg'); if (m) m.innerHTML = html; }
const HELP = `<div class="help"><b>이렇게 해 보세요</b>
  <div>① 이 폰도 <b>태블릿과 같은 집 와이파이</b>에 연결해요 (모바일 데이터 LTE/5G는 끄기)</div>
  <div>② 와이파이가 '게스트'나 '손님용'이면 일반 와이파이로 바꿔요</div>
  <div>③ 데이터 절약 모드·VPN·광고 차단 앱을 잠깐 꺼요</div>
  <div>④ 그래도 안 되면 이 친구는 태블릿에서 <b>'이 기기에서 할 친구'</b>로 함께해요</div></div>`;
function connect(code, watch = false) {
  if (watch) { WATCH = true; SET.sound = false; soundIcon(); layout(); } // 관전 기기는 소리를 꺼 두고 시작 (버튼으로 켤 수 있어요)
  const quiet = CLIENT && CLIENT.lost; // 끊긴 뒤 자동 재시도 중이면 화면을 바꾸지 않아요
  const fail = (step, why) => {
    clearTimeout(connect.t); if (quiet) { if (CLIENT) { CLIENT.lost = false; } return lost(); }
    if (TV && watch) return tvWait(code, why);
    jmsg(`<span class="err">${step} ${why}</span>${HELP}<div class="row"><button class="btn go" id="jre">다시 시도</button></div>`);
    const b = $('#jre'); if (b) b.onclick = () => { ac(); SFX.click(); connect(code, watch); };
  };
  if (!quiet) jmsg('① 접속 준비 중…');
  loadPeer().then(() => {
    if (CLIENT && CLIENT.peer) try { CLIENT.peer.destroy(); } catch (e) {}
    const peer = new window.Peer({ debug: 0 });
    const retrying = !!(CLIENT && CLIENT.lost);
    CLIENT = { peer, conn: null, code, watch, retrying, told: CLIENT && CLIENT.told };
    clearTimeout(connect.t); connect.t = setTimeout(() => { if (CLIENT && CLIENT.peer === peer && !CLIENT.conn) fail('②', '인터넷 중계 서버에 연결이 안 돼요.'); }, 12000);
    const mine = () => CLIENT && CLIENT.peer === peer; // 예전 연결이 늦게 보내는 신호는 무시해요 (끊김이 돌고 도는 문제)
    peer.on('open', () => {
      if (!mine()) return;
      if (!quiet) jmsg(`② 방 <b>${code}</b> 태블릿 찾는 중…`);
      const conn = peer.connect(PREFIX + code, { reliable: true });
      clearTimeout(connect.t); connect.t = setTimeout(() => { if (CLIENT && CLIENT.peer === peer && !CLIENT.conn) { try { peer.destroy(); } catch (e) {} fail('③', '태블릿은 찾았는데 바로 연결이 안 돼요.'); } }, 15000);
      conn.on('open', () => { if (!mine()) return; clearTimeout(connect.t); CLIENT.conn = conn; CLIENT.seen = Date.now(); conn.send({ t: 'hi', cid: watch ? CID + '-w' : CID, watch }); $('#room').innerHTML = `${watch ? '👀 ' : ''}방 <b>${code}</b>`; if (watch) localStorage.setItem('five-tvroom', code); if (!quiet) jmsg('③ 연결됐어요!'); });
      conn.on('data', d => { if (mine()) { CLIENT.seen = Date.now(); onClientData(d); } });
      conn.on('close', () => { if (mine() && CLIENT.conn === conn) lost(); });
      conn.on('error', () => { if (mine() && !CLIENT.conn) fail('③', '태블릿과 연결하다 실패했어요.'); });
    });
    peer.on('error', e => {
      if (!mine()) return;
      clearTimeout(connect.t);
      if (e.type === 'peer-unavailable' && TV) return tvWait(code, '아직 방이 열리지 않았어요');
      if (e.type === 'peer-unavailable' && CLIENT && CLIENT.retrying) { CLIENT.lost = false; return lost(); }
      if (e.type === 'peer-unavailable') { if ($('#jmsg')) jmsg('<span class="err">방 <b>' + code + '</b>을 못 찾았어요.</span> 숫자를 다시 보거나, 태블릿에서 <b>판 만들기</b>가 켜져 있는지 봐 주세요'); else lost(); return; }
      if (!CLIENT || !CLIENT.conn) return fail(e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error' ? '②' : '③', '연결이 안 돼요.');
      lost();
    });
  }).catch(() => fail('①', '접속 도구를 못 불러왔어요 (인터넷 연결 확인).'));
}
// 연결 확인 신호: 4초마다 주고받아요 (공유기가 조용한 연결을 정리하지 못하게, 끊기면 바로 알아차리게)
setInterval(() => {
  if (!CLIENT || !CLIENT.conn || CLIENT.lost) return;
  try { CLIENT.conn.send({ t: 'ping', cid: CLIENT.watch ? CID + '-w' : CID }); } catch (e) {}
  // 방장이 신호에 한 번이라도 답한 경우에만 끊김을 판단해요 (방장 기기가 예전 버전이면 답이 없어서 멀쩡한 연결을 끊던 문제)
  if (CLIENT.pong && Date.now() - (CLIENT.seen || 0) > 20000) { try { CLIENT.peer.destroy(); } catch (e) {} lost(); }
}, 4000);
// 폰을 다시 켜거나 브라우저로 돌아오면: 끊겨 있으면 바로 다시 연결, 화면 켜 두기 다시 걸기
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !CLIENT) return;
  if (CLIENT.lost) { clearTimeout(lost.t); connect(CLIENT.code, CLIENT.watch); }
  else if (CLIENT.conn && CLIENT.pong && Date.now() - (CLIENT.seen || 0) > 12000) { try { CLIENT.peer.destroy(); } catch (e) {} lost(); }
  if (window.__busy) wake();
});
function lost() {
  if (!CLIENT || CLIENT.lost) return; CLIENT.lost = true; CLIENT.conn = null;
  if (TV) return tvWait(CLIENT.code, '연결이 끊겼어요');
  // 방장 태블릿이 다시 켜지면 저절로 붙도록 5초마다 다시 시도해요
  clearTimeout(lost.t); lost.t = setTimeout(function retry() { if (CLIENT && CLIENT.lost) { const c = CLIENT.code, w = CLIENT.watch; connect(c, w); } }, 5000);
  const sc = $('#screen'); sc.className = 'dim'; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h2>연결이 끊겼어요</h2><p class="sub">방장 태블릿이 켜져 있는지 봐 주세요<br>다시 켜지면 저절로 연결돼요</p><div class="row"><button class="btn go" id="re">다시 연결</button><button class="btn no" id="out">나가기</button></div></div>`;
  $('#re').onclick = () => { clearTimeout(lost.t); const c = CLIENT.code, w = CLIENT.watch; CLIENT = null; joinScreen(c, w); };
  $('#out').onclick = () => { location.href = location.pathname; };
}
function onClientData(d) {
  if (!d) return;
  if (d.t === 'busy') { const m = $('#jmsg'); if (m) m.textContent = '이미 게임 중인 방이에요'; return; }
  if (d.t === 'lobby' || d.t === 'view') verHint(d.ver);
  if (d.t === 'lobby') {
    CLIENT.lost = false; G = null; window.__busy = false;
    const sc = $('#screen'); sc.className = ''; sc.hidden = false;
    if (CLIENT.watch) {
      sc.innerHTML = `<div class="panel wait"><img src="${IMG('glowing_star')}" alt=""><h2>👀 구경하는 중이에요</h2><p class="sub">방장이 <b>시작</b>을 누르면 판이 크게 보여요. 누구의 카드도 보이지 않아요</p>
        ${d.seats.length ? teamBoard(d.seats, -1, () => false) : '<p class="sub">아직 들어온 친구가 없어요</p>'}${howTo(d.need)}</div>`;
      return;
    }
    if (d.you < 0 && (d.full || d.seats.length >= 4)) { // 자리가 꽉 찼어요 → 구경하기로
      sc.innerHTML = `<div class="panel"><h2>자리가 꽉 찼어요 (4명)</h2><p class="sub">이번 판은 <b>구경하기</b>로 볼 수 있어요. 한 명이 나가면 다시 들어올 수 있어요</p>
        <div class="seats">${d.seats.map(s => `<div class="seat"><img src="${IMG(s.animal)}" alt="">${s.name}</div>`).join('')}</div>
        <div class="row"><button class="btn go" id="fw">👀 구경하기</button><button class="btn no" id="fo">나가기</button></div></div>`;
      $('#fw').onclick = () => { const c = CLIENT.code; try { CLIENT.peer.destroy(); } catch (e) {} CLIENT = null; connect(c, true); };
      $('#fo').onclick = () => { location.href = location.pathname; };
      return;
    }
    if (d.you < 0) return pickAnimal(d.seats.map(s => s.animal), (a, name) => { CLIENT.conn.send({ t: 'seat', cid: CID, animal: a, name }); }, () => { location.href = location.pathname; });
    const me = d.seats[d.you];
    sc.innerHTML = `<div class="panel wait"><img src="${IMG(me.animal)}" alt=""><h2>${me.name}, 들어왔어요!</h2><p class="sub">방장이 <b>시작</b>을 누르면 내 카드가 나와요 ${d.need === 4 ? '(쉬움: 네 개 잇기)' : ''}</p>
      ${teamBoard(d.seats, d.you, k => k === d.you)}
      ${howTo(d.need)}
      <div class="row"><button class="btn" id="hear">🔊 규칙 듣기</button><button class="btn no" id="chg">동물 바꾸기</button></div></div>`;
    $('#hear').onclick = () => { ac(); say(howToSay(d.need)); };
    sc.querySelectorAll('.tm:not([disabled])').forEach(b => b.onclick = () => { ac(); const t = me.tm ? 0 : 1; SFX.click(); say(TEAMN[t]); CLIENT.conn.send({ t: 'team', cid: CID, tm: t }); });
    if (!CLIENT.told) { CLIENT.told = true; setTimeout(() => say(`${me.name}, 들어왔어요! ` + howToSay(d.need)), 400); }
    $('#chg').onclick = () => pickAnimal(d.seats.filter((s, k) => k !== d.you).map(s => s.animal), (a, name) => CLIENT.conn.send({ t: 'seat', cid: CID, animal: a, name }), () => onClientData(d));
    return;
  }
  if (d.t === 'pong') { CLIENT.pong = true; return; }
  if (d.t === 'react') return showReact(d.k, d.e);
  if (d.t === 'think') { d.on ? THINK.add(d.k) : THINK.delete(d.k); return showThink(); }
  if (d.t === 'view') {
    CLIENT.lost = false; window.__busy = true; clearTimeout(lost.t); wake(); // 게임 중엔 폰 화면도 안 꺼지게
    if (!d.v.over) { $('#screen').hidden = true; showOver.auto = false; if (document.body.classList.contains('replaying')) { REPLAY++; document.body.classList.remove('replaying'); document.querySelectorAll('.rptag').forEach(e => e.remove()); } }
    render(d.v);
  }
}

function verHint(v) {
  const old = !v || v < VER, e = $('#verh');
  if (!old) { if (e) e.remove(); return; }
  if (e) return;
  document.body.append(el('div', '', `<div id="verh">방장 기기가 예전 버전이에요. <b>방장 화면을 새로 고침</b>(앱이면 껐다 켜기) 해 주세요</div>`).firstChild);
}

/* ---------- 반응 스티커 · 고민 중 표시 (창 없이 자리 위에 잠깐) ---------- */
const EMO = ['😆', '👍', '😱', '🎉', '😭'];
const THINK = new Set();
function seatEl(k) { return V && k === V.me ? $('#handwrap') || $('#turn') : $(`#opps .op[data-seat="${k}"]`); }
function showReact(k, e) {
  const at = seatEl(k); if (!at || !EMO.includes(e)) return;
  const r = at.getBoundingClientRect(), b = el('div', 'react', e);
  b.style.left = r.left + r.width / 2 + 'px'; b.style.top = Math.max(60, r.top + r.height / 2) + 'px';
  document.body.append(b); setTimeout(() => b.remove(), 1800); tone(880, 0.08, 'triangle', 0.06);
}
function showThink() {
  document.querySelectorAll('#opps .op').forEach(o => o.classList.toggle('think', THINK.has(+o.dataset.seat)));
}
// 방장: 모두에게 알리기
function hostBroadcast(msg) {
  for (const conn of HOST.conns.values()) try { conn.send(msg); } catch (e) {}
  if (HOST.watch) for (const conn of HOST.watch.values()) try { conn.send(msg); } catch (e) {}
}
let lastReact = 0;
function sendReact(e) {
  if (!V || V.me < 0 || Date.now() - lastReact < 900) return; lastReact = Date.now();
  if (HOST) { hostBroadcast({ t: 'react', k: V.me, e }); showReact(V.me, e); }
  else if (CLIENT && CLIENT.conn) CLIENT.conn.send({ t: 'react', cid: CID, e });
}
function sendThink(on) {
  if (!V || V.me < 0) return;
  if (HOST) { on ? THINK.add(V.me) : THINK.delete(V.me); hostBroadcast({ t: 'think', k: V.me, on }); }
  else if (CLIENT && CLIENT.conn) CLIENT.conn.send({ t: 'think', cid: CID, on });
}

/* ---------- 짧은 규칙 (방에 들어오면 보여주고 읽어줘요) ---------- */
const HOWTO = need => [
  ['red_apple', '내 차례가 되면 <b>카드 한 장</b>을 골라요'],
  ['glowing_star', '판에서 <b>같은 그림</b> 칸을 눌러 칩을 놓아요 (같은 그림은 두 군데!)'],
  ['rainbow', '<b>무지개</b> 카드는 빈칸 아무 데나, <b>요술봉</b>은 친구 칩 하나를 없애요'],
  ['trophy', `내 칩 <b>${need}개</b>를 한 줄로 이으면 <b>빙고</b>! 2~3명은 빙고 <b>2개</b>, 4명 팀전은 <b>1개</b>를 먼저 만들면 이겨요. 귀퉁이 별 칸은 모두의 칩, 완성한 빙고 줄은 요술봉으로 못 지워요`],
];
const howTo = need => `<div class="howto"><b class="ht">이렇게 놀아요</b>${HOWTO(need).map(([im, t], k) => `<div class="hs"><span class="hn">${k + 1}</span><img src="${IMG(im)}" alt=""><span>${t}</span></div>`).join('')}</div>`;
const howToSay = need => HOWTO(need).map(([, t]) => t.replace(/<[^>]+>/g, '')).join('. ');

/* ---------- 끝 ---------- */
const HOFK = 'five-hof';
const loadHof = () => { try { return Object.assign({ wins: {}, games: 0, recent: [] }, JSON.parse(localStorage.getItem(HOFK) || '{}')); } catch (e) { return { wins: {}, games: 0, recent: [] }; } };
function saveHof() {
  if (AUTO || !G || G.hofSaved) return; G.hofSaved = true;
  const h = loadHof(), d = new Date(), ws = G.winner == null ? [] : G.seats.filter(s => s.team === G.winner);
  h.games++; for (const w of ws) h.wins[w.name] = { n: ((h.wins[w.name] || {}).n || 0) + 1, a: w.animal };
  h.recent.unshift({ day: `${d.getMonth() + 1}/${d.getDate()}`, who: G.seats.map(s => s.name).join(' · '), win: ws.length ? ws.map(s => s.name).join(' · ') : '비김', team: G.seats.length === 4, n: G.turns });
  h.recent = h.recent.slice(0, 8);
  try { localStorage.setItem(HOFK, JSON.stringify(h)); } catch (e) {}
}
function showHof(back) {
  const h = loadHof(), sc = $('#screen'); sc.className = 'dim'; sc.hidden = false;
  const wins = Object.entries(h.wins).sort((a, b) => b[1].n - a[1].n);
  sc.innerHTML = `<div class="panel"><h1><img src="${IMG('trophy')}" alt=""> 명예의 전당</h1><p class="sub">다섯 줄 잇기 ${h.games}판 했어요</p>
    ${wins.length ? `<div class="hof">${wins.map(([n, w], k) => `<div class="hr ${k ? '' : 'first'}"><span class="hp">${k + 1}등</span><img src="${IMG(w.a)}" alt=""><span class="hn">${n}</span><b>${w.n}번 우승</b></div>`).join('')}</div>` : '<p class="sub">아직 기록이 없어요. 한 판 끝내면 여기에 남아요!</p>'}
    ${h.recent.length ? `<div class="recent"><b>최근 게임</b>${h.recent.map(r => `<div>${r.day} · ${r.who}${r.team ? ' (팀전)' : ''} → <b>${r.win}</b></div>`).join('')}</div>` : ''}
    <div class="row"><button class="btn go" id="hb">돌아가기</button></div></div>`;
  $('#hb').onclick = () => { SFX.click(); back(); };
}
// 다시 보기: 처음부터 칩이 놓이는 과정을 빠르게 (끝나면 원래 판으로)
let REPLAY = 0;
function replay(v, done) {
  const hist = v.hist || []; if (!hist.length) return done && done();
  const my = ++REPLAY, cells = $('#board').children, chip = Array(100).fill(null);
  const draw = (hi) => { for (let i = 0; i < 100; i++) { const d = cells[i]; d.querySelectorAll('.chip,.mvb').forEach(e => e.remove()); d.classList.remove('mv', 'mvnow', 'mvrm', 'win', 'last', 'ok', 'look', 'dim');
    if (chip[i]) { const c = el('div', 'chip', `<img src="${IMG(chip[i].a)}" alt="">`); c.style.setProperty('--tc', TCOL[chip[i].t]); d.append(c); } d.classList.toggle('rpl', i === hi); } };
  $('#screen').hidden = true; document.body.classList.add('replaying');
  const tag = el('div', 'rptag', '▶ 다시 보기'); document.body.append(tag);
  let k = 0; draw(-1);
  const step = () => {
    if (my !== REPLAY) return;
    if (k >= hist.length) { tag.remove(); document.body.classList.remove('replaying'); for (const d of cells) d.classList.remove('rpl'); lastSeq = v.seq; render(v); return done && done(); }
    const h = hist[k++]; if (h.k === 'rm') chip[h.c] = null; else chip[h.c] = { t: h.t, a: h.a };
    draw(h.c); if (k % 2) tone(500 + (k % 12) * 40, 0.05, 'triangle', 0.05);
    setTimeout(step, Math.max(160, Math.min(450, 9000 / hist.length)));
  };
  setTimeout(step, 500);
}
function showOver(v) {
  if (AUTO) { if (HOST && G && G.over) { STATS.push({ n: G.seats.length, turns: G.turns, winner: G.winner, need: G.need }); setTimeout(autoNext, 0); } return; }
  if (HOST) saveHof();
  const sc = $('#screen'); sc.className = 'dim'; sc.hidden = false;
  const ws = v.winner == null ? [] : v.seats.filter(s => s.team === v.winner), mine = V.me >= 0 && V.seats[V.me].team === v.winner;
  const title = v.winner == null ? '비겼어요!' : `${ws.map(s => s.name).join(' · ')} ${ws.length > 1 ? '팀 ' : ''}승리!`;
  SFX.win(); say(title);
  sc.innerHTML = `<div class="panel over"><h1><img src="${IMG('trophy')}" alt=""> ${title}</h1>
    <div class="seats">${ws.map(s => `<div class="seat" style="--tc:${TCOL[s.team]}"><img src="${IMG(s.animal)}" alt="">${s.name}</div>`).join('')}</div>
    <p class="sub">${v.full ? `판이 꽉 찼어요! ${v.winner == null ? '가장 긴 줄이 같아요' : (v.byBingo ? `빙고를 더 많이 만들었어요` : v.tieChips ? `빙고·가장 긴 줄은 같고, 칩이 더 많아요` : `가장 긴 줄(${v.win.length}개)을 만들었어요`)}` : v.target > 1 ? `빙고 ${v.target}개를 먼저 완성했어요!` : `${v.need}개를 한 줄로 이었어요!`} ${mine ? '축하해요!' : ''}</p>
    <div class="row"><button class="btn" id="see">판 보기</button><button class="btn" id="rp">▶ 다시 보기</button>${HOST ? `<button class="btn go" id="again">같은 친구들과 한 판 더!</button><button class="btn no" id="lob">대기실로</button><button class="btn" id="hofo"><img src="${IMG('trophy')}" alt="">명예의 전당</button>` : ''}</div>
    ${HOST ? '' : '<p class="sub">방장이 한 판 더를 누르면 이어서 해요</p>'}</div>`;
  $('#see').onclick = () => { sc.hidden = true; };
  $('#rp').onclick = () => { SFX.click(); replay(v, () => showOver(v)); };
  if (HOST) {
    $('#again').onclick = () => { SFX.join(); hostStart(); };
    $('#lob').onclick = () => { SFX.click(); hostLobby(); };
    $('#hofo').onclick = () => { SFX.click(); showHof(() => showOver(v)); };
  }
  // TV(구경)에서는 승리 화면을 잠깐 보여주고 저절로 다시 보기
  if (WATCH && !showOver.auto) { showOver.auto = true; setTimeout(() => { if (V && V.over && V.seq === v.seq) replay(v, () => showOver(v)); }, 5000); }
}

/* ---------- 처음 화면, 규칙 ---------- */
function home() {
  const sc = $('#screen'); sc.className = ''; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><button class="ib x" id="hHome"><img src="${IMG('house')}" alt=""></button>
    <h1><img src="${IMG('glowing_star')}" alt=""> 다섯 줄 잇기</h1>
    <p class="sub">그림 카드를 내고 칩을 놓아요. 내 칩 다섯 개를 한 줄로 먼저 이으면 이겨요!</p>
    <div class="row"><button class="btn big go" id="mk"><img src="${IMG('house')}" alt="">판 만들기<small>이 기기에 판을 띄워요 (태블릿)</small></button>
      <button class="btn big" id="jn"><img src="${IMG('mobile_phone')}" alt="">방 들어가기<small>방 숫자를 넣어요 (폰)</small></button></div>
    <div class="row"><button class="btn no" id="rl">규칙 보기</button></div></div>`;
  $('#mk').onclick = () => { ac(); SFX.click(); hostLobby(); };
  $('#jn').onclick = () => { ac(); SFX.click(); joinScreen(); };
  $('#rl').onclick = () => showRules(home);
  $('#hHome').onclick = () => { location.href = HUB; };
}
function showRules(back) {
  const sc = $('#screen'), prev = sc.hidden ? null : sc.innerHTML;
  sc.className = 'dim'; sc.hidden = false;
  sc.innerHTML = `<div class="panel"><h2>이렇게 놀아요</h2><ol class="rules">
    <li>차례가 되면 내 카드 한 장을 내고, 판에서 <b>같은 그림</b> 칸에 내 칩을 놓아요. 같은 그림은 판에 <b>두 군데</b> 있어요.</li>
    <li>카드를 누르면 놓을 수 있는 칸이 반짝여요. 같은 그림 칸을 바로 눌러도 돼요.</li>
    <li><img src="${IMG('rainbow')}" alt=""> <b>무지개 카드</b>: 빈칸 아무 데나 놓아요.</li>
    <li><img src="${IMG('magic_wand')}" alt=""> <b>요술봉 카드</b>: 친구 칩 하나를 뿅 없애요.</li>
    <li><img src="${IMG('glowing_star')}" alt=""> 네 귀퉁이 <b>별 칸</b>은 모두의 칩이에요. 칩을 놓지 않아도 내 줄에 넣어 세요.</li>
    <li>같은 색 칩 <b>다섯 개</b>(쉬움은 네 개)를 가로, 세로, 대각선 한 줄로 이으면 <b>빙고</b>! 2~3명 개인전은 빙고 <b>2개</b>, 4명 팀전은 <b>1개</b>를 먼저 만들면 이겨요. 두 빙고는 칸 하나까지 겹쳐도 돼요.</li>
    <li>완성한 빙고 줄의 칩(금색 테두리)은 <b>요술봉으로 지울 수 없어요</b>.</li>
    <li>4명이면 2대2 팀이에요. 같은 팀은 칩 색이 같아요.</li>
    <li>두 칸이 다 차서 놓을 곳이 없는 카드는 차례가 올 때 새 카드로 바꿔 줘요.</li>
    <li>태블릿에서 하는 친구의 카드는 <b>뒤집혀</b> 있어요. 내 <b>비밀 그림</b>을 눌러야 열리고, 내가 두면 다시 덮여요. 내 차례가 아닐 땐 <b>꾹 누르는 동안만</b> 보여요.</li>
    <li>여러 기기로 하기: 태블릿에서 <b>판 만들기</b>, 폰에서 <b>방 들어가기</b>로 방 숫자를 넣어요. 폰에는 내 카드만 보여요.</li>
  </ol><div class="row"><button class="btn go" id="ok">알겠어요!</button></div></div>`;
  $('#ok').onclick = () => { SFX.click(); if (back) back(); else if (prev) sc.innerHTML = prev, sc.className = ''; else sc.hidden = true; };
}
function goFull() {
  if (AUTO || document.fullscreenElement || !(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
  try { document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
}

/* ---------- 시험용 자동 진행: ?auto&games=N (&easy) ---------- */
function autoNext() {
  const want = +(Q.get('games') || 1);
  if (STATS.length >= want) { window.__fv.done = true; return; }
  const n = 2 + (STATS.length % 3);
  HOST = HOST || { conns: new Map(), seats: [], need: 5 };
  HOST.need = Q.has('easy') ? 4 : 5;
  HOST.seats = ANIMALS.slice(0, n).map(a => ({ kind: 'ai', name: a[1], animal: a[0] }));
  hostStart();
}
window.__fv = { get G() { return G; }, STATS, LAYOUT, play, viewFor, afterChange, get HOST() { return HOST; } };

buildBoard();
layout();
if (AUTO) autoNext();
else if (TV) { const c = (Q.get('room') || localStorage.getItem('five-tvroom') || '').replace(/\D/g, '').slice(0, 4); joinScreen(c, true); }
else if (Q.get('room')) joinScreen(Q.get('room').replace(/\D/g, '').slice(0, 4), Q.has('watch'));
else home();
