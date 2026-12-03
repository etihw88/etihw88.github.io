/* MemoryPrint Studio — application */
(function () {
  var MPS = window.MPS;
  var $ = MPS.$;

  var state = {
    tool: "wordsearch",
    paper: "letter",
    pro: false,
    license: null,
    zoom: null,
    ws: { theme: "garden", level: "gentle", title: "", custom: false, showKey: false, seed: null, words: "", data: null },
    num: { kind: "sequence", level: "gentle", showKey: false, seed: null, data: null },
    cards: { theme: "childhood", layout: "four", showKey: false, seed: null, data: null },
    care: { kind: "daily", data: MPS.blankCare() }
  };

  var PRO_THEMES = ["music", "work", "travel", "holidays", "family"];
  var FREE_CARD_THEMES = ["childhood", "home", "thisorthat"];

  /* ---------------- state helpers ---------------- */
  function save() {
    try {
      localStorage.setItem("mps.prefs", JSON.stringify({ tool: state.tool, paper: state.paper }));
    } catch (e) {}
  }
  function loadPrefs() {
    try {
      var p = JSON.parse(localStorage.getItem("mps.prefs") || "{}");
      if (p.tool) state.tool = p.tool;
      if (p.paper) state.paper = p.paper;
    } catch (e) {}
  }

  function isPro() { return state.pro; }
  function requirePro(ev) {
    if (isPro()) return true;
    if (ev) ev.preventDefault();
    openLicense();
    return false;
  }

  /* ---------------- generators ---------------- */
  function buildWordSearch() {
    var levelKey = isPro() || state.ws.level !== "challenge" ? state.ws.level : "gentle";
    var lv = MPS.LEVELS[levelKey];
    var themeKey = state.ws.theme;
    var theme = MPS.THEMES[themeKey] || MPS.THEMES.garden;
    var words = theme.words;
    if (state.ws.custom) {
      words = state.ws.words.split(/[\n,]+/).map(function (w) { return w.trim(); }).filter(Boolean);
      if (words.length < 3) words = theme.words;
    }
    var seed = state.ws.seed || MPS.newSeed();
    var p = null, tries = 0;
    do {
      p = MPS.buildWordSearch({
        size: lv.size, dirs: lv.dirs, count: Math.min(lv.count, words.length),
        words: words, seed: seed + "-" + tries, level: levelKey,
        theme: themeKey, title: state.ws.title || theme.label
      });
      tries++;
    } while ((MPS.verifyWordSearch(p).length || distinctDirs(p) < 2) && tries < 14);

    p.gridIn = lv.gridIn;
    p.cellPt = lv.cellPt;
    p.levelLabel = lv.label;
    p.code = seed;
    p.hint = lv.note + ".";
    p.themeLabel = state.ws.custom ? "My own words" : theme.label;
    p.title = state.ws.title || (state.ws.custom ? "My Word Search" : theme.label);
    state.ws.data = p;
    return p;
  }

  function distinctDirs(p) {
    var seen = {};
    p.placements.forEach(function (x) { seen[x.dir.join(",")] = 1; });
    return Object.keys(seen).length;
  }

  function buildNumbers() {
    var kind = state.num.kind, level = state.num.level;
    var seed = state.num.seed || MPS.newSeed();
    var d;
    if (kind === "sequence") d = MPS.buildSequence({ seed: seed, level: level });
    else if (kind === "hundred") d = MPS.buildHundred({ seed: seed, level: level });
    else if (kind === "pattern") d = MPS.buildPattern({ seed: seed, level: level });
    else d = MPS.buildMatch({ seed: seed, level: level });
    state.num.data = d;
    return d;
  }

  function buildCards() {
    var seed = state.cards.seed || MPS.newSeed();
    var d = MPS.buildCards({ seed: seed, theme: state.cards.theme, count: state.cards.layout === "four" ? 4 : 2 });
    state.cards.data = d;
    return d;
  }

  /* ---------------- sheets ---------------- */
  function pageOpts() { return { pro: isPro() }; }

  function sheetsForTool() {
    var o = pageOpts();
    if (state.tool === "wordsearch") {
      var p = state.ws.data || buildWordSearch();
      var out = [MPS.renderWordSearch(p, o)];
      if (state.ws.showKey) out.push(MPS.renderWordSearchKey(p, o));
      return out;
    }
    if (state.tool === "numbers") {
      var d = state.num.data || buildNumbers();
      var fns = { sequence: [MPS.renderSequence, MPS.renderSequenceKey], hundred: [MPS.renderHundred, MPS.renderHundredKey], pattern: [MPS.renderPattern, MPS.renderPatternKey], match: [MPS.renderMatch, MPS.renderMatchKey] };
      var pair = fns[state.num.kind];
      var out2 = [pair[0](d, o)];
      if (state.num.showKey) out2.push(pair[1](d, o));
      return out2;
    }
    if (state.tool === "cards") {
      var c = state.cards.data || buildCards();
      return [MPS.renderCards(c, o)];
    }
    var careData = state.care.data;
    return [state.care.kind === "weekly" ? MPS.renderCareWeekly(careData, o) : MPS.renderCareDaily(careData, o)];
  }

  function renderSheets(animate) {
    var host = $("#sheets");
    host.innerHTML = sheetsForTool().join("");
    if (animate !== false) {
      host.classList.remove("anim");
      void host.offsetWidth;
      host.classList.add("anim");
    }
    var count = host.children.length;
    $("#stageLabel").textContent = count > 1 ? count + " pages ready" : "1 page ready";
    $("#stageSub").textContent = (state.paper === "letter" ? "US Letter · 8.5 × 11 in" : "A4 · 210 × 297 mm") + " · " + (isPro() ? "Pro" : "Free sample");
  }

  /* ---------------- controls ---------------- */
  function seg(items, active, name, opts) {
    return '<div class="seg" data-seg="' + name + '">' + items.map(function (it) {
      var locked = it.locked && !isPro();
      return '<button type="button" data-value="' + it.value + '" class="' + (it.value === active ? "is-active" : "") + '"' +
        (locked ? ' data-locked="1"' : "") + ">" + it.label + (it.sub ? "<small>" + it.sub + "</small>" : "") + "</button>";
    }).join("") + "</div>";
  }

  function controlsWordSearch() {
    var theme = MPS.THEMES[state.ws.theme] || MPS.THEMES.garden;
    var chips = theme.words.slice(0, 7).map(function (w) { return '<span class="chip chip-preview">' + w + "</span>"; }).join("");
    return '' +
      '<div class="group"><p class="group-label">Theme <span class="hint">' + MPS.themeList.length + " decks</span></p>" +
      '<label class="field"><select id="wsTheme">' + MPS.themeList.map(function (t) {
        return '<option value="' + t.key + '"' + (t.key === state.ws.theme ? " selected" : "") + ">" + t.label + " — " + t.note + "</option>";
      }).join("") + "</select></label>" +
      '<div class="chips" style="margin-top:2px">' + chips + '<span class="chip chip-preview">+' + Math.max(0, theme.words.length - 7) + "</span></div></div>" +

      '<div class="group"><p class="group-label">Level <span class="hint">18–27 pt letters</span></p>' +
      seg([
        { value: "gentle", label: "Gentle", sub: "8 × 8 · 6 words" },
        { value: "standard", label: "Standard", sub: "10 × 10 · 10 words" },
        { value: "challenge", label: "Challenge", sub: "12 × 12 · 14 words", locked: true }
      ], state.ws.level, "wsLevel") + "</div>" +

      '<div class="group"><label class="field"><span class="field-label">Page title</span>' +
      '<input type="text" id="wsTitle" value="' + MPS.esc(state.ws.title) + '" placeholder="' + MPS.esc(theme.label) + '"></label>' +
      '<label class="check ' + (isPro() ? "" : "is-locked") + '"><input type="checkbox" id="wsCustom"' + (state.ws.custom ? " checked" : "") + ">Use my own word list" + (isPro() ? "" : " · Pro") + "</label>" +
      '<div id="wsCustomWrap" ' + (state.ws.custom ? "" : "hidden") + '><label class="field"><textarea id="wsWords" placeholder="One word per line, up to 20&#10;ROSE&#10;TULIP&#10;DAISY">' + MPS.esc(state.ws.words) + "</textarea></label></div></div>" +

      '<div class="action-row"><button type="button" class="btn btn-primary btn-generate" id="wsNew">' + MPS.icon("spark") + 'New puzzle</button>' +
      '<button type="button" class="btn btn-icon" id="wsAgain" title="Another puzzle with the same settings">' + MPS.icon("refresh") + "</button></div>" +
      '<button type="button" class="answer-toggle ' + (state.ws.showKey ? "is-on" : "") + '" id="wsKey" style="margin-top:10px">Answer key<span class="switch"></span></button>' +
      '<p class="inline-note">' + MPS.icon("info") + "Every word is placed and checked. Words never run backwards.</p>";
  }

  function controlsNumbers() {
    var kinds = [
      { value: "sequence", label: "Number lines", sub: "Fill the gaps" },
      { value: "hundred", label: "100 chart", sub: "Missing numbers" },
      { value: "pattern", label: "What’s next", sub: "Pattern logic" },
      { value: "match", label: "Match pairs", sub: "Sums & answers" }
    ];
    return '' +
      '<div class="group"><p class="group-label">Page type</p>' +
      '<div class="seg" data-seg="numKind" style="grid-template-columns:1fr 1fr;grid-auto-flow:row">' + kinds.map(function (k) {
        return '<button type="button" data-value="' + k.value + '" class="' + (state.num.kind === k.value ? "is-active" : "") + '">' + k.label + "<small>" + k.sub + "</small></button>";
      }).join("") + "</div></div>" +
      '<div class="group"><p class="group-label">Level</p>' +
      seg([
        { value: "gentle", label: "Gentle", sub: "Everyday numbers" },
        { value: "standard", label: "Standard", sub: "A little more", locked: true }
      ], state.num.level, "numLevel") + "</div>" +
      '<div class="action-row"><button type="button" class="btn btn-primary btn-generate" id="numNew">' + MPS.icon("spark") + 'New page</button>' +
      '<button type="button" class="btn btn-icon" id="numAgain" title="Another page">' + MPS.icon("refresh") + "</button></div>" +
      '<button type="button" class="answer-toggle ' + (state.num.showKey ? "is-on" : "") + '" id="numKey" style="margin-top:10px">Answer key<span class="switch"></span></button>' +
      '<p class="inline-note">' + MPS.icon("info") + "Numbers stay within 100, so the page is gentle rather than a test.</p>";
  }

  function controlsCards() {
    return '' +
      '<div class="group"><p class="group-label">Deck</p><label class="field"><select id="cardTheme">' + MPS.cardThemeList.map(function (t) {
        var locked = PRO_THEMES.indexOf(t.key) >= 0 && !isPro();
        return '<option value="' + t.key + '"' + (t.key === state.cards.theme ? " selected" : "") + (locked ? " data-locked=\"1\"" : "") + ">" + t.label + (locked ? " · Pro" : "") + "</option>";
      }).join("") + '<option value="mix"' + (state.cards.theme === "mix" ? " selected" : "") + ">Mix — a little of everything</option></select></label></div>" +
      '<div class="group"><p class="group-label">Cards per page</p>' +
      seg([{ value: "four", label: "4 per page", sub: "Cut & keep" }, { value: "two", label: "2 per page", sub: "Extra large", locked: true }], state.cards.layout, "cardLayout") + "</div>" +
      '<div class="action-row"><button type="button" class="btn btn-primary btn-generate" id="cardNew">' + MPS.icon("spark") + 'New cards</button>' +
      '<button type="button" class="btn btn-icon" id="cardAgain" title="Another set">' + MPS.icon("refresh") + "</button></div>" +
      '<p class="inline-note">' + MPS.icon("info") + "Open prompts with no right answers. Cut lines are printed for you.</p>";
  }

  function controlsCare() {
    var d = state.care.data;
    var meds = d.meds.map(function (m, i) {
      return '<div class="med-row" data-med="' + i + '">' +
        '<input type="text" data-med-field="name" value="' + MPS.esc(m.name) + '" placeholder="Medicine">' +
        '<input type="text" data-med-field="dose" value="' + MPS.esc(m.dose) + '" placeholder="Dose">' +
        '<button type="button" class="med-del" data-del="' + i + '" aria-label="Remove medicine">×</button></div>';
    }).join("");
    return '' +
      '<div class="group"><p class="group-label">Sheet</p>' +
      seg([{ value: "daily", label: "Daily sheet", sub: "One day" }, { value: "weekly", label: "Weekly tracker", sub: "7 days", locked: true }], state.care.kind, "careKind") + "</div>" +
      '<div class="group"><p class="group-label">Details</p>' +
      '<label class="field"><span class="field-label">Person’s name</span><input type="text" id="careName" value="' + MPS.esc(d.name) + '" placeholder="Margaret W."></label>' +
      '<label class="field"><span class="field-label">Date</span><input type="date" id="careDate" value="' + MPS.esc(d.date) + '"></label>' +
      '<label class="field"><span class="field-label">Caregiver</span><input type="text" id="careGiver" value="' + MPS.esc(d.caregiver) + '" placeholder="Your name"></label>' +
      '<label class="field"><span class="field-label">Community or home ' + (isPro() ? "<em>optional</em>" : "<em>· Pro</em>") + "</span><input type=\"text\" id=\"careCommunity\" value=\"" + MPS.esc(d.community) + '" placeholder="Willow House"></label></div>' +
      '<div class="group"><p class="group-label">Medicines <span class="hint">Printed on the sheet</span></p>' +
      '<div id="medList">' + meds + "</div>" +
      '<button type="button" class="add-line" id="medAdd">+ Add medicine</button></div>' +
      '<p class="inline-note">' + MPS.icon("info") + "Nothing is saved or sent. Close the tab and your details are gone.</p>";
  }

  function renderControls() {
    var host = $("#controls");
    var html = state.tool === "wordsearch" ? controlsWordSearch()
      : state.tool === "numbers" ? controlsNumbers()
      : state.tool === "cards" ? controlsCards()
      : controlsCare();
    host.innerHTML = html;
    bindControls();
  }

  /* ---------------- events ---------------- */
  function setTool(tool) {
    state.tool = tool;
    save();
    MPS.$$("#tabs .tab").forEach(function (b) { b.classList.toggle("is-active", b.dataset.tool === tool); });
    renderControls();
    if (tool === "wordsearch" && !state.ws.data) buildWordSearch();
    if (tool === "numbers" && !state.num.data) buildNumbers();
    if (tool === "cards" && !state.cards.data) buildCards();
    renderSheets();
  }

  function regen(kind) {
    if (kind === "ws") {
      state.ws.seed = MPS.newSeed();
      buildWordSearch();
      var p = state.ws.data;
      MPS.toast("New " + p.size + " × " + p.size + " puzzle · " + p.placements.length + " words placed");
    }
    if (kind === "num") { state.num.seed = MPS.newSeed(); buildNumbers(); MPS.toast("New page generated"); }
    if (kind === "card") { state.cards.seed = MPS.newSeed(); buildCards(); MPS.toast("New set of cards"); }
    renderSheets();
  }

  function bindControls() {
    var segs = MPS.$$("#controls .seg");
    segs.forEach(function (el) {
      el.addEventListener("click", function (ev) {
        var b = ev.target.closest("button");
        if (!b) return;
        if (b.dataset.locked) { openLicense(); return; }
        var name = el.dataset.seg, val = b.dataset.value;
        if (name === "wsLevel") { state.ws.level = val; state.ws.seed = MPS.newSeed(); buildWordSearch(); renderControls(); renderSheets(); }
        if (name === "numKind") { state.num.kind = val; state.num.seed = MPS.newSeed(); buildNumbers(); renderControls(); renderSheets(); }
        if (name === "numLevel") { state.num.level = val; state.num.seed = MPS.newSeed(); buildNumbers(); renderControls(); renderSheets(); }
        if (name === "cardLayout") { state.cards.layout = val; state.cards.seed = MPS.newSeed(); buildCards(); renderControls(); renderSheets(); }
        if (name === "careKind") { state.care.kind = val; renderControls(); renderSheets(); }
      });
    });

    var wsTheme = $("#wsTheme");
    if (wsTheme) wsTheme.addEventListener("change", function () {
      state.ws.theme = wsTheme.value; state.ws.custom = false; state.ws.seed = MPS.newSeed();
      buildWordSearch(); renderControls(); renderSheets();
    });

    var wsTitle = $("#wsTitle");
    if (wsTitle) wsTitle.addEventListener("input", MPS.debounce(function () {
      state.ws.title = wsTitle.value.trim();
      if (state.ws.data) {
        state.ws.data.title = state.ws.title || (state.ws.custom ? "My Word Search" : (MPS.THEMES[state.ws.theme] || {}).label);
      }
      renderSheets(false);
    }, 220));

    var wsCustom = $("#wsCustom");
    if (wsCustom) wsCustom.addEventListener("change", function () {
      if (wsCustom.checked && !requirePro()) { wsCustom.checked = false; return; }
      state.ws.custom = wsCustom.checked;
      $("#wsCustomWrap").hidden = !state.ws.custom;
      if (state.ws.custom) { $("#wsWords").focus(); }
      state.ws.seed = MPS.newSeed(); buildWordSearch(); renderSheets();
    });

    var wsWords = $("#wsWords");
    if (wsWords) wsWords.addEventListener("input", MPS.debounce(function () {
      state.ws.words = wsWords.value; state.ws.seed = MPS.newSeed(); buildWordSearch(); renderSheets(false);
    }, 400));

    var wsNew = $("#wsNew"); if (wsNew) wsNew.addEventListener("click", function () { regen("ws"); });
    var wsAgain = $("#wsAgain"); if (wsAgain) wsAgain.addEventListener("click", function () { regen("ws"); });
    var wsKey = $("#wsKey"); if (wsKey) wsKey.addEventListener("click", function () {
      state.ws.showKey = !state.ws.showKey;
      wsKey.classList.toggle("is-on", state.ws.showKey);
      renderSheets();
      if (state.ws.showKey) MPS.toast("Answer key added — print both pages");
    });

    var numNew = $("#numNew"); if (numNew) numNew.addEventListener("click", function () { regen("num"); });
    var numAgain = $("#numAgain"); if (numAgain) numAgain.addEventListener("click", function () { regen("num"); });
    var numKey = $("#numKey"); if (numKey) numKey.addEventListener("click", function () {
      state.num.showKey = !state.num.showKey;
      numKey.classList.toggle("is-on", state.num.showKey);
      renderSheets();
    });

    var cardTheme = $("#cardTheme");
    if (cardTheme) cardTheme.addEventListener("change", function () {
      if (cardTheme.selectedOptions[0] && cardTheme.selectedOptions[0].dataset.locked && !requirePro()) {
        cardTheme.value = state.cards.theme; return;
      }
      state.cards.theme = cardTheme.value; state.cards.seed = MPS.newSeed();
      buildCards(); renderSheets();
    });
    var cardNew = $("#cardNew"); if (cardNew) cardNew.addEventListener("click", function () { regen("card"); });
    var cardAgain = $("#cardAgain"); if (cardAgain) cardAgain.addEventListener("click", function () { regen("card"); });

    /* care sheet live fields */
    var careName = $("#careName"); if (careName) careName.addEventListener("input", function () { state.care.data.name = careName.value; renderSheets(false); });
    var careDate = $("#careDate"); if (careDate) careDate.addEventListener("change", function () { state.care.data.date = careDate.value; renderSheets(false); });
    var careGiver = $("#careGiver"); if (careGiver) careGiver.addEventListener("input", function () { state.care.data.caregiver = careGiver.value; renderSheets(false); });
    var careComm = $("#careCommunity");
    if (careComm) careComm.addEventListener("focus", function () { if (!isPro()) { careComm.blur(); openLicense(); } });
    if (careComm) careComm.addEventListener("input", function () { state.care.data.community = careComm.value; renderSheets(false); });

    var medList = $("#medList");
    if (medList) {
      medList.addEventListener("input", function (ev) {
        var input = ev.target.closest("input[data-med-field]");
        if (!input) return;
        var row = input.closest("[data-med]");
        var idx = +row.dataset.med;
        state.care.data.meds[idx][input.dataset.medField] = input.value;
        renderSheets(false);
      });
      medList.addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-del]");
        if (!b) return;
        state.care.data.meds.splice(+b.dataset.del, 1);
        if (!state.care.data.meds.length) state.care.data.meds.push({ name: "", dose: "", time: "" });
        renderControls(); renderSheets(false);
      });
    }
    var medAdd = $("#medAdd");
    if (medAdd) medAdd.addEventListener("click", function () {
      if (state.care.data.meds.length >= 7) { MPS.toast("The sheet fits seven medicines"); return; }
      state.care.data.meds.push({ name: "", dose: "", time: "" });
      renderControls(); renderSheets(false);
    });
  }

  /* ---------------- license ---------------- */
  var modal = $("#licenseModal");
  function openLicense() {
    modal.hidden = false;
    var rec = MPS.license.get();
    $("#licenseForm").hidden = !!rec;
    $("#licenseDone").hidden = !rec;
    if (rec) {
      $("#licenseDoneName").textContent = "Licensed to " + (rec.name || "you") + " · " + rec.key;
    } else {
      setTimeout(function () { $("#licenseKey").focus(); }, 60);
    }
  }
  function closeLicense() { modal.hidden = true; $("#licenseError").hidden = true; }

  function applyLicense() {
    var rec = MPS.license.get();
    state.pro = MPS.license.isPro();
    state.license = rec;
    var chip = $("#licenseChip");
    chip.classList.toggle("is-pro", state.pro);
    $("#licenseChipText").textContent = state.pro ? "Pro · " + (rec.name || "licensed") : "Free edition";
    if (state.pro) {
      if (state.ws.level === "challenge") { /* keep */ }
    } else {
      if (state.ws.level === "challenge") state.ws.level = "gentle";
      if (state.num.level === "standard") state.num.level = "gentle";
      if (state.cards.layout === "two") state.cards.layout = "four";
      if (state.care.kind === "weekly") state.care.kind = "daily";
    }
    renderSheets(false);
  }

  function showLicenseError(msg) {
    var err = $("#licenseError");
    err.textContent = msg;
    err.hidden = false;
  }

  function acceptLicense(raw, name, verified) {
    MPS.license.set(raw, name, verified);
    closeLicense();
    applyLicense();
    renderControls();
    MPS.toast("Pro unlocked — every page now prints clean");
  }

  function submitLicense() {
    var raw = $("#licenseKey").value;
    var name = $("#licenseName").value.trim();
    if (MPS.license.check(raw)) { acceptLicense(raw, name, true); return; }

    /* A key bought on Gumroad: check it with Gumroad, then keep it on this device. */
    var key = String(raw || "").trim();
    if (MPS.GUMROAD_PRODUCT_ID && key.length >= 8) {
      var btn = $("#licenseSubmit");
      var label = btn.textContent;
      $("#licenseError").hidden = true;
      btn.disabled = true;
      btn.textContent = "Checking your key…";
      MPS.verifyWithGumroad(key).then(function (res) {
        btn.disabled = false;
        btn.textContent = label;
        if (res && res.valid) { acceptLicense(key, name, true); return; }
        if (res && res.message) { showLicenseError("Gumroad couldn’t confirm that key. Copy it exactly from your receipt email."); return; }
        showLicenseError("Couldn’t reach the licence check. Check your connection and try again.");
      });
      return;
    }

    showLicenseError("That key doesn’t look right. Copy it exactly from your receipt email.");
  }

  function bindLicense() {
    $("#licenseChip").addEventListener("click", openLicense);
    $("#licenseClose").addEventListener("click", closeLicense);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeLicense(); });
    $("#licenseSubmit").addEventListener("click", submitLicense);
    $("#licenseKey").addEventListener("keydown", function (e) { if (e.key === "Enter") submitLicense(); });
    $("#licenseRemove").addEventListener("click", function () {
      MPS.license.clear(); closeLicense(); applyLicense(); renderControls(); MPS.toast("License removed from this device");
    });
  }

  /* ---------------- paper, zoom, print ---------------- */
  function setPaper(paper) {
    state.paper = paper;
    save();
    var root = document.documentElement;
    root.style.setProperty("--sheet-w", paper === "letter" ? "8.5in" : "210mm");
    root.style.setProperty("--sheet-h", paper === "letter" ? "11in" : "297mm");
    var rule = document.getElementById("pageRule");
    if (!rule) {
      rule = document.createElement("style");
      rule.id = "pageRule";
      document.head.appendChild(rule);
    }
    rule.textContent = "@page { size: " + (paper === "letter" ? "8.5in 11in" : "210mm 297mm") + "; margin: 0; }";
    MPS.$$("[data-paper]").forEach(function (b) { b.classList.toggle("is-active", b.dataset.paper === paper); });
    fitZoom();
  }

  function fitZoom() {
    var scroll = $("#stageScroll");
    var avail = scroll.clientWidth - 60;
    var sheetPx = (state.paper === "letter" ? 8.5 : 8.27) * 96;
    var fit = Math.min(1, avail / sheetPx);
    state.zoom = state.zoom && state.zoom <= fit ? state.zoom : fit;
    applyZoom();
  }
  function applyZoom() {
    document.documentElement.style.setProperty("--zoom", (state.zoom || 1).toFixed(3));
    $("#zoomLabel").textContent = Math.round((state.zoom || 1) * 100) + "%";
  }

  function printNow() {
    MPS.toast("In the print dialog, choose “Save as PDF” for a digital copy");
    setTimeout(function () { window.print(); }, 120);
  }

  /* ---------------- boot ---------------- */
  function boot() {
    loadPrefs();
    bindLicense();
    applyLicense();
    MPS.$$("[data-paper]").forEach(function (b) {
      b.addEventListener("click", function () { setPaper(b.dataset.paper); });
    });
    MPS.$$("#tabs .tab").forEach(function (b) {
      b.addEventListener("click", function () { setTool(b.dataset.tool); });
    });
    $("#printTop").addEventListener("click", printNow);
    $("#zoomIn").addEventListener("click", function () { state.zoom = Math.min(1.4, (state.zoom || 1) + 0.1); applyZoom(); });
    $("#zoomOut").addEventListener("click", function () { state.zoom = Math.max(0.35, (state.zoom || 1) - 0.1); applyZoom(); });
    window.addEventListener("resize", MPS.debounce(function () { state.zoom = null; fitZoom(); }, 150));

    setPaper(state.paper);
    buildWordSearch();
    setTool(state.tool);
    renderSheets(false);
    setTimeout(fitZoom, 30);
  }

  window.MPS_APP = { state: state, renderSheets: renderSheets, buildWordSearch: buildWordSearch };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
