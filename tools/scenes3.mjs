// 묶음 3: 3D 친구들 — Microsoft Fluent Emoji 3D(MIT) 그림을 배경 위에 배치한다.
// 배경·앞가림은 SVG, 물건은 img/fluent/*.png. 게임이 시작할 때 a/b 두 장으로 합성한다.
// 스프라이트: [그림이름, x, y, 크기(px), { id, flip, rot, shadow }]
// 틀린 곳: { id, kind: 'remove' | 'swap' | 'flip', to, label, easy }
import { W, H, O, A, lin, rad, rng, pts, blob, cloud } from './lib.mjs';

const GLOW = rad('glow', '#fff7c9', '#fff7c9', 0.95, 0);
const grass = (r, n, y0, y1, c) => { let s = ''; for (let i = 0; i < n; i++) { const x = r() * W, y = y0 + r() * (y1 - y0); s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-6 -16 M${x.toFixed(0)} ${y.toFixed(0)} l0 -18 M${x.toFixed(0)} ${y.toFixed(0)} l6 -16" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; } return s; };
const bush = (x, y, k, c) => blob([[x - 50 * k, y, 46 * k], [x, y - 26 * k, 58 * k], [x + 52 * k, y, 44 * k], [x, y + 8 * k, 50 * k]], c, 0);

/* ---------- 1. 정글 ---------- */
function jungle() {
  const r = rng(301);
  let bg = `<defs>${lin('sky', '#9be7c4', '#e9fbe4')}${lin('g', '#7bc85a', '#3f9e3f')}${lin('river', '#7fd8ff', '#2f9ed0')}${GLOW}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  bg += `<circle cx="1050" cy="110" r="160" fill="url(#glow)"/>`;
  bg += blob([[60, 330, 110], [240, 300, 120], [430, 330, 110], [620, 300, 120], [820, 330, 110], [1010, 300, 120], [1180, 330, 110]], '#4fae6a', 0);
  bg += blob([[0, 420, 120], [200, 400, 110], [400, 420, 120], [600, 400, 110], [800, 420, 120], [1000, 400, 110], [1200, 420, 120]], '#3a9a55', 0);
  bg += `<rect y="460" width="${W}" height="${H - 460}" fill="url(#g)"/><path d="M700 900 Q760 700 900 620 T1200 560 V900Z" fill="url(#river)"/><path d="M820 760 q30 -10 60 0 M960 680 q30 -10 60 0 M1060 800 q30 -10 60 0" stroke="#d9f4ff" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  for (const x of [160, 520, 880]) bg += `<path d="M${x} 0 Q${x + 30} 120 ${x - 10} 240" stroke="#2f7d3a" stroke-width="6" fill="none"/>` + [40, 100, 170].map(y => `<ellipse cx="${x + 10}" cy="${y}" rx="14" ry="7" fill="#55c060" transform="rotate(30 ${x + 10} ${y})"/>`).join('');
  bg += grass(r, 50, 500, 890, '#2f8f3a');
  const fg = bush(110, 680, 0.9, '#3f9e4a') + bush(1130, 520, 0.8, '#3f9e4a');
  const sp = [
    ['palm_tree', 120, 330, 330, { id: 'palm1' }], ['palm_tree', 640, 300, 280, {}], ['palm_tree', 1080, 340, 300, { flip: true }],
    ['monkey', 660, 230, 120, { id: 'monkey' }], ['sloth', 1040, 250, 110, {}], ['parrot', 170, 230, 110, { id: 'parrot' }],
    ['lion', 130, 545, 160, { id: 'lion' }], ['elephant', 420, 560, 240, { shadow: true }], ['giraffe', 300, 470, 260, { shadow: true }],
    ['zebra', 640, 640, 190, { shadow: true }], ['tiger', 860, 520, 160, { shadow: true }], ['flamingo', 1000, 640, 150, { shadow: true }],
    ['snake', 540, 800, 120, { id: 'snake' }], ['frog', 860, 820, 90, { id: 'frog' }], ['hibiscus', 260, 790, 90, { id: 'hib' }], ['hibiscus', 380, 840, 76, {}],
    ['banana', 720, 800, 90, {}], ['butterfly', 820, 180, 80, {}], ['butterfly', 420, 140, 70, { flip: true }], ['rock', 1120, 820, 120, {}],
  ];
  const diffs = [
    { id: 'lion', kind: 'remove', label: '사자', easy: true }, { id: 'parrot', kind: 'swap', to: 'owl', label: '앵무새', easy: true },
    { id: 'hib', kind: 'swap', to: 'tulip', label: '빨간 꽃', easy: true }, { id: 'monkey', kind: 'flip', label: '원숭이 방향' },
    { id: 'snake', kind: 'remove', label: '뱀' }, { id: 'frog', kind: 'remove', label: '개구리' },
  ];
  return { bg, fg, sp, diffs };
}

/* ---------- 2. 수족관 ---------- */
function aquarium() {
  const r = rng(302);
  let bg = `<defs>${lin('w', '#5fd3f5', '#0d4a8c')}${lin('sand', '#f6dc9a', '#d9b46a')}</defs><rect width="${W}" height="${H}" fill="url(#w)"/>`;
  bg += `<path d="M100 0 H220 L60 900 H-80Z M520 0 H600 L500 900 H360Z M880 0 H960 L1120 900 H960Z" fill="#fff" opacity=".07"/>`;
  for (let i = 0; i < 40; i++) bg += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * 760).toFixed(0)}" r="${(3 + r() * 9).toFixed(1)}" fill="none" stroke="#d6f6ff" stroke-width="3" opacity=".6"/>`;
  bg += `<path d="M0 760 Q300 720 600 752 T1200 744 V900 H0Z" fill="url(#sand)"/>`;
  for (const [x, h, c] of [[60, 300, '#2fbf71'], [300, 200, '#27a862'], [700, 240, '#2fbf71'], [1150, 320, '#27a862']]) bg += `<path d="M${x - 14} 880 Q${x - 44} ${880 - h / 2} ${x} ${880 - h} Q${x + 16} ${880 - h / 2} ${x + 14} 880Z" fill="${c}"/>`;
  bg += `<path d="M880 760 Q920 640 1020 650 Q1100 660 1100 760Z" fill="#8d8fa6"/>`;
  const sp = [
    ['whale', 900, 180, 260, {}], ['dolphin', 340, 200, 180, { id: 'dolphin' }], ['jellyfish', 640, 130, 110, {}], ['jellyfish', 120, 380, 90, { flip: true }],
    ['tropical_fish', 560, 330, 110, { id: 'tf1' }], ['tropical_fish', 220, 560, 90, {}], ['tropical_fish', 760, 470, 100, { flip: true }],
    ['fish', 1080, 420, 100, { flip: true }], ['fish', 420, 460, 80, {}], ['blowfish', 960, 560, 110, { id: 'blow' }],
    ['octopus', 520, 690, 160, { id: 'octo' }], ['turtle', 240, 790, 140, {}], ['crab', 760, 820, 110, {}], ['lobster', 1100, 820, 100, {}],
    ['spiral_shell', 400, 850, 70, { id: 'shell' }], ['shrimp', 640, 840, 80, {}], ['coral', 60, 760, 170, { id: 'coral' }], ['coral', 1000, 700, 140, { flip: true }],
    ['seal', 990, 640, 140, {}], ['squid', 120, 140, 110, {}],
  ];
  const diffs = [
    { id: 'octo', kind: 'remove', label: '문어', easy: true }, { id: 'dolphin', kind: 'swap', to: 'shark', label: '돌고래', easy: true },
    { id: 'coral', kind: 'remove', label: '산호', easy: true }, { id: 'tf1', kind: 'flip', label: '열대어 방향' },
    { id: 'shell', kind: 'remove', label: '소라 껍데기' }, { id: 'blow', kind: 'swap', to: 'fish', label: '복어' },
  ];
  return { bg, fg: '', sp, diffs };
}

