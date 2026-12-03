/* Word search generator — every puzzle is built fresh; every word is placed. */
(function () {
  var MPS = (window.MPS = window.MPS || {});

  var DIRS = {
    E: [0, 1], W: [0, -1], S: [1, 0], N: [-1, 0],
    SE: [1, 1], SW: [1, -1], NE: [-1, 1], NW: [-1, -1]
  };

  MPS.LEVELS = {
    gentle:    { label: "Gentle",    size: 8,  count: 6,  dirs: ["E", "S"],                 cellPt: 27, gridIn: 5.95, note: "Across and down only" },
    standard:  { label: "Standard",  size: 10, count: 10, dirs: ["E", "S", "SE", "SW"],     cellPt: 20, gridIn: 5.78, note: "Across, down, and diagonal" },
    challenge: { label: "Challenge", size: 12, count: 14, dirs: ["E", "S", "SE", "SW", "NE", "NW"], cellPt: 18, gridIn: 5.35, note: "All eight directions" }
  };

  var FREQ = "EEEEEEEETTTTTTAAAAOOOOIIIIINNNNSSSSRRRRHHHLLLDDDCCCUUMMFFPPGGWWYYBBVVKKXJQZ";

  MPS.buildWordSearch = function (opts) {
    var size = opts.size, dirs = opts.dirs, count = opts.count;
    var rng = MPS.rng(opts.seed || MPS.newSeed());
    var pool = (opts.words || []).map(function (w) { return String(w).toUpperCase().replace(/[^A-Z]/g, ""); })
      .filter(function (w, i, a) { return w.length >= 3 && w.length <= size && a.indexOf(w) === i; });
    pool = MPS.shuffle(pool, rng);

    /* Prefer a mix of word lengths and avoid words contained in other words. */
    var chosen = [];
    pool.sort(function (a, b) { return b.length - a.length; });
    var byLength = {};
    pool.forEach(function (w) { (byLength[w.length] = byLength[w.length] || []).push(w); });
    var lengths = Object.keys(byLength).sort(function (a, b) { return b - a; });
    var guard = 0;
    while (chosen.length < count && guard++ < 200) {
      var added = false;
      for (var i = 0; i < lengths.length && chosen.length < count; i++) {
        var bucket = byLength[lengths[i]];
        if (!bucket.length) continue;
        var w = bucket.shift();
        var overlaps = chosen.some(function (c) { return c.indexOf(w) >= 0 || w.indexOf(c) >= 0; });
        if (!overlaps) { chosen.push(w); added = true; }
      }
      if (!added) break;
    }
    if (chosen.length < count) {
      pool.forEach(function (w) { if (chosen.length < count && chosen.indexOf(w) < 0) chosen.push(w); });
    }

    var grid = [];
    for (var r = 0; r < size; r++) { grid.push(new Array(size).fill("")); }

    /* Favour left-to-right placement — easier on the eye for low vision. */
    var dirPool = [];
    dirs.forEach(function (d) {
      dirPool.push(d);
      if (d === "E") dirPool.push("E", "E");
      if (d === "S") dirPool.push("S");
    });

    var placements = [];

    function span(dir, len, size) {
      var lo, hi;
      if (dir[0] === 1) { lo = 0; hi = size - len; }
      else if (dir[0] === -1) { lo = len - 1; hi = size - 1; }
      else { lo = 0; hi = size - 1; }
      var rlo = lo, rhi = hi;
      if (dir[1] === 1) { lo = 0; hi = size - len; }
      else if (dir[1] === -1) { lo = len - 1; hi = size - 1; }
      else { lo = 0; hi = size - 1; }
      return { rlo: rlo, rhi: rhi, clo: lo, chi: hi };
    }

    /* Give the puzzle a deliberate mix of directions instead of letting the
       first word decide for all the others. */
    var dirPattern = chosen.map(function () { return dirPool[Math.floor(rng() * dirPool.length)]; });
    if (dirs.length > 1) {
      var alt = dirs.filter(function (d) { return d !== dirPattern[0]; })[0];
      if (dirPattern.every(function (d) { return d === dirPattern[0]; })) dirPattern[1] = alt;
      if (dirPattern.every(function (d) { return d !== "E"; })) dirPattern[0] = "E";
    }

    /* Interleave directions so a horizontal word is placed, then a vertical one,
       then horizontal again — that keeps the grid open for both. */
    var queue = chosen.map(function (w, i) { return { word: w, dirName: dirPattern[i], len: w.length }; });
    queue.sort(function (a, b) { return b.len - a.len; });
    var byDir = {}, ordered = [];
    queue.forEach(function (q) { (byDir[q.dirName] = byDir[q.dirName] || []).push(q); });
    while (ordered.length < queue.length) {
      Object.keys(byDir).forEach(function (k) { if (byDir[k].length) ordered.push(byDir[k].shift()); });
    }

    ordered.forEach(function (item) {
      var idx = chosen.indexOf(item.word);
      var word = item.word;
      var order = [item.dirName].concat(MPS.shuffle(dirPool.filter(function (d) { return d !== item.dirName; }), rng));
      for (var oi = 0; oi < order.length && !placements.some(function (x) { return x.word === word; }); oi++) {
        var dir = DIRS[order[oi]];
        var spanInfo = span(dir, word.length, size);
        for (var attempt = 0; attempt < 150; attempt++) {
          var r0 = spanInfo.rlo + Math.floor(rng() * (spanInfo.rhi - spanInfo.rlo + 1));
          var c0 = spanInfo.clo + Math.floor(rng() * (spanInfo.chi - spanInfo.clo + 1));
          var fits = true;
          for (var i = 0; i < word.length; i++) {
            var ch = grid[r0 + dir[0] * i][c0 + dir[1] * i];
            if (ch && ch !== word[i]) { fits = false; break; }
          }
          if (!fits) continue;
          for (var j = 0; j < word.length; j++) grid[r0 + dir[0] * j][c0 + dir[1] * j] = word[j];
          placements.push({ word: word, r0: r0, c0: c0, r1: r0 + dir[0] * (word.length - 1), c1: c0 + dir[1] * (word.length - 1), dir: dir, dirName: order[oi] });
          break;
        }
      }
    });

    /* Fill the empty squares with a friendly letter mix. */
    var wordLetters = chosen.join("");
    for (var rr = 0; rr < size; rr++) {
      for (var cc = 0; cc < size; cc++) {
        if (grid[rr][cc]) continue;
        var ch = rng() < 0.35 && wordLetters
          ? wordLetters[Math.floor(rng() * wordLetters.length)]
          : FREQ[Math.floor(rng() * FREQ.length)];
        grid[rr][cc] = ch;
      }
    }

    return {
      size: size,
      grid: grid,
      placements: placements,
      words: chosen,
      seed: opts.seed,
      level: opts.level || null,
      theme: opts.theme || null,
      title: opts.title || "",
      missing: chosen.filter(function (w) { return !placements.some(function (p) { return p.word === w; }); })
    };
  };

  /* Answer overlay drawn in grid units (one square = 1 unit). */
  MPS.answerOverlay = function (placements, size) {
    var lines = placements.map(function (p) {
      return '<line x1="' + (p.c0 + 0.5) + '" y1="' + (p.r0 + 0.5) + '" x2="' + (p.c1 + 0.5) + '" y2="' + (p.r1 + 0.5) +
        '" stroke="#A85F41" stroke-width="0.62" stroke-linecap="round" opacity="0.30"/>';
    }).join("");
    return '<svg class="ws-overlay" viewBox="0 0 ' + size + " " + size + '" preserveAspectRatio="none" aria-hidden="true">' + lines + "</svg>";
  };

  /* Self-check used by the app (and by the build script). */
  MPS.verifyWordSearch = function (p) {
    var problems = [];
    p.placements.forEach(function (pl) {
      for (var i = 0; i < pl.word.length; i++) {
        if (p.grid[pl.r0 + pl.dir[0] * i][pl.c0 + pl.dir[1] * i] !== pl.word[i]) problems.push("word " + pl.word + " mismatch");
      }
    });
    p.words.forEach(function (w) {
      if (!p.placements.some(function (pl) { return pl.word === w; })) problems.push("unplaced " + w);
    });
    return problems;
  };
})();
