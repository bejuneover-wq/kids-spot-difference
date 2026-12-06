// 앱(APK)용 www/ 폴더 만들기: 사이트를 복사하고 인터넷에서 받던 파일(글꼴·PeerJS·Phaser)을 앱 안 파일로 바꿔요.
// 사용: npm install 후 node tools/build-app.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'www');
const SKIP = new Set(['.git', '.github', '.claude', 'node_modules', 'www', 'android', 'tools', 'app', 'README.md',
  'package.json', 'package-lock.json', 'capacitor.config.json', '.gitignore', '.nojekyll', 'tv', 'assets']);

fs.rmSync(out, { recursive: true, force: true });
for (const f of fs.readdirSync(root)) if (!SKIP.has(f)) fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });

// 앱 안에 넣을 외부 파일
const nm = p => path.join(root, 'node_modules', p);
const vend = path.join(out, 'vendor');
fs.mkdirSync(vend, { recursive: true });
fs.copyFileSync(nm('peerjs/dist/peerjs.min.js'), path.join(vend, 'peerjs.min.js'));
fs.copyFileSync(nm('phaser/dist/phaser.min.js'), path.join(vend, 'phaser.min.js'));
fs.cpSync(nm('@fontsource/jua/files'), path.join(vend, 'jua/files'), { recursive: true });
fs.copyFileSync(nm('@fontsource/jua/index.css'), path.join(vend, 'jua/index.css'));

const FONT = /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2\?family=Jua&display=swap">/;
function patch(rel, fn) {
  const f = path.join(out, rel);
  const before = fs.readFileSync(f, 'utf8'), after = fn(before);
  if (after === before) throw new Error('바꿀 곳을 못 찾음: ' + rel);
  fs.writeFileSync(f, after);
}
const noSW = s => s.replace(/'serviceWorker' in navigator/g, "false && 'serviceWorker' in navigator");

for (const dir of ['board', 'five', 'games', 'ladder']) {
  patch(`${dir}/index.html`, s => noSW(s.replace(FONT, '<link rel="stylesheet" href="../vendor/jua/index.css">')));
}
patch('index.html', s => noSW(s.replace(FONT, '<link rel="stylesheet" href="vendor/jua/index.css">')
  .replace('https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js', 'vendor/phaser.min.js')
  // 앱을 켜면 게임 모음 화면부터
  .replace('<head>', '<head>\n<script>if(!sessionStorage.appStarted){sessionStorage.appStarted=1;location.replace(\'games/\')}</script>')));
patch('five/five.js', s => s.replace("'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'", "'../vendor/peerjs.min.js'"));
// 앱에는 웹 주소가 없으니 대기실의 주소·TV 주소 안내는 숨겨요 (방 숫자로 들어가기·구경하기는 그대로)
fs.appendFileSync(path.join(out, 'five/five.css'), '\n.link { display: none !important; }\n');
// 서비스워커 파일은 필요 없음
fs.rmSync(path.join(out, 'sw.js'), { force: true });

console.log('www 준비 완료');
