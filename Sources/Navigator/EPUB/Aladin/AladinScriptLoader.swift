//
//  AladinScriptLoader.swift
//  ReadiumNavigator
//
//  Aladin 커스텀 JS 로딩 유틸리티.
//  Webpack으로 번들된 readium-aladin.js를 Bundle.module에서 로드.
//

import WebKit

/// Aladin 커스텀 JavaScript 스크립트 로딩
public enum AladinScriptLoader {

    // MARK: - 번들된 JS (page-info + xpath-bridge)

    /// Webpack 번들: readium-aladin.js (page-info + xpath-bridge)
    public static let aladinScript: String = {
        guard let url = Bundle.module.url(
            forResource: "readium-aladin",
            withExtension: "js",
            subdirectory: "Assets/Static/scripts"
        ) else {
            assertionFailure("readium-aladin.js not found in bundle")
            return ""
        }
        return (try? String(contentsOf: url)) ?? ""
    }()

    /// 번들된 aladin JS를 WKUserScript로 생성
    /// - page-info: atDocumentEnd, mainFrameOnly (실시간 페이지 추적)
    /// - xpath-bridge: atDocumentEnd, all frames (서브프레임 XPath 추출)
    ///
    /// 두 스크립트가 번들되어 있으므로 mainFrameOnly를 false로 설정해야
    /// xpath-bridge가 서브프레임에서 동작함.
    public static func aladinUserScript(
        injectionTime: WKUserScriptInjectionTime = .atDocumentEnd,
        forMainFrameOnly: Bool = false
    ) -> WKUserScript {
        WKUserScript(
            source: aladinScript,
            injectionTime: injectionTime,
            forMainFrameOnly: forMainFrameOnly
        )
    }

    // MARK: - 개별 JS (on-demand 실행용)

    /// 백그라운드 페이지 계산 JS (evaluateJavaScript용)
    /// BackgroundPageCalculator에서 챕터별 호출.
    /// 소스: Scripts/src/aladin/bg-page-calc.js
    public static let bgPageCalcScript = """
    (function() {
        var root = document.scrollingElement;
        var isVerticalScroll = (root.scrollWidth <= window.innerWidth + 1);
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
        var raw = sw / pw;
        if (isVerticalScroll) {
            tp = (raw - Math.floor(raw) < 0.01) ? Math.floor(raw) : Math.ceil(raw);
        } else {
            var base = Math.floor(raw);
            tp = (raw - base >= 0.25) ? base + 1 : base;
        }
        tp = Math.max(tp, 1);
        webkit.messageHandlers.bgPageCalc.postMessage({
            totalPages: tp, scrollWidth: sw, pageWidth: pw
        });
    })();
    """
}
