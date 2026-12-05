// 그림 공통 도우미: 1200x900 그림책 스타일 SVG
export const W = 1200, H = 900, O = '#2b2340';

export const A = (f, s = 5) => `fill="${f}"` + (s ? ` stroke="${O}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round"` : '');
export const lin = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
export const rad = (id, a, b, oa = 1, ob = 0) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${oa}"/><stop offset="1" stop-color="${b}" stop-opacity="${ob}"/></radialGradient>`;
export const rng = seed => { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; };
export const pts = (cx, cy, R, r, n = 5, rot = -90) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (rot + 180 * i / n) * Math.PI / 180, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return d + 'Z'; };
export const shade = (x, y, rx, ry, o = 0.16) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#1b1030" opacity="${o}"/>`;
// 여러 원을 하나의 덩어리처럼: 윤곽 먼저, 채움 나중
export const blob = (circles, fill, s = 5) => circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + s / 2}" fill="${O}"/>`).join('') + circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - s / 2}" fill="${fill}"/>`).join('');
export const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="22" rx="92" ry="26" fill="#d9efff"/><circle cx="-40" cy="4" r="38" fill="#fff"/><circle cx="12" cy="-14" r="50" fill="#fff"/><circle cx="58" cy="8" r="32" fill="#fff"/><ellipse cx="0" cy="18" rx="90" ry="22" fill="#fff"/></g>`;
const grain = `<filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .08  0 0 0 0 .2  0 0 0 .09 0"/></filter><rect width="${W}" height="${H}" filter="url(#gr)"/>`;
export const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}${grain}</svg>`;
export const fish = (x, y, s, body, stripe, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M-46 0 L-78 -26 L-74 0 L-78 26Z" ${A(body, 5 / s)}/><ellipse rx="52" ry="32" ${A(body, 5 / s)}/><path d="M-6 -31 Q4 0 -6 31 M18 -26 Q26 0 18 26" fill="none" stroke="${stripe}" stroke-width="${9}"/><path d="M-6 -31 Q4 0 -6 31 M18 -26 Q26 0 18 26" fill="none" stroke="${O}" stroke-width="2"/><circle cx="32" cy="-8" r="9" fill="#fff"/><circle cx="34" cy="-8" r="5" fill="${O}"/><path d="M38 12 q6 3 10 -2" fill="none" stroke="${O}" stroke-width="3"/></g>`;
export const gull = (x, y, s = 1) => `<path d="M${x - 34 * s} ${y} q${17 * s} -22 ${34 * s} 0 q${17 * s} -22 ${34 * s} 0" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
export const line2 = (d, color, w) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const tree = (x, y, s = 1, c = '#3aa346') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0 L-10 -90 H10 L14 0Z" ${A('#8a5a2b', 5 / s)}/>${blob([[0, -140, 66], [-50, -108, 44], [50, -108, 44], [-30, -170, 42], [34, -172, 40]], c, 5 / s)}<path d="M-40 -150 q30 -30 70 -20" stroke="#ffffff" stroke-opacity=".25" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
export const flower = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-34" stroke="#2f8f3a" stroke-width="5"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-48" rx="8" ry="12" transform="rotate(${a} 0 -38)" fill="${c}" stroke="${O}" stroke-width="2.5"/>`).join('')}<circle cx="0" cy="-38" r="6" fill="#ffd23f" stroke="${O}" stroke-width="2.5"/></g>`;
export const butterfly = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-14" cy="-8" rx="14" ry="12" ${A(c, 3)}/><ellipse cx="14" cy="-8" rx="14" ry="12" ${A(c, 3)}/><ellipse cx="-11" cy="10" rx="10" ry="9" ${A(c, 3)}/><ellipse cx="11" cy="10" rx="10" ry="9" ${A(c, 3)}/><rect x="-3" y="-16" width="6" height="34" rx="3" fill="${O}"/><path d="M-2 -16 q-6 -10 -10 -12 M2 -16 q6 -10 10 -12" stroke="${O}" stroke-width="2" fill="none"/></g>`;

/* 아이 캐릭터
   (x, y) 서 있으면 발바닥, 앉아 있으면 엉덩이(앉은 자리) 위치. 기본 키 약 210px.
   pose: stand | sit(의자·그네) | floor(바닥에 다리 뻗고)
   arms: down | up | wave | hold | reach | throw */
