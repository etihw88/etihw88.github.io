/* Conversation & reminiscence cards — open prompts, no right answers. */
(function () {
  var MPS = (window.MPS = window.MPS || {});

  MPS.CARD_THEMES = {
    childhood: {
      label: "Childhood",
      note: "Growing up, school days, and play",
      prompts: [
        "What was your favorite game to play outside?",
        "Tell me about the street or farm where you grew up.",
        "Who was your best friend as a child, and what did you do together?",
        "What did Sunday mornings look like in your family?",
        "What was your favorite meal when you were young?",
        "Describe the kitchen you grew up in.",
        "What job did you want when you were little?",
        "What was the first song you remember loving?",
        "Tell me about a teacher you never forgot.",
        "What did your family do on summer evenings?",
        "What was a small treat you looked forward to?",
        "Who taught you to ride a bike or swim?",
        "What did your bedroom look like as a child?",
        "What smell takes you straight back to being young?"
      ]
    },
    home: {
      label: "Home & Kitchen",
      note: "The rooms, meals, and rituals of home",
      prompts: [
        "What meal did you make most often for your family?",
        "Tell me about the table where your family ate.",
        "What is one kitchen tool you would never give up?",
        "Who did the cooking in your home, and what did they make best?",
        "What was your favorite thing to bake or cook?",
        "Describe the view from your kitchen window.",
        "What did your home smell like on a good day?",
        "What is a recipe you know by heart?",
        "Where did everyone gather in your house?",
        "What was the first home you made for yourself?",
        "What small comfort makes a house feel like home?",
        "Tell me about a neighbor you were glad to have.",
        "What did you keep on your bedside table?",
        "What would you serve if old friends came by today?"
      ]
    },
    music: {
      label: "Music & Radio",
      note: "Songs, dancing, and the radio dial",
      prompts: [
        "What song makes you want to sing along?",
        "Tell me about the first record or radio you owned.",
        "What music did your parents play at home?",
        "Where did people dance when you were young?",
        "Who was your favorite singer or band?",
        "What song reminds you of a summer?",
        "Did you ever play an instrument? What was it like?",
        "What radio program did you never miss?",
        "What song would you play at a celebration?",
        "Tell me about a concert or dance you remember.",
        "What do you like to listen to now, and when?",
        "Was there a song you and someone special called yours?",
        "What hymn or song did your family sing together?",
        "If the radio were on right now, what would you hope to hear?"
      ]
    },
    work: {
      label: "Work & Craft",
      note: "Jobs, skills, and what a good day's work felt like",
      prompts: [
        "What was your very first job, and how did you get it?",
        "Tell me about the people you worked with.",
        "What part of your work did you do best?",
        "What did a normal morning at work look like?",
        "Who taught you the most about your trade?",
        "What tool or machine did you love to use?",
        "What was the busiest season of your working year?",
        "Tell me about a day at work that made you proud.",
        "What did you carry with you to work every day?",
        "What advice would you give someone starting that job?",
        "What did you do on your lunch break?",
        "Was there a work sound or smell you still recognize?",
        "What did you look forward to at the end of the day?",
        "What skill do you still use from your working years?"
      ]
    },
    travel: {
      label: "Travel & Places",
      note: "Journeys, holidays, and places that stayed",
      prompts: [
        "What is the first trip you remember taking?",
        "Tell me about a place you would happily visit again.",
        "How did your family travel when you were young?",
        "What is the most beautiful view you have seen?",
        "What do you always pack, no matter where you go?",
        "Tell me about a meal you had somewhere far from home.",
        "Who did you most like to travel with?",
        "What was a holiday tradition away from home?",
        "Is there a place you have always wanted to see?",
        "What sound reminds you of a trip you took?",
        "Describe a journey that did not go as planned.",
        "What is your favorite way to spend a free afternoon?",
        "What would you show a visitor in your hometown?",
        "Where would you go if the next trip were already booked?"
      ]
    },
    holidays: {
      label: "Holidays & Seasons",
      note: "Celebrations, weather, and the year turning",
      prompts: [
        "What did your family do to mark the start of winter?",
        "Tell me about a holiday meal you loved.",
        "What was the best gift you ever gave someone?",
        "How did your street look at the holidays?",
        "What was a tradition only your family had?",
        "What did you do on the longest summer days?",
        "Who hosted the celebrations, and what did they serve?",
        "What song or smell means the holidays to you?",
        "Tell me about a birthday you remember well.",
        "What did you wear to a special occasion?",
        "How did you welcome the new year?",
        "What is your favorite season, and why?",
        "What small tradition would you like to keep going?",
        "Describe a perfect autumn afternoon."
      ]
    },
    family: {
      label: "Family & Friends",
      note: "The people who shaped your days",
      prompts: [
        "Who in your family made you laugh the most?",
        "Tell me about a grandparent or older relative.",
        "What did your family do together on weekends?",
        "Who was the storyteller in your family?",
        "What quality do you admire in a good friend?",
        "Tell me about a friend you have known the longest.",
        "What did your parents teach you without saying it?",
        "Who could you always talk to when something went wrong?",
        "What is a family saying you still use?",
        "How did your family celebrate good news?",
        "What do you hope people remember about you?",
        "Tell me about a person who changed your mind about something.",
        "What makes someone feel welcome in your home?",
        "Who would you like to sit and talk with again?"
      ]
    },
    thisorthat: {
      label: "This or That",
      note: "Light, easy choices to get talking",
      prompts: [
        "Coffee or tea — and how do you take it?",
        "Window seat or aisle seat?",
        "Morning person or night owl?",
        "Sweet breakfast or savory breakfast?",
        "Beach or mountains?",
        "A quiet evening at home or a night out?",
        "Radio or records?",
        "Garden or a long walk?",
        "A good book or a good film?",
        "Cat or dog?",
        "Summer or autumn?",
        "Cooking at home or going out?",
        "A big party or a few close friends?",
        "Early to bed or late to rise?"
      ]
    }
  };

  MPS.cardThemeList = Object.keys(MPS.CARD_THEMES).map(function (k) {
    return { key: k, label: MPS.CARD_THEMES[k].label, note: MPS.CARD_THEMES[k].note };
  });

  MPS.buildCards = function (opts) {
    var rng = MPS.rng(opts.seed || MPS.newSeed());
    var count = opts.count || 4;
    var keys = opts.theme && opts.theme !== "mix" ? [opts.theme] : Object.keys(MPS.CARD_THEMES);
    var pool = [];
    keys.forEach(function (k) {
      MPS.CARD_THEMES[k].prompts.forEach(function (p) {
        pool.push({ prompt: p, theme: MPS.CARD_THEMES[k].label, key: k });
      });
    });
    var picked = MPS.shuffle(pool, rng).slice(0, count);
    return {
      type: "cards", cards: picked, count: count, seed: opts.seed,
      title: opts.theme && opts.theme !== "mix" ? MPS.CARD_THEMES[opts.theme].label : "A Little Conversation",
      note: opts.theme && opts.theme !== "mix" ? MPS.CARD_THEMES[opts.theme].note : "Prompts from every deck"
    };
  };
})();
