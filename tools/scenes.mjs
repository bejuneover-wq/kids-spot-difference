// 그림책 스타일 일러스트 5장(원본 a / 바뀐 그림 b)과 data/rounds.json 을 만든다.
// 각 그림의 틀린 곳은 draw(b)의 b 값으로만 갈리고, 위치는 diffs 와 같은 상수를 쓴다.
// 실행: node tools/scenes.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 1200, H = 900, O = '#2b2340';

/* ---------- 도우미 ---------- */
const A = (f, s = 5) => `fill="${f}"` + (s ? ` stroke="${O}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round"` : '');
const lin = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rad = (id, a, b, oa = 1, ob = 0) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${oa}"/><stop offset="1" stop-color="${b}" stop-opacity="${ob}"/></radialGradient>`;
const rng = seed => { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const pts = (cx, cy, R, r, n = 5, rot = -90) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (rot + 180 * i / n) * Math.PI / 180, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return d + 'Z'; };
const shade = (x, y, rx, ry, o = 0.16) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#1b1030" opacity="${o}"/>`;
// 여러 원을 하나의 덩어리처럼: 윤곽 먼저, 채움 나중
const blob = (circles, fill, s = 5) => circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + s / 2}" fill="${O}"/>`).join('') + circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - s / 2}" fill="${fill}"/>`).join('');
const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="22" rx="92" ry="26" fill="#d9efff"/><circle cx="-40" cy="4" r="38" fill="#fff"/><circle cx="12" cy="-14" r="50" fill="#fff"/><circle cx="58" cy="8" r="32" fill="#fff"/><ellipse cx="0" cy="18" rx="90" ry="22" fill="#fff"/></g>`;
const grain = `<filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .08  0 0 0 0 .2  0 0 0 .09 0"/></filter><rect width="${W}" height="${H}" filter="url(#gr)"/>`;
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}${grain}</svg>`;
const fish = (x, y, s, body, stripe, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M-46 0 L-78 -26 L-74 0 L-78 26Z" ${A(body, 5 / s)}/><ellipse rx="52" ry="32" ${A(body, 5 / s)}/><path d="M-6 -31 Q4 0 -6 31 M18 -26 Q26 0 18 26" fill="none" stroke="${stripe}" stroke-width="${9}"/><path d="M-6 -31 Q4 0 -6 31 M18 -26 Q26 0 18 26" fill="none" stroke="${O}" stroke-width="2"/><circle cx="32" cy="-8" r="9" fill="#fff"/><circle cx="34" cy="-8" r="5" fill="${O}"/><path d="M38 12 q6 3 10 -2" fill="none" stroke="${O}" stroke-width="3"/></g>`;
const gull = (x, y, s = 1) => `<path d="M${x - 34 * s} ${y} q${17 * s} -22 ${34 * s} 0 q${17 * s} -22 ${34 * s} 0" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- 1. 바닷가 ---------- */
const BEACH = { lh: [1010, 350], sail: [625, 400], ball: [560, 770], gull: [860, 262], shell: [210, 848] };
function beach(b) {
  const r = rng(11), [bx, by] = BEACH.ball, [sx, sy] = BEACH.shell;
  const lx = y => 975 - 20 * (y - 250) / 200, rx = y => 1045 + 20 * (y - 250) / 200;
  const band = (y0, y1, c) => `<path d="M${lx(y0)} ${y0} L${rx(y0)} ${y0} L${rx(y1)} ${y1} L${lx(y1)} ${y1}Z" fill="${c}"/>`;
  const stripe = b ? '#2f6fe4' : '#e8402a';
  let s = `<defs>${lin('sky', '#72cfff', '#dcf4ff')}${lin('sea', '#1f8fd0', '#62d2f2')}${lin('sand', '#fde9b0', '#efc472')}${rad('glow', '#fff7c9', '#fff7c9', 0.95, 0)}${lin('hull', '#b2683a', '#6b3519')}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += `<circle cx="790" cy="110" r="170" fill="url(#glow)"/><circle cx="790" cy="110" r="62" fill="#ffd23f"/><circle cx="774" cy="96" r="42" fill="#ffe98a"/>`;
  s += cloud(230, 120, 1.25) + cloud(560, 80, 0.85) + cloud(380, 250, 0.6) + cloud(1110, 120, 0.7);
  s += `<path d="M360 432 Q420 362 500 376 Q590 360 660 432Z" fill="#5bb866"/><path d="M500 378 q4 -40 -6 -66" stroke="#7a4a24" stroke-width="7" fill="none"/><path d="M494 314 q-30 -6 -44 12 M494 314 q30 -10 46 6 M494 314 q-10 -26 -34 -30 M494 314 q14 -26 38 -26" stroke="#2f8f3a" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  s += `<rect y="420" width="${W}" height="240" fill="url(#sea)"/><rect y="420" width="${W}" height="6" fill="#bff0ff" opacity=".8"/>`;
  [[470, 0], [515, 30], [565, 10], [615, 40]].forEach(([y, o]) => { for (let x = -60 + o; x < W; x += 92) s += `<path d="M${x} ${y} q18 -12 36 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>`; });
  // 등대
  s += `<path d="M1010 230 L860 450 L1160 450Z" fill="#fff6b0" opacity=".25"/>`;
  s += `<path d="M880 520 Q900 430 975 440 Q1060 410 1120 440 Q1175 470 1165 520Z" ${A('#8d8fa6')}/><path d="M905 505 Q930 460 990 465" fill="none" stroke="#a9abc0" stroke-width="10" stroke-linecap="round"/>`;
  s += `<path d="M${lx(250)} 250 L${rx(250)} 250 L${rx(450)} 450 L${lx(450)} 450Z" fill="#fffdf6"/>` + band(285, 325, stripe) + band(365, 405, stripe) + `<path d="M${lx(250)} 250 L${rx(250)} 250 L${rx(450)} 450 L${lx(450)} 450Z" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<rect x="972" y="200" width="76" height="50" ${A('#ffe066')}/><path d="M997 200 V250 M1023 200 V250" stroke="${O}" stroke-width="4"/><path d="M958 204 L1010 156 L1062 204Z" ${A('#c9302a')}/><rect x="952" y="246" width="116" height="12" rx="4" ${A('#5a5f7a', 4)}/><path d="M1006 470 v-38 a10 10 0 0 1 20 0 v38" fill="#5a3015"/>`;
  // 배
  s += `<ellipse cx="580" cy="528" rx="120" ry="12" fill="#0d5d93" opacity=".35"/><path d="M470 470 H690 L655 522 H505Z" ${A('url(#hull)')}/><path d="M492 488 H668" stroke="#e8c48a" stroke-width="5"/>`;
  s += `<rect x="580" y="292" width="10" height="180" ${A('#5a3015', 4)}/><path d="M592 304 L592 455 L686 455Z" ${A(b ? '#ff5a4a' : '#ffffff')}/><path d="M576 326 L576 455 L498 455Z" ${A('#ffffff')}/><path d="M590 292 l34 11 l-34 11Z" ${A('#13a3a3', 4)}/>`;
  if (b) s += `<path d="M602 330 L602 455 M622 360 L622 455" stroke="#ffffff" stroke-width="7" opacity=".7"/>`;
  // 갈매기
  s += gull(330, 230) + gull(410, 196, 0.85) + (b ? '' : gull(...BEACH.gull, 1.05));
  // 모래사장
  s += `<path d="M0 642 Q200 602 420 632 T820 622 T1200 616 V900 H0Z" fill="url(#sand)"/><path d="M0 642 Q200 602 420 632 T820 622 T1200 616" fill="none" stroke="#fff" stroke-width="10" opacity=".75"/>`;
  s += `<path d="M0 790 Q300 756 600 788 T1200 772 V900 H0Z" fill="#e9b864" opacity=".55"/>`;
  for (let i = 0; i < 90; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(660 + r() * 235).toFixed(0)}" r="${(2 + r() * 3).toFixed(1)}" fill="#c99a4c" opacity=".45"/>`;
  // 야자수
  s += `<path d="M118 840 C134 720 96 580 152 430" stroke="${O}" stroke-width="38" fill="none" stroke-linecap="round"/><path d="M118 840 C134 720 96 580 152 430" stroke="#a46a35" stroke-width="28" fill="none" stroke-linecap="round"/>`;
  for (let y = 470; y < 820; y += 38) s += `<path d="M${104 + (y < 600 ? 12 : 2)} ${y} q16 6 32 0" stroke="#7a4a24" stroke-width="4" fill="none"/>`;
  [[-150, 1.1], [-110, 1], [-60, 1.05], [-20, 0.95], [25, 0.9], [200, 1]].forEach(([a, k]) => { s += `<g transform="translate(152 430) rotate(${a}) scale(${k})"><path d="M0 0 Q70 -36 150 6 Q80 -4 0 12Z" ${A('#2f9e4a', 4)}/><path d="M10 4 Q70 -16 140 6" stroke="#5cc46d" stroke-width="5" fill="none"/></g>`; });
  s += `<circle cx="140" cy="446" r="17" ${A('#7a4a24', 4)}/><circle cx="168" cy="440" r="17" ${A('#8a5a2b', 4)}/>`;
  // 수건 · 파라솔
  s += `<path d="M250 772 L462 760 L484 824 L262 836Z" ${A('#13a3a3')}/><path d="M256 790 L468 778 M260 808 L476 796" stroke="#fff" stroke-width="7"/>`;
  s += shade(360, 828, 150, 18) + `<rect x="354" y="560" width="12" height="262" ${A('#6b4a2b', 4)}/>`;
  s += `<path d="M206 594 Q360 430 514 594Z" ${A('#e8402a')}/><path d="M262 594 Q292 500 344 452 Q330 530 334 594Z" fill="#fff"/><path d="M386 594 Q390 530 376 452 Q428 500 458 594Z" fill="#fff"/><path d="M206 594 Q360 430 514 594" fill="none" stroke="${O}" stroke-width="5"/>`;
  s += `<path d="M206 594 q25 20 51 0 q26 20 52 0 q25 20 51 0 q26 20 52 0 q25 20 51 0 q26 20 51 0" ${A('#e8402a', 4)}/><circle cx="360" cy="446" r="9" ${A('#ffd23f', 4)}/>`;
  // 비치볼
  if (!b) s += shade(bx + 6, by + 40, 40, 9) + `<circle cx="${bx}" cy="${by}" r="42" fill="#fff"/><path d="M${bx} ${by - 42} Q${bx - 34} ${by} ${bx} ${by + 42} Q${bx - 46} ${by + 22} ${bx - 42} ${by} Q${bx - 40} ${by - 26} ${bx} ${by - 42}Z" fill="#e8402a"/><path d="M${bx} ${by - 42} Q${bx + 34} ${by} ${bx} ${by + 42} Q${bx + 46} ${by + 22} ${bx + 42} ${by} Q${bx + 40} ${by - 26} ${bx} ${by - 42}Z" fill="#2f6fe4"/><path d="M${bx} ${by - 42} Q${bx - 10} ${by} ${bx} ${by + 42} Q${bx + 10} ${by} ${bx} ${by - 42}Z" fill="#ffd23f"/><circle cx="${bx}" cy="${by}" r="42" fill="none" stroke="${O}" stroke-width="5"/><ellipse cx="${bx - 16}" cy="${by - 20}" rx="9" ry="6" fill="#fff" opacity=".8"/>`;
  // 양동이 · 삽
  s += shade(700, 836, 48, 9) + `<path d="M664 762 H738 L726 832 H676Z" ${A('#ffcf3f')}/><rect x="658" y="754" width="86" height="14" rx="5" ${A('#ffb400', 4)}/><path d="M666 760 Q701 712 736 760" fill="none" stroke="${O}" stroke-width="5"/><path d="M770 700 L752 812" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M770 700 L752 812" stroke="#ff8fb3" stroke-width="6" stroke-linecap="round"/><path d="M738 806 Q752 850 772 812Z" ${A('#ff8fb3', 4)}/>`;
  // 모래성
  s += shade(925, 815, 120, 14) + `<rect x="850" y="722" width="150" height="92" ${A('#e6b864')}/><rect x="836" y="668" width="48" height="146" ${A('#d9a54d')}/><rect x="966" y="668" width="48" height="146" ${A('#d9a54d')}/><rect x="894" y="638" width="62" height="112" ${A('#ecc276')}/>`;
  for (const [x0, y0, w0] of [[836, 668, 48], [966, 668, 48], [894, 638, 62]]) s += `<path d="M${x0} ${y0} v-14 h${w0 / 4} v14 h${w0 / 4} v-14 h${w0 / 4} v14 h${w0 / 4} v-14 v14" ${A('#e0b05c', 4)}/>`;
  s += `<path d="M905 814 v-36 a20 20 0 0 1 40 0 v36Z" ${A('#8a5a2b', 4)}/><rect x="913" y="664" width="22" height="26" rx="11" fill="${O}"/><path d="M860 654 V612 M990 654 V612" stroke="${O}" stroke-width="5"/><path d="M862 614 l26 9 l-26 9Z" fill="#13a3a3"/><path d="M992 614 l26 9 l-26 9Z" fill="#ffcf3f"/>`;
  // 꽃게 · 불가사리 · 조개
  s += `<g transform="translate(1080 836)">${shade(0, 30, 54, 8)}<path d="M-30 6 l-26 22 M-22 14 l-20 26 M30 6 l26 22 M22 14 l20 26" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M-30 6 l-26 22 M-22 14 l-20 26 M30 6 l26 22 M22 14 l20 26" stroke="#e8402a" stroke-width="5" stroke-linecap="round"/><ellipse rx="44" ry="28" ${A('#e8402a')}/><path d="M-12 -24 v-22 M12 -24 v-22" stroke="${O}" stroke-width="5"/><circle cx="-12" cy="-48" r="9" ${A('#fff', 4)}/><circle cx="12" cy="-48" r="9" ${A('#fff', 4)}/><circle cx="-11" cy="-47" r="4" fill="${O}"/><circle cx="13" cy="-47" r="4" fill="${O}"/><path d="M-50 -6 a16 16 0 1 1 -2 -26 l-10 14Z M50 -6 a16 16 0 1 0 2 -26 l10 14Z" ${A('#e8402a', 4)}/><path d="M-8 6 q8 6 16 0" fill="none" stroke="${O}" stroke-width="4"/></g>`;
  s += `<path d="${pts(780, 862, 30, 13)}" ${A('#ff8a3d', 4)}/><circle cx="774" cy="856" r="3" fill="${O}"/><circle cx="786" cy="856" r="3" fill="${O}"/>`;
  if (!b) s += `<g transform="translate(${sx} ${sy})"><path d="M-32 18 Q-36 -30 0 -32 Q36 -30 32 18Z" ${A('#ffb8c9', 4)}/><path d="M-16 16 L-12 -24 M0 18 V-30 M16 16 L12 -24" stroke="#e8879d" stroke-width="4"/><rect x="-12" y="16" width="24" height="10" rx="4" ${A('#ffb8c9', 4)}/></g>`;
  return s;
}

