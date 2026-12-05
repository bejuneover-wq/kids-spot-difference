// 오프라인 실행용. 한 번 열면 전부 저장해 두고, 다음에 열 때 새 버전이 있으면 받아 둔다.
const V = 'sdp-v6';
const fresh = u => new Request(u, { cache: 'reload' }); // 브라우저 캐시를 건너뛰고 서버에서 새로 받기 // 그림이나 코드를 바꾸면 숫자를 올린다
const SHELL = ['./', 'index.html', 'js/game.js', 'data/rounds.json', 'data/hidden.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(SHELL.map(fresh));
    try {
      const r = await (await fetch(fresh('data/rounds.json'))).json();
      await c.addAll((r.packs || [{ rounds: r.rounds }]).flatMap(p => p.rounds).flatMap(x => [x.a, x.b]).map(fresh));
      const h = await (await fetch(fresh('data/hidden.json'))).json();
      await c.addAll([...new Set(h.puzzles.flatMap(p => [p.img, ...p.items.map(i => i.icon)]))].map(fresh));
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
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(e.request, { ignoreSearch: true });
    const same = new URL(e.request.url).origin === location.origin;
    const net = fetch(same ? fresh(e.request.url) : e.request).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(e.request, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('', { status: 504 });
  })());
});
