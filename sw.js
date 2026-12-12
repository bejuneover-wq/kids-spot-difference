// 오프라인 실행용.
// 인터넷이 되면 항상 서버의 최신 파일을 먼저 쓰고(받는 대로 저장), 안 되거나 느리면 저장해 둔 파일을 쓴다.
// 그림이나 코드를 바꾸면 V 숫자를 올린다.
const V = 'sdp-v52';
const fresh = u => new Request(u, { cache: 'reload' }); // 브라우저 캐시를 건너뛰고 서버에서 새로 받기
const SHELL = ['./', 'index.html', 'pictures.html', 'js/game.js', 'data/rounds.json', 'data/hidden.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js',
  // 보드게임 '지구 한 바퀴'
  'board/', 'board/index.html', 'board/board.css', 'board/board.js',
  // 사다리 놀이 '무지개 사다리' (따로 주소: ladder/)
  'ladder/', 'ladder/index.html', 'ladder/ladder.css', 'ladder/ladder.js', 'ladder/manifest.webmanifest',
  // 보드게임 모음 (games/)
  'games/', 'games/index.html', 'games/playground.css', 'games/manifest.webmanifest', 'js/solo.js', 'js/solo.css',
  'img/fluent/ribbon.png', 'img/fluent/flashlight.png', 'img/fluent/hatching_chick.png',
  // 다섯 줄 잇기 (따로 주소: five/)
  'tv/', 'tv/index.html', 'five/', 'five/index.html', 'five/five.css', 'five/five.js', 'five/manifest.webmanifest',
  ...'balloon,birthday_cake,bowl_with_spoon,cat,chopsticks,coin,croissant,dog,dove,elephant,fox,guitar,hamburger,hammer,house,kite,light_bulb,lion,maple_leaf,money_bag,palm_tree,parrot,party_popper,penguin,pig,pizza,pretzel,rabbit,red_heart,sailboat,scarf,snail,sparkles,sun,teacup_without_handle,teapot,tiger,trophy,world_map,wrapped_gift,hourglass_done,crown,confetti_ball,cherry_blossom,tropical_fish,kiwi_fruit,cactus,giraffe,rainbow,star,game_die,red_apple,strawberry,banana,cherries,tangerine,grapes,lollipop,candy,watermelon,pineapple,carrot,ear_of_corn,doughnut,monkey,bear,whale,dolphin,turtle,frog,butterfly,octopus,owl,duck,automobile,bicycle,rocket,locomotive,umbrella,drum,teddy_bear,soccer_ball,crescent_moon,cloud,snowman,snowflake,sunflower,tulip,mushroom,gem_stone,magic_wand,glowing_star,mobile_phone,locked,soft_ice_cream,lollipop,cupcake,t_rex,robot,alien,flamingo,sloth,coconut,cow,notebook_with_decorative_cover,sports_medal,ant,baby_chick,beetle,bird,blowfish,chicken,chipmunk,crab,cricket,deer,fish,hamster,hedgehog,honeybee,jellyfish,lady_beetle,leopard,lobster,mouse,polar_bear,sauropod,seal,shark,shrimp,snake,spider,squid,zebra,ship,canoe,kick_scooter,skateboard,roller_skate,flying_saucer,satellite,yo_yo,puzzle_piece,video_game,joystick,basketball,baseball,tennis,volleyball,american_football,bowling,ping_pong,badminton,flying_disc,ice_skate,skis,sled,violin,trumpet,saxophone,accordion,banjo,maracas,flute,musical_keyboard,microphone,headphone,crayon,paintbrush,artist_palette,nesting_dolls,comet,baby_bottle'.split(',').map(k => 'img/fluent/' + k + '.png')];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(SHELL.map(fresh));
    try {
      const r = await (await fetch(fresh('data/rounds.json'))).json();
      await c.addAll([...new Set((r.packs || [{ rounds: r.rounds }]).flatMap(p => p.rounds).flatMap(x => x.comp ? [x.comp.bg, x.comp.fg, ...[...x.comp.a, ...x.comp.b].map(s => 'img/fluent/' + s.k + '.png')].filter(Boolean) : [x.a, x.b]))].map(fresh));
      const h = await (await fetch(fresh('data/hidden.json'))).json();
      await c.addAll([...new Set((h.sets || [{ puzzles: h.puzzles }]).flatMap(s => s.puzzles).flatMap(p => [...(p.comp ? [p.comp.bg, ...p.comp.a.map(s => 'img/fluent/' + s.k + '.png')] : [p.img]), ...p.items.map(i => i.icon)]))].map(fresh));
    } catch (err) {}
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(e.request, { ignoreSearch: true });
    // 바깥 라이브러리·글꼴: 저장해 둔 것 먼저 (바뀌지 않음)
    if (url.origin !== location.origin) {
      if (hit) return hit;
      try { const res = await fetch(e.request); if (res && (res.ok || res.type === 'opaque')) c.put(e.request, res.clone()); return res; } catch (err) { return new Response('', { status: 504 }); }
    }
    // 게임 파일: 인터넷 먼저 (4초 안에 안 오면 저장본)
    const net = fetch(fresh(e.request.url)).then(res => { if (res && res.ok) c.put(e.request, res.clone()); return res; });
    try {
      return await (hit ? Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]) : net);
    } catch (err) {
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return new Response('', { status: 504 });
    }
  })());
});
