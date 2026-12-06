// 앱 아이콘(1024px) 만들기: 하늘색 바탕에 주사위. GitHub Actions에서 @capacitor/assets(sharp 포함) 설치 후 실행해요.
import sharp from 'sharp';
import fs from 'node:fs';

fs.mkdirSync('assets', { recursive: true });
const die = await sharp('img/fluent/game_die.png').resize(560, 560).toBuffer();
const bg = { create: { width: 1024, height: 1024, channels: 4, background: '#9fdcff' } };
await sharp(bg).composite([{ input: die, gravity: 'center' }]).png().toFile('assets/icon-only.png');
// 안드로이드 둥근 아이콘용: 투명 바탕 + 주사위, 바탕색은 따로
await sharp({ create: { ...bg.create, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: await sharp('img/fluent/game_die.png').resize(440, 440).toBuffer(), gravity: 'center' }])
  .png().toFile('assets/icon-foreground.png');
await sharp(bg).png().toFile('assets/icon-background.png');
console.log('아이콘 준비 완료');
