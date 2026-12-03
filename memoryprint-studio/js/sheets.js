/* Printable page templates. Every function returns one <article class="sheet">. */
(function () {
  var MPS = (window.MPS = window.MPS || {});

  var LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="3" width="34" height="34" rx="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M20 27.5c-4.6-2.6-7.2-5.5-7.2-9 0-2.1 1.6-3.6 3.6-3.6 1.5 0 2.8.8 3.6 2.1.8-1.3 2.1-2.1 3.6-2.1 2 0 3.6 1.5 3.6 3.6 0 3.5-2.6 6.4-7.2 9z" fill="currentColor"/></svg>';

  function sheet(inner, cls) { return '<article class="sheet ' + (cls || "") + '">' + inner + "</article>"; }

  function head(tag) {
    return '<header class="sh-head"><span class="sh-brand">' + LOGO + "MemoryPrint Studio</span>" +
      '<span class="sh-tag">' + MPS.esc(tag || "Large print · 18 pt and up") + "</span></header>";
  }

  function title(o) {
    return '<div class="sh-title"><p class="sh-kicker">' + MPS.esc(o.kicker || "") + "</p>" +
      "<h1>" + MPS.esc(o.title || "") + "</h1>" +
      (o.lede ? '<p class="sh-lede ' + (o.ledeClass || "") + '">' + o.lede + "</p>" : "") +
      (o.meta && o.meta.length ? '<p class="sh-meta">' + o.meta.map(function (m) { return "<span>" + MPS.esc(m) + "</span>"; }).join("") + "</p>" : "") +
      "</div>";
  }

  function foot(o) {
    var left = o.nameLine === false
      ? '<div class="foot-note">' + MPS.esc(o.footNote || "") + "</div>"
      : '<div class="name-line"><span>Name</span><span class="line"></span><span>Date</span><span class="line" style="width:1.05in"></span></div>';
    var page = o.page ? "<span>" + MPS.esc(o.page) + "</span>" : "";
    var mark = o.pro ? "" : '<span class="sh-watermark">Free sample</span>';
    return '<footer class="sh-foot">' + left + '<div class="foot-right">' + page + "<span>etihw88.github.io/memoryprint-studio</span>" + mark + "</div></footer>";
  }

  function shell(o, body, cls) {
    return sheet(head(o.tag) + title(o) + '<div class="sh-body">' + body + "</div>" + foot(o), cls);
  }

  /* ------------------------------------------------------------------ */
  /* Word search                                                         */
  /* ------------------------------------------------------------------ */
  function gridHtml(p, key, shrink) {
    var size = p.size, html = "";
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        var cls = "ws-cell" + (c === size - 1 ? " edge-r" : "") + (r === size - 1 ? " edge-b" : "");
        html += '<div class="' + cls + '">' + p.grid[r][c] + "</div>";
      }
    }
    if (key) html += MPS.answerOverlay(p.placements, size);
    var w = Math.max(4.4, p.gridIn - (shrink || 0));
    return '<div class="ws-grid" style="--grid-w:' + w.toFixed(2) + "in;--cell-fs:" + p.cellPt + "pt;grid-template-columns:repeat(" + size + ',1fr)">' + html + "</div>";
  }

  function wordList(words, solved) {
    var cols = words.length > 12 ? 3 : 2;
    var rows = Math.ceil(words.length / cols);
    var style = ' style="grid-template-rows:repeat(' + rows + ',auto);grid-auto-flow:column"';
    return '<div class="ws-words ' + (cols === 3 ? "three" : "") + '"' + style + '>' + words.map(function (w) {
      return '<div class="ws-word' + (solved ? " solved" : "") + '"><span class="box"></span>' + w + "</div>";
    }).join("") + "</div>";
  }

  MPS.renderWordSearch = function (p, o) {
    o = o || {};
    var words = p.words.slice().sort(function (a, b) { return a.localeCompare(b); });
    var list = wordList(words, false);
    var body = list + '<div class="ws-grid-wrap">' + gridHtml(p, false) +
      '<p class="ws-caption">' + MPS.esc(p.levelLabel + " · " + p.size + " × " + p.size + " · Puzzle " + p.code) + "</p></div>";
    return shell({
      tag: o.tag || "Word search · Large print",
      kicker: o.kicker || p.levelLabel + " word search",
      title: o.title || p.title,
      lede: o.lede || ("Find these " + words.length + " words. " + p.hint + " Tick each word as you find it."),
      meta: o.meta === false ? null : (o.meta || [p.levelLabel, p.size + " × " + p.size + " grid"]),
      nameLine: true, page: o.page, pro: o.pro
    }, body);
  };

  MPS.renderWordSearchKey = function (p, o) {
    o = o || {};
    var words = p.words.slice().sort(function (a, b) { return a.localeCompare(b); });
    var list = wordList(words, true);
    var body = list +
      '<div class="ws-grid-wrap">' + gridHtml(p, true, 0.35) +
      '<p class="ws-caption">' + MPS.esc(p.levelLabel + " · " + p.size + " × " + p.size + " · Puzzle " + p.code) + "</p></div>";
    return shell({
      tag: "Answer key · Word search",
      kicker: "Answer key",
      title: o.title || p.title,
      lede: "Every word is highlighted. Use the key to help, never to correct.",
      meta: [p.levelLabel + " · " + p.size + " × " + p.size],
      nameLine: false, footNote: "Answer key for the puzzle in this pack.",
      page: o.page, pro: o.pro
    }, body);
  };

  /* ------------------------------------------------------------------ */
  /* Numbers                                                             */
  /* ------------------------------------------------------------------ */
  MPS.renderSequence = function (data, o) {
    o = o || {};
    var rows = data.rows.map(function (row, idx) {
      var cells = '<span class="op">+' + row.step + "</span>";
      cells += row.cells.map(function (c) {
        return '<div class="num-item ' + (c.blank ? "blank" : "") + '">' + (c.blank ? "" : c.value) + "</div>";
      }).join("");
      return '<div class="num-row">' + cells + "</div>";
    }).join("");
    var own = "";
    for (var k = 0; k < 8; k++) own += '<div class="num-item blank"></div>';
    var practice = '<div class="practice"><p class="practice-label">Your own line</p><p class="practice-note">Start at 5 and count by 5. Write the next eight numbers.</p>' +
      '<div class="num-row"><span class="op">+5</span>' + own + "</div></div>";
    return shell({
      tag: "Number sequence · Large print",
      kicker: "Numbers & logic",
      title: o.title || "Finish the Number Lines",
      lede: "Each line counts forward in the same step. Write the missing numbers in the empty boxes.",
      meta: [data.level === "gentle" ? "Gentle" : "Standard", data.rows.length + " lines"],
      nameLine: true, page: o.page, pro: o.pro
    }, '<div class="num-rows">' + rows + "</div>" + practice, clsOf(o));
  };

  MPS.renderSequenceKey = function (data, o) {
    o = o || {};
    var rows = data.rows.map(function (row) {
      var cells = '<span class="op">+' + row.step + "</span>" + row.cells.map(function (c) {
        return '<div class="num-item ' + (c.blank ? "blank answer" : "") + '">' + c.value + "</div>";
      }).join("");
      return '<div class="num-row">' + cells + "</div>";
    }).join("");
    return shell({
      tag: "Answer key · Number sequence", kicker: "Answer key", title: "Number Lines",
      lede: "Answers are shown in the boxes.", meta: null,
      nameLine: false, footNote: "Answer key", page: o.page, pro: o.pro
    }, '<div class="num-rows">' + rows + "</div>", clsOf(o));
  };

  MPS.renderHundred = function (data, o) {
    o = o || {};
    var cells = data.cells.map(function (c, i) {
      var edge = (i % 10 === 9) ? " edge-r" : "";
      return '<div class="h-cell' + (c.blank ? " blank" : "") + edge + '">' + (c.blank ? "" : c.value) + "</div>";
    }).join("");
    return shell({
      tag: "Number chart · Large print", kicker: "Numbers & logic",
      title: o.title || "Fill In the Hundred Chart",
      lede: "Say each number as you find it. Fill in the empty squares, using the numbers around them for help.",
      meta: ["Gentle", "1 – 100"], nameLine: true, page: o.page, pro: o.pro
    }, '<div class="hundred">' + cells + '</div><div class="try-this"><strong>Try this:</strong> cover the chart with a sheet of paper and slide it down. Say each row aloud as it appears. Then find 64 together.</div>', clsOf(o));
  };

  MPS.renderHundredKey = function (data, o) {
    o = o || {};
    var cells = data.cells.map(function (c, i) {
      return '<div class="h-cell' + (c.blank ? " answer" : "") + (i % 10 === 9 ? " edge-r" : "") + '">' + c.value + "</div>";
    }).join("");
    return shell({
      tag: "Answer key · Number chart", kicker: "Answer key", title: "Hundred Chart",
      lede: "Completed chart with the missing numbers filled in.", meta: null,
      nameLine: false, footNote: "Answer key", page: o.page, pro: o.pro
    }, '<div class="hundred">' + cells + "</div>", clsOf(o));
  };

  MPS.renderPattern = function (data, o) {
    o = o || {};
    var rows = data.rows.map(function (row, idx) {
      var seq = row.seq.map(function (v) { return '<div class="pat-item">' + v + "</div>"; }).join("");
      seq += '<div class="pat-item blank">?</div>';
      var opts = row.options.map(function (v, i) {
        return '<div class="pat-opt"><b>' + "ABC"[i] + "</b>" + v + "</div>";
      }).join("");
      return '<div class="pattern-row"><div><div class="pattern-seq">' + seq + '</div></div><div class="pat-options">' + opts + "</div></div>";
    }).join("");
    return shell({
      tag: "Pattern logic · Large print", kicker: "Numbers & logic",
      title: o.title || "What Comes Next?",
      lede: "Look at each row. Circle the letter of the answer that continues the pattern.",
      meta: [data.level === "gentle" ? "Gentle" : "Standard", "6 rows"], nameLine: true, page: o.page, pro: o.pro
    }, '<div class="pattern-rows">' + rows + '</div><div class="try-this"><strong>Make your own:</strong> write a row of numbers that grows by 2 each time. Ask your caregiver to guess the next one.</div>', clsOf(o));
  };

  MPS.renderPatternKey = function (data, o) {
    o = o || {};
    var rows = data.rows.map(function (row) {
      var seq = row.seq.map(function (v) { return '<div class="pat-item">' + v + "</div>"; }).join("");
      seq += '<div class="pat-item blank answer">' + row.correct + "</div>";
      var opts = row.options.map(function (v, i) {
        var correct = v === row.correct;
        return '<div class="pat-opt' + (correct ? " correct" : "") + '"><b>' + "ABC"[i] + "</b>" + v + "</div>";
      }).join("");
      return '<div class="pattern-row"><div><div class="pattern-seq">' + seq + '</div></div><div class="pat-options">' + opts + "</div></div>";
    }).join("");
    return shell({
      tag: "Answer key · Pattern logic", kicker: "Answer key", title: "What Comes Next?",
      lede: "The correct option is highlighted, with the next item filled in.", meta: null,
      nameLine: false, footNote: "Answer key", page: o.page, pro: o.pro
    }, '<div class="pattern-rows">' + rows + "</div>", clsOf(o));
  };

  MPS.renderMatch = function (data, o) {
    o = o || {};
    var left = data.left.map(function (item) {
      return '<div class="match-item"><span class="tag">' + item.tag + "</span>" + item.label + "</div>";
    }).join("");
    var right = data.right.map(function (item) {
      return '<div class="match-item"><span class="tag">' + item.tag + "</span>" + item.value + "</div>";
    }).join("");
    return shell({
      tag: "Pair matching · Large print", kicker: "Numbers & logic",
      title: o.title || "Match the Pairs",
      lede: "Work out each sum on the left, then draw a line to its answer on the right. Letters help you check your work.",
      meta: [data.level === "gentle" ? "Gentle" : "Standard", data.left.length + " pairs"], nameLine: true, page: o.page, pro: o.pro
    }, '<div class="match-wrap"><div class="match-col left">' + left + '</div><div class="match-col right">' + right + '</div></div><div class="try-this"><strong>One more:</strong> write your own sum here and ask someone to match it.<div style="display:flex;gap:12pt;margin-top:6pt"><span style="flex:1;border-bottom:.6pt solid #CFC7B6;height:16pt"></span><span style="width:1.2in;border-bottom:.6pt solid #CFC7B6;height:16pt"></span></div></div>', clsOf(o));
  };

  MPS.renderMatchKey = function (data, o) {
    o = o || {};
    var rows = data.answers.map(function (a) {
      return '<div class="toc-row"><span class="t" style="min-width:1.5in">' + MPS.esc(a.from) + '</span><span class="d"></span><span class="p">' + MPS.esc(a.to) + " &nbsp;(" + a.tag + ")</span></div>";
    }).join("");
    return shell({
      tag: "Answer key · Pair matching", kicker: "Answer key", title: "Match the Pairs",
      lede: "Each sum with its answer and matching letter.", meta: null,
      nameLine: false, footNote: "Answer key", page: o.page, pro: o.pro
    }, '<div class="toc-list" style="margin-top:4pt">' + rows + "</div>", clsOf(o));
  };

  /* Combined key page for the pack */
  MPS.renderNumberKeyPage = function (blocks, o) {
    o = o || {};
    var html = blocks.map(function (b) {
      return '<div style="margin-bottom:12pt">' +
        '<p class="sh-kicker" style="margin-bottom:3pt">' + MPS.esc(b.label) + "</p>" +
        '<div class="toc-list">' + b.items.map(function (it) {
          return '<div class="toc-row"><span class="t">' + MPS.esc(it[0]) + '</span><span class="d"></span><span class="p">' + MPS.esc(it[1]) + "</span></div>";
        }).join("") + "</div></div>";
    }).join("");
    return shell({
      tag: "Answer key · Numbers & logic", kicker: "Answer key",
      title: o.title || "Number Pages", lede: "Answers for the number and logic pages in this pack.",
      meta: null, nameLine: false, footNote: "Keep this page for the caregiver.", page: o.page, pro: o.pro
    }, html);
  };

  /* ------------------------------------------------------------------ */
  /* Conversation cards                                                  */
  /* ------------------------------------------------------------------ */
  MPS.renderCards = function (data, o) {
    o = o || {};
    var four = data.count > 2;
    var cards = data.cards.map(function (c) {
      return '<div class="conv-card ' + (four ? "four-up" : "") + '">' +
        '<div class="cc-top"><span class="cc-label">' + MPS.esc(c.theme) + '</span><span class="cc-mark">❦</span></div>' +
        '<p class="cc-q">' + MPS.esc(c.prompt) + "</p>" +
        '<div class="cc-foot">Take your time. No wrong answers.</div></div>';
    }).join("");
    var cuts = four ? '<span class="cut-v"></span><span class="cut-h"></span>' : '<span class="cut-h"></span>';
    return shell({
      tag: "Conversation cards · Cut and keep",
      kicker: o.kicker || "Reminiscence & conversation",
      title: o.title || (data.title + " Cards"),
      lede: o.lede || "Cut along the dotted lines. Read a prompt aloud and let the conversation go where it likes — there is nothing to get right.",
      meta: o.meta === false ? null : [four ? "4 cards" : "2 cards", "Cut & keep"],
      nameLine: false, footNote: "Print on card stock if you can, and keep the cards in a small box.",
      page: o.page, pro: o.pro
    }, '<div class="card-grid ' + (four ? "four-up" : "two-up") + '">' + cards + cuts + "</div>", clsOf(o));
  };

  /* ------------------------------------------------------------------ */
  /* Caregiver pages                                                     */
  /* ------------------------------------------------------------------ */
  function field(label, value) {
    return '<div class="care-field"><span class="lab" style="font-size:7.6pt;letter-spacing:.12em;text-transform:uppercase;color:#7A8581">' + label + '</span><span class="val">' + MPS.esc(value || "") + "</span></div>";
  }

  MPS.renderCareDaily = function (data, o) {
    o = o || {};
    var d = data || MPS.blankCare();
    var medRows = (d.meds || []).slice(0, 7).map(function (m) {
      return "<tr><td>" + MPS.esc(m.name || "") + "</td><td>" + MPS.esc(m.dose || "") + '</td><td class="c">' + MPS.esc(m.time || "") + '</td><td class="c"><span class="tick"></span></td><td class="c"><span class="tick"></span></td></tr>';
    }).join("");
    var meals = ["Breakfast", "Lunch", "Dinner", "Snacks"].map(function (m) {
      return '<div class="meal-box"><div class="mb-label">' + m + '</div><div class="mb-line"></div><div class="mb-line"></div></div>';
    }).join("");
    var cups = "";
    for (var i = 0; i < 8; i++) cups += '<span class="cup"></span>';
    var moods = ["Calm", "Content", "Restless", "Tired", "Low"].map(function (m) {
      return '<span class="mood"><span class="dot"></span>' + m + "</span>";
    }).join("");
    var acts = MPS.ACTIVITY_IDEAS.map(function (a) {
      return '<span class="mood"><span class="dot"></span>' + a + "</span>";
    }).join("");
    var body =
      '<div class="care-headline"><div class="care-name"><span class="lab">Name</span><span class="val" style="min-width:2.4in">' + MPS.esc(d.name || "") + '</span></div>' +
      '<div style="font-size:9pt;color:#55625E">' + MPS.esc(MPS.fmtDate(d.date, true)) + "</div></div>" +
      '<div class="care-grid">' + field("Caregiver", d.caregiver) + field("Community / home", d.community) + "</div>" +
      '<div class="care-section"><h2>Medications</h2><table class="med-table"><thead><tr><th style="width:40%">Medicine</th><th style="width:16%">Dose</th><th style="width:16%">Time</th><th style="width:14%">Given</th><th style="width:14%">Refused</th></tr></thead><tbody>' + medRows + "</tbody></table></div>" +
      '<div class="care-section"><h2>Meals &amp; fluids</h2><div class="meal-grid">' + meals + "</div>" +
      '<div style="display:flex;align-items:center;gap:10pt;margin-top:9pt"><span style="font-size:8pt;letter-spacing:.1em;text-transform:uppercase;color:#7A8581">Water</span><div class="cup-row">' + cups + "</div></div></div>" +
      '<div class="care-section"><h2>Mood &amp; wellbeing</h2><div class="mood-row">' + moods + "</div></div>" +
      '<div class="care-section"><h2>Activities today</h2><div class="mood-row">' + acts + '</div><div class="notes-lines" style="margin-top:8pt"><div></div></div></div>' +
      '<div class="care-section"><h2>Notes for the next caregiver</h2><div class="notes-lines"><div></div><div></div><div></div><div></div></div></div>';
    return shell({
      tag: "Daily care sheet · Large print", kicker: "Caregiver sheet",
      title: o.title || "Daily Care Sheet",
      lede: o.lede || "One page for the day: medicines, meals, mood, and anything the next person should know.",
      meta: null, nameLine: false, footNote: "Keep with the care plan. Not a medical record — follow your community's own charting policy.",
      page: o.page, pro: o.pro
    }, body, "care-sheet");
  };

  MPS.renderCareWeekly = function (data, o) {
    o = o || {};
    var d = data || MPS.blankCare();
    var days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    var rows = [
      ["Morning meds", "slot"], ["Noon meds", "slot"], ["Evening meds", "slot"], ["Night meds", "slot"],
      ["Breakfast", "slot"], ["Lunch", "slot"], ["Dinner", "slot"], ["Mood", "slot"], ["Sleep", "slot"], ["Notes", ""]
    ].map(function (r) {
      return '<tr><td class="rowlab">' + r[0] + "</td>" + days.map(function () { return '<td class="' + r[1] + '"></td>'; }).join("") + "</tr>";
    }).join("");
    var base = new Date((d.date || MPS.todayISO()) + "T12:00:00");
    if (isNaN(base.getTime())) base = new Date();
    var monday = new Date(base);
    monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
    var head = '<tr><th class="rowlab" style="background:#F7F3EA">Week of</th>' + days.map(function (day, i) {
      var dt = new Date(monday);
      dt.setDate(monday.getDate() + i);
      return "<th>" + day + "<br><span style=\"font-weight:400;font-size:6.6pt;letter-spacing:0\">" + (dt.getMonth() + 1) + "/" + dt.getDate() + "</span></th>";
    }).join("") + "</tr>";
    var body =
      '<div class="care-headline"><div class="care-name"><span class="lab">Name</span><span class="val" style="min-width:2.4in">' + MPS.esc(d.name || "") + '</span></div>' +
      '<div style="font-size:9pt;color:#55625E">Week of ' + MPS.esc(MPS.fmtDate(d.date)) + "</div></div>" +
      '<div class="care-grid">' + field("Caregiver", d.caregiver) + field("Community / home", d.community) + "</div>" +
      '<div class="care-section"><h2>Medicines this week</h2>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 18pt;font-size:9.6pt;color:#2E3E3B">' +
      (function () {
        var list = (d.meds || []).slice(0, 6);
        while (list.length < 6) list.push({ name: "", dose: "", time: "" });
        return list.map(function (m, i) {
          var text = m.name ? MPS.esc(m.name) + (m.dose ? " · " + MPS.esc(m.dose) : "") + (m.time ? " · " + MPS.esc(m.time) : "") : "";
          return '<div style="border-bottom:.5pt solid #D8D1C2;padding:5pt 0;min-height:20pt"><span style="color:#9AA39E;font-size:8pt;margin-right:6pt">' + (i + 1) + '</span>' + text + "</div>";
        }).join("");
      })() + "</div></div>" +
      '<div class="care-section"><h2>Week at a glance</h2><table class="week-table"><thead>' + head + "</thead><tbody>" + rows + "</tbody></table></div>" +
      '<div class="care-section"><h2>What helped this week</h2><div class="notes-lines"><div></div><div></div></div></div>';
    return shell({
      tag: "Weekly tracker · Large print", kicker: "Caregiver sheet",
      title: o.title || "Weekly Care Tracker",
      lede: o.lede || "A week on one page. Tick each medicine as it is given, and note how the days went.",
      meta: null, nameLine: false, footNote: "For family and caregiver communication. Follow your community's own charting policy.",
      page: o.page, pro: o.pro
    }, body, "care-sheet");
  };

  /* ------------------------------------------------------------------ */
  /* Editorial pages                                                     */
  /* ------------------------------------------------------------------ */
  var ART = '<svg viewBox="0 0 560 210" fill="none" aria-hidden="true">' +
    '<g transform="translate(6,14) rotate(-7 90 90)"><rect x="0" y="0" width="128" height="168" rx="5" fill="#FFFDF8" stroke="#C9BFA9" stroke-width="1.2"/>' +
    '<g stroke="#DED6C5" stroke-width="1.1"><path d="M18 26h92"/><path d="M18 40h72"/></g>' +
    '<g fill="#F1EBDE"><rect x="18" y="58" width="16" height="16" rx="2"/><rect x="40" y="58" width="16" height="16" rx="2"/><rect x="62" y="58" width="16" height="16" rx="2"/><rect x="84" y="58" width="16" height="16" rx="2"/>' +
    '<rect x="18" y="80" width="16" height="16" rx="2"/><rect x="40" y="80" width="16" height="16" rx="2"/><rect x="62" y="80" width="16" height="16" rx="2"/><rect x="84" y="80" width="16" height="16" rx="2"/>' +
    '<rect x="18" y="102" width="16" height="16" rx="2"/><rect x="40" y="102" width="16" height="16" rx="2"/><rect x="62" y="102" width="16" height="16" rx="2"/><rect x="84" y="102" width="16" height="16" rx="2"/></g>' +
    '<g fill="#2C6A61" font-family="Atkinson" font-size="11" font-weight="700"><text x="21" y="70">G</text><text x="43" y="70">R</text><text x="65" y="70">O</text><text x="87" y="70">W</text>' +
    '<text x="21" y="92">S</text><text x="43" y="92">E</text><text x="65" y="92">E</text><text x="87" y="92">D</text>' +
    '<text x="21" y="114">S</text><text x="43" y="114">O</text><text x="65" y="114">I</text><text x="87" y="114">L</text></g></g>' +
    '<g transform="translate(120,4)"><rect x="0" y="0" width="128" height="168" rx="5" fill="#FFFFFF" stroke="#C9BFA9" stroke-width="1.2"/>' +
    '<g stroke="#DED6C5" stroke-width="1.1"><path d="M18 24h92"/><path d="M18 38h64"/></g>' +
    '<g stroke="#DCD3C2" stroke-width="1"><path d="M18 56h92M18 72h92M18 88h92M18 104h92M18 120h92M18 136h92"/></g>' +
    '<g fill="#2C6A61" font-family="Atkinson" font-size="10" font-weight="700"><text x="18" y="150">M</text><text x="30" y="150">E</text><text x="42" y="150">M</text><text x="54" y="150">O</text><text x="66" y="150">R</text><text x="78" y="150">Y</text></g></g>' +
    '<g transform="translate(234,14) rotate(6 90 90)"><rect x="0" y="0" width="128" height="168" rx="5" fill="#FFFDF8" stroke="#C9BFA9" stroke-width="1.2"/>' +
    '<circle cx="64" cy="56" r="20" stroke="#AE6647" stroke-width="1.2"/><path d="M64 68c-6-3.5-9.5-7-9.5-11.5 0-2.6 2-4.6 4.6-4.6 1.8 0 3.5 1 4.9 2.7 1.4-1.7 3.1-2.7 4.9-2.7 2.6 0 4.6 2 4.6 4.6C73.5 61 70 64.5 64 68z" stroke="#AE6647" stroke-width="1.2"/>' +
    '<g stroke="#DED6C5" stroke-width="1.1"><path d="M24 96h80"/><path d="M24 110h64"/><path d="M24 124h74"/><path d="M24 138h52"/></g></g>' +
    '<g transform="translate(386,54)"><path d="M60 150C60 90 78 52 118 22" stroke="#2C6A61" stroke-width="1.4" stroke-linecap="round"/>' +
    '<g fill="none" stroke="#2C6A61" stroke-width="1.3" stroke-linecap="round"><path d="M74 112c-16 2-26-4-30-16 14-4 26 2 30 16z"/><path d="M90 84c-2-16 5-26 17-29 3 14-4 25-17 29z"/><path d="M86 118c14-8 26-6 34 3-10 10-24 9-34-3z"/><path d="M106 66c-4-13 1-22 11-26 4 12-1 21-11 26z"/><path d="M100 96c15-3 25 3 28 14-13 5-24-1-28-14z"/></g></g></svg>';

  MPS.renderCover = function (o) {
    o = o || {};
    var inner =
      '<div class="cv-top">' + LOGO + "MemoryPrint Studio · Large print activity collection</div>" +
      '<div><h1>Quiet Hours,<br>Good Company</h1>' +
      '<p class="cv-sub">A 30-page starter pack of large-print word searches, gentle number puzzles, conversation cards, and caregiver sheets — made for memory care, assisted living, and families at home.</p>' +
      '<div class="cv-badges"><span class="cv-badge">30 pages</span><span class="cv-badge">US Letter &amp; A4</span><span class="cv-badge">18–27 pt letters</span><span class="cv-badge">Answer keys</span></div></div>' +
      '<div class="cv-art">' + ART + "</div>" +
      '<div class="cv-foot"><div><strong>MemoryPrint Studio</strong>etihw88.github.io/memoryprint-studio</div><div style="text-align:right">Starter Pack · Edition 1<br>' + MPS.esc(o.date || "") + "</div></div>";
    return sheet(inner, "cover");
  };

  MPS.renderHowTo = function (o) {
    o = o || {};
    var body =
      '<div class="editorial">' +
      "<p>This pack is made to be printed and used, not saved for later. Each page stands alone, so you can print the one that fits the day.</p>" +
      '<div class="split"><div>' +
      "<h2>Before you print</h2><ul>" +
      "<li>Print at <strong>100%</strong> (Actual size), not “Fit to page”, so letters stay large.</li>" +
      "<li>US Letter and A4 both work; the pages are built to print on either.</li>" +
      "<li>Black and white is fine. Color only adds a little warmth to the headings.</li>" +
      "<li>One activity per sitting is plenty — 10 to 15 minutes is a good visit.</li></ul>" +
      "<h2>With one person</h2><ul>" +
      "<li>Invite, don’t test: “Will you help me with this page?” works better than “Let’s see if you can…”</li>" +
      "<li>Read the first word or question aloud and do the first one together.</li>" +
      "<li>Let silence be fine. Stop while it is still pleasant.</li>" +
      "<li>Never score or correct. The answer key is for the caregiver, to help — not to check.</li></ul>" +
      "</div><div>" +
      "<h2>With a small group</h2><ul>" +
      "<li>Hand out one page each and read the word list aloud together.</li>" +
      "<li>People can work in pairs; conversation matters more than finishing.</li>" +
      "<li>Use the conversation cards at the end for a calm finish.</li>" +
      "<li>Keep a pencil and a clipboard on hand for anyone who prefers to stand.</li></ul>" +
      '<div class="tip"><strong>If a page causes frustration,</strong> put it away without comment and move to the cards or a photo. The point is company, not completion.</div>' +
      "<h2>Why it looks like this</h2><p>Every puzzle letter is at least 18 point, with short lines, high contrast, and generous space. Word-search answers never run backwards, and every word search is checked by computer before it is printed.</p>" +
      "<p style=\"font-size:9pt;color:#7A8581;margin-top:12pt\">These activities are for enjoyment and conversation. They are not medical advice, diagnosis, or therapy.</p>" +
      "</div></div>" +
      '<div class="statband"><div><b>30</b><span>pages in this pack</span></div><div><b>5</b><span>word searches + keys</span></div>' +
      '<div><b>24</b><span>conversation cards</span></div><div><b>4</b><span>caregiver pages</span></div></div>' +
      "</div>";
    return shell({
      tag: "How to use this pack", kicker: "Start here",
      title: o.title || "A Calm Ten Minutes",
      lede: "A short guide for caregivers, activity directors, and family members — how to print it, how to share it, and how to keep it kind.",
      meta: null, nameLine: false, footNote: "Keep this page with the pack.", page: o.page, pro: o.pro
    }, body);
  };

  MPS.renderContents = function (o) {
    o = o || {};
    var groups = o.groups || [];
    var half = Math.ceil(groups.length / 2);
    function col(list) {
      return list.map(function (g) {
        return '<h2>' + MPS.esc(g.group) + '</h2><div class="toc-list">' + g.rows.map(function (r) {
          return '<div class="toc-row"><span class="t">' + MPS.esc(r[0]) + '</span><span class="d"></span><span class="p">' + r[1] + "</span></div>";
        }).join("") + "</div>";
      }).join("");
    }
    var plan = o.plan || [];
    var planRows = plan.map(function (p) {
      return '<tr><td class="day">' + MPS.esc(p.week) + "</td><td>" + MPS.esc(p.focus) + "</td><td>" + MPS.esc(p.pages) + "</td></tr>";
    }).join("");
    var body = '<div class="editorial"><div class="contents-cols"><div>' + col(groups.slice(0, half)) + "</div><div>" + col(groups.slice(half)) + "</div></div>" +
      "<h2>A gentle four-week rhythm</h2><table class=\"week-plan\"><thead><tr><th>Week</th><th>Focus</th><th>Pages</th></tr></thead><tbody>" + planRows + "</tbody></table>" +
      '<p style="font-size:8.6pt;color:#7A8581;margin:6pt 0 0">You do not need to follow the order. Print what suits the person and the day.</p></div>';
    return shell({
      tag: "Contents & four-week plan", kicker: "In this pack",
      title: o.title || "What’s Inside",
      lede: "Thirty pages, organized so a week of activities is already planned.",
      meta: null, nameLine: false, footNote: "Page numbers refer to this starter pack.", page: o.page, pro: o.pro
    }, body);
  };

  MPS.renderNotes = function (o) {
    o = o || {};
    var body = '<div class="editorial"><div class="care-grid" style="margin-bottom:8pt"><div class="care-field"><span class="lab" style="font-size:7.6pt;letter-spacing:.12em;text-transform:uppercase;color:#7A8581">Date</span><span class="val"></span></div><div class="care-field"><span class="lab" style="font-size:7.6pt;letter-spacing:.12em;text-transform:uppercase;color:#7A8581">Caregiver</span><span class="val"></span></div></div><p>Every person is different. Note what worked here, so the next visit starts a little easier.</p>' +
      "<h2>Pages that worked well</h2><div class=\"notes-lines\"><div></div><div></div><div></div><div></div></div>" +
      "<h2>Words or topics to try next</h2><div class=\"notes-lines\"><div></div><div></div><div></div></div>" +
      "<h2>Who joined us</h2><div class=\"notes-lines\"><div></div><div></div></div>" +
      "<h2>A story worth keeping</h2><div class=\"notes-lines\"><div></div><div></div><div></div><div></div></div>" +
      '<p style="font-size:9pt;color:#7A8581;margin-top:10pt">Tip: date each note. Families often find these pages years later and are glad they exist.</p></div>';
    return shell({
      tag: "Notes for the caregiver", kicker: "Between visits",
      title: o.title || "Notes & Favorites",
      lede: "A page for the things that are easy to forget and lovely to remember.",
      meta: null, nameLine: false, footNote: "Write in pencil so the page can change with the person.", page: o.page, pro: o.pro
    }, body);
  };

  MPS.renderQuickRef = function (o) {
    o = o || {};
    var body = '<div class="editorial"><p>For a new staff member, a volunteer, or a family member visiting for the first time. Five minutes of setup makes the whole visit easier.</p>' +
      '<div class="split"><div><h2>Before you sit down</h2><ol>' +
      "<li>Good light, and a chair at the right height.</li>" +
      "<li>Glasses, hearing aid, and a working pen within reach.</li>" +
      "<li>One page only — not the whole pack.</li>" +
      "<li>Water nearby, and a quiet corner if the room is busy.</li>" +
      "<li>Tell them what you are doing and why: “I brought something to do together.”</li></ol>" +
      "<h2>First three minutes</h2><ol>" +
      "<li>Say their name, and yours.</li>" +
      "<li>Read the title and the first word aloud.</li>" +
      "<li>Do the first one together, slowly.</li>" +
      "<li>Ask about the word, not the answer: “Did you have a garden?”</li></ol></div><div>" +
      "<h2>What helps</h2><ul>" +
      "<li>Short sentences, one instruction at a time.</li>" +
      "<li>Wait five seconds before helping.</li>" +
      "<li>Let them hold the pen, even if the letters wander.</li>" +
      "<li>Praise the effort, not the accuracy.</li>" +
      "<li>End while it is still going well.</li></ul>" +
      "<h2>What to avoid</h2><ul>" +
      "<li>Quizzing, scoring, or “don’t you remember?”</li>" +
      "<li>Correcting a word or a story.</li>" +
      "<li>Finishing the page for them.</li>" +
      "<li>Correcting the date or the day — orient gently, then move on.</li></ul>" +
      '<div class="tip"><strong>If they become upset,</strong> close the page and change the subject. The activity is the visit, not the worksheet.</div>' +
      "</div></div>" +
      '<h2 style="margin-top:16pt">Things you can say</h2>' +
      '<div class="split" style="gap:20pt"><div class="phrase">&ldquo;I brought something for us to do together.&rdquo;</div>' +
      '<div class="phrase">&ldquo;Take your time — there&rsquo;s no hurry.&rdquo;</div>' +
      '<div class="phrase">&ldquo;That&rsquo;s a good one. Tell me more about that.&rdquo;</div>' +
      '<div class="phrase">&ldquo;Let&rsquo;s stop here and have a cup of tea.&rdquo;</div></div>' +
      '<p style="font-size:9pt;color:#7A8581;margin-top:12pt">This page is a general guide, not clinical training. Follow your community’s care plan and your own policies.</p></div>';
    return shell({
      tag: "Caregiver quick reference", kicker: "For the next visit",
      title: o.title || "Five-Minute Setup",
      lede: "A short page to leave with a new caregiver, volunteer, or family member.",
      meta: null, nameLine: false, footNote: "Photocopy this page for the staff room if it helps.", page: o.page, pro: o.pro
    }, body);
  };

  MPS.renderThanks = function (o) {
    o = o || {};
    var body = '<div class="editorial thanks"><p class="big">Made for the<br>quiet hours.</p>' +
      "<p>Thank you for using MemoryPrint Studio. This pack was generated in the studio itself — the same pages you can make at home, with your own words, in under a minute.</p>" +
      "<h2>Make the next page personal</h2>" +
      '<div class="split" style="gap:14pt"><div><ul>' +
      "<li>A word search of the town where they grew up.</li>" +
      "<li>The names of everyone at the table on Sunday.</li>" +
      "<li>This month’s theme: apples, baseball, the church choir.</li>" +
      "</ul></div><div><ul>" +
      "<li>A birthday list for the whole memory-care floor.</li>" +
      "<li>Words from a favourite song or hymn.</li>" +
      "<li>The street they lived on as a child.</li>" +
      "</ul></div></div>" +
      "<p>Open <strong>etihw88.github.io/memoryprint-studio</strong>, type the words, and print. Nothing you type is uploaded — the studio runs entirely in your browser.</p>" +
      "<h2>Your license</h2><ul>" +
      "<li>Print as often as you like for your own household, or for the residents and staff of one care community.</li>" +
      "<li>Please do not resell the file, post it publicly, or share it with another organization.</li>" +
      "<li>Activities are for enjoyment and connection — not medical advice or therapy.</li></ul>" +
      '<div style="margin-top:22pt;padding-top:12pt;border-top:.6pt solid #DDD6C7;text-align:center;color:#7A8581">' +
      '<div style="font-family:var(--display);font-size:15pt;color:#2C6A61;margin-bottom:5pt">❦</div>' +
      '<p style="font-size:9.2pt;line-height:1.5;margin:0">Printed pages, warm company.<br>etihw88.github.io/memoryprint-studio</p>' +
      '<p style="font-size:8.2pt;margin:8pt 0 0">MemoryPrint Studio · Edition 1 · ' + MPS.esc(o.date || "") + "</p></div></div>";
    return shell({
      tag: "Thank you", kicker: "One last page",
      title: o.title || "A Note from the Studio",
      lede: "", meta: null, nameLine: false, footNote: "", page: o.page, pro: o.pro
    }, body);
  };

  function clsOf(o) { return o && o.cls ? o.cls : ""; }
})();
