// 숨은 그림 2 · 어려움 — 10장, 그림마다 8개
// 물건을 색만 맞춰 올려놓지 않고, 장면 속 사물 그 자체로 그린다.
// (버섯 지붕 = 우산, 통나무 다리 = 바나나, 열기구 = 아이스크림, 바게트 = 연필 …)
import { W, O, A, lin, rad, rng, pts, shade, blob, cloud, line2, tree, flower, butterfly, kid } from './lib.mjs';
import { ITEMS, shape } from './hidden.mjs';

const NS = 'vector-effect="non-scaling-stroke"';
const GLOW = rad('glow', '#fff7c9', '#fff7c9', 0.95, 0);
const sun = (x, y, r = 56) => `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.68}" fill="#ffe98a"/>`;
const leafAt = (x, y, a, c, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 -26 Q16 0 0 26 Q-16 0 0 -26Z" ${A(c, 3)}/><path d="M0 -22 V22" stroke="${O}" stroke-width="2" opacity=".6"/></g>`;
const grassTufts = (r, n, y0, y1, c = '#3f9e3f', x0 = 0, x1 = W) => { let s = ''; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-6 -14 M${x.toFixed(0)} ${y.toFixed(0)} l0 -16 M${x.toFixed(0)} ${y.toFixed(0)} l6 -14" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`; } return s; };

// 장면마다 새 수집기: H(type, x, y, size, rot, fill, deco, st) 로 그리면 정답 목록에도 들어간다
function kit() {
  const items = [];
  const H = (type, x, y, size, rot, fill, deco = '', st = O) => {
    items.push({ type, label: ITEMS[type].label, x, y, r: Math.round(size * 0.55) });
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${(size / 100).toFixed(3)})">${shape(type, fill, (4.2 * 100 / size).toFixed(2), st)}${deco}</g>`;
  };
  return { items, H };
}

/* ---------- 1. 숲속 동물 마을 ---------- */
function village() {
  const r = rng(201), { items, H } = kit();
  let s = `<defs>${lin('sky', '#9fdcff', '#effaff')}${lin('grass', '#93d870', '#57b04c')}${lin('water', '#7fd8ff', '#3aa6e0')}${GLOW}</defs><rect width="${W}" height="900" fill="url(#sky)"/>`;
  s += sun(1080, 100, 48) + cloud(320, 110, 1) + H('fish', 640, 110, 130, 0, '#ffffff', '', '#d6ecfa') + cloud(880, 80, 0.7);
  s += blob([[60, 380, 90], [200, 350, 100], [360, 380, 90], [520, 350, 96], [700, 380, 90], [880, 350, 100], [1060, 380, 92], [1200, 360, 90]], '#2f8f5a');
  s += `<path d="M0 420 Q300 400 600 430 T1200 420 V900 H0Z" fill="url(#grass)"/>`;
  s += `<path d="M560 900 Q600 740 720 640 T940 470" fill="none" stroke="${O}" stroke-width="96" stroke-linecap="round"/><path d="M560 900 Q600 740 720 640 T940 470" fill="none" stroke="#efd29a" stroke-width="86" stroke-linecap="round"/>`;
  s += `<path d="M0 640 Q160 680 260 760 T430 900 H0Z" ${A('url(#water)')}/><path d="M60 700 q20 -8 40 0 M150 780 q20 -8 40 0 M260 860 q20 -8 40 0" stroke="#d9f4ff" stroke-width="5" fill="none"/>`;
  // 통나무 다리 = 바나나
  s += H('banana', 210, 770, 190, 18, '#a46a35', `<path d="M-38 -14 Q-20 18 30 20 M-26 -22 Q-14 4 20 10" fill="none" stroke="#7a4a24" stroke-width="3" ${NS}/>`);
  // 버섯 집 1: 지붕 = 우산
  s += H('umbrella', 330, 470, 230, 0, '#e8402a', `<circle cx="-24" cy="-22" r="7" fill="#fff"/><circle cx="8" cy="-34" r="6" fill="#fff"/><circle cx="28" cy="-16" r="5" fill="#fff"/>`);
  s += `<path d="M282 478 H378 L388 640 H272Z" ${A('#fff2d6')}/><path d="M310 640 V590 a20 20 0 0 1 40 0 V640Z" ${A('#a46a35', 4)}/><circle cx="330" cy="530" r="16" ${A('#bfe8ff', 4)}/>`;
  // 버섯 집 2: 굴뚝 = 연필
  s += `<path d="M720 440 Q800 330 900 340 Q990 350 1000 440Z" ${A('#a46a35')}/><circle cx="790" cy="400" r="10" fill="#e6c08a"/><circle cx="930" cy="392" r="8" fill="#e6c08a"/><path d="M752 440 H968 L960 560 H760Z" ${A('#fff2d6')}/><rect x="842" y="490" width="40" height="70" rx="18" ${A('#7a4a24', 4)}/><rect x="780" y="468" width="36" height="32" ${A('#bfe8ff', 4)}/>`;
  s += H('pencil', 880, 318, 84, -90, '#c98a4a') + `<circle cx="884" cy="262" r="14" fill="#e6ecf3"/><circle cx="900" cy="234" r="18" fill="#e6ecf3"/>`;
  // 표지판 = 열쇠
  s += `<rect x="634" y="520" width="14" height="110" ${A('#8a5a2b', 4)}/>` + H('key', 656, 520, 110, 0, '#e0b06a');
  // 덤불 = 종
  s += blob([[1000, 650, 40], [1140, 640, 46]], '#3f9e4a') + H('bell', 1070, 640, 110, 0, '#3f9e4a', `<path d="M-14 -10 q8 -8 16 0 M4 8 q8 -8 16 0" fill="none" stroke="#2f7d3a" stroke-width="3" ${NS}/>`);
  // 큰 나무: 잎 하나 = 깃털
  s += `<path d="M1110 430 L1100 260 H1130 L1140 430Z" ${A('#8a5a2b')}/>` + blob([[1110, 200, 90], [1040, 240, 56], [1180, 230, 60]], '#3aa346');
  for (const [x, y, a] of [[1060, 190, -20], [1150, 170, 30], [1180, 240, 60], [1040, 250, -50]]) s += leafAt(x, y, a, '#55c060', 1.1);
  s += H('feather', 1100, 232, 76, 24, '#55c060');
  // 꽃밭: 별 모양 꽃
  for (const [x, y, c] of [[820, 780, '#ff8fb3'], [900, 840, '#fff'], [980, 790, '#ffd23f'], [1060, 850, '#ff8fb3'], [760, 860, '#ffd23f'], [1120, 780, '#fff']]) s += flower(x, y, c, 1.1);
  s += H('star', 960, 860, 52, 12, '#ffd23f', `<circle r="12" fill="#ff8a3d" stroke="${O}" stroke-width="3" ${NS}/>`);
  s += kid(470, 720, { arms: 'wave', shirt: '#ff8fb3', pants: '#3a3350', style: 'pony', hair: '#a0522d' }) + kid(690, 800, { arms: 'reach', shirt: '#4cc9f0', pants: '#2b2340', hair: '#1d1b2b', skin: '#c98b5e' });
  s += grassTufts(r, 40, 470, 890, '#3f9e3f', 430, 1200);
  return { s, items };
}

/* ---------- 2. 놀이공원 ---------- */
function park() {
  const r = rng(202), { items, H } = kit();
  let s = `<defs>${lin('sky', '#7fd3ff', '#ffe9f2')}${lin('ground', '#f2d9b0', '#d9b98a')}${GLOW}</defs><rect width="${W}" height="900" fill="url(#sky)"/>`;
  s += H('bone', 820, 120, 150, 0, '#ffffff', '', '#d6ecfa') + cloud(560, 80, 0.8) + cloud(1100, 160, 0.6);
  // 관람차
  s += `<circle cx="250" cy="330" r="220" fill="none" stroke="${O}" stroke-width="14"/><circle cx="250" cy="330" r="220" fill="none" stroke="#ff8fb3" stroke-width="8"/>`;
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = 250 + Math.cos(a) * 220, y = 330 + Math.sin(a) * 220; s += `<path d="M250 330 L${x.toFixed(0)} ${y.toFixed(0)}" stroke="${O}" stroke-width="5"/><rect x="${(x - 24).toFixed(0)}" y="${(y + 4).toFixed(0)}" width="48" height="40" rx="10" ${A(['#4cc9f0', '#ffd23f', '#2fbf71', '#9b5de5'][k % 4], 4)}/>`; }
  s += `<circle cx="250" cy="330" r="22" ${A('#ffd23f')}/><path d="M250 330 L150 640 M250 330 L350 640" stroke="${O}" stroke-width="16"/><path d="M250 330 L150 640 M250 330 L350 640" stroke="#9aa3b5" stroke-width="8"/>`;
  // 깃발 줄
  s += `<path d="M0 60 Q300 130 600 70" fill="none" stroke="${O}" stroke-width="3"/>`;
  for (const [x, y, c] of [[80, 76, '#e8402a'], [180, 96, '#ffd23f'], [280, 104, '#2fbf71'], [380, 100, '#9b5de5'], [560, 76, '#ff8fb3']]) s += `<path d="M${x - 26} ${y} L${x + 26} ${y} L${x} ${y + 46}Z" ${A(c, 4)}/>`;
  s += H('pizza', 470, 108, 60, 0, '#4cc9f0');
  s += `<path d="M0 640 H${W} V900 H0Z" fill="url(#ground)"/>`;
  // 회전목마: 띠 장식 = 왕관
  s += `<path d="M500 420 L650 300 L800 420Z" ${A('#e8402a')}/><path d="M650 300 L575 420 M650 300 L725 420" stroke="#fff" stroke-width="10"/>` + H('crown', 650, 440, 170, 0, '#ffd23f', `<path d="M-40 4 H40" stroke="#e8402a" stroke-width="6" ${NS}/>`);
  for (const x of [540, 610, 690, 760]) s += `<path d="M${x} 470 V640" stroke="${O}" stroke-width="8"/><path d="M${x} 470 V640" stroke="#ffd23f" stroke-width="4"/>`;
  s += `<ellipse cx="650" cy="650" rx="170" ry="26" ${A('#c98a4a')}/>`;
  for (const [x, c] of [[575, '#fff'], [725, '#ffb8c9']]) s += `<g transform="translate(${x} 570)"><ellipse rx="40" ry="20" ${A(c, 4)}/><path d="M26 -8 L44 -40 L58 -34 L44 -4Z" ${A(c, 4)}/><path d="M-26 14 v24 M24 14 v24" stroke="${O}" stroke-width="5"/></g>`;
  // 마스코트 간판: 웃는 입 = 달
  s += `<rect x="940" y="250" width="14" height="140" ${A('#8a5a2b', 4)}/><circle cx="947" cy="230" r="64" ${A('#ffd23f')}/><circle cx="925" cy="215" r="7" fill="${O}"/><circle cx="969" cy="215" r="7" fill="${O}"/>` + H('moon', 947, 248, 40, -90, '#e8402a');
  // 풍선 장수: 풍선 하나 = 하트
  for (const [x, y, c] of [[990, 470, '#4cc9f0'], [1060, 440, '#ffd23f'], [1110, 500, '#2fbf71'], [1040, 520, '#9b5de5']]) s += `<path d="M${x} ${y + 34} L1040 640" stroke="${O}" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="30" ry="36" ${A(c, 4)}/>`;
  s += `<path d="M1150 466 L1040 640" stroke="${O}" stroke-width="2"/>` + H('heart', 1150, 440, 66, 6, '#ff5fa2');
  s += kid(1040, 820, { arms: 'up', shirt: '#e8402a', stripe: '#fff', pants: '#2b2340', hair: '#3a2a20', cap: '#2f6fe4' });
  // 나무 = 숟가락, 덤불 = 장갑, 고깔 = 당근
  s += H('spoon', 1150, 300, 170, 0, '#3aa346', `<rect x="-5" y="-4" width="10" height="52" rx="5" fill="#8a5a2b" stroke="${O}" stroke-width="3" ${NS}/>`);
  s += blob([[60, 760, 46], [200, 770, 40]], '#3f9e4a') + H('mitten', 130, 750, 110, 0, '#3f9e4a');
  s += H('carrot', 820, 800, 84, 0, '#ff8a3d', `<path d="M-10 0 H10" stroke="#fff" stroke-width="5" ${NS}/>`) + `<path d="M880 830 L900 770 L920 830Z" ${A('#ff8a3d', 4)}/>`;
  s += kid(420, 820, { arms: 'wave', shirt: '#9b5de5', skirt: '#ff8fb3', style: 'pig', hair: '#1d1b2b', skin: '#c98b5e' });
  return { s, items };
}

