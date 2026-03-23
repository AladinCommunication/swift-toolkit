/**
 * page-info.js
 *
 * Readium EPUB Navigator - 실시간 페이지 추적
 * scroll 이벤트 기반으로 현재 페이지/전체 페이지 수를 Swift에 전달.
 * 수평 pagination과 세로스크롤 모드를 자동 감지.
 *
 * Message Handler: readiumPageInfo
 * Injection: atDocumentEnd, forMainFrameOnly: true
 */
(function () {
  function sendPageInfo() {
    var root = document.scrollingElement;
    if (!root) return;

    var currentPage, totalPages;

    // 세로스크롤 모드 감지: 수평 스크롤이 없으면 세로스크롤 모드
    // (짧은 챕터는 scrollHeight <= viewportHeight이지만 여전히 세로스크롤 모드)
    var isVerticalScroll = root.scrollWidth <= window.innerWidth + 1;

    if (isVerticalScroll) {
      var viewportHeight = window.innerHeight;
      if (viewportHeight <= 0) return;
      var totalHeight = root.scrollHeight;
      var scrollY = window.scrollY;
      totalPages = Math.max(Math.ceil(totalHeight / viewportHeight), 1);
      currentPage = Math.min(
        Math.floor(scrollY / viewportHeight) + 1,
        totalPages
      );
    } else {
      // 기존: 수평 pagination
      var pageWidth = window.innerWidth;
      if (pageWidth <= 0) return;
      var totalWidth = root.scrollWidth;
      var scrollX = Math.abs(window.scrollX);
      totalPages = Math.max(Math.round(totalWidth / pageWidth), 1);
      currentPage = Math.round(scrollX / pageWidth) + 1;
    }

    if (currentPage < 1) currentPage = 1;
    if (currentPage > totalPages) currentPage = totalPages;

    webkit.messageHandlers.readiumPageInfo.postMessage({
      currentPage: currentPage,
      totalPages: totalPages,
      href: document.URL,
    });
  }

  window.addEventListener("scroll", sendPageInfo, { passive: true });
  window.addEventListener("load", sendPageInfo);
  setTimeout(sendPageInfo, 300);
})();
