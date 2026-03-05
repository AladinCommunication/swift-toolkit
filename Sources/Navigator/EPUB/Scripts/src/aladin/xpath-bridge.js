/**
 * xpath-bridge.js
 *
 * XPath 추출 - Eywa.XPath 호환
 * selectionchange 이벤트로 선택 영역의 XPath를 계산하여 Swift에 전달.
 * 기존 EpubEngineLibrary의 Eywa.XPath와 동일한 포맷 출력.
 *
 * Message Handler: xpathBridge
 * Injection: atDocumentEnd, forMainFrameOnly: false (subframe 필요)
 */
(function () {
  /**
   * 같은 태그명 형제 중 몇 번째인지 반환 (1-based)
   */
  function getElementIdx(elm) {
    var count = 1;
    for (var sib = elm.previousSibling; sib; sib = sib.previousSibling) {
      if (sib.nodeType === 1 && sib.tagName === elm.tagName) {
        count++;
      }
    }
    return count;
  }

  /**
   * 텍스트 노드의 XPath 부분 반환 (예: /text() 또는 /text()[2])
   */
  function getTextNodeXPath(textNode) {
    var parent = textNode.parentNode;
    var path = "";
    var count = 1;
    for (var i = 0; i < parent.childNodes.length; i++) {
      var node = parent.childNodes[i];
      if (node.nodeType === 3) {
        if (node === textNode) {
          if (count === 1) {
            path = "/text()";
          } else {
            path = "/text()[" + count + "]";
          }
          break;
        }
        count++;
      }
    }
    return path;
  }

  /**
   * DOM 엘리먼트의 전체 XPath 반환
   * textNode인 경우 텍스트 노드 경로 + charPos 포함
   */
  function getElementXPath(elm, charPos) {
    var textNode = null;
    var path = "";
    if (elm.nodeType === 3) {
      textNode = elm;
      elm = elm.parentNode;
    }
    for (; elm && elm.nodeType === 1; elm = elm.parentNode) {
      var idx = getElementIdx(elm);
      var tagName = elm.tagName;
      if (idx > 1) {
        tagName += "[" + idx + "]";
      }
      path = "/" + tagName + path;
    }
    if (textNode !== null) {
      path += getTextNodeXPath(textNode);
      if (charPos !== null && charPos !== -1) {
        path += ":" + charPos;
      }
    }
    return path;
  }

  // selectionchange -> postMessage로 Swift에 XPath 전달
  document.addEventListener("selectionchange", function () {
    var sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.toString().length === 0) {
      return;
    }
    try {
      var range = sel.getRangeAt(0);
      webkit.messageHandlers.xpathBridge.postMessage({
        startPath: getElementXPath(range.startContainer, range.startOffset),
        startOffset: range.startOffset,
        endPath: getElementXPath(range.endContainer, range.endOffset),
        endOffset: range.endOffset,
        selectedText: sel.toString(),
      });
    } catch (e) {}
  });
})();
