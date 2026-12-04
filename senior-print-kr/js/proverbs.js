/* 속담 · 문해 — 속담 빈칸 채우기 / 앞뒤 속담 잇기.
   · 테마 세 가지: 생활 속담 · 사자성어 · 우리말 표현
   · 난이도 세 단계: 쉬움(6) · 보통(8) · 도전(10)
   · 앞부분(a)과 뒷부분(b)을 나누어 두고, 문제에 맞게 상자·보기로 바꿉니다.
   · 만든 뒤 verifyProverb()로 상자 수와 답이 어긋나지 않는지 대조합니다. */
(function () {
  var SP = (window.SP = window.SP || {});

  var R1 = 1, R2 = 2, R3 = 3; /* 1 쉬움 · 2 보통 · 3 도전 */

  SP.PROVERB_THEMES = {
    sokdam: {
      label: "생활 속담",
      note: "입에 붙은 옛말",
      items: [
        { a: "가는 말이", b: "고와야 오는 말이 곱다", mean: "말을 곱게 해야 대접도 곱다", rank: R2 },
        { a: "티끌 모아", b: "태산", mean: "작은 것도 모으면 커진다", rank: R1 },
        { a: "시작이", b: "반이다", mean: "일단 시작하면 절반은 이룬 것", rank: R1 },
        { a: "소 잃고", b: "외양간 고친다", mean: "일이 틀어진 뒤에야 손을 쓴다", rank: R2 },
        { a: "백지장도", b: "맞들면 낫다", mean: "둘이 힘을 합치면 쉽다", rank: R1 },
        { a: "급할수록", b: "돌아가라", mean: "서두를수록 한 걸음 물러서라", rank: R2 },
        { a: "세 살 버릇", b: "여든까지 간다", mean: "어릴 적 버릇은 늙어서도 남는다", rank: R1 },
        { a: "우물 안", b: "개구리", mean: "넓은 세상을 모르는 사람", rank: R1 },
        { a: "고생 끝에", b: "낙이 온다", mean: "힘든 뒤에 좋은 날이 온다", rank: R2 },
        { a: "남의 떡이", b: "커 보인다", mean: "남의 것은 더 좋아 보인다", rank: R1 },
        { a: "원숭이도", b: "나무에서 떨어진다", mean: "누구나 한 번은 실수한다", rank: R2 },
        { a: "열 번 찍어", b: "안 넘어가는 나무 없다", mean: "꾸준히 하면 반드시 이룬다", rank: R3 },
        { a: "발 없는 말이", b: "천 리 간다", mean: "소문은 아주 빨리 퍼진다", rank: R3 },
        { a: "낮말은 새가 듣고", b: "밤말은 쥐가 듣는다", mean: "말은 어디서든 새어 나간다", rank: R3 },
        { a: "하룻강아지", b: "범 무서운 줄 모른다", mean: "철없이 덤비는 사람", rank: R3 },
        { a: "등잔 밑이", b: "어둡다", mean: "가까운 곳의 일을 모른다", rank: R2 },
        { a: "빈 수레가", b: "요란하다", mean: "실속 없는 사람이 떠든다", rank: R2 },
        { a: "말 한마디에", b: "천 냥 빚 갚는다", mean: "말을 잘하면 큰 이익이 된다", rank: R3 },
        { a: "다 된 밥에", b: "재 뿌리기", mean: "잘되어 가는 일을 망친다", rank: R3 },
        { a: "쥐구멍에도", b: "볕 들 날 있다", mean: "어려워도 좋은 날이 온다", rank: R2 },
        { a: "첫술에", b: "배부르랴", mean: "한 번에 다 이루어지지 않는다", rank: R2 },
        { a: "가재는", b: "게 편", mean: "비슷한 처지끼리 편을 든다", rank: R2 },
        { a: "돌다리도", b: "두들겨 보고 건너라", mean: "안전해 보여도 확인하고 하라", rank: R3 },
        { a: "아니 땐 굴뚝에", b: "연기 날까", mean: "원인 없이 일이 생기지 않는다", rank: R3 },
        { a: "열 번 듣는 것보다", b: "한 번 보는 것이 낫다", mean: "듣기보다 직접 보는 게 낫다", rank: R3 },
        { a: "송충이는", b: "솔잎을 먹어야 한다", mean: "제 분수를 지켜야 한다", rank: R3 }
      ]
    },
    saju: {
      label: "사자성어",
      note: "네 글자 뜻",
      items: [
        { a: "새옹지", b: "마", mean: "화가 복이 되고 복이 화가 된다", rank: R2 },
        { a: "우공이", b: "산", mean: "꾸준히 하면 반드시 이룬다", rank: R1 },
        { a: "온고지", b: "신", mean: "옛것을 익혀 새것을 안다", rank: R2 },
        { a: "과유불", b: "급", mean: "지나침은 모자람과 같다", rank: R1 },
        { a: "일석이", b: "조", mean: "하나로 둘을 얻는다", rank: R1 },
        { a: "청출어", b: "람", mean: "제자가 스승보다 낫다", rank: R3 },
        { a: "다다익", b: "선", mean: "많을수록 좋다", rank: R2 },
        { a: "유비무", b: "환", mean: "미리 준비하면 걱정이 없다", rank: R2 },
        { a: "금상첨", b: "화", mean: "좋은 일에 더 좋은 일이 겹친다", rank: R2 },
        { a: "사면초", b: "가", mean: "사방이 막혀 도리가 없다", rank: R3 },
        { a: "오십보백", b: "보", mean: "조금 도망친 것과 많이 도망친 것", rank: R3 },
        { a: "작심삼", b: "일", mean: "결심이 사흘을 넘기지 못한다", rank: R2 },
        { a: "동고동", b: "락", mean: "어려움도 기쁨도 함께한다", rank: R2 },
        { a: "이심전", b: "심", mean: "말하지 않아도 마음이 통한다", rank: R3 },
        { a: "수주대", b: "토", mean: "나무를 지키며 토끼를 기다린다", rank: R3 },
        { a: "막상막", b: "하", mean: "실력이 비슷비슷하다", rank: R3 },
        { a: "자화자", b: "찬", mean: "스스로 칭찬한다", rank: R2 },
        { a: "무소불", b: "위", mean: "못 할 것이 없다", rank: R3 },
        { a: "안하무", b: "인", mean: "남을 얕보고 거만하다", rank: R3 },
        { a: "호가호", b: "위", mean: "남의 권세를 빌려 뽐낸다", rank: R3 },
        { a: "배은망", b: "덕", mean: "은혜를 저버린다", rank: R3 },
        { a: "적반하", b: "장", mean: "잘못한 사람이 도리어 화낸다", rank: R3 },
        { a: "속수무", b: "책", mean: "어찌할 도리가 없다", rank: R3 },
        { a: "일취월", b: "장", mean: "나날이 자라고 발전한다", rank: R3 },
        { a: "노심초", b: "사", mean: "몹시 애를 태운다", rank: R2 },
        { a: "대기만", b: "성", mean: "크게 될 사람은 늦게 이룬다", rank: R2 }
      ]
    },
    urimal: {
      label: "우리말 표현",
      note: "관용구와 비유",
      items: [
        { a: "발이", b: "넓다", mean: "아는 사람이 많다", rank: R1 },
        { a: "손이", b: "크다", mean: "씀씀이가 넉넉하다", rank: R1 },
        { a: "입이", b: "무겁다", mean: "말을 함부로 옮기지 않는다", rank: R1 },
        { a: "귀가", b: "얇다", mean: "남의 말을 쉽게 믿는다", rank: R1 },
        { a: "눈코 뜰 새", b: "없다", mean: "몹시 바쁘다", rank: R2 },
        { a: "간이", b: "크다", mean: "겁이 없고 대담하다", rank: R2 },
        { a: "배꼽이", b: "빠지다", mean: "너무 웃겨서 배가 아프다", rank: R1 },
        { a: "미역국을", b: "먹다", mean: "시험에 떨어지다", rank: R2 },
        { a: "누워서 떡", b: "먹기", mean: "아주 쉬운 일", rank: R1 },
        { a: "식은 죽", b: "먹기", mean: "아주 쉬운 일", rank: R2 },
        { a: "하늘의 별", b: "따기", mean: "이루기 아주 어렵다", rank: R2 },
        { a: "손에 땀을", b: "쥐다", mean: "마음을 졸이며 지켜본다", rank: R2 },
        { a: "꿀 먹은", b: "벙어리", mean: "말을 못 하고 있는 사람", rank: R2 },
        { a: "뒤통수를", b: "치다", mean: "믿던 사람에게 배신당하다", rank: R3 },
        { a: "어깨가", b: "무겁다", mean: "맡은 책임이 크다", rank: R2 },
        { a: "콧대가", b: "높다", mean: "잘난 체하고 거만하다", rank: R3 },
        { a: "김칫국을", b: "마시다", mean: "겁부터 내고 앞서 걱정한다", rank: R3 },
        { a: "이를", b: "갈다", mean: "꼭 갚겠다고 벼르다", rank: R3 },
        { a: "발을", b: "씻다", mean: "하던 일이나 관계를 끊다", rank: R3 },
        { a: "오리발을", b: "내밀다", mean: "잘못을 모른다고 잡아뗀다", rank: R3 },
        { a: "밥값을", b: "하다", mean: "제 몫을 제대로 해내다", rank: R2 },
        { a: "발등에 불이", b: "떨어졌다", mean: "일이 몹시 급해졌다", rank: R2 },
        { a: "눈썰미가", b: "좋다", mean: "한 번 보고도 잘 익힌다", rank: R2 },
        { a: "간담이", b: "서늘하다", mean: "몹시 놀라고 두렵다", rank: R3 },
        { a: "손꼽아", b: "기다리다", mean: "몹시 기다리다", rank: R2 },
        { a: "발목을", b: "잡히다", mean: "일이 막혀 나아가지 못하다", rank: R3 }
      ]
    }
  };

  SP.proverbThemeList = Object.keys(SP.PROVERB_THEMES).map(function (k) {
    return { key: k, label: SP.PROVERB_THEMES[k].label, note: SP.PROVERB_THEMES[k].note, count: SP.PROVERB_THEMES[k].items.length };
  });

  SP.PROVERB_LEVELS = {
    gentle: { key: "gentle", label: "쉬움", count: 6, note: "익숙한 속담" },
    standard: { key: "standard", label: "보통", count: 8, note: "조금 더 넓게" },
    challenge: { key: "challenge", label: "도전", count: 10, note: "긴 속담까지" }
  };

  SP.PROVERB_MODES = {
    fill: { key: "fill", label: "빈칸 채우기", note: "뒷부분을 상자에" },
    match: { key: "match", label: "앞뒤 잇기", note: "줄로 이어 붙이기" }
  };

  function syllables(word) {
    return String(word).replace(/\s+/g, "").split("");
  }

  /* 같은 테마 안에서 난이도에 맞는 문제를 골라 섞습니다. */
  function pickItems(theme, level, count, rng) {
    var pool = theme.items.slice();
    var limit = level === "gentle" ? 1 : level === "standard" ? 2 : 3;
    var sweet = pool.filter(function (it) { return it.rank <= limit; });
    var harder = pool.filter(function (it) { return it.rank > limit; });
    var picked = SP.shuffle(sweet, rng);
    if (picked.length < count) picked = picked.concat(SP.shuffle(harder, rng));
    return picked.slice(0, count);
  }

  SP.buildProverb = function (opts) {
    opts = opts || {};
    var seed = opts.seed || SP.newSeed();
    var rng = SP.rng(seed);
    var themeKey = SP.PROVERB_THEMES[opts.theme] ? opts.theme : "sokdam";
    var theme = SP.PROVERB_THEMES[themeKey];
    var level = SP.PROVERB_LEVELS[opts.level] ? opts.level : "gentle";
    var mode = opts.mode === "match" ? "match" : "fill";
    var count = SP.PROVERB_LEVELS[level].count;

    var picked = pickItems(theme, level, count, rng);

    var items = picked.map(function (it, i) {
      return {
        index: i + 1,
        front: it.a,
        answer: it.b,
        mean: it.mean,
        blanks: syllables(it.b).map(function (ch) { return ch; })
      };
    });

    /* 잇기 문제는 오른쪽 보기를 섞어 번호를 매깁니다. */
    var right = [];
    if (mode === "match") {
      right = SP.shuffle(items.map(function (it) { return { answer: it.answer, index: it.index }; }), rng);
      right.forEach(function (r, i) { r.tag = "가나다라마바사아자차카타파하"[i] || String(i + 1); });
      items.forEach(function (it) {
        var found = right.filter(function (r) { return r.index === it.index; })[0];
        it.tag = found ? found.tag : "";
        it.leftTag = "가나다라마바사아자차카타파하"[it.index - 1] || String(it.index);
      });
    }

    return {
      kind: "proverb",
      theme: themeKey,
      themeLabel: theme.label,
      themeNote: theme.note,
      mode: mode,
      level: level,
      levelLabel: SP.PROVERB_LEVELS[level].label,
      seed: seed,
      items: items,
      right: right,
      title: opts.title || (theme.label + (mode === "match" ? " 앞뒤 잇기" : " 빈칸 채우기")),
      kicker: theme.label + " · " + SP.PROVERB_LEVELS[level].label
    };
  };

  /* 스스로 대조합니다. 문제가 없으면 빈 배열. */
  SP.verifyProverb = function (d) {
    var out = [];
    if (!d || !d.items || !d.items.length) return ["문제 없음"];
    d.items.forEach(function (it) {
      if (!it.front || !it.answer) out.push("빈 문제: " + it.index);
      if (it.blanks.length !== syllables(it.answer).length) out.push("상자 수 어긋남: " + it.front);
      if (it.blanks.join("") !== syllables(it.answer).join("")) out.push("답 어긋남: " + it.front);
    });
    if (d.mode === "match") {
      if (d.right.length !== d.items.length) out.push("보기 수 어긋남");
      var tags = {};
      d.right.forEach(function (r) {
        if (tags[r.tag]) out.push("같은 번호: " + r.tag);
        tags[r.tag] = 1;
      });
    }
    return out;
  };
})();