/* ---------- 3. 부엌 ---------- */
function kitchen() {
  const r = rng(203), { items, H } = kit();
  let s = `<defs>${lin('wall', '#fff6e6', '#ffe9c8')}</defs><rect width="${W}" height="900" fill="url(#wall)"/>`;
  for (let y = 320; y < 520; y += 40) for (let x = (y / 40) % 2 ? 0 : 40; x < W; x += 80) s += `<rect x="${x}" y="${y}" width="78" height="38" fill="#cdeee8" opacity=".6"/>`;
  // 위 찬장: 문 하나 = 편지 봉투
  s += `<rect x="40" y="90" width="500" height="200" ${A('#7fd1c4')}/>`;
  for (const x of [110, 220, 470]) s += `<rect x="${x - 46}" y="130" width="92" height="120" rx="6" fill="none" stroke="${O}" stroke-width="4"/><rect x="${x - 34}" y="142" width="68" height="96" rx="4" fill="none" stroke="#5cb8ab" stroke-width="3"/><circle cx="${x + 30}" cy="190" r="5" fill="${O}"/>`;
  s += H('envelope', 345, 190, 108, 90, '#7fd1c4');
  // 창문 · 화분: 별 꽃
  s += `<rect x="580" y="100" width="220" height="180" ${A('#bfe8ff')}/><path d="M690 100 V280 M580 190 H800" stroke="#fffdf6" stroke-width="10"/><rect x="580" y="100" width="220" height="180" fill="none" stroke="${O}" stroke-width="5"/><rect x="566" y="276" width="248" height="14" rx="6" ${A('#fffdf6', 4)}/>`;
  s += `<path d="M640 276 L648 238 H692 L700 276Z" ${A('#e8402a', 4)}/><path d="M670 238 V210" stroke="#2f8f3a" stroke-width="5"/>` + flower(720, 270, '#ff8fb3', 0.8) + H('star', 670, 200, 44, 0, '#ff5fa2', `<circle r="10" fill="#ffd23f" stroke="${O}" stroke-width="3" ${NS}/>`);
  // 펜던트 등 = 종
  s += `<path d="M960 0 V70" stroke="${O}" stroke-width="4"/>` + H('bell', 960, 110, 96, 0, '#ffd23f');
  // 조리도구 걸이: 열쇠
  s += `<rect x="860" y="250" width="240" height="14" rx="6" ${A('#c98a4a', 4)}/>`;
  s += `<g transform="translate(900 300)"><path d="M0 -36 V30" stroke="${O}" stroke-width="10"/><path d="M0 -36 V30" stroke="#9aa3b5" stroke-width="5"/><rect x="-16" y="26" width="32" height="40" rx="6" ${A('#9aa3b5', 4)}/></g><g transform="translate(1060 300)"><path d="M0 -36 V20" stroke="${O}" stroke-width="10"/><path d="M0 -36 V20" stroke="#9aa3b5" stroke-width="5"/><ellipse cy="40" rx="16" ry="24" fill="none" stroke="${O}" stroke-width="4"/><path d="M-10 26 Q0 60 10 26 M0 18 V64" stroke="${O}" stroke-width="2" fill="none"/></g>`;
  s += H('key', 980, 314, 96, 90, '#9aa3b5');
  // 조리대
  s += `<rect x="0" y="520" width="${W}" height="380" ${A('#8ad3ff')}/><rect x="0" y="500" width="${W}" height="30" ${A('#fffdf6', 4)}/>`;
  for (const x of [60, 300, 840, 1080]) s += `<rect x="${x - 100}" y="560" width="200" height="300" rx="8" fill="none" stroke="${O}" stroke-width="4"/><rect x="${x - 30}" y="580" width="60" height="10" rx="5" fill="${O}"/>`;
  // 싱크대 · 수도꼭지 = 바나나
  s += `<rect x="140" y="480" width="240" height="40" rx="10" ${A('#c9cce0')}/>` + H('banana', 260, 452, 92, 200, '#b8c2d6');
  // 화구 · 냄비 · 김 = 깃털
  s += `<rect x="420" y="440" width="220" height="70" rx="8" ${A('#5a5f7a')}/><rect x="450" y="380" width="150" height="80" rx="10" ${A('#e8402a')}/><rect x="436" y="372" width="178" height="16" rx="8" ${A('#c9302a', 4)}/>`;
  s += `<path d="M470 360 q-20 -30 0 -60 q20 -30 0 -60 M570 356 q-16 -24 0 -48" fill="none" stroke="#e6ecf3" stroke-width="10" stroke-linecap="round"/>` + H('feather', 525, 300, 84, -14, '#ffffff', '', '#c9d3e0');
  // 오븐 손잡이의 행주 = 양말
  s += `<rect x="420" y="560" width="240" height="300" rx="10" ${A('#c9cce0')}/><rect x="446" y="660" width="188" height="150" rx="10" ${A('#2b2340', 4)}/><rect x="440" y="600" width="200" height="14" rx="7" ${A('#9aa3b5', 4)}/>`;
  s += H('sock', 500, 650, 76, 0, '#ff8fb3', `<path d="M-18 -18 H14 M-18 -4 H14" stroke="#fff" stroke-width="5" ${NS}/>`);
  // 도마 = 물고기 (손잡이 구멍이 눈)
  s += H('fish', 800, 474, 120, 0, '#d9a05a', `<path d="M-6 -6 H30 M-6 6 H30" stroke="#b07436" stroke-width="2.5" ${NS}/>`) + `<path d="M760 466 l40 -8 l8 8 l-40 8Z" ${A('#ff8a3d', 3)}/>`;
  // 요리하는 아이들
  s += kid(1000, 520, { s: 0.8, arms: 'reach', flip: true, shirt: '#2fbf71', pants: '#3a3350', hair: '#3a2a20', cap: '#fffdf6' }) + kid(720, 520, { s: 0.75, arms: 'up', shirt: '#ffd23f', pants: '#2f6fe4', style: 'bob', hair: '#1d1b2b', skin: '#c98b5e' });
  s += `<ellipse cx="900" cy="492" rx="56" ry="18" ${A('#fffdf6', 4)}/><path d="M846 492 Q900 540 954 492" ${A('#fffdf6', 4)}/>`;
  return { s, items };
}

