/**
 * bg-page-calc.js
 *
 * 백그라운드 페이지 계산 (hidden WKWebView에서 사용)
 * 챕터별 시각적 페이지 수를 측정.
 * 수평 pagination과 세로스크롤 모드를 자동 감지.
 *
 * Message Handler: bgPageCalc
 * Usage: evaluateJavaScript()로 직접 호출 (WKUserScript가 아닌 on-demand)
 */
(function () {
  var root = document.scrollingElement;

  // 세로스크롤 모드 감지: 수평 스크롤이 없으면 세로스크롤 모드
  var isVerticalScroll = root.scrollWidth <= window.innerWidth + 1;

  var tp, sw, pw;

  if (isVerticalScroll) {
    pw = window.innerHeight;
    if (pw <= 0) pw = document.documentElement.clientHeight;
    sw = root.scrollHeight;
  } else {
    pw = window.innerWidth;
    if (pw <= 0) pw = document.documentElement.clientWidth;
    sw = root.scrollWidth;
  }

  // 모드별 분기: 세로=0.01 오차 버림, 가로=1/4 remainder 규칙
  var raw = sw / pw;
  if (isVerticalScroll) {
    tp = (raw - Math.floor(raw) < 0.01) ? Math.floor(raw) : Math.ceil(raw);
  } else {
    var base = Math.floor(raw);
    tp = (raw - base >= 0.25) ? base + 1 : base;
  }
  tp = Math.max(tp, 1);

  webkit.messageHandlers.bgPageCalc.postMessage({
    totalPages: tp,
    scrollWidth: sw,
    pageWidth: pw,
  });
})();
