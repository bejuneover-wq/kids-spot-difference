# 틀린 그림 찾기 (Phaser, 태블릿용)

7살·5살 아이용 틀린 그림 찾기. 안드로이드 태블릿에서 홈 화면에 추가해 앱처럼 쓰는 것을 목표로 함.

## 실행
- PC에서 확인: `python -m http.server 8765` 후 http://localhost:8765
- 같은 와이파이의 태블릿에서 바로 해 보기: `http://<PC IP>:8765` (이 방식은 설치·오프라인이 안 되고 게임만 됨)
- 설치·오프라인까지: HTTPS 주소(GitHub Pages 등)에 올린 뒤 태블릿 크롬 메뉴 → "홈 화면에 추가"

## 구성
- `js/game.js` 게임 본체 (타이틀 → 그림 고르기 → 플레이)
- `data/rounds.json` 라운드별 그림 경로와 정답 위치(x, y, r — 그림 픽셀 기준), `easy: true`가 5살 모드 정답
- `img/` 그림 (원본 `_a`, 바뀐 그림 `_b`)
- `tools/scenes.mjs`(처음 그림), `tools/scenes2.mjs`(친구들) 그림 코드, `tools/lib.mjs` 공통 도우미·아이 캐릭터 → `node tools/build.mjs` 로 그림과 rounds.json 생성
- `tools/hidden.mjs` 숨은 그림 1(10장)·숨길 물건 22종, `tools/hidden2.mjs` 숨은 그림 2 · 어려움(10장, 사물로 위장) → `data/hidden.json`, `img/hidden/`
- `tools/preview.html`, `tools/hidden-preview.html?show` 정답 위치를 겹쳐 보는 확인 페이지
- `sw.js` 오프라인 저장. 그림이나 코드를 바꾸면 맨 위 `V` 버전 숫자를 올릴 것

## 그림을 바꾸려면
`rounds.json`에서 해당 라운드의 `a`, `b`를 새 PNG/JPG 경로로, `w`, `h`를 그 그림 크기로, `diffs`를 새 정답 위치로 바꾸면 된다.

## 그림 출처
- `img/fluent/` — Microsoft Fluent Emoji 3D (https://github.com/microsoft/fluentui-emoji), MIT License. 라이선스 전문은 `img/fluent/LICENSE.txt`.
- `tools/hidden3.mjs` 숨은 그림 3 · 3D: 3D 물건 40~70개 사이에서 8개 찾기 (자리는 씨앗 값으로 고정)
- `tools/scenes3.mjs` 의 '3D 친구들' 묶음은 배경 SVG 위에 위 그림을 배치하고, 게임 시작 때 두 장으로 합성한다.
- 그 밖의 그림은 `tools/` 의 코드로 그린 것.
