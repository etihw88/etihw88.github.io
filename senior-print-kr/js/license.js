/* 라이선스 키 — 이 기기에서만 확인합니다. 계정도, 서버도 필요 없습니다.
   형식: EDU-XXXX-XXXX-XXXX (앞 8자 내용 + 뒤 4자 검증). */
(function () {
  var SP = (window.SP = window.SP || {});
  var SALT = "seniorprint-kr-v1:2f7b9c4d:senioredulife";
  var ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  var STORE = "seniorprint.license.v1";

  /* ---- 작은 SHA-256 (file://에서도 그대로 동작) ---- */
  function sha256(ascii) {
    function rightRotate(v, a) { return (v >>> a) | (v << (32 - a)); }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), result = "", words = [], asciiBitLength = ascii.length * 8;
    var hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [], primeCounter = k.length;
    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += "\x80";
    while (ascii.length % 64 - 56) ascii += "\x00";
    for (i = 0; i < ascii.length; i++) {
      var j = ascii.charCodeAt(i);
      if (j >> 8) return "";
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = asciiBitLength;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), oldHash = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? 0 : "") + b.toString(16);
      }
    }
    return result;
  }

  function checksum(payload) {
    var hex = sha256(SALT + "|" + payload + "|" + payload.length);
    var bits = "";
    for (var i = 0; i < 5; i++) bits += parseInt(hex.substr(i * 2, 2), 16).toString(2).padStart(8, "0");
    var out = "";
    for (var j = 0; j < 4; j++) {
      var v = parseInt(bits.substr(j * 5, 5), 2);
      out += ALPHABET[v];
    }
    return out;
  }

  function normalize(key) {
    return String(key || "").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/^EDU/, "");
  }

  SP.license = {
    normalize: normalize,

    format: function (raw) {
      var k = normalize(raw);
      if (k.length !== 12) return String(raw || "").toUpperCase();
      return "EDU-" + k.slice(0, 4) + "-" + k.slice(4, 8) + "-" + k.slice(8, 12);
    },

    check: function (raw) {
      var k = normalize(raw);
      if (!/^[0-9A-HJKMNP-TV-Z]{12}$/.test(k)) return false;
      var payload = k.slice(0, 8);
      return checksum(payload) === k.slice(8);
    },

    /* 판매자용: 같은 알고리즘으로 키를 만듭니다. (도구: tools/make-license.py) */
    makeKey: function (seed) {
      var rng = SP.rng(seed || (String(Date.now()) + Math.random()));
      var payload = "";
      for (var i = 0; i < 8; i++) payload += ALPHABET[Math.floor(rng() * ALPHABET.length)];
      return SP.license.format(payload + checksum(payload));
    },

    get: function () {
      try { return JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) { return null; }
    },

    set: function (key, name) {
      var rec = { key: SP.license.format(key), name: name || "", at: new Date().toISOString() };
      try { localStorage.setItem(STORE, JSON.stringify(rec)); } catch (e) {}
      return rec;
    },

    clear: function () {
      try { localStorage.removeItem(STORE); } catch (e) {}
    },

    isPro: function () {
      var rec = SP.license.get();
      return !!(rec && SP.license.check(rec.key));
    }
  };
})();
