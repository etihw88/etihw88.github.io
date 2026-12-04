/* 슬기로운 인지공방 — 화면 조작 */
(function () {
  var SP = window.SP;
  var $ = SP.$;

  var state = {
    tool: "wordsearch",
    paper: "a4",
    pro: false,
    license: null,
    zoom: null,
    org: "",
    field: "all",
    ws: { theme: "market", who: "all", level: "gentle", title: "", custom: false, words: "", showKey: false, seed: null, data: null, error: "" },
    num: { kind: "sequence", mode: "ten", level: "gentle", showKey: false, seed: null, data: null },
    cards: { theme: "childhood", layout: "four", seed: null, data: null },
    care: { kind: "daily", data: SP.blankCare() },
    color: { key: "lotus" },
    proverb: { theme: "sokdam", mode: "fill", level: "gentle", showKey: false, seed: null, data: null },
    maze: { level: "gentle", theme: "market", showKey: false, seed: null, data: null }
  };

  /* ---------------- 저장 · 상태 ---------------- */
  function save() {
    try {
      localStorage.setItem("seniorprint.prefs", JSON.stringify({ tool: state.tool, paper: state.paper, org: state.org, field: state.field, who: state.ws.who, theme: state.ws.theme }));
    } catch (e) {}
  }
  function loadPrefs() {
    try {
      var p = JSON.parse(localStorage.getItem("seniorprint.prefs") || "{}");
      if (p.tool) state.tool = p.tool;
      if (p.paper) state.paper = p.paper;
      if (p.org) state.org = p.org;
      if (p.field) state.field = p.field;
      if (p.who) state.ws.who = p.who;
      if (p.theme && SP.THEMES[p.theme]) state.ws.theme = p.theme;
    } catch (e) {}
  }

  function isPro() { return state.pro; }
  function requirePro(ev) {
    if (isPro()) return true;
    if (ev) ev.preventDefault();
    openLicense();
    return false;
  }

  /* ---------------- 낱말찾기 만들기 ---------------- */
  function buildWordSearch() {
    var levelKey = state.ws.level;
    if (!isPro() && levelKey === "challenge") levelKey = "gentle";
    var lv = SP.LEVELS[levelKey];
    var theme = SP.THEMES[state.ws.theme] || SP.THEMES.market;
    var words = theme.words.slice();
    var customError = "";

    if (state.ws.custom) {
      var parsed = SP.parseWords(state.ws.words, lv.size);
      if (parsed.ok.length >= 4) {
        words = parsed.ok;
      } else {
        customError = parsed.bad.length
          ? "쓸 수 없는 낱말: " + parsed.bad.slice(0, 3).join(", ")
          : "낱말을 4개 이상 적어 주세요.";
      }
    }
    state.ws.error = customError;

    var base = state.ws.seed || SP.newSeed();
    state.ws.seed = base;
    var count = Math.min(lv.count, words.length);
    var p = null;

    for (var reduce = 0; reduce < 3 && !p; reduce++) {
      var tryCount = Math.max(4, count - reduce * 2);
      for (var t = 0; t < 40 && !p; t++) {
        var cand = SP.buildWordSearch({
          size: lv.size, count: tryCount, dirs: lv.dirs, words: words,
          seed: base + "-" + t + "-" + reduce, level: levelKey, theme: state.ws.theme
        });
        if (cand.placements.length === cand.words.length && SP.verifyWordSearch(cand).length === 0) p = cand;
      }
    }

    if (!p) {
      SP.toast("활동지를 만들지 못했습니다. 다시 만들어 주세요.");
      return state.ws.data;
    }

    p.levelKey = levelKey;
    p.gridMm = lv.gridMm;
    p.cellPt = lv.cellPt;
    p.dirNote = lv.dirNote;
    p.seed = base;
    p.themeLabel = state.ws.custom ? "우리 기관 낱말" : theme.label;
    p.kicker = state.ws.custom ? "직접 넣은 낱말" : "낱말찾기";
    p.title = state.ws.title || (state.ws.custom ? "우리 기관 낱말찾기" : theme.label + " 낱말찾기");
    state.ws.data = p;
    return p;
  }

  /* ---------------- 숫자 퍼즐 만들기 ---------------- */
  function buildNumbers() {
    var level = state.num.level;
    if (!isPro() && level === "standard") level = "gentle";
    var seed = state.num.seed || SP.newSeed();
    state.num.seed = seed;
    var d;
    if (state.num.kind === "sequence") d = SP.buildSequence({ seed: seed, level: level });
    else if (state.num.kind === "hundred") d = SP.buildHundred({ seed: seed, level: level });
    else if (state.num.kind === "pattern") d = SP.buildPattern({ seed: seed, level: level });
    else d = SP.buildMatch({ seed: seed, level: level, mode: state.num.mode });
    d.seed = seed;
    state.num.data = d;
    return d;
  }

  /* ---------------- 대화 카드 만들기 ---------------- */
  function buildCards() {
    var seed = state.cards.seed || SP.newSeed();
    state.cards.seed = seed;
    var d = SP.buildCards({
      seed: seed,
      theme: state.cards.theme,
      count: state.cards.layout === "four" ? 4 : 2
    });
    d.seed = seed;
    state.cards.data = d;
    return d;
  }

  /* ---------------- 속담 · 문해 만들기 ---------------- */
  function buildProverb() {
    var theme = state.proverb.theme, mode = state.proverb.mode, level = state.proverb.level;
    if (!isPro()) { theme = "sokdam"; mode = "fill"; level = "gentle"; }
    var seed = state.proverb.seed || SP.newSeed();
    state.proverb.seed = seed;
    var d = SP.buildProverb({ seed: seed, theme: theme, mode: mode, level: level });
    var problems = SP.verifyProverb(d);
    if (problems.length) {
      SP.toast("활동지를 만들지 못했습니다. 다시 만들어 주세요.");
      return state.proverb.data;
    }
    d.org = state.org;
    state.proverb.data = d;
    return d;
  }

  /* ---------------- 미로 만들기 ---------------- */
  function buildMaze() {
    var level = state.maze.level;
    if (!isPro() && level !== "gentle") level = "gentle";
    var seed = state.maze.seed || SP.newSeed();
    state.maze.seed = seed;
    var m = SP.buildMaze({ seed: seed, level: level, theme: state.maze.theme });
    var problems = SP.verifyMaze(m);
    if (problems.length) {
      SP.toast("미로를 만들지 못했습니다. 다시 만들어 주세요.");
      return state.maze.data;
    }
    state.maze.data = m;
    return m;
  }

  /* ---------------- 미리보기 ---------------- */
  function pageOpts() { return { pro: isPro() }; }

  function sheetsForTool() {
    var o = pageOpts();
    SP.currentTool = state.tool;
    if (state.tool === "wordsearch") {
      var p = state.ws.data;
      if (!p) return [];
      var out = [SP.renderWordSearch(p, o)];
      if (state.ws.showKey) out.push(SP.renderWordSearchKey(p, o));
      return out;
    }
    if (state.tool === "numbers") {
      var d = state.num.data;
      if (!d) return [];
      var fns = {
        sequence: [SP.renderSequence, SP.renderSequenceKey],
        hundred: [SP.renderHundred, SP.renderHundredKey],
        pattern: [SP.renderPattern, SP.renderPatternKey],
        match: [SP.renderMatch, SP.renderMatchKey]
      }[state.num.kind];
      var out2 = [fns[0](d, o)];
      if (state.num.showKey) out2.push(fns[1](d, o));
      return out2;
    }
    if (state.tool === "cards") {
      var c = state.cards.data;
      if (!c) return [];
      return [SP.renderCards(c, o)];
    }
    if (state.tool === "coloring") {
      var c = SP.COLORING[state.color.key] || SP.COLORING.lotus;
      if (!c.free && !isPro()) c = SP.COLORING.lotus;
      return [SP.renderColoring(c, o)];
    }
    if (state.tool === "proverb") {
      if (!state.proverb.data) return [];
      var out3 = [SP.renderProverb(state.proverb.data, o)];
      if (state.proverb.showKey) out3.push(SP.renderProverbKey(state.proverb.data, o));
      return out3;
    }
    if (state.tool === "maze") {
      if (!state.maze.data) return [];
      var out4 = [SP.renderMaze(state.maze.data, o)];
      if (state.maze.showKey) out4.push(SP.renderMazeKey(state.maze.data, o));
      return out4;
    }
    var careData = state.care.data;
    return [state.care.kind === "weekly" ? SP.renderCareWeekly(careData, o) : SP.renderCareDaily(careData, o)];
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
    $("#stageLabel").textContent = count > 1 ? count + "장 준비됨" : "1장 준비됨";
    $("#stageSub").textContent =
      (state.paper === "a4" ? "A4 · 210 × 297 mm" : "Letter · 8.5 × 11 in") +
      " · " + (isPro() ? "정식판" : "체험판");
  }

  /* ---------------- 설정 화면 ---------------- */
  function seg(items, active, name) {
    return '<div class="seg" data-seg="' + name + '">' + items.map(function (it) {
      var locked = it.locked && !isPro();
      return '<button type="button" data-value="' + it.value + '" class="' + (it.value === active ? "is-active" : "") + '"' +
        (locked ? ' data-locked="1"' : "") + ">" + it.label + (it.sub ? "<small>" + it.sub + "</small>" : "") + "</button>";
    }).join("") + "</div>";
  }

  function controlsWordSearch() {
    var theme = SP.THEMES[state.ws.theme] || SP.THEMES.market;
    var chips = theme.words.slice(0, 8).map(function (w) { return '<span class="chip chip-preview">' + SP.esc(w) + "</span>"; }).join("");
    var who = state.ws.who || "all";
    function option(t) {
      return '<option value="' + t.key + '"' + (t.key === state.ws.theme ? " selected" : "") + ">" + SP.esc(t.label) + " — " + SP.esc(t.note) + "</option>";
    }
    var months = SP.themeList.filter(function (t) { return t.month; });
    var male = SP.themeList.filter(function (t) { return t.who === "male"; });
    var female = SP.themeList.filter(function (t) { return t.who === "female"; });
    var common = SP.themeList.filter(function (t) { return !t.month && t.who === "all"; });
    var groups = '<optgroup label="1~12월 · 절기">' + months.map(option).join("") + "</optgroup>";
    if (who !== "female") groups += '<optgroup label="남성 어르신">' + male.map(option).join("") + "</optgroup>";
    if (who !== "male") groups += '<optgroup label="여성 어르신">' + female.map(option).join("") + "</optgroup>";
    groups += '<optgroup label="생활 · 계절">' + common.map(option).join("") + "</optgroup>";
    return "" +
      '<div class="group"><p class="group-label">누구와 함께 <span class="hint">테마 고르기</span></p>' +
      seg([
        { value: "all", label: "함께", sub: "전체" },
        { value: "male", label: "남성", sub: "낚시·바둑" },
        { value: "female", label: "여성", sub: "김장·바느질" }
      ], who, "wsWho") + "</div>" +
      '<div class="group"><p class="group-label">테마 <span class="hint">' + SP.themeList.length + "가지 · 이달의 절기 " + (new Date().getMonth() + 1) + "월</span></p>" +
      '<label class="field"><select id="wsTheme">' + groups + "</select></label>" +
      (state.ws.custom ? "" : '<div class="chips" style="margin-top:2px">' + chips + '<span class="chip chip-preview">+' + Math.max(0, theme.words.length - 8) + "</span></div>") +
      "</div>" +

      '<div class="group"><p class="group-label">난이도 <span class="hint">격자 크기</span></p>' +
      seg([
        { value: "gentle", label: "편안한", sub: "7 × 7 · 6낱말" },
        { value: "standard", label: "기본", sub: "9 × 9 · 10낱말" },
        { value: "challenge", label: "도전", sub: "11 × 11 · 12낱말", locked: true }
      ], state.ws.level, "wsLevel") + "</div>" +

      '<div class="group"><label class="field"><span class="field-label">활동지 제목</span>' +
      '<input type="text" id="wsTitle" value="' + SP.esc(state.ws.title) + '" placeholder="' + SP.esc(theme.label + " 낱말찾기") + '"></label>' +
      '<label class="check ' + (isPro() ? "" : "is-locked") + '"><input type="checkbox" id="wsCustom"' + (state.ws.custom ? " checked" : "") + ">직접 낱말 넣기" + (isPro() ? "" : " · 정식판") + "</label>" +
      '<div id="wsCustomWrap" ' + (state.ws.custom ? "" : "hidden") + ">" +
      '<label class="field"><textarea id="wsWords" placeholder="한 줄에 낱말 하나, 4개 이상&#10;예) 우리 동네, 나들이, 손주 이름">' + SP.esc(state.ws.words) + "</textarea></label>" +
      '<p class="field-error" id="wsError"' + (state.ws.error ? "" : " hidden") + ">" + SP.esc(state.ws.error) + "</p></div></div>" +

      '<div class="action-row"><button type="button" class="btn btn-primary btn-generate" id="wsNew">' + SP.icon("spark") + "새 문제 만들기</button>" +
      '<button type="button" class="btn btn-icon" id="wsAgain" title="같은 설정으로 다른 문제">' + SP.icon("refresh") + "</button></div>" +
      '<button type="button" class="answer-toggle ' + (state.ws.showKey ? "is-on" : "") + '" id="wsKey">정답지 함께 인쇄<span class="switch"></span></button>' +
      '<p class="inline-note">' + SP.icon("info") + "모든 낱말은 한 글자씩 대조해 확인합니다. 낱말은 거꾸로 놓지 않습니다.</p>";
  }

  function controlsNumbers() {
    var kinds = [
      { value: "sequence", label: "건너뛰기 세기", sub: "2·3·5·10씩" },
      { value: "hundred", label: "100칸 채우기", sub: "빈칸 찾기" },
      { value: "pattern", label: "규칙 찾기", sub: "다음은 무엇" },
      { value: "match", label: "짝 맞추기", sub: "10·100·뺄셈" }
    ];
    return "" +
      '<div class="group"><p class="group-label">문제 종류</p>' +
      '<div class="seg" data-seg="numKind" style="grid-template-columns:1fr 1fr;grid-auto-flow:row">' + kinds.map(function (k) {
        return '<button type="button" data-value="' + k.value + '" class="' + (state.num.kind === k.value ? "is-active" : "") + '">' + k.label + "<small>" + k.sub + "</small></button>";
      }).join("") + "</div></div>" +
      '<div class="group"><p class="group-label">단계 <span class="hint">수 범위</span></p>' +
      seg([
        { value: "gentle", label: "쉽게", sub: "100 이내" },
        { value: "standard", label: "보통", sub: "조금 더", locked: true }
      ], state.num.level, "numLevel") + "</div>" +
      (state.num.kind === "match" ? '<div class="group"><p class="group-label">짝의 기준</p><label class="field"><select id="numMode">' +
        Object.keys(SP.MATCH_MODES).map(function (k) {
          var m = SP.MATCH_MODES[k];
          return '<option value="' + k + '"' + (k === state.num.mode ? " selected" : "") + ">" + m.label + " — " + m.note + "</option>";
        }).join("") + "</select></label></div>" : "") +
      '<div class="action-row"><button type="button" class="btn btn-primary btn-generate" id="numNew">' + SP.icon("spark") + "새 활동지</button>" +
      '<button type="button" class="btn btn-icon" id="numAgain" title="다른 문제">' + SP.icon("refresh") + "</button></div>" +
      '<button type="button" class="answer-toggle ' + (state.num.showKey ? "is-on" : "") + '" id="numKey">정답지 함께 인쇄<span class="switch"></span></button>' +
      '<p class="inline-note">' + SP.icon("info") + "수를 세는 일은 대화의 실마리가 됩니다. 틀린 답은 고치지 않아도 괜찮습니다.</p>";
  }

  function controlsCards() {
    return "" +
      '<div class="group"><p class="group-label">카드 묶음 <span class="hint">8가지</span></p><label class="field"><select id="cardTheme">' +
      SP.cardThemeList.map(function (t) {
        return '<option value="' + t.key + '"' + (t.key === state.cards.theme ? " selected" : "") + ">" + SP.esc(t.label) + " — " + SP.esc(t.note) + "</option>";
      }).join("") +
      '<option value="mix"' + (state.cards.theme === "mix" ? " selected" : "") + ">섞어서 — 여러 덱에서 고르기</option></select></label></div>" +
      '<div class="group"><p class="group-label">한 장에 몇 장</p>' +
      seg([
        { value: "four", label: "4장", sub: "잘라 쓰기" },
        { value: "two", label: "2장", sub: "아주 크게", locked: true }
      ], state.cards.layout, "cardLayout") + "</div>" +
      '<div class="action-row"><button type="button" class="btn btn-primary btn-generate" id="cardNew">' + SP.icon("spark") + "새 카드</button>" +
      '<button type="button" class="btn btn-icon" id="cardAgain" title="다른 카드">' + SP.icon("refresh") + "</button></div>" +
      '<p class="inline-note">' + SP.icon("info") + "정답이 없는 질문입니다. 절취선은 인쇄물에 함께 들어갑니다.</p>";
  }

  function controlsCare() {
    var d = state.care.data;
    var meds = d.meds.map(function (m, i) {
      return '<div class="med-row" data-med="' + i + '">' +
        '<input type="text" data-med-field="name" value="' + SP.esc(m.name) + '" placeholder="약 이름">' +
        '<input type="text" data-med-field="dose" value="' + SP.esc(m.dose) + '" placeholder="용량">' +
        '<button type="button" class="med-del" data-del="' + i + '" aria-label="이 약 지우기">×</button></div>';
    }).join("");
    return "" +
      '<div class="group"><p class="group-label">기록지 종류</p>' +
      seg([
        { value: "daily", label: "하루 기록지", sub: "한 장" },
        { value: "weekly", label: "주간 케어표", sub: "일주일", locked: true }
      ], state.care.kind, "careKind") + "</div>" +
      '<div class="group"><p class="group-label">기본 정보 <span class="hint">인쇄물에 그대로</span></p>' +
      '<label class="field"><span class="field-label">어르신 성함</span><input type="text" id="careName" value="' + SP.esc(d.name) + '" placeholder="예: 김순이"></label>' +
      '<label class="field"><span class="field-label">날짜</span><input type="date" id="careDate" value="' + SP.esc(d.date) + '"></label>' +
      '<label class="field"><span class="field-label">보호자 · 담당자</span><input type="text" id="careGiver" value="' + SP.esc(d.caregiver) + '" placeholder="예: 이정희 요양보호사"></label>' +
      '<label class="field"><span class="field-label">기관 · 가정 <em>선택</em></span><input type="text" id="careOrg" value="' + SP.esc(d.org) + '" placeholder="예: 원주 행복주간보호센터"></label></div>' +
      '<div class="group"><p class="group-label">복약 <span class="hint">최대 6가지</span></p>' +
      '<div id="medList">' + meds + "</div>" +
      '<button type="button" class="add-line" id="medAdd">+ 약 추가</button></div>' +
      '<p class="inline-note">' + SP.icon("info") + "이름과 약 이름은 이 기기에 저장되지 않습니다. 창을 닫으면 사라집니다.</p>";
  }

  function controlsColoring() {
    var active = SP.COLORING[state.color.key] || SP.COLORING.lotus;
    function grid(groupKey) {
      return SP.coloringList.filter(function (c) { return (c.group || "female") === groupKey; }).map(function (c) {
        var full = SP.COLORING[c.key];
        var locked = !full.free && !isPro();
        return '<button type="button" class="color-choice' + (c.key === active.key ? " is-active" : "") + '" data-color="' + c.key + '"' +
          (locked ? ' data-locked="1"' : "") + '>' +
          '<img class="cc-thumb" src="' + SP.esc(full.img) + '" alt="" loading="lazy">' +
          '<span class="cc-name">' + SP.esc(c.label) + '</span>' +
          '<span class="cc-note">' + SP.esc(c.note) + (locked ? " · 정식판" : "") + '</span>' +
          '</button>';
      }).join("");
    }
    return "" +
      (SP.COLOR_GROUPS || []).map(function (g) {
        return '<div class="group"><p class="group-label">' + SP.esc(g.label) + ' <span class="hint">' + SP.esc(g.note) + '</span></p>' +
          '<div class="color-grid">' + grid(g.key) + '</div></div>';
      }).join("") +
      '<div class="group"><p class="group-label">이 도안</p>' +
      '<p class="color-tip-line">' + SP.esc(active.tip || "") + '</p>' +
      (active.phrase ? '<p class="color-tip-line" style="margin-top:6px;color:var(--accent);font-weight:700">' + SP.esc(active.phrase) + '</p>' : "") + '</div>' +
      '<p class="inline-note">' + SP.icon("info") + "무료 체험판은 연꽃·국화·튤립 세 가지가 열려 있습니다. 정식판에서는 열여섯 가지 모두 ‘체험판’ 표시 없이 인쇄됩니다." +
      " 기관명을 넣으면 색칠 도안 아래에도 함께 인쇄됩니다.</p>";
  }

  function controlsProverb() {
    var theme = SP.PROVERB_THEMES[state.proverb.theme] || SP.PROVERB_THEMES.sokdam;
    var sample = theme.items.slice(0, 6).map(function (it) { return '<span class="chip chip-preview">' + SP.esc(it.a) + " …</span>"; }).join("");
    return "" +
      '<div class="group"><p class="group-label">테마 <span class="hint">' + SP.proverbThemeList.length + "가지</span></p>" +
      '<label class="field"><select id="proTheme"' + (isPro() ? "" : " disabled") + ">" + SP.proverbThemeList.map(function (t) {
        return '<option value="' + t.key + '"' + (t.key === state.proverb.theme ? " selected" : "") + ">" + SP.esc(t.label) + " — " + SP.esc(t.note) + "</option>";
      }).join("") + "</select></label>" +
      (isPro() ? '<div class="chips" style="margin-top:2px">' + sample + "</div>"
        : '<p class="inline-note" style="margin-top:-4px">' + SP.icon("info") + "체험판은 생활 속담 한 가지만 열립니다. 사자성어·우리말 표현은 정식판입니다.</p>") + "</div>" +

      '<div class="group"><p class="group-label">문제 종류</p>' +
      seg([
        { value: "fill", label: "빈칸 채우기", sub: "상자에 한 글자씩" },
        { value: "match", label: "앞뒤 잇기", sub: "줄로 이어 붙이기", locked: true }
      ], state.proverb.mode, "proMode") + "</div>" +

      '<div class="group"><p class="group-label">난이도 <span class="hint">문제 수</span></p>' +
      seg([
        { value: "gentle", label: "쉬움", sub: "6문제" },
        { value: "standard", label: "보통", sub: "8문제", locked: true },
        { value: "challenge", label: "도전", sub: "10문제", locked: true }
      ], state.proverb.level, "proLevel") + "</div>" +

      '<div class="action-row"><button type="button" class="btn btn-primary btn-generate" id="proNew">' + SP.icon("spark") + "새 문제 만들기</button>" +
      '<button type="button" class="btn btn-icon" id="proAgain" title="같은 설정으로 다른 문제">' + SP.icon("refresh") + "</button></div>" +
      '<button type="button" class="answer-toggle ' + (state.proverb.showKey ? "is-on" : "") + '" id="proKey">정답지 함께 인쇄' + (isPro() ? "" : " · 정식판") + '<span class="switch"></span></button>' +
      '<p class="inline-note">' + SP.icon("info") + "뜻을 먼저 읽어 드리고, 생각날 때까지 기다려 주세요. 틀려도 괜찮습니다.</p>";
  }

  function controlsMaze() {
    var t = SP.MAZE_THEMES[state.maze.theme] || SP.MAZE_THEMES.market;
    return "" +
      '<div class="group"><p class="group-label">출발과 도착 <span class="hint">그림 짝</span></p>' +
      '<label class="field"><select id="mazeTheme">' + SP.mazeThemeList.map(function (mt) {
        return '<option value="' + mt.key + '"' + (mt.key === state.maze.theme ? " selected" : "") + ">" + SP.esc(mt.label) + "</option>";
      }).join("") + "</select></label>" +
      '<div class="maze-route">' +
      '<span class="mr-side"><span class="mr-ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + SP.MAZE_ICONS[t.from.icon] + '</svg></span>' +
      '<span class="mr-txt"><b>출발</b>' + SP.esc(t.from.label) + '</span></span>' +
      '<span class="mr-line"></span>' +
      '<span class="mr-side to"><span class="mr-txt"><b>도착</b>' + SP.esc(t.to.label) + '</span>' +
      '<span class="mr-ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + SP.MAZE_ICONS[t.to.icon] + '</svg></span></span>' +
      '</div></div>' +

      '<div class="group"><p class="group-label">난이도 <span class="hint">칸 수</span></p>' +
      seg([
        { value: "gentle", label: "쉬움", sub: "6 × 6" },
        { value: "standard", label: "보통", sub: "9 × 9", locked: true },
        { value: "challenge", label: "도전", sub: "12 × 12", locked: true }
      ], state.maze.level, "mazeLevel") + "</div>" +

      '<div class="action-row"><button type="button" class="btn btn-primary btn-generate" id="mazeNew">' + SP.icon("spark") + "새 미로 만들기</button>" +
      '<button type="button" class="btn btn-icon" id="mazeAgain" title="다른 미로">' + SP.icon("refresh") + "</button></div>" +
      '<button type="button" class="answer-toggle ' + (state.maze.showKey ? "is-on" : "") + '" id="mazeKey">정답 길 보기 · 인쇄' + (isPro() ? "" : " · 정식판") + '<span class="switch"></span></button>' +
      '<p class="inline-note">' + SP.icon("info") + "몰입보다 ‘길을 찾는 즐거움’에 맞춰 칸을 크게 잡았습니다. 도중에 막히면 한 걸음 돌아 나오세요.</p>";
  }

  function controlsField() {
    return '<div class="group field-group"><p class="group-label">현장 맞춤 <span class="hint">인쇄물 아래에 붙습니다</span></p>' +
      seg([
        { value: "all", label: "기본", sub: "이름·날짜" },
        { value: "home", label: "재가복지", sub: "1:1 · 30분" },
        { value: "group", label: "주간보호", sub: "집단 진행" }
      ], state.field, "fieldMode") +
      '<p class="inline-note">' + SP.icon("info") +
      (state.tool === "care" ? "기록지에는 관찰 메모와 특이사항 칸이 이미 있어, 현장 칸은 붙지 않습니다."
        : state.field === "home" ? "방문요양 현장용 — 활동지 아래에 30분 진행 순서와 관찰 메모 한 줄이 붙습니다."
        : state.field === "group" ? "주간보호·요양원용 — 활동지 아래에 집단 진행 순서와 강사 팁이 붙습니다."
        : "기관에 맞춰 고르면 활동지 아래에 현장용 칸이 함께 인쇄됩니다.") + "</p></div>";
  }

  function renderControls() {
    var host = $("#controls");
    host.innerHTML = controlsField() +
      (state.tool === "wordsearch" ? controlsWordSearch()
      : state.tool === "numbers" ? controlsNumbers()
      : state.tool === "cards" ? controlsCards()
      : state.tool === "coloring" ? controlsColoring()
      : state.tool === "proverb" ? controlsProverb()
      : state.tool === "maze" ? controlsMaze()
      : controlsCare());
    bindControls();
  }

  /* ---------------- 동작 ---------------- */
  function setTool(tool) {
    state.tool = tool;
    save();
    SP.$$("#tabs .tab").forEach(function (b) { b.classList.toggle("is-active", b.dataset.tool === tool); });
    renderControls();
    if (tool === "wordsearch" && !state.ws.data) buildWordSearch();
    if (tool === "numbers" && !state.num.data) buildNumbers();
    if (tool === "cards" && !state.cards.data) buildCards();
    if (tool === "proverb" && !state.proverb.data) buildProverb();
    if (tool === "maze" && !state.maze.data) buildMaze();
    renderSheets();
  }

  function regenWordSearch() {
    state.ws.seed = SP.newSeed();
    var p = buildWordSearch();
    if (p) SP.toast("새 문제 · " + p.size + " × " + p.size + " · 낱말 " + p.placements.length + "개");
    renderControls();
    renderSheets();
  }

  function regenNumbers() {
    state.num.seed = SP.newSeed();
    buildNumbers();
    SP.toast("새 활동지를 만들었습니다");
    renderSheets();
  }

  function regenCards() {
    state.cards.seed = SP.newSeed();
    buildCards();
    SP.toast("새 카드를 골랐습니다");
    renderSheets();
  }

  function bindControls() {
    SP.$$("#controls .seg").forEach(function (el) {
      el.addEventListener("click", function (ev) {
        var b = ev.target.closest("button");
        if (!b) return;
        if (b.dataset.locked) { openLicense(); return; }
        var name = el.dataset.seg, val = b.dataset.value;
        if (name === "fieldMode") {
          state.field = val;
          SP.fieldMode = val;
          save();
          renderControls(); renderSheets();
        }
        if (name === "wsWho") {
          state.ws.who = val;
          var tl = SP.themeList.filter(function (t) { return !val || val === "all" || t.who === "all" || t.who === val; });
          if (tl.length && !tl.some(function (t) { return t.key === state.ws.theme; })) {
            state.ws.theme = tl[0].key;
            state.ws.seed = SP.newSeed();
            buildWordSearch();
          }
          save();
          renderControls(); renderSheets();
        }
        if (name === "wsLevel") {
          state.ws.level = val; state.ws.seed = SP.newSeed();
          buildWordSearch(); renderControls(); renderSheets();
        }
        if (name === "numKind") {
          state.num.kind = val; state.num.seed = SP.newSeed();
          buildNumbers(); renderControls(); renderSheets();
        }
        if (name === "numLevel") {
          state.num.level = val; state.num.seed = SP.newSeed();
          buildNumbers(); renderControls(); renderSheets();
        }
        if (name === "cardLayout") {
          state.cards.layout = val; state.cards.seed = SP.newSeed();
          buildCards(); renderControls(); renderSheets();
        }
        if (name === "careKind") {
          state.care.kind = val; renderControls(); renderSheets();
        }
        if (name === "proMode") {
          state.proverb.mode = val; state.proverb.seed = SP.newSeed();
          buildProverb(); renderControls(); renderSheets();
        }
        if (name === "proLevel") {
          state.proverb.level = val; state.proverb.seed = SP.newSeed();
          buildProverb(); renderControls(); renderSheets();
        }
        if (name === "mazeLevel") {
          state.maze.level = val; state.maze.seed = SP.newSeed();
          buildMaze(); renderControls(); renderSheets();
        }
      });
    });

    var wsTheme = $("#wsTheme");
    if (wsTheme) wsTheme.addEventListener("change", function () {
      state.ws.theme = wsTheme.value;
      state.ws.custom = false;
      state.ws.seed = SP.newSeed();
      buildWordSearch(); renderControls(); renderSheets();
    });

    var wsTitle = $("#wsTitle");
    if (wsTitle) wsTitle.addEventListener("input", SP.debounce(function () {
      state.ws.title = wsTitle.value.trim();
      if (state.ws.data) {
        var theme = SP.THEMES[state.ws.theme] || SP.THEMES.market;
        state.ws.data.title = state.ws.title || (state.ws.custom ? "우리 기관 낱말찾기" : theme.label + " 낱말찾기");
      }
      renderSheets(false);
    }, 200));

    var wsCustom = $("#wsCustom");
    if (wsCustom) wsCustom.addEventListener("change", function () {
      if (wsCustom.checked && !requirePro()) { wsCustom.checked = false; return; }
      state.ws.custom = wsCustom.checked;
      if (!$("#wsCustomWrap")) return;
      $("#wsCustomWrap").hidden = !state.ws.custom;
      if (state.ws.custom) { $("#wsWords").focus(); }
      state.ws.seed = SP.newSeed();
      buildWordSearch(); renderSheets();
    });

    var wsWords = $("#wsWords");
    if (wsWords) wsWords.addEventListener("input", SP.debounce(function () {
      state.ws.words = wsWords.value;
      state.ws.seed = SP.newSeed();
      buildWordSearch();
      var err = $("#wsError");
      if (err) {
        err.textContent = state.ws.error;
        err.hidden = !state.ws.error;
      }
      renderSheets(false);
    }, 450));

    var wsNew = $("#wsNew"); if (wsNew) wsNew.addEventListener("click", regenWordSearch);
    var wsAgain = $("#wsAgain"); if (wsAgain) wsAgain.addEventListener("click", regenWordSearch);
    var wsKey = $("#wsKey"); if (wsKey) wsKey.addEventListener("click", function () {
      state.ws.showKey = !state.ws.showKey;
      wsKey.classList.toggle("is-on", state.ws.showKey);
      renderSheets();
      if (state.ws.showKey) SP.toast("정답지를 뒤에 붙였습니다 · 두 장을 함께 인쇄하세요");
    });

    var numNew = $("#numNew"); if (numNew) numNew.addEventListener("click", regenNumbers);
    var numAgain = $("#numAgain"); if (numAgain) numAgain.addEventListener("click", regenNumbers);
    var numKey = $("#numKey"); if (numKey) numKey.addEventListener("click", function () {
      state.num.showKey = !state.num.showKey;
      numKey.classList.toggle("is-on", state.num.showKey);
      renderSheets();
    });
    var numMode = $("#numMode");
    if (numMode) numMode.addEventListener("change", function () {
      state.num.mode = numMode.value;
      state.num.seed = SP.newSeed();
      buildNumbers(); renderSheets();
    });

    SP.$$("#controls .color-choice").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.locked) { openLicense(); return; }
        state.color.key = b.dataset.color;
        renderControls();
        renderSheets();
      });
    });

    var cardTheme = $("#cardTheme");
    if (cardTheme) cardTheme.addEventListener("change", function () {
      state.cards.theme = cardTheme.value;
      state.cards.seed = SP.newSeed();
      buildCards(); renderSheets();
    });
    var cardNew = $("#cardNew"); if (cardNew) cardNew.addEventListener("click", regenCards);
    var cardAgain = $("#cardAgain"); if (cardAgain) cardAgain.addEventListener("click", regenCards);

    /* 속담 · 문해 */
    var proTheme = $("#proTheme");
    if (proTheme) proTheme.addEventListener("change", function () {
      state.proverb.theme = proTheme.value;
      state.proverb.seed = SP.newSeed();
      buildProverb(); renderControls(); renderSheets();
    });
    function regenProverb() {
      state.proverb.seed = SP.newSeed();
      buildProverb(); renderSheets();
      SP.toast("새 문제 · " + (state.proverb.data ? state.proverb.data.items.length + "개" : ""));
    }
    var proNew = $("#proNew"); if (proNew) proNew.addEventListener("click", regenProverb);
    var proAgain = $("#proAgain"); if (proAgain) proAgain.addEventListener("click", regenProverb);
    var proKey = $("#proKey"); if (proKey) proKey.addEventListener("click", function (ev) {
      if (!isPro()) { requirePro(ev); return; }
      state.proverb.showKey = !state.proverb.showKey;
      proKey.classList.toggle("is-on", state.proverb.showKey);
      renderSheets();
      if (state.proverb.showKey) SP.toast("정답지를 뒤에 붙였습니다 · 두 장을 함께 인쇄하세요");
    });

    /* 미로 찾기 */
    var mazeTheme = $("#mazeTheme");
    if (mazeTheme) mazeTheme.addEventListener("change", function () {
      state.maze.theme = mazeTheme.value;
      state.maze.seed = SP.newSeed();
      buildMaze(); renderControls(); renderSheets();
    });
    function regenMaze() {
      state.maze.seed = SP.newSeed();
      buildMaze(); renderSheets();
      SP.toast("새 미로 · " + (state.maze.data ? state.maze.data.size + " × " + state.maze.data.size : ""));
    }
    var mazeNew = $("#mazeNew"); if (mazeNew) mazeNew.addEventListener("click", regenMaze);
    var mazeAgain = $("#mazeAgain"); if (mazeAgain) mazeAgain.addEventListener("click", regenMaze);
    var mazeKey = $("#mazeKey"); if (mazeKey) mazeKey.addEventListener("click", function (ev) {
      if (!isPro()) { requirePro(ev); return; }
      state.maze.showKey = !state.maze.showKey;
      mazeKey.classList.toggle("is-on", state.maze.showKey);
      renderSheets();
      if (state.maze.showKey) SP.toast("정답 경로를 뒤에 붙였습니다");
    });

    /* 케어 기록지 — 입력하는 대로 종이에 반영 */
    var careName = $("#careName"); if (careName) careName.addEventListener("input", function () { state.care.data.name = careName.value; renderSheets(false); });
    var careDate = $("#careDate"); if (careDate) careDate.addEventListener("change", function () { state.care.data.date = careDate.value; renderSheets(false); });
    var careGiver = $("#careGiver"); if (careGiver) careGiver.addEventListener("input", function () { state.care.data.caregiver = careGiver.value; renderSheets(false); });
    var careOrg = $("#careOrg"); if (careOrg) careOrg.addEventListener("input", function () { state.care.data.org = careOrg.value; renderSheets(false); });

    var medList = $("#medList");
    if (medList) {
      medList.addEventListener("input", function (ev) {
        var input = ev.target.closest("input[data-med-field]");
        if (!input) return;
        var row = input.closest("[data-med]");
        state.care.data.meds[+row.dataset.med][input.dataset.medField] = input.value;
        renderSheets(false);
      });
      medList.addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-del]");
        if (!b) return;
        state.care.data.meds.splice(+b.dataset.del, 1);
        if (!state.care.data.meds.length) state.care.data.meds.push({ name: "", dose: "" });
        renderControls(); renderSheets(false);
      });
    }
    var medAdd = $("#medAdd");
    if (medAdd) medAdd.addEventListener("click", function () {
      if (state.care.data.meds.length >= 6) { SP.toast("기록지에는 약 여섯 가지까지 들어갑니다"); return; }
      state.care.data.meds.push({ name: "", dose: "" });
      renderControls(); renderSheets(false);
    });
  }

  /* ---------------- 라이선스 ---------------- */
  var modal = $("#licenseModal");
  function openLicense() {
    modal.hidden = false;
    var rec = SP.license.get();
    $("#licenseForm").hidden = !!rec;
    $("#licenseDone").hidden = !rec;
    if (rec) {
      $("#licenseDoneName").textContent = "사용처: " + (rec.name || "이 기기") + " · " + rec.key;
    } else {
      setTimeout(function () { $("#licenseKey").focus(); }, 60);
    }
  }
  function closeLicense() { modal.hidden = true; $("#licenseError").hidden = true; }

  function applyLicense() {
    var rec = SP.license.get();
    state.pro = !!rec && SP.license.check(rec.key);
    state.license = rec;
    var chip = $("#licenseChip");
    chip.classList.toggle("is-pro", state.pro);
    $("#licenseChipText").textContent = state.pro ? "정식판 · " + (rec.name || "등록됨") : "체험판";
    if (!state.pro) {
      if (state.ws.level === "challenge") state.ws.level = "gentle";
      if (state.num.level === "standard") state.num.level = "gentle";
      if (state.cards.layout === "two") state.cards.layout = "four";
      if (state.care.kind === "weekly") state.care.kind = "daily";
      if (state.proverb.theme !== "sokdam") state.proverb.theme = "sokdam";
      if (state.proverb.mode !== "fill") state.proverb.mode = "fill";
      if (state.proverb.level !== "gentle") state.proverb.level = "gentle";
      state.proverb.showKey = false;
      if (state.maze.level !== "gentle") state.maze.level = "gentle";
      state.maze.showKey = false;
      var cur = SP.COLORING[state.color.key];
      if (cur && !cur.free) state.color.key = "lotus";
    }
    /* 기관명 인쇄는 정식판에서만 */
    SP.orgName = state.pro ? (state.org || "") : "";
    /* 체험판으로 돌아가면 열려 있던 문제도 체험 범위로 다시 만듭니다. */
    if (state.proverb.data) buildProverb();
    if (state.maze.data) buildMaze();
    renderSheets(false);
  }

  function submitLicense() {
    var raw = $("#licenseKey").value;
    var name = $("#licenseName").value.trim();
    var err = $("#licenseError");
    if (!SP.license.check(raw)) {
      err.textContent = "키가 맞지 않습니다. EDU-로 시작하는 16자리인지 확인해 주세요.";
      err.hidden = false;
      return;
    }
    SP.license.set(raw, name);
    closeLicense();
    applyLicense();
    renderControls();
    renderSheets(false);
    SP.toast("정식판이 열렸습니다 · 이제 체험판 표시 없이 인쇄됩니다");
  }

  function bindLicense() {
    $("#licenseChip").addEventListener("click", openLicense);
    $("#licenseClose").addEventListener("click", closeLicense);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeLicense(); });
    $("#licenseSubmit").addEventListener("click", submitLicense);
    $("#licenseKey").addEventListener("keydown", function (e) { if (e.key === "Enter") submitLicense(); });
    $("#licenseRemove").addEventListener("click", function () {
      SP.license.clear(); closeLicense(); applyLicense(); renderControls(); SP.toast("이 기기에서 라이선스를 해제했습니다");
    });
  }

  /* ---------------- 용지 · 확대 · 인쇄 ---------------- */
  function setPaper(paper) {
    state.paper = paper;
    save();
    document.body.setAttribute("data-paper", paper);
    var root = document.documentElement;
    root.style.setProperty("--sheet-w", paper === "a4" ? "210mm" : "8.5in");
    root.style.setProperty("--sheet-h", paper === "a4" ? "297mm" : "11in");
    var rule = document.getElementById("pageRule");
    if (!rule) {
      rule = document.createElement("style");
      rule.id = "pageRule";
      document.head.appendChild(rule);
    }
    rule.textContent = "@page { size: " + (paper === "a4" ? "210mm 297mm" : "8.5in 11in") + "; margin: 0; }";
    SP.$$("[data-paper]").forEach(function (b) { b.classList.toggle("is-active", b.dataset.paper === paper); });
    fitZoom();
  }

  function fitZoom() {
    var scroll = $("#stageScroll");
    var avail = scroll.clientWidth - 64;
    var sheetPx = (state.paper === "a4" ? 210 : 215.9) * 96 / 25.4;
    var fit = Math.min(1, avail / sheetPx);
    state.zoom = state.zoom && state.zoom <= fit ? state.zoom : fit;
    applyZoom();
  }
  function applyZoom() {
    document.documentElement.style.setProperty("--zoom", (state.zoom || 1).toFixed(3));
    $("#zoomLabel").textContent = Math.round((state.zoom || 1) * 100) + "%";
  }

  function printNow() {
    SP.toast("인쇄 창에서 ‘PDF로 저장’을 고르시면 파일로도 남길 수 있습니다");
    setTimeout(function () { window.print(); }, 140);
  }

  /* ---------------- 시작 ---------------- */
  function boot() {
    loadPrefs();
    if (!localStorage.getItem("seniorprint.prefs")) {
      /* 처음 온 분께는 이번 달 절기 낱말로 시작합니다. */
      state.ws.theme = SP.monthKey(new Date().getMonth() + 1);
    }
    SP.orgName = state.org || "";
    SP.fieldMode = state.field || "all";
    bindLicense();
    applyLicense();
    SP.$$("[data-paper]").forEach(function (b) {
      b.addEventListener("click", function () { setPaper(b.dataset.paper); });
    });
    SP.$$("#tabs .tab").forEach(function (b) {
      b.addEventListener("click", function () { setTool(b.dataset.tool); });
    });
    $("#printTop").addEventListener("click", printNow);

    var orgInput = $("#orgName");
    if (orgInput) {
      orgInput.value = state.org || "";
      orgInput.addEventListener("input", SP.debounce(function () {
        state.org = orgInput.value.trim();
        SP.orgName = isPro() ? state.org : "";
        save();
        renderSheets(false);
      }, 200));
    }
    $("#zoomIn").addEventListener("click", function () { state.zoom = Math.min(1.4, (state.zoom || 1) + 0.1); applyZoom(); });
    $("#zoomOut").addEventListener("click", function () { state.zoom = Math.max(0.35, (state.zoom || 1) - 0.1); applyZoom(); });
    window.addEventListener("resize", SP.debounce(function () { state.zoom = null; fitZoom(); }, 150));

    setPaper(state.paper === "letter" ? "letter" : "a4");
    buildWordSearch();
    setTool(state.tool);
    renderSheets(false);
    setTimeout(fitZoom, 30);
  }

  window.SP_APP = { state: state, renderSheets: renderSheets, buildWordSearch: buildWordSearch, buildNumbers: buildNumbers, buildCards: buildCards, setTool: setTool };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