/* ---------- 3. 간식 파티 ---------- */
function snacks() {
  const r = rng(303);
  let bg = `<defs>${lin('wall', '#ffe6ef', '#ffd3e0')}${lin('floor', '#e0b383', '#c08a52')}</defs><rect width="${W}" height="${H}" fill="url(#wall)"/>`;
  for (let y = 40; y < 560; y += 70) for (let x = (y / 70) % 2 ? 35 : 0; x < W; x += 70) bg += `<circle cx="${x}" cy="${y}" r="7" fill="#fff" opacity=".6"/>`;
  bg += `<rect y="680" width="${W}" height="220" fill="url(#floor)"/>`;
  bg += `<path d="M0 40 Q300 110 600 50 T1200 50" fill="none" stroke="${O}" stroke-width="3"/>` + [80, 200, 330, 470, 610, 750, 880, 1010, 1130].map((x, i) => `<path d="M${x - 26} ${62 + 26 * Math.sin(i)} L${x + 26} ${62 + 26 * Math.sin(i)} L${x} ${108 + 26 * Math.sin(i)}Z" ${A(['#ff4a2a', '#ffd23f', '#2fbf71', '#4cc9f0', '#9b5de5'][i % 5], 4)}/>`).join('');
  bg += `<path d="M80 500 H1120 L1170 720 H30Z" ${A('#fffdf6')}/><path d="M80 500 H1120" stroke="${O}" stroke-width="5"/>`;
  for (let i = 0; i < 12; i++) bg += `<path d="M${120 + i * 84} 500 L${90 + i * 90} 720" stroke="#ff8fb3" stroke-width="10" opacity=".55"/>`;
  bg += `<path d="M30 720 H1170 V760 Q600 790 30 760Z" ${A('#ff8fb3')}/>`;
  const sp = [
    ['balloon', 150, 260, 150, {}], ['balloon', 1060, 230, 160, { id: 'balloon', flip: true }], ['wrapped_gift', 1060, 450, 120, {}],
    ['birthday_cake', 600, 470, 210, {}], ['cupcake', 420, 500, 100, {}], ['cupcake', 790, 510, 96, {}], ['doughnut', 300, 600, 100, {}],
    ['cookie', 920, 640, 80, {}], ['pizza', 180, 560, 130, {}], ['hamburger', 470, 640, 120, { id: 'burger' }], ['french_fries', 740, 620, 100, {}],
    ['red_apple', 300, 470, 80, { id: 'apple' }], ['grapes', 880, 520, 100, {}], ['watermelon', 1010, 580, 120, { id: 'melon' }],
    ['strawberry', 610, 650, 70, { id: 'straw' }], ['cherries', 380, 460, 70, { id: 'cherry' }], ['lemon', 1090, 660, 70, {}], ['tangerine', 830, 430, 70, {}],
    ['bubble_tea', 230, 430, 100, {}], ['cup_with_straw', 960, 430, 100, {}], ['lollipop', 140, 680, 90, {}], ['candy', 1100, 760, 80, {}],
    ['cat', 240, 820, 140, { shadow: true }], ['dog', 940, 820, 150, { shadow: true, flip: true }],
  ];
  const diffs = [
    { id: 'burger', kind: 'swap', to: 'hot_dog', label: '햄버거', easy: true }, { id: 'balloon', kind: 'remove', label: '풍선', easy: true },
    { id: 'melon', kind: 'swap', to: 'pear', label: '수박', easy: true }, { id: 'apple', kind: 'swap', to: 'green_apple', label: '사과 색깔' },
    { id: 'cherry', kind: 'remove', label: '체리' }, { id: 'straw', kind: 'remove', label: '딸기' },
  ];
  return { bg, fg: '', sp, diffs };
}

