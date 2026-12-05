// 모든 그림 묶음을 SVG로 쓰고 data/rounds.json 을 만든다.  실행: node tools/build.mjs
// 앞에 있는 묶음이 게임에서 먼저 보인다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { W, H, svg } from './lib.mjs';
import { PACK as P1 } from './scenes.mjs';
import { PACK as P2 } from './scenes2.mjs';
import { PUZZLES, iconSvg } from './hidden.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const img = path.join(root, 'img');
fs.mkdirSync(img, { recursive: true });
for (const f of fs.readdirSync(img)) if (f.endsWith('.svg')) fs.unlinkSync(path.join(img, f));

const packs = [P2, P1].map(p => ({
  id: p.id, name: p.name,
  rounds: p.scenes.map(sc => {
    for (const [bb, tag] of [[false, 'a'], [true, 'b']]) fs.writeFileSync(path.join(img, `${sc.id}_${tag}.svg`), svg(sc.draw(bb)));
    return { id: sc.id, name: sc.name, a: `img/${sc.id}_a.svg`, b: `img/${sc.id}_b.svg`, w: W, h: H, diffs: sc.diffs };
  }),
}));
fs.writeFileSync(path.join(root, 'data', 'rounds.json'), JSON.stringify({ packs }, null, 2));

// 숨은 그림 찾기
const hdir = path.join(img, 'hidden');
fs.mkdirSync(hdir, { recursive: true });
for (const f of fs.readdirSync(hdir)) fs.unlinkSync(path.join(hdir, f));
const used = new Set();
const puzzles = PUZZLES.map(p => {
  fs.writeFileSync(path.join(hdir, `${p.id}.svg`), svg(p.draw()));
  p.items.forEach(it => used.add(it.type));
  return { id: p.id, name: p.name, img: `img/hidden/${p.id}.svg`, w: W, h: H, items: p.items.map(it => ({ ...it, icon: `img/hidden/icon_${it.type}.svg` })) };
});
for (const t of used) fs.writeFileSync(path.join(hdir, `icon_${t}.svg`), iconSvg(t));
fs.writeFileSync(path.join(root, 'data', 'hidden.json'), JSON.stringify({ puzzles }, null, 2));
console.log(`숨은 그림: ${puzzles.length}장, 물건 종류 ${used.size}개`);
console.log(packs.map(p => `${p.name}: ` + p.rounds.map(r => `${r.id}(${r.diffs.filter(d => d.easy).length}/${r.diffs.length})`).join(' ')).join('\n'));