/* ---------- 4. 연못 ---------- */
function pond() {
  const r = rng(204), { items, H } = kit();
  let s = `<defs>${lin('sky', '#9fdcff', '#effaff')}${lin('pond', '#6fd0f0', '#2a8fd0')}${GLOW}</defs><rect width="${W}" height="900" fill="url(#sky)"/>`;
  s += sun(140, 100, 46) + cloud(520, 100, 0.9) + cloud(980, 70, 0.8);
  s += blob([[80, 330, 80], [240, 310, 90], [420, 330, 80], [600, 300, 96], [800, 330, 80], [980, 310, 90], [1150, 330, 84]], '#3a9a55');
  s += `<rect y="340" width="${W}" height="${900 - 340}" fill="#7ccc5e"/><ellipse cx="620" cy="640" rx="560" ry="230" ${A('url(#pond)')}/>`;
  // 물결: 하나 = 반지
  for (const [x, y, k] of [[300, 600, 1], [700, 760, 1.2], [1000, 580, 0.9]]) s += `<ellipse cx="${x}" cy="${y}" rx="${40 * k}" ry="${12 * k}" fill="none" stroke="#d9f4ff" stroke-width="4"/>`;
  s += H('ring', 430, 770, 60, 0, '#4fb8e6', '', '#d9f4ff');
  // 연잎들 + 하트 연잎
  const pad = (x, y, k, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0 L40 -6 A40 30 0 1 1 30 -26Z" ${A('#5cb84e', 4 / k)}/><path d="M0 0 L-30 10 M0 0 L-10 24 M0 0 L20 20" stroke="#3f9e3f" stroke-width="${3 / k}"/></g>`;
  s += pad(300, 680, 1.2, 10) + pad(560, 540, 1, 80) + pad(820, 690, 1.3, 200) + pad(960, 760, 1, 300) + pad(640, 820, 1.1, 150);
  s += H('heart', 520, 680, 84, 196, '#5cb84e', `<path d="M0 -14 V32 M0 6 L-16 -6 M0 6 L16 -6" stroke="#3f9e3f" stroke-width="3" ${NS}/>`);
  // 수련 꽃 = 별
  for (const [x, y] of [[300, 660], [828, 672]]) s += `<g transform="translate(${x} ${y})">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-14" rx="8" ry="16" transform="rotate(${a})" ${A('#ffd0e6', 3)}/>`).join('')}<circle r="7" fill="#ffd23f"/></g>`;
  s += H('star', 566, 526, 52, 0, '#ffd0e6', `<circle r="10" fill="#ffd23f" stroke="${O}" stroke-width="3" ${NS}/>`);
  // 통나무 = 뼈다귀, 위에 거북
  s += H('bone', 900, 600, 170, -10, '#a46a35', `<path d="M-24 -4 H24 M-20 4 H18" stroke="#7a4a24" stroke-width="3" ${NS}/>`);
  s += `<g transform="translate(900 560)"><ellipse cx="-34" cy="10" rx="14" ry="8" ${A('#8fd89a', 3)}/><ellipse cx="30" cy="10" rx="14" ry="8" ${A('#8fd89a', 3)}/><circle cx="52" cy="-4" r="13" ${A('#8fd89a', 3)}/><circle cx="56" cy="-7" r="2.5" fill="${O}"/><path d="M-40 4 Q0 -46 40 4Z" ${A('#3f9e5a', 4)}/></g>`;
  // 왼쪽 갈대: 줄기 = 연필, 부들 = 당근
  for (const [x, h] of [[70, 280], [110, 240], [180, 300], [230, 230], [260, 270]]) s += `<path d="M${x} 640 Q${x + 6} ${640 - h / 2} ${x} ${640 - h}" stroke="${O}" stroke-width="10" fill="none"/><path d="M${x} 640 Q${x + 6} ${640 - h / 2} ${x} ${640 - h}" stroke="#3f9e3f" stroke-width="5" fill="none"/>`;
  for (const [x, y] of [[70, 380], [180, 360], [260, 390]]) s += `<rect x="${x - 9}" y="${y - 30}" width="18" height="60" rx="9" ${A('#8a5a2b', 3.5)}/>`;
  s += H('pencil', 140, 470, 150, -88, '#3f9e3f') + H('carrot', 226, 418, 74, 180, '#8a5a2b');
  // 오른쪽 풀: 잎 = 깃털, 풀 무더기 = 왕관
  for (const [x, a] of [[1040, -20], [1100, 10], [1160, -10], [1080, 30]]) s += `<path d="M${x} 600 Q${x + a} 520 ${x + a * 1.5} 440" stroke="${O}" stroke-width="12" fill="none"/><path d="M${x} 600 Q${x + a} 520 ${x + a * 1.5} 440" stroke="#4fae4f" stroke-width="6" fill="none"/>`;
  s += H('feather', 1140, 500, 120, 14, '#4fae4f');
  s += H('crown', 1000, 870, 84, 0, '#5cb84e') + grassTufts(r, 30, 860, 895, '#3f9e3f');
  // 개구리 · 잠자리 · 아이
  s += `<g transform="translate(820 676)"><ellipse rx="30" ry="20" ${A('#6cc25a', 4)}/><circle cx="-14" cy="-20" r="11" ${A('#6cc25a', 3)}/><circle cx="14" cy="-20" r="11" ${A('#6cc25a', 3)}/><circle cx="-14" cy="-21" r="4" fill="${O}"/><circle cx="14" cy="-21" r="4" fill="${O}"/><path d="M-10 2 q10 8 20 0" stroke="${O}" stroke-width="3" fill="none"/></g>`;
  s += `<g transform="translate(700 440)"><rect x="-4" y="-30" width="8" height="60" rx="4" fill="#2f6fe4"/><ellipse cx="-22" cy="-16" rx="22" ry="8" fill="#d9f4ff" stroke="${O}" stroke-width="2"/><ellipse cx="22" cy="-16" rx="22" ry="8" fill="#d9f4ff" stroke="${O}" stroke-width="2"/></g>`;
  s += kid(1100, 820, { arms: 'reach', flip: true, shirt: '#ffd23f', pants: '#2b2340', hair: '#3a2a20', cap: '#e8402a' });
  return { s, items };
}

/* ---------- 5. 서커스 ---------- */
function circus() {
  const r = rng(205), { items, H } = kit();
  let s = `<rect width="${W}" height="900" fill="#fff3e0"/>`;
  for (let x = 0; x < W; x += 100) s += `<rect x="${x}" y="0" width="50" height="620" fill="#e8402a" opacity=".85"/>`;
  // 위 장식 띠: 하나 = 왕관
  s += `<rect y="0" width="${W}" height="40" fill="#7b3fd1"/>`;
  for (let i = 0; i < 12; i++) { const x = 50 + i * 100; if (i === 2) continue; s += `<path d="M${x - 44} 40 L${x + 44} 40 L${x} 100Z" ${A(i % 2 ? '#ffd23f' : '#2f6fe4', 4)}/>`; }
  s += H('crown', 250, 66, 96, 180, '#ffd23f');
  // 조명 = 피자
  s += `<path d="M120 60 L40 620 H320Z" fill="#fff6b0" opacity=".45"/><path d="M1080 60 L880 620 H1160Z" fill="#fff6b0" opacity=".45"/>`;
  s += H('pizza', 1020, 300, 130, 0, '#fff6b0', '', '#e0c870');
  s += `<rect y="620" width="${W}" height="280" fill="#c98a4a"/><ellipse cx="600" cy="740" rx="520" ry="120" ${A('#ffcf5a')}/><ellipse cx="600" cy="740" rx="460" ry="96" fill="none" stroke="#e8402a" stroke-width="10"/>`;
  // 굴렁쇠 = 반지 (보석이 장식)
  s += H('ring', 300, 520, 170, 0, '#ff8a3d', `<path d="M-18 -10 l-6 -14 l8 6 l2 -12 l6 12" fill="none" stroke="#ffd23f" stroke-width="3" ${NS}/>`);
  s += `<rect x="236" y="560" width="14" height="120" ${A('#5a5f7a', 4)}/><rect x="350" y="560" width="14" height="120" ${A('#5a5f7a', 4)}/>`;
  // 공 위 코끼리
  s += `<circle cx="820" cy="640" r="80" ${A('#2f6fe4')}/><path d="${pts(820, 640, 34, 15)}" fill="#ffd23f"/>`;
  s += `<g transform="translate(820 500)"><ellipse rx="100" ry="66" ${A('#9aa3b5')}/><circle cx="-90" cy="-40" r="52" ${A('#9aa3b5')}/><ellipse cx="-56" cy="-40" rx="34" ry="44" ${A('#8a93a8')}/><path d="M-130 -20 Q-150 40 -120 60" stroke="${O}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M-130 -20 Q-150 40 -120 60" stroke="#9aa3b5" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="-104" cy="-54" r="6" fill="${O}"/><path d="M-60 50 v40 M60 50 v40" stroke="${O}" stroke-width="26" stroke-linecap="round"/><path d="M-60 50 v40 M60 50 v40" stroke="#9aa3b5" stroke-width="16" stroke-linecap="round"/></g>`;
  // 광대: 모자 = 아이스크림, 웃는 입 = 바나나
  s += kid(560, 800, { arms: 'up', shirt: '#2fbf71', stripe: '#ffd23f', pants: '#9b5de5', style: 'curly', hair: '#e8402a', shoe: '#e8402a' });
  s += H('icecream', 560, 560, 86, 180, '#4cc9f0', `<circle cx="-8" cy="8" r="4" fill="#ffd23f"/><circle cx="8" cy="20" r="4" fill="#ff5fa2"/>`);
  s += `<circle cx="560" cy="648" r="9" ${A('#e8402a', 3)}/>` + H('banana', 560, 664, 34, -100, '#e8402a');
  // 풍선 = 하트
  for (const [x, y, c] of [[120, 260, '#4cc9f0'], [190, 220, '#ffd23f']]) s += `<path d="M${x} ${y + 34} L150 420" stroke="${O}" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="30" ry="36" ${A(c, 4)}/>`;
  s += `<path d="M90 330 L150 420" stroke="${O}" stroke-width="2"/>` + H('heart', 80, 300, 64, -8, '#2fbf71');
  // 매표소 간판 = 열쇠
  s += `<rect x="980" y="660" width="180" height="160" ${A('#ffd23f')}/><rect x="1004" y="690" width="132" height="70" ${A('#bfe8ff', 4)}/>` + H('key', 1070, 640, 120, 0, '#e8402a', `<path d="${pts(-24, 0, 10, 4)}" fill="#ffd23f"/>`);
  // 팝콘 통 = 장갑
  s += H('mitten', 160, 780, 96, 0, '#ffffff', `<path d="M-10 -38 V34 M10 -40 V34" stroke="#e8402a" stroke-width="7" ${NS}/>`) + blob([[140, 726, 14], [164, 718, 16], [186, 728, 13]], '#fff7c9', 3);
  return { s, items };
}

/* ---------- 6. 가을 숲 ---------- */
function autumn() {
  const r = rng(206), { items, H } = kit();
  let s = `<defs>${lin('sky', '#ffe2b8', '#fff6e6')}${lin('ground', '#e9b24a', '#c98a2a')}</defs><rect width="${W}" height="900" fill="url(#sky)"/>`;
  const at = (x, y, k, c) => `<path d="M${x - 14 * k} ${y + 160 * k} L${x - 10 * k} ${y} H${x + 10 * k} L${x + 14 * k} ${y + 160 * k}Z" ${A('#7a4a24')}/>` + blob([[x, y - 60 * k, 90 * k], [x - 70 * k, y - 20 * k, 60 * k], [x + 70 * k, y - 20 * k, 60 * k]], c);
  s += at(140, 360, 1.2, '#e8662a') + at(560, 300, 1.4, '#f2a33a') + at(1000, 340, 1.3, '#d9452a');
  s += `<path d="M0 560 Q400 520 800 560 T1200 540 V900 H0Z" fill="url(#ground)"/>`;
  const lc = ['#e8662a', '#f2a33a', '#d9452a', '#ffcf3f', '#c9302a'];
  for (let i = 0; i < 70; i++) s += leafAt(r() * W, 580 + r() * 310, r() * 360, lc[i % 5], 0.8 + r() * 0.4);
  for (let i = 0; i < 26; i++) s += leafAt(r() * W, 60 + r() * 420, r() * 360, lc[i % 5], 0.7);
  // 나뭇잎들 사이의 깃털·하트·물고기·별
  s += H('feather', 300, 700, 64, 70, '#f2a33a', `<path d="M0 -40 V40" stroke="${O}" stroke-width="2" opacity=".6" ${NS}/>`);
  s += H('heart', 860, 820, 52, 30, '#d9452a', `<path d="M0 -14 V30" stroke="${O}" stroke-width="2" opacity=".6" ${NS}/>`);
  s += H('fish', 700, 160, 58, -30, '#ffcf3f');
  s += H('star', 1110, 650, 56, 20, '#e8662a', `<path d="M0 0 V30" stroke="${O}" stroke-width="2" ${NS}/>`);
  // 가지 = 열쇠, 다람쥐 꼬리 = 달
  s += `<path d="M560 330 L700 290" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M560 330 L700 290" stroke="#7a4a24" stroke-width="10" stroke-linecap="round"/>`;
  s += H('key', 250, 360, 140, 166, '#7a4a24');
  s += `<g transform="translate(680 270)"><ellipse rx="20" ry="16" ${A('#c98a4a', 4)}/><circle cx="18" cy="-14" r="12" ${A('#c98a4a', 3.5)}/><circle cx="22" cy="-16" r="2.5" fill="${O}"/><path d="M12 -24 l2 -10 l6 8Z" fill="#c98a4a"/></g>` + H('moon', 648, 248, 58, 180, '#c98a4a');
  // 낙엽 더미 = 장갑, 통나무 = 양말
  s += blob([[540, 780, 70], [650, 760, 80], [760, 790, 60]], '#f2a33a') + H('mitten', 640, 760, 120, -8, '#f2a33a');
  for (let i = 0; i < 12; i++) s += leafAt(500 + r() * 300, 720 + r() * 100, r() * 360, lc[i % 5], 0.7);
  s += H('sock', 1000, 780, 150, -90, '#a46a35', `<ellipse cx="0" cy="-44" rx="16" ry="5" fill="#7a4a24" ${NS}/>`);
  // 아이들 · 갈퀴
  s += kid(640, 720, { s: 0.9, arms: 'up', shirt: '#2f6fe4', pants: '#3a3350', hair: '#3a2a20', cap: '#ffd23f' });
  s += kid(380, 840, { arms: 'reach', shirt: '#2fbf71', skirt: '#9b5de5', style: 'pony', hair: '#a0522d' }) + `<path d="M434 740 L520 860" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M434 740 L520 860" stroke="#c98a4a" stroke-width="5" stroke-linecap="round"/><path d="M490 870 L550 846 M500 878 l-6 14 M516 872 l-4 14 M532 866 l-2 14" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
  return { s, items };
}

/* ---------- 7. 빵집 ---------- */
function bakery() {
  const r = rng(207), { items, H } = kit();
  let s = `<defs>${lin('wall', '#ffe9d6', '#ffd9b8')}</defs><rect width="${W}" height="900" fill="url(#wall)"/>`;
  s += `<path d="M600 0 V40" stroke="${O}" stroke-width="4"/>` + H('bell', 600, 76, 80, 0, '#2fbf71');
  // 선반 3줄
  for (const y of [300, 440]) s += `<rect x="60" y="${y}" width="1080" height="20" ${A('#c98a4a')}/>`;
  s += `<rect x="50" y="130" width="20" height="340" ${A('#a46a35', 4)}/><rect x="1130" y="130" width="20" height="340" ${A('#a46a35', 4)}/>`;
  // 1단: 바게트 (하나 = 연필), 크루아상 (하나 = 달)
  for (const [x, a] of [[120, -14], [180, -8], [380, -16]]) s += `<g transform="translate(${x} 240) rotate(${a - 90})"><rect x="-60" y="-12" width="120" height="24" rx="12" ${A('#d9a05a', 4)}/><path d="M-30 -10 l-8 20 M0 -10 l-8 20 M30 -10 l-8 20" stroke="#b07436" stroke-width="3"/></g>`;
  s += H('pencil', 260, 236, 128, -100, '#d9a05a', `<path d="M-20 -8 l-8 16 M6 -8 l-8 16" stroke="#b07436" stroke-width="3" ${NS}/>`);
  const crois = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-40 10 Q0 -40 40 10 Q20 -6 0 -6 Q-20 -6 -40 10Z" ${A('#e0a04a', 4)}/><path d="M-18 -10 L-12 6 M0 -16 V2 M18 -10 L12 6" stroke="#b07436" stroke-width="3"/></g>`;
  s += crois(500, 280) + crois(620, 286) + H('moon', 560, 252, 64, -90, '#e0a04a', `<path d="M-30 -6 L-16 -2 M-34 10 L-18 8" stroke="#b07436" stroke-width="3" ${NS}/>`);
  // 1단: 도넛 (하나 = 반지)
  for (const x of [760, 900]) s += `<circle cx="${x}" cy="270" r="30" ${A('#ff9cc0', 4)}/><circle cx="${x}" cy="270" r="10" ${A('#ffe9d6', 4)}/><path d="M${x - 14} ${256} l6 2 M${x + 10} 258 l4 5 M${x - 18} 282 l5 -3" stroke="#fff" stroke-width="3"/>`;
  s += H('ring', 830, 262, 62, 0, '#ff9cc0', `<path d="M-14 -4 l6 2 M14 0 l4 5 M-18 20 l5 -3" stroke="#fff" stroke-width="3" ${NS}/>`);
  // 1단: 케이크 조각 (하나 = 피자)
  for (const x of [1000, 1100]) s += `<path d="M${x - 40} 300 L${x + 40} 300 L${x + 30} 232Z" ${A('#fff2d0', 4)}/><path d="M${x - 30} 272 L${x + 34} 272" stroke="#ff8fb3" stroke-width="6"/>`;
  s += H('pizza', 1050, 264, 70, 160, '#fff2d0', `<path d="M-30 -10 H30" stroke="#ff8fb3" stroke-width="5" ${NS}/>`);
  // 2단: 쿠키 (하나 = 별), 식빵 (하나 = 모자)
  for (const [x, y] of [[120, 420], [200, 412], [280, 422]]) s += `<circle cx="${x}" cy="${y}" r="24" ${A('#d9a05a', 4)}/><circle cx="${x - 6}" cy="${y - 6}" r="3" fill="#6b3a1c"/><circle cx="${x + 8}" cy="${y + 4}" r="3" fill="#6b3a1c"/>`;
  s += H('star', 350, 412, 54, 10, '#d9a05a', `<circle cx="-6" cy="-2" r="3" fill="#6b3a1c"/><circle cx="8" cy="6" r="3" fill="#6b3a1c"/>`);
  for (const x of [480, 700]) s += `<path d="M${x - 50} 440 V390 Q${x - 50} 350 ${x} 350 Q${x + 50} 350 ${x + 50} 390 V440Z" ${A('#c98a4a', 4)}/><path d="M${x - 20} 370 l-6 14 M${x} 366 l-6 14 M${x + 20} 370 l-6 14" stroke="#8a5a2b" stroke-width="3"/>`;
  s += H('hat', 590, 404, 86, 0, '#c98a4a', `<path d="M-14 -24 l-6 14 M2 -26 l-6 14" stroke="#8a5a2b" stroke-width="3" ${NS}/>`);
  for (const x of [820, 900, 980, 1060]) s += `<path d="M${x - 30} 440 L${x - 22} 400 H${x + 22} L${x + 30} 440Z" ${A('#9b5de5', 4)}/><circle cx="${x}" cy="392" r="22" ${A('#ffe7a8', 4)}/>`;
  // 계산대 · 케이크 상자 = 편지 봉투
  s += `<rect x="0" y="600" width="${W}" height="300" ${A('#a46a35')}/><rect x="0" y="580" width="${W}" height="30" ${A('#fffdf6', 4)}/>`;
  s += kid(780, 600, { arms: 'reach', shirt: '#fffdf6', pants: '#3a3350', hair: '#3a2a20', cap: '#fffdf6' });
  s += H('envelope', 380, 540, 120, 0, '#ff8fb3', `<path d="M-46 -2 H46" stroke="#fff" stroke-width="6" ${NS}/>`);
  s += `<rect x="980" y="520" width="120" height="60" rx="10" ${A('#c9cce0')}/><rect x="1000" y="500" width="80" height="24" ${A('#5a5f7a', 4)}/>`;
  s += kid(200, 880, { arms: 'up', shirt: '#ff8fb3', skirt: '#2f6fe4', style: 'pig', hair: '#1d1b2b', skin: '#c98b5e' });
  for (let x = 20; x < W; x += 120) s += `<rect x="${x}" y="660" width="80" height="200" rx="6" fill="none" stroke="#7a4a24" stroke-width="4"/>`;
  return { s, items };
}

