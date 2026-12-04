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
    home: '<path d="M3.4 11.6 L12 4.2 L20.6 11.6"/><path d="M6 10.2 V19.8 H18 V10.2"/><path d="M10 19.8 V14.4 H14 V19.8"/><path d="M8.4 7.6 L12 4.6 L15.6 7.6"/>',
    market: '<path d="M3.6 9.6 L5.2 4.6 H18.8 L20.4 9.6"/><path d="M3.6 9.6 C5 11.6 7 11.6 8.4 9.6 C9.8 11.6 11.8 11.6 13.2 9.6 C14.6 11.6 16.6 11.6 18 9.6 C18.6 10.4 19.4 10.8 20.4 10.6"/><path d="M5.6 11.4 V19.8 H18.4 V11.4"/><path d="M5.6 15.4 H18.4"/><path d="M8.2 19.8 V15.8 H10.6 V19.8"/><path d="M15.4 13.2 H16.8 V14.6 H15.4 Z"/>',
    grandma: '<circle cx="12" cy="8.4" r="4"/><path d="M9.2 5.4 C10.2 3.8 13.8 3.8 14.8 5.4"/><path d="M12 4.2 C12 2.8 13.4 2.4 13.8 3.4"/><circle cx="10.4" cy="8.6" r="0.8"/><circle cx="13.6" cy="8.6" r="0.8"/><path d="M10.6 10.8 C11.4 11.5 12.6 11.5 13.4 10.8"/><path d="M6.2 20 C6.2 16.4 8.8 14.2 12 14.2 C15.2 14.2 17.8 16.4 17.8 20"/><path d="M9.4 14.6 L8.6 19.6 M14.6 14.6 L15.4 19.6"/>',
    child: '<circle cx="12" cy="7.6" r="3.4"/><path d="M9.4 5.8 C10.2 4.6 13.8 4.6 14.6 5.8"/><path d="M10.6 8 C11 8.4 11.6 8.4 12 8"/><path d="M12 11.2 V16"/><path d="M8.2 13.2 C9.4 12.2 10.6 11.8 12 11.8 C13.4 11.8 14.6 12.2 15.8 13.2"/><path d="M12 16 L9.6 20 M12 16 L14.4 20"/>',
    hospital: '<path d="M4.8 20 V7.4 H19.2 V20 Z"/><path d="M4.8 7.4 L12 4.2 L19.2 7.4"/><path d="M12 9.4 V14.2 M9.6 11.8 H14.4"/><path d="M9.8 20 V16.2 H14.2 V20"/><path d="M2.8 20 H21.2"/>',
    pharmacy: '<path d="M9.2 3.8 H14.8 V6.8 H9.2 Z"/><path d="M8 6.8 H16 L17.4 19.8 H6.6 Z"/><path d="M12 10 V15 M9.5 12.5 H14.5"/><path d="M8.4 17.4 H15.6"/>',
    tree: '<path d="M12 20 V13"/><path d="M9 20 H15"/><path d="M12 13 C7.4 13 5 10.4 5 7.8 C5 5 7.6 3.2 12 3.2 C16.4 3.2 19 5 19 7.8 C19 10.4 16.6 13 12 13 Z"/><path d="M12 9.4 V13"/><path d="M9.6 7.6 C10.4 8.6 13.6 8.6 14.4 7.6"/>',
    bench: '<path d="M3.4 11.4 H20.6"/><path d="M4.6 7.6 H19.4 V11.4 H4.6 Z"/><path d="M4.6 7.6 V6.2 M19.4 7.6 V6.2"/><path d="M5.6 11.4 V17.4 M18.4 11.4 V17.4"/><path d="M5.6 14.6 H18.4"/><path d="M2.6 17.4 H21.4"/>'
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
