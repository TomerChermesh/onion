// Runs before the app. If the app's files fail to load (a Home Screen app can hold on to the page
// from an older version whose files are gone), reload once with a fresh copy. If the app still
// hasn't shown anything, put up a short message with a retry button and the error, instead of a
// blank screen.
(function () {
  var KEY = "onion:reloaded";
  var lastError = "";

  var fresh = function () {
    var url = new URL(window.location.href);
    url.searchParams.set("r", String(Date.now()));
    window.location.replace(url.toString());
  };

  var reloadOnce = function () {
    var at = 0;
    try {
      at = Number(sessionStorage.getItem(KEY)) || 0;
      if (Date.now() - at > 60000) {
        sessionStorage.setItem(KEY, String(Date.now()));
        fresh();
        return true;
      }
    } catch (e) {
      // No session storage: don't risk a reload loop
    }
    return false;
  };

  var showFallback = function (msg) {
    if (typeof msg === "string" && msg) lastError = msg;
    var root = document.getElementById("root");
    if (!root || root.childElementCount) return;
    var he = (navigator.language || "").toLowerCase().indexOf("he") === 0;
    root.innerHTML =
      '<div dir="' + (he ? "rtl" : "ltr") + '" style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:#F7F1E6;color:#2A1F17;font-family:system-ui,sans-serif;text-align:center">' +
      '<div style="font-size:44px">🧅</div>' +
      '<div style="font-size:20px;font-weight:700">' + (he ? "Onion לא נטען" : "Onion didn't load") + "</div>" +
      '<div style="font-size:15px;opacity:.7;max-width:320px">' + (he ? "זה קורה לפעמים אחרי עדכון. ננסה שוב עם גרסה טרייה." : "This sometimes happens after an update. Let's try again with a fresh copy.") + "</div>" +
      '<button id="onion-retry" style="min-height:48px;padding:0 22px;border:0;border-radius:999px;background:#2A1F17;color:#F7F1E6;font-size:16px;font-weight:600">' + (he ? "לנסות שוב" : "Try again") + "</button>" +
      (lastError ? '<div style="font-size:12px;opacity:.5;max-width:340px;word-break:break-word" dir="ltr">' + lastError.replace(/[<>&]/g, "") + "</div>" : "") +
      "</div>";
    var btn = document.getElementById("onion-retry");
    if (btn) btn.onclick = fresh;
  };

  window.addEventListener(
    "error",
    function (e) {
      var el = e.target;
      // A script or stylesheet of the app that failed to load
      if (el && (el.tagName === "SCRIPT" || el.tagName === "LINK") && /\/assets\//.test(el.src || el.href || "")) {
        lastError = "Couldn't load " + (el.src || el.href);
        if (!reloadOnce()) showFallback();
        return;
      }
      if (e.message) lastError = e.message;
    },
    true,
  );
  window.addEventListener("unhandledrejection", function (e) {
    lastError = String((e.reason && e.reason.message) || e.reason || "");
  });

  // Whatever went wrong, don't leave a blank screen
  window.addEventListener("load", function () {
    setTimeout(function () {
      var root = document.getElementById("root");
      if (root && !root.childElementCount && !reloadOnce()) showFallback();
    }, 6000);
  });
  window.__onionFallback = showFallback;
})();
