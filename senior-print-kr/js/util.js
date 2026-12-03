/* 슬기로운 인지공방 — 공통 도구 (외부 라이브러리 없음, 오프라인 동작) */
(function () {
  var SP = (window.SP = window.SP || {});

  /* 같은 문제를 똑같이 다시 만들기 위한 고정 난수 */
  SP.hashSeed = function (str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < String(str).length; i++) {
      h ^= String(str).charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };

  SP.rng = function (seed) {
    var a = (typeof seed === "string" ? SP.hashSeed(seed) : seed >>> 0) || 1;
    return function () {
      a += 0x6d2b79f5;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* 문제 번호: 사람이 읽고 부를 수 있는 네 글자 */
  SP.newSeed = function () {
    var chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    var s = "";
    for (var i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  };

  SP.pick = function (arr, rng) { return arr[Math.floor(rng() * arr.length)]; };

  SP.shuffle = function (arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  SP.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  SP.$ = function (sel, root) { return (root || document).querySelector(sel); };
  SP.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  SP.debounce = function (fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  };

  SP.icon = function (name) {
    var paths = {
      spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
      refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
      info: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 11v5M12 8h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || "") + "</svg>";
  };

  SP.toast = function (msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(SP.toast._t);
    SP.toast._t = setTimeout(function () { el.classList.remove("show"); }, 2800);
  };

  /* 한글 음절인지 확인 (완성형 한글만) */
  SP.isHangulSyllable = function (ch) {
    var code = ch.charCodeAt(0);
    return code >= 0xAC00 && code <= 0xD7A3;
  };
})();
