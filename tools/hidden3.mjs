// 숨은 그림 3 · 3D 물건 찾기 — 10장, 그림마다 8개 (7살)
// 3D 물건 40~50개를 흩어 놓고 그 사이에 찾을 물건 8개를 섞는다.
// 찾을 물건은 크기가 다른 물건과 비슷하고, 기울어지거나 가장자리가 살짝 가려진다(가운데는 보이게).
import { W, H, O, A, lin, rad, rng, pts, blob, cloud } from './lib.mjs';

const L = {
  magic_wand: '요술봉', t_rex: '티라노', ping_pong: '탁구채', trophy: '트로피', ribbon: '리본', musical_note: '음표', light_bulb: '전구', key: '열쇠',
  banana: '바나나', carrot: '당근', mushroom: '버섯', egg: '달걀', cheese_wedge: '치즈', bread: '식빵', honey_pot: '꿀단지', snail: '달팽이',
  anchor: '닻', gem_stone: '보석', coin: '동전', old_key: '옛날 열쇠', compass: '나침반', diving_mask: '물안경', crown: '왕관', ring: '반지',
  lady_beetle: '무당벌레', honeybee: '꿀벌', ant: '개미', bug: '애벌레', spider: '거미', cricket: '귀뚜라미', worm: '지렁이', hedgehog: '고슴도치',
  candle: '양초', bell: '종', wrapped_gift: '선물', star: '별', socks: '양말', fire: '불', sled: '썰매', ice_skate: '스케이트',
  flying_saucer: '비행접시', alien: '외계인', alien_monster: '외계 괴물', robot: '로봇', joystick: '조이스틱', headphone: '헤드폰', watch: '손목시계', magnet: '자석',
  glasses: '안경', billed_cap: '모자', backpack: '가방', books: '책', alarm_clock: '알람 시계', teddy_bear: '곰 인형', balloon: '풍선',
  running_shoe: '운동화', t_shirt: '티셔츠', sunglasses: '선글라스', cup_with_straw: '음료',
  candy: '사탕', mobile_phone: '휴대폰', camera: '카메라',
  mouse: '생쥐', red_apple: '사과', strawberry: '딸기', lemon: '레몬', cookie: '쿠키', doughnut: '도넛', cupcake: '컵케이크', lollipop: '막대사탕',
};

