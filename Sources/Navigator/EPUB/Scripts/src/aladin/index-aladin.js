/**
 * index-aladin.js
 *
 * Aladin 커스텀 JS 엔트리 포인트.
 * Webpack으로 번들되어 readium-aladin.js로 출력.
 *
 * 포함 모듈:
 * - page-info: 실시간 페이지 추적 (scroll 이벤트)
 * - xpath-bridge: XPath 추출 (selectionchange 이벤트)
 *
 * 참고: bg-page-calc는 evaluateJavaScript()로 on-demand 호출되므로
 *       번들에 포함하지 않음 (별도 로딩).
 */
import "./page-info";
import "./xpath-bridge";