/* ---------- 4. 장난감 방 ---------- */
function toys() {
  const r = rng(304);
  let bg = `<defs>${lin('wall', '#e4f2ff', '#cfe6ff')}${lin('floor', '#e0b383', '#c08a52')}</defs><rect width="${W}" height="${H}" fill="url(#wall)"/>`;
  for (let i = 0; i < 30; i++) bg += `<path d="${pts(r() * W, r() * 560, 9, 4)}" fill="#fff" opacity=".8"/>`;
  bg += `<rect y="620" width="${W}" height="280" fill="url(#floor)"/><rect y="606" width="${W}" height="16" ${A('#fffdf6', 4)}/>`;
  for (let y = 660; y < H; y += 50) bg += `<path d="M0 ${y} H${W}" stroke="#a87a48" stroke-width="3" opacity=".5"/>`;
  bg += `<rect x="60" y="150" width="520" height="22" ${A('#c98a4a')}/><rect x="60" y="340" width="520" height="22" ${A('#c98a4a')}/><rect x="60" y="150" width="20" height="212" ${A('#a46a35', 4)}/><rect x="560" y="150" width="20" height="212" ${A('#a46a35', 4)}/>`;
  bg += `<rect x="760" y="90" width="300" height="230" ${A('#bfe8ff')}/><path d="M910 90 V320 M760 205 H1060" stroke="#fffdf6" stroke-width="10"/><rect x="760" y="90" width="300" height="230" fill="none" stroke="${O}" stroke-width="5"/>${cloud(840, 150, 0.4)}`;
  bg += `<ellipse cx="600" cy="790" rx="420" ry="80" ${A('#ff8fb3')}/><ellipse cx="600" cy="790" rx="340" ry="56" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="20 14"/>`;
  const sp = [
    ['teddy_bear', 150, 90, 120, { id: 'teddy' }], ['robot', 300, 95, 110, {}], ['rocket', 460, 90, 110, { id: 'rocket' }],
    ['game_die', 140, 300, 70, { id: 'die' }], ['puzzle_piece', 260, 295, 80, {}], ['yo_yo', 380, 300, 70, {}], ['drum', 500, 290, 90, {}],
    ['kite', 990, 380, 120, { id: 'kite' }], ['guitar', 680, 520, 150, { rot: -12 }], ['locomotive', 360, 710, 150, { shadow: true }], ['automobile', 820, 720, 140, { shadow: true, flip: true }],
    ['soccer_ball', 1080, 700, 110, { id: 'ball', shadow: true }], ['basketball', 140, 760, 100, { shadow: true }], ['roller_skate', 560, 840, 100, {}], ['kick_scooter', 1080, 520, 160, {}],
    ['crayon', 680, 800, 80, { id: 'crayon', rot: 30 }], ['artist_palette', 940, 840, 100, {}], ['magic_wand', 230, 860, 80, {}], ['wrapped_gift', 940, 560, 110, {}],
    ['sauropod', 520, 590, 120, {}], ['t_rex', 300, 590, 110, { id: 'trex' }],
  ];
  const diffs = [
    { id: 'teddy', kind: 'remove', label: '곰 인형', easy: true }, { id: 'ball', kind: 'swap', to: 'basketball', label: '축구공', easy: true },
    { id: 'kite', kind: 'swap', to: 'balloon', label: '연', easy: true }, { id: 'die', kind: 'remove', label: '주사위' },
    { id: 'trex', kind: 'flip', label: '공룡 방향' }, { id: 'crayon', kind: 'swap', to: 'pencil', label: '크레용' },
  ];
  return { bg, fg: '', sp, diffs };
}

