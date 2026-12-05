// 묶음 2: 친구들 (놀이터·공원 소풍·눈 놀이·물놀이·유치원 교실)
// 7살 모드는 6곳, 그중 easy 3곳이 5살 모드. 작은 차이(머리핀·모자·조각 수)를 일부러 섞었다.
import { W, H, O, A, lin, rad, rng, pts, shade, blob, cloud, line2, tree, flower, butterfly, kid, swimmer } from './lib.mjs';

const sun = (x, y, r = 60) => `<circle cx="${x}" cy="${y}" r="${r * 2.8}" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.68}" fill="#ffe98a"/>`;
const GLOW = rad('glow', '#fff7c9', '#fff7c9', 0.95, 0);

/* ---------- 1. 놀이터 ---------- */
const PG = { slide: [352, 520], shirt: [615, 520], bucket: [292, 808], bow: [785, 413], cap: [1117, 552], flag: [190, 148] };
function playground(b) {
  const r = rng(101);
  let s = `<defs>${lin('sky', '#8fdcff', '#e8f8ff')}${lin('grass', '#8fd66b', '#5cb84e')}${lin('mat', '#f6ab78', '#e5845a')}${GLOW}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + sun(1090, 100, 52) + cloud(320, 100, 1) + cloud(720, 70, 0.8);
  const bc = ['#f6d6e6', '#d6e6f6', '#fbe6c2', '#dff3d6', '#e8dcf8'];
  for (let i = 0; i < 8; i++) { const x = i * 160 - 30, w = 130 + r() * 30, h = 130 + r() * 130; s += `<rect x="${x}" y="${440 - h}" width="${w}" height="${h}" ${A(bc[i % 5], 4)}/>`; for (let wy = 440 - h + 18; wy < 420; wy += 34) for (let wx = x + 16; wx < x + w - 20; wx += 30) s += `<rect x="${wx}" y="${wy}" width="16" height="18" fill="#fff" opacity=".85"/>`; }
  for (const x of [40, 230, 470, 700, 930, 1160]) s += tree(x, 455, 0.7, '#4fae4f');
  s += `<rect y="445" width="${W}" height="${H - 445}" fill="url(#grass)"/><rect y="440" width="${W}" height="10" fill="#fff"/>`;
  s += `<ellipse cx="640" cy="660" rx="580" ry="200" ${A('url(#mat)')}/>`;
  for (let i = 0; i < 40; i++) { const x = r() * W, y = 470 + r() * 420; if (Math.hypot((x - 640) / 600, (y - 660) / 215) > 1) s += flower(x, y, ['#ff5fa2', '#fff', '#ffd23f'][i % 3], 0.5); }
  // 미끄럼틀 탑
  s += `<rect x="96" y="270" width="14" height="380" ${A('#6c7bd8', 4)}/><rect x="232" y="270" width="14" height="380" ${A('#6c7bd8', 4)}/>`;
  s += `<path d="M76 280 L171 190 L266 280Z" ${A('#e8402a')}/><path d="M171 190 V128" stroke="${O}" stroke-width="5"/>`;
  if (!b) s += `<path d="M173 130 L210 146 L173 162Z" ${A('#2fbf71', 4)}/>`;
  s += `<rect x="48" y="420" width="10" height="230" ${A('#ffcf3f', 3)}/><rect x="86" y="420" width="10" height="230" ${A('#ffcf3f', 3)}/>`;
  for (let y = 450; y < 650; y += 36) s += `<rect x="54" y="${y}" width="38" height="8" ${A('#ffcf3f', 3)}/>`;
  s += kid(170, 430, { s: 0.8, arms: 'wave', shirt: '#9b5de5', pants: '#2b2340', hair: '#1d1b2b', skin: '#f1c08e' });
  s += `<rect x="84" y="428" width="178" height="22" rx="6" ${A('#ffcf3f')}/><path d="M96 400 H246" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M96 400 H246" stroke="#6c7bd8" stroke-width="7" stroke-linecap="round"/>`;
  const sc = b ? '#2fbf71' : '#ffcf3f';
  s += `<path d="M258 430 C350 430 380 560 480 650 L480 688 C360 610 330 470 258 470Z" ${A(sc)}/><path d="M262 446 C340 448 368 560 474 664" fill="none" stroke="#fff" stroke-width="6" opacity=".6"/>`;
  s += kid(360, 512, { s: 0.85, pose: 'sit', arms: 'up', shirt: '#ff8fb3', pants: '#3a3350', style: 'pig', hair: '#a0522d' });
  // 그네
  const leg = (x1, y1, x2, y2) => line2(`M${x1} ${y1} L${x2} ${y2}`, '#6c7bd8', 10);
  s += leg(540, 330, 498, 662) + leg(540, 330, 582, 662) + leg(850, 330, 808, 662) + leg(850, 330, 892, 662) + line2('M530 326 H860', '#6c7bd8', 12);
  for (const [cx, sy] of [[615, 560], [760, 540]]) s += `<path d="M${cx - 30} 330 V${sy} M${cx + 30} 330 V${sy}" stroke="#8b8ba0" stroke-width="4"/><rect x="${cx - 42}" y="${sy - 4}" width="84" height="12" rx="4" ${A('#e8402a', 3)}/>`;
  s += kid(615, 560, { pose: 'sit', arms: 'hold', shirt: b ? '#2f6fe4' : '#e8402a', pants: '#3a3350', hair: '#3a2a20', skin: '#f1c08e' });
  s += kid(760, 540, { pose: 'sit', arms: 'hold', shirt: '#ffd23f', skirt: '#ff8fb3', style: 'pig', hair: '#1d1b2b', bow: b ? '#ffd23f' : '#ff5fa2' });
  // 시소
  s += `<path d="M968 702 L1000 650 L1032 702Z" ${A('#6c7bd8')}/><g transform="translate(1000 655) rotate(17.8)"><rect x="-150" y="-10" width="300" height="20" rx="8" ${A('#ffcf3f')}/></g>`;
  s += kid(889, 606, { s: 0.92, pose: 'sit', arms: 'reach', shirt: '#2fbf71', pants: '#2b2340', style: 'curly', hair: '#1d1b2b', skin: '#8d5a3b' });
  s += kid(1117, 680, { s: 0.92, pose: 'sit', arms: 'reach', flip: true, shirt: '#ff8a3d', pants: '#3f6fd8', hair: '#f2c14e', cap: b ? '#e8402a' : '#2f6fe4' });
  // 모래놀이터
  s += `<rect x="40" y="720" width="340" height="160" ${A('#c98a4a')}/><rect x="56" y="736" width="308" height="128" fill="#f6dc9a"/><path d="M80 820 q40 -50 80 0Z" ${A('#e8c57a', 4)}/>`;
  s += kid(150, 812, { s: 0.85, pose: 'floor', arms: 'reach', shirt: '#4cc9f0', pants: '#2b2340', style: 'bob', hair: '#3a2a20' });
  s += `<path d="M236 826 L262 790" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M228 820 q-6 22 14 18 l6 -12Z" ${A('#2f6fe4', 3)}/>`;
  if (!b) { const [x, y] = PG.bucket; s += `<path d="M${x - 26} ${y - 26} H${x + 26} L${x + 18} ${y + 26} H${x - 18}Z" ${A('#e8402a', 4)}/><rect x="${x - 30}" y="${y - 32}" width="60" height="10" rx="4" ${A('#ff6f61', 3)}/><path d="M${x - 24} ${y - 28} Q${x} ${y - 66} ${x + 24} ${y - 28}" fill="none" stroke="${O}" stroke-width="4"/>`; }
  // 공 · 나비
  s += `<circle cx="780" cy="790" r="30" ${A('#fff', 4)}/><path d="${pts(780, 790, 13, 13, 5)}" fill="${O}"/>` + butterfly(540, 780, '#ff8fb3', 1.1) + butterfly(1000, 470, '#ffd23f', 0.9);
  return s;
}

