# MemoryPrint Studio

메모리케어(치매·요양·가족 간병)를 위한 **큰 글씨 인지활동지 생성 웹앱**입니다.
설치 없이 브라우저에서 돌아가고, 서버·계정·결제 연동이 없습니다. 정적 호스팅에 그대로 올리면 됩니다.

- 앱: `index.html`
- 30쪽 스타터 팩(인쇄용): `pack.html` (PDF는 `../launch-kit/`에 있음)
- 판매용 카피·이미지·가격 근거: `../launch-kit/`

---

## 무엇을 만드는가

| 탭 | 결과물 | 비고 |
|---|---|---|
| **Word Search** | 8×8 / 10×10 / 12×12 난이도별 단어찾기 + 정답지 | 테마 10종, 내 단어 목록(Pro). 모든 단어 배치·검증됨 |
| **Numbers** | 숫자 채우기, 100차트, 규칙 찾기, 짝 맞추기 + 정답 | 100 이내, 타이머 없음 |
| **Cards** | 회상·대화 카드 (4장/쪽, 2장/쪽) | 8개 덱, "정답 없음" 문구 포함 |
| **Care Sheets** | 일일 케어 시트, 주간 약·루틴 트래커 | 이름·약 이름을 넣으면 바로 인쇄 |

모든 페이지는 **US Letter / A4** 전환, 100% 인쇄 기준으로 만들어져 있습니다.

## 실행 방법

정적 파일이라 `index.html`을 브라우저로 열어도 되고(폰트·localStorage 정상 동작), 로컬 서버를 써도 됩니다.

```bash
cd memoryprint-studio
python3 -m http.server 8080
# http://localhost:8080
```

## 배포

- **GitHub Pages**: 새 저장소(개인 계정 `etihw88` 말고)에 이 폴더를 올리고 Settings → Pages → `main` / root.
- **Firebase Hosting**: `firebase init hosting` → public 폴더를 이 폴더로 → `firebase deploy`.
- **Netlify / Cloudflare Pages**: 폴더를 드래그.

배포 후 반드시 확인할 것:

1. 폰에서 열리는지, 폰트(Atkinson Hyperlegible / Fraunces)가 로드되는지
2. 무료 상태에서 인쇄 미리보기에 `FREE SAMPLE` 표시가 나오는지
3. Pro 키를 넣으면 표시가 사라지고 Challenge·내 단어·2장 카드·주간 트래커가 열리는지
4. Letter와 A4 모두 여백 없이(100%) 인쇄되는지

## 파일 구조

```
memoryprint-studio/
├── index.html          앱 셸
├── pack.html           30쪽 팩 렌더러 (?paper=letter|a4)
├── css/
│   ├── app.css         UI (사이드바, 툴바, 모달)
│   ├── sheets.css      인쇄 페이지 디자인 (pt/in 단위)
│   └── print.css       @media print, 페이지 나눔
├── js/
│   ├── util.js         RNG(시드 고정), DOM 헬퍼
│   ├── themes.js       단어 테마 10종
│   ├── wordsearch.js   퍼즐 생성·검증·정답 오버레이
│   ├── numbers.js      숫자 페이지 4종
│   ├── cards.js        대화 카드 8덱
│   ├── care.js         날짜·케어 시트 기본값
│   ├── sheets.js       모든 인쇄 페이지 HTML 템플릿
│   ├── license.js      라이선스 키(오프라인 검증) + Gumroad 훅
│   ├── app.js          앱 상태·컨트롤·인쇄
│   └── pack.js         30쪽 팩 구성
├── assets/fonts/       woff2 (자체 호스팅, 오프라인 동작)
└── tools/make-license.mjs   판매자용 키 생성기
```

## 라이선스 키

형식 `MPS-XXXX-XXXX-XXXX` — 8자 페이로드 + 4자 체크섬(SHA-256). 브라우저에서 검증하고 `localStorage`에만 저장합니다.

```bash
node tools/make-license.mjs 10                 # 키 10개 발급
node tools/make-license.mjs --check MPS-...    # 검증
```

- `js/license.js`의 `SALT`를 바꾸면 **이미 판매한 키가 전부 무효**가 됩니다. 바꾸지 마세요.
- 더 강한 검증이 필요하면 `MPS.GUMROAD_PRODUCT_ID`를 채우세요. `MPS.verifyWithGumroad()`가 준비되어 있습니다(현재는 오프라인 키만 사용).
- 클라이언트 검증은 "정직한 잠금"입니다. $19 상품에서는 이 정도가 합리적입니다.

## 내용 수정하기

- **단어 바꾸기**: `js/themes.js`의 `words` 배열. 3~10글자 대문자, 테마당 20개 이상 권장.
- **대화 질문 바꾸기**: `js/cards.js`의 `prompts`. "기억나세요?" 형태는 쓰지 않습니다(테스트가 되어 버림).
- **색·서체**: `css/app.css` 상단 토큰(`--accent`, `--cream`), `css/sheets.css`의 `.sheet` 변수.
- **인쇄 여백**: `.sheet { padding: .58in .62in .46in; }`.
- **팩 구성**: `js/pack.js`의 `MPS.buildPack()`. 쪽 번호(`label(n)`)와 실제 배열 순서가 어긋나지 않게 주의.
- **수정 후**: `pack.html`에서 30쪽이 각각 11in(1056px)인지 확인. 넘치면 PDF가 31쪽이 됩니다.

```js
// 브라우저 콘솔에서 쪽 높이 검사
[...document.querySelectorAll('.sheet')].filter(s => s.scrollHeight > s.clientHeight)
```

## 인쇄 동작

- 화면의 `Print / Save PDF` → 브라우저 인쇄 대화상자 → **Save as PDF**.
- `@page` 크기는 용지 전환 시 JS가 주입합니다(`#pageRule`).
- 그리드 글자 크기는 18~27pt, 단어 목록 14.5pt, 안내문 12.5pt.
- 무료 판은 모든 페이지 하단에 작은 `FREE SAMPLE` 배지가 붙습니다.

## 알려진 한계

- 인쇄는 브라우저 기능을 씁니다. "PDF로 저장"을 앱 안에서 자동화하지 않았습니다(폰트·벡터 품질 때문에 브라우저 인쇄가 더 정확합니다).
- Safari에서 `window.print()`는 대화상자가 뜨기 전에 화면이 잠깐 멈출 수 있습니다.
- 페이지가 아주 많은 팩을 한 번에 인쇄하면 메모리를 많이 씁니다(현재 30쪽은 문제 없음).
- 오프라인 사용 시 첫 로드만 온라인(폰트는 로컬 파일이라 사실상 완전 오프라인 동작).

## 폰트 라이선스

- **Atkinson Hyperlegible** — Braille Institute, SIL Open Font License 1.1.
- **Fraunces** — Undercase Type, SIL Open Font License 1.1.

두 폰트 모두 웹에 embed해도 되는 라이선스입니다. `assets/fonts/`에 woff2로 포함했습니다.
