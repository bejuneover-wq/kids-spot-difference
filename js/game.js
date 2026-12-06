'use strict';
/* 틀린 그림 찾기 — Phaser 3
   화면: boot(그림 불러오기) → title(나이 고르기) → map(그림 고르기) → play
   그림과 정답 위치는 data/rounds.json 에만 있다. AI 그림으로 바꿀 때는 그 파일만 고친다. */
(() => {
const C = { bg: 0xffcf3f, bg2: 0xffd95e, ink: 0x1d1b4b, card: 0xfffdf3, teal: 0x0f8f84, red: 0xff4a2a, purple: 0x7b3fd1, soft: 0xfff1b8, star: 0xffc400, grey: 0xd8cfae, white: 0xffffff };
const HEX = n => '#' + n.toString(16).padStart(6, '0');
const FONT = '"Jua", "Gowun Dodum", sans-serif';
const DPR = Math.min(window.devicePixelRatio || 1, 2);
// 놀이터(games/)에서 바로 들어올 때: ?go=easy(5살) / normal(7살) / hidden(숨은 그림)
const GO = (/[?&]go=(easy|normal|hidden)/.exec(location.search) || [])[1] || '';
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
let PACKS = [], ROUNDS = [], HSETS = [], PUZZLES = [];
const setHset = i => { save.hset = Math.max(0, Math.min(HSETS.length - 1, i | 0)); PUZZLES = HSETS[save.hset] ? HSETS[save.hset].puzzles : []; };
const setPack = i => { save.pack = Math.max(0, Math.min(PACKS.length - 1, i | 0)); ROUNDS = PACKS[save.pack].rounds; };

/* ---------- 저장 ---------- */
const SAVE_KEY = 'sdp-save-v1';
const save = (() => {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) {}
  const base = { mode: 'easy', sound: true, pack: 0, hset: 0, stars: { easy: {}, normal: {} } };
  return Object.assign(base, s || {});
})();
save.stars.hidden = save.stars.hidden || {};
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };

/* ---------- 소리 · 진동 · 목소리 ---------- */
let ac = null;
const tone = (f, d, t = 0, type = 'triangle', v = 0.22) => {
  if (!save.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, n);
    g.gain.setValueAtTime(0.0001, n);
    g.gain.exponentialRampToValueAtTime(v, n + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, n + d);
    o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d + 0.05);
  } catch (e) {}
};
const sfx = {
  tap: () => tone(520, 0.08, 0, 'sine', 0.14),
  found: () => { tone(660, 0.14); tone(880, 0.16, 0.1); tone(1175, 0.24, 0.2); },
  miss: () => tone(190, 0.18, 0, 'sine', 0.16),
  hint: () => { tone(990, 0.12, 0, 'sine', 0.12); tone(1320, 0.2, 0.12, 'sine', 0.12); },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.32, i * 0.12)),
};
const buzz = p => { try { if (save.sound && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };

let koVoice = null;
const pickVoice = () => { try { koVoice = speechSynthesis.getVoices().find(v => /^ko/i.test(v.lang)) || null; } catch (e) {} };
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
const say = text => {
  if (!save.sound || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR'; if (koVoice) u.voice = koVoice;
    u.rate = 0.95; u.pitch = 1.25;
    speechSynthesis.speak(u);
  } catch (e) {}
};
const hush = () => { try { speechSynthesis.cancel(); } catch (e) {} };
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };

/* ---------- 그리기 도우미 ---------- */
const U = s => Math.max(0.55, Math.min(s.scale.width, s.scale.height) / 720);
const starPts = (cx, cy, R, r) => { const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r : R; p.push({ x: cx + q * Math.cos(a), y: cy + q * Math.sin(a) }); } return p; };
const drawStar = (g, cx, cy, R, fill, lw) => {
  const p = starPts(cx, cy, R, R * 0.47);
  g.fillStyle(fill, 1).fillPoints(p, true);
  if (lw) g.lineStyle(lw, C.ink, 1).strokePoints(p, true, true);
};
const txt = (s, x, y, str, size, color = C.ink, ox = 0.5) =>
  s.add.text(x, y, str, { fontFamily: FONT, fontSize: Math.round(size) + 'px', color: HEX(color), align: 'center', padding: { top: Math.round(size * 0.12), bottom: Math.round(size * 0.08) } }).setOrigin(ox, 0.5);

const ICON = {
  home: col => (g, x, y, s) => { g.fillStyle(col, 1); g.fillTriangle(x - s * 0.55, y - s * 0.02, x, y - s * 0.52, x + s * 0.55, y - s * 0.02); g.fillRect(x - s * 0.38, y - s * 0.05, s * 0.76, s * 0.5); g.fillStyle(C.card, 1); g.fillRect(x - s * 0.1, y + s * 0.15, s * 0.2, s * 0.3); },
  bulb: col => (g, x, y, s) => { g.fillStyle(col, 1); g.fillCircle(x, y - s * 0.12, s * 0.32); g.fillRect(x - s * 0.15, y + s * 0.14, s * 0.3, s * 0.26); g.lineStyle(s * 0.08, col, 1); for (const a of [-2.4, -1.57, -0.74]) g.lineBetween(x + Math.cos(a) * s * 0.42, y - s * 0.12 + Math.sin(a) * s * 0.42, x + Math.cos(a) * s * 0.56, y - s * 0.12 + Math.sin(a) * s * 0.56); },
  speaker: (col, on) => (g, x, y, s) => { g.fillStyle(col, 1); g.fillRect(x - s * 0.48, y - s * 0.16, s * 0.22, s * 0.32); g.fillTriangle(x - s * 0.28, y - s * 0.16, x + s * 0.02, y - s * 0.42, x + s * 0.02, y + s * 0.42); g.fillTriangle(x - s * 0.28, y + s * 0.16, x + s * 0.02, y + s * 0.42, x - s * 0.28, y - s * 0.16); g.lineStyle(s * 0.08, col, 1); if (on) { g.beginPath(); g.arc(x + s * 0.06, y, s * 0.2, -0.9, 0.9); g.strokePath(); g.beginPath(); g.arc(x + s * 0.06, y, s * 0.38, -0.9, 0.9); g.strokePath(); } else { g.lineBetween(x + s * 0.14, y - s * 0.16, x + s * 0.46, y + s * 0.16); g.lineBetween(x + s * 0.46, y - s * 0.16, x + s * 0.14, y + s * 0.16); } },
  full: col => (g, x, y, s) => { g.lineStyle(s * 0.1, col, 1); const a = s * 0.4, b = s * 0.18; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.lineBetween(x + sx * a, y + sy * a, x + sx * (a - b), y + sy * a); g.lineBetween(x + sx * a, y + sy * a, x + sx * a, y + sy * (a - b)); } },
};