/* ---------- 2. 농장 ---------- */
const FARM = { door: [260, 540], tractor: [735, 640], sheep: [300, 778], apple: [1095, 455], duck: [1085, 790] };
function farm(b) {
  const r = rng(23);
  let s = `<defs>${lin('sky', '#86d8ff', '#effaff')}${lin('grass', '#86d066', '#4ea84a')}${rad('glow', '#fff7c9', '#fff7c9', 0.95, 0)}${lin('pond', '#7fd8ff', '#3aa6e0')}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="150" cy="130" r="170" fill="url(#glow)"/><circle cx="150" cy="130" r="62" fill="#ffd23f"/><circle cx="135" cy="116" r="42" fill="#ffe98a"/>`;
  s += cloud(500, 120, 1.15) + cloud(860, 90, 0.85) + cloud(1110, 180, 0.6);
  s += `<path d="M0 410 Q210 300 430 362 Q650 286 870 352 Q1050 300 1200 340 V600 H0Z" fill="#bfe79a"/>`;
  s += `<path d="M0 480 Q300 404 600 452 T1200 444 V640 H0Z" fill="#98d672"/>`;
  for (let i = 0; i < 5; i++) s += `<path d="M${-40 + i * 40} ${500 + i * 22} Q${400} ${440 + i * 18} ${820} ${476 + i * 20} T${1260} ${468 + i * 20}" fill="none" stroke="#83c65e" stroke-width="7" opacity=".7"/>`;
  // 풍차
  s += `<path d="M884 336 L916 336 L934 446 L866 446Z" ${A('#fffdf6')}/><rect x="890" y="404" width="20" height="42" ${A('#8a5a2b', 4)}/>`;
  [20, 110, 200, 290].forEach(a => { s += `<g transform="translate(900 334) rotate(${a})"><rect x="6" y="-11" width="92" height="22" ${A('#fffdf6', 4)}/><path d="M30 -11 V11 M54 -11 V11 M78 -11 V11" stroke="#c9b89a" stroke-width="3"/></g>`; });
  s += `<circle cx="900" cy="334" r="11" ${A('#e8402a', 4)}/>`;
  // 땅
  s += `<path d="M0 560 Q400 520 800 560 T1200 545 V900 H0Z" fill="url(#grass)"/>`;
  for (let i = 0; i < 70; i++) { const x = r() * W, y = 600 + r() * 290; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(3 + r() * 3).toFixed(1)}" fill="${['#fff', '#ffe066', '#ff9cc0'][i % 3]}" opacity=".85"/>`; }
  // 헛간 · 사일로
  s += `<rect x="420" y="332" width="84" height="280" ${A('#c9ced6')}/><path d="M420 332 Q462 262 504 332Z" ${A('#8e97aa')}/><path d="M420 392 H504 M420 462 H504 M420 532 H504" stroke="#a8b0bf" stroke-width="5"/>`;
  s += `<rect x="110" y="362" width="300" height="250" ${A('#d7372d')}/>`;
  for (let x = 140; x < 410; x += 30) s += `<path d="M${x} 370 V605" stroke="#b52a22" stroke-width="3"/>`;
  s += `<path d="M86 376 L260 246 L434 376Z" ${A('#7a2a22')}/><path d="M108 368 L260 258 L412 368" stroke="#fff" stroke-width="12" fill="none" stroke-linejoin="round"/><path d="M108 368 L260 258 L412 368" stroke="${O}" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
  s += `<rect x="228" y="292" width="64" height="58" ${A('#fffdf6')}/><path d="M232 342 l12 -22 l10 22 l12 -26 l12 26 l12 -18 l6 18" fill="#ffd23f"/>`;
  const door = b ? '#2f9e4a' : '#fffdf6', xs = b ? '#fffdf6' : '#d7372d';
  s += `<rect x="198" y="468" width="124" height="144" ${A(door)}/><path d="M198 468 L322 612 M322 468 L198 612" stroke="${xs}" stroke-width="12"/><rect x="198" y="468" width="124" height="144" fill="none" stroke="${O}" stroke-width="5"/><path d="M260 468 V612" stroke="${O}" stroke-width="4"/>`;
  // 울타리
  s += `<rect x="520" y="612" width="690" height="16" ${A('#ecd3a6', 4)}/><rect x="520" y="648" width="690" height="16" ${A('#ecd3a6', 4)}/>`;
  for (let x = 530; x < W; x += 74) s += `<path d="M${x} 690 V600 l11 -12 l11 12 V690Z" ${A('#f6e4c2', 4)}/>`;
  // 사과나무
  s += `<path d="M1042 626 L1050 430 L1078 430 L1088 626Z" ${A('#8a5a2b')}/><path d="M1060 520 q-30 -30 -50 -26 M1066 480 q28 -26 46 -22" stroke="${O}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M1060 520 q-30 -30 -50 -26 M1066 480 q28 -26 46 -22" stroke="#8a5a2b" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  s += blob([[1062, 350, 108], [990, 404, 72], [1134, 404, 72], [1010, 300, 60], [1112, 296, 62]], '#3aa346');
  s += `<path d="M990 330 q40 -40 90 -30 M1030 420 q50 -20 100 4" stroke="#55c060" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>`;
  [[1010, 345], [1080, 300], [1122, 382], [1040, 420], ...(b ? [] : [FARM.apple])].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="17" ${A('#ff3b30', 4)}/><circle cx="${x - 6}" cy="${y - 6}" r="5" fill="#fff" opacity=".7"/><path d="M${x} ${y - 16} q2 -10 8 -12" stroke="${O}" stroke-width="4" fill="none"/>`; });
  // 트랙터
  const tc = b ? '#2f6fe4' : '#e8402a', [tx, ty] = FARM.tractor;
  s += shade(tx, ty + 112, 160, 16) + `<rect x="${tx - 92}" y="${ty - 102}" width="96" height="96" rx="10" ${A(tc)}/><rect x="${tx - 78}" y="${ty - 88}" width="68" height="50" rx="6" ${A('#cfefff', 4)}/><path d="M${tx - 70} ${ty - 46} l20 -34" stroke="#fff" stroke-width="6" opacity=".8"/>`;
  s += `<rect x="${tx - 112}" y="${ty - 10}" width="236" height="62" rx="12" ${A(tc)}/><rect x="${tx}" y="${ty - 38}" width="128" height="60" rx="12" ${A(tc)}/><rect x="${tx + 70}" y="${ty - 86}" width="14" height="50" ${A('#5a5f7a', 4)}/><path d="M${tx + 18} ${ty - 22} H${tx + 108} M${tx + 18} ${ty - 6} H${tx + 108}" stroke="${O}" stroke-width="4" opacity=".5"/><circle cx="${tx + 128}" cy="${ty - 12}" r="9" ${A('#ffe066', 4)}/>`;
  s += `<circle cx="${tx - 66}" cy="${ty + 56}" r="62" ${A('#3a3350')}/><circle cx="${tx - 66}" cy="${ty + 56}" r="30" ${A('#ffd23f', 4)}/><circle cx="${tx - 66}" cy="${ty + 56}" r="8" fill="${O}"/>`;
  s += `<circle cx="${tx + 84}" cy="${ty + 78}" r="40" ${A('#3a3350')}/><circle cx="${tx + 84}" cy="${ty + 78}" r="18" ${A('#ffd23f', 4)}/>`;
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; s += `<path d="M${(tx - 66 + Math.cos(a) * 52).toFixed(1)} ${(ty + 56 + Math.sin(a) * 52).toFixed(1)} L${(tx - 66 + Math.cos(a) * 64).toFixed(1)} ${(ty + 56 + Math.sin(a) * 64).toFixed(1)}" stroke="${O}" stroke-width="7"/>`; }
  // 소
  s += `<g transform="translate(540 790)">${shade(0, 74, 120, 12)}<rect x="-80" y="20" width="22" height="58" ${A('#fff', 4)}/><rect x="-40" y="22" width="22" height="58" ${A('#fff', 4)}/><rect x="36" y="22" width="22" height="58" ${A('#fff', 4)}/><rect x="70" y="20" width="22" height="58" ${A('#fff', 4)}/><ellipse rx="104" ry="58" ${A('#fffdf6')}/><path d="M-40 -50 q30 10 18 40 q-28 8 -40 -14Z M30 -10 q36 -6 40 26 q-20 22 -44 4Z" fill="${O}"/><path d="M100 -10 q22 0 24 30" stroke="${O}" stroke-width="5" fill="none"/>`;
  s += `<g transform="translate(-110 -36)"><path d="M-26 -30 l-14 -18 M26 -30 l14 -18" stroke="${O}" stroke-width="7" stroke-linecap="round"/><ellipse rx="46" ry="42" ${A('#fffdf6')}/><ellipse cx="-44" cy="-20" rx="18" ry="10" ${A('#fffdf6', 4)}/><ellipse cx="44" cy="-20" rx="18" ry="10" ${A('#fffdf6', 4)}/><ellipse cy="22" rx="34" ry="22" ${A('#ffb3c6', 4)}/><circle cx="-10" cy="22" r="4" fill="${O}"/><circle cx="10" cy="22" r="4" fill="${O}"/><circle cx="-16" cy="-12" r="6" fill="${O}"/><circle cx="16" cy="-12" r="6" fill="${O}"/></g></g>`;
  // 양
  if (!b) { const [x, y] = FARM.sheep; s += `<g transform="translate(${x} ${y})">${shade(0, 66, 90, 10)}<rect x="-50" y="20" width="16" height="44" ${A('#3a3350', 4)}/><rect x="34" y="20" width="16" height="44" ${A('#3a3350', 4)}/>${blob([[-50, 0, 34], [-14, -22, 38], [26, -16, 36], [52, 6, 30], [10, 18, 36], [-34, 22, 30]], '#ffffff')}<g transform="translate(-74 -8)"><ellipse rx="28" ry="34" ${A('#3a3350')}/><ellipse cx="-26" cy="-14" rx="14" ry="8" ${A('#3a3350', 4)}/><circle cx="-10" cy="-6" r="5" fill="#fff"/><circle cx="8" cy="-6" r="5" fill="#fff"/><path d="M-6 16 q6 5 12 0" stroke="#fff" stroke-width="3" fill="none"/></g></g>`; }
  // 연못 · 오리
  s += `<ellipse cx="1010" cy="812" rx="180" ry="58" ${A('url(#pond)')}/><path d="M900 820 q20 -6 40 0 M1040 832 q20 -6 40 0" stroke="#d9f4ff" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const duck = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="6" rx="32" ry="18" ${A('#ffd23f', 4)}/><circle cx="24" cy="-16" r="15" ${A('#ffd23f', 4)}/><path d="M36 -16 l16 4 l-16 5Z" ${A('#ff8a3d', 3)}/><circle cx="27" cy="-19" r="3" fill="${O}"/><path d="M-10 0 q10 -8 20 2" stroke="#e6b400" stroke-width="4" fill="none"/></g>`;
  s += duck(940, 790) + duck(1010, 812) + (b ? '' : duck(...FARM.duck));
  // 해바라기
  for (const [x, h] of [[46, 210], [96, 170]]) { s += `<path d="M${x} 900 V${900 - h}" stroke="${O}" stroke-width="12"/><path d="M${x} 900 V${900 - h}" stroke="#3aa346" stroke-width="6"/><path d="M${x} ${960 - h} q-30 -10 -36 -30 q26 0 36 30Z" ${A('#3aa346', 4)}/>`; for (let k = 0; k < 12; k++) s += `<ellipse cx="${x}" cy="${900 - h - 26}" rx="9" ry="22" transform="rotate(${k * 30} ${x} ${900 - h})" ${A('#ffcf3f', 3)}/>`; s += `<circle cx="${x}" cy="${900 - h}" r="18" ${A('#8a5a2b', 4)}/>`; }
  return s;
}

/* ---------- 3. 바닷속 ---------- */
const SEA = { turtle: [420, 330], jelly: [800, 240], chest: [600, 755], fish: [272, 560], horse: [1110, 390] };
function sea(b) {
  const r = rng(37);
  let s = `<defs>${lin('w', '#46c6f0', '#0a3c7c')}${lin('sand', '#f6d995', '#d8b066')}${lin('bell', '#ffc2e6', '#ff7cc2')}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#w)"/>`;
  s += `<path d="M120 0 H230 L90 900 H-60Z M480 0 H560 L470 900 H330Z M820 0 H900 L1040 900 H880Z" fill="#fff" opacity=".07"/>`;
  s += `<path d="M760 250 Q840 196 980 214 Q1060 222 1100 250 L1150 216 L1146 286 L1100 262 Q1040 300 930 296 Q820 296 760 250Z" fill="#1b5d9c" opacity=".5"/>`;
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * 700, q = 4 + r() * 10; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${q.toFixed(1)}" fill="none" stroke="#d6f6ff" stroke-width="3" opacity=".7"/>`; }
  s += `<path d="M0 768 Q300 722 600 758 T1200 748 V900 H0Z" fill="url(#sand)"/>`;
  for (let i = 0; i < 50; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(780 + r() * 115).toFixed(0)}" r="${(2 + r() * 3).toFixed(1)}" fill="#b98f4a" opacity=".45"/>`;
  // 해초
  for (const [x, h, c] of [[40, 300, '#2fbf71'], [345, 220, '#27a862'], [470, 180, '#2fbf71'], [760, 240, '#27a862'], [880, 170, '#2fbf71'], [1170, 280, '#27a862']]) s += `<path d="M${x - 12} 860 Q${x - 40} ${860 - h / 2} ${x} ${860 - h} Q${x + 14} ${860 - h / 2} ${x + 12} 860Z" ${A(c, 4)}/>`;
  // 왼쪽 산호
  const br = 'M150 870 L150 720 L108 650 M150 772 L202 688 L222 622 M150 720 L174 640 M202 688 L248 670';
  s += `<path d="${br}" stroke="${O}" stroke-width="38" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${br}" stroke="#ff7aa0" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<ellipse cx="292" cy="826" rx="76" ry="48" ${A('#ffb15c')}/><path d="M232 826 q20 -26 40 0 t40 0 t40 0 M246 806 q18 -18 36 0 t36 0 t30 0" stroke="#e08a2e" stroke-width="5" fill="none"/>`;
  // 오른쪽 산호
  s += `<path d="M1080 860 L1000 700 Q1080 650 1160 700Z" ${A('#b06ee8')}/><path d="M1080 860 L1030 712 M1080 860 L1080 690 M1080 860 L1130 712" stroke="#d6a8ff" stroke-width="6"/>`;
  for (const [x, h] of [[930, 90], [962, 120], [994, 74]]) s += `<rect x="${x - 14}" y="${860 - h}" width="28" height="${h}" rx="14" ${A('#ff8a3d', 4)}/><ellipse cx="${x}" cy="${862 - h}" rx="10" ry="5" fill="${O}"/>`;
  // 거북
  const [tx, ty] = SEA.turtle, shell = b ? '#f2a03d' : '#3f9e5a', light = b ? '#ffc977' : '#6cc985';
  s += `<g transform="translate(${tx} ${ty})"><ellipse cx="-70" cy="52" rx="44" ry="20" transform="rotate(30 -70 52)" ${A('#8fd89a')}/><ellipse cx="60" cy="58" rx="52" ry="22" transform="rotate(-24 60 58)" ${A('#8fd89a')}/><ellipse cx="-62" cy="-48" rx="40" ry="18" transform="rotate(-30 -62 -48)" ${A('#8fd89a')}/><ellipse cx="66" cy="-56" rx="58" ry="22" transform="rotate(24 66 -56)" ${A('#8fd89a')}/><path d="M-104 0 l-30 -8 l4 16Z" ${A('#8fd89a', 4)}/>`;
  s += `<ellipse rx="108" ry="74" ${A(shell)}/><path d="M-30 -24 L30 -24 L48 8 L28 40 L-28 40 L-48 8Z" fill="${light}" stroke="${O}" stroke-width="4"/><path d="M-30 -24 L-62 -50 M30 -24 L62 -50 M48 8 L104 8 M-48 8 L-104 8 M28 40 L52 66 M-28 40 L-52 66" stroke="${O}" stroke-width="4"/>`;
  s += `<circle cx="138" cy="-6" r="38" ${A('#8fd89a')}/><circle cx="150" cy="-16" r="10" fill="#fff"/><circle cx="153" cy="-16" r="5" fill="${O}"/><path d="M146 10 q12 6 22 -2" stroke="${O}" stroke-width="4" fill="none"/><circle cx="132" cy="6" r="7" fill="#ff9cc0" opacity=".7"/></g>`;
  // 해파리
  if (!b) { const [jx, jy] = SEA.jelly; s += `<g transform="translate(${jx} ${jy})"><path d="M-40 30 q-12 40 6 80 M-14 34 q14 40 -4 90 M12 34 q-14 40 6 84 M38 30 q12 40 -4 74" stroke="${O}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-40 30 q-12 40 6 80 M-14 34 q14 40 -4 90 M12 34 q-14 40 6 84 M38 30 q12 40 -4 74" stroke="#ffb0dc" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-66 30 Q-66 -70 0 -70 Q66 -70 66 30 Q44 18 22 32 Q0 18 -22 32 Q-44 18 -66 30Z" ${A('url(#bell)')}/><ellipse cx="-26" cy="-38" rx="16" ry="9" fill="#fff" opacity=".6"/><circle cx="-18" cy="-4" r="6" fill="${O}"/><circle cx="18" cy="-4" r="6" fill="${O}"/><path d="M-8 10 q8 6 16 0" stroke="${O}" stroke-width="4" fill="none"/></g>`; }
  // 물고기 떼
  s += fish(190, 515, 0.8, '#ff8a3d', '#fff') + fish(180, 610, 0.75, '#ff8a3d', '#fff') + (b ? '' : fish(...SEA.fish, 0.8, '#ff8a3d', '#fff'));
  s += fish(700, 480, 1.35, '#ffd23f', '#2f6fe4', true);
  // 문어
  s += `<g transform="translate(1000 640)"><path d="M-50 20 q-30 50 -60 40 M-24 30 q-14 56 -40 70 M4 32 q0 56 16 74 M30 28 q24 50 54 52 M50 16 q40 30 64 14" stroke="${O}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M-50 20 q-30 50 -60 40 M-24 30 q-14 56 -40 70 M4 32 q0 56 16 74 M30 28 q24 50 54 52 M50 16 q40 30 64 14" stroke="#a46ad8" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-62 26 Q-74 -80 0 -82 Q74 -80 62 26Z" ${A('#a46ad8')}/><circle cx="-22" cy="-18" r="13" ${A('#fff', 4)}/><circle cx="22" cy="-18" r="13" ${A('#fff', 4)}/><circle cx="-20" cy="-16" r="6" fill="${O}"/><circle cx="24" cy="-16" r="6" fill="${O}"/><path d="M-8 8 q8 8 16 0" stroke="${O}" stroke-width="4" fill="none"/><ellipse cx="-30" cy="-56" rx="14" ry="8" fill="#c9a0f0"/></g>`;
  // 보물 상자
  const [cx, cy] = SEA.chest, cc = b ? '#1f9e9a' : '#9a5a2b', cd = b ? '#137a77' : '#6b3a1c';
  s += shade(cx, cy + 74, 110, 12) + `<circle cx="${cx + 96}" cy="${cy + 62}" r="14" ${A('#ffd23f', 4)}/><circle cx="${cx + 120}" cy="${cy + 66}" r="12" ${A('#ffd23f', 4)}/><circle cx="${cx + 108}" cy="${cy + 46}" r="12" ${A('#ffd23f', 4)}/>`;
  s += `<rect x="${cx - 72}" y="${cy - 14}" width="144" height="86" ${A(cc)}/><path d="M${cx - 72} ${cy - 10} Q${cx} ${cy - 74} ${cx + 72} ${cy - 10}Z" ${A(cd)}/><rect x="${cx - 72}" y="${cy - 16}" width="144" height="14" ${A('#ffd23f', 4)}/><rect x="${cx - 52}" y="${cy - 60}" width="16" height="132" fill="#ffd23f" opacity=".9"/><rect x="${cx + 36}" y="${cy - 60}" width="16" height="132" fill="#ffd23f" opacity=".9"/><rect x="${cx - 13}" y="${cy - 4}" width="26" height="30" rx="4" ${A('#ffd23f', 4)}/><circle cx="${cx}" cy="${cy + 8}" r="4" fill="${O}"/>`;
  // 해마
  const [hx, hy] = SEA.horse, hc = b ? '#ff8fc4' : '#ffd23f';
  s += `<g transform="translate(${hx} ${hy})"><path d="M-6 -60 Q30 -70 34 -40 L60 -36 L58 -24 L30 -24 Q20 0 26 30 Q34 70 6 90 Q-22 104 -24 80 Q-26 64 -6 66 Q8 66 0 40 Q-14 14 -18 -10 Q-26 -50 -6 -60Z" ${A(hc)}/><path d="M-16 -30 q-16 4 -20 18 q12 0 18 -6 M-20 6 q-16 4 -18 16 q12 0 16 -6" ${A(hc, 4)}/><circle cx="12" cy="-44" r="6" fill="${O}"/><path d="M4 -10 h16 M6 10 h16 M10 30 h16" stroke="${O}" stroke-width="3" opacity=".5"/></g>`;
  s += `<path d="${pts(400, 840, 32, 14)}" ${A('#ff6f61', 4)}/>`;
  return s;
}

