/* 케어 기록지 데이터 — 날짜 표기와 기본값 */
(function () {
  var SP = (window.SP = window.SP || {});
  var WEEK = ["일", "월", "화", "수", "목", "금", "토"];

  function parse(value) {
    var d = value ? new Date(value + (value.length === 10 ? "T12:00:00" : "")) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return d;
  }

  SP.fmtDateKr = function (value, long) {
    var d = parse(value);
    var head = long
      ? d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일"
      : (d.getMonth() + 1) + "월 " + d.getDate() + "일";
    return head + " (" + WEEK[d.getDay()] + ")";
  };

  SP.todayISO = function () {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  };

  /* 월요일부터 일요일까지 */
  SP.weekDates = function (value) {
    var base = parse(value);
    var monday = new Date(base);
    monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
    var out = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(monday);
      d.setDate(monday.getDate() + i);
      out.push({ day: WEEK[d.getDay()], label: (d.getMonth() + 1) + "/" + d.getDate() });
    }
    return out;
  };

  SP.blankCare = function () {
    return {
      name: "",
      date: SP.todayISO(),
      caregiver: "",
      org: "",
      meds: [
        { name: "", dose: "" },
        { name: "", dose: "" },
        { name: "", dose: "" }
      ],
      note: ""
    };
  };

  SP.CARE_MOODS = ["차분함", "편안함", "들뜸", "피곤함", "가라앉음"];
  SP.CARE_ACTIVITIES = ["아침 체조", "산책", "낱말찾기", "대화 카드", "음악 듣기", "사진 앨범", "화분 돌보기", "손 작업"];
  SP.CARE_MEAL_OPTS = ["잘 드심", "보통", "적게"];
})();