function button(s, x, y, w, h, label, o = {}) {
  const { fill = C.teal, color = C.white, size = h * 0.42, onClick = () => {}, icon = null, sub = null } = o;
  const u = U(s), c = s.add.container(x, y), g = s.add.graphics(), sh = Math.max(4, 6 * u), rr = Math.min(h * 0.3, 26 * u);
  g.fillStyle(C.ink, 1).fillRoundedRect(-w / 2 + sh, -h / 2 + sh, w, h, rr);
  g.fillStyle(fill, 1).fillRoundedRect(-w / 2, -h / 2, w, h, rr);
  g.lineStyle(Math.max(3, 4 * u), C.ink, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, rr);
  c.add(g);
  const both = icon && label;
  if (icon) { const ig = s.add.graphics(); icon(ig, both ? -w / 2 + h * 0.5 : 0, 0, Math.min(h, w) * 0.62); c.add(ig); }
  if (label) {
    const tx = both ? h * 0.32 : 0;
    if (sub) { c.add(txt(s, tx, -h * 0.14, label, size, color)); c.add(txt(s, tx, h * 0.24, sub, size * 0.55, color)); }
    else c.add(txt(s, tx, 0, label, size, color));
  }
  c.setSize(w, h);
  c.setInteractive({ hitArea: new Phaser.Geom.Rectangle(0, 0, w, h), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
  c.on('pointerdown', () => { c.setScale(0.94); sfx.tap(); });
  c.on('pointerout', () => c.setScale(1));
  c.on('pointerup', () => { c.setScale(1); onClick(); });
  return c;
}

function makeTextures(s) {
  const g = s.make.graphics({ add: false });
  drawStar(g, 32, 34, 28, C.star, 4); g.generateTexture('spark', 66, 66); g.clear();
  g.fillStyle(C.white, 1).fillRect(0, 0, 14, 22); g.generateTexture('conf', 14, 22); g.destroy();
}

function framed(s, key, x, y, w, h, u, masks) {
  const g = s.add.graphics(), rr = 22 * u, sh = 8 * u;
  g.fillStyle(C.ink, 1).fillRoundedRect(x + sh, y + sh, w, h, rr);
  g.fillStyle(C.white, 1).fillRoundedRect(x, y, w, h, rr);
  const img = s.add.image(x, y, key).setOrigin(0);
  img.setScale(w / img.width, h / img.height);
  const mg = s.make.graphics({ add: false }); mg.fillStyle(0xffffff).fillRoundedRect(x, y, w, h, rr);
  img.setMask(mg.createGeometryMask()); masks.push(mg);
  const b = s.add.graphics(); b.lineStyle(Math.max(4, 6 * u), C.ink, 1).strokeRoundedRect(x, y, w, h, rr);
  return img;
}

/* 화면 크기가 바뀌면 다시 그리는 장면의 바탕 */
class Base extends Phaser.Scene {
  create() {
    this.masks = [];
    this.build();
    const h = () => this.rebuild();
    this.scale.on('resize', h);
    this.events.once('shutdown', () => { this.scale.off('resize', h); this.masks.forEach(m => m.destroy()); });
  }
  rebuild() { this.tweens.killAll(); this.children.removeAll(true); this.masks.forEach(m => m.destroy()); this.masks = []; this.build(); }
  sunburst(alpha = 1) {
    const { width: W, height: H } = this.scale;
    this.add.rectangle(0, 0, W, H, C.bg).setOrigin(0);
    const g = this.add.graphics({ x: W / 2, y: H * 0.42 }), R = Math.hypot(W, H);
    g.fillStyle(C.bg2, alpha);
    for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; g.fillTriangle(0, 0, R * Math.cos(a), R * Math.sin(a), R * Math.cos(a + 0.17), R * Math.sin(a + 0.17)); }
    if (!REDUCED) this.tweens.add({ targets: g, angle: 360, duration: 90000, repeat: -1 });
  }
  soundBtn(x, y, size) {
    const b = button(this, x, y, size, size, '', { fill: C.card, icon: ICON.speaker(C.ink, save.sound), onClick: () => { save.sound = !save.sound; persist(); if (!save.sound) hush(); this.rebuild(); } });
    return b;
  }
}

/* ---------- boot ---------- */
class Boot extends Phaser.Scene {
  constructor() { super('boot'); }
  preload() {
    const { width: W, height: H } = this.scale, u = U(this);
    txt(this, W / 2, H / 2 - 50 * u, '그림을 가져오는 중…', 34 * u);
    const bw = Math.min(W * 0.6, 520 * u), bh = 28 * u, g = this.add.graphics();
    const bar = p => { g.clear(); g.fillStyle(C.card, 1).fillRoundedRect(W / 2 - bw / 2, H / 2, bw, bh, bh / 2); g.fillStyle(C.teal, 1).fillRoundedRect(W / 2 - bw / 2, H / 2, Math.max(bh, bw * p), bh, bh / 2); g.lineStyle(4 * u, C.ink, 1).strokeRoundedRect(W / 2 - bw / 2, H / 2, bw, bh, bh / 2); };
    bar(0);
    this.load.on('progress', bar);
    this.load.json('rounds', 'data/rounds.json');
    this.load.json('hidden', 'data/hidden.json');
    this.load.once('filecomplete-json-hidden', (k, t, data) => {
      const icons = new Set();
      for (const p of (data.sets || [{ puzzles: data.puzzles }]).flatMap(s => s.puzzles)) {
        if (p.comp) {
          this.load.svg('hbg_' + p.id, p.comp.bg, { width: p.w, height: p.h });
          for (const s of p.comp.a) this.load.image('f_' + s.k, 'img/fluent/' + s.k + '.png');
        } else this.load.svg('h_' + p.id, p.img, { width: p.w, height: p.h });
        for (const it of p.items) if (!icons.has(it.type)) { icons.add(it.type); if (/\.svg$/i.test(it.icon)) this.load.svg('hi_' + it.type, it.icon, { width: 160, height: 160 }); else this.load.image('hi_' + it.type, it.icon); }
      }
    });
    this.load.once('filecomplete-json-rounds', (k, t, data) => {
      const all = (data.packs || [{ rounds: data.rounds }]).flatMap(p => p.rounds);
      const sprites = new Set();
      for (const r of all) if (r.comp) {
        this.load.svg('bg_' + r.id, r.comp.bg, { width: r.w, height: r.h });
        if (r.comp.fg) this.load.svg('fg_' + r.id, r.comp.fg, { width: r.w, height: r.h });
        for (const s of [...r.comp.a, ...r.comp.b]) if (!sprites.has(s.k)) { sprites.add(s.k); this.load.image('f_' + s.k, 'img/fluent/' + s.k + '.png'); }
      }
      for (const r of all) if (!r.comp) for (const side of ['a', 'b']) {
        const key = r.id + '_' + side, url = r[side];
        if (/\.svg$/i.test(url)) this.load.svg(key, url, { width: r.w, height: r.h }); else this.load.image(key, url);
      }
    });
  }
  create() {
    const data = this.cache.json.get('rounds');
    PACKS = data.packs || [{ id: 'pack1', name: '그림', rounds: data.rounds }];
    // 3D 그림: 배경 + 그림 배치를 한 장으로 합성해 보통 그림처럼 쓴다
    const compose = (key, w, h, bg, list, fg) => {
      const rt = this.make.renderTexture({ x: 0, y: 0, width: w, height: h }, false);
      rt.draw(bg, 0, 0);
      const sh = this.make.graphics({ add: false }), im = this.make.image({ key: 'f_' + list[0].k, add: false });
      for (const s of list) {
        if (s.shadow) { sh.clear(); sh.fillStyle(0x1b1030, 0.18).fillEllipse(0, 0, s.s * 0.76, s.s * 0.16); rt.draw(sh, s.x, s.y + s.s * 0.45); }
        im.setTexture('f_' + s.k).setOrigin(0.5).setScale(s.s / im.width).setFlipX(!!s.flip).setAngle(s.rot || 0).setPosition(0, 0);
        rt.draw(im, s.x, s.y);
      }
      if (fg) rt.draw(fg, 0, 0);
      rt.saveTexture(key);
      sh.destroy(); im.destroy();
    };
    for (const r of PACKS.flatMap(p => p.rounds)) if (r.comp) for (const side of ['a', 'b']) compose(r.id + '_' + side, r.w, r.h, 'bg_' + r.id, r.comp[side], r.comp.fg ? 'fg_' + r.id : null);
    setPack(save.pack);
    const hd = this.cache.json.get('hidden') || {};
    HSETS = hd.sets || (hd.puzzles ? [{ id: 'h1', name: '숨은 그림', puzzles: hd.puzzles }] : []);
    setHset(save.hset);
    for (const p of HSETS.flatMap(s => s.puzzles)) if (p.comp) compose('h_' + p.id, p.w, p.h, 'hbg_' + p.id, p.comp.a, null);
    makeTextures(this);
    const el = document.getElementById('boot'); if (el) el.remove();
    if (GO === 'hidden') this.scene.start('map', { hidden: true });
    else if (GO) { save.mode = GO; persist(); this.scene.start('map'); }
    else this.scene.start('title');
  }
}

/* ---------- title ---------- */
class Title extends Base {
  constructor() { super('title'); }
  build() {
    const { width: W, height: H } = this.scale, u = U(this), land = W > H * 1.15, gap = 24 * u;
    this.sunburst();
    const r0 = ROUNDS[0], d0 = r0.diffs.find(d => d.easy) || r0.diffs[0];
    // 그림: 두 장의 액자, 오른쪽 그림에 빨간 동그라미
    const pw = land ? Math.min(W * 0.24, (H - 160 * u) * 0.6 / 0.75) : Math.min(W * 0.38, H * 0.2 / 0.75);
    const ph = pw * 0.75;
    const cx = land ? W * 0.3 : W / 2, cy = land ? H * 0.5 : H * 0.42;
    const pics = [[-pw * 0.55, -ph * 0.28, -5, 'a'], [pw * 0.55 - pw * 0.0, ph * 0.28, 4, 'b']];
    for (const [dx, dy, ang, side] of pics) {
      const c = this.add.container(cx + dx, cy + dy).setAngle(ang);
      const g = this.add.graphics();
      g.fillStyle(C.ink, 1).fillRoundedRect(-pw / 2 + 10 * u, -ph / 2 + 10 * u, pw, ph, 18 * u);
      g.fillStyle(C.card, 1).fillRoundedRect(-pw / 2 - 8 * u, -ph / 2 - 8 * u, pw + 16 * u, ph + 16 * u, 22 * u);
      g.lineStyle(5 * u, C.ink, 1).strokeRoundedRect(-pw / 2 - 8 * u, -ph / 2 - 8 * u, pw + 16 * u, ph + 16 * u, 22 * u);
      const img = this.add.image(0, 0, r0.id + '_' + side); img.setScale(pw / img.width, ph / img.height);
      c.add([g, img]);
      if (side === 'b') {
        const m = this.add.graphics(), k = pw / r0.w;
        m.lineStyle(7 * u, C.white, 0.9).strokeCircle(-pw / 2 + d0.x * k, -ph / 2 + d0.y * k, d0.r * k + 6 * u);
        m.lineStyle(5 * u, C.red, 1).strokeCircle(-pw / 2 + d0.x * k, -ph / 2 + d0.y * k, d0.r * k + 6 * u);
        c.add(m);
      }
    }
    // 글자와 버튼
    const tx = land ? W * 0.74 : W / 2;
    const ts = Math.min(land ? W * 0.075 : W * 0.12, 92 * u);
    const ty = land ? H * 0.2 : Math.max(H * 0.1, gap + 76 * u + ts * 0.6); // 세로 화면: 오른쪽 위 버튼과 겹치지 않게
    const hid = HSETS.length > 0, hcount = HSETS.reduce((t, s) => t + s.puzzles.length, 0);
    txt(this, tx, ty, hid ? '그림 찾기 놀이' : '틀린 그림 찾기', ts);
    txt(this, tx, ty + ts * 0.85, hid ? '틀린 그림 · 숨은 그림' : '두 그림에서 다른 곳을 콕!', ts * 0.36);
    const bw = Math.min(land ? W * 0.4 : W * 0.8, 460 * u), bh = Math.min(hid ? 92 * u : 118 * u, H * (hid ? 0.105 : 0.14)), g2 = gap * (hid ? 0.7 : 1);
    const by = land ? H * (hid ? 0.42 : 0.53) : H * (hid ? 0.625 : 0.7);
    const go = mode => { save.mode = mode; persist(); this.goFull(); say(mode === 'easy' ? '다섯 살 모드! 어디로 가 볼까?' : '일곱 살 모드! 어디로 가 볼까?'); this.scene.start('map'); };
    button(this, tx, by, bw, bh, hid ? '틀린 그림 · 5살' : '5살 · 쉬워요', { fill: C.teal, sub: '잘 보이는 다른 곳 3개', onClick: () => go('easy') });
    button(this, tx, by + bh + g2, bw, bh, hid ? '틀린 그림 · 7살' : '7살 · 도전!', { fill: C.red, sub: '작은 것까지 모두 찾기', onClick: () => go('normal') });
    if (hid) button(this, tx, by + (bh + g2) * 2, bw, bh, '숨은 그림 · 7살', { fill: C.purple, sub: `그림 ${hcount}장, 숨은 물건 찾기`, onClick: () => { this.goFull(); say('숨은 그림 찾기! 어디로 가 볼까?'); this.scene.start('map', { hidden: true }); } });
    if (hid) button(this, tx, by + (bh + g2) * 3, bw, bh, '지구 한 바퀴', { fill: 0x2f86f6, sub: '나라 사고 통행료 받는 보드게임', onClick: () => { hush(); location.href = 'board/'; } });
    const sb = 76 * u;
    this.soundBtn(W - gap - sb / 2, gap + sb / 2, sb);
    if (this.scale.fullscreen.available) button(this, W - gap * 2 - sb * 1.5, gap + sb / 2, sb, sb, '', { fill: C.card, icon: ICON.full(C.ink), onClick: () => this.scale.toggleFullscreen() });
  }
  goFull() {
    // 태블릿에서는 첫 터치 때 전체 화면 + 가로로
    if (this.scale.isFullscreen || !this.scale.fullscreen.available) return;
    if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
    try { this.scale.startFullscreen(); screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) {}
  }
}

/* ---------- map ---------- */
class MapS extends Base {
  constructor() { super('map'); }
  init(d) { this.hidden = !!(d && d.hidden); }
  build() {
    const { width: W, height: H } = this.scale, u = U(this), gap = 22 * u, land = W > H * 1.15;
    this.sunburst(0.6);
    const list = this.hidden ? PUZZLES : ROUNDS, key = this.hidden ? 'hidden' : save.mode;
    const tabs = this.hidden ? HSETS : PACKS, cur = this.hidden ? save.hset : save.pack, multi = tabs.length > 1, top = (multi ? 172 : 104) * u;
    button(this, gap + 40 * u, gap + 38 * u, 80 * u, 72 * u, '', { fill: C.card, icon: ICON.home(C.ink), onClick: () => { hush(); if (GO) location.href = 'games/'; else this.scene.start('title'); } });
    const total = list.reduce((t, r) => t + (save.stars[key][r.id] || 0), 0);
    txt(this, W / 2, gap + 38 * u, this.hidden ? '숨은 그림 찾기' : '어디로 가 볼까?', Math.min(48 * u, W * 0.07));
    this.soundBtn(W - gap - 38 * u, gap + 38 * u, 76 * u);
    const tag = (this.hidden ? `그림마다 물건 ${list[0].items.length}개` : save.mode === 'easy' ? '5살 모드' : '7살 모드') + `  ·  별 ${total} / ${list.length * 3}`;
    txt(this, W / 2, gap + 86 * u, tag, 22 * u);
    // 그림 묶음 고르기
    if (multi) {
      const tw = Math.min(this.hidden ? 300 * u : 230 * u, (W - gap * 2) / tabs.length - 14 * u), th = 56 * u;
      tabs.forEach((p, i) => {
        const x = W / 2 + (i - (tabs.length - 1) / 2) * (tw + 14 * u), on = i === cur;
        button(this, x, gap + 136 * u, tw, th, p.name, { fill: on ? C.ink : C.card, color: on ? C.bg : C.ink, size: Math.min(26 * u, tw * 0.1), onClick: () => { if (!on) { if (this.hidden) setHset(i); else setPack(i); persist(); say(p.name + '!'); this.rebuild(); } } });
      });
    }
    // 카드 격자
    const n = list.length;
    let best = null;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols), aw = W - gap * 2, ah = H - top - gap * 2;
      const cw = Math.min((aw - gap * (cols - 1)) / cols, ((ah - gap * (rows - 1)) / rows - 74 * u) / 0.75);
      if (!best || cw > best.cw) best = { cols, rows, cw };
    }
    const { cols, rows, cw } = best, ch = cw * 0.75 + 74 * u;
    const gx = (W - (cols * cw + (cols - 1) * gap)) / 2, gy = top + gap + (H - top - gap * 2 - (rows * ch + (rows - 1) * gap)) / 2;
    list.forEach((r, i) => {
      const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols);
      const rx = (W - (inRow * cw + (inRow - 1) * gap)) / 2;
      const x = rx + (i % cols) * (cw + gap), y = gy + row * (ch + gap);
      const g = this.add.graphics();
      g.fillStyle(C.ink, 1).fillRoundedRect(x + 8 * u, y + 8 * u, cw, ch, 22 * u);
      g.fillStyle(C.card, 1).fillRoundedRect(x, y, cw, ch, 22 * u);
      g.lineStyle(5 * u, C.ink, 1).strokeRoundedRect(x, y, cw, ch, 22 * u);
      const pad = 10 * u, iw = cw - pad * 2, ih = iw * 0.75;
      const img = this.add.image(x + pad, y + pad, this.hidden ? 'h_' + r.id : r.id + '_a').setOrigin(0); img.setScale(iw / img.width, ih / img.height);
      const mg = this.make.graphics({ add: false }); mg.fillStyle(0xffffff).fillRoundedRect(x + pad, y + pad, iw, ih, 14 * u); img.setMask(mg.createGeometryMask()); this.masks.push(mg);
      const got = save.stars[key][r.id] || 0;
      const ny = y + pad + ih + 34 * u;
      txt(this, x + pad + 6 * u, ny, `${i + 1}. ${r.name}`, Math.min(30 * u, cw * 0.095), C.ink, 0);
      const sg = this.add.graphics(), sr = Math.min(15 * u, cw * 0.05);
      for (let k = 0; k < 3; k++) drawStar(sg, x + cw - pad - sr - k * sr * 2.3, ny, sr, k < got ? C.star : C.grey, 2.5 * u);
      const z = this.add.zone(x, y, cw, ch).setOrigin(0).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => sfx.tap());
      z.on('pointerup', () => this.scene.start(this.hidden ? 'hplay' : 'play', { i }));
    });
  }
}