/* ---------- 2. 공원 소풍 ---------- */
const PC = { kite: [880, 200], blanket: [610, 728], dog: [1080, 790], melon: [556, 716], basket: [304, 566], juice: [708, 672] };
function picnic(b) {
  const r = rng(202);
  let s = `<defs>${lin('sky', '#7fd3ff', '#e6f7ff')}${lin('grass', '#93d870', '#57b04c')}${lin('lake', '#7fd8ff', '#3aa6e0')}${GLOW}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + sun(130, 110, 56) + cloud(450, 120, 1.1) + cloud(1080, 90, 0.8);
  s += `<path d="M0 420 Q250 330 520 390 Q800 320 1200 380 V560 H0Z" fill="#b5e48c"/>`;
  s += `<rect y="460" width="${W}" height="${H - 460}" fill="url(#grass)"/><path d="M820 470 Q1000 450 1200 468 V540 Q1000 560 860 520Z" ${A('url(#lake)', 4)}/><path d="M900 500 q20 -6 40 0 M1040 512 q20 -6 40 0" stroke="#d9f4ff" stroke-width="5" fill="none"/>`;
  for (let i = 0; i < 50; i++) { const x = r() * W, y = 560 + r() * 330; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-5 -12 M${x.toFixed(0)} ${y.toFixed(0)} l5 -12" stroke="#3f9e3f" stroke-width="3"/>`; }
  s += tree(140, 640, 1.5, '#3aa346');
  // 자전거
  const bike = (x, y) => `<circle cx="${x - 70}" cy="${y}" r="44" fill="none" stroke="${O}" stroke-width="9"/><circle cx="${x + 70}" cy="${y}" r="44" fill="none" stroke="${O}" stroke-width="9"/><circle cx="${x - 70}" cy="${y}" r="44" fill="none" stroke="#c9cce0" stroke-width="3"/><circle cx="${x + 70}" cy="${y}" r="44" fill="none" stroke="#c9cce0" stroke-width="3"/>` + line2(`M${x - 70} ${y} L${x - 20} ${y - 60} L${x + 50} ${y - 60} L${x + 70} ${y} M${x - 20} ${y - 60} L${x + 10} ${y} L${x + 50} ${y - 60} M${x - 30} ${y - 80} H${x - 4} M${x + 50} ${y - 60} L${x + 40} ${y - 90} H${x + 64}`, '#e8402a', 7);
  s += bike(236, 650);
  const [bx, by] = PC.basket; s += `<path d="M${bx - 28} ${by - 22} H${bx + 28} L${bx + 22} ${by + 20} H${bx - 22}Z" ${A(b ? '#4cc9f0' : '#c98a4a', 4)}/><path d="M${bx - 24} ${by - 6} H${bx + 24} M${bx - 22} ${by + 8} H${bx + 22}" stroke="${O}" stroke-width="2.5" opacity=".5"/>`;
  // 돗자리 (4x8 체크)
  const P0 = [380, 640], P1 = [850, 630], P2 = [890, 820], P3 = [340, 830], lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const at = (u, v) => lerp(lerp(P0, P1, u), lerp(P3, P2, u), v), cc = b ? '#2f6fe4' : '#e8402a';
  s += `<path d="M${P0} L${P1} L${P2} L${P3}Z" ${A('#fffdf6')}/>`;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) { const q = [at(i / 8, j / 4), at((i + 1) / 8, j / 4), at((i + 1) / 8, (j + 1) / 4), at(i / 8, (j + 1) / 4)]; s += `<path d="M${q.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')}Z" fill="${cc}"/>`; }
  s += `<path d="M${P0} L${P1} L${P2} L${P3}Z" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
  // 바구니 · 음식
  s += `<path d="M420 640 H500 L490 700 H430Z" ${A('#c98a4a')}/><path d="M424 640 Q460 590 496 640" fill="none" stroke="${O}" stroke-width="6"/><path d="M430 660 H490 M432 680 H488" stroke="#8a5a2b" stroke-width="3"/>`;
  s += `<ellipse cx="540" cy="720" rx="58" ry="20" ${A('#fff', 4)}/>`;
  for (const x of [512, 534, ...(b ? [] : [PC.melon[0]])]) s += `<path d="M${x - 14} 714 L${x + 14} 714 L${x} 690Z" ${A('#ff4a5a', 3)}/><path d="M${x - 14} 714 H${x + 14}" stroke="#2fbf71" stroke-width="6"/><circle cx="${x - 3}" cy="704" r="1.8" fill="${O}"/><circle cx="${x + 3}" cy="708" r="1.8" fill="${O}"/>`;
  s += `<path d="M600 730 L660 730 L630 704Z" ${A('#ffe7a8', 4)}/><path d="M604 726 H656" stroke="#2fbf71" stroke-width="5"/><path d="M640 746 L700 746 L670 720Z" ${A('#ffe7a8', 4)}/><path d="M644 742 H696" stroke="#ff6f61" stroke-width="5"/>`;
  if (!b) { const [jx, jy] = PC.juice; s += `<rect x="${jx - 14}" y="${jy - 40}" width="28" height="56" rx="6" ${A('#ffb400', 4)}/><rect x="${jx - 8}" y="${jy - 54}" width="16" height="16" ${A('#fff', 3)}/><rect x="${jx - 14}" y="${jy - 20}" width="28" height="18" fill="#fff" opacity=".7"/>`; }
  s += kid(430, 770, { pose: 'floor', arms: 'reach', shirt: '#9b5de5', pants: '#3a3350', style: 'pony', hair: '#3a2a20' });
  s += kid(800, 775, { pose: 'floor', flip: true, arms: 'down', shirt: '#ffd23f', pants: '#2b2340', hair: '#1d1b2b', glasses: true, skin: '#c98b5e' });
  // 연 날리는 아이
  s += `<path d="M1002 522 Q960 380 ${PC.kite[0]} ${PC.kite[1] + 60}" fill="none" stroke="${O}" stroke-width="2.5"/>`;
  const [kx, ky] = PC.kite, kc = b ? '#2f6fe4' : '#e8402a';
  s += `<path d="M${kx} ${ky - 62} L${kx + 46} ${ky} L${kx} ${ky + 62} L${kx - 46} ${ky}Z" fill="#ffd23f"/><path d="M${kx} ${ky - 62} L${kx + 46} ${ky} L${kx - 46} ${ky}Z" fill="${kc}"/><path d="M${kx} ${ky - 62} L${kx + 46} ${ky} L${kx} ${ky + 62} L${kx - 46} ${ky}Z M${kx} ${ky - 62} V${ky + 62} M${kx - 46} ${ky} H${kx + 46}" fill="none" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<path d="M${kx} ${ky + 62} q-20 30 0 60 q20 30 0 60" fill="none" stroke="${O}" stroke-width="3"/>` + [0, 1, 2].map(i => `<path d="M${kx - 10} ${ky + 92 + i * 40} l10 -6 l10 6 l-10 6Z" ${A(['#ff5fa2', '#4cc9f0', '#2fbf71'][i], 2.5)}/>`).join('');
  s += kid(960, 700, { arms: 'up', shirt: '#2fbf71', pants: '#3a3350', style: 'curly', hair: '#1d1b2b', skin: '#8d5a3b' });
  // 강아지
  if (!b) { const [dx, dy] = PC.dog; s += `<g transform="translate(${dx} ${dy})">${shade(0, 40, 70, 9)}<path d="M-50 -10 q-26 -14 -30 -40" stroke="${O}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M-50 -10 q-26 -14 -30 -40" stroke="#f2c28a" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="-44" y="10" width="14" height="30" ${A('#f2c28a', 4)}/><rect x="24" y="10" width="14" height="30" ${A('#f2c28a', 4)}/><ellipse rx="58" ry="30" ${A('#f2c28a')}/><ellipse cx="-14" cy="-6" rx="18" ry="14" fill="#c98a4a"/><g transform="translate(56 -30)"><ellipse rx="32" ry="28" ${A('#f2c28a')}/><ellipse cx="-20" cy="2" rx="12" ry="22" ${A('#c98a4a', 4)}/><ellipse cx="26" cy="8" rx="10" ry="8" fill="${O}"/><circle cx="8" cy="-6" r="5" fill="${O}"/><path d="M16 16 q8 8 16 2" stroke="${O}" stroke-width="3" fill="none"/><path d="M-28 22 q20 10 40 0" stroke="#e8402a" stroke-width="8"/></g></g>`; }
  s += `<circle cx="1160" cy="842" r="22" ${A('#ffd23f', 4)}/><path d="M1140 836 q20 10 40 0" stroke="#e8402a" stroke-width="4" fill="none"/>`;
  s += butterfly(620, 560, '#ff8fb3') + flower(300, 860, '#ff5fa2', 0.8) + flower(960, 860, '#fff', 0.8);
  return s;
}

/* ---------- 3. 눈 놀이 ---------- */
const SN = { hat: [420, 405], sled: [950, 660], window: [1010, 352], scarf: [430, 528], bird: [182, 318], smoke: [1084, 166] };
function snow(b) {
  const r = rng(303);
  let s = `<defs>${lin('sky', '#9fc7ea', '#e8f3fb')}${lin('snow', '#ffffff', '#dfeaf7')}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += `<path d="M0 420 L160 250 L300 380 L470 220 L650 400 L800 300 L1000 420 L1200 330 V520 H0Z" fill="#c9dcf0"/><path d="M160 250 L200 292 L180 300 L160 282 L140 300 L124 290Z M470 220 L520 270 L490 280 L470 260 L450 282 L420 272Z" fill="#fff"/>`;
  s += `<path d="M0 500 Q300 440 600 490 T1200 470 V900 H0Z" ${A('url(#snow)')}/>`;
  // 집
  s += `<rect x="900" y="300" width="220" height="170" ${A('#b5653a')}/><path d="M900 330 H1120 M900 370 H1120 M900 410 H1120 M900 450 H1120" stroke="#8a4a24" stroke-width="3"/><rect x="1060" y="196" width="34" height="70" ${A('#8a5a4a')}/>`;
  if (!b) s += `<circle cx="1084" cy="172" r="16" fill="#e6ecf3" opacity=".9"/><circle cx="1100" cy="140" r="20" fill="#e6ecf3" opacity=".8"/><circle cx="1090" cy="104" r="24" fill="#e6ecf3" opacity=".7"/>`;
  s += `<path d="M880 310 L1010 216 L1140 310Z" ${A('#7a2a22')}/><path d="M874 312 Q890 290 920 296 L1010 230 L1100 296 Q1130 290 1146 312 Q1120 326 1100 314 Q1060 330 1010 316 Q960 330 920 314 Q900 326 874 312Z" ${A('#fff', 4)}/><rect x="1056" y="190" width="42" height="14" rx="6" ${A('#fff', 3)}/>`;
  s += `<rect x="976" y="322" width="68" height="60" ${A(b ? '#3b4a6b' : '#ffe066')}/><path d="M1010 322 V382 M976 352 H1044" stroke="${O}" stroke-width="5"/><rect x="930" y="400" width="44" height="70" ${A('#7a2a22', 4)}/>`;
  // 소나무
  const pine = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-10" y="-20" width="20" height="30" ${A('#7a4a24', 4)}/>${[[0, 70], [-50, 58], [-96, 46]].map(([dy, w]) => `<path d="M${-w} ${dy - 20} L0 ${dy - 110} L${w} ${dy - 20}Z" ${A('#2f8f5a', 4)}/><path d="M${-w * 0.5} ${dy - 66} L0 ${dy - 110} L${w * 0.5} ${dy - 66} Q${w * 0.2} ${dy - 58} 0 ${dy - 66} Q${-w * 0.2} ${dy - 58} ${-w * 0.5} ${dy - 66}Z" fill="#fff"/>`).join('')}</g>`;
  s += pine(80, 520, 1) + pine(182, 500, 1.35) + pine(300, 520, 0.9);
  if (!b) { const [x, y] = SN.bird; s += `<g transform="translate(${x} ${y})"><ellipse rx="20" ry="15" ${A('#e8402a', 3.5)}/><circle cx="14" cy="-12" r="11" ${A('#e8402a', 3.5)}/><path d="M12 -24 l6 -10 l4 10Z" fill="#e8402a"/><path d="M24 -12 l10 3 l-10 4Z" fill="#ffb400"/><circle cx="16" cy="-14" r="2.5" fill="${O}"/><path d="M-18 4 l-16 6" stroke="${O}" stroke-width="5" stroke-linecap="round"/></g>`; }
  // 썰매 언덕
  s += `<path d="M640 900 Q700 640 1200 560 V900Z" ${A('url(#snow)')}/>`;
  const [sx, sy] = SN.sled, sc = b ? '#2f6fe4' : '#e8402a';
  s += `<g transform="translate(${sx} ${sy}) rotate(-12)"><rect x="-80" y="-6" width="150" height="24" rx="8" ${A(sc)}/><path d="M-90 30 H80 Q100 30 100 10" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M-90 30 H80 Q100 30 100 10" fill="none" stroke="#c9cce0" stroke-width="5" stroke-linecap="round"/><path d="M-60 18 V30 M40 18 V30" stroke="${O}" stroke-width="5"/></g>`;
  s += kid(924, 652, { s: 0.9, pose: 'floor', arms: 'up', shirt: '#9b5de5', pants: '#3a3350', style: 'pony', hair: '#a0522d', mitt: '#ffd23f', cap: '#2fbf71' });
  // 눈사람
  s += `${shade(420, 740, 100, 14)}<circle cx="420" cy="660" r="84" ${A('url(#snow)')}/><circle cx="420" cy="560" r="60" ${A('url(#snow)')}/><circle cx="420" cy="476" r="46" ${A('url(#snow)')}/>`;
  s += `<path d="M370 556 L300 500 M314 512 l-16 -4 M470 556 L540 504 M528 512 l14 -12" stroke="#7a4a24" stroke-width="7" stroke-linecap="round"/>`;
  s += `<circle cx="404" cy="466" r="5" fill="${O}"/><circle cx="436" cy="466" r="5" fill="${O}"/><path d="M420 478 L458 486 L420 492Z" ${A('#ff8a3d', 3)}/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${400 + i * 10}" cy="${500 + Math.sin(i / 4 * Math.PI) * 6}" r="3" fill="${O}"/>`).join('')}`;
  s += [540, 572, 604].map(y => `<circle cx="420" cy="${y}" r="7" fill="${O}"/>`).join('') + [620, 660, 700].map(y => `<circle cx="420" cy="${y}" r="8" fill="${O}"/>`).join('');
  const scf = b ? '#2fbf71' : '#e8402a';
  s += `<path d="M374 514 Q420 534 466 514 L468 530 Q420 552 372 530Z" ${A(scf, 4)}/><path d="M440 530 L452 584 L432 586 L428 534Z" ${A(scf, 4)}/>`;
  if (!b) s += `<rect x="376" y="424" width="88" height="12" rx="4" ${A('#2b2340', 3)}/><rect x="392" y="372" width="56" height="56" ${A('#2b2340', 3)}/><rect x="392" y="408" width="56" height="10" fill="#e8402a"/>`;
  // 아이들
  s += kid(570, 720, { arms: 'wave', flip: true, shirt: '#4cc9f0', pants: '#2b2340', hair: '#3a2a20', mitt: '#e8402a', cap: '#ffd23f' });
  s += kid(190, 820, { arms: 'throw', shirt: '#ff8fb3', pants: '#3a3350', style: 'bob', hair: '#1d1b2b', mitt: '#4cc9f0', skin: '#c98b5e' }) + `<circle cx="242" cy="642" r="13" ${A('#fff', 3)}/>`;
  s += `<circle cx="300" cy="850" r="16" ${A('#fff', 3)}/><circle cx="326" cy="856" r="14" ${A('#fff', 3)}/><circle cx="312" cy="834" r="13" ${A('#fff', 3)}/>`;
  for (let i = 0; i < 130; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(2 + r() * 4).toFixed(1)}" fill="#fff" opacity="${(0.6 + r() * 0.4).toFixed(2)}"/>`;
  return s;
}