export function kid(x, y, o = {}) {
  const { s = 1, skin = '#ffd7b5', hair = '#3a2a20', style = 'short', shirt = '#ff6b6b', pants = '#3f6fd8', shoe = '#ffffff', pose = 'stand', arms = 'down', flip = false, cap = null, bow = null, glasses = false, skirt = null, mitt = null, stripe = null, goggles = null } = o;
  const sit = pose !== 'stand';
  let g = `<g transform="translate(${x} ${sit ? y + 66 * s : y}) scale(${flip ? -s : s} ${s})">`;
  if (!sit) g += shade(0, 0, 38, 8);
  // 다리
  if (!sit) {
    if (skirt) g += `<rect x="-15" y="-62" width="11" height="58" ${A(skin, 4)}/><rect x="4" y="-62" width="11" height="58" ${A(skin, 4)}/>`;
    else g += `<rect x="-18" y="-72" width="16" height="66" ${A(pants, 4)}/><rect x="2" y="-72" width="16" height="66" ${A(pants, 4)}/>`;
    g += `<ellipse cx="-13" cy="-5" rx="15" ry="8" ${A(shoe, 4)}/><ellipse cx="13" cy="-5" rx="15" ry="8" ${A(shoe, 4)}/>`;
  } else {
    const p = skirt || pants;
    g += `<rect x="-18" y="-76" width="54" height="26" rx="10" ${A(p, 4)}/>`;
    if (pose === 'floor') g += `<rect x="24" y="-74" width="50" height="22" rx="8" ${A(skirt ? skin : p, 4)}/><ellipse cx="80" cy="-66" rx="9" ry="15" ${A(shoe, 4)}/>`;
    else g += `<rect x="22" y="-62" width="20" height="50" rx="7" ${A(skirt ? skin : p, 4)}/><ellipse cx="40" cy="-10" rx="16" ry="8" ${A(shoe, 4)}/>`;
  }
  // 몸
  g += `<rect x="-27" y="-134" width="54" height="70" rx="18" ${A(shirt, 4)}/>`;
  if (stripe) g += `<path d="M-24 -112 H24 M-25 -94 H25" stroke="${stripe}" stroke-width="7"/>`;
  if (skirt && !sit) g += `<path d="M-26 -80 L-38 -44 H38 L26 -80Z" ${A(skirt, 4)}/>`;
  // 팔
  const H2 = { down: [[-36, -76], [36, -76]], up: [[-44, -182], [44, -182]], wave: [[-36, -76], [48, -178]], hold: [[-30, -150], [30, -150]], reach: [[40, -110], [54, -98]], throw: [[-38, -80], [52, -174]] }[arms];
  H2.forEach(([hx, hy], i) => {
    const sx = i ? 22 : -22, sy = -120;
    g += `<path d="M${sx} ${sy} L${hx} ${hy}" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M${sx} ${sy} L${hx} ${hy}" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>`;
    g += `<circle cx="${sx}" cy="${sy + 2}" r="12" ${A(shirt, 4)}/><circle cx="${hx}" cy="${hy}" r="${mitt ? 11 : 9}" ${A(mitt || skin, 3.5)}/>`;
  });
  // 뒷머리
  if (style === 'bob') g += `<path d="M-43 -126 Q-52 -208 0 -208 Q52 -208 43 -126Z" ${A(hair, 4)}/>`;
  if (style === 'pony') g += `<ellipse cx="-46" cy="-170" rx="15" ry="28" transform="rotate(-25 -46 -170)" ${A(hair, 4)}/>`;
  if (style === 'pig') g += `<ellipse cx="-48" cy="-150" rx="13" ry="24" ${A(hair, 4)}/><ellipse cx="48" cy="-150" rx="13" ry="24" ${A(hair, 4)}/>`;
  // 머리
  g += `<circle cx="-36" cy="-156" r="8" ${A(skin, 3)}/><circle cx="36" cy="-156" r="8" ${A(skin, 3)}/><circle cx="0" cy="-160" r="36" ${A(skin, 4)}/>`;
  if (style === 'short') g += `<path d="M-37 -158 Q-42 -206 0 -205 Q42 -206 37 -158 Q30 -182 6 -180 Q-8 -192 -20 -178 Q-30 -172 -37 -158Z" ${A(hair, 4)}/>`;
  if (style === 'bob' || style === 'pony' || style === 'pig') g += `<path d="M-37 -160 Q-40 -202 0 -202 Q40 -202 37 -160 Q22 -178 0 -176 Q-22 -178 -37 -160Z" ${A(hair, 4)}/>`;
  if (style === 'pig') g += `<circle cx="-40" cy="-168" r="5" fill="#ff5fa2"/><circle cx="40" cy="-168" r="5" fill="#ff5fa2"/>`;
  if (style === 'curly') g += blob([[-26, -188, 16], [0, -198, 18], [26, -188, 16], [-37, -168, 12], [37, -168, 12]], hair, 4);
  // 얼굴
  g += `<circle cx="-12" cy="-156" r="4.5" fill="${O}"/><circle cx="12" cy="-156" r="4.5" fill="${O}"/><path d="M-10 -140 Q0 -130 10 -140" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/><circle cx="-22" cy="-144" r="6" fill="#ff8fa3" opacity=".55"/><circle cx="22" cy="-144" r="6" fill="#ff8fa3" opacity=".55"/>`;
  if (glasses) g += `<circle cx="-13" cy="-156" r="11" fill="none" stroke="${O}" stroke-width="3"/><circle cx="13" cy="-156" r="11" fill="none" stroke="${O}" stroke-width="3"/><path d="M-2 -156 H2" stroke="${O}" stroke-width="3"/>`;
  if (goggles) g += `<path d="M-36 -158 H36" stroke="${O}" stroke-width="6"/><ellipse cx="-13" cy="-157" rx="13" ry="10" ${A(goggles, 3.5)}/><ellipse cx="13" cy="-157" rx="13" ry="10" ${A(goggles, 3.5)}/><path d="M-19 -161 l6 -3 M7 -161 l6 -3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  if (cap) g += `<path d="M-38 -166 Q-38 -208 0 -208 Q38 -208 38 -166Z" ${A(cap, 4)}/><path d="M22 -170 Q52 -172 64 -164 Q46 -156 22 -160Z" ${A(cap, 4)}/><circle cx="0" cy="-208" r="5" ${A(cap, 3)}/>`;
  if (bow) g += `<g transform="translate(24 -194) rotate(20)"><path d="M0 0 L-18 -11 L-18 11Z M0 0 L18 -11 L18 11Z" ${A(bow, 3)}/><circle r="5" ${A(bow, 3)}/></g>`;
  return g + '</g>';
}

/* 물 위로 머리·어깨만 나온 아이 (y = 물 높이) */
export function swimmer(x, y, o = {}) {
  const { skin = '#ffd7b5', hair = '#3a2a20', style = 'short', ring = null, goggles = null, cap = null } = o;
  let g = `<g transform="translate(${x} ${y})">`;
  if (ring) g += `<ellipse cx="0" cy="6" rx="62" ry="22" ${A(ring, 4)}/>`;
  g += `<path d="M-30 14 Q-34 -10 0 -12 Q34 -10 30 14Z" ${A(skin, 4)}/>`;
  g += `<path d="M-26 -2 L-58 -34" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M-26 -2 L-58 -34" stroke="${skin}" stroke-width="10" stroke-linecap="round"/><path d="M26 -2 L58 -34" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M26 -2 L58 -34" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>`;
  if (ring) g += `<path d="M-62 6 A62 22 0 0 0 62 6 L48 6 A48 12 0 0 1 -48 6Z" ${A(ring, 4)}/><path d="M-40 18 l10 -8 M10 22 l10 -8" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
  g += `<g transform="translate(0 112)">` + kidHead(skin, hair, style, goggles, cap) + `</g>`;
  g += `<ellipse cx="0" cy="${ring ? 24 : 14}" rx="${ring ? 76 : 50}" ry="10" fill="none" stroke="#fff" stroke-width="4" opacity=".75"/>`;
  return g + '</g>';
}
function kidHead(skin, hair, style, goggles, cap) {
  // kid() 의 머리 부분만 (y 기준은 kid() 와 같음)
  const k = kid(0, 0, { skin, hair, style, goggles, cap, shirt: 'none' });
  const start = k.indexOf('<circle cx="-36" cy="-156"'), back = style === 'bob' ? k.indexOf('<path d="M-43') : style === 'pony' ? k.indexOf('<ellipse cx="-46"') : style === 'pig' ? k.indexOf('<ellipse cx="-48"') : start;
  return k.slice(back, k.length - 4);
}
