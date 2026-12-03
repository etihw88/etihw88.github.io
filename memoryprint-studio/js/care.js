/* Caregiver sheet data helpers: date formatting and the default daily sheet. */
(function () {
  var MPS = (window.MPS = window.MPS || {});

  MPS.fmtDate = function (value, long) {
    var d = value ? new Date(value + (value.length === 10 ? "T12:00:00" : "")) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var opts = long
      ? { weekday: "long", month: "long", day: "numeric", year: "numeric" }
      : { month: "short", day: "numeric", year: "numeric" };
    return d.toLocaleDateString("en-US", opts);
  };

  MPS.todayISO = function () {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  };

  MPS.blankCare = function () {
    return {
      name: "",
      date: MPS.todayISO(),
      caregiver: "",
      community: "",
      meds: [
        { name: "", dose: "", time: "" },
        { name: "", dose: "", time: "" },
        { name: "", dose: "", time: "" }
      ],
      activities: "",
      notes: "",
      contact: ""
    };
  };

  /* Simple, gentle activity suggestions that fit a care sheet. */
  MPS.ACTIVITY_IDEAS = [
    "Morning stretch", "Short walk outside", "Word search", "Conversation cards",
    "Music and singing", "Photo album", "Garden or porch time", "Gentle crafts"
  ];
})();