/* ---------- play ---------- */
class Play extends Base {
  constructor(k = 'play') { super(k); }
  init(d) {
    this.ri = d.i; this.round = ROUNDS[d.i];
    const easy = save.mode === 'easy';
    this.easy = easy;
    this.diffs = this.round.diffs.filter(x => !easy || x.easy);
    this.list = ROUNDS; this.key = save.mode; this.mapData = {}; this.next = 'play'; this.pad = easy ? 70 : 40;
    this.found = []; this.hints = 0; this.misses = []; this.cleared = false; this.lastFind = Date.now();
  }
  intro() { return `${this.round.name} 그림이에요. 다른 곳 ${this.diffs.length}개를 찾아 보자!`; }
  foundMsg(d, left) { return left ? `찾았다! ${josa(d.label, '이', '가')} 달라요.` : '다 찾았다!'; }
  goMap() { hush(); this.scene.start('map', this.mapData); }
  create() {
    super.create();
    say(this.intro());
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.checkIdle() });
  }
  build() {
    const { width: W, height: H } = this.scale, u = U(this), gap = Math.round(18 * u), r = this.round;
    this.u = u;
    this.add.rectangle(0, 0, W, H, C.bg).setOrigin(0);
    // 윗줄
    const bar = 84 * u, by = gap + bar / 2 - 6 * u;
    const hw = this.topBar(W, gap, by, u);
    const n = this.diffs.length, dr = 15 * u, ds = 40 * u;
    this.dotX = W - gap - hw - 28 * u - (n - 1) * ds - dr; this.dotY = by; this.dotR = dr; this.dotS = ds;
    this.dots = this.add.graphics(); this.drawDots();
    // 그림 두 장
    const top = gap + bar + gap * 0.4, aw = W - gap * 2, ah = H - top - gap - 8 * u;
    const sSide = Math.min((aw - gap) / 2 / r.w, ah / r.h), sStack = Math.min(aw / r.w, (ah - gap) / 2 / r.h);
    const side = sSide >= sStack, s = (side ? sSide : sStack) * 0.98, dw = r.w * s, dh = r.h * s;
    const pos = side
      ? [[(W - dw * 2 - gap) / 2, top + (ah - dh) / 2], [(W - dw * 2 - gap) / 2 + dw + gap, top + (ah - dh) / 2]]
      : [[(W - dw) / 2, top + (ah - dh * 2 - gap) / 2], [(W - dw) / 2, top + (ah - dh * 2 - gap) / 2 + dh + gap]];
    this.views = pos.map(([x, y]) => ({ x, y, s }));
    ['a', 'b'].forEach((sd, k) => {
      const img = framed(this, r.id + '_' + sd, pos[k][0], pos[k][1], dw, dh, u, this.masks);
      img.setInteractive();
      img.on('pointerdown', (p, lx, ly) => this.tap(lx * r.w / img.width, ly * r.h / img.height, p));
    });
    this.markLayer = this.add.graphics();
    this.drawMarks();
    if (this.cleared) this.showClear(true);
  }
  topBar(W, gap, by, u) {
    button(this, gap + 38 * u, by, 76 * u, 68 * u, '', { fill: C.card, icon: ICON.home(C.ink), onClick: () => this.goMap() });
    txt(this, gap + 92 * u, by, this.round.name, Math.min(36 * u, W * 0.05), C.ink, 0);
    const hw = 170 * u;
    this.hintBtn = button(this, W - gap - hw / 2, by, hw, 68 * u, '힌트', { fill: C.teal, icon: ICON.bulb(C.white), size: 30 * u, onClick: () => this.hint() });
    return hw;
  }
  ring(g, cx, cy, rad, t = 1) {
    const u = this.u, a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * t;
    g.lineStyle(12 * u, C.white, 0.9); g.beginPath(); g.arc(cx, cy, rad, a0, a1); g.strokePath();
    g.lineStyle(7 * u, C.red, 1); g.beginPath(); g.arc(cx, cy, rad, a0, a1); g.strokePath();
  }
  at(v, d) { return [v.x + d.x * v.s, v.y + d.y * v.s, d.r * v.s + 6 * this.u]; }
  drawMarks() { this.markLayer.clear(); for (const k of this.found) for (const v of this.views) this.ring(this.markLayer, ...this.at(v, this.diffs[k])); }
  drawDots(pop = -1) {
    const g = this.dots; g.clear();
    this.diffs.forEach((_, i) => {
      const x = this.dotX + i * this.dotS, on = i < this.found.length;
      g.fillStyle(on ? C.red : C.card, 1).fillCircle(x, this.dotY, this.dotR);
      g.lineStyle(4 * this.u, C.ink, 1).strokeCircle(x, this.dotY, this.dotR);
    });
    if (pop >= 0 && !REDUCED) {
      const x = this.dotX + pop * this.dotS, s = this.add.image(x, this.dotY, 'spark').setScale(0);
      this.tweens.add({ targets: s, scale: this.dotR / 20, alpha: { from: 1, to: 0 }, duration: 700, ease: 'Back.easeOut', onComplete: () => s.destroy() });
    }
  }
  tap(ix, iy, p) {
    if (this.cleared) return;
    const pad = this.pad;
    let best = -1, bd = 1e9;
    this.diffs.forEach((d, k) => { const dist = Math.hypot(ix - d.x, iy - d.y); if (dist <= d.r + pad && dist < bd) { bd = dist; best = k; } });
    if (best >= 0 && this.found.includes(best)) { tone(700, 0.08, 0, 'sine', 0.1); return; }
    if (best >= 0) return this.hit(best);
    // 틀린 곳: 감점 없이 살짝 알려주기
    sfx.miss();
    const u = this.u, x = this.add.graphics({ x: p.worldX, y: p.worldY });
    x.lineStyle(7 * u, C.ink, 0.85); x.lineBetween(-12 * u, -12 * u, 12 * u, 12 * u); x.lineBetween(12 * u, -12 * u, -12 * u, 12 * u);
    this.tweens.add({ targets: x, alpha: 0, scale: 1.3, duration: 650, onComplete: () => x.destroy() });
    const now = Date.now(); this.misses = this.misses.filter(t => now - t < 5000); this.misses.push(now);
    if (this.misses.length >= 5) { this.misses = []; say('천천히! 두 그림을 하나씩 비교해 보자'); this.toast('천천히 비교해 봐요'); }
  }
  hit(k) {
    this.found.push(k); this.lastFind = Date.now();
    const d = this.diffs[k], left = this.diffs.length - this.found.length;
    sfx.found(); buzz(45);
    say(this.foundMsg(d, left));
    this.drawDots(this.found.length - 1);
    for (const v of this.views) {
      const [cx, cy, rad] = this.at(v, d), g = this.add.graphics(), o = { t: 0 };
      if (REDUCED) { this.ring(g, cx, cy, rad); }
      else this.tweens.add({ targets: o, t: 1, duration: 420, ease: 'Sine.easeOut', onUpdate: () => { g.clear(); this.ring(g, cx, cy, rad, o.t); }, onComplete: () => { g.destroy(); this.drawMarks(); } });
      this.burst(cx, cy, rad);
    }
    if (REDUCED) this.drawMarks();
    if (!left) { this.cleared = true; this.time.delayedCall(950, () => this.showClear(false)); }
  }
  burst(cx, cy, rad) {
    if (REDUCED) return;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 2 * i / 9 + Math.random() * 0.4, s = this.add.image(cx, cy, 'spark').setScale(0.35 * this.u);
      this.tweens.add({ targets: s, x: cx + Math.cos(a) * (rad + 50 * this.u), y: cy + Math.sin(a) * (rad + 50 * this.u), scale: 0, angle: 180, duration: 650, ease: 'Cubic.easeOut', onComplete: () => s.destroy() });
    }
  }
  hint() {
    if (this.cleared) return;
    const k = this.diffs.findIndex((_, i) => !this.found.includes(i)); if (k < 0) return;
    this.hints++; sfx.hint(); say('반짝이는 곳을 잘 봐!');
    const d = this.diffs[k];
    for (const v of this.views) {
      const [cx, cy, rad] = this.at(v, d), g = this.add.graphics({ x: cx, y: cy });
      g.lineStyle(8 * this.u, C.white, 1).strokeCircle(0, 0, rad * 1.5);
      g.lineStyle(4 * this.u, C.star, 1).strokeCircle(0, 0, rad * 1.5);
      const s = this.add.image(cx + rad, cy - rad, 'spark').setScale(0.6 * this.u);
      this.tweens.add({ targets: g, scale: { from: 1.5, to: 0.9 }, alpha: { from: 0, to: 1 }, duration: 500, yoyo: true, repeat: 2, onComplete: () => g.destroy() });
      this.tweens.add({ targets: s, angle: 360, alpha: { from: 1, to: 0 }, duration: 2800, onComplete: () => s.destroy() });
    }
  }
  checkIdle() {
    if (this.cleared) return;
    if (Date.now() - this.lastFind > (this.easy ? 25000 : 45000)) {
      this.lastFind = Date.now();
      say('어려우면 전구를 눌러 봐!');
      if (!REDUCED) this.tweens.add({ targets: this.hintBtn, angle: { from: -8, to: 8 }, duration: 90, yoyo: true, repeat: 5, onComplete: () => this.hintBtn.setAngle(0) });
    }
  }
  toast(msg) {
    const { width: W, height: H } = this.scale, u = this.u;
    const c = this.add.container(W / 2, H - 60 * u), t = txt(this, 0, 0, msg, 30 * u, C.white);
    const g = this.add.graphics(); g.fillStyle(C.ink, 0.92).fillRoundedRect(-t.width / 2 - 24 * u, -32 * u, t.width + 48 * u, 64 * u, 32 * u);
    c.add([g, t]); this.tweens.add({ targets: c, alpha: { from: 1, to: 0 }, delay: 1600, duration: 500, onComplete: () => c.destroy() });
  }
  showClear(quiet) {
    const { width: W, height: H } = this.scale, u = this.u, mode = this.key, id = this.round.id, LIST = this.list;
    const stars = this.hints === 0 ? 3 : this.hints === 1 ? 2 : 1;
    if (!quiet) { save.stars[mode][id] = Math.max(save.stars[mode][id] || 0, stars); persist(); sfx.win(); buzz([60, 50, 140]); }
    const dim = this.add.rectangle(0, 0, W, H, C.ink, 0.5).setOrigin(0).setInteractive();
    if (!quiet && !REDUCED) this.confetti();
    const cw = Math.min(W * 0.86, 600 * u), ch = Math.min(H * 0.86, 440 * u), x = W / 2 - cw / 2, y = H / 2 - ch / 2;
    const g = this.add.graphics();
    g.fillStyle(C.ink, 1).fillRoundedRect(x + 10 * u, y + 10 * u, cw, ch, 30 * u);
    g.fillStyle(C.card, 1).fillRoundedRect(x, y, cw, ch, 30 * u);
    g.lineStyle(6 * u, C.ink, 1).strokeRoundedRect(x, y, cw, ch, 30 * u);
    txt(this, W / 2, y + ch * 0.16, '다 찾았다!', Math.min(60 * u, cw * 0.12));
    const sr = Math.min(48 * u, cw * 0.09);
    for (let k = 0; k < 3; k++) {
      const sg = this.add.graphics({ x: W / 2 + (k - 1) * sr * 2.5, y: y + ch * 0.4 });
      drawStar(sg, 0, 0, sr, k < stars ? C.star : C.grey, 4 * u);
      if (!quiet && !REDUCED) { sg.setScale(0); this.tweens.add({ targets: sg, scale: 1, delay: 300 + k * 280, duration: 420, ease: 'Back.easeOut', onStart: () => k < stars && tone(880 + k * 220, 0.18) }); }
    }
    const last = this.ri === LIST.length - 1;
    const allDone = LIST.every(rr => save.stars[mode][rr.id]);
    txt(this, W / 2, y + ch * 0.6, allDone && last ? '모든 그림을 다 찾았어요!' : stars === 3 ? '힌트 없이 찾았어요!' : '잘했어요!', Math.min(28 * u, cw * 0.055));
    if (!quiet) say(allDone && last ? '우와! 모든 그림을 다 찾았어요!' : '우와! 다 찾았어요!');
    const bw = Math.min(cw * 0.42, 240 * u), bh = Math.min(88 * u, ch * 0.2), byy = y + ch * 0.82;
    button(this, W / 2 - bw / 2 - 10 * u, byy, bw, bh, '그림 고르기', { fill: C.soft, color: C.ink, size: Math.min(28 * u, bw * 0.13), onClick: () => this.goMap() });
    button(this, W / 2 + bw / 2 + 10 * u, byy, bw, bh, last ? '처음 그림' : '다음 그림', { fill: C.teal, size: Math.min(30 * u, bw * 0.14), onClick: () => this.scene.start(this.next, { i: (this.ri + 1) % LIST.length }) });
  }
  confetti() {
    const { width: W, height: H } = this.scale, cols = [C.red, C.teal, C.star, 0x4cc9f0, 0x9b5de5, 0xff8fb3];
    for (let i = 0; i < 70; i++) {
      const c = this.add.image(Math.random() * W, -30 - Math.random() * H * 0.3, 'conf').setTint(cols[i % cols.length]).setScale(this.u * (0.8 + Math.random() * 0.8));
      this.tweens.add({ targets: c, y: H + 40, x: c.x + (Math.random() - 0.5) * 200 * this.u, angle: Math.random() * 720, duration: 1800 + Math.random() * 1400, ease: 'Sine.easeIn', onComplete: () => c.destroy() });
    }
  }
}