/* ---------- 4. 물놀이 ---------- */
const PL = { ring: [420, 660], duck: [800, 720], umb: [1040, 270], goggle: [620, 597], ball: [250, 770], towel: [170, 458] };
function pool(b) {
  const r = rng(404);
  let s = `<defs>${lin('sky', '#6fd0ff', '#d9f4ff')}${lin('water', '#5fd6f2', '#1f8fd0')}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + cloud(200, 90, 0.9) + cloud(700, 60, 0.7);
  s += `<rect y="200" width="${W}" height="280" fill="#fff4dc"/>`;
  for (let x = 0; x < W; x += 40) s += `<rect x="${x + 2}" y="300" width="36" height="36" fill="${(x / 40) % 2 ? '#7fd1e8' : '#b8e8f4'}"/>`;
  s += `<path d="M0 200 H${W}" stroke="${O}" stroke-width="5"/>`;
  for (const x of [560, 760]) s += `<rect x="${x - 30}" y="400" width="60" height="70" ${A('#e8b06a')}/>` + blob([[x, 360, 40], [x - 30, 380, 26], [x + 30, 380, 26]], '#3aa346', 4);
  // 파라솔
  const [ux, uy] = PL.umb, u1 = b ? '#2fbf71' : '#e8402a';
  s += `<rect x="${ux - 5}" y="${uy}" width="10" height="210" ${A('#6b4a2b', 4)}/><path d="M${ux - 140} ${uy + 10} Q${ux} ${uy - 130} ${ux + 140} ${uy + 10}Z" ${A(u1)}/><path d="M${ux - 84} ${uy + 10} Q${ux - 60} ${uy - 80} ${ux - 18} ${uy - 58} Q${ux - 30} ${uy - 20} ${ux - 30} ${uy + 10}Z M${ux + 30} ${uy + 10} Q${ux + 30} ${uy - 20} ${ux + 18} ${uy - 58} Q${ux + 60} ${uy - 80} ${ux + 84} ${uy + 10}Z" fill="#fff"/><path d="M${ux - 140} ${uy + 10} Q${ux} ${uy - 130} ${ux + 140} ${uy + 10}" fill="none" stroke="${O}" stroke-width="5"/>`;
  // 선베드 · 수건
  s += `<path d="M50 470 L80 440 H300 L290 470Z" ${A('#ffffff')}/><path d="M70 470 V500 M280 470 V500" stroke="${O}" stroke-width="7"/>`;
  s += `<path d="M110 440 H240 L232 476 H106Z" ${A(b ? '#4cc9f0' : '#ff8fb3', 4)}/><path d="M120 452 H234 M116 464 H232" stroke="#fff" stroke-width="5"/>`;
  // 수영장
  s += `<rect y="470" width="${W}" height="${H - 470}" fill="#e9eef5"/>`;
  for (let x = 0; x < W; x += 60) s += `<path d="M${x} 470 V520" stroke="#c9d3e0" stroke-width="3"/>`;
  s += `<rect x="50" y="520" width="1100" height="360" rx="30" ${A('url(#water)', 6)}/>`;
  for (let i = 0; i < 22; i++) { const x = 90 + r() * 1020, y = 550 + r() * 300; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q14 -8 28 0 t28 0" fill="none" stroke="#fff" stroke-width="4" opacity=".55" stroke-linecap="round"/>`; }
  s += `<path d="M1080 470 V600 M1120 470 V600" stroke="${O}" stroke-width="10"/><path d="M1080 470 V600 M1120 470 V600" stroke="#c9cce0" stroke-width="5"/><path d="M1080 510 H1120 M1080 550 H1120" stroke="${O}" stroke-width="5"/>`;
  // 가장자리에 앉은 아이
  s += kid(920, 520, { s: 0.85, pose: 'sit', arms: 'down', shirt: '#ffd23f', pants: '#e8402a', style: 'pony', hair: '#3a2a20', skin: '#f1c08e' });
  s += `<ellipse cx="955" cy="560" rx="34" ry="8" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>`;
  // 수영하는 아이들
  s += swimmer(...PL.ring, { ring: b ? '#ffd23f' : '#ff5fa2', style: 'pig', hair: '#1d1b2b' });
  s += swimmer(620, 710, { goggles: b ? '#ff8a3d' : '#2f6fe4', hair: '#3a2a20', skin: '#c98b5e' });
  s += swimmer(300, 600, { cap: '#e8402a', hair: '#3a2a20', skin: '#ffd7b5' });
  if (!b) { const [dx, dy] = PL.duck; s += `<g transform="translate(${dx} ${dy})"><ellipse cx="0" cy="10" rx="70" ry="26" ${A('#ffd23f')}/><path d="M-60 0 q-20 -30 0 -40" stroke="${O}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M-60 0 q-20 -30 0 -40" stroke="#ffd23f" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="44" cy="-34" r="30" ${A('#ffd23f')}/><path d="M68 -30 l26 6 l-26 8Z" ${A('#ff8a3d', 4)}/><circle cx="52" cy="-42" r="5" fill="${O}"/><ellipse cx="0" cy="24" rx="84" ry="10" fill="none" stroke="#fff" stroke-width="4" opacity=".75"/></g>`; }
  // 비치볼
  const [bx, by] = PL.ball, c1 = b ? '#2fbf71' : '#e8402a';
  s += `<circle cx="${bx}" cy="${by}" r="34" fill="#fff"/><path d="M${bx} ${by - 34} Q${bx - 28} ${by} ${bx} ${by + 34} Q${bx - 40} ${by + 18} ${bx - 34} ${by} Q${bx - 32} ${by - 22} ${bx} ${by - 34}Z" fill="${c1}"/><path d="M${bx} ${by - 34} Q${bx + 28} ${by} ${bx} ${by + 34} Q${bx + 40} ${by + 18} ${bx + 34} ${by} Q${bx + 32} ${by - 22} ${bx} ${by - 34}Z" fill="#2f6fe4"/><circle cx="${bx}" cy="${by}" r="34" fill="none" stroke="${O}" stroke-width="4"/><ellipse cx="${bx}" cy="${by + 30}" rx="44" ry="8" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>`;
  return s;
}

