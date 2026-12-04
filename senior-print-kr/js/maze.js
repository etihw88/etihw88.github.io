/* 미로 찾기 — 큰 칸·굵은 선 시지각 미로.
   · 칸 수가 적고 벽이 두꺼워 손이 떨려도 길이 잘 보입니다.
   · 쉬움은 막다른 길을 일부 없애(브레이드) 한 번에 트이게 했습니다.
   · 만든 뒤 verifyMaze()로 출발→도착 길이 실제로 이어지는지 대조합니다. */
(function () {
  var SP = (window.SP = window.SP || {});

  SP.MAZE_LEVELS = {
    gentle: { key: "gentle", label: "쉬움", size: 6, cellMm: 26, wall: 4.6, braid: 0.55, note: "칸 6 × 6" },
    standard: { key: "standard", label: "보통", size: 9, cellMm: 17, wall: 3.6, braid: 0.22, note: "칸 9 × 9" },
    challenge: { key: "challenge", label: "도전", size: 12, cellMm: 13, wall: 2.9, braid: 0, note: "칸 12 × 12" }
  };

  SP.MAZE_ICONS = {
    home: '<path d="M3.5 11 L12 4.2 L20.5 11"/><path d="M6 10.4 V20 H18 V10.4"/><path d="M10 20 V14.6 H14 V20"/>',
    market: '<path d="M3.6 9.4 L5.4 4.4 H18.6 L20.4 9.4"/><path d="M3.6 9.4 c1.6 2.2 3.2 2.2 4.8 0 c1.6 2.2 3.2 2.2 4.8 0 c1.6 2.2 3.2 2.2 4.8 0"/><path d="M5.4 11.4 V20 H18.6 V11.4"/><path d="M9.4 20 v-4.2 h2.6 v4.2"/>',
    grandma: '<circle cx="12" cy="8.6" r="4.1"/><path d="M9.2 5.9 c1-1.6 4.6-1.6 5.6 0"/><circle cx="10.4" cy="8.9" r="1"/><circle cx="13.6" cy="8.9" r="1"/><path d="M10.4 11.2 c1 0.7 2.2 0.7 3.2 0"/><path d="M6.4 20 c0-3.2 2.5-5.4 5.6-5.4 s5.6 2.2 5.6 5.4"/>',
    child: '<circle cx="12" cy="7.4" r="3.4"/><path d="M9.4 19.4 c0-2.9 1.2-4.7 2.6-4.7 s2.6 1.8 2.6 4.7"/><path d="M7.4 13.4 c1.4-1.2 3.2-1.6 4.6-1.6 s3.2 0.4 4.6 1.6"/>',
    hospital: '<path d="M5 20 V6.4 H19 V20 Z"/><path d="M12 9 V14 M9.8 11.5 H14.2"/><path d="M9.6 20 v-3.2 h4.8 V20"/>',
    pharmacy: '<path d="M9.2 3.6 h5.6 v3.2 h-5.6 z"/><path d="M8.2 6.8 h7.6 l1.2 12.6 h-10 z"/><path d="M12 10.4 V15.6 M9.6 13 H14.4"/>',
    tree: '<path d="M12 20 V12"/><path d="M8.6 20 h6.8"/><path d="M12 12 c-4.2 0-6.6-2.4-6.6-5.2 C5.4 4.4 8 3 12 3 s6.6 1.4 6.6 3.8 C18.6 9.6 16.2 12 12 12 Z"/>',
    bench: '<path d="M3.6 12.4 H20.4"/><path d="M5.4 12.4 V18 /M18.6 12.4 V18"/><path d="M4.4 9 H19.6 V11 H4.4 Z"/>'
  };

  function blank(n, fill) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(fill);
    return out;
  }

  function carve(size, rng) {
    var openE = [], openS = [];
    for (var r = 0; r < size; r++) openE.push(blank(Math.max(0, size - 1), false));
    for (var r2 = 0; r2 < size - 1; r2++) openS.push(blank(size, false));

    var seen = {};
    var stack = [[0, 0]];
    seen["0|0"] = 1;

    while (stack.length) {
      var cur = stack[stack.length - 1];
      var r3 = cur[0], c3 = cur[1];
      var nbrs = [];
      if (r3 > 0 && !seen[(r3 - 1) + "|" + c3]) nbrs.push([r3 - 1, c3, "N"]);
      if (r3 < size - 1 && !seen[(r3 + 1) + "|" + c3]) nbrs.push([r3 + 1, c3, "S"]);
      if (c3 > 0 && !seen[r3 + "|" + (c3 - 1)]) nbrs.push([r3, c3 - 1, "W"]);
      if (c3 < size - 1 && !seen[r3 + "|" + (c3 + 1)]) nbrs.push([r3, c3 + 1, "E"]);
      if (!nbrs.length) { stack.pop(); continue; }
      var pick = nbrs[Math.floor(rng() * nbrs.length)];
      if (pick[2] === "E") openE[r3][c3] = true;
      else if (pick[2] === "W") openE[pick[0]][pick[1]] = true;
      else if (pick[2] === "S") openS[r3][c3] = true;
      else if (pick[2] === "N") openS[pick[0]][pick[1]] = true;
      seen[pick[0] + "|" + pick[1]] = 1;
      stack.push([pick[0], pick[1]]);
    }
    return { openE: openE, openS: openS };
  }

  function wallCount(m, r, c) {
    var n = 0;
    if (r === 0) n++;
    else if (!m.openS[r - 1][c]) n++;
    if (r === m.size - 1) n++;
    else if (!m.openS[r][c]) n++;
    if (c === 0) n++;
    else if (!m.openE[r][c - 1]) n++;
    if (c === m.size - 1) n++;
    else if (!m.openE[r][c]) n++;
    return n;
  }

  /* 막다른 길을 조금 없애 어르신이 중간에 막히지 않게 합니다. */
  function braid(m, ratio, rng) {
    if (!ratio) return;
    var size = m.size;
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        if (wallCount(m, r, c) !== 3) continue;
        if (rng() > ratio) continue;
        var opts = [];
        if (c < size - 1 && !m.openE[r][c]) opts.push(["E"]);
        if (c > 0 && !m.openE[r][c - 1]) opts.push(["W"]);
        if (r < size - 1 && !m.openS[r][c]) opts.push(["S"]);
        if (r > 0 && !m.openS[r - 1][c]) opts.push(["N"]);
        if (!opts.length) continue;
        var dir = opts[Math.floor(rng() * opts.length)][0];
        if (dir === "E") m.openE[r][c] = true;
        else if (dir === "W") m.openE[r][c - 1] = true;
        else if (dir === "S") m.openS[r][c] = true;
        else m.openS[r - 1][c] = true;
      }
    }
  }

  function solve(m, from, to) {
    var size = m.size;
    var q = [from], prev = {};
    prev[from.r + "|" + from.c] = null;
    while (q.length) {
      var cur = q.shift();
      if (cur.r === to.r && cur.c === to.c) break;
      var next = [];
      if (cur.c < size - 1 && m.openE[cur.r][cur.c]) next.push({ r: cur.r, c: cur.c + 1 });
      if (cur.c > 0 && m.openE[cur.r][cur.c - 1]) next.push({ r: cur.r, c: cur.c - 1 });
      if (cur.r < size - 1 && m.openS[cur.r][cur.c]) next.push({ r: cur.r + 1, c: cur.c });
      if (cur.r > 0 && m.openS[cur.r - 1][cur.c]) next.push({ r: cur.r - 1, c: cur.c });
      next.forEach(function (n) {
        var k = n.r + "|" + n.c;
        if (k in prev) return;
        prev[k] = cur;
        q.push(n);
      });
    }
    var path = [], k2 = to.r + "|" + to.c;
    if (!(k2 in prev)) return [];
    var node = to;
    while (node) {
      path.unshift({ r: node.r, c: node.c });
      node = prev[node.r + "|" + node.c];
    }
    return path;
  }

  SP.buildMaze = function (opts) {
    opts = opts || {};
    var seed = opts.seed || SP.newSeed();
    var levelKey = SP.MAZE_LEVELS[opts.level] ? opts.level : "gentle";
    var lv = SP.MAZE_LEVELS[levelKey];
    var themeKey = SP.MAZE_THEMES && SP.MAZE_THEMES[opts.theme] ? opts.theme : "market";
    var made = null, path = null;

    for (var t = 0; t < 12; t++) {
      var rng = SP.rng(seed + "-" + t);
      var m = carve(lv.size, rng);
      m.size = lv.size;
      braid(m, lv.braid, rng);
      var start = { r: 0, c: 0 }, end = { r: lv.size - 1, c: lv.size - 1 };
      var p = solve(m, start, end);
      if (p.length > lv.size * 1.6) { made = m; path = p; break; }
      if (!made) { made = m; path = p; }
    }

    return {
      kind: "maze",
      level: levelKey,
      levelLabel: lv.label,
      levelNote: lv.note,
      size: lv.size,
      cellMm: lv.cellMm,
      wall: lv.wall,
      theme: themeKey,
      start: { r: 0, c: 0 },
      end: { r: made.size - 1, c: made.size - 1 },
      openE: made.openE,
      openS: made.openS,
      path: path,
      seed: seed,
      title: opts.title || ((SP.MAZE_THEMES[themeKey].from.label + "에서 " + SP.MAZE_THEMES[themeKey].to.label + "까지"))
    };
  };

  SP.verifyMaze = function (m) {
    var out = [];
    if (!m || !m.openE) return ["미로 없음"];
    var size = m.size;
    if (m.openE.length !== size) out.push("가로 벽 수 어긋남");
    if (m.openS.length !== size - 1) out.push("세로 벽 수 어긋남");

    /* 모든 칸이 이어져 있는지, 출발→도착 길이 있는지 */
    var seen = {}, q = [{ r: 0, c: 0 }];
    seen["0|0"] = 1;
    while (q.length) {
      var cur = q.shift();
      var next = [];
      if (cur.c < size - 1 && m.openE[cur.r][cur.c]) next.push({ r: cur.r, c: cur.c + 1 });
      if (cur.c > 0 && m.openE[cur.r][cur.c - 1]) next.push({ r: cur.r, c: cur.c - 1 });
      if (cur.r < size - 1 && m.openS[cur.r][cur.c]) next.push({ r: cur.r + 1, c: cur.c });
      if (cur.r > 0 && m.openS[cur.r - 1][cur.c]) next.push({ r: cur.r - 1, c: cur.c });
      next.forEach(function (n) {
        var k = n.r + "|" + n.c;
        if (seen[k]) return;
        seen[k] = 1;
        q.push(n);
      });
    }
    if (Object.keys(seen).length !== size * size) out.push("고립된 칸이 있습니다");

    if (!m.path || m.path.length < 2) out.push("정답 경로 없음");
    else {
      var prev = m.path[0];
      if (prev.r !== 0 || prev.c !== 0) out.push("출발이 다릅니다");
      for (var i = 1; i < m.path.length; i++) {
        var p = m.path[i], dr = p.r - prev.r, dc = p.c - prev.c;
        if (Math.abs(dr) + Math.abs(dc) !== 1) out.push("경로가 끊겼습니다: " + i);
        if (dr === 1 && !m.openS[prev.r][prev.c]) out.push("벽을 지나갑니다: " + i);
        if (dr === -1 && !m.openS[p.r][p.c]) out.push("벽을 지나갑니다: " + i);
        if (dc === 1 && !m.openE[prev.r][prev.c]) out.push("벽을 지나갑니다: " + i);
        if (dc === -1 && !m.openE[p.r][p.c]) out.push("벽을 지나갑니다: " + i);
        prev = p;
      }
      var last = m.path[m.path.length - 1];
      if (last.r !== size - 1 || last.c !== size - 1) out.push("도착이 다릅니다");
    }
    return out;
  };

  SP.MAZE_THEMES = {
    market: { key: "market", from: { icon: "home", label: "집" }, to: { icon: "market", label: "시장" } },
    grandson: { key: "grandson", from: { icon: "grandma", label: "할머니" }, to: { icon: "child", label: "손주" } },
    pharmacy: { key: "pharmacy", from: { icon: "home", label: "집" }, to: { icon: "pharmacy", label: "약국" } },
    park: { key: "park", from: { icon: "home", label: "집" }, to: { icon: "tree", label: "공원" } },
    hospital: { key: "hospital", from: { icon: "home", label: "집" }, to: { icon: "hospital", label: "병원" } }
  };
  SP.mazeThemeList = Object.keys(SP.MAZE_THEMES).map(function (k) {
    var t = SP.MAZE_THEMES[k];
    return { key: k, label: t.from.label + " → " + t.to.label, from: t.from, to: t.to };
  });
})();
