/* 한글 낱말찾기 — 음절 하나를 격자 한 칸에 놓습니다.
   · 낱말은 가로·세로·대각선으로만, 거꾸로 놓지 않습니다.
   · 빈 칸은 낱말의 음절에서 골라 채우되, 다른 낱말이 우연히 만들어지면 다시 고릅니다.
   · 만든 뒤 verifyWordSearch()로 한 글자씩 대조합니다. */
(function () {
  var SP = (window.SP = window.SP || {});

  var DIRS = {
    E: [0, 1], S: [1, 0], SE: [1, 1], SW: [1, -1]
  };

  SP.LEVELS = {
    gentle: {
      key: "gentle", label: "편안한", size: 7, count: 6, dirs: ["E", "S"],
      cellPt: 32, gridMm: 130, dirNote: "가로와 세로로만"
    },
    standard: {
      key: "standard", label: "기본", size: 9, count: 10, dirs: ["E", "S", "SE", "SW"],
      cellPt: 26, gridMm: 142, dirNote: "가로, 세로, 대각선으로"
    },
    challenge: {
      key: "challenge", label: "도전", size: 11, count: 12, dirs: ["E", "S", "SE", "SW"],
      cellPt: 22, gridMm: 138, dirNote: "가로, 세로, 대각선으로"
    }
  };

  function emptyGrid(size) {
    var g = [];
    for (var r = 0; r < size; r++) {
      g.push(new Array(size).fill(""));
    }
    return g;
  }

  function spanFor(dir, len, size) {
    var rlo = 0, rhi = size - 1, clo = 0, chi = size - 1;
    if (dir[0] === 1) { rlo = 0; rhi = size - len; }
    else if (dir[0] === -1) { rlo = len - 1; rhi = size - 1; }
    if (dir[1] === 1) { clo = 0; chi = size - len; }
    else if (dir[1] === -1) { clo = len - 1; chi = size - 1; }
    return { rlo: rlo, rhi: rhi, clo: clo, chi: chi };
  }

  /* 낱말 고르기: 길이가 골고루 섞이게, 서로를 품은 낱말(예: 할머니 / 외할머니)은 하나만 */
  function chooseWords(pool, count, size, rng) {
    var byLen = {};
    pool.forEach(function (w) {
      if (w.length < 2 || w.length > size) return;
      (byLen[w.length] = byLen[w.length] || []).push(w);
    });
    var lens = Object.keys(byLen).map(Number).sort(function (a, b) { return b - a; });
    lens.forEach(function (l) { byLen[l] = SP.shuffle(byLen[l], rng); });

    var chosen = [];
    var guard = 0;
    while (chosen.length < count && guard++ < 400) {
      var added = false;
      for (var i = 0; i < lens.length && chosen.length < count; i++) {
        var bucket = byLen[lens[i]];
        if (!bucket.length) continue;
        var w = bucket.shift();
        var clash = chosen.some(function (c) { return c.indexOf(w) >= 0 || w.indexOf(c) >= 0; });
        if (!clash) { chosen.push(w); added = true; }
      }
      if (!added) break;
    }
    return chosen;
  }

  function placeWords(words, size, dirs, rng) {
    var grid = emptyGrid(size);
    var placements = [];

    words.forEach(function (word, wi) {
      var order = [];
      var start = wi % dirs.length;
      for (var d = 0; d < dirs.length; d++) order.push(dirs[(start + d) % dirs.length]);

      for (var oi = 0; oi < order.length; oi++) {
        var dn = order[oi], dir = DIRS[dn];
        var sp = spanFor(dir, word.length, size);
        var spots = [];
        for (var r = sp.rlo; r <= sp.rhi; r++) {
          for (var c = sp.clo; c <= sp.chi; c++) {
            var fits = true, overlap = 0;
            for (var i = 0; i < word.length; i++) {
              var ch = grid[r + dir[0] * i][c + dir[1] * i];
              if (ch) {
                if (ch !== word[i]) { fits = false; break; }
                overlap++;
              }
            }
            if (fits) spots.push({ r: r, c: c, overlap: overlap });
          }
        }
        if (!spots.length) continue;

        /* 겹침이 적은 자리를 앞에 두고, 그중 무작위로 하나 — 너무 빽빽해지지 않게 */
        spots.sort(function (a, b) { return a.overlap - b.overlap; });
        var poolLimit = Math.min(spots.length, Math.max(3, Math.round(spots.length * 0.45)));
        var spot = spots[Math.floor(rng() * poolLimit)];

        for (var j = 0; j < word.length; j++) {
          grid[spot.r + dir[0] * j][spot.c + dir[1] * j] = word[j];
        }
        placements.push({
          word: word,
          r0: spot.r, c0: spot.c,
          r1: spot.r + dir[0] * (word.length - 1),
          c1: spot.c + dir[1] * (word.length - 1),
          dirName: dn, dir: dir,
          index: wi + 1
        });
        break;
      }
    });

    return { grid: grid, placements: placements };
  }

  /* 지정한 자리 외에 같은 낱말이 우연히 만들어진 곳이 있는지 */
  function findStrayMatches(grid, size, words, placements) {
    var intended = {};
    placements.forEach(function (p) {
      intended[p.word + "|" + p.r0 + "|" + p.c0 + "|" + p.dirName] = 1;
    });
    var stray = [];
    words.forEach(function (w) {
      Object.keys(DIRS).forEach(function (dn) {
        var dir = DIRS[dn];
        var sp = spanFor(dir, w.length, size);
        for (var r = sp.rlo; r <= sp.rhi; r++) {
          for (var c = sp.clo; c <= sp.chi; c++) {
            var ok = true;
            for (var i = 0; i < w.length; i++) {
              if (grid[r + dir[0] * i][c + dir[1] * i] !== w[i]) { ok = false; break; }
            }
            if (ok && !intended[w + "|" + r + "|" + c + "|" + dn]) {
              stray.push({ word: w, r0: r, c0: c, dirName: dn });
            }
          }
        }
      });
    });
    return stray;
  }

  function fillEmpty(p, size, rng) {
    var bank = [];
    p.placements.forEach(function (pl) {
      for (var i = 0; i < pl.word.length; i++) bank.push(pl.word[i]);
    });
    bank = bank.concat(SP.COMMON_SYLLABLES);
    /* 많이 쓰이는 음절이 자주 나오지 않도록 한 번 섞어 둡니다. */
    bank = SP.shuffle(bank, rng);

    var cells = [];
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        if (!p.grid[r][c]) cells.push([r, c]);
      }
    }
    cells = SP.shuffle(cells, rng);

    cells.forEach(function (rc) {
      var r = rc[0], c = rc[1];
      var pick = null;
      var offset = Math.floor(rng() * bank.length);
      for (var t = 0; t < bank.length; t++) {
        var ch = bank[(offset + t) % bank.length];
        p.grid[r][c] = ch;
        if (!findStrayMatches(p.grid, size, p.words, p.placements).length) { pick = ch; break; }
      }
      if (pick == null) {
        /* 끝까지 안 되면 마지막 후보를 두고, 바깥에서 새 문제로 다시 만듭니다. */
        p.grid[r][c] = bank[offset];
      }
    });
  }

  SP.buildWordSearch = function (opts) {
    var size = opts.size;
    var rng = SP.rng(opts.seed || SP.newSeed());
    var dirs = opts.dirs;
    var pool = (opts.words || []).filter(function (w) { return /^[가-힣]{2,}$/.test(w); });
    var chosen = chooseWords(pool, opts.count, size, rng);

    var placed = placeWords(SP.shuffle(chosen, rng).sort(function (a, b) { return b.length - a.length; }), size, dirs, rng);
    var p = {
      kind: "wordsearch",
      size: size,
      grid: placed.grid,
      placements: placed.placements,
      words: chosen,
      dirs: dirs,
      seed: opts.seed,
      level: opts.level || null,
      theme: opts.theme || null
    };
    /* 모든 낱말이 들어가지 못했으면 이 문제는 버립니다. */
    if (p.placements.length !== p.words.length) return p;
    fillEmpty(p, size, rng);
    return p;
  };

  /* 한 글자도 어긋나지 않는지 스스로 대조합니다. 문제가 없으면 빈 배열. */
  SP.verifyWordSearch = function (p) {
    var problems = [];
    if (!p || !p.grid) return ["no grid"];

    if (p.placements.length !== p.words.length) {
      problems.push("배치된 낱말 수가 다릅니다 (" + p.placements.length + "/" + p.words.length + ")");
    }
    p.words.forEach(function (w) {
      if (!p.placements.some(function (pl) { return pl.word === w; })) problems.push("놓이지 않은 낱말: " + w);
    });
    var seen = {};
    p.placements.forEach(function (pl) {
      if (seen[pl.word]) problems.push("두 번 놓인 낱말: " + pl.word);
      seen[pl.word] = 1;
      if (pl.dirName === "W" || pl.dirName === "N" || pl.dirName === "NW" || pl.dirName === "NE") {
        problems.push("거꾸로 놓인 낱말: " + pl.word);
      }
      for (var i = 0; i < pl.word.length; i++) {
        var r = pl.r0 + pl.dir[0] * i, c = pl.c0 + pl.dir[1] * i;
        if (r < 0 || r >= p.size || c < 0 || c >= p.size) { problems.push("격자 밖: " + pl.word); break; }
        if (p.grid[r][c] !== pl.word[i]) problems.push("글자 어긋남: " + pl.word);
      }
    });

    var strays = findStrayMatches(p.grid, p.size, p.words, p.placements);
    if (strays.length) problems.push("우연히 만들어진 낱말: " + strays.map(function (s) { return s.word; }).join(", "));

    for (var r2 = 0; r2 < p.size; r2++) {
      for (var c2 = 0; c2 < p.size; c2++) {
        var ch = p.grid[r2][c2];
        if (!ch) problems.push("빈 칸: " + r2 + "," + c2);
        else if (!SP.isHangulSyllable(ch)) problems.push("한글이 아닌 칸: " + ch);
      }
    }
    return problems;
  };

  /* 정답지에 그리는 줄 — 격자 한 칸을 1단위로 */
  SP.answerOverlay = function (p) {
    var lines = p.placements.map(function (pl) {
      return '<line x1="' + (pl.c0 + 0.5) + '" y1="' + (pl.r0 + 0.5) + '" x2="' + (pl.c1 + 0.5) + '" y2="' + (pl.r1 + 0.5) +
        '" stroke="#C2410C" stroke-width="0.5" stroke-linecap="round" opacity="0.34"/>';
    }).join("");
    return '<svg class="ws-overlay" viewBox="0 0 ' + p.size + " " + p.size + '" preserveAspectRatio="none" aria-hidden="true">' + lines + "</svg>";
  };
})();