/* ---------- 8. 소방서 ---------- */
function firehouse() {
  const r = rng(208), { items, H } = kit();
  let s = `<defs>${lin('sky', '#86d8ff', '#effaff')}</defs><rect width="${W}" height="900" fill="url(#sky)"/>` + cloud(260, 90, 0.9) + cloud(700, 70, 0.7);
  s += `<rect x="560" y="140" width="600" height="500" ${A('#d9452a')}/>` + H('hat', 1060, 112, 84, 0, '#9aa3b5');
  for (const x of [620, 760, 900, 1040]) s += `<rect x="${x}" y="190" width="90" height="80" ${A('#bfe8ff', 4)}/>`;
  for (const x of [600, 880]) s += `<rect x="${x}" y="330" width="240" height="310" ${A('#c9cce0')}/>${[380, 430, 480, 530, 580].map(y => `<path d="M${x} ${y} H${x + 240}" stroke="#9aa3b5" stroke-width="4"/>`).join('')}`;
  s += `<rect y="640" width="${W}" height="260" fill="#9aa3b5"/><rect y="640" width="${W}" height="20" fill="#c9cce0"/>`;
  // 나무 + 호스 물줄기 = 우산
  s += tree(160, 640, 1.3, '#3aa346');
  s += H('umbrella', 300, 390, 130, -50, '#bfe8ff', '', '#7fc8f0') + `<path d="M330 420 Q400 520 470 620" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M330 420 Q400 520 470 620" fill="none" stroke="#ffd23f" stroke-width="8" stroke-linecap="round"/>`;
  // 소방차: 경광등 = 종, 사다리 한쪽 = 연필
  s += `<rect x="260" y="640" width="560" height="140" rx="20" ${A('#e8402a')}/><rect x="620" y="560" width="200" height="120" rx="14" ${A('#e8402a')}/><rect x="650" y="580" width="130" height="60" rx="8" ${A('#bfe8ff', 4)}/><rect x="260" y="700" width="560" height="14" fill="#fff"/>`;
  s += H('bell', 720, 530, 52, 0, '#e8402a');
  s += `<path d="M300 620 L620 540" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M300 620 L620 540" stroke="#c9cce0" stroke-width="7" stroke-linecap="round"/>`;
  for (let i = 0; i < 8; i++) { const x = 320 + i * 38, y1 = 615 - i * 9.5; s += `<path d="M${x} ${y1} L${x + 6} ${y1 + 26}" stroke="${O}" stroke-width="5"/>`; }
  s += H('pencil', 520, 588, 230, -14, '#c9cce0');
  for (const x of [360, 720]) s += `<circle cx="${x}" cy="790" r="44" ${A('#2b2340')}/><circle cx="${x}" cy="790" r="16" fill="#c9cce0"/>`;
  // 소화전 = 컵, 고깔 = 피자
  s += H('mug', 1060, 800, 84, 0, '#e8402a', `<rect x="-30" y="-44" width="50" height="12" rx="4" fill="#c9302a" stroke="${O}" stroke-width="3" ${NS}/>`);
  s += H('pizza', 920, 820, 70, 180, '#ff8a3d', `<path d="M-24 10 H24" stroke="#fff" stroke-width="6" ${NS}/>`) + `<path d="M140 860 L160 800 L180 860Z" ${A('#ff8a3d', 4)}/><path d="M146 836 H174" stroke="#fff" stroke-width="5"/>`;
  // 달마시안: 점 하나 = 물고기
  s += `<g transform="translate(900 720)">${shade(0, 50, 70, 8)}<rect x="-40" y="10" width="14" height="40" ${A('#fff', 4)}/><rect x="26" y="10" width="14" height="40" ${A('#fff', 4)}/><ellipse rx="60" ry="30" ${A('#fff')}/><circle cx="62" cy="-26" r="26" ${A('#fff')}/><ellipse cx="48" cy="-22" rx="10" ry="18" fill="${O}"/><circle cx="72" cy="-32" r="4" fill="${O}"/><circle cx="86" cy="-20" r="6" fill="${O}"/><circle cx="-30" cy="-6" r="7" fill="${O}"/><circle cx="20" cy="10" r="6" fill="${O}"/><path d="M-58 -4 q-20 -16 -16 -36" stroke="${O}" stroke-width="5" fill="none"/></g>`;
  s += H('fish', 880, 708, 34, 10, '#2b2340');
  // 소방관 아이: 장화 = 양말
  s += kid(1000, 600, { s: 0.9, arms: 'wave', shirt: '#ffd23f', stripe: '#c9cce0', pants: '#ffd23f', hair: '#3a2a20', cap: '#e8402a', shoe: '#ffd23f' });
  s += H('sock', 1020, 580, 40, 0, '#ffd23f');
  s += kid(120, 860, { arms: 'reach', shirt: '#4cc9f0', pants: '#2b2340', style: 'bob', hair: '#1d1b2b', skin: '#c98b5e' });
  return { s, items };
}

