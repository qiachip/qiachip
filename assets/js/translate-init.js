(function () {
  "use strict";

  var SOURCE_LANG = "english";

  function initTranslate() {
    var root = document.querySelector("[data-qiachip-lang]");
    if (!root) return;

    var trigger = root.querySelector("[data-qiachip-lang-trigger]");
    var codeEl = root.querySelector("[data-qiachip-lang-code]");
    var items = Array.prototype.slice.call(
      root.querySelectorAll("[data-translate-lang]")
    );

    if (typeof window.translate === "undefined") {
      root.style.display = "none";
      return;
    }

    var translate = window.translate;

    function setOpen(open) {
      root.classList.toggle("is-open", open);
      if (trigger) {
        trigger.setAttribute("aria-expanded", open ? "true" : "false");
      }
    }

    function syncUI(lang) {
      var activeLang = lang || SOURCE_LANG;
      var matched = null;
      items.forEach(function (btn) {
        var isCurrent = btn.getAttribute("data-translate-lang") === activeLang;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", isCurrent ? "true" : "false");
        if (isCurrent) matched = btn;
      });
      if (codeEl && matched) {
        codeEl.textContent =
          matched.getAttribute("data-translate-short") || "EN";
      }
    }

    // Configure translate.js
    translate.language.setLocal(SOURCE_LANG);
    translate.service.use("client.edge");
    translate.autoDiscriminateLocalLanguage = false;
    translate.selectLanguageTag.show = false;
    // Skip unused zvo.cn speed-test probes when using serverless client.edge
    if (translate.request && translate.request.api) {
      translate.request.api.connectTest = "";
    }

    // Protect brand names, RF standards, and product model numbers from translation
    translate.ignore.text.push("QIACHIP", "EV1527", "PT2262", "ASK", "OOK");
    if (typeof translate.ignore.setTextRegexs === "function") {
      translate.ignore.setTextRegexs([
        /\b(?:KR|RX|TX|FLC|MTD|WL)\d[A-Z0-9-]*\b/g,
        /\bQA-R-\d[A-Z0-9-]*\b/g,
        /\b(?:433(?:\.92)?|315|868)\s*MHz\b/gi
      ]);
    }

    // Keep source English on first visit unless user previously picked a language
    var savedLang = "";
    try {
      savedLang = translate.storage.get("to") || "";
    } catch (e) {
      savedLang = "";
    }
    var validLangs = items.map(function (btn) {
      return btn.getAttribute("data-translate-lang");
    });
    if (savedLang && validLangs.indexOf(savedLang) === -1) {
      savedLang = "";
      try {
        translate.storage.set("to", SOURCE_LANG);
      } catch (e) {}
    }

    translate.listener.start();
    translate.execute();
    syncUI(savedLang || SOURCE_LANG);

    // Header switcher interactions
    if (trigger) {
      trigger.addEventListener("click", function (event) {
        event.stopPropagation();
        setOpen(!root.classList.contains("is-open"));
      });
    }

    items.forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var targetLang = btn.getAttribute("data-translate-lang");
        if (!targetLang) return;
        syncUI(targetLang);
        setOpen(false);
        btn.blur();
        translate.changeLanguage(targetLang);
      });
    });

    document.addEventListener("click", function (event) {
      if (!root.contains(event.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTranslate);
  } else {
    initTranslate();
  }
})();