/* ---------- 5. 북극 ---------- */
function polar() {
  const r = rng(305);
  let bg = `<defs>${lin('sky', '#9fc7ff', '#eaf3ff')}${lin('snow', '#ffffff', '#dceaf8')}${lin('sea', '#4fb4e6', '#1f6fb0')}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  bg += `<path d="M0 120 Q300 60 600 140 T1200 100" stroke="#8cf0c8" stroke-width="40" fill="none" opacity=".35"/><path d="M0 170 Q300 110 600 190 T1200 150" stroke="#c99cff" stroke-width="30" fill="none" opacity=".3"/>`;
  bg += `<rect y="460" width="${W}" height="140" fill="url(#sea)"/><path d="M0 560 Q300 520 600 556 T1200 540 V900 H0Z" ${A('url(#snow)', 4)}/>`;
  bg += `<path d="M640 470 L760 450 L860 470 L840 500 L660 500Z" ${A('#e6f4ff', 4)}/><path d="M100 480 L240 466 L280 490 L120 500Z" ${A('#e6f4ff', 4)}/>`;
  bg += `<path d="M880 640 Q960 600 1040 640" ${A('#ffffff', 4)}/>`;
  for (let i = 0; i < 70; i++) bg += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(2 + r() * 3).toFixed(1)}" fill="#fff" opacity=".85"/>`;
  const fg = `<path d="M170 732 Q260 676 350 732 Z" ${A('#ffffff', 4)}/>`;
  const sp = [
    ['snow_capped_mountain', 200, 380, 260, {}], ['snow_capped_mountain', 980, 360, 300, {}], ['house', 1000, 540, 170, {}],
    ['evergreen_tree', 80, 560, 160, {}], ['evergreen_tree', 400, 540, 140, { id: 'tree' }], ['evergreen_tree', 1150, 600, 150, {}],
    ['polar_bear', 260, 640, 130, {}], ['snowman', 560, 640, 180, { id: 'snowman', shadow: true }], ['penguin', 760, 690, 110, { shadow: true }], ['penguin', 860, 720, 100, { id: 'peng', shadow: true }],
    ['penguin', 700, 470, 80, {}], ['seal', 180, 470, 120, {}], ['fox', 960, 620, 90, { id: 'fox' }], ['owl', 400, 470, 80, {}],
    ['fish', 700, 520, 70, { id: 'fish' }], ['snowflake', 640, 90, 80, { id: 'flake' }], ['snowflake', 300, 180, 60, {}], ['ice', 1080, 790, 100, {}],
    ['rabbit', 430, 820, 110, { shadow: true }], ['crescent_moon', 120, 80, 90, {}],
  ];
  const diffs = [
    { id: 'snowman', kind: 'remove', label: '눈사람', easy: true }, { id: 'fox', kind: 'swap', to: 'rabbit', label: '여우', easy: true },
    { id: 'tree', kind: 'remove', label: '나무', easy: true }, { id: 'peng', kind: 'flip', label: '펭귄 방향' },
    { id: 'fish', kind: 'remove', label: '물고기' }, { id: 'flake', kind: 'remove', label: '눈송이' },
  ];
  return { bg, fg, sp, diffs };
}