/* ---------- 4. 우주 ---------- */
const SPACE = { ring: [980, 210], ufo: [300, 345], comet: [450, 118], win: [620, 360], alien: [950, 706] };
function space(b) {
  const r = rng(53);
  let s = `<defs><radialGradient id="bg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#3b2f86"/><stop offset="1" stop-color="#0a0a26"/></radialGradient><filter id="bl"><feGaussianBlur stdDeviation="40"/></filter>${lin('pl', '#ffb36b', '#f2742d')}${lin('bp', '#7fe0ff', '#2f8fd8')}${lin('glass', '#d6f4ff', '#7fc8f0')}${lin('tail', '#ffffff', '#ffffff', 1, 0)}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#bg)"/><ellipse cx="300" cy="300" rx="260" ry="160" fill="#ff6fb5" opacity=".22" filter="url(#bl)"/><ellipse cx="900" cy="520" rx="300" ry="170" fill="#4cc9f0" opacity=".18" filter="url(#bl)"/>`;
  for (let i = 0; i < 150; i++) { const x = r() * W, y = r() * 720, q = 0.8 + r() * 2.4; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${q.toFixed(1)}" fill="#fff" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`; }
  for (let i = 0; i < 10; i++) { const x = r() * W, y = r() * 650; s += `<path d="${pts(x, y, 12, 3, 4, 0)}" fill="#fff6c4"/>`; }
  // 별똥별
  if (!b) { const [cx, cy] = SPACE.comet; s += `<path d="M${cx - 170} ${cy - 60} L${cx} ${cy - 14} L${cx} ${cy + 14}Z" fill="#fff" opacity=".35"/><path d="M${cx - 120} ${cy - 34} L${cx} ${cy - 8} L${cx} ${cy + 8}Z" fill="#fff6c4" opacity=".7"/><circle cx="${cx}" cy="${cy}" r="22" fill="#fff6c4" opacity=".5"/><path d="${pts(cx, cy, 20, 9)}" fill="#fff6c4"/>`; }
  // 파란 행성
  s += `<circle cx="200" cy="168" r="62" ${A('url(#bp)')}/><circle cx="180" cy="150" r="12" fill="#2f8fd8" opacity=".6"/><circle cx="222" cy="190" r="16" fill="#2f8fd8" opacity=".6"/><circle cx="214" cy="140" r="7" fill="#2f8fd8" opacity=".6"/><path d="M160 130 q20 -20 46 -18" stroke="#d6f6ff" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  // 고리 행성
  const [px, py] = SPACE.ring;
  if (!b) s += `<path d="M${px - 160} ${py + 10} A160 40 -14 0 1 ${px + 160} ${py - 10}" fill="none" stroke="${O}" stroke-width="26"/><path d="M${px - 160} ${py + 10} A160 40 -14 0 1 ${px + 160} ${py - 10}" fill="none" stroke="#ffd23f" stroke-width="16"/>`;
  s += `<circle cx="${px}" cy="${py}" r="92" ${A('url(#pl)')}/><path d="M${px - 88} ${py - 24} Q${px} ${py - 44} ${px + 88} ${py - 26} M${px - 90} ${py + 20} Q${px} ${py} ${px + 90} ${py + 18}" stroke="#e0601f" stroke-width="12" fill="none" opacity=".8"/><ellipse cx="${px - 36}" cy="${py - 50}" rx="22" ry="10" fill="#ffd9a8" opacity=".8"/>`;
  if (!b) s += `<path d="M${px - 160} ${py + 10} A160 40 -14 0 0 ${px + 160} ${py - 10}" fill="none" stroke="${O}" stroke-width="26"/><path d="M${px - 160} ${py + 10} A160 40 -14 0 0 ${px + 160} ${py - 10}" fill="none" stroke="#ffd23f" stroke-width="16"/><path d="M${px - 140} ${py + 34} A160 40 -14 0 0 ${px + 40} ${py + 30}" fill="none" stroke="#fff3a6" stroke-width="5"/>`;
  // 땅
  s += `<path d="M0 722 Q300 650 600 702 T1200 692 V900 H0Z" ${A('#b8b4cc')}/>`;
  for (const [x, y, rx] of [[120, 800, 50], [460, 760, 34], [700, 840, 60], [1100, 780, 40], [880, 860, 28]]) s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.34}" fill="#9d98b4" stroke="${O}" stroke-width="3"/>`;
  // 기지
  s += `<rect x="150" y="700" width="200" height="40" rx="10" ${A('#e6e8f0')}/><path d="M170 702 A80 80 0 0 1 330 702Z" ${A('url(#glass)')}/><path d="M196 680 q20 -36 60 -44" stroke="#fff" stroke-width="8" fill="none" opacity=".8" stroke-linecap="round"/><path d="M380 740 V630" stroke="${O}" stroke-width="5"/><path d="M382 632 h50 v30 h-50Z" ${A('#ff4a2a', 4)}/><path d="${pts(407, 647, 9, 4)}" fill="#fff"/>`;
  // UFO
  if (!b) { const [ux, uy] = SPACE.ufo; s += `<g transform="translate(${ux} ${uy})"><path d="M-60 26 L-110 150 H110 L60 26Z" fill="#c9ff8a" opacity=".22"/><path d="M-50 -6 A50 46 0 0 1 50 -6Z" ${A('url(#glass)')}/><ellipse cy="8" rx="118" ry="30" ${A('#a9b1c6')}/><ellipse cy="0" rx="80" ry="12" fill="#cfd5e3"/>${[-80, -40, 0, 40, 80].map((x, i) => `<circle cx="${x}" cy="16" r="9" ${A(['#ffd23f', '#ff4a2a', '#4cc9f0', '#2fbf71', '#ff8fc4'][i], 3)}/>`).join('')}</g>`; }
  // 로켓
  const [wx, wy] = SPACE.win;
  s += `<path d="M596 540 Q620 640 620 660 Q620 640 644 540Z" ${A('#ffb400', 4)}/><path d="M606 540 Q620 600 620 612 Q620 600 634 540Z" fill="#ff4a2a"/>`;
  s += `<path d="M576 470 L528 548 L578 534Z M664 470 L712 548 L662 534Z" ${A('#ff4a2a')}/><path d="M620 226 C684 300 684 470 668 542 H572 C556 470 556 300 620 226Z" ${A('#f6f6fb')}/><path d="M620 226 C646 254 662 280 670 310 H570 C578 280 594 254 620 226Z" ${A('#ff4a2a')}/><path d="M582 500 V540 M658 500 V540" stroke="#c9cce0" stroke-width="5"/><path d="M590 330 Q586 420 596 520" stroke="#fff" stroke-width="10" fill="none" opacity=".9" stroke-linecap="round"/>`;
  s += `<circle cx="${wx}" cy="${wy}" r="38" ${A('#9aa3b5')}/><circle cx="${wx}" cy="${wy}" r="26" ${A(b ? '#ffd23f' : '#4cc9f0', 4)}/><path d="M${wx - 12} ${wy - 10} q8 -10 20 -8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  // 우주인
  s += `<g transform="translate(870 470) rotate(-12)"><rect x="-44" y="-12" width="88" height="96" rx="30" ${A('#c9cfe0')}/><rect x="-38" y="-6" width="76" height="96" rx="28" ${A('#fbfbff')}/><rect x="-20" y="18" width="40" height="28" rx="6" ${A('#4cc9f0', 4)}/><circle cx="-8" cy="32" r="5" fill="#ff4a2a"/><circle cx="8" cy="32" r="5" fill="#ffd23f"/><path d="M-36 10 Q-76 0 -84 -40" stroke="${O}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M-36 10 Q-76 0 -84 -40" stroke="#fbfbff" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="-86" cy="-44" r="15" ${A('#ff8a3d', 4)}/><path d="M36 14 Q66 40 66 70" stroke="${O}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M36 14 Q66 40 66 70" stroke="#fbfbff" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M-20 86 v40 M20 86 v40" stroke="${O}" stroke-width="32" stroke-linecap="round"/><path d="M-20 86 v40 M20 86 v40" stroke="#fbfbff" stroke-width="22" stroke-linecap="round"/><circle cy="-56" r="54" ${A('#fbfbff')}/><ellipse cy="-54" rx="40" ry="34" ${A('#ffb84d', 4)}/><path d="M-24 -66 q14 -16 34 -14" stroke="#fff3d6" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
  // 외계인
  const [ax, ay] = SPACE.alien;
  s += `<g transform="translate(${ax} ${ay})">${shade(0, 86, 70, 10)}<path d="M-20 -46 L-34 -86 M20 -46 L34 -86" stroke="${O}" stroke-width="6"/><circle cx="-34" cy="-88" r="10" ${A('#ffd23f', 4)}/><circle cx="34" cy="-88" r="10" ${A('#ffd23f', 4)}/><path d="M-50 84 Q-56 20 -40 -10 Q-34 -50 0 -52 Q34 -50 40 -10 Q56 20 50 84Z" ${A('#4fd17a')}/><path d="M-48 30 q-26 4 -34 30 M48 30 q26 4 34 30" stroke="${O}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M-48 30 q-26 4 -34 30 M48 30 q26 4 34 30" stroke="#4fd17a" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  s += b ? `<circle cx="0" cy="-8" r="24" ${A('#fff', 4)}/><circle cx="2" cy="-6" r="11" fill="${O}"/>` : `<circle cx="-18" cy="-10" r="17" ${A('#fff', 4)}/><circle cx="18" cy="-10" r="17" ${A('#fff', 4)}/><circle cx="-16" cy="-8" r="8" fill="${O}"/><circle cx="20" cy="-8" r="8" fill="${O}"/>`;
  s += `<path d="M-16 28 q16 14 32 0" stroke="${O}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  return s;
}

/* ---------- 5. 생일 파티 ---------- */
const PARTY = { balloon: [960, 260], candle: [648, 318], ribbon: [236, 690], cat: [1010, 742], clock: [450, 200] };
function party(b) {
  const r = rng(71);
  let s = `<defs>${lin('wall', '#ffe6ee', '#ffd3e0')}${lin('floor', '#dca56b', '#b77d46')}${lin('sky', '#8fdcff', '#d9f4ff')}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#wall)"/>`;
  for (let y = 40; y < 680; y += 70) for (let x = (y / 70) % 2 ? 35 : 0; x < W; x += 70) s += `<circle cx="${x}" cy="${y}" r="7" fill="#fff" opacity=".6"/>`;
  s += `<rect y="660" width="${W}" height="26" ${A('#fffdf6', 4)}/><rect y="686" width="${W}" height="214" fill="url(#floor)"/>`;
  for (let y = 720; y < H; y += 46) s += `<path d="M0 ${y} H${W}" stroke="#a86f3c" stroke-width="3" opacity=".6"/>`;
  s += `<ellipse cx="600" cy="826" rx="380" ry="58" ${A('#7fd1c4')}/><ellipse cx="600" cy="826" rx="320" ry="40" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="18 14"/>`;
  // 창문
  s += `<rect x="60" y="150" width="232" height="250" ${A('url(#sky)')}/>${cloud(140, 230, 0.5)}<circle cx="240" cy="200" r="26" fill="#ffd23f"/><path d="M176 150 V400 M60 276 H292" stroke="#fffdf6" stroke-width="14"/><rect x="60" y="150" width="232" height="250" fill="none" stroke="${O}" stroke-width="5"/><rect x="48" y="398" width="256" height="18" rx="6" ${A('#fffdf6', 4)}/>`;
  s += `<path d="M36 136 Q70 270 46 420 H92 Q100 280 96 136Z M316 136 Q282 270 306 420 H260 Q252 280 256 136Z" ${A('#ff8fb3')}/><rect x="28" y="124" width="296" height="16" rx="8" ${A('#c97ba0', 4)}/>`;
  // 시계
  const [kx, ky] = PARTY.clock;
  s += `<circle cx="${kx}" cy="${ky}" r="62" ${A('#4cc9f0')}/><circle cx="${kx}" cy="${ky}" r="48" ${A('#fffdf6', 4)}/>`;
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s += `<circle cx="${(kx + Math.cos(a) * 38).toFixed(1)}" cy="${(ky + Math.sin(a) * 38).toFixed(1)}" r="${k % 3 ? 2.5 : 4.5}" fill="${O}"/>`; }
  s += `<path d="M${kx} ${ky} V${ky - 32}" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${kx} ${ky} H${b ? kx - 24 : kx + 24}" stroke="#ff4a2a" stroke-width="8" stroke-linecap="round"/><circle cx="${kx}" cy="${ky}" r="6" fill="${O}"/>`;
  // 액자
  s += `<rect x="720" y="130" width="170" height="124" ${A('#c98a4a')}/><rect x="736" y="146" width="138" height="92" fill="#bfe8ff"/><path d="M736 238 L786 180 L816 212 L840 190 L874 238Z" fill="#5bb866" stroke="${O}" stroke-width="3"/><circle cx="846" cy="168" r="11" fill="#ffd23f"/>`;
  // 가랜드
  const gy = x => 30 + 70 * Math.sin(Math.PI * x / W), cols = ['#ff4a2a', '#ffd23f', '#2fbf71', '#4cc9f0', '#9b5de5', '#ff8fb3'];
  s += `<polyline points="${Array.from({ length: 61 }, (_, i) => `${i * 20},${gy(i * 20).toFixed(1)}`).join(' ')}" fill="none" stroke="${O}" stroke-width="4"/>`;
  for (let i = 0; i < 13; i++) { const x = 50 + i * 92, y = gy(x); s += `<path d="M${x - 30} ${y.toFixed(1)} L${x + 30} ${y.toFixed(1)} L${x} ${(y + 52).toFixed(1)}Z" ${A(cols[i % 6], 4)}/>`; }
  // 풍선
  const bal = (x, y, c, rx = 62) => `<path d="M${x} ${y + rx * 1.2} Q${x - 20} ${y + 200} ${1060} 600" fill="none" stroke="${O}" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 1.2}" ${A(c)}/><path d="M${x - 9} ${y + rx * 1.2 + 2} h18 l-9 14Z" ${A(c, 3)}/><ellipse cx="${x - rx * 0.35}" cy="${y - rx * 0.45}" rx="${rx * 0.16}" ry="${rx * 0.28}" fill="#fff" opacity=".6" transform="rotate(-20 ${x - rx * 0.35} ${y - rx * 0.45})"/>`;
  s += bal(1080, 220, '#4cc9f0') + bal(1150, 330, '#ffd23f', 52) + bal(...PARTY.balloon, b ? '#2fbf71' : '#ff4a2a', 66);
  // 테이블 · 케이크
  s += `<rect x="400" y="560" width="16" height="130" ${A('#a86f3c', 4)}/><rect x="784" y="560" width="16" height="130" ${A('#a86f3c', 4)}/>`;
  s += `<path d="M370 520 H830 V600 q-23 22 -46 0 q-23 22 -46 0 q-23 22 -46 0 q-23 22 -46 0 q-23 22 -46 0 q-23 22 -46 0 q-23 22 -46 0 q-23 22 -46 0 q-23 22 -46 0 q-23 22 -46 0Z" ${A('#8ad3ff')}/><rect x="364" y="510" width="472" height="20" rx="8" ${A('#fffdf6', 4)}/>`;
  s += `<ellipse cx="600" cy="512" rx="150" ry="18" ${A('#fffdf6', 4)}/><rect x="490" y="410" width="220" height="100" rx="14" ${A('#ff9cc0')}/><rect x="540" y="340" width="120" height="76" rx="12" ${A('#fff2a8')}/>`;
  s += `<path d="M490 432 q14 22 28 0 q14 22 28 0 q14 22 28 0 q14 22 28 0 q14 22 28 0 q14 22 28 0 q14 22 28 0 q14 22 26 0 V418 Q490 408 504 410 H696 Q710 410 710 424Z" fill="#fff"/><path d="M540 356 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 V350 Q540 340 552 340 H648 Q660 340 660 352Z" fill="#fff"/>`;
  for (let i = 0; i < 18; i++) { const x = 505 + r() * 190, y = 455 + r() * 45; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4" fill="${cols[i % 6]}"/>`; }
  for (const x of [552, 584, 616, ...(b ? [] : [PARTY.candle[0]])]) s += `<rect x="${x - 7}" y="292" width="14" height="50" rx="4" ${A('#4cc9f0', 4)}/><path d="M${x - 7} 306 l14 -8 M${x - 7} 322 l14 -8" stroke="#fff" stroke-width="4"/><path d="M${x} 254 Q${x + 12} 272 ${x} 286 Q${x - 12} 272 ${x} 254Z" ${A('#ffb400', 3)}/><path d="M${x} 266 Q${x + 5} 276 ${x} 282 Q${x - 5} 276 ${x} 266Z" fill="#fff3a6"/>`;
  // 컵케이크
  for (const x of [436, 764]) s += `<path d="M${x - 30} 474 L${x - 24} 512 H${x + 24} L${x + 30} 474Z" ${A('#9b5de5', 4)}/><path d="M${x - 36} 476 Q${x - 34} 440 ${x} 436 Q${x + 34} 440 ${x + 36} 476Z" ${A('#fff', 4)}/><circle cx="${x}" cy="432" r="9" ${A('#ff3b30', 3)}/>`;
  // 선물
  const [gx0, gy0] = PARTY.ribbon, rc = b ? '#ff4a2a' : '#ffd23f';
  s += shade(250, 790, 140, 14) + `<rect x="${gx0 - 86}" y="${gy0 - 50}" width="172" height="136" ${A('#9b5de5')}/><rect x="${gx0 - 94}" y="${gy0 - 70}" width="188" height="30" ${A('#8446d0')}/><rect x="${gx0 - 12}" y="${gy0 - 70}" width="24" height="156" ${A(rc, 4)}/><path d="M${gx0} ${gy0 - 70} q-56 -50 -60 -4Z M${gx0} ${gy0 - 70} q56 -50 60 -4Z" ${A(rc, 4)}/>`;
  s += `<rect x="330" y="718" width="96" height="76" ${A('#2fbf71')}/><rect x="370" y="718" width="16" height="76" fill="#ff8fb3"/><rect x="330" y="746" width="96" height="16" fill="#ff8fb3"/><rect x="330" y="718" width="96" height="76" fill="none" stroke="${O}" stroke-width="5"/>`;
  // 고깔모자 (바닥)
  s += `<path d="M760 790 L800 690 L840 790Z" ${A('#ffd23f')}/><path d="M772 760 L828 760 M786 726 L814 726" stroke="#ff4a2a" stroke-width="8"/><circle cx="800" cy="688" r="11" ${A('#ff8fb3', 4)}/>`;
  // 고양이
  if (!b) { const [cx, cy] = PARTY.cat; s += `<g transform="translate(${cx} ${cy})">${shade(0, 84, 80, 10)}<path d="M50 70 Q120 60 100 -10 Q96 -30 84 -20 Q100 40 40 50Z" ${A('#ff9d3d')}/><path d="M-56 84 Q-66 0 -30 -26 H30 Q66 0 56 84Z" ${A('#ff9d3d')}/><path d="M-40 30 q16 -6 24 4 M40 30 q-16 -6 -24 4 M-30 60 q14 -6 22 4" stroke="#e07a1e" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cy="50" rx="26" ry="30" fill="#ffe1bf"/><ellipse cx="-20" cy="80" rx="18" ry="10" ${A('#ffe1bf', 4)}/><ellipse cx="20" cy="80" rx="18" ry="10" ${A('#ffe1bf', 4)}/>`;
    s += `<g transform="translate(0 -60)"><path d="M-46 -20 L-40 -70 L-8 -40Z M46 -20 L40 -70 L8 -40Z" ${A('#ff9d3d')}/><path d="M-38 -32 L-36 -56 L-20 -40Z M38 -32 L36 -56 L20 -40Z" fill="#ffb8c9"/><ellipse rx="56" ry="46" ${A('#ff9d3d')}/><path d="M-10 -44 l4 16 M10 -44 l-4 16 M0 -46 v16" stroke="#e07a1e" stroke-width="6" stroke-linecap="round"/><circle cx="-20" cy="-4" r="8" fill="${O}"/><circle cx="20" cy="-4" r="8" fill="${O}"/><circle cx="-17" cy="-7" r="3" fill="#fff"/><circle cx="23" cy="-7" r="3" fill="#fff"/><path d="M-6 12 l6 6 l6 -6Z" fill="#ff7aa0"/><path d="M0 18 q-8 10 -16 4 M0 18 q8 10 16 4" stroke="${O}" stroke-width="3" fill="none"/><path d="M-28 14 h-30 M-28 22 l-28 8 M28 14 h30 M28 22 l28 8" stroke="${O}" stroke-width="3"/></g></g>`; }
  for (let i = 0; i < 40; i++) { const x = r() * W, y = 700 + r() * 190; s += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="12" height="6" rx="2" fill="${cols[i % 6]}" transform="rotate(${(r() * 160 - 80).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }
  return s;
}

/* ---------- 만들기 ---------- */
const D = (o, k, r, label, easy = false) => ({ x: o[k][0], y: o[k][1], r, label, easy });
const SCENES = [
  { id: 'beach', name: '바닷가', draw: beach, diffs: [D(BEACH, 'lh', 100, '등대 줄무늬', true), D(BEACH, 'sail', 85, '돛 색깔', true), D(BEACH, 'ball', 62, '비치볼', true), D(BEACH, 'gull', 52, '갈매기'), D(BEACH, 'shell', 45, '조개')] },
  { id: 'farm', name: '농장', draw: farm, diffs: [D(FARM, 'door', 95, '헛간 문 색깔', true), D(FARM, 'tractor', 125, '트랙터 색깔', true), D(FARM, 'sheep', 92, '양', true), D(FARM, 'apple', 42, '사과'), D(FARM, 'duck', 48, '오리')] },
  { id: 'sea', name: '바닷속', draw: sea, diffs: [D(SEA, 'turtle', 120, '거북 등껍질 색깔', true), D(SEA, 'jelly', 100, '해파리', true), D(SEA, 'chest', 95, '보물 상자 색깔', true), D(SEA, 'fish', 52, '물고기'), D(SEA, 'horse', 80, '해마 색깔')] },
  { id: 'space', name: '우주', draw: space, diffs: [D(SPACE, 'ring', 165, '행성 고리', true), D(SPACE, 'ufo', 120, '비행접시', true), D(SPACE, 'comet', 90, '별똥별', true), D(SPACE, 'win', 50, '로켓 창문 색깔'), D(SPACE, 'alien', 52, '외계인 눈')] },
  { id: 'party', name: '생일 파티', draw: party, diffs: [D(PARTY, 'balloon', 92, '풍선 색깔', true), D(PARTY, 'cat', 110, '고양이', true), D(PARTY, 'ribbon', 100, '리본 색깔', true), D(PARTY, 'candle', 42, '촛불'), D(PARTY, 'clock', 62, '시계 바늘')] },
];

fs.mkdirSync(path.join(root, 'img'), { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'img'))) if (f.endsWith('.svg')) fs.unlinkSync(path.join(root, 'img', f));
const rounds = SCENES.map(sc => {
  for (const [bb, tag] of [[false, 'a'], [true, 'b']]) fs.writeFileSync(path.join(root, 'img', `${sc.id}_${tag}.svg`), svg(sc.draw(bb)));
  return { id: sc.id, name: sc.name, a: `img/${sc.id}_a.svg`, b: `img/${sc.id}_b.svg`, w: W, h: H, diffs: sc.diffs };
});
fs.writeFileSync(path.join(root, 'data', 'rounds.json'), JSON.stringify({ rounds }, null, 2));
console.log('ok', rounds.map(r => `${r.id}(${r.diffs.filter(d => d.easy).length}/${r.diffs.length})`).join(' '));