/* 배경 */
const sky = (a, b) => `<defs>${lin('bg', a, b)}</defs><rect width="${W}" height="${H}" fill="url(#bg)"/>`;
const planks = (y0, c1, c2) => { let s = `<rect y="${y0}" width="${W}" height="${H - y0}" fill="${c1}"/>`; for (let y = y0 + 40; y < H; y += 46) s += `<path d="M0 ${y} H${W}" stroke="${c2}" stroke-width="4" opacity=".6"/>`; return s; };
const BG = {
  toybox: () => sky('#ffe3c4', '#ffd09a') + planks(380, '#d9a56b', '#b07a44') + `<rect x="0" y="0" width="${W}" height="40" fill="#ff8fb3"/>`,
  market: () => sky('#fff2d6', '#ffe0a8') + `<rect y="0" width="${W}" height="70" fill="#e8402a"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 100}" y="0" width="50" height="70" fill="#fff"/>`).join('')}` + planks(120, '#c98a4a', '#9a6634'),
  seafloor: () => sky('#4fc6f0', '#0d4a8c') + `<path d="M0 620 Q300 580 600 612 T1200 600 V900 H0Z" fill="#f2d38c"/><path d="M80 0 H180 L40 900 H-60Z M600 0 H660 L560 900 H480Z" fill="#fff" opacity=".07"/>`,
  garden: () => sky('#bfeaff', '#e9fbe4') + `<rect y="200" width="${W}" height="${H - 200}" fill="#7cc95a"/><path d="M0 200 Q300 170 600 205 T1200 195 V260 H0Z" fill="#93d870"/>`,
  winter: () => sky('#b9d6ff', '#eef6ff') + `<path d="M0 260 Q300 220 600 270 T1200 250 V900 H0Z" fill="#ffffff"/><path d="M0 560 Q400 520 800 560 T1200 545" stroke="#dceaf8" stroke-width="40" fill="none"/>`,
  space: () => `<defs><radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#3b2f86"/><stop offset="1" stop-color="#0a0a26"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#bg)"/>` + (() => { const r = rng(7); let s = ''; for (let i = 0; i < 140; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(0.8 + r() * 2).toFixed(1)}" fill="#fff" opacity=".7"/>`; return s; })(),
  music: () => sky('#3a2a6a', '#7a4fc8') + `<path d="M0 0 H200 L120 900 H0Z M1200 0 H1000 L1080 900 H1200Z" fill="#c9302a"/>` + planks(560, '#c98a4a', '#9a6634'),
  sports: () => sky('#dff3ff', '#bfe0ff') + `<rect y="520" width="${W}" height="380" fill="#e8b06a"/><path d="M0 700 H${W}" stroke="#fff" stroke-width="8"/><circle cx="600" cy="700" r="120" fill="none" stroke="#fff" stroke-width="8"/>`,
  desk: () => sky('#f2e2c4', '#e0c79a') + `<rect x="0" y="0" width="${W}" height="${H}" fill="#c98a4a" opacity=".35"/>${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${100 * i + 40} Q600 ${100 * i + 20} 1200 ${100 * i + 50}" stroke="#a46a35" stroke-width="3" fill="none" opacity=".35"/>`).join('')}`,
  kitchen: () => sky('#fff6e6', '#ffe9c8') + [200, 470, 740].map(y => `<rect x="20" y="${y}" width="1160" height="22" ${A('#c98a4a', 4)}/>`).join(''),
};

/* 장면 설정: pool = 흩어 놓을 물건, targets = 찾을 물건 8개, area = 놓일 수 있는 영역들, n = 흩어 놓을 개수 */
const SCENES = [
  { id: 'toybox', name: '장난감 더미', n: 46, area: [[60, 90, 1140, 860]],
    pool: 'teddy_bear robot rocket game_die puzzle_piece yo_yo drum kite locomotive automobile soccer_ball basketball roller_skate crayon artist_palette wrapped_gift sauropod balloon joystick video_game nesting_dolls party_popper confetti_ball crystal_ball flying_disc',
    targets: 'magic_wand t_rex ping_pong trophy ribbon musical_note light_bulb key' },
  { id: 'market', name: '과일 가게', n: 52, area: [[60, 130, 1140, 860]],
    pool: 'red_apple green_apple grapes watermelon strawberry cherries lemon tangerine pear peach kiwi_fruit pineapple coconut avocado mango melon blueberries tomato eggplant potato hot_pepper cucumber onion garlic broccoli ear_of_corn bell_pepper leafy_green',
    targets: 'banana carrot mushroom egg cheese_wedge bread honey_pot snail' },
  { id: 'seafloor', name: '바닷속 보물', n: 44, area: [[60, 80, 1140, 860]],
    pool: 'tropical_fish fish blowfish octopus crab lobster shrimp squid coral spiral_shell jellyfish turtle dolphin rock bubbles seal whale',
    targets: 'anchor gem_stone coin old_key compass diving_mask crown ring' },
  { id: 'garden', name: '꽃밭 벌레 친구들', n: 50, area: [[60, 230, 1140, 860], [60, 70, 1140, 180]],
    pool: 'tulip rose sunflower blossom hibiscus cherry_blossom herb shamrock potted_plant bouquet butterfly leaf_fluttering_in_wind fallen_leaf maple_leaf rock',
    targets: 'lady_beetle honeybee ant bug spider cricket worm hedgehog' },
  { id: 'winter', name: '겨울 오두막', n: 46, area: [[60, 280, 1140, 860], [60, 70, 1140, 220]],
    pool: 'snowflake snowman evergreen_tree christmas_tree ice cloud_with_snow penguin polar_bear fox deer owl rabbit wood scarf gloves coat hot_beverage cookie skis',
    targets: 'candle bell wrapped_gift star socks fire sled ice_skate' },
  { id: 'space', name: '우주 정거장', n: 44, area: [[60, 70, 1140, 860]],
    pool: 'ringed_planet comet glowing_star sparkles crescent_moon full_moon sun_with_face satellite telescope rocket dizzy',
    targets: 'flying_saucer alien alien_monster robot joystick headphone watch magnet' },
  { id: 'music', name: '음악실', n: 44, area: [[230, 80, 980, 860], [60, 580, 1140, 860]],
    pool: 'musical_notes trumpet violin saxophone banjo accordion microphone musical_keyboard long_drum maracas flute guitar drum radio studio_microphone postal_horn',
    targets: 'bell glasses billed_cap backpack books alarm_clock teddy_bear balloon' },
  { id: 'sports', name: '운동장 창고', n: 46, area: [[60, 80, 1140, 860]],
    pool: 'soccer_ball basketball baseball softball tennis volleyball american_football rugby_football bowling ping_pong badminton boxing_glove flying_disc goal_net flag_in_hole skateboard roller_skate ice_skate skis trophy 1st_place_medal sports_medal',
    targets: 'running_shoe t_shirt sunglasses cup_with_straw banana alarm_clock billed_cap backpack' },
  { id: 'desk', name: '책상 서랍', n: 50, area: [[60, 70, 1140, 860]],
    pool: 'pencil fountain_pen pen paintbrush crayon scissors straight_ruler triangular_ruler paperclip pushpin memo notebook notebook_with_decorative_cover books calendar clipboard card_index package abacus envelope magnet',
    targets: 'glasses key coin light_bulb candy mobile_phone camera watch' },
  { id: 'kitchen', name: '부엌 찬장', n: 70, area: [[60, 70, 1140, 190], [60, 300, 1140, 460], [60, 570, 1140, 730], [60, 790, 1140, 870]],
    pool: 'teapot fork_and_knife spoon chopsticks bowl_with_spoon cooking kitchen_knife baby_bottle jar salt butter glass_of_milk hot_beverage teacup_without_handle bread cheese_wedge egg rice_ball pancakes waffle pretzel croissant honey_pot',
    targets: 'mouse red_apple strawberry lemon cookie doughnut cupcake lollipop' },
];

function layout(sc, seed) {
  const r = rng(seed), pool = sc.pool.split(' '), targets = sc.targets.split(' ');
  for (const t of targets) if (pool.includes(t)) throw new Error(`${sc.id}: ${t} 이(가) 흩어 놓을 물건에도 있음`);
  const inArea = () => { const a = sc.area[Math.floor(r() * sc.area.length)]; return [a[0] + r() * (a[2] - a[0]), a[1] + r() * (a[3] - a[1])]; };
  const T = [];
  for (const k of targets) {
    for (let tries = 0; tries < 500; tries++) {
      const [x, y] = inArea(), s = 66 + r() * 18;
      if (T.every(t => Math.hypot(t.x - x, t.y - y) > 150)) { T.push({ k, x: Math.round(x), y: Math.round(y), s: Math.round(s), rot: Math.round((r() - 0.5) * 50), flip: r() < 0.4, t: true }); break; }
      if (tries === 499) throw new Error(sc.id + ': 찾을 물건 자리 부족');
    }
  }
  const C = [];
  for (let tries = 0; tries < 6000 && C.length < sc.n; tries++) {
    const [x, y] = inArea(), s = 70 + r() * 50;
    const okT = T.every(t => Math.hypot(t.x - x, t.y - y) > t.s * 0.5 + s * 0.36);
    const okC = C.every(c => Math.hypot(c.x - x, c.y - y) > (c.s + s) * 0.3);
    if (okT && okC) C.push({ k: pool[Math.floor(r() * pool.length)], x: Math.round(x), y: Math.round(y), s: Math.round(s), rot: Math.round((r() - 0.5) * 60), flip: r() < 0.5 });
  }
  // 그리는 순서를 섞어서 서로 살짝 겹치게
  const all = [...C, ...T];
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return {
    sprites: all.map(({ k, x, y, s, rot, flip }) => ({ k, x, y, s, rot, flip, shadow: false })),
    items: T.map(t => ({ type: t.k, label: L[t.k] || t.k, x: t.x, y: t.y, r: Math.round(t.s * 0.5 + 6) })),
  };
}

export const PUZZLES3 = SCENES.map((sc, i) => ({ id: 'h3_' + sc.id, name: sc.name, bg: BG[sc.id](), ...layout(sc, 4001 + i * 97) }));
