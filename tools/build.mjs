// 모든 그림 묶음을 SVG로 쓰고 data/rounds.json 을 만든다.  실행: node tools/build.mjs
// 앞에 있는 묶음이 게임에서 먼저 보인다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { W, H, svg } from './lib.mjs';
import { PACK as P1 } from './scenes.mjs';
import { PACK as P2 } from './scenes2.mjs';
import { PACK3 } from './scenes3.mjs';
import { PUZZLES, iconSvg } from './hidden.mjs';
import { PUZZLES2 } from './hidden2.mjs';
import { PUZZLES3 } from './hidden3.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const img = path.join(root, 'img');
fs.mkdirSync(img, { recursive: true });
for (const f of fs.readdirSync(img)) if (f.endsWith('.svg')) fs.unlinkSync(path.join(img, f));

// 묶음 3: 배경 SVG + 3D 그림 배치 (게임이 시작할 때 합성)
const p3dir = path.join(img, 'p3');
fs.mkdirSync(p3dir, { recursive: true });
for (const f of fs.readdirSync(p3dir)) fs.unlinkSync(path.join(p3dir, f));
const empty = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
const pack3 = {
  id: PACK3.id, name: PACK3.name,
  rounds: PACK3.scenes.map(sc => {
    fs.writeFileSync(path.join(p3dir, `${sc.id}_bg.svg`), svg(sc.bg));
    if (sc.fg) fs.writeFileSync(path.join(p3dir, `${sc.id}_fg.svg`), empty + sc.fg + '</svg>');
    for (const s of [...sc.a, ...sc.b]) if (!fs.existsSync(path.join(img, 'fluent', s.k + '.png'))) throw new Error('missing fluent ' + s.k);
    return { id: sc.id, name: sc.name, w: W, h: H, comp: { bg: `img/p3/${sc.id}_bg.svg`, fg: sc.fg ? `img/p3/${sc.id}_fg.svg` : null, a: sc.a, b: sc.b }, diffs: sc.diffs };
  }),
};
const packs = [pack3, ...[P2, P1].map(p => ({
  id: p.id, name: p.name,
  rounds: p.scenes.map(sc => {
    for (const [bb, tag] of [[false, 'a'], [true, 'b']]) fs.writeFileSync(path.join(img, `${sc.id}_${tag}.svg`), svg(sc.draw(bb)));
    return { id: sc.id, name: sc.name, a: `img/${sc.id}_a.svg`, b: `img/${sc.id}_b.svg`, w: W, h: H, diffs: sc.diffs };
  }),
}))];
fs.writeFileSync(path.join(root, 'data', 'rounds.json'), JSON.stringify({ packs }, null, 2));

// 숨은 그림 찾기
const hdir = path.join(img, 'hidden');
fs.mkdirSync(hdir, { recursive: true });
for (const f of fs.readdirSync(hdir)) fs.unlinkSync(path.join(hdir, f));
const used = new Set();
// 목록 아이콘: 모양이 같은 Fluent 3D 그림으로 (양말·장갑은 한 짝 그림이 없어 그대로)
const FL = { star: 'star', heart: 'red_heart', key: 'key', spoon: 'spoon', banana: 'banana', umbrella: 'umbrella', fish: 'fish', bell: 'bell', moon: 'crescent_moon', pencil: 'pencil', mug: 'hot_beverage', icecream: 'soft_ice_cream', bone: 'bone', crown: 'crown', pizza: 'pizza', ring: 'ring', hat: 'top_hat', carrot: 'carrot', feather: 'feather', envelope: 'envelope' };
const out = (id, body, items) => {
  fs.writeFileSync(path.join(hdir, `${id}.svg`), svg(body));
  items.forEach(it => used.add(it.type));
  return { img: `img/hidden/${id}.svg`, w: W, h: H, items: items.map(it => ({ ...it, icon: FL[it.type] ? `img/fluent/${FL[it.type]}.png` : `img/hidden/icon_${it.type}.svg` })) };
};
// 앞에 있는 묶음이 먼저 보인다
const fl = k => { if (!fs.existsSync(path.join(img, 'fluent', k + '.png'))) throw new Error('missing fluent ' + k); return `img/fluent/${k}.png`; };
const set3 = { id: 'h3', name: '숨은 그림 3 · 3D', hard: true, puzzles: PUZZLES3.map(p => {
  fs.writeFileSync(path.join(hdir, `${p.id}_bg.svg`), svg(p.bg));
  p.sprites.forEach(s => fl(s.k));
  return { id: p.id, name: p.name, w: W, h: H, comp: { bg: `img/hidden/${p.id}_bg.svg`, a: p.sprites }, items: p.items.map(it => ({ ...it, icon: fl(it.type) })) };
}) };
const sets = [set3,
  { id: 'h2', name: '숨은 그림 2 · 어려움', hard: true, puzzles: PUZZLES2.map(p => ({ id: p.id, name: p.name, ...out(p.id, p.body, p.items) })) },
  { id: 'h1', name: '숨은 그림 1', puzzles: PUZZLES.map(p => ({ id: p.id, name: p.name, ...out(p.id, p.draw(), p.items) })) },
];
for (const t of used) fs.writeFileSync(path.join(hdir, `icon_${t}.svg`), iconSvg(t));
fs.writeFileSync(path.join(root, 'data', 'hidden.json'), JSON.stringify({ sets }, null, 2));
console.log(sets.map(s => `${s.name}: ${s.puzzles.length}장 × ${s.puzzles.map(p => p.items.length).join('/')}`).join('\n') + `\n물건 종류 ${used.size}개`);
console.log(packs.map(p => `${p.name}: ` + p.rounds.map(r => `${r.id}(${r.diffs.filter(d => d.easy).length}/${r.diffs.length})`).join(' ')).join('\n'));
