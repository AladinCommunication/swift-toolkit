# Aladin Fork 수정 사항

기반 upstream: `readium/swift-toolkit` v3.7.0 (tag: 3.7.0, commit: 907f35b6)

## 원칙

1. 기존 Readium 파일 수정 최소화 (upstream 머지 충돌 방지)
2. 새 파일은 `Aladin/` 서브디렉토리에 격리 (충돌 없음)
3. 불가피한 수정은 `// ALADIN:` 마커로 표시 (`grep -r "ALADIN:" Sources/`로 추적)

## 수정된 기존 파일

### Sources/Navigator/EPUB/Scripts/webpack.config.js
- aladin 엔트리 1줄 추가 (`aladin: "./src/aladin/index-aladin.js"`)
- 빌드 출력: `Assets/Static/scripts/readium-aladin.js`

## 추가된 파일

### Swift (Sources/Navigator/EPUB/Aladin/)
- `AladinScriptLoader.swift` - JS 로딩 유틸리티 (Bundle.module)

### JavaScript (Sources/Navigator/EPUB/Scripts/src/aladin/)
- `index-aladin.js` - Webpack 엔트리 포인트
- `page-info.js` - 실시간 페이지 추적 (scroll 이벤트 → readiumPageInfo 핸들러)
- `xpath-bridge.js` - XPath 추출 (selectionchange → xpathBridge 핸들러)
- `bg-page-calc.js` - 백그라운드 페이지 계산 (evaluateJavaScript용, 번들 미포함)

### 빌드 출력 (Sources/Navigator/EPUB/Assets/Static/scripts/)
- `readium-aladin.js` - page-info + xpath-bridge 번들

## Upstream 머지 절차

```bash
git fetch upstream
git checkout aladin/main
git merge upstream/main  # 또는 특정 태그
# Aladin/ 디렉토리: 충돌 없음
# webpack.config.js: entry 객체만 확인
grep -r "ALADIN:" Sources/
cd Sources/Navigator/EPUB/Scripts && npm run bundle
```
