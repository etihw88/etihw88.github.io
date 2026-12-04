/* 인쇄 활동지 템플릿 — 함수 하나가 종이 한 장(<article class="sheet">)을 돌려줍니다. */
(function () {
  var SP = (window.SP = window.SP || {});

  var LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true">' +
    '<rect x="3.2" y="3.2" width="33.6" height="33.6" rx="8" fill="none" stroke="currentColor" stroke-width="2.2"/>' +
    '<path d="M20 4.6v30.8M4.6 20h30.8" fill="none" stroke="currentColor" stroke-width="1" opacity=".5"/>' +
    '<circle cx="20" cy="20" r="3.6" fill="currentColor"/></svg>';

  function sheet(inner, cls) {
    return '<article class="sheet ' + (cls || "") + '">' + inner + "</article>";
  }

  function head(tag) {
    var org = SP.orgName ? '<span class="sh-org">' + SP.esc(SP.orgName) + "</span>" : "";
    return '<header class="sh-head"><span class="sh-brand">' + LOGO + "슬기로운 인지공방</span>" +
      '<span class="sh-titles"><span class="sh-tag">' + SP.esc(tag || "큰 글씨 인지활동지") + "</span>" + org + "</span></header>";
  }

  function title(o) {
    return '<div class="sh-title"><p class="sh-kicker">' + SP.esc(o.kicker || "") + "</p>" +
      "<h1>" + SP.esc(o.title || "") + "</h1>" +
      (o.lede ? '<p class="sh-lede">' + o.lede + "</p>" : "") +
      (o.meta && o.meta.length ? '<p class="sh-meta">' + o.meta.map(function (m) { return "<span>" + SP.esc(m) + "</span>"; }).join("") + "</p>" : "") +
      "</div>";
  }

  function foot(o) {
    var left = o.nameLine === false
      ? '<div class="foot-pub">' + SP.esc(o.footNote || "") + "</div>"
      : '<div class="name-line"><span>이름</span><span class="line"></span><span>날짜</span><span class="line" style="width:32mm"></span></div>';
    var page = o.page ? "<span>" + SP.esc(o.page) + "</span>" : "";
    var mark = o.pro ? "" : '<span class="sh-watermark">체험판</span>';
    return '<footer class="sh-foot">' + left +
      '<div class="foot-right">' + page + '<span class="foot-pub">슬기로운 시니어 에듀라이프 · 감수 슬기로운 시니어교육협회</span>' + mark + "</div></footer>";
  }

  /* 현장 맞춤 블록 — 재가복지 1:1(30분)과 주간보호·요양원 집단 진행 */
  var HOME_FLOW = "인사 5분 · 함께 풀기 20분 · 마무리 5분";
  var GROUP_TIPS = {
    wordsearch: ["낱말을 먼저 함께 소리 내어 읽고, 격자에서는 첫 글자만 짚어 줍니다.", "다 찾은 분께는 다음 낱말의 첫 칸을 알려 주며 순서를 넘깁니다."],
    numbers: ["숫자를 함께 세어 준 뒤 손으로 짚어 가며 적게 합니다.", "한 줄을 다 못 채워도 그 자리에서 멈추고 다음 분으로 넘어갑니다."],
    cards: ["한 장씩 돌려 읽고, 이야기가 길어지면 그대로 두고 다음 장으로 갑니다.", "말이 적은 분께는 두 가지 중 고르는 질문으로 바꿔 물어봅니다."],
    coloring: ["색연필을 굵은 것으로 준비하고, 칠할 곳을 손가락으로 짚어 드립니다.", "완성보다 손 놀림을 목표로 하고, 다 못 칠해도 그대로 모아 둡니다."],
    proverb: ["뜻을 먼저 읽어 드리고, 답은 함께 맞춰도 좋다고 말해 드립니다.", "모르는 속담은 오늘의 이야깃거리로 바꿔 화제를 넓힙니다."],
    maze: ["연필을 종이에 대고 출발점에서 한 칸씩 함께 짚어 갑니다.", "막히면 되돌아오는 연습을 격려하고, 정답 길은 보여 주지 않습니다."],
    care: ["활동 뒤 3분 안에 한 줄을 적습니다. 기억이 흐려지기 전에 남기는 것이 좋습니다.", "다음 방문 때 이 한 줄을 먼저 읽고 대화를 시작합니다."]
  };

  function fieldBlock(o) {
    var mode = SP.fieldMode || "all";
    var tool = o.tool || SP.currentTool || "wordsearch";
    if (tool === "care") return "";   /* 기록지 자체에 관찰 메모 칸이 있습니다 */
    if (mode === "all") return "";
    if (mode === "home") {
      return '<div class="field-block home">' +
        '<div class="fb-head"><span class="fb-title">재가복지 1:1 · 30분 진행</span>' +
        '<span class="fb-flow">' + HOME_FLOW + '</span></div>' +
        '<div class="fb-memo"><span class="fb-lab">상태·인지활동 관찰 메모</span><span class="fb-line"></span></div>' +
        '<p class="fb-note">급여제공기록 참고용 메모입니다. 의무기록을 대신하지 않습니다. · ' + SP.esc(o.tag || "") + '</p></div>';
    }
    var tips = (GROUP_TIPS[tool] || GROUP_TIPS.wordsearch).slice(0, 2);
    return '<div class="field-block group">' +
      '<div class="fb-head"><span class="fb-title">주간보호·요양원 집단 진행</span>' +
      '<span class="fb-flow">도입 5분 · 활동 20분 · 나눔 10분 · 마무리 5분</span></div>' +
      '<ul class="fb-tips">' + tips.map(function (t) { return "<li>" + SP.esc(t) + "</li>"; }).join("") + '</ul>' +
      '<p class="fb-note">강사·사회복지사용 진행 팁입니다. 인원과 컨디션에 맞춰 시간을 줄이거나 늘리세요.</p></div>';
  }

  function shell(o, body, cls) {
    var mark = o.pro ? "" : '<div class="sheet-watermark" aria-hidden="true"><span>체험판</span></div>';
    var fb = fieldBlock(o);
    var extra = fb ? " has-field" : "";
    return sheet(mark + head(o.tag) + title(o) + '<div class="sh-body">' + body + "</div>" + fb + foot(o),
      (cls || "") + extra);
  }

  /* ------------------------------------------------------------------ */
  /* ① 낱말 찾기                                                         */
  /* ------------------------------------------------------------------ */
  function gridHtml(p, key) {
    var size = p.size, html = "";
    var pinAt = {};
    if (key) {
      p.placements.forEach(function (pl) { pinAt[pl.r0 + "|" + pl.c0] = pl.index; });
    }
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        var cls = "ws-cell" + (c === size - 1 ? " edge-r" : "") + (r === size - 1 ? " edge-b" : "");
        var pin = key && pinAt[r + "|" + c] ? '<span class="pin">' + pinAt[r + "|" + c] + "</span>" : "";
        html += '<div class="' + cls + '">' + pin + p.grid[r][c] + "</div>";
      }
    }
    if (key) html += SP.answerOverlay(p);
    return '<div class="ws-grid" style="--grid-w:' + p.gridMm + "mm;--cell-fs:" + p.cellPt + "pt;grid-template-columns:repeat(" + size + ',1fr)">' + html + "</div>";
  }

  function wordListPuzzle(p) {
    var items = p.placements.slice().sort(function (a, b) { return a.index - b.index; });
    var cols = items.length >= 9 ? 3 : 2;
    var rows = Math.ceil(items.length / cols);
    var style = ' style="grid-template-rows:repeat(' + rows + ',auto);grid-auto-flow:column"';
    return '<div class="ws-words ' + (cols === 3 ? "three" : "") + '"' + style + ">" + items.map(function (pl) {
      return '<div class="ws-word"><span class="num">' + pl.index + "</span><span class=\"box\"></span>" + SP.esc(pl.word) + "</div>";
    }).join("") + "</div>";
  }

  function wordListKey(p) {
    var items = p.placements.slice().sort(function (a, b) { return a.index - b.index; });
    var cols = items.length >= 9 ? 3 : 2;
    var rows = Math.ceil(items.length / cols);
    var style = ' style="grid-template-rows:repeat(' + rows + ',auto);grid-auto-flow:column"';
    return '<div class="ws-words ' + (cols === 3 ? "three" : "") + '"' + style + ">" + items.map(function (pl) {
      return '<div class="ws-word"><span class="num">' + pl.index + "</span>" + SP.esc(pl.word) +
        ' <span class="sh-pub" style="font-size:9pt;color:#C2410C;font-weight:700">' + dirWord(pl.dirName) + "</span></div>";
    }).join("") + "</div>";
  }

  function dirWord(d) {
    return { E: "→", S: "↓", SE: "↘", SW: "↙" }[d] || "";
  }

  SP.renderWordSearch = function (p, o) {
    o = o || {};
    var lv = SP.LEVELS[p.levelKey] || SP.LEVELS.gentle;
    var body = wordListPuzzle(p) +
      '<div class="ws-grid-wrap">' + gridHtml(p, false) +
      '<p class="ws-caption">' + SP.esc(lv.label + " · " + p.size + " × " + p.size + " · 문제 " + p.seed) + "</p>" +
      '<div class="ws-tip"><strong>찾은 낱말</strong>에는 동그라미를 그려 보세요. 다 찾지 못해도 괜찮습니다. 잠시 쉬었다가 이어서 하셔도 좋습니다.</div></div>';
    return shell({
      tag: "낱말찾기 · 큰 글씨",
      kicker: (p.kicker || "낱말찾기") + " · " + lv.label,
      title: p.title,
      lede: "아래 낱말 " + p.placements.length + "개를 격자에서 찾아 표시해 보세요. " + lv.dirNote + " 놓여 있습니다.",
      meta: [lv.label + " " + p.size + " × " + p.size, "낱말 " + p.placements.length + "개"],
      nameLine: true, page: o.page, pro: o.pro
    }, body);
  };

  SP.renderWordSearchKey = function (p, o) {
    o = o || {};
    var lv = SP.LEVELS[p.levelKey] || SP.LEVELS.gentle;
    var body = '<span class="key-banner">정답지 · 보호자·강사용</span>' + wordListKey(p) +
      '<div class="ws-grid-wrap">' + gridHtml(p, true) +
      '<p class="ws-caption">' + SP.esc(lv.label + " · " + p.size + " × " + p.size + " · 문제 " + p.seed) + "</p>" +
      '<div class="ws-tip">줄이 그어진 곳이 낱말의 자리이고, 시작 칸의 작은 숫자가 낱말 번호입니다.</div></div>';
    return shell({
      tag: "낱말찾기 정답지",
      kicker: "정답지",
      title: p.title,
      lede: "정답은 확인용입니다. 어르신께는 ‘같이 찾아보자’ 하시는 편이 좋습니다.",
      meta: [lv.label + " " + p.size + " × " + p.size, "낱말 " + p.placements.length + "개"],
      nameLine: false, footNote: "이 장은 보호자·강사가 보관하세요.",
      page: o.page, pro: o.pro
    }, body);
  };

  /* ------------------------------------------------------------------ */
  /* ② 숫자 · 두뇌 퍼즐                                                  */
  /* ------------------------------------------------------------------ */
  SP.renderSequence = function (data, o) {
    o = o || {};
    var rows = data.rows.map(function (row) {
      var cells = '<span class="op">' + row.step + "씩</span>" + row.cells.map(function (c) {
        return '<div class="num-item ' + (c.blank ? "blank" : "") + '">' + (c.blank ? "" : c.value) + "</div>";
      }).join("");
      return '<div class="num-row">' + cells + "</div>";
    }).join("");
    var own = "";
    for (var k = 0; k < 8; k++) own += '<div class="num-item blank"></div>';
    var practice = '<div class="practice"><p class="practice-label">내가 만든 줄</p>' +
      '<p class="practice-note">5씩 커지는 수를 여덟 개 적어 보세요. 첫 수는 5부터입니다.</p>' +
      '<div class="num-row"><span class="op">5씩</span>' + own + "</div></div>";
    return shell({
      tag: "숫자 퍼즐 · 큰 글씨",
      kicker: "숫자 · 두뇌 퍼즐",
      title: o.title || "건너뛰며 세어 보기",
      lede: "한 줄씩 같은 수만큼 커집니다. 빈 칸에 알맞은 수를 적어 보세요. 계산이 막히면 옆 칸 수를 소리 내어 세어 보셔도 좋습니다.",
      meta: [data.level === "gentle" ? "쉽게" : "보통", "네 줄"],
      nameLine: true, page: o.page, pro: o.pro
    }, '<div class="num-rows">' + rows + "</div>" + practice);
  };

  SP.renderSequenceKey = function (data, o) {
    o = o || {};
    var rows = data.rows.map(function (row) {
      var cells = '<span class="op">' + row.step + "씩</span>" + row.cells.map(function (c) {
        return '<div class="num-item ' + (c.blank ? "blank answer" : "") + '">' + c.value + "</div>";
      }).join("");
      return '<div class="num-row">' + cells + "</div>";
    }).join("");
    return shell({
      tag: "정답지 · 건너뛰기 세기",
      kicker: "정답지",
      title: "건너뛰며 세어 보기",
      lede: "빈 칸의 답을 채운 모습입니다.",
      meta: null, nameLine: false, footNote: "보호자·강사가 보관하세요.",
      page: o.page, pro: o.pro
    }, '<div class="num-rows">' + rows + "</div>");
  };

  SP.renderHundred = function (data, o) {
    o = o || {};
    var cells = data.cells.map(function (c, i) {
      var edge = (i % 10 === 9) ? " edge-r" : "";
      return '<div class="h-cell' + (c.blank ? " blank" : "") + edge + '">' + (c.blank ? "" : c.value) + "</div>";
    }).join("");
    return shell({
      tag: "숫자 퍼즐 · 큰 글씨",
      kicker: "숫자 · 두뇌 퍼즐",
      title: o.title || "100칸 빈칸 채우기",
      lede: "1부터 100까지 차례대로 놓인 표입니다. 빈 칸에 알맞은 수를 적어 보세요. 앞뒤 수를 보면 답을 찾기 쉬워집니다.",
      meta: ["쉽게", "1 – 100"],
      nameLine: true, page: o.page, pro: o.pro
    }, '<div style="flex:1;display:flex;flex-direction:column;justify-content:center">' +
      '<div class="hundred">' + cells + "</div>" +
      '<div class="try-this"><strong>이렇게 해 보세요:</strong> 종이를 가로로 접어 한 줄씩 가리고, 보이는 줄을 소리 내어 읽어 보세요. 그다음 64를 함께 찾아보세요.</div></div>');
  };

  SP.renderHundredKey = function (data, o) {
    o = o || {};
    var cells = data.cells.map(function (c, i) {
      return '<div class="h-cell' + (c.blank ? " answer" : "") + (i % 10 === 9 ? " edge-r" : "") + '">' + c.value + "</div>";
    }).join("");
    return shell({
      tag: "정답지 · 100칸",
      kicker: "정답지",
      title: "100칸 빈칸 채우기",
      lede: "빈 칸을 모두 채운 표입니다.",
      meta: null, nameLine: false, footNote: "보호자·강사가 보관하세요.",
      page: o.page, pro: o.pro
    }, '<div class="hundred">' + cells + "</div>");
  };

  SP.renderPattern = function (data, o) {
    o = o || {};
    var rows = data.rows.map(function (row, idx) {
      var seq = row.seq.map(function (v) { return '<div class="pat-item">' + SP.esc(v) + "</div>"; }).join("");
      seq += '<div class="pat-item blank">?</div>';
      var opts = row.options.map(function (v, i) {
        return '<div class="pat-opt"><b>' + "가나다"[i] + "</b>" + SP.esc(v) + "</div>";
      }).join("");
      return '<div class="pattern-row"><div><p class="pattern-label">' + (idx + 1) + "번</p><div class=\"pattern-seq\">" + seq + '</div></div><div class="pat-options">' + opts + "</div></div>";
    }).join("");
    return shell({
      tag: "규칙 찾기 · 큰 글씨",
      kicker: "숫자 · 두뇌 퍼즐",
      title: o.title || "다음에 올 것은 무엇일까요",
      lede: "줄마다 규칙이 있습니다. 물음표 자리에 올 것을 오른쪽에서 골라 동그라미해 보세요.",
      meta: [data.level === "gentle" ? "쉽게" : "보통", "여섯 줄"],
      nameLine: true, page: o.page, pro: o.pro
    }, '<div class="pattern-rows">' + rows + "</div>" +
      '<div class="try-this"><strong>이야기해 보세요:</strong> 왜 그 답을 골랐는지 말씀해 보시면 좋습니다. 틀려도 괜찮습니다. 규칙을 함께 찾아보는 것이 목적입니다.</div>');
  };

  SP.renderPatternKey = function (data, o) {
    o = o || {};
    var rows = data.rows.map(function (row, idx) {
      var seq = row.seq.map(function (v) { return '<div class="pat-item">' + SP.esc(v) + "</div>"; }).join("");
      seq += '<div class="pat-item blank answer">' + SP.esc(row.correct) + "</div>";
      var opts = row.options.map(function (v, i) {
        var correct = v === row.correct;
        return '<div class="pat-opt' + (correct ? " correct" : "") + '"><b>' + "가나다"[i] + "</b>" + SP.esc(v) + "</div>";
      }).join("");
      return '<div class="pattern-row"><div><p class="pattern-label">' + (idx + 1) + "번 · " + SP.esc(row.rule) + '</p><div class="pattern-seq">' + seq + '</div></div><div class="pat-options">' + opts + "</div></div>";
    }).join("");
    return shell({
      tag: "정답지 · 규칙 찾기",
      kicker: "정답지",
      title: "다음에 올 것은 무엇일까요",
      lede: "정답을 채우고 규칙도 함께 적었습니다.",
      meta: null, nameLine: false, footNote: "보호자·강사가 보관하세요.",
      page: o.page, pro: o.pro
    }, '<div class="pattern-rows">' + rows + "</div>");
  };

  SP.renderMatch = function (data, o) {
    o = o || {};
    var left = data.left.map(function (item) {
      return '<div class="match-item"><span class="tag">' + SP.esc(item.tag) + "</span>" + SP.esc(item.label) + "</div>";
    }).join("");
    var right = data.right.map(function (item) {
      return '<div class="match-item"><span class="tag">' + SP.esc(item.tag) + "</span>" + SP.esc(item.value) + "</div>";
    }).join("");
    var lede = data.mode === "minus"
      ? "왼쪽 계산의 답을 오른쪽에서 찾아 줄을 그어 보세요."
      : "왼쪽 수와 더해서 " + (data.mode === "hundred" ? 100 : 10) + "이 되는 수를 오른쪽에서 찾아 줄을 그어 보세요.";
    return shell({
      tag: "짝 맞추기 · 큰 글씨",
      kicker: "숫자 · 두뇌 퍼즐",
      title: o.title || (data.mode === "minus" ? "계산의 짝을 찾아보세요" : "짝이 되는 수를 찾아보세요"),
      lede: lede + " 동그라미 안의 숫자와 글자는 답을 확인할 때 도움이 됩니다.",
      meta: [SP.MATCH_MODES[data.mode].label, "여섯 짝"],
      nameLine: true, page: o.page, pro: o.pro
    }, '<div class="match-wrap"><div class="match-col left">' + left + '</div><div class="match-col right">' + right + "</div></div>" +
      '<div class="try-this"><strong>한 가지 더:</strong> 맞춘 짝을 소리 내어 읽어 보세요. 예를 들어 ‘3하고 7은 10’처럼 말입니다.</div>');
  };

  SP.renderMatchKey = function (data, o) {
    o = o || {};
    var body = data.answers.map(function (a) {
      return '<div class="pair"><span>' + SP.esc(a.from) + '</span><span class="arrow">→</span><span>' + SP.esc(a.to) + " (" + SP.esc(a.tag) + ")</span></div>";
    }).join("");
    return shell({
      tag: "정답지 · 짝 맞추기",
      kicker: "정답지",
      title: "짝 맞추기",
      lede: "왼쪽과 오른쪽의 짝을 적었습니다.",
      meta: null, nameLine: false, footNote: "보호자·강사가 보관하세요.",
      page: o.page, pro: o.pro
    }, '<div class="match-key">' + body + "</div>");
  };

  /* ------------------------------------------------------------------ */
  /* ③ 회상 대화 카드                                                    */
  /* ------------------------------------------------------------------ */
  SP.renderCards = function (data, o) {
    o = o || {};
    var four = data.count > 2;
    var cards = data.cards.map(function (c) {
      return '<div class="conv-card ' + (four ? "four-up" : "two-up") + '">' +
        '<div class="cc-top"><span class="cc-label">' + SP.esc(c.theme) + '</span><span class="cc-mark">❧</span></div>' +
        '<p class="cc-q">' + SP.esc(c.prompt) + "</p>" +
        '<div class="cc-foot">천천히 이야기하셔도 좋습니다</div></div>';
    }).join("");
    var cuts = four
      ? '<span class="cut-v"></span><span class="cut-h"></span><span class="scissor tl">✂</span><span class="scissor bl">✂</span><span class="scissor lt">✂</span><span class="scissor rt">✂</span>'
      : '<span class="cut-h"></span><span class="scissor lt">✂</span><span class="scissor rt">✂</span>';
    return shell({
      tag: "회상 대화 카드 · 절취선",
      kicker: "정답이 없는 대화 카드",
      title: o.title || (data.title + " 카드"),
      lede: "점선을 따라 잘라 한 장씩 나눠 주세요. 소리 내어 읽고, 이야기가 가는 대로 따라가면 됩니다. 맞고 틀림은 없습니다.",
      meta: [four ? "한 장에 4장" : "한 장에 2장", "절취선 인쇄"],
      nameLine: false, footNote: "도톰한 종이에 인쇄하면 오래 쓸 수 있습니다. 작은 상자에 모아 두세요.",
      page: o.page, pro: o.pro
    }, '<div class="card-grid ' + (four ? "four-up" : "two-up") + '">' + cards + cuts + "</div>" +
      '<p class="cc-note">정답이 없는 대화 카드입니다. 이야기가 다른 곳으로 흘러가도 그대로 두세요.</p>');
  };

  /* ------------------------------------------------------------------ */
  /* ④ 케어 기록지                                                       */
  /* ------------------------------------------------------------------ */
  function field(label, value) {
    return '<div class="care-field"><span class="lab">' + label + '</span><span class="val">' + SP.esc(value || "") + "</span></div>";
  }

  SP.renderCareDaily = function (data, o) {
    o = o || {};
    var d = data || SP.blankCare();
    var meds = (d.meds || []).slice(0, 6);
    while (meds.length < 4) meds.push({ name: "", dose: "" });

    var medRows = meds.map(function (m) {
      return "<tr><td>" + SP.esc(m.name || "") + "</td><td>" + SP.esc(m.dose || "") + "</td>" +
        '<td class="c"><span class="tick"></span></td><td class="c"><span class="tick"></span></td><td class="c"><span class="tick"></span></td><td class="c"><span class="tick"></span></td></tr>';
    }).join("");

    var meals = ["아침", "점심", "저녁", "간식"].map(function (m) {
      return '<div class="meal-box"><div class="mb-label"><span>' + m + "</span><span>" + SP.CARE_MEAL_OPTS.join(" · ") + '</span></div><div class="mb-line"></div></div>';
    }).join("");

    var cups = "";
    for (var i = 0; i < 8; i++) cups += '<span class="cup"></span>';

    var moods = SP.CARE_MOODS.map(function (m) {
      return '<span class="mood"><span class="dot"></span>' + m + "</span>";
    }).join("");

    var acts = SP.CARE_ACTIVITIES.map(function (a) {
      return '<span class="mood"><span class="dot"></span>' + a + "</span>";
    }).join("");

    var body =
      '<div class="care-headline"><div class="care-name"><span class="lab">어르신 성함</span><span class="val" style="min-width:52mm">' + SP.esc(d.name || "") + "</span></div>" +
      '<div class="care-date">' + SP.esc(SP.fmtDateKr(d.date, true)) + "</div></div>" +
      '<div class="care-grid">' + field("보호자", d.caregiver) + field("기관 · 가정", d.org) + "</div>" +
      '<div class="care-section"><h2>복약</h2><table class="med-table"><thead><tr><th style="width:42%">약 이름</th><th style="width:16%">용량</th><th class="c" style="width:10%">아침</th><th class="c" style="width:10%">점심</th><th class="c" style="width:10%">저녁</th><th class="c" style="width:10%">취침</th></tr></thead><tbody>' + medRows + "</tbody></table></div>" +
      '<div class="care-section"><h2>식사</h2><div class="meal-grid">' + meals + "</div></div>" +
      '<div class="care-duo">' +
      '<div class="care-section"><h2>수분</h2><div class="cup-row">' + cups + '</div><p class="meal-note">마신 물컵 수만큼 표시해 주세요</p></div>' +
      '<div class="care-section"><h2>기분</h2><div class="mood-row">' + moods + '</div><p class="meal-note">가까운 것에 동그라미해 주세요</p></div>' +
      "</div>" +
      '<div class="care-section"><h2>오늘 함께한 활동</h2><div class="mood-row">' + acts + "</div></div>" +
      '<div class="care-section" style="flex:1;display:flex;flex-direction:column"><h2>특이사항 · 다음 분께 전할 말</h2><div class="notes-lines"><div></div><div></div><div></div></div></div>' +
      '<p class="care-tip">의무기록이 아닙니다. 기관의 기록 규정과 케어 계획을 따르세요.</p>';

    return shell({
      tag: "하루 기록지 · 큰 글씨",
      kicker: "케어 기록지",
      title: o.title || "하루 돌봄 기록",
      lede: "복약과 식사, 기분과 특이사항을 한 장에 적습니다. 다음에 오시는 분이 이 한 장만 보면 이어서 돌볼 수 있게 적어 주세요.",
      meta: null, nameLine: false, footNote: "보호자·요양보호사가 함께 보는 기록지입니다.",
      page: o.page, pro: o.pro
    }, body, "care-sheet");
  };

  SP.renderCareWeekly = function (data, o) {
    o = o || {};
    var d = data || SP.blankCare();
    var week = SP.weekDates(d.date);

    var rows = [
      ["아침 약", ""], ["점심 약", ""], ["저녁 약", ""],
      ["아침 식사", ""], ["점심 식사", ""], ["저녁 식사", ""],
      ["수분(잔)", ""], ["기분", ""]
    ].map(function (r) {
      return '<tr><td class="rowlab">' + r[0] + "</td>" + week.map(function () { return "<td></td>"; }).join("") + "</tr>";
    }).join("");

    var head = '<tr><th class="rowlab">날짜</th>' + week.map(function (w) {
      return "<th>" + w.day + '<span class="sub">' + w.label + "</span></th>";
    }).join("") + "</tr>";

    var medList = (d.meds || []).slice(0, 6);
    while (medList.length < 4) medList.push({ name: "", dose: "" });
    var medText = medList.map(function (m, i) {
      var text = m.name ? SP.esc(m.name) + (m.dose ? " · " + SP.esc(m.dose) : "") : "";
      return '<div style="border-bottom:.5pt solid #D8D1C2;padding:.8mm 0;min-height:8mm;font-size:10.5pt;display:flex;align-items:baseline;gap:2.4mm"><span style="color:#9AA39E;font-size:8pt;flex:none">' + (i + 1) + '</span><span style="flex:1">' + text + "</span></div>";
    }).join("");

    var body =
      '<div class="care-headline"><div class="care-name"><span class="lab">어르신 성함</span><span class="val" style="min-width:52mm">' + SP.esc(d.name || "") + "</span></div>" +
      '<div class="care-date">' + SP.esc(SP.fmtDateKr(d.date)) + " 주</div></div>" +
      '<div class="care-grid">' + field("보호자", d.caregiver) + field("기관 · 가정", d.org) + "</div>" +
      '<div class="care-section"><h2>이번 주 복약</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:0 8mm">' + medText + "</div></div>" +
      '<div class="care-section" style="flex:1;display:flex;flex-direction:column"><h2>한 주 한눈에</h2><table class="week-table"><thead>' + head + "</thead><tbody>" + rows +
      '<tr><td class="rowlab">특이사항</td>' + '<td colspan="7" class="notes-cell"></td>' + "</tr>" +
      "</tbody></table></div>" +
      '<p class="care-tip">의무기록이 아닙니다. 기관의 기록 규정과 케어 계획을 따르세요. 약 이름이 바뀌면 이 표를 새로 인쇄해 주세요.</p>';

    return shell({
      tag: "주간 케어표 · 큰 글씨",
      kicker: "케어 기록지",
      title: o.title || "한 주 돌봄 기록",
      lede: "한 주를 한 장에 모아 봅니다. 아침·점심·저녁 약과 식사를 날마다 표시하고, 기분과 수분은 간단히 적어 주세요.",
      meta: null, nameLine: false, footNote: "주간 회의나 인수인계에 쓰기 좋습니다.",
      page: o.page, pro: o.pro
    }, body, "care-sheet");
  };

  /* ------------------------------------------------------------------ */
  /* ⑤ 속담 · 문해                                                       */
  /* ------------------------------------------------------------------ */
  function proBoxes(answer, filled) {
    var words = String(answer).split(/\s+/).filter(Boolean);
    var html = "";
    words.forEach(function (w, wi) {
      if (wi) html += '<span class="pro-gap"></span>';
      w.split("").forEach(function (ch) {
        html += filled
          ? '<span class="pro-box filled">' + SP.esc(ch) + "</span>"
          : '<span class="pro-box"></span>';
      });
    });
    return html;
  }

  function proItem(it, key) {
    return '<div class="pro-item">' +
      '<span class="pro-num">' + it.index + '</span>' +
      '<div><p class="pro-line"><span class="pro-front">' + SP.esc(it.front) + '</span>' + proBoxes(it.answer, key) + "</p>" +
      '<p class="pro-hint">' + (key ? "답 · " : "뜻 · ") + SP.esc(it.mean) + "</p></div></div>";
  }

  function proMatch(d, key) {
    var left = d.items.map(function (it) {
      return '<div class="pro-mitem"><span class="pro-mtag">' + SP.esc(it.leftTag) + "</span><span>" + SP.esc(it.front) + "</span></div>";
    }).join("");
    var right = d.right.map(function (r) {
      return '<div class="pro-mitem"><span class="pro-mtag">' + SP.esc(r.tag) + "</span><span>" + SP.esc(r.answer) +
        (key ? ' <em class="pro-mkey">' + SP.esc((d.items[r.index - 1] || {}).leftTag || "") + "</em>" : "") + "</span></div>";
    }).join("");
    return '<div class="pro-match"><div class="pro-col">' + left + '</div><div class="pro-col">' + right + "</div></div>";
  }

  SP.renderProverb = function (d, o) {
    o = o || {};
    var key = !!o.key;
    var dense = d.items.length > 8 ? " dense" : d.items.length > 6 ? " mid" : "";
    var body = d.mode === "match"
      ? proMatch(d, key) + '<p class="pro-note">' + (key
        ? "줄로 이은 짝을 적어 두었습니다. 어르신께는 ‘같이 찾아보자’ 하시는 편이 좋습니다."
        : "왼쪽과 오른쪽에서 이어지는 짝을 찾아 줄을 그어 보세요. 한 번에 다 못 찾아도 괜찮습니다.") + "</p>"
      : '<div class="pro-list' + dense + '">' + d.items.map(function (it) { return proItem(it, key); }).join("") + "</div>" +
        '<p class="pro-note">' + (key
          ? "상자에 들어갈 말을 적어 두었습니다. 정답은 확인용으로만 보세요."
          : "뜻을 먼저 소리 내어 읽어 드리고, 생각날 때까지 기다려 주세요. 틀려도 괜찮습니다.") + "</p>";

    return shell({
      tag: key ? "속담 · 문해 정답지" : "속담 · 문해 · 큰 글씨",
      kicker: key ? "정답지" : d.kicker,
      title: d.title,
      lede: key
        ? "정답은 확인용입니다. 어르신께는 ‘같이 맞춰 보자’ 하시는 편이 좋습니다."
        : (d.mode === "match"
          ? "앞부분과 뒷부분을 줄로 이어 보세요. 소리 내어 읽으면 답이 저절로 떠오릅니다."
          : "뒤에 올 말이 상자로 비어 있습니다. 뜻을 읽고 한 칸에 한 글자씩 적어 보세요."),
      meta: [d.themeNote, d.levelLabel, d.items.length + "문제"],
      nameLine: !key, footNote: "이 장은 보호자·강사가 보관하세요.",
      page: o.page, pro: o.pro
    }, body);
  };

  SP.renderProverbKey = function (d, o) {
    o = o || {};
    return SP.renderProverb(d, { key: true, page: o.page, pro: o.pro });
  };

  /* ------------------------------------------------------------------ */
  /* ⑥ 미로 찾기                                                         */
  /* ------------------------------------------------------------------ */
  function mazePath(m, key) {
    var n = m.size;
    var w = m.wall / m.cellMm;
    var lines = [];
    for (var r = 0; r <= n; r++) {
      for (var c = 0; c < n; c++) {
        if (r === 0 && c === 0) continue;
        if (r === n && c === n - 1) continue;
        var openH = (r > 0 && r < n) ? m.openS[r - 1][c] : false;
        if (!openH) lines.push("M " + c + " " + r + " H " + (c + 1));
      }
    }
    for (var c2 = 0; c2 <= n; c2++) {
      for (var r2 = 0; r2 < n; r2++) {
        var openV = (c2 > 0 && c2 < n) ? m.openE[r2][c2 - 1] : false;
        if (!openV) lines.push("M " + c2 + " " + r2 + " V " + (r2 + 1));
      }
    }
    var out = '<path d="' + lines.join(" ") + '" fill="none" stroke="#101C2E" stroke-width="' + w.toFixed(3) +
      '" stroke-linecap="round" stroke-linejoin="round"/>';
    if (key && m.path && m.path.length) {
      var d2 = m.path.map(function (p, i) { return (i ? "L " : "M ") + (p.c + 0.5) + " " + (p.r + 0.5); }).join(" ");
      out += '<path d="' + d2 + '" fill="none" stroke="#C2410C" stroke-width="' + (w * 0.5).toFixed(3) +
        '" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>';
      out += '<circle cx="0.5" cy="0.5" r="' + (w * 0.8).toFixed(3) + '" fill="#C2410C"/>';
      out += '<circle cx="' + (n - 0.5) + '" cy="' + (n - 0.5) + '" r="' + (w * 0.8).toFixed(3) + '" fill="#C2410C"/>';
    }
    return '<svg class="maze-svg" viewBox="0 0 ' + n + " " + n + '" role="img" aria-label="미로 활동지">' + out + "</svg>";
  }

  function mazeLegend(m) {
    var t = SP.MAZE_THEMES[m.theme] || SP.MAZE_THEMES.market;
    return '<div class="maze-legend">' +
      '<span class="mz"><span class="mz-ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + SP.MAZE_ICONS[t.from.icon] + "</svg></span>" +
      '<span class="mz-txt"><b>출발</b><em>' + SP.esc(t.from.label) + "</em></span></span>" +
      '<span class="mz-rule"></span>' +
      '<span class="mz to"><span class="mz-txt"><b>도착</b><em>' + SP.esc(t.to.label) + "</em></span>" +
      '<span class="mz-ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + SP.MAZE_ICONS[t.to.icon] + "</svg></span></span></div>";
  }

  SP.renderMaze = function (m, o) {
    o = o || {};
    var key = !!o.key;
    var body = '<div class="maze-wrap" style="--maze-w:' + (m.cellMm * m.size) + 'mm">' +
      mazeLegend(m) + mazePath(m, key) +
      '<p class="ws-caption">' + SP.esc(m.levelLabel + " · " + m.size + " × " + m.size + " · 문제 " + m.seed) + "</p>" +
      '</div>' +
      '<div class="ws-tip"><strong>' + (key ? "정답 길" : "이렇게 해 보세요") + ':</strong> ' +
      (key
        ? "굵은 갈색 선이 지나갈 길입니다. 길이 여러 갈래로 트여 있어도 이 길로 이어집니다."
        : "연필을 종이에 가볍게 대고, 막히면 한 걸음 돌아 나오세요. 한 번에 다 가지 못해도 괜찮습니다.") +
      "</div>";

    return shell({
      tag: key ? "미로 정답지" : "미로 찾기 · 큰 칸",
      kicker: key ? "정답지 · " + m.levelLabel : "길 찾기 · 시지각",
      title: m.title,
      lede: key
        ? "출발에서 도착까지 이어지는 길을 그어 두었습니다."
        : "굵은 선 사이로 길을 따라 걸어 보세요. 가지가 많아도 도착까지 이어지는 길은 한 곳입니다.",
      meta: [m.levelNote, (SP.MAZE_THEMES[m.theme] || {}).from ? (SP.MAZE_THEMES[m.theme].from.label + " → " + SP.MAZE_THEMES[m.theme].to.label) : ""],
      nameLine: !key, footNote: "이 장은 보호자·강사가 보관하세요.",
      page: o.page, pro: o.pro
    }, body);
  };

  SP.renderMazeKey = function (m, o) {
    o = o || {};
    return SP.renderMaze(m, { key: true, page: o.page, pro: o.pro });
  };

  /* ------------------------------------------------------------------ */
  /* ⑤ 색칠 도안                                                         */
  /* ------------------------------------------------------------------ */
  SP.renderColoring = function (c, o) {
    o = o || {};
    var mark = o.pro ? "" : '<div class="sheet-watermark" aria-hidden="true"><span>체험판</span></div>';
    var fields =
      '<div class="color-foot">' +
      '<span class="cf"><span class="lab">이름</span><span class="line"></span></span>' +
      '<span class="cf narrow"><span class="lab">날짜</span><span class="line"></span></span>' +
      '</div>' +
      '<div class="color-foot moodline">' +
      '<span class="cf"><span class="lab">오늘의 기분 한 줄</span><span class="line"></span></span>' +
      '</div>';
    var body = '<div class="color-art">' +
      (c.img
        ? '<img class="color-img" src="' + SP.esc(c.img) + '" alt="' + SP.esc(c.alt || (c.label + " 색칠 도안")) + '">'
        : c.svg) + '</div>' +
      (c.phrase ? '<p class="color-phrase">' + SP.esc(c.phrase) + "</p>" : "") +
      '<p class="color-tip">' + SP.esc(c.tip || "선 밖으로 조금 나가도 괜찮습니다. 좋아하는 색으로 천천히 채워 보세요.") + '</p>';
    var fb = fieldBlock({ tag: "색칠 도안 · 굵은 선", tool: "coloring" });
    return sheet(
      mark +
      head("색칠 도안 · 굵은 선") +
      title({
        kicker: "색칠 도안 · " + c.note,
        title: c.label,
        lede: c.group === "health"
          ? "오늘도 챙길 건강 습관을 그림으로 만나 봅니다. 좋아하는 색으로 천천히 채우시면 됩니다."
          : "굵은 선 안을 좋아하는 색으로 채워 보세요. 손이 가는 대로, 마음이 가는 대로 칠하시면 됩니다.",
        meta: [(c.group === "health" ? "건강 관리 도안" : "풍경과 꽃 도안"), "A4 한 장"]
      }) +
      '<div class="sh-body color-body' + (c.phrase ? " has-phrase" : "") + '">' + body + '</div>' +
      fields + fb +
      '<footer class="sh-foot color-sheet-foot">' +
      '<span class="foot-pub">슬기로운 시니어 에듀라이프 · 감수 슬기로운 시니어교육협회</span>' +
      '<div class="foot-right">' + (o.page ? "<span>" + SP.esc(o.page) + "</span>" : "") + '</div>' +
      '</footer>',
      "color-sheet" + (fb ? " has-field" : ""));
  };
})();
