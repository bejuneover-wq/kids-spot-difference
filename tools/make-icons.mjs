// 외부 라이브러리 없이 앱 아이콘 PNG(192/512)를 만든다.
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };

function icon(N) {
  const px = Buffer.alloc(N * (N * 4 + 1));
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const BG = hex('#ffcf3f'), INK = hex('#1d1b4b'), CARD = hex('#fffdf3'), SKY = hex('#5ec8f2'), RED = hex('#ff4a2a'), SUN = hex('#ffd23f'), SAND = hex('#f6d58e');
  const u = N / 512;
  const inRR = (x, y, x0, y0, w, h, r) => { const cx = Math.min(Math.max(x, x0 + r), x0 + w - r), cy = Math.min(Math.max(y, y0 + r), y0 + h - r); return (x - cx) ** 2 + (y - cy) ** 2 <= r * r; };
  for (let y = 0; y < N; y++) {
    px[y * (N * 4 + 1)] = 0;
    for (let x = 0; x < N; x++) {
      let c = BG;
      // 두 장의 그림 카드 (뒤 카드 + 앞 카드)
      for (const [ox, oy] of [[70, 92], [150, 172]]) {
        const X = ox * u, Y = oy * u, W = 292 * u, H = 248 * u;
        if (inRR(x, y, X - 12 * u, Y - 12 * u, W + 24 * u, H + 24 * u, 40 * u)) c = INK;
        if (inRR(x, y, X, Y, W, H, 30 * u)) {
          c = (y - Y) < H * 0.62 ? SKY : SAND;
          if ((x - (X + W * 0.72)) ** 2 + (y - (Y + H * 0.3)) ** 2 < (34 * u) ** 2) c = SUN;
        }
      }
      // 빨간 동그라미 (찾은 표시)
      const d = Math.hypot(x - 330 * u, y - 330 * u);
      if (d > 62 * u && d < 84 * u) c = RED;
      const o = y * (N * 4 + 1) + 1 + x * 4;
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255;
    }
  }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(N, 0); ih.writeUInt32BE(N, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(px)), chunk('IEND', Buffer.alloc(0))]);
}
fs.mkdirSync(path.join(root, 'icons'), { recursive: true });
for (const n of [192, 512]) fs.writeFileSync(path.join(root, 'icons', `icon-${n}.png`), icon(n));
console.log('icons ok');
