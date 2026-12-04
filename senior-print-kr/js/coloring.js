/* 색칠 도안 — 상업적 이용이 허용된 무료 선화 16종.
   그림 파일: assets/coloring/*.png (Pixabay Content License · 출처는 assets/coloring/출처.md)
   코드로 그린 도형 그림은 모두 걷어냈습니다. 손으로 고칠 때는 위 폴더의 PNG를 바꾸면 됩니다.
   체험판은 연꽃·국화·튤립 세 가지가 열려 있습니다. */
(function () {
  var SP = (window.SP = window.SP || {});

  var ART = "assets/coloring/";

  function item(key, label, note, group, tip, free) {
    return {
      key: key, label: label, note: note, group: group, tip: tip, free: !!free,
      img: ART + key + ".png",
      alt: label + " 색칠 도안"
    };
  }

  SP.COLORING = {
    lotus:      item("lotus",      "연꽃",       "물 위에 핀 연꽃",     "female", "꽃잎은 한 장씩 다른 색으로 칠해 보세요", true),
    chrys:      item("chrys",      "국화꽃",     "가을 들녘의 국화",    "female", "꽃잎 끝을 조금 진하게 칠하면 깊어집니다", true),
    rose:       item("rose",       "장미꽃다발", "동글동글 장미 세 송이", "female", "꽃송이마다 다른 분홍을 놓아 보세요"),
    bouquet:    item("bouquet",    "꽃다발 화병", "창가의 꽃병",        "female", "병과 꽃을 서로 다른 색으로 나누어 보세요"),
    tulip:      item("tulip",      "튤립 화분",  "봄 창가의 튤립",      "female", "꽃은 붉게, 잎은 초록으로 칠해 보세요", true),
    geranium:   item("geranium",   "제라늄 화분", "베란다의 제라늄",     "garden", "잎맥을 따라 진한 초록을 넣으면 살아납니다"),
    butterfly:  item("butterfly",  "나비와 꽃",  "꽃밭에 앉은 나비",    "garden", "양쪽 날개에 같은 색을 놓으면 짝이 맞습니다"),
    meadowbird: item("meadowbird", "새와 꽃밭",  "풀꽃 사이의 새",      "garden", "테두리 꽃은 한 가지 색으로 통일해도 좋습니다"),
    peony:      item("peony",      "작약",      "큰 꽃 한 송이",       "garden", "가운데부터 바깥으로 갈수록 옅게 칠해 보세요"),
    bookgarden: item("bookgarden", "꽃과 책갈피", "책에서 피어난 꽃",    "garden", "책장은 갈색, 꽃은 밝은 색이 잘 어울립니다"),
    dove:       item("dove",       "비둘기",     "날개를 편 비둘기",    "male",   "깃털 끝만 살짝 진하게 칠해도 좋습니다"),
    koi:        item("koi",        "잉어",       "물속의 큰 잉어",      "male",   "등은 주황, 지느러미는 붉게 칠해 보세요"),
    fish:       item("fish",       "물고기",     "비늘 무늬 물고기",    "male",   "비늘은 한 칸씩 번갈아 색을 바꿔 보세요"),
    teapot:     item("teapot",     "다기",       "찻주전자와 찻잔",     "male",   "쟁반과 주전자를 같은 색 계열로 맞춰 보세요"),
    cherry:     item("cherry",     "앵두",       "앵두 두 알",         "life",   "앵두는 빨강, 잎은 초록으로 칠해 보세요"),
    daisy:      item("daisy",      "데이지",     "들꽃 한 다발",        "life",   "꽃잎은 흰색으로 남겨 두어도 좋습니다")
  };

  SP.COLOR_GROUPS = [
    { key: "female", label: "여성 어르신", note: "꽃과 화분" },
    { key: "male",   label: "남성 어르신", note: "물고기와 다기" },
    { key: "garden", label: "꽃과 정원",   note: "정원과 들꽃" },
    { key: "life",   label: "마음 쉼표",   note: "작은 소재" }
  ];

  SP.coloringList = Object.keys(SP.COLORING).map(function (k) {
    var c = SP.COLORING[k];
    return { key: k, label: c.label, note: c.note, group: c.group, free: c.free };
  });
})();