/* ---------- 9. 열기구 축제 ---------- */
function balloons() {
  const r = rng(209), { items, H } = kit();
  let s = `<defs>${lin('sky', '#7fc8ff', '#ffe3c4')}${lin('field', '#93d870', '#57b04c')}</defs><rect width="${W}" height="900" fill="url(#sky)"/>`;
  s += H('bone', 640, 120, 140, 0, '#ffffff', '', '#d6ecfa') + cloud(200, 90, 0.8) + H('fish', 1060, 300, 120, 180, '#ffffff', '', '#d6ecfa') + cloud(900, 120, 0.7);
  // 산 = 왕관
  s += `<path d="M0 560 L120 430 L240 520 L330 450 L400 560Z" ${A('#9fb6d8')}/><path d="M800 560 L900 440 L1000 520 L1100 430 L1200 520 V560Z" ${A('#9fb6d8')}/>` + H('crown', 600, 500, 240, 0, '#8aa6cc');
  s += `<path d="M0 560 Q300 530 600 560 T1200 550 V900 H0Z" fill="url(#field)"/>`;
  // 노란 꽃밭 길 = 바나나
  s += H('banana', 420, 770, 190, 14, '#ffe066') + grassTufts(r, 40, 600, 890, '#3f9e3f');
  // 열기구들: 하나 = 아이스크림 (바구니 = 컵), 하나 = 하트
  const bal = (x, y, k, c1, c2) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-60 0 Q-60 -80 0 -80 Q60 -80 60 0 Q60 40 14 70 H-14 Q-60 40 -60 0Z" ${A(c1, 5 / k)}/><path d="M-20 -78 Q-34 0 -14 70 M20 -78 Q34 0 14 70" stroke="${c2}" stroke-width="${12 / k}" fill="none"/><path d="M-14 70 L-12 96 M14 70 L12 96" stroke="${O}" stroke-width="${3 / k}"/><rect x="-16" y="96" width="32" height="24" ${A('#a46a35', 4 / k)}/></g>`;
  s += bal(900, 420, 1, '#2f6fe4', '#ffd23f') + bal(1110, 200, 0.7, '#2fbf71', '#fff') + bal(140, 330, 0.8, '#9b5de5', '#ff8fb3');
  s += H('icecream', 330, 230, 170, 0, '#e8402a', `<path d="M-14 -40 Q-20 -20 -12 0 M14 -40 Q20 -20 12 0" stroke="#fff" stroke-width="6" fill="none" ${NS}/>`) + `<path d="M322 312 L318 330 M338 312 L342 330" stroke="${O}" stroke-width="3"/>` + H('mug', 330, 350, 38, 0, '#a46a35');
  s += H('heart', 690, 250, 130, 0, '#ff8fb3', `<path d="M-16 -30 Q-24 0 -6 30 M16 -30 Q24 0 6 30" stroke="#fff" stroke-width="6" fill="none" ${NS}/>`) + `<path d="M686 306 L684 330 M694 306 L696 330" stroke="${O}" stroke-width="3"/><rect x="676" y="330" width="28" height="20" ${A('#a46a35', 4)}/>`;
  // 연 = 깃털
  s += H('feather', 980, 640, 86, 40, '#ff8a3d') + `<path d="M960 676 Q920 760 980 840" fill="none" stroke="${O}" stroke-width="2"/>`;
  s += kid(980, 860, { arms: 'up', shirt: '#2fbf71', pants: '#3a3350', hair: '#3a2a20', skin: '#8d5a3b' }) + kid(160, 860, { arms: 'wave', shirt: '#ff8fb3', skirt: '#9b5de5', style: 'pony', hair: '#a0522d' });
  return { s, items };
}