/* ---------- 5. 유치원 교실 ---------- */
const CL = { board: [560, 195], bear: [180, 172], blocks: [1100, 602], fish: [1140, 368], flower: [90, 500], clock: [860, 128] };
function classroom(b) {
  const r = rng(505);
  let s = `<defs>${lin('wall', '#fff6dc', '#ffe9c2')}${lin('floor', '#d9b07e', '#b98a56')}${lin('tank', '#9be4ff', '#46b4e6')}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#wall)"/><rect y="560" width="${W}" height="${H - 560}" fill="url(#floor)"/><rect y="540" width="${W}" height="22" ${A('#fffdf6', 4)}/>`;
  for (let y = 600; y < H; y += 50) s += `<path d="M0 ${y} H${W}" stroke="#a87a48" stroke-width="3" opacity=".5"/>`;
  s += `<ellipse cx="640" cy="800" rx="420" ry="70" ${A('#9b5de5')}/><ellipse cx="640" cy="800" rx="360" ry="50" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="20 14"/>`;
  // 칠판
  s += `<rect x="372" y="80" width="376" height="232" rx="8" ${A('#c98a4a')}/><rect x="388" y="96" width="344" height="200" fill="#2f6b52"/><rect x="420" y="296" width="280" height="12" ${A('#c98a4a', 3)}/><rect x="460" y="288" width="28" height="8" fill="#fff"/><rect x="520" y="288" width="22" height="8" fill="#ffd23f"/>`;
  const [cx, cy] = CL.board;
  s += b ? `<path d="${pts(cx, cy, 56, 24)}" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>` : `<circle cx="${cx}" cy="${cy}" r="34" fill="none" stroke="#ffe066" stroke-width="6"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${(cx + Math.cos(a) * 46).toFixed(1)} ${(cy + Math.sin(a) * 46).toFixed(1)} L${(cx + Math.cos(a) * 64).toFixed(1)} ${(cy + Math.sin(a) * 64).toFixed(1)}" stroke="#ffe066" stroke-width="6" stroke-linecap="round"/>`; }).join('')}`;
  s += `<path d="M640 260 q20 -30 40 0 t40 0" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/><path d="M420 140 h40 M420 160 h28" stroke="#fff" stroke-width="5" opacity=".8"/>`;
  // 시계
  const [kx, ky] = CL.clock;
  s += `<circle cx="${kx}" cy="${ky}" r="48" ${A('#ff8a3d')}/><circle cx="${kx}" cy="${ky}" r="37" ${A('#fffdf6', 4)}/>${Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return `<circle cx="${(kx + Math.cos(a) * 29).toFixed(1)}" cy="${(ky + Math.sin(a) * 29).toFixed(1)}" r="${k % 3 ? 2 : 3.5}" fill="${O}"/>`; }).join('')}`;
  s += `<path d="M${kx} ${ky} V${ky - 26}" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M${kx} ${ky} ${b ? `V${ky + 18}` : `H${kx + 18}`}" stroke="#e8402a" stroke-width="7" stroke-linecap="round"/><circle cx="${kx}" cy="${ky}" r="5" fill="${O}"/>`;
  // 책장
  s += `<rect x="60" y="220" width="240" height="320" ${A('#c98a4a')}/><rect x="74" y="234" width="212" height="292" fill="#8a5a2b"/><path d="M74 330 H286 M74 430 H286" stroke="${O}" stroke-width="5"/><path d="M74 330 H286 M74 430 H286" stroke="#c98a4a" stroke-width="10"/>`;
  const bk = ['#e8402a', '#2f6fe4', '#ffd23f', '#2fbf71', '#9b5de5', '#ff8fb3', '#4cc9f0'];
  for (const sy of [320, 420, 520]) { let x = 80; let i = Math.floor(r() * 7); while (x < 270) { const w = 16 + r() * 10, h = 60 + r() * 22; s += `<rect x="${x.toFixed(0)}" y="${(sy - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" ${A(bk[i++ % 7], 3)}/>`; x += w + 3; } }
  if (!b) { const [x, y] = CL.bear; s += `<g transform="translate(${x} ${y})"><circle cx="-26" cy="-46" r="14" ${A('#c98a4a', 4)}/><circle cx="26" cy="-46" r="14" ${A('#c98a4a', 4)}/><ellipse cx="0" cy="22" rx="34" ry="28" ${A('#c98a4a')}/><circle cx="0" cy="-24" r="30" ${A('#c98a4a')}/><ellipse cx="0" cy="-14" rx="13" ry="10" fill="#f2d2a8"/><circle cx="0" cy="-17" r="4" fill="${O}"/><circle cx="-11" cy="-30" r="3.5" fill="${O}"/><circle cx="11" cy="-30" r="3.5" fill="${O}"/><path d="M-14 0 l14 8 l14 -8 l-6 10 h-16Z" fill="#e8402a"/></g>`; }
  // 화분
  const [fx, fy] = CL.flower;
  s += `<path d="M${fx} 560 V${fy + 10}" stroke="#2f8f3a" stroke-width="7"/><path d="M${fx} 540 q-26 -6 -30 -26 q24 0 30 26Z M${fx} 528 q26 -6 30 -26 q-24 0 -30 26Z" ${A('#3aa346', 3)}/>`;
  s += `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${fx}" cy="${fy - 16}" rx="11" ry="16" transform="rotate(${a} ${fx} ${fy})" ${A(b ? '#ffd23f' : '#ff5fa2', 3)}/>`).join('')}<circle cx="${fx}" cy="${fy}" r="9" ${A('#ffb400', 3)}/>`;
  s += `<path d="M${fx - 34} 560 H${fx + 34} L${fx + 26} 620 H${fx - 26}Z" ${A('#e8402a')}/>`;
  // 어항
  s += `<rect x="980" y="430" width="200" height="110" ${A('#c98a4a')}/><rect x="990" y="300" width="180" height="130" rx="10" ${A('url(#tank)')}/><path d="M1000 420 q20 -30 10 -60 M1030 420 q-14 -20 0 -40" stroke="#2fbf71" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const fishy = (x, y, c, f = 1) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-14 0 l-12 -9 v18Z" ${A(c, 2.5)}/><ellipse rx="16" ry="10" ${A(c, 2.5)}/><circle cx="7" cy="-2" r="2.2" fill="${O}"/></g>`;
  s += fishy(1060, 340, '#ff8a3d') + fishy(1090, 395, '#ffd23f', -1) + (b ? '' : fishy(...CL.fish, '#ff5fa2'));
  // 블록 탑
  const [tx, ty] = CL.blocks, blk = [['#e8402a', 0], ['#2f6fe4', 6], ['#ffd23f', -4], ['#2fbf71', 5], ...(b ? [] : [['#9b5de5', -2]])];
  const base = ty + 22 + 4 * 44 + 22; // 맨 위(5번째) 블록 가운데가 ty
  s += shade(tx, base + 2, 56, 8);
  blk.forEach(([c, dx], i) => { s += `<rect x="${tx - 30 + dx}" y="${base - (i + 1) * 44}" width="60" height="44" rx="4" ${A(c, 4)}/><circle cx="${tx + dx}" cy="${base - i * 44 - 22}" r="9" fill="#fff" opacity=".5"/>`; });
  // 책상 · 아이들
  s += kid(640, 640, { arms: 'reach', shirt: '#4cc9f0', pants: '#3a3350', style: 'curly', hair: '#1d1b2b', skin: '#8d5a3b' });
  const chair = x => `<rect x="${x - 34}" y="600" width="68" height="14" ${A('#ffd23f', 4)}/><path d="M${x - 28} 614 V690 M${x + 28} 614 V690" stroke="${O}" stroke-width="7"/>`;
  s += chair(470) + chair(810);
  s += kid(462, 600, { pose: 'sit', arms: 'reach', shirt: '#ff8fb3', pants: '#9b5de5', style: 'pig', hair: '#3a2a20', bow: '#2fbf71' });
  s += kid(818, 600, { pose: 'sit', arms: 'reach', flip: true, shirt: '#2fbf71', pants: '#2b2340', hair: '#a0522d', glasses: true, skin: '#f1c08e' });
  s += `<rect x="500" y="560" width="280" height="20" rx="6" ${A('#ffcf3f')}/><path d="M520 580 V700 M760 580 V700" stroke="${O}" stroke-width="12"/><path d="M520 580 V700 M760 580 V700" stroke="#ffb400" stroke-width="6"/>`;
  s += `<path d="M540 562 L610 556 L612 548 L542 554Z" ${A('#fff', 3)}/><path d="M670 556 L740 562 L738 554 L668 548Z" ${A('#bfe8ff', 3)}/>` + ['#e8402a', '#2f6fe4', '#2fbf71'].map((c, i) => `<rect x="${625 + i * 12}" y="548" width="8" height="10" fill="${c}" stroke="${O}" stroke-width="2"/>`).join('');
  return s;
}

