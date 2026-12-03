/* Number & logic pages: sequences, hundred chart, pattern logic, pair matching. */
(function () {
  var MPS = (window.MPS = window.MPS || {});

  function shufflePick(rng, arr, n) { return MPS.shuffle(arr, rng).slice(0, n); }

  /* ---------- 1. Number sequences with missing values ---------- */
  MPS.buildSequence = function (opts) {
    var rng = MPS.rng(opts.seed || MPS.newSeed());
    var level = opts.level || "gentle";
    var steps = level === "gentle" ? [2, 5, 10] : [2, 3, 4, 5, 10];
    var rows = [];
    var answers = [];

    for (var r = 0; r < 4; r++) {
      var step = steps[Math.floor(rng() * steps.length)];
      var start = (1 + Math.floor(rng() * 6)) * step - step; /* small multiple */
      if (start < 1) start = step;
      var terms = 8;
      var values = [];
      for (var i = 0; i < terms; i++) values.push(start + step * i);
      var blankCount = 2;
      var blankIdx = shufflePick(rng, values.map(function (_, i2) { return i2; }).slice(1), blankCount)
        .sort(function (a, b) { return a - b; });
      var cells = values.map(function (v, i2) { return { value: v, blank: blankIdx.indexOf(i2) >= 0 }; });
      rows.push({ cells: cells, step: step, start: start });
      answers.push(blankIdx.map(function (i3) { return values[i3]; }));
    }
    return { type: "sequence", level: level, rows: rows, answers: answers, seed: opts.seed };
  };

  /* ---------- 2. Hundred chart with missing numbers ---------- */
  MPS.buildHundred = function (opts) {
    var rng = MPS.rng(opts.seed || MPS.newSeed());
    var count = opts.level === "standard" ? 24 : 18;
    var idx = MPS.shuffle(Array.from({ length: 100 }, function (_, i) { return i; }), rng).slice(0, count);
    var cells = [];
    for (var i = 0; i < 100; i++) cells.push({ value: i + 1, blank: idx.indexOf(i) >= 0 });
    return {
      type: "hundred", cells: cells, seed: opts.seed,
      answers: cells.filter(function (c) { return c.blank; }).map(function (c) { return c.value; })
    };
  };

  /* ---------- 3. Pattern logic: what comes next ---------- */
  MPS.buildPattern = function (opts) {
    var rng = MPS.rng(opts.seed || MPS.newSeed());
    var level = opts.level || "gentle";
    var rows = [];
    var SHAPES = ["●", "▲", "■", "◆", "✚", "★"];
    var steps = level === "gentle" ? [2, 5, 10] : [3, 4, 6, 7];

    for (var r = 0; r < 6; r++) {
      var kind = r % 3 === 2 ? "shape" : "number";
      if (kind === "number") {
        var step = steps[Math.floor(rng() * steps.length)];
        var start = 1 + Math.floor(rng() * 9);
        var seq = [];
        for (var i = 0; i < 5; i++) seq.push(start + step * i);
        var correct = start + step * 5;
        var optsSet = [correct, correct + step, correct - step, correct + 1];
        if (level !== "gentle") optsSet.push(correct - 1);
        optsSet = optsSet.filter(function (v, i2, a) { return v > 0 && a.indexOf(v) === i2; }).slice(0, 3);
        var shuffled = MPS.shuffle(optsSet, rng);
        rows.push({ kind: "number", seq: seq, correct: correct, options: shuffled });
      } else {
        var nShapes = 2 + (rng() < 0.5 ? 1 : 0);
        var set = shufflePick(rng, SHAPES, nShapes);
        var seq2 = [];
        for (var j = 0; j < 5; j++) seq2.push(set[j % set.length]);
        var correctShape = set[5 % set.length];
        var others = MPS.shuffle(SHAPES.filter(function (s) { return set.indexOf(s) < 0; }), rng).slice(0, 2);
        var options = MPS.shuffle([correctShape].concat(others), rng);
        rows.push({ kind: "shape", seq: seq2, correct: correctShape, options: options });
      }
    }
    return { type: "pattern", level: level, rows: rows, seed: opts.seed };
  };

  /* ---------- 4. Pair matching ---------- */
  MPS.buildMatch = function (opts) {
    var rng = MPS.rng(opts.seed || MPS.newSeed());
    var level = opts.level || "gentle";
    var count = level === "gentle" ? 6 : 7;
    var pairs = [];
    var used = {};

    var guard = 0;
    while (pairs.length < count && guard++ < 800) {
      var a, b, label, value;
      if (level === "gentle") {
        a = 2 + Math.floor(rng() * 9);
        b = 2 + Math.floor(rng() * 9);
        if (a + b > 20) { b = 20 - a; if (b < 1) { a = 8; b = 6; } }
        label = a + " + " + b;
        value = a + b;
      } else {
        a = 25 + Math.floor(rng() * 55);
        b = 4 + Math.floor(rng() * 19);
        label = a + " − " + b;
        value = a - b;
      }
      if (used[label] || used["v" + value]) continue;
      used[label] = true; used["v" + value] = true;
      pairs.push({ left: label, right: String(value), value: value });
    }
    /* unique right-hand values, then shuffle for the answer column */
    var rightValues = MPS.shuffle(pairs.map(function (p) { return p.value; }), rng);
    var right = rightValues.map(function (v, idx) {
      return { value: v, tag: String.fromCharCode(65 + idx) };
    });
    var left = MPS.shuffle(pairs, rng).map(function (p, idx) {
      return { label: p.left, value: p.value, tag: String(idx + 1) };
    });
    return {
      type: "match", level: level, left: left, right: right, seed: opts.seed,
      answers: left.map(function (l) {
        var r2 = right.filter(function (x) { return x.value === l.value; })[0];
        return { from: l.label, to: r2 ? r2.value : "", tag: r2 ? r2.tag : "?" };
      })
    };
  };
})();
