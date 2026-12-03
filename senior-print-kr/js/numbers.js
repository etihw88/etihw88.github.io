/* 숫자 · 두뇌 퍼즐 — 건너뛰기 세기, 100칸 채우기, 규칙 찾기, 짝 맞추기.
   큰 수·시간 제한 없이, 편안하게 풀 수 있는 범위에서 만듭니다. */
(function () {
  var SP = (window.SP = window.SP || {});

  SP.NUM_LEVELS = {
    gentle: { key: "gentle", label: "쉽게", note: "백 이내" },
    standard: { key: "standard", label: "보통", note: "조금 더" }
  };

  SP.MATCH_MODES = {
    ten: { key: "ten", label: "합이 10", note: "짝이 되는 수" },
    hundred: { key: "hundred", label: "합이 100", note: "짝이 되는 수" },
    minus: { key: "minus", label: "뺄셈", note: "계산의 답" }
  };

  /* ---------- 1. 건너뛰기 세기 ---------- */
  SP.buildSequence = function (opts) {
    var rng = SP.rng(opts.seed || SP.newSeed());
    var level = opts.level || "gentle";
    var steps = level === "gentle" ? [2, 5, 10] : [2, 3, 4, 5, 10];
    var terms = level === "gentle" ? 8 : 9;
    var blankCount = level === "gentle" ? 2 : 3;
    var rows = [];

    for (var r = 0; r < 4; r++) {
      var step = steps[Math.floor(rng() * steps.length)];
      var maxStart = 100 - step * (terms - 1);
      var maxMul = Math.max(1, Math.floor(maxStart / step));
      var mul = 1 + Math.floor(rng() * maxMul);
      var start = step * mul;

      var values = [];
      for (var i = 0; i < terms; i++) values.push(start + step * i);

      /* 빈 칸이 나란히 붙지 않게 고릅니다 — 스스로 풀 수 있는 여지를 남깁니다. */
      var idxPool = [];
      for (var tries = 0; tries < 60; tries++) {
        var cand = SP.shuffle(values.map(function (_, k) { return k; }).slice(1), rng).slice(0, blankCount).sort(function (a, b) { return a - b; });
        var adjacent = cand.some(function (v, k) { return k > 0 && v - cand[k - 1] === 1; });
        idxPool = cand;
        if (!adjacent) break;
      }
      rows.push({
        step: step,
        cells: values.map(function (v, k) { return { value: v, blank: idxPool.indexOf(k) >= 0 }; })
      });
    }
    return { type: "sequence", level: level, rows: rows, seed: opts.seed };
  };

  /* ---------- 2. 100칸 빈칸 채우기 ---------- */
  SP.buildHundred = function (opts) {
    var rng = SP.rng(opts.seed || SP.newSeed());
    var count = opts.level === "standard" ? 26 : 18;
    var idx = SP.shuffle(Array.from({ length: 100 }, function (_, i) { return i; }), rng).slice(0, count);
    var cells = [];
    for (var i = 0; i < 100; i++) cells.push({ value: i + 1, blank: idx.indexOf(i) >= 0 });
    return { type: "hundred", cells: cells, seed: opts.seed };
  };

  /* ---------- 3. 규칙 찾기 ---------- */
  var SHAPES = ["●", "▲", "■", "◆", "★"];
  var LIFE_PATTERNS = [
    { label: "요일", items: ["월", "화", "수", "목", "금", "토", "일"] },
    { label: "계절", items: ["봄", "여름", "가을", "겨울"] },
    { label: "달", items: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"] }
  ];

  function uniqueOptions(correct, candidates, rng) {
    var out = [correct];
    candidates.forEach(function (c) {
      if (out.length >= 3) return;
      if (c === correct || out.indexOf(c) >= 0) return;
      out.push(c);
    });
    return SP.shuffle(out, rng);
  }

  SP.buildPattern = function (opts) {
    var rng = SP.rng(opts.seed || SP.newSeed());
    var level = opts.level || "gentle";
    var kinds = ["number", "shape", "life", "number", "number", "shape"];
    var lifePicked = [];
    var rows = [];

    kinds.forEach(function (kind) {
      if (kind === "number") {
        var steps = level === "gentle" ? [2, 5, 10] : [3, 4, 6, 7, 9];
        var step = steps[Math.floor(rng() * steps.length)];
        var maxStart = Math.max(1, 100 - step * 5);
        var start = 1 + Math.floor(rng() * Math.min(maxStart, 30));
        var seq = [];
        for (var i = 0; i < 5; i++) seq.push(start + step * i);
        var correct = start + step * 5;
        rows.push({
          kind: "number",
          seq: seq.map(String),
          correct: String(correct),
          options: uniqueOptions(String(correct), [String(correct + step), String(Math.max(1, correct - step)), String(correct + 1)], rng),
          rule: step + "씩 커집니다"
        });
      } else if (kind === "shape") {
        var set = SP.shuffle(SHAPES, rng).slice(0, rng() < 0.5 ? 2 : 3);
        var seq2 = [];
        for (var j = 0; j < 5; j++) seq2.push(set[j % set.length]);
        var correctShape = set[5 % set.length];
        var others = SP.shuffle(SHAPES.filter(function (s) { return set.indexOf(s) < 0; }), rng).slice(0, 2);
        rows.push({
          kind: "shape",
          seq: seq2,
          correct: correctShape,
          options: SP.shuffle([correctShape].concat(others), rng),
          rule: "같은 모양이 되풀이됩니다"
        });
      } else {
        var avail = LIFE_PATTERNS.filter(function (p) { return lifePicked.indexOf(p.label) < 0; });
        var pat = avail[Math.floor(rng() * avail.length)] || LIFE_PATTERNS[0];
        lifePicked.push(pat.label);
        var offset = Math.floor(rng() * pat.items.length);
        var seq3 = [];
        for (var k = 0; k < 5; k++) seq3.push(pat.items[(offset + k) % pat.items.length]);
        var correctItem = pat.items[(offset + 5) % pat.items.length];
        var dist = SP.shuffle(pat.items.filter(function (x) { return seq3.indexOf(x) < 0; }), rng).concat(SP.shuffle(pat.items, rng));
        rows.push({
          kind: "life",
          seq: seq3,
          correct: correctItem,
          options: uniqueOptions(correctItem, dist, rng),
          rule: pat.label + "의 차례"
        });
      }
    });

    return { type: "pattern", level: level, rows: rows, seed: opts.seed };
  };

  /* ---------- 4. 짝 맞추기 ---------- */
  var LEFT_TAGS = ["1", "2", "3", "4", "5", "6"];
  var RIGHT_TAGS = ["가", "나", "다", "라", "마", "바"];

  SP.buildMatch = function (opts) {
    var rng = SP.rng(opts.seed || SP.newSeed());
    var mode = opts.mode || "ten";
    var level = opts.level || "gentle";
    var count = 6;
    var pairs = [];
    var usedValue = {};

    if (mode === "ten") {
      var nums = SP.shuffle([1, 2, 3, 4, 6, 7, 8, 9], rng).slice(0, count);
      nums.forEach(function (n) {
        pairs.push({ left: String(n), value: String(10 - n) });
      });
    } else if (mode === "hundred") {
      var candidates = [];
      for (var v = 5; v <= 95; v += 5) { if (v !== 50) candidates.push(v); }
      candidates = SP.shuffle(candidates, rng).slice(0, count);
      candidates.forEach(function (n) {
        pairs.push({ left: String(n), value: String(100 - n) });
      });
    } else {
      var guard = 0;
      while (pairs.length < count && guard++ < 500) {
        var a = level === "gentle" ? 12 + Math.floor(rng() * 8) : 21 + Math.floor(rng() * 70);
        var b = 2 + Math.floor(rng() * 8);
        var res = a - b;
        if (res < 1 || usedValue["v" + res]) continue;
        usedValue["v" + res] = 1;
        pairs.push({ left: a + " − " + b, value: String(res) });
      }
    }

    var rightValues = SP.shuffle(pairs.map(function (p) { return p.value; }), rng);
    var right = rightValues.map(function (v, i) { return { value: v, tag: RIGHT_TAGS[i] }; });

    var left = SP.shuffle(pairs, rng).map(function (p, i) {
      return { label: p.left, value: p.value, tag: LEFT_TAGS[i] };
    });

    var answers = left.map(function (l) {
      var r = right.filter(function (x) { return x.value === l.value; })[0];
      return { from: l.label, to: r ? r.value : "", tag: r ? r.tag : "?" };
    });

    return { type: "match", mode: mode, level: level, left: left, right: right, answers: answers, seed: opts.seed };
  };
})();
