# Aladin Fork 수정 사항

기반 upstream: `readium/swift-toolkit` v3.7.0 (tag: 3.7.0, commit: 907f35b6)

## 원칙

1. 기존 Readium 파일 수정 최소화 (upstream 머지 충돌 방지)
2. 새 파일은 `Aladin/` 서브디렉토리에 격리 (충돌 없음)
3. 불가피한 수정은 `// ALADIN:` 마커로 표시 (`grep -r "ALADIN:" Sources/`로 추적)

---

## 수정된 기존 파일

### Sources/Navigator/EPUB/Scripts/webpack.config.js
- aladin 엔트리 1줄 추가 (`aladin: "./src/aladin/index-aladin.js"`)
- 빌드 출력: `Assets/Static/scripts/readium-aladin.js`

### Sources/Navigator/Preferences/Types.swift
- `ScrollChapterNavigation` enum 추가 (`.overscroll`, `.tap`)

### Sources/Navigator/EPUB/Preferences/EPUBPreferences.swift
- `scrollChapterNavigations: [ScrollChapterNavigation]?` 프로퍼티 추가

### Sources/Navigator/EPUB/Preferences/EPUBSettings.swift
- `EPUBSettings.scrollChapterNavigations: [ScrollChapterNavigation]` 프로퍼티 추가
- `EPUBDefaults.scrollChapterNavigations: [ScrollChapterNavigation]?` 프로퍼티 추가

### Sources/Navigator/EPUB/EPUBNavigatorViewModel.swift
- `scrollChapterNavigations` computed property 추가

### Sources/Navigator/EPUB/EPUBSpreadView.swift
- `EPUBSpreadViewDelegate`에 `spreadView(_:didRequestChapterNavigation:)` 메서드 추가
- `scrollViewDidEndDragging(_:willDecelerate:)` 빈 메서드 추가

### Sources/Navigator/EPUB/EPUBReflowableSpreadView.swift
- Overscroll 챕터 네비게이션 구현 (bounce, threshold 감지, 상태 관리)

### Sources/Navigator/EPUB/EPUBNavigatorViewController.swift
- `spreadView(_:didRequestChapterNavigation:)` delegate 구현
- 스크롤 모드에서 `.tap` 가드 추가

---

## 추가된 파일

### Swift (Sources/Navigator/EPUB/Aladin/)
- `AladinScriptLoader.swift` - JS 로딩 유틸리티 (Bundle.module)

### JavaScript (Sources/Navigator/EPUB/Scripts/src/aladin/)
- `index-aladin.js` - Webpack 엔트리 포인트
- `page-info.js` - 실시간 페이지 추적 (scroll 이벤트 → readiumPageInfo 핸들러)
- `xpath-bridge.js` - XPath 추출 (selectionchange → xpathBridge 핸들러)
- `bg-page-calc.js` - 백그라운드 페이지 계산 (evaluateJavaScript용)

### 빌드 출력 (Sources/Navigator/EPUB/Assets/Static/scripts/)
- `readium-aladin.js` - page-info + xpath-bridge 번들

---

## JavaScript 빌드 시스템

### 구조

```
Scripts/
├── webpack.config.js          ← 빌드 설정 (aladin 엔트리 추가)
├── package.json               ← npm 의존성
├── src/
│   ├── aladin/                ← Aladin 전용 JS 소스 (원본)
│   │   ├── index-aladin.js    ← Webpack 엔트리
│   │   ├── page-info.js       ← 실시간 페이지 추적
│   │   ├── xpath-bridge.js    ← XPath 추출
│   │   └── bg-page-calc.js    ← 백그라운드 페이지 계산
│   └── (readium 원본 JS...)
│
Assets/Static/scripts/
├── readium-aladin.js          ← Webpack 번들 출력 (앱이 로드하는 파일)
├── readium-reflowable.js      ← Readium 원본 번들
└── ...
```

### 빌드 명령

```bash
cd Sources/Navigator/EPUB/Scripts
npm install          # 최초 1회 (node_modules 생성)
npm run bundle       # Webpack 빌드 → Assets/Static/scripts/*.js 갱신
```

### 커밋 규칙

**원본과 번들 모두 커밋 필수:**

| 파일 | 커밋 | 이유 |
|------|------|------|
| `src/aladin/*.js` | ✅ | 변경 이력 추적 (원본) |
| `Assets/Static/scripts/readium-aladin.js` | ✅ | Xcode 빌드 시 Bundle.module에 포함됨 |
| `node_modules/` | ❌ (.gitignore) | npm install로 재생성 가능 |

Xcode 빌드 과정에서 `npm run bundle`이 **자동 실행되지 않으므로**, 번들 파일이 커밋되어 있지 않으면 이전 버전 JS로 빌드됩니다.

### 수정 워크플로우

```
1. src/aladin/*.js 수정 (원본)
2. npm run bundle (번들 재생성)
3. git add src/aladin/*.js Assets/Static/scripts/readium-aladin.js
4. git commit
```

### 모드 자동 감지 (page-info.js, bg-page-calc.js)

수평 pagination과 세로스크롤 모드를 JS에서 자동 감지:

```js
// scrollHeight > viewportHeight이고 수평 스크롤 없음 → 세로스크롤
var isVerticalScroll =
  root.scrollHeight > window.innerHeight + 1 &&
  root.scrollWidth <= window.innerWidth + 1;

if (isVerticalScroll) {
  // 세로: scrollHeight / viewportHeight
  totalPages = Math.ceil(root.scrollHeight / window.innerHeight);
  currentPage = Math.floor(window.scrollY / window.innerHeight) + 1;
} else {
  // 수평: scrollWidth / pageWidth (기존)
  totalPages = Math.round(root.scrollWidth / window.innerWidth);
  currentPage = Math.round(Math.abs(window.scrollX) / window.innerWidth) + 1;
}
```

---

## Upstream 머지 절차

```bash
git fetch upstream
git checkout aladin/main
git merge upstream/main  # 또는 특정 태그

# 충돌 확인
# - Aladin/ 디렉토리: 충돌 없음 (Readium에 없는 파일)
# - webpack.config.js: entry 객체만 확인
# - Preferences 파일: scrollChapterNavigations 프로퍼티 재적용 필요

grep -r "ALADIN:" Sources/

# JS 번들 재빌드 (upstream JS 변경 시)
cd Sources/Navigator/EPUB/Scripts && npm install && npm run bundle
```
