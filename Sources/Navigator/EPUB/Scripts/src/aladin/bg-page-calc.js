/**
 * bg-page-calc.js
 *
 * 백그라운드 페이지 계산 (hidden WKWebView에서 사용)
 * scrollWidth 기반으로 챕터별 시각적 페이지 수를 측정.
 *
 * Message Handler: bgPageCalc
 * Usage: evaluateJavaScript()로 직접 호출 (WKUserScript가 아닌 on-demand)
 */
(function () {
  var pw = window.innerWidth;
  if (pw <= 0) pw = document.documentElement.clientWidth;
  var sw = document.scrollingElement.scrollWidth;
  var tp = Math.max(Math.round(sw / pw), 1);
  webkit.messageHandlers.bgPageCalc.postMessage({
    totalPages: tp,
    scrollWidth: sw,
    pageWidth: pw,
  });
})();
