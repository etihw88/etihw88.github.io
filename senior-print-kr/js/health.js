/* 건강 관리 색칠 도안 — 어르신이 매일 챙기는 네 가지 습관을 그림으로.
   ① 물 한 잔  ② 아침 스트레칭  ③ 공원 산책  ④ 약과 건강식
   굵은 선(2.2)과 넓은 면, 닫힌 도형만 써서 색을 채우기 쉽게 그렸습니다.
   그림은 모두 이 파일 안에 있으며 바깥 파일을 불러오지 않습니다. */
(function () {
  var SP = (window.SP = window.SP || {});
  if (!SP.COLORING) return;

  var OPEN = '<g fill="none" stroke="#141414" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">';
  var CLOSE = "</g>";

  function svg(label, inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="' + label +
      ' 색칠 도안" class="color-svg">' + OPEN + inner + CLOSE + "</svg>";
  }

  var water =
    /* 탁자 */
    '<path d="M 5 106 Q 15 104.6 25 106 Q 35 107.4 45 106 Q 55 104.6 65 106 Q 75 107.4 85 106 Q 95 104.6 105 106 Q 110 106.6 115 106"/>' +
    /* 유리컵 */
    '<path d="M 46 38 H 76 L 73 97 Q 72.6 101 68.6 101 H 53.4 Q 49.4 101 49 97 Z"/>' +
    '<path d="M 47.4 60 Q 51.5 56.6 55.5 60 Q 59.5 63.4 63.5 60 Q 67.5 56.6 71.6 60 Q 73.4 61.4 74.6 60" stroke-width="1.6"/>' +
    '<circle cx="57" cy="76" r="2.2" stroke-width="1.4"/>' +
    '<circle cx="65" cy="86" r="1.7" stroke-width="1.4"/>' +
    /* 물방울 */
    '<path d="M 61 12 C 65 17 66.5 19.5 66.5 22 A 5.5 5.5 0 0 1 55.5 22 C 55.5 19.5 57 17 61 12 Z"/>' +
    /* 레몬 단면 */
    '<circle cx="23" cy="88" r="13"/>' +
    '<circle cx="23" cy="88" r="9.4" stroke-width="1.4"/>' +
    '<path d="M 23 78.6 V 97.4 M 13.6 88 H 32.4 M 16.4 81.4 L 29.6 94.6 M 29.6 81.4 L 16.4 94.6" stroke-width="1.3"/>' +
    /* 물병 */
    '<ellipse cx="97" cy="54" rx="9.5" ry="2.6"/>' +
    '<path d="M 87.5 54 C 84 66 84 88 88 100 H 106 C 110 88 110 66 106.5 54"/>' +
    '<path d="M 87.5 54 L 83.5 49.4 L 88.6 48" stroke-width="1.8"/>' +
    '<path d="M 106.5 64 C 114 66 114 86 105.4 88" stroke-width="1.8"/>' +
    '<path d="M 88 80 Q 97 76 106 80" stroke-width="1.4"/>';

  var stretch =
    /* 해 */
    '<circle cx="99" cy="21" r="8.4"/>' +
    '<path d="M 99 6 V 10 M 99 32 V 36 M 84 21 H 88 M 110 21 H 114 M 88.4 10.4 L 91.2 13.2 M 106.8 28.8 L 109.6 31.6 M 109.6 10.4 L 106.8 13.2 M 91.2 28.8 L 88.4 31.6" stroke-width="1.8"/>' +
    /* 사람 — 두 팔을 위로 */
    '<circle cx="58" cy="26" r="8.6"/>' +
    '<path d="M 58 34.6 V 68"/>' +
    '<path d="M 58 43 L 41 22.5 M 58 43 L 75 22.5"/>' +
    '<circle cx="40.6" cy="21.4" r="2.6"/>' +
    '<circle cx="75.4" cy="21.4" r="2.6"/>' +
    '<path d="M 58 68 L 48 94 M 58 68 L 68 94"/>' +
    '<path d="M 48 94 L 41.6 95.6 M 68 94 L 74.4 95.6"/>' +
    /* 바닥 */
    '<path d="M 10 98 Q 30 96.4 50 98 Q 70 99.6 90 98 Q 100 97.2 110 98"/>' +
    /* 화분 */
    '<path d="M 90 96 L 94 78 H 108 L 112 96 Z"/>' +
    '<path d="M 101 78 V 64"/>' +
    '<path d="M 101 70 C 94 70 90 64 91 59 C 96 58 101 63 101 70 Z" stroke-width="1.8"/>' +
    '<path d="M 101 66 C 108 66 112 60 111 55 C 106 54 101 59 101 66 Z" stroke-width="1.8"/>';

  var walk =
    /* 해와 구름 */
    '<circle cx="101" cy="20" r="8"/>' +
    '<path d="M 101 6 V 9.4 M 101 30.6 V 34 M 87 20 H 90.4 M 111.6 20 H 115" stroke-width="1.8"/>' +
    '<path d="M 46 20 Q 46 12 54 12 Q 59 12 61 17 Q 68 17 68 24 Q 68 30 61 30 H 49 Q 42 30 42 25 Q 42 20.6 46 20 Z" stroke-width="1.8"/>' +
    /* 새 */
    '<path d="M 74 30 Q 78 25.4 82 30 Q 86 25.4 90 30" stroke-width="1.8"/>' +
    /* 큰 나무 */
    '<path d="M 22 96 V 62"/>' +
    '<path d="M 22 74 L 13 66 M 22 70 L 31 62" stroke-width="1.8"/>' +
    '<path d="M 22 62 C 31 62 38 55 38 46 C 38 37 31 31 22 31 C 13 31 6 37 6 46 C 6 55 13 62 22 62 Z"/>' +
    /* 벤치 */
    '<path d="M 38 82 H 66"/>' +
    '<path d="M 40 82 V 71 H 64 V 82"/>' +
    '<path d="M 43 82 V 93 M 61 82 V 93" stroke-width="1.8"/>' +
    /* 걷는 사람 */
    '<circle cx="84" cy="40" r="6.8"/>' +
    '<path d="M 84 46.8 V 68"/>' +
    '<path d="M 84 52 L 76 60 M 84 52 L 92 58"/>' +
    '<path d="M 84 68 L 77 86 M 84 68 L 91 84"/>' +
    '<path d="M 92 58 V 92" stroke-width="1.6"/>' +
    /* 덤불과 들꽃 */
    '<path d="M 100 96 C 96 96 93 92 94 88 C 98 87 102 90 102 94"/>' +
    '<path d="M 102 94 C 106 88 111 87 114 90 C 113 95 108 97 102 96"/>' +
    '<path d="M 106 96 V 88" stroke-width="1.4"/>' +
    /* 길 */
    '<circle cx="77" cy="86" r="1.4" fill="#141414" stroke="none"/>' +
    '<circle cx="91" cy="84" r="1.4" fill="#141414" stroke="none"/>' +
    '<path d="M 6 98 Q 26 96.4 46 98 Q 66 99.6 86 98 Q 100 97 114 98"/>';

  var medicine =
    /* 벽걸이 달력 */
    '<path d="M 74 18 H 106 Q 109 18 109 21 V 50 Q 109 53 106 53 H 74 Q 71 53 71 50 V 21 Q 71 18 74 18 Z"/>' +
    '<path d="M 71 27 H 109"/>' +
    '<path d="M 80 12 V 20 M 100 12 V 20" stroke-width="1.8"/>' +
    '<circle cx="78" cy="34" r="1.6" stroke-width="1.4"/>' +
    '<circle cx="90" cy="34" r="1.6" stroke-width="1.4"/>' +
    '<circle cx="102" cy="34" r="1.6" stroke-width="1.4"/>' +
    '<circle cx="78" cy="44" r="1.6" stroke-width="1.4"/>' +
    '<circle cx="90" cy="44" r="1.6" stroke-width="1.4"/>' +
    '<circle cx="102" cy="44" r="1.6" stroke-width="1.4"/>' +
    /* 약통 (3칸 × 2줄) */
    '<path d="M 13 56 H 51 Q 54 56 54 59 V 97 Q 54 100 51 100 H 13 Q 10 100 10 97 V 59 Q 10 56 13 56 Z"/>' +
    '<path d="M 24.6 56 V 100 M 39.4 56 V 100 M 10 78 H 54" stroke-width="1.6"/>' +
    '<circle cx="17.2" cy="67" r="3.2"/>' +
    '<circle cx="32" cy="67" r="3.2"/>' +
    '<circle cx="46.8" cy="67" r="3.2"/>' +
    '<circle cx="17.2" cy="89" r="3.2"/>' +
    '<circle cx="32" cy="89" r="3.2"/>' +
    '<circle cx="46.8" cy="89" r="3.2"/>' +
    /* 물컵 */
    '<path d="M 64 66 H 82 L 79.6 100 H 66.4 Z"/>' +
    '<path d="M 65.4 78 Q 69 75.4 72 78 Q 75 80.6 78.6 78" stroke-width="1.5"/>' +
    /* 탁자 */
    '<path d="M 5 102 Q 15 100.6 25 102 Q 35 103.4 45 102 Q 55 100.6 65 102 Q 75 103.4 85 102 Q 95 100.6 105 102 Q 110 102.6 115 102"/>' +
    /* 사과와 잎 */
    '<circle cx="90" cy="92" r="8"/>' +
    '<path d="M 90 84 V 78.4" stroke-width="1.8"/>' +
    '<path d="M 90 79.6 C 93.2 77.6 96.6 78.6 98 80.4 C 95.4 83 91.8 82 90 79.6 Z" stroke-width="1.5"/>' +
    /* 상추 잎 */
    '<path d="M 108 100 C 102 98 101 91 105 87 C 110 89 113 95 111 100 Z" stroke-width="1.6"/>' +
    '<path d="M 111 100 C 112 93 117 89 121 90 C 122 96 117 101 111 100 Z" stroke-width="1.6"/>';

  var HEALTH = {
    water: {
      label: "물 한 잔 마시기",
      note: "하루 물 여섯 잔",
      tip: "컵과 물병, 레몬을 서로 다른 색으로 칠해 보세요",
      phrase: "매일 물 한 잔, 몸이 가볍습니다",
      svg: svg("물 한 잔 마시기", water)
    },
    stretch: {
      label: "아침 스트레칭",
      note: "팔을 쭉 펴고",
      tip: "해는 노랑, 잎은 초록으로 칠하면 아침이 밝아집니다",
      phrase: "일어나서 기지개, 하루가 상쾌합니다",
      svg: svg("아침 스트레칭", stretch)
    },
    walk: {
      label: "공원 산책",
      note: "천천히 걷기",
      tip: "나무와 길, 지팡이 색을 다르게 칠해 보세요",
      phrase: "하루 삼십 분, 천천히 걸어 봅니다",
      svg: svg("공원 산책", walk)
    },
    medicine: {
      label: "약과 건강식",
      note: "제때 약 챙기기",
      tip: "약통의 동그라미는 한 알씩 다른 색으로 칠해도 좋습니다",
      phrase: "제때 약 챙기고, 채소를 곁들입니다",
      svg: svg("약과 건강식", medicine)
    }
  };

  SP.HEALTH_COLORING = HEALTH;
  Object.keys(HEALTH).forEach(function (k) {
    var h = HEALTH[k];
    SP.COLORING[k] = {
      label: h.label,
      note: h.note,
      free: false,
      tip: h.tip,
      phrase: h.phrase,
      group: "health",
      svg: h.svg
    };
  });

  SP.coloringList = Object.keys(SP.COLORING).map(function (k) {
    var c = SP.COLORING[k];
    return { key: k, label: c.label, note: c.note, free: c.free, tip: c.tip, group: c.group || "classic" };
  });
})();
