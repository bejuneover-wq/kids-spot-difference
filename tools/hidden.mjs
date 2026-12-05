// 숨은 그림 찾기 10장 (7살 기준, 그림마다 6개)
// 숨긴 물건은 주변과 같은 색으로 칠하고 윤곽선만 남겨 숨긴다. 목록 아이콘은 같은 모양을 밝은 색으로 그린다.
import { W, H, O, A, lin, rad, rng, pts, shade, blob, cloud, line2, tree, flower, butterfly, kid } from './lib.mjs';

/* ---------- 숨길 물건 (−50..50 상자 안) ---------- */
export const ITEMS = {
  star: { label: '별', color: '#ffd23f' }, heart: { label: '하트', color: '#ff5f7a' }, key: { label: '열쇠', color: '#ffb400' },
  spoon: { label: '숟가락', color: '#b8c2d6' }, banana: { label: '바나나', color: '#ffe066' }, umbrella: { label: '우산', color: '#4cc9f0' },
  fish: { label: '물고기', color: '#ff8a3d' }, bell: { label: '종', color: '#ffc93c' }, moon: { label: '달', color: '#ffe98a' },
  mitten: { label: '장갑', color: '#e8402a' }, pencil: { label: '연필', color: '#ffcf3f' }, mug: { label: '컵', color: '#9b5de5' },
  icecream: { label: '아이스크림', color: '#ff9cc0' }, bone: { label: '뼈다귀', color: '#fffdf6' }, sock: { label: '양말', color: '#2fbf71' },
  crown: { label: '왕관', color: '#ffc400' },
  pizza: { label: '피자', color: '#ffcf5a' }, ring: { label: '반지', color: '#ffc400' }, hat: { label: '모자', color: '#5a5f7a' },
  carrot: { label: '당근', color: '#ff8a3d' }, feather: { label: '깃털', color: '#4cc9f0' }, envelope: { label: '편지 봉투', color: '#fffdf6' },
};
export function shape(type, f, sw, st = O, icon = false) {
  const a = `fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
  const ln = `fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round"`;
  switch (type) {
    case 'star': return `<path d="${pts(0, 0, 48, 21)}" ${a}/>`;
    case 'heart': return `<path d="M0 42 C-64 2 -44 -48 0 -18 C44 -48 64 2 0 42Z" ${a}/>`;
    case 'key': return `<rect x="-6" y="-7" width="52" height="14" rx="4" ${a}/><rect x="30" y="5" width="8" height="14" ${a}/><rect x="42" y="5" width="7" height="10" ${a}/><circle cx="-24" cy="0" r="22" ${a}/><circle cx="-24" cy="0" r="8" ${a}/>`;
    case 'spoon': return `<rect x="-5" y="-4" width="10" height="52" rx="5" ${a}/><ellipse cx="0" cy="-24" rx="17" ry="24" ${a}/>`;
    case 'banana': return `<path d="M-46 -26 Q-36 36 40 30 Q48 26 46 18 Q-8 22 -30 -28Z" ${a}/><path d="M-46 -26 L-50 -34" ${ln}/>`;
    case 'umbrella': return `<path d="M0 -4 V36 Q0 48 -12 44" ${ln}/><path d="M-48 0 Q0 -66 48 0 Q36 -9 24 0 Q12 -9 0 0 Q-12 -9 -24 0 Q-36 -9 -48 0Z" ${a}/>`;
    case 'fish': return `<path d="M-30 0 L-50 -20 L-50 20Z" ${a}/><ellipse cx="4" cy="0" rx="36" ry="21" ${a}/><circle cx="22" cy="-5" r="4" fill="${st}"/><path d="M-6 -16 Q2 0 -6 16" ${ln}/>`;
    case 'bell': return `<path d="M-32 26 Q-32 -30 0 -38 Q32 -30 32 26Z" ${a}/><rect x="-38" y="22" width="76" height="10" rx="5" ${a}/><circle cx="0" cy="38" r="8" ${a}/><circle cx="0" cy="-42" r="6" ${a}/>`;
    case 'moon': return `<path d="M12 -46 A46 46 0 1 0 12 46 A36 36 0 1 1 12 -46Z" ${a}/>`;
    case 'mitten': return `<ellipse cx="-26" cy="2" rx="11" ry="18" transform="rotate(-25 -26 2)" ${a}/><path d="M-22 36 V-8 Q-22 -42 4 -42 Q30 -42 30 -8 V36Z" ${a}/><rect x="-26" y="30" width="60" height="16" rx="4" ${a}/>`;
    case 'pencil': return `<path d="M-46 -10 H26 L48 0 L26 10 H-46Z" ${a}/><path d="M38 -4 L48 0 L38 4Z" fill="${st}"/><path d="M-34 -10 V10 M26 -10 V10" ${ln}/>`;
    case 'mug': return `<path d="M22 -16 Q48 -16 46 4 Q44 22 22 20" fill="none" stroke="${st}" stroke-width="${sw * 2.4}" stroke-linecap="round"/><path d="M22 -16 Q48 -16 46 4 Q44 22 22 20" fill="none" stroke="${f}" stroke-width="${sw}" stroke-linecap="round"/><rect x="-34" y="-34" width="58" height="70" rx="8" ${a}/>`;
    case 'icecream': return `<path d="M-22 -2 L22 -2 L0 48Z" ${a}/><path d="M-12 10 L8 30 M4 0 L-10 24" ${ln}/><circle cx="0" cy="-20" r="25" ${a}/>`;
    case 'bone': return `<rect x="-30" y="-9" width="60" height="18" ${a}/><circle cx="-34" cy="-11" r="11" ${a}/><circle cx="-34" cy="11" r="11" ${a}/><circle cx="34" cy="-11" r="11" ${a}/><circle cx="34" cy="11" r="11" ${a}/><rect x="-30" y="-8" width="60" height="16" fill="${f}"/>`;
    case 'sock': return `<path d="M-18 -46 H14 V6 Q44 8 44 30 Q44 48 22 48 H-6 Q-18 48 -18 34Z" ${a}/><path d="M-18 -32 H14" ${ln}/>`;
    case 'crown': return `<path d="M-44 26 V-24 L-22 2 L0 -34 L22 2 L44 -24 V26Z" ${a}/><path d="M-44 14 H44" ${ln}/>`;
    case 'pizza': return `<path d="M-42 -34 L42 -34 L0 46Z" ${a}/><path d="M-46 -38 Q0 -52 46 -38 L42 -28 Q0 -40 -42 -28Z" ${a}/>` + (icon ? `<circle cx="-12" cy="-12" r="7" fill="#e8402a"/><circle cx="12" cy="-6" r="6" fill="#e8402a"/><circle cx="0" cy="16" r="5" fill="#e8402a"/>` : '');
    case 'ring': return `<path d="M-32 10 a32 32 0 1 0 64 0 a32 32 0 1 0 -64 0Z M-21 10 a21 21 0 1 1 42 0 a21 21 0 1 1 -42 0Z" fill-rule="evenodd" ${a}/><path d="M-13 -24 L0 -42 L13 -24 L0 -14Z" fill="${icon ? '#7fd8ff' : f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'hat': return `<rect x="-28" y="-40" width="56" height="62" rx="4" ${a}/><path d="M-28 6 H28" stroke="${icon ? '#e8402a' : st}" stroke-width="${icon ? sw * 2.4 : sw}"/><ellipse cx="0" cy="24" rx="48" ry="11" ${a}/>`;
    case 'carrot': return `<path d="M-4 -30 Q-18 -54 -22 -44 Q-12 -38 -6 -30Z M4 -30 Q18 -54 22 -44 Q12 -38 6 -30Z M0 -30 Q-2 -54 0 -56 Q4 -50 2 -30Z" fill="${icon ? '#2fbf71' : f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M-14 -30 Q0 -36 14 -30 L2 46 Q0 50 -2 46Z" ${a}/><path d="M-8 -10 h6 M-4 10 h6" ${ln}/>`;
    case 'feather': return `<path d="M0 -48 Q34 -12 4 44 Q-26 -6 0 -48Z" ${a}/><path d="M3 46 Q4 0 0 -44 M2 -20 L14 -28 M3 -2 L16 -10 M3 16 L14 10 M1 -10 L-12 -18 M2 8 L-12 2" ${ln}/>`;
    case 'envelope': return `<rect x="-46" y="-30" width="92" height="60" rx="4" ${a}/><path d="M-46 -30 L0 6 L46 -30 M-46 30 L-12 -2 M46 30 L12 -2" ${ln}/>`;
  }
  throw new Error('no shape ' + type);
}
// 그림 속에 숨기기: size 는 물건 크기(px), st 는 윤곽선 색(어두운 배경이면 밝게)
const hide = (it) => `<g transform="translate(${it.x} ${it.y}) rotate(${it.rot || 0}) scale(${(it.size / 100).toFixed(3)})">${shape(it.type, it.fill, (3.2 * 100 / it.size).toFixed(2), it.st || O)}</g>`;
export const iconSvg = type => `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><g transform="translate(100 100) scale(1.45)">${shape(type, ITEMS[type].color, 5, O, true)}</g></svg>`;

/* ---------- 배경 도우미 ---------- */
const GLOW = rad('glow', '#fff7c9', '#fff7c9', 0.95, 0);
const sun = (x, y, r = 56) => `<circle cx="${x}" cy="${y}" r="${r * 2.8}" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="${r}" ${A('#ffd23f', 0)}/><circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.68}" fill="#ffe98a"/>`;
const grassTufts = (r, n, y0, y1, c = '#3f9e3f') => { let s = ''; for (let i = 0; i < n; i++) { const x = r() * W, y = y0 + r() * (y1 - y0); s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-6 -14 M${x.toFixed(0)} ${y.toFixed(0)} l0 -16 M${x.toFixed(0)} ${y.toFixed(0)} l6 -14" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`; } return s; };
const rock = (x, y, w, h, c = '#9aa3b5') => `<path d="M${x - w / 2} ${y} Q${x - w / 2} ${y - h} ${x} ${y - h} Q${x + w / 2} ${y - h} ${x + w / 2} ${y}Z" ${A(c)}/><path d="M${x - w * 0.25} ${y - h * 0.7} q${w * 0.15} -${h * 0.15} ${w * 0.3} -${h * 0.05}" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/>`;

/* ---------- 1. 숲속 캠핑 ---------- */
function camp() {
  const r = rng(11);
  let s = `<defs>${lin('sky', '#8fd3ff', '#e6f6ff')}${lin('grass', '#8fd66b', '#4ea84a')}${lin('lake', '#7fd8ff', '#3aa6e0')}${GLOW}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += sun(1060, 110) + cloud(260, 110, 1.1) + cloud(650, 85, 0.9);
  s += `<path d="M0 430 L180 240 L330 360 L520 210 L720 380 L900 270 L1200 400 V560 H0Z" ${A('#9fb6d8', 4)}/><path d="M180 240 L215 278 L180 290 L150 274Z M520 210 L560 252 L520 262 L486 250Z M900 270 L935 302 L900 312 L870 300Z" fill="#fff"/>`;
  s += `<path d="M0 480 Q300 450 600 492 T1200 470 V900 H0Z" fill="url(#grass)"/><ellipse cx="920" cy="560" rx="270" ry="66" ${A('url(#lake)')}/><path d="M760 560 q20 -8 40 0 M1000 576 q20 -8 40 0" stroke="#d9f4ff" stroke-width="5" fill="none"/>`;
  s += tree(90, 600, 1.5, '#2f8f5a') + tree(250, 540, 1.05, '#3aa346') + tree(1160, 640, 1.2, '#2f8f5a');
  s += rock(1100, 640, 130, 70) + rock(1020, 650, 70, 40, '#b3bac9');
  s += `<path d="M380 710 L520 470 L660 710Z" ${A('#ff8a3d')}/><path d="M520 470 L470 710 M520 470 L580 710" stroke="#e86a1e" stroke-width="5"/><path d="M496 710 L520 570 L546 710Z" ${A('#7a3a14')}/><path d="M380 710 H660" stroke="${O}" stroke-width="6"/>`;
  s += `<rect x="770" y="780" width="200" height="40" rx="18" ${A('#8a5a2b')}/><circle cx="964" cy="800" r="18" ${A('#c98a4a', 4)}/><circle cx="964" cy="800" r="8" fill="none" stroke="#8a5a2b" stroke-width="3"/>`;
  s += `<g transform="translate(700 780)">${[[-40, 20], [40, 20], [-20, 30], [20, 30], [0, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" ${A('#9aa3b5', 4)}/>`).join('')}<path d="M-34 20 L30 -6 M34 20 L-30 -6" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M-34 20 L30 -6 M34 20 L-30 -6" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/><path d="M-26 6 Q-30 -40 0 -76 Q6 -40 18 -50 Q30 -20 24 6Z" ${A('#ff8a3d', 4)}/><path d="M-10 6 Q-12 -24 2 -40 Q8 -20 14 6Z" fill="#ffe066"/></g>`;
  s += kid(860, 772, { pose: 'sit', arms: 'reach', flip: true, shirt: '#4cc9f0', pants: '#3a3350', hair: '#3a2a20', skin: '#f1c08e' }) + `<path d="M806 676 L744 712" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><ellipse cx="740" cy="714" rx="9" ry="7" ${A('#fff', 3)}/>`;
  s += kid(330, 790, { arms: 'wave', shirt: '#e8402a', pants: '#2b2340', style: 'pony', hair: '#a0522d' });
  s += grassTufts(r, 40, 620, 890);
  return s;
}
const CAMP = [{ type: 'star', x: 66, y: 386, size: 62, rot: 15, fill: '#2f8f5a' }, { type: 'spoon', x: 590, y: 640, size: 62, rot: -28, fill: '#ff8a3d' }, { type: 'fish', x: 1000, y: 572, size: 72, rot: 8, fill: '#58c0ec' }, { type: 'key', x: 850, y: 800, size: 58, rot: 4, fill: '#8a5a2b' }, { type: 'moon', x: 660, y: 82, size: 54, rot: 25, fill: '#ffffff' }, { type: 'mitten', x: 1096, y: 612, size: 52, rot: -15, fill: '#9aa3b5' }];

/* ---------- 2. 동물원 ---------- */
function zoo() {
  const r = rng(22);
  let s = `<defs>${lin('sky', '#86d8ff', '#effaff')}${lin('grass', '#93d870', '#57b04c')}${GLOW}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += sun(110, 100, 50) + cloud(400, 100, 1.15) + cloud(760, 70, 0.8);
  s += `<path d="M0 470 Q300 420 600 460 T1200 440 V900 H0Z" fill="url(#grass)"/>` + tree(1050, 520, 1.25, '#3aa346') + tree(1180, 560, 0.9, '#2f8f5a') + tree(560, 470, 0.8, '#3aa346');
  // 기린
  s += `<path d="M300 610 L282 760 M340 610 L346 760 M240 600 L230 760 M380 600 L392 760" stroke="${O}" stroke-width="20" stroke-linecap="round"/><path d="M300 610 L282 760 M340 610 L346 760 M240 600 L230 760 M380 600 L392 760" stroke="#ffcf5a" stroke-width="11" stroke-linecap="round"/>`;
  s += `<path d="M360 540 L400 320 L436 326 L410 560Z" ${A('#ffcf5a')}/><ellipse cx="310" cy="580" rx="110" ry="58" ${A('#ffcf5a')}/>`;
  for (const [x, y, q] of [[250, 560, 16], [300, 600, 14], [370, 572, 15], [410, 460, 12], [396, 380, 10], [270, 610, 10], [340, 548, 10]]) s += `<circle cx="${x}" cy="${y}" r="${q}" fill="#c98a4a"/>`;
  s += `<g transform="translate(424 300) rotate(20)"><ellipse rx="44" ry="30" ${A('#ffcf5a')}/><ellipse cx="34" cy="8" rx="20" ry="16" ${A('#ffe7a8', 4)}/><circle cx="-6" cy="-6" r="5" fill="${O}"/><path d="M-20 -26 V-46 M4 -28 V-48" stroke="${O}" stroke-width="6"/><circle cx="-20" cy="-48" r="7" fill="#c98a4a"/><circle cx="4" cy="-50" r="7" fill="#c98a4a"/><ellipse cx="-34" cy="-22" rx="14" ry="8" ${A('#ffcf5a', 4)}/></g>`;
  // 코끼리
  s += `<g transform="translate(830 620)">${shade(0, 110, 160, 16)}<rect x="-110" y="30" width="44" height="80" rx="10" ${A('#9aa3b5')}/><rect x="-40" y="40" width="44" height="72" rx="10" ${A('#9aa3b5')}/><rect x="40" y="40" width="44" height="72" rx="10" ${A('#9aa3b5')}/><rect x="96" y="30" width="40" height="80" rx="10" ${A('#9aa3b5')}/><ellipse cx="10" cy="0" rx="150" ry="96" ${A('#9aa3b5')}/><path d="M156 -10 q30 10 20 50" stroke="${O}" stroke-width="5" fill="none"/>`;
  s += `<circle cx="-140" cy="-60" r="74" ${A('#9aa3b5')}/><path d="M-200 -40 Q-230 40 -196 100 Q-180 110 -172 96 Q-196 40 -170 -10Z" ${A('#9aa3b5')}/><ellipse cx="-96" cy="-60" rx="54" ry="64" ${A('#8a93a8')}/><circle cx="-160" cy="-80" r="7" fill="${O}"/><path d="M-196 0 l-36 10" stroke="#fffdf6" stroke-width="12" stroke-linecap="round"/></g>`;
  // 울타리 · 아이들
  s += `<rect x="0" y="690" width="${W}" height="18" ${A('#c98a4a', 4)}/><rect x="0" y="736" width="${W}" height="18" ${A('#c98a4a', 4)}/>`;
  for (let x = 30; x < W; x += 90) s += `<rect x="${x}" y="664" width="22" height="120" rx="6" ${A('#b07436', 4)}/>`;
  s += `<rect y="784" width="${W}" height="116" fill="#e9d3a6"/>`;
  s += kid(500, 880, { arms: 'up', shirt: '#ff8fb3', pants: '#3a3350', style: 'pig', hair: '#1d1b2b' }) + kid(640, 890, { arms: 'reach', shirt: '#2f6fe4', pants: '#2b2340', hair: '#3a2a20', cap: '#ffd23f', skin: '#c98b5e' });
  s += `<rect x="1020" y="790" width="16" height="100" ${A('#8a5a2b', 4)}/><rect x="960" y="760" width="136" height="64" rx="8" ${A('#2fbf71')}/><circle cx="1010" cy="792" r="10" fill="#fff"/><circle cx="1036" cy="784" r="7" fill="#fff"/><circle cx="1054" cy="800" r="7" fill="#fff"/>`;
  s += grassTufts(r, 26, 480, 660);
  return s;
}
const ZOO = [{ type: 'heart', x: 336, y: 586, size: 52, rot: 10, fill: '#ffcf5a' }, { type: 'bone', x: 734, y: 562, size: 62, rot: 40, fill: '#8a93a8' }, { type: 'crown', x: 1030, y: 322, size: 56, rot: -10, fill: '#3aa346' }, { type: 'sock', x: 1130, y: 714, size: 52, rot: 80, fill: '#c98a4a' }, { type: 'umbrella', x: 412, y: 96, size: 60, rot: 10, fill: '#ffffff' }, { type: 'pencil', x: 150, y: 560, size: 74, rot: -38, fill: '#7ccc5e' }];

/* ---------- 3. 꽃 정원 ---------- */
function garden() {
  const r = rng(33);
  let s = `<defs>${lin('sky', '#8fdcff', '#eefaff')}${lin('grass', '#86d066', '#4ea84a')}${GLOW}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += sun(150, 120, 62) + cloud(820, 100, 1.1) + cloud(480, 80, 0.7);
  s += blob([[80, 400, 70], [220, 380, 80], [380, 400, 70], [540, 384, 82], [700, 400, 72], [860, 386, 80], [1020, 402, 70], [1160, 390, 76]], '#3f9e4a');
  s += `<rect y="430" width="${W}" height="${H - 430}" fill="url(#grass)"/>`;
  for (let x = 10; x < W; x += 62) s += `<path d="M${x} 540 V448 l20 -20 l20 20 V540Z" ${A('#fffdf6', 4)}/>`;
  s += `<rect y="470" width="${W}" height="14" ${A('#fffdf6', 4)}/><rect y="510" width="${W}" height="14" ${A('#fffdf6', 4)}/>`;
  s += `<path d="M80 900 Q100 640 380 600 Q560 590 600 900Z" ${A('#8a5a3b')}/>`;
  const fc = ['#ff8fb3', '#ff5fa2', '#ff8fb3', '#ffd23f', '#ff8fb3'];
  for (let i = 0; i < 34; i++) { const x = 140 + r() * 400, y = 650 + r() * 230; s += flower(x, y, fc[i % 5], 0.9 + r() * 0.3); }
  // 물뿌리개
  s += `<g transform="translate(730 720)">${shade(0, 70, 90, 10)}<path d="M50 -10 L120 -60 L128 -50 L60 10Z" ${A('#4cc9f0', 4)}/><ellipse cx="124" cy="-56" rx="10" ry="16" transform="rotate(-35 124 -56)" ${A('#4cc9f0', 4)}/><rect x="-60" y="-40" width="120" height="110" rx="16" ${A('#4cc9f0')}/><path d="M-40 -40 Q0 -100 40 -40" fill="none" stroke="${O}" stroke-width="14"/><path d="M-40 -40 Q0 -100 40 -40" fill="none" stroke="#4cc9f0" stroke-width="7"/></g>`;
  // 토끼
  s += `<g transform="translate(960 760)">${shade(0, 60, 70, 10)}<ellipse cx="-24" cy="-104" rx="14" ry="40" ${A('#fffdf6', 4)}/><ellipse cx="14" cy="-108" rx="14" ry="42" ${A('#fffdf6', 4)}/><ellipse cx="-24" cy="-104" rx="6" ry="28" fill="#ffb8c9"/><ellipse cx="14" cy="-108" rx="6" ry="30" fill="#ffb8c9"/><ellipse cx="0" cy="10" rx="56" ry="50" ${A('#fffdf6')}/><circle cx="0" cy="-50" r="38" ${A('#fffdf6')}/><circle cx="-13" cy="-54" r="5" fill="${O}"/><circle cx="13" cy="-54" r="5" fill="${O}"/><path d="M-4 -40 h8 l-4 5Z" fill="#ff7aa0"/><circle cx="58" cy="20" r="14" ${A('#fffdf6', 4)}/><path d="M-30 40 h60" stroke="${O}" stroke-width="4"/></g>`;
  // 새집
  s += `<rect x="1042" y="380" width="16" height="200" ${A('#8a5a2b', 4)}/><rect x="1000" y="300" width="100" height="90" ${A('#e8402a')}/><path d="M984 306 L1050 250 L1116 306Z" ${A('#7a2a22')}/><circle cx="1050" cy="348" r="16" fill="${O}"/>`;
  s += butterfly(640, 600, '#ffd23f') + butterfly(880, 560, '#9b5de5', 0.9) + flower(1150, 860, '#ff5fa2', 1.1) + flower(1110, 880, '#ffd23f', 1);
  s += grassTufts(r, 30, 560, 890);
  return s;
}
const GARDEN = [{ type: 'bell', x: 310, y: 740, size: 48, rot: 12, fill: '#ff8fb3' }, { type: 'key', x: 724, y: 724, size: 56, rot: -18, fill: '#4cc9f0' }, { type: 'banana', x: 150, y: 120, size: 60, rot: 30, fill: '#ffd23f' }, { type: 'mug', x: 1046, y: 356, size: 42, rot: 0, fill: '#e8402a' }, { type: 'fish', x: 600, y: 380, size: 70, rot: -10, fill: '#3f9e4a' }, { type: 'icecream', x: 836, y: 104, size: 54, rot: -20, fill: '#ffffff' }];

/* ---------- 4. 장난감 방 ---------- */
function toyroom() {
  const r = rng(44);
  let s = `<defs>${lin('wall', '#ece6ff', '#ddd4ff')}${lin('floor', '#e0b383', '#c08a52')}${lin('night', '#2a2f7a', '#5a4fb0')}</defs><rect width="${W}" height="${H}" fill="url(#wall)"/>`;
  for (let i = 0; i < 26; i++) s += `<path d="${pts(r() * W, r() * 520, 9, 4)}" fill="#fff" opacity=".7"/>`;
  s += `<rect y="600" width="${W}" height="${H - 600}" fill="url(#floor)"/><rect y="590" width="${W}" height="16" ${A('#fffdf6', 4)}/>`;
  for (let y = 640; y < H; y += 50) s += `<path d="M0 ${y} H${W}" stroke="#a87a48" stroke-width="3" opacity=".5"/>`;
  // 창문
  s += `<rect x="520" y="110" width="270" height="230" ${A('url(#night)')}/><circle cx="720" cy="170" r="26" fill="#ffe98a"/><circle cx="732" cy="162" r="22" fill="#4a46a0"/>${[[570, 160], [620, 230], [690, 280], [600, 300], [760, 260]].map(([x, y]) => `<path d="${pts(x, y, 8, 3.5)}" fill="#fff6c4"/>`).join('')}<path d="M655 110 V340 M520 225 H790" stroke="#fffdf6" stroke-width="12"/><rect x="520" y="110" width="270" height="230" fill="none" stroke="${O}" stroke-width="5"/>`;
  s += `<path d="M476 96 Q500 230 486 360 H540 Q544 230 530 96Z M834 96 Q810 230 824 360 H770 Q766 230 780 96Z" ${A('#ffd23f')}/><rect x="460" y="86" width="390" height="16" rx="8" ${A('#c98a4a', 4)}/>`;
  // 침대
  s += `<rect x="50" y="430" width="30" height="250" ${A('#c98a4a')}/><rect x="70" y="560" width="360" height="90" ${A('#c98a4a')}/><path d="M80 560 Q90 500 140 500 H420 Q440 520 430 600 H80Z" ${A('#ff8fb3')}/><path d="M100 540 H420 M100 572 H426" stroke="#ff5fa2" stroke-width="5" opacity=".6"/><ellipse cx="150" cy="500" rx="60" ry="28" ${A('#fffdf6')}/>`;
  // 협탁 · 스탠드
  s += `<rect x="440" y="500" width="90" height="100" ${A('#b07436')}/><rect x="478" y="440" width="12" height="60" ${A('#8a5a2b', 4)}/><path d="M440 446 L460 380 H510 L528 446Z" ${A('#2fbf71')}/><ellipse cx="484" cy="500" rx="40" ry="8" fill="#8a5a2b"/>`;
  // 선반
  s += `<rect x="860" y="290" width="290" height="290" ${A('#c98a4a')}/><rect x="874" y="304" width="262" height="262" fill="#8a5a2b"/><path d="M874 430 H1136" stroke="${O}" stroke-width="5"/><path d="M874 430 H1136" stroke="#c98a4a" stroke-width="10"/>`;
  s += `<g transform="translate(940 380)"><circle cx="-22" cy="-44" r="12" ${A('#c98a4a', 4)}/><circle cx="22" cy="-44" r="12" ${A('#c98a4a', 4)}/><ellipse cy="20" rx="30" ry="26" ${A('#c98a4a')}/><circle cy="-22" r="26" ${A('#c98a4a')}/><circle cx="-9" cy="-26" r="3.5" fill="${O}"/><circle cx="9" cy="-26" r="3.5" fill="${O}"/><ellipse cy="-14" rx="10" ry="7" fill="#f2d2a8"/></g>`;
  s += `<rect x="1010" y="360" width="50" height="60" ${A('#e8402a', 4)}/><rect x="1064" y="380" width="50" height="40" ${A('#2f6fe4', 4)}/><rect x="1030" y="320" width="50" height="40" ${A('#ffd23f', 4)}/>`;
  s += `<rect x="900" y="510" width="110" height="40" rx="8" ${A('#4cc9f0')}/><circle cx="924" cy="556" r="13" ${A('#2b2340', 3)}/><circle cx="986" cy="556" r="13" ${A('#2b2340', 3)}/><rect x="1040" y="470" width="80" height="84" rx="6" ${A('#ffb400', 4)}/>`;
  // 러그 · 장난감
  s += `<ellipse cx="640" cy="790" rx="380" ry="80" ${A('#4cc9f0')}/><ellipse cx="640" cy="790" rx="300" ry="56" fill="none" stroke="#fff" stroke-width="8"/><ellipse cx="640" cy="790" rx="200" ry="34" fill="none" stroke="#2f9ed0" stroke-width="8"/>`;
  s += `<g transform="translate(470 770)"><rect x="-60" y="-50" width="70" height="50" ${A('#e8402a', 4)}/><rect x="-46" y="-80" width="18" height="30" ${A('#2b2340', 4)}/><rect x="14" y="-36" width="60" height="36" ${A('#2fbf71', 4)}/><circle cx="-40" cy="6" r="12" ${A('#2b2340', 3)}/><circle cx="-6" cy="6" r="12" ${A('#2b2340', 3)}/><circle cx="44" cy="6" r="12" ${A('#2b2340', 3)}/></g>`;
  s += `<circle cx="880" cy="760" r="34" ${A('#ffd23f', 4)}/><path d="M846 760 Q880 740 914 760" stroke="#e8402a" stroke-width="6" fill="none"/>`;
  s += kid(660, 790, { pose: 'floor', arms: 'reach', shirt: '#9b5de5', pants: '#3a3350', style: 'curly', hair: '#1d1b2b', skin: '#8d5a3b' });
  return s;
}
const TOYROOM = [{ type: 'crown', x: 486, y: 418, size: 40, rot: 0, fill: '#2fbf71' }, { type: 'bone', x: 820, y: 812, size: 58, rot: 12, fill: '#4cc9f0' }, { type: 'spoon', x: 300, y: 548, size: 58, rot: 70, fill: '#ff8fb3' }, { type: 'heart', x: 508, y: 290, size: 36, rot: -10, fill: '#ffd23f' }, { type: 'fish', x: 260, y: 200, size: 66, rot: 18, fill: '#e6e0ff' }, { type: 'mitten', x: 1100, y: 330, size: 44, rot: 20, fill: '#8a5a2b', st: '#c98a4a' }];

/* ---------- 5. 과일 가게 ---------- */
function market() {
  const r = rng(55);
  let s = `<defs>${lin('wall', '#ffe2c4', '#ffd0a6')}${lin('ground', '#d8c2a4', '#bca282')}</defs><rect width="${W}" height="${H}" fill="url(#wall)"/>`;
  for (let y = 40; y < 560; y += 40) for (let x = (y / 40) % 2 ? 0 : 40; x < W; x += 80) s += `<rect x="${x}" y="${y}" width="76" height="36" fill="#ffc994" opacity=".35"/>`;
  s += `<rect y="760" width="${W}" height="140" fill="url(#ground)"/>`;
  s += `<rect x="96" y="200" width="20" height="560" ${A('#8a5a2b', 4)}/><rect x="1084" y="200" width="20" height="560" ${A('#8a5a2b', 4)}/>`;
  for (let i = 0; i < 13; i++) { const x = 80 + i * 80; s += `<path d="M${x} 160 H${x + 80} V250 Q${x + 40} 286 ${x} 250Z" ${A(i % 2 ? '#fffdf6' : '#e8402a', 4)}/>`; }
  s += `<rect x="70" y="140" width="1060" height="26" rx="8" ${A('#c9302a', 4)}/>`;
  // 가게 아이
  s += kid(600, 600, { arms: 'wave', shirt: '#2fbf71', pants: '#3a3350', hair: '#3a2a20', cap: '#fffdf6' });
  s += `<rect x="120" y="520" width="960" height="40" ${A('#c98a4a')}/>`;
  // 과일 상자
  const crate = (x) => `<rect x="${x - 115}" y="560" width="230" height="150" ${A('#d9a05a')}/><path d="M${x - 115} 610 H${x + 115} M${x - 115} 660 H${x + 115}" stroke="#a8763a" stroke-width="4"/>`;
  const pile = (x, fn, n, seed) => { const q = rng(seed); let t = ''; for (let i = 0; i < n; i++) { const px = x - 92 + q() * 184, py = 470 + q() * 90; t += fn(px, py); } return t; };
  for (const x of [240, 480, 720, 960]) s += crate(x);
  s += pile(240, (x, y) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="24" ${A('#ff3b30', 4)}/><path d="M${x.toFixed(0)} ${(y - 22).toFixed(0)} l4 -10" stroke="${O}" stroke-width="4"/>`, 16, 1);
  s += pile(480, (x, y) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="24" ${A('#ff9d3d', 4)}/><circle cx="${(x - 6).toFixed(0)}" cy="${(y - 7).toFixed(0)}" r="5" fill="#ffd09a"/>`, 16, 2);
  s += pile(720, (x, y) => blob([[x, y, 13], [x - 14, y - 16, 13], [x + 14, y - 16, 13], [x, y - 30, 13]], '#8e5bd6', 3.5), 10, 3);
  s += pile(960, (x, y) => `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="44" ry="32" ${A('#2f9e4a', 4)}/><path d="M${(x - 30).toFixed(0)} ${y.toFixed(0)} q30 -20 60 0 M${(x - 34).toFixed(0)} ${(y + 12).toFixed(0)} q34 -16 68 0" stroke="#1f7a36" stroke-width="5" fill="none"/>`, 6, 4);
  // 저울 · 손님
  s += `<rect x="1100" y="800" width="80" height="60" rx="10" ${A('#c9cce0')}/><ellipse cx="1140" cy="796" rx="50" ry="12" ${A('#9aa3b5', 4)}/>`;
  s += kid(1000, 880, { arms: 'reach', flip: true, shirt: '#ff8fb3', skirt: '#9b5de5', style: 'bob', hair: '#1d1b2b', skin: '#c98b5e' });
  s += `<path d="M120 900 Q140 780 220 790 Q280 800 290 900Z" ${A('#ffcf3f')}/>`;
  return s;
}
const MARKET = [{ type: 'banana', x: 712, y: 512, size: 56, rot: 20, fill: '#8e5bd6' }, { type: 'star', x: 470, y: 506, size: 50, rot: 0, fill: '#ff9d3d' }, { type: 'key', x: 200, y: 206, size: 58, rot: 90, fill: '#e8402a' }, { type: 'heart', x: 260, y: 516, size: 44, rot: -14, fill: '#ff3b30' }, { type: 'bell', x: 700, y: 640, size: 44, rot: 8, fill: '#d9a05a' }, { type: 'sock', x: 1010, y: 520, size: 48, rot: -30, fill: '#2f9e4a' }];

/* ---------- 6. 기차역 ---------- */
function train() {
  const r = rng(66);
  let s = `<defs>${lin('sky', '#86d8ff', '#effaff')}${lin('grass', '#93d870', '#57b04c')}${GLOW}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += sun(1110, 90, 46) + cloud(880, 120, 0.8);
  s += `<path d="M0 470 Q250 390 520 440 Q800 380 1200 430 V700 H0Z" fill="#b5e48c"/><rect y="540" width="${W}" height="${H - 540}" fill="url(#grass)"/>` + tree(1080, 600, 1.2, '#3aa346') + tree(1180, 640, 0.9, '#2f8f5a');
  // 역
  s += `<rect x="70" y="350" width="300" height="250" ${A('#fff2d6')}/><path d="M40 360 L220 250 L400 360Z" ${A('#2f6fe4')}/><rect x="180" y="470" width="80" height="130" ${A('#8a5a2b', 4)}/><rect x="100" y="440" width="60" height="60" ${A('#bfe8ff', 4)}/><rect x="290" y="440" width="60" height="60" ${A('#bfe8ff', 4)}/>`;
  s += `<circle cx="220" cy="350" r="34" ${A('#fffdf6')}/><path d="M220 350 V328 M220 350 H236" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<rect x="0" y="600" width="${W}" height="30" ${A('#c9cce0', 4)}/>`;
  // 철로
  s += `<rect y="700" width="${W}" height="70" fill="#c9a77a"/>`;
  for (let x = 10; x < W; x += 50) s += `<rect x="${x}" y="694" width="22" height="82" rx="3" ${A('#8a5a2b', 3)}/>`;
  s += `<rect y="708" width="${W}" height="8" fill="#5a5f7a"/><rect y="752" width="${W}" height="8" fill="#5a5f7a"/>`;
  // 기차
  s += `<circle cx="580" cy="410" r="36" fill="#fff"/><circle cx="610" cy="340" r="46" fill="#fff"/><circle cx="650" cy="260" r="56" fill="#fff"/><circle cx="600" cy="250" r="40" fill="#fff"/>`;
  s += `<rect x="560" y="430" width="40" height="90" ${A('#2b2340')}/><rect x="540" y="520" width="240" height="140" rx="14" ${A('#e8402a')}/><rect x="700" y="450" width="140" height="210" rx="10" ${A('#e8402a')}/><rect x="722" y="474" width="96" height="70" rx="8" ${A('#bfe8ff', 4)}/><path d="M520 660 L560 610 H540Z" ${A('#ffd23f', 4)}/><circle cx="556" cy="560" r="18" ${A('#ffe066', 4)}/>`;
  for (const x of [600, 690, 790]) s += `<circle cx="${x}" cy="680" r="34" ${A('#2b2340')}/><circle cx="${x}" cy="680" r="12" fill="#ffd23f"/>`;
  s += `<rect x="860" y="520" width="190" height="140" rx="12" ${A('#2f6fe4')}/><rect x="880" y="540" width="60" height="50" rx="6" ${A('#bfe8ff', 4)}/><rect x="966" y="540" width="60" height="50" rx="6" ${A('#bfe8ff', 4)}/><circle cx="900" cy="680" r="28" ${A('#2b2340')}/><circle cx="1010" cy="680" r="28" ${A('#2b2340')}/>`;
  s += kid(770, 560, { s: 0.45, arms: 'wave', shirt: '#ffd23f', pants: '#3a3350', hair: '#3a2a20', cap: '#2f6fe4' }).replace('<g transform', '<g opacity="1" transform');
  // 승강장의 아이
  s += kid(420, 600, { arms: 'wave', shirt: '#9b5de5', pants: '#3a3350', style: 'pony', hair: '#a0522d' });
  s += grassTufts(r, 40, 790, 890);
  return s;
}
const TRAIN = [{ type: 'umbrella', x: 640, y: 262, size: 58, rot: -12, fill: '#ffffff' }, { type: 'mitten', x: 620, y: 590, size: 50, rot: 14, fill: '#e8402a' }, { type: 'fish', x: 300, y: 318, size: 58, rot: -30, fill: '#2f6fe4' }, { type: 'pencil', x: 371, y: 735, size: 68, rot: 90, fill: '#8a5a2b' }, { type: 'icecream', x: 1060, y: 420, size: 54, rot: 15, fill: '#3aa346' }, { type: 'moon', x: 1110, y: 90, size: 44, rot: 0, fill: '#ffd23f' }];

/* ---------- 7. 해적선 ---------- */
function ship() {
  const r = rng(77);
  let s = `<defs>${lin('sky', '#7fd3ff', '#e6f6ff')}${lin('sea', '#3aa6e0', '#1a6fb0')}${GLOW}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += sun(120, 110, 52) + cloud(800, 90, 0.9);
  s += `<rect y="520" width="${W}" height="${H - 520}" fill="url(#sea)"/>`;
  // 섬
  s += `<path d="M880 640 Q960 540 1100 548 Q1200 556 1200 640Z" ${A('#f6d58e')}/>` + `<path d="M1010 600 C1020 520 990 430 1030 330" stroke="${O}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M1010 600 C1020 520 990 430 1030 330" stroke="#a46a35" stroke-width="20" fill="none" stroke-linecap="round"/>`;
  [[-150, 1.1], [-100, 1], [-50, 1.05], [-10, 0.9], [30, 0.9], [200, 1]].forEach(([a, k]) => { s += `<g transform="translate(1030 330) rotate(${a}) scale(${k})"><path d="M0 0 Q70 -36 150 6 Q80 -4 0 12Z" ${A('#2f9e4a', 4)}/></g>`; });
  s += `<rect x="1080" y="580" width="70" height="44" ${A('#9a5a2b', 4)}/><path d="M1080 584 Q1115 556 1150 584Z" ${A('#6b3a1c', 4)}/><rect x="1108" y="588" width="14" height="14" fill="#ffd23f"/>`;
  // 배
  s += `<path d="M560 140 V520" stroke="${O}" stroke-width="14"/><path d="M560 140 V520" stroke="#6b3a1c" stroke-width="8"/><path d="M360 260 V520" stroke="${O}" stroke-width="12"/><path d="M360 260 V520" stroke="#6b3a1c" stroke-width="6"/>`;
  s += `<path d="M566 170 Q690 300 566 480Z" ${A('#fffdf6')}/><path d="M554 190 Q420 320 554 470Z" ${A('#fffdf6')}/><path d="M354 290 Q260 380 354 480Z" ${A('#fffdf6')}/><path d="M560 140 L640 170 L560 200Z" ${A('#e8402a', 4)}/><path d="${pts(586, 170, 12, 5)}" fill="#ffd23f"/>`;
  s += `<path d="M220 520 H760 L700 650 H280Z" ${A('#8a4b2a')}/><path d="M240 556 H744 M260 600 H724" stroke="#6b3519" stroke-width="5"/>${[330, 430, 530, 630].map(x => `<circle cx="${x}" cy="580" r="12" ${A('#2b2340', 3)}/>`).join('')}`;
  s += kid(300, 520, { s: 0.6, arms: 'wave', shirt: '#e8402a', stripe: '#fff', pants: '#2b2340', hair: '#3a2a20' }) + kid(680, 520, { s: 0.6, arms: 'up', shirt: '#fffdf6', stripe: '#2f6fe4', pants: '#3a3350', style: 'pig', hair: '#1d1b2b', skin: '#c98b5e' });
  // 물결
  for (let row = 0; row < 6; row++) for (let x = -40 + (row % 2) * 40; x < W; x += 80) s += `<path d="M${x} ${640 + row * 46} q20 -14 40 0" fill="none" stroke="#bfeaff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  s += `<g transform="translate(150 700) rotate(-20)"><ellipse rx="40" ry="16" ${A('#ff8fb3', 4)}/></g>` + `<path d="M840 860 q30 -60 60 0 q-30 -10 -60 0Z" ${A('#4cc9f0', 4)}/>`;
  return s;
}
const SHIP = [{ type: 'key', x: 470, y: 360, size: 60, rot: 30, fill: '#fffdf6' }, { type: 'bone', x: 260, y: 786, size: 62, rot: -10, fill: '#2a86c8', st: '#bfeaff' }, { type: 'crown', x: 1110, y: 300, size: 48, rot: 20, fill: '#2f9e4a' }, { type: 'spoon', x: 680, y: 606, size: 56, rot: 90, fill: '#8a4b2a' }, { type: 'heart', x: 604, y: 186, size: 34, rot: 0, fill: '#e8402a' }, { type: 'bell', x: 960, y: 612, size: 42, rot: -12, fill: '#f6d58e' }];

/* ---------- 8. 밤의 성 ---------- */
function castle() {
  const r = rng(88);
  let s = `<defs>${lin('sky', '#141a46', '#3a3a8a')}${lin('hill', '#2e6b4a', '#1f4a34')}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  for (let i = 0; i < 90; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * 500).toFixed(0)}" r="${(1 + r() * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
  s += `<circle cx="1000" cy="150" r="140" fill="#ffe066" opacity=".12"/><circle cx="1000" cy="150" r="78" ${A('#ffe066', 0)}/><circle cx="980" cy="134" r="12" fill="#f2cf4a"/><circle cx="1024" cy="176" r="16" fill="#f2cf4a"/>`;
  s += `<path d="M0 600 Q300 520 600 580 T1200 560 V900 H0Z" fill="url(#hill)"/>`;
  // 성
  const wall = '#a7a3c4', roof = '#7a4fc8';
  s += `<rect x="360" y="380" width="480" height="300" ${A(wall)}/>`;
  for (let y = 400; y < 680; y += 36) for (let x = 370 + ((y - 400) / 36 % 2) * 30; x < 830; x += 60) s += `<rect x="${x}" y="${y}" width="52" height="28" fill="none" stroke="#8d88b0" stroke-width="3"/>`;
  s += `<path d="M360 380 v-24 h40 v24 h40 v-24 h40 v24 h40 v-24 h40 v24 h40 v-24 h40 v24 h40 v-24 h40 v24 h40 v-24 h40 v24 h40 v-24 h40 v24" ${A(wall, 4)}/>`;
  for (const [x, w, h] of [[300, 120, 420], [780, 120, 420], [540, 120, 520]]) s += `<rect x="${x}" y="${680 - h}" width="${w}" height="${h}" ${A(wall)}/><path d="M${x - 16} ${680 - h} L${x + w / 2} ${680 - h - 120} L${x + w + 16} ${680 - h}Z" ${A(roof)}/><path d="M${x + w / 2} ${680 - h - 120} V${680 - h - 170}" stroke="${O}" stroke-width="4"/><path d="M${x + w / 2 + 2} ${680 - h - 168} l34 12 l-34 12Z" fill="#ffd23f"/><rect x="${x + w / 2 - 16}" y="${680 - h + 60}" width="32" height="46" rx="16" ${A('#ffe066', 4)}/>`;
  s += `<path d="M540 680 V590 a60 60 0 0 1 120 0 V680Z" ${A('#6b3a1c')}/><path d="M560 600 V680 M580 590 V680 M600 586 V680 M620 590 V680 M640 600 V680" stroke="${O}" stroke-width="3"/>`;
  s += `<path d="M560 680 L520 900 H680 L640 680Z" fill="#c9a77a" opacity=".8"/>`;
  // 나무 · 반딧불
  s += tree(110, 760, 1.4, '#2a5a3a') + tree(1120, 760, 1.3, '#2a5a3a');
  for (let i = 0; i < 30; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(560 + r() * 320).toFixed(0)}" r="5" fill="#fff59a"/><circle cx="${(r() * W).toFixed(0)}" cy="${(560 + r() * 320).toFixed(0)}" r="0" fill="none"/>`;
  s += kid(860, 860, { arms: 'up', shirt: '#4cc9f0', pants: '#2b2340', hair: '#3a2a20', cap: '#ffd23f' }) + kid(380, 860, { arms: 'wave', shirt: '#ff8fb3', skirt: '#9b5de5', style: 'pig', hair: '#a0522d', bow: '#ffd23f' });
  return s;
}
const CASTLE = [{ type: 'fish', x: 450, y: 520, size: 62, rot: 10, fill: '#a7a3c4' }, { type: 'banana', x: 1010, y: 150, size: 56, rot: -20, fill: '#ffe066' }, { type: 'mug', x: 360, y: 210, size: 40, rot: 0, fill: '#7a4fc8' }, { type: 'sock', x: 230, y: 640, size: 56, rot: 30, fill: '#2a5e40', st: '#8cc4a0' }, { type: 'key', x: 700, y: 100, size: 60, rot: -10, fill: '#232a66', st: '#9fb0ee' }, { type: 'umbrella', x: 1120, y: 560, size: 56, rot: 14, fill: '#2a5a3a', st: '#86b896' }];

/* ---------- 9. 공룡 나라 ---------- */
function dino() {
  const r = rng(99);
  let s = `<defs>${lin('sky', '#ffd9a0', '#fff3dc')}${lin('ground', '#c9d97a', '#9bb85a')}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += `<path d="M700 520 L860 200 H960 L1120 520Z" ${A('#9a6a4a')}/><path d="M860 200 Q880 250 910 220 Q930 260 960 200Z" fill="#ff6a3d"/>`;
  s += `<circle cx="880" cy="160" r="40" fill="#d8d8e0"/><circle cx="930" cy="120" r="52" fill="#d8d8e0"/><circle cx="980" cy="80" r="44" fill="#d8d8e0"/><circle cx="900" cy="96" r="34" fill="#d8d8e0"/>`;
  s += `<path d="M0 520 Q300 470 600 510 T1200 500 V900 H0Z" fill="url(#ground)"/><path d="M700 900 Q860 760 1200 720 V900Z" ${A('#5ec8f2')}/><path d="M860 820 q20 -8 40 0 M1000 790 q20 -8 40 0" stroke="#d9f4ff" stroke-width="5" fill="none"/>`;
  // 고사리
  const fern = (x, y, k, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0 Q-10 -80 10 -160" stroke="${O}" stroke-width="10" fill="none"/><path d="M0 0 Q-10 -80 10 -160" stroke="#3aa346" stroke-width="5" fill="none"/>${Array.from({ length: 7 }, (_, i) => `<ellipse cx="${i % 2 ? 22 : -22}" cy="${-20 - i * 20}" rx="24" ry="9" transform="rotate(${i % 2 ? -25 : 25} ${i % 2 ? 22 : -22} ${-20 - i * 20})" ${A('#3aa346', 3.5)}/>`).join('')}</g>`;
  s += fern(90, 640, 1.3, -10) + fern(160, 650, 1, 10) + fern(1150, 560, 1, 0);
  // 목 긴 공룡
  const dg = '#6cc25a';
  s += `<g transform="translate(360 560)">${shade(0, 120, 180, 16)}${[-110, -40, 50, 120].map(x => `<rect x="${x}" y="40" width="40" height="80" rx="12" ${A(dg)}/>`).join('')}<path d="M150 0 Q240 30 300 100 Q220 60 150 40Z" ${A(dg)}/><ellipse rx="170" ry="90" ${A(dg)}/><path d="M-120 -40 Q-170 -200 -120 -320 L-80 -310 Q-120 -200 -70 -60Z" ${A(dg)}/><ellipse cx="-100" cy="-330" rx="50" ry="32" ${A(dg)}/><circle cx="-84" cy="-340" r="6" fill="${O}"/><path d="M-130 -318 q14 10 28 2" stroke="${O}" stroke-width="4" fill="none"/>${[[-60, -60], [0, -84], [60, -76], [110, -50]].map(([x, y]) => `<path d="M${x - 18} ${y + 10} L${x} ${y - 22} L${x + 18} ${y + 10}Z" ${A('#ffb400', 4)}/>`).join('')}<ellipse cx="20" cy="10" rx="40" ry="20" fill="#9ad889"/></g>`;
  // 트리케라톱스
  s += `<g transform="translate(760 720) scale(-1 1)">${shade(0, 74, 130, 12)}${[-70, -10, 40, 90].map(x => `<rect x="${x}" y="20" width="34" height="56" rx="10" ${A('#ff8a3d')}/>`).join('')}<path d="M120 0 Q180 20 200 60 Q150 40 110 30Z" ${A('#ff8a3d')}/><ellipse rx="130" ry="70" ${A('#ff8a3d')}/><path d="M-90 -80 Q-170 -100 -170 -10 Q-150 40 -100 20Z" ${A('#ffb46b')}/><ellipse cx="-150" cy="0" rx="56" ry="42" ${A('#ff8a3d')}/><path d="M-170 -30 L-220 -50 L-176 -16Z M-140 -36 L-170 -90 L-126 -40Z M-200 8 L-226 4 L-202 18Z" ${A('#fffdf6', 3.5)}/><circle cx="-160" cy="-6" r="6" fill="${O}"/></g>`;
  // 둥지 · 알
  s += `<ellipse cx="200" cy="800" rx="130" ry="44" ${A('#b07436')}/><path d="M90 790 q30 -20 60 0 q30 -20 60 0 q30 -20 60 0" stroke="#8a5a2b" stroke-width="5" fill="none"/>`;
  for (const [x, y] of [[150, 770], [210, 760], [260, 776]]) s += `<ellipse cx="${x}" cy="${y}" rx="30" ry="40" ${A('#fff2d0')}/><circle cx="${x - 8}" cy="${y - 10}" r="5" fill="#ffcf8a"/><circle cx="${x + 10}" cy="${y + 8}" r="6" fill="#ffcf8a"/>`;
  s += rock(600, 840, 150, 80) + rock(500, 860, 80, 50, '#b3bac9');
  s += kid(1030, 720, { s: 0.85, arms: 'up', shirt: '#2fbf71', pants: '#3a3350', hair: '#3a2a20', cap: '#e8402a' });
  return s;
}
const DINO = [{ type: 'pencil', x: 96, y: 560, size: 64, rot: -70, fill: '#3aa346' }, { type: 'star', x: 400, y: 540, size: 50, rot: 10, fill: '#6cc25a' }, { type: 'spoon', x: 934, y: 120, size: 56, rot: 30, fill: '#d8d8e0' }, { type: 'sock', x: 210, y: 760, size: 38, rot: -10, fill: '#fff2d0' }, { type: 'heart', x: 1060, y: 840, size: 50, rot: 0, fill: '#5ec8f2' }, { type: 'mitten', x: 610, y: 810, size: 48, rot: 20, fill: '#9aa3b5' }];

/* ---------- 10. 비 오는 거리 ---------- */
function rainy() {
  const r = rng(111);
  let s = `<defs>${lin('sky', '#9aa8c4', '#d6deea')}${lin('road', '#7a8296', '#5f667a')}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  const bl = [[40, 160, 200, '#f6b8c8'], [250, 240, 170, '#ffe0a6'], [430, 120, 200, '#b8d8f6'], [640, 200, 180, '#c8f0c8'], [830, 150, 190, '#e0c8f6'], [1030, 230, 170, '#f6d0b0']];
  for (const [x, y, w, c] of bl) { s += `<rect x="${x}" y="${y}" width="${w}" height="${620 - y}" ${A(c)}/>`; for (let wy = y + 30; wy < 520; wy += 70) for (let wx = x + 24; wx < x + w - 40; wx += 60) s += `<rect x="${wx}" y="${wy}" width="36" height="44" ${A(r() > 0.5 ? '#ffe9a8' : '#8fa4c8', 3)}/>`; }
  s += `<path d="M840 470 H1020 L1000 520 H860Z" ${A('#2fbf71')}/><path d="M860 470 v50 M900 470 v50 M940 470 v50 M980 470 v50" stroke="#fff" stroke-width="10" opacity=".7"/>`;
  s += `<rect y="600" width="${W}" height="60" ${A('#c9cce0', 4)}/><rect y="660" width="${W}" height="240" fill="url(#road)"/>`;
  for (let x = 20; x < W; x += 160) s += `<rect x="${x}" y="770" width="90" height="12" fill="#fff" opacity=".8"/>`;
  // 신호등
  s += `<rect x="1150" y="400" width="14" height="210" ${A('#5a5f7a', 4)}/><rect x="1126" y="330" width="62" height="130" rx="12" ${A('#2b2340')}/><circle cx="1157" cy="362" r="14" fill="#e8402a"/><circle cx="1157" cy="396" r="14" fill="#5a4a2a"/><circle cx="1157" cy="430" r="14" fill="#2a4a3a"/>`;
  // 버스
  s += `<rect x="560" y="560" width="420" height="170" rx="22" ${A('#ffcf3f')}/>${[600, 680, 760, 840].map(x => `<rect x="${x}" y="590" width="60" height="56" rx="6" ${A('#bfe8ff', 4)}/>`).join('')}<rect x="920" y="590" width="46" height="110" rx="6" ${A('#bfe8ff', 4)}/><rect x="560" y="676" width="420" height="10" fill="#ff8a3d"/><circle cx="650" cy="736" r="30" ${A('#2b2340')}/><circle cx="890" cy="736" r="30" ${A('#2b2340')}/><circle cx="650" cy="736" r="10" fill="#c9cce0"/><circle cx="890" cy="736" r="10" fill="#c9cce0"/>`;
  // 우산 쓴 아이들
  const umb = (x, y, c) => `<path d="M${x} ${y} V${y + 80}" stroke="${O}" stroke-width="5"/><path d="M${x - 70} ${y + 4} Q${x} ${y - 80} ${x + 70} ${y + 4} Q${x + 52} ${y - 8} ${x + 35} ${y + 4} Q${x + 17} ${y - 8} ${x} ${y + 4} Q${x - 17} ${y - 8} ${x - 35} ${y + 4} Q${x - 52} ${y - 8} ${x - 70} ${y + 4}Z" ${A(c)}/>`;
  s += kid(440, 860, { arms: 'up', shirt: '#ffd23f', pants: '#2f6fe4', hair: '#3a2a20', shoe: '#e8402a' }) + umb(470, 600, '#ff8a3d');
  s += kid(200, 820, { arms: 'up', flip: true, shirt: '#e8402a', skirt: '#2b2340', style: 'bob', hair: '#1d1b2b', shoe: '#ffd23f', skin: '#c98b5e' }) + umb(160, 570, '#4cc9f0');
  // 웅덩이 · 고양이
  s += `<ellipse cx="300" cy="840" rx="120" ry="30" ${A('#8fc8e8', 4)}/><ellipse cx="300" cy="840" rx="70" ry="14" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/><ellipse cx="1060" cy="820" rx="90" ry="24" ${A('#8fc8e8', 4)}/>`;
  s += `<g transform="translate(930 590)"><ellipse cx="0" cy="0" rx="30" ry="22" ${A('#3a3350', 4)}/><circle cx="26" cy="-20" r="18" ${A('#3a3350', 4)}/><path d="M14 -34 l4 -14 l10 10Z M32 -36 l8 -12 l4 14Z" fill="#3a3350"/><circle cx="30" cy="-22" r="3" fill="#ffe066"/></g>`;
  for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * H; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-6 18" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>`; }
  return s;
}
const RAINY = [{ type: 'fish', x: 330, y: 840, size: 52, rot: 0, fill: '#8fc8e8' }, { type: 'bone', x: 760, y: 700, size: 58, rot: -8, fill: '#ffcf3f' }, { type: 'crown', x: 140, y: 220, size: 50, rot: -10, fill: '#f6b8c8' }, { type: 'banana', x: 500, y: 570, size: 46, rot: 20, fill: '#ff8a3d' }, { type: 'icecream', x: 700, y: 280, size: 46, rot: 0, fill: '#c8f0c8' }, { type: 'bell', x: 944, y: 494, size: 40, rot: 10, fill: '#2fbf71' }];

const P = (id, name, draw, items) => ({ id, name, draw: () => draw() + items.map(hide).join(''), items: items.map(it => ({ type: it.type, label: ITEMS[it.type].label, x: it.x, y: it.y, r: Math.round(it.size * 0.6) })) });
export const PUZZLES = [
  P('camp', '숲속 캠핑', camp, CAMP), P('zoo', '동물원', zoo, ZOO), P('garden', '꽃 정원', garden, GARDEN), P('toyroom', '장난감 방', toyroom, TOYROOM), P('market', '과일 가게', market, MARKET),
  P('train', '기차역', train, TRAIN), P('ship', '해적선', ship, SHIP), P('castle', '밤의 성', castle, CASTLE), P('dino', '공룡 나라', dino, DINO), P('rainy', '비 오는 거리', rainy, RAINY),
];