const toSprite = ([k, x, y, s, o]) => ({ k, x, y, s, flip: !!o.flip, rot: o.rot || 0, shadow: !!o.shadow });
function build(id, name, fn) {
  const { bg, fg, sp, diffs } = fn();
  const a = sp.map(toSprite), b = [];
  sp.forEach((row, i) => {
    const o = row[4], d = diffs.find(q => q.id && q.id === o.id), s = toSprite(row);
    if (!d) return b.push(s);
    if (d.kind === 'remove') return;
    if (d.kind === 'swap') return b.push({ ...s, k: d.to });
    if (d.kind === 'flip') return b.push({ ...s, flip: !s.flip });
  });
  const out = diffs.map(d => { const row = sp.find(q => q[4].id === d.id); if (!row) throw new Error(id + ': no sprite ' + d.id); return { x: row[1], y: row[2], r: Math.round(row[3] * 0.5 + 8), label: d.label, easy: !!d.easy }; });
  return { id, name, bg, fg, a, b, diffs: out };
}
export const PACK3 = {
  id: 'pack3', name: '3D 친구들', scenes: [
    build('jungle', '정글', jungle), build('aquarium', '수족관', aquarium), build('snacks', '간식 파티', snacks), build('toys', '장난감 방', toys), build('polar', '북극', polar),
  ],
};