const D = (o, k, r, label, easy = false) => ({ x: o[k][0], y: o[k][1], r, label, easy });
export const PACK = {
  id: 'pack2', name: '친구들', scenes: [
    { id: 'playground', name: '놀이터', draw: playground, diffs: [D(PG, 'slide', 115, '미끄럼틀 색깔', true), D(PG, 'shirt', 80, '그네 친구 옷 색깔', true), D(PG, 'bucket', 50, '모래 양동이', true), D(PG, 'bow', 30, '머리핀 색깔'), D(PG, 'cap', 42, '모자 색깔'), D(PG, 'flag', 32, '깃발')] },
    { id: 'picnic', name: '공원 소풍', draw: picnic, diffs: [D(PC, 'kite', 90, '연 색깔', true), D(PC, 'blanket', 200, '돗자리 색깔', true), D(PC, 'dog', 95, '강아지', true), D(PC, 'melon', 24, '수박 조각'), D(PC, 'basket', 38, '자전거 바구니 색깔'), D(PC, 'juice', 38, '주스')] },
    { id: 'snow', name: '눈 놀이', draw: snow, diffs: [D(SN, 'hat', 58, '눈사람 모자', true), D(SN, 'sled', 100, '썰매 색깔', true), D(SN, 'window', 50, '창문 불빛', true), D(SN, 'scarf', 48, '목도리 색깔'), D(SN, 'bird', 34, '빨간 새'), D(SN, 'smoke', 55, '굴뚝 연기')] },
    { id: 'pool', name: '물놀이', draw: pool, diffs: [D(PL, 'ring', 80, '튜브 색깔', true), D(PL, 'duck', 95, '오리 튜브', true), D(PL, 'umb', 120, '파라솔 색깔', true), D(PL, 'goggle', 32, '물안경 색깔'), D(PL, 'ball', 42, '비치볼 색깔'), D(PL, 'towel', 62, '수건 색깔')] },
    { id: 'classroom', name: '유치원 교실', draw: classroom, diffs: [D(CL, 'board', 80, '칠판 그림', true), D(CL, 'bear', 58, '곰 인형', true), D(CL, 'blocks', 45, '맨 위 블록', true), D(CL, 'fish', 26, '물고기'), D(CL, 'flower', 34, '꽃 색깔'), D(CL, 'clock', 44, '시계 바늘')] },
  ],
};
