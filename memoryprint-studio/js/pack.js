/* The 30-page Starter Pack — deterministic pages, built by the studio itself. */
(function () {
  var MPS = window.MPS;
  var TOTAL = 30;

  function label(n) { return "Page " + n + " of " + TOTAL; }

  function wsPage(themeKey, levelKey, seed, page, titleOverride) {
    var lv = MPS.LEVELS[levelKey];
    var theme = MPS.THEMES[themeKey];
    var p, tries = 0;
    do {
      p = MPS.buildWordSearch({ size: lv.size, dirs: lv.dirs, count: lv.count, words: theme.words, seed: seed + "-" + tries, level: levelKey });
      tries++;
    } while (MPS.verifyWordSearch(p).length && tries < 20);
    p.gridIn = lv.gridIn; p.cellPt = lv.cellPt; p.levelLabel = lv.label; p.code = seed; p.hint = lv.note + ".";
    p.themeLabel = theme.label; p.title = titleOverride || theme.label;
    return { data: p, html: MPS.renderWordSearch(p, { page: label(page), pro: true }) };
  }

  function keyPage(p, page) {
    return MPS.renderWordSearchKey(p, { page: label(page), pro: true });
  }

  MPS.buildPack = function () {
    var pages = [];
    var date = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });

    pages.push(MPS.renderCover({ date: date }));                                   /* 1 */
    pages.push(MPS.renderHowTo({ page: label(2), pro: true }));                     /* 2 */

    var ws = [
      wsPage("garden", "gentle", "SP01", 4),
      wsPage("kitchen", "standard", "SP02", 5),
      wsPage("music", "gentle", "SP03", 6),
      wsPage("travel", "standard", "SP04", 7),
      wsPage("seasons", "gentle", "SP05", 8)
    ];
    ws.forEach(function (w, i) { pages.push(w.html); });                            /* 4–8 */
    ws.forEach(function (w, i) { pages.push(keyPage(w.data, 9 + i)); });            /* 9–13 */

    var seqA = MPS.buildSequence({ seed: "SP06", level: "gentle" });
    var seqB = MPS.buildSequence({ seed: "SP07", level: "gentle" });
    var hundred = MPS.buildHundred({ seed: "SP08", level: "gentle" });
    var pattern = MPS.buildPattern({ seed: "SP09", level: "gentle" });
    var match = MPS.buildMatch({ seed: "SP10", level: "gentle" });

    pages.push(MPS.renderSequence(seqA, { page: label(14), pro: true, title: "Finish the Number Lines" }));  /* 14 */
    pages.push(MPS.renderSequence(seqB, { page: label(15), pro: true, title: "A Second Set of Number Lines" })); /* 15 */
    pages.push(MPS.renderHundred(hundred, { page: label(16), pro: true }));         /* 16 */
    pages.push(MPS.renderPattern(pattern, { page: label(17), pro: true }));         /* 17 */
    pages.push(MPS.renderMatch(match, { page: label(18), pro: true }));             /* 18 */

    var blocks = [];
    blocks.push({
      label: "Number lines",
      items: seqA.rows.map(function (r, i) { return ["Line " + (i + 1) + " · +" + r.step, r.cells.filter(function (c) { return c.blank; }).map(function (c) { return c.value; }).join(", ")]; })
        .concat(seqB.rows.map(function (r, i) { return ["Second set · line " + (i + 1) + " (+" + r.step + ")", r.cells.filter(function (c) { return c.blank; }).map(function (c) { return c.value; }).join(", ")]; }))
    });
    blocks.push({ label: "Hundred chart", items: [["Missing numbers", hundred.answers.join(", ")]] });
    blocks.push({
      label: "What comes next",
      items: pattern.rows.map(function (r, i) { return ["Row " + (i + 1), r.correct + "  (" + "ABC"[r.options.indexOf(r.correct)] + ")"]; })
    });
    blocks.push({
      label: "Match the pairs",
      items: match.answers.map(function (a) { return [a.from, a.to + "  (" + a.tag + ")"]; })
    });
    pages.push(MPS.renderNumberKeyPage(blocks, { page: label(19), pro: true }));    /* 19 */

    var decks = ["childhood", "home", "music", "work", "travel", "thisorthat"];
    decks.forEach(function (k, i) {
      var d = MPS.buildCards({ seed: "SP" + (20 + i), theme: k, count: 4 });
      pages.push(MPS.renderCards(d, { page: label(20 + i), pro: true }));
    });                                                                             /* 20–25 */

    pages.push(MPS.renderCareDaily(MPS.blankCare(), { page: label(26), pro: true }));   /* 26 */
    pages.push(MPS.renderCareWeekly(MPS.blankCare(), { page: label(27), pro: true }));  /* 27 */
    pages.push(MPS.renderNotes({ page: label(28), pro: true }));                        /* 28 */
    pages.push(MPS.renderQuickRef({ page: label(29), pro: true }));                     /* 29 */
    pages.push(MPS.renderThanks({ page: label(30), pro: true, date: date }));           /* 30 */

    var items = [
      { group: "Word searches", rows: [
        ["In the Garden · Gentle", 4], ["In the Kitchen · Standard", 5], ["Music & Songs · Gentle", 6],
        ["Travel & Places · Standard", 7], ["The Seasons · Gentle", 8]
      ] },
      { group: "Answer keys", rows: [
        ["Garden", 9], ["Kitchen", 10], ["Music", 11], ["Travel", 12], ["Seasons", 13]
      ] },
      { group: "Numbers & logic", rows: [
        ["Number lines", 14], ["Number lines, second set", 15], ["Hundred chart", 16],
        ["What comes next", 17], ["Match the pairs", 18], ["Number answer keys", 19]
      ] },
      { group: "Conversation cards", rows: [
        ["Childhood", 20], ["Home & kitchen", 21], ["Music & radio", 22],
        ["Work & craft", 23], ["Travel & places", 24], ["This or that", 25]
      ] },
      { group: "Caregiver sheets", rows: [
        ["Daily care sheet", 26], ["Weekly care tracker", 27], ["Notes & favorites", 28],
        ["Five-minute setup", 29], ["A note from the studio", 30]
      ] }
    ];
    var contentsHtml = items.map(function (g) {
      return "<h2>" + g.group + '</h2><div class="toc-list">' + g.rows.map(function (r) {
        return '<div class="toc-row"><span class="t">' + r[0] + '</span><span class="d"></span><span class="p">' + r[1] + "</span></div>";
      }).join("") + "</div>";
    }).join("");

    var contents = MPS.renderContents({
      page: label(3), pro: true,
      groups: items,
      plan: [
        { week: "Week 1", focus: "Garden & growing things", pages: "4, 9, 14, 20" },
        { week: "Week 2", focus: "Kitchen & home", pages: "5, 10, 16, 21" },
        { week: "Week 3", focus: "Music & memories", pages: "6, 11, 17, 22" },
        { week: "Week 4", focus: "Travel & conversation", pages: "7, 12, 18, 24" }
      ],
      title: "What’s Inside"
    });
    pages.splice(2, 0, contents);

    return pages;
  };

  MPS.packTotal = TOTAL;

  MPS.renderPack = function (target, paper) {
    var pages = MPS.buildPack();
    target.innerHTML = pages.join("");
    document.documentElement.style.setProperty("--sheet-w", paper === "a4" ? "210mm" : "8.5in");
    document.documentElement.style.setProperty("--sheet-h", paper === "a4" ? "297mm" : "11in");
    var rule = document.getElementById("pageRule") || document.createElement("style");
    rule.id = "pageRule";
    rule.textContent = "@page { size: " + (paper === "a4" ? "210mm 297mm" : "8.5in 11in") + "; margin: 0; }";
    document.head.appendChild(rule);
    return pages.length;
  };
})();