/* ---------- 숨은 그림 찾기 ---------- */
class HPlay extends Play {
  constructor() { super('hplay'); }
  init(d) {
    this.ri = d.i; this.round = PUZZLES[d.i]; this.list = PUZZLES;
    this.diffs = this.round.items; this.easy = false; this.key = 'hidden'; this.mapData = { hidden: true }; this.next = 'hplay';
    this.hard = !!(HSETS[save.hset] && HSETS[save.hset].hard); this.pad = this.hard ? 20 : 28;
    this.found = []; this.hints = 0; this.misses = []; this.cleared = false; this.lastFind = Date.now();
  }
  intro() { return `${this.round.name}! 숨어 있는 물건 ${this.diffs.length}개를 찾아 보자!`; }
  foundMsg(d, left) { return left ? `찾았다! ${d.label}!` : '다 찾았다!'; }
  build() {
    const { width: W, height: H } = this.scale, u = U(this), gap = Math.round(18 * u), r = this.round;
    this.u = u;
    this.add.rectangle(0, 0, W, H, C.bg).setOrigin(0);
    const bar = 84 * u, by = gap + bar / 2 - 6 * u;
    this.topBar(W, gap, by, u);
    this.count = txt(this, W - gap - 170 * u - 24 * u, by, '', 30 * u, C.ink, 1);
    // 그림 + 찾을 물건 목록 (가로: 오른쪽, 세로: 아래)
    const top = gap + bar + gap * 0.4, aw = W - gap * 2, ah = H - top - gap - 8 * u, n = this.diffs.length;
    const land = W > H * 1.1;
    let s, ix, iy, panel;
    if (land) {
      const pw = Math.min(W * 0.22, 300 * u);
      s = Math.min((aw - pw - gap) / r.w, ah / r.h);
      ix = gap + (aw - pw - gap - r.w * s) / 2; iy = top + (ah - r.h * s) / 2;
      panel = { x: W - gap - pw, y: iy, w: pw, h: r.h * s, cols: 2 };
    } else {
      const ph = Math.min(ah * 0.3, 260 * u);
      s = Math.min(aw / r.w, (ah - ph - gap) / r.h);
      ix = (W - r.w * s) / 2; iy = top;
      panel = { x: gap, y: iy + r.h * s + gap, w: aw, h: Math.min(ph, H - (iy + r.h * s + gap) - gap), cols: n > 6 ? 4 : 3 };
    }
    const dw = r.w * s, dh = r.h * s;
    this.views = [{ x: ix, y: iy, s }];
    const img = framed(this, 'h_' + r.id, ix, iy, dw, dh, u, this.masks);
    img.setInteractive();
    img.on('pointerdown', (p, lx, ly) => this.tap(lx * r.w / img.width, ly * r.h / img.height, p));
    // 목록 칸
    const rows = Math.ceil(n / panel.cols), tg = 10 * u, tw = (panel.w - tg * (panel.cols - 1)) / panel.cols, th = (panel.h - tg * (rows - 1)) / rows;
    this.tiles = this.diffs.map((d, k) => {
      const x = panel.x + (k % panel.cols) * (tw + tg), y = panel.y + Math.floor(k / panel.cols) * (th + tg);
      const g = this.add.graphics();
      g.fillStyle(C.ink, 1).fillRoundedRect(x + 5 * u, y + 5 * u, tw, th, 16 * u);
      g.fillStyle(C.card, 1).fillRoundedRect(x, y, tw, th, 16 * u);
      g.lineStyle(4 * u, C.ink, 1).strokeRoundedRect(x, y, tw, th, 16 * u);
      const isz = Math.min(tw * 0.62, th * 0.62), ic = this.add.image(x + tw / 2, y + th * 0.42, 'hi_' + d.type).setDisplaySize(isz, isz);
      const lb = txt(this, x + tw / 2, y + th * 0.86, d.label, Math.min(22 * u, tw * 0.15, th * 0.15));
      return { x, y, w: tw, h: th, ic, lb };
    });
    this.tileLayer = this.add.graphics();
    this.markLayer = this.add.graphics();
    this.drawDots();
    this.drawMarks();
    if (this.cleared) this.showClear(true);
  }
  drawDots(pop = -1) {
    const g = this.tileLayer, u = this.u; g.clear();
    this.count.setText(`${this.found.length} / ${this.diffs.length}`);
    for (const k of this.found) {
      const t = this.tiles[k]; t.ic.setAlpha(0.3); t.lb.setAlpha(0.4);
      const cx = t.x + t.w * 0.5, cy = t.y + t.h * 0.42, q = Math.min(t.w, t.h) * 0.22;
      g.lineStyle(12 * u, C.white, 1); g.beginPath(); g.moveTo(cx - q, cy); g.lineTo(cx - q * 0.2, cy + q * 0.8); g.lineTo(cx + q * 1.1, cy - q * 0.8); g.strokePath();
      g.lineStyle(7 * u, C.teal, 1); g.beginPath(); g.moveTo(cx - q, cy); g.lineTo(cx - q * 0.2, cy + q * 0.8); g.lineTo(cx + q * 1.1, cy - q * 0.8); g.strokePath();
    }
    if (pop >= 0 && !REDUCED) { const t = this.tiles[this.found[pop]]; this.burst(t.x + t.w / 2, t.y + t.h * 0.42, Math.min(t.w, t.h) * 0.3); }
  }
  hint() {
    if (this.cleared) return;
    const left = this.diffs.map((_, i) => i).filter(i => !this.found.includes(i)); if (!left.length) return;
    const k = left[Math.floor(Math.random() * left.length)], d = this.diffs[k], v = this.views[0], u = this.u;
    this.hints++; sfx.hint(); say(`${d.label}${josa(d.label, '은', '는').slice(-1)} 반짝이는 동그라미 안에 있어!`);
    // 정확한 자리 대신 넓은 범위를 알려 준다
    const rad = d.r * v.s * (this.hard ? 3.8 : 3.2), ox = (Math.random() - 0.5) * rad * 0.8, oy = (Math.random() - 0.5) * rad * 0.8;
    const g = this.add.graphics({ x: v.x + d.x * v.s + ox, y: v.y + d.y * v.s + oy });
    g.lineStyle(9 * u, C.white, 1).strokeCircle(0, 0, rad); g.lineStyle(5 * u, C.star, 1).strokeCircle(0, 0, rad);
    this.tweens.add({ targets: g, alpha: { from: 0, to: 1 }, duration: 450, yoyo: true, repeat: 2, onComplete: () => g.destroy() });
    const t = this.tiles[k];
    if (!REDUCED) this.tweens.add({ targets: t.ic, angle: { from: -12, to: 12 }, duration: 120, yoyo: true, repeat: 5, onComplete: () => t.ic.setAngle(0) });
  }
}

/* ---------- 시작 ---------- */
function start() {
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', backgroundColor: HEX(C.bg),
    scale: { mode: Phaser.Scale.NONE, width: Math.round(innerWidth * DPR), height: Math.round(innerHeight * DPR), zoom: 1 / DPR },
    input: { activePointers: 3 },
    scene: [Boot, Title, MapS, Play, HPlay],
  });
  let t = 0;
  const fit = () => { const w = Math.round(innerWidth * DPR), h = Math.round(innerHeight * DPR); if (w !== game.scale.width || h !== game.scale.height) game.scale.resize(w, h); };
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 120); });
  window.__game = game;
}
document.addEventListener('contextmenu', e => e.preventDefault());
const fontReady = document.fonts && document.fonts.load ? document.fonts.load('40px Jua') : Promise.resolve();
Promise.race([fontReady, new Promise(r => setTimeout(r, 2500))]).then(start, start);
})();
