/**
 * page-info.js
 *
 * Readium EPUB Navigator - 실시간 페이지 추적
 * scroll 이벤트 기반으로 현재 페이지/전체 페이지 수를 Swift에 전달.
 *
 * Message Handler: readiumPageInfo
 * Injection: atDocumentEnd, forMainFrameOnly: true
 */
(function () {
  function sendPageInfo() {
    var root = document.scrollingElement;
    if (!root) return;
    var pageWidth = window.innerWidth;
    if (pageWidth <= 0) return;
    var totalWidth = root.scrollWidth;
    var scrollX = Math.abs(window.scrollX);
    var currentPage = Math.round(scrollX / pageWidth) + 1;
    var totalPages = Math.round(totalWidth / pageWidth);
    if (totalPages < 1) totalPages = 1;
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