/* ---------- 10. 거실 ---------- */
function livingroom() {
  const r = rng(210), { items, H } = kit();
  let s = `<rect width="${W}" height="900" fill="#f6efe2"/>`;
  for (let x = 0; x < W; x += 60) s += `<rect x="${x}" y="0" width="30" height="620" fill="#efe2cc"/>`;
  s += `<rect y="620" width="${W}" height="280" fill="#c98a4a"/>`;
  for (let y = 660; y < H; y += 46) s += `<path d="M0 ${y} H${W}" stroke="#a86f3c" stroke-width="3" opacity=".6"/>`;
  // 창문 · 커튼 장식 = 왕관
  s += `<rect x="90" y="120" width="280" height="260" ${A('#bfe8ff')}/>${cloud(200, 200, 0.5)}<path d="M230 120 V380 M90 250 H370" stroke="#fffdf6" stroke-width="10"/><rect x="90" y="120" width="280" height="260" fill="none" stroke="${O}" stroke-width="5"/>`;
  s += `<path d="M70 110 Q100 260 80 400 H130 Q140 260 120 110Z M390 110 Q360 260 380 400 H330 Q320 260 340 110Z" ${A('#9b5de5')}/>`;
  s += `<rect x="60" y="90" width="340" height="30" ${A('#7b3fd1', 4)}/>` + H('crown', 230, 134, 110, 180, '#9b5de5');
  // 액자 = 편지 봉투
  s += `<rect x="560" y="120" width="190" height="140" ${A('#c98a4a')}/>` + H('envelope', 655, 190, 160, 0, '#bfe8ff', `<circle cx="28" cy="-16" r="8" fill="#ffd23f"/>`);
  // 리스 = 반지
  s += H('ring', 900, 200, 90, 0, '#3f9e4a', `<path d="M-10 -32 l-10 -6 v12Z M10 -32 l10 -6 v12Z" fill="#e8402a" stroke="${O}" stroke-width="2" ${NS}/><circle cx="-14" cy="22" r="3" fill="#e8402a"/><circle cx="16" cy="18" r="3" fill="#e8402a"/>`);
  // 스탠드 = 종
  s += `<rect x="1074" y="320" width="12" height="300" ${A('#5a5f7a', 4)}/><ellipse cx="1080" cy="620" rx="40" ry="10" ${A('#5a5f7a', 4)}/>` + H('bell', 1080, 300, 110, 0, '#ffd23f');
  // 소파: 팔걸이 = 바나나, 쿠션 = 양말
  s += `<rect x="300" y="470" width="420" height="120" rx="20" ${A('#4cc9f0')}/><rect x="300" y="560" width="420" height="80" rx="14" ${A('#2f9ed0')}/>`;
  s += H('banana', 300, 560, 120, 64, '#4cc9f0') + `<path d="M720 470 Q770 470 760 560 L740 640 H710Z" ${A('#4cc9f0')}/>`;
  s += H('sock', 400, 520, 70, -24, '#ff8fb3', `<path d="M-18 -22 H14 M-18 -10 H14" stroke="#fff" stroke-width="4" ${NS}/>`) + `<rect x="600" y="490" width="70" height="60" rx="14" transform="rotate(10 635 520)" ${A('#ffd23f', 4)}/>`;
  // 화분: 잎 하나 = 깃털
  s += `<path d="M120 640 L132 560 H208 L220 640Z" ${A('#e8662a')}/>`;
  for (const [x, y, a] of [[140, 500, -40], [200, 480, 30], [170, 450, 0], [130, 540, -70]]) s += leafAt(x, y, a, '#3aa346', 1.6);
  s += H('feather', 214, 530, 80, 50, '#3aa346');
  // 거울 = 숟가락
  s += `<rect x="800" y="520" width="140" height="100" ${A('#a46a35')}/>` + H('spoon', 870, 460, 130, 0, '#bfe8ff', `<path d="M-6 -34 q6 -8 12 -4" stroke="#fff" stroke-width="4" fill="none" ${NS}/>`);
  // 러그 · 아이들 · 고양이 · 털실
  s += `<ellipse cx="600" cy="790" rx="380" ry="70" ${A('#e8662a')}/><ellipse cx="600" cy="790" rx="320" ry="50" fill="none" stroke="#ffd23f" stroke-width="8"/>`;
  s += kid(520, 790, { pose: 'floor', arms: 'reach', shirt: '#2fbf71', pants: '#3a3350', hair: '#3a2a20' }) + `<rect x="580" y="700" width="60" height="44" ${A('#e8402a', 4)}/>`;
  s += kid(780, 880, { arms: 'wave', flip: true, shirt: '#9b5de5', skirt: '#ffd23f', style: 'bob', hair: '#1d1b2b', skin: '#c98b5e' });
  s += `<g transform="translate(1000 760)"><ellipse rx="40" ry="24" ${A('#5a5f7a', 4)}/><circle cx="36" cy="-20" r="20" ${A('#5a5f7a', 4)}/><path d="M24 -36 l4 -14 l10 10Z M44 -38 l8 -12 l4 14Z" fill="#5a5f7a"/><path d="M-40 0 q-30 -20 -20 -40" stroke="${O}" stroke-width="10" fill="none"/><path d="M-40 0 q-30 -20 -20 -40" stroke="#5a5f7a" stroke-width="5" fill="none"/></g>`;
  s += `<circle cx="1120" cy="820" r="26" ${A('#ff5fa2', 4)}/><path d="M1100 810 q20 10 40 0 M1100 826 q20 10 40 0" stroke="#d93a80" stroke-width="3" fill="none"/>`;
  return { s, items };
}

const make = (id, name, fn) => { const { s, items } = fn(); return { id, name, body: s, items }; };
export const PUZZLES2 = [
  make('village', '숲속 동물 마을', village), make('park', '놀이공원', park), make('kitchen', '부엌', kitchen), make('pond', '연못', pond), make('circus', '서커스', circus),
  make('autumn', '가을 숲', autumn), make('bakery', '빵집', bakery), make('firehouse', '소방서', firehouse), make('balloons', '열기구 축제', balloons), make('livingroom', '거실', livingroom),
];
