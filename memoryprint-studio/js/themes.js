/* Word banks for the word-search studio. All words are uppercase, 3–10 letters,
   everyday vocabulary that feels familiar rather than childish. */
(function () {
  var MPS = (window.MPS = window.MPS || {});

  MPS.THEMES = {
    garden: {
      label: "In the Garden",
      note: "Flowers & tools",
      words: ["ROSE","TULIP","DAISY","LILAC","PEONY","FERN","HOSTA","BULB","SEED","SOIL","MULCH","RAKE","HOSE","GLOVES","POTTING","SUNLIGHT","BLOOM","PRUNE","TRELLIS","COMPOST","LAVENDER","PANSY","GERANIUM","SPADE"]
    },
    kitchen: {
      label: "In the Kitchen",
      note: "Tools & comforts",
      words: ["SPOON","FORK","KNIFE","PLATE","BOWL","KETTLE","TEAPOT","APRON","OVEN","STOVE","WHISK","LADLE","PAN","RECIPE","BUTTER","BREAD","SUGAR","FLOUR","CINNAMON","VANILLA","SKILLET","SAUCEPAN","TEACUP","NAPKIN"]
    },
    music: {
      label: "Music & Songs",
      note: "Songs & instruments",
      words: ["PIANO","VIOLIN","GUITAR","TRUMPET","ORGAN","HARMONY","MELODY","CHORUS","WALTZ","HYMN","RADIO","SINGING","DANCING","RECORD","CONCERT","BAND","TEMPO","NOTE","SONG","BALLROOM","FIDDLE","CLARINET","TUNE","ENCORE"]
    },
    travel: {
      label: "Travel & Places",
      note: "Journeys & places",
      words: ["TRAIN","HARBOR","AIRPORT","TICKET","SUITCASE","HOTEL","BEACH","MOUNTAIN","VALLEY","ISLAND","BRIDGE","MUSEUM","MARKET","STATION","POSTCARD","JOURNEY","HIGHWAY","FERRY","CABIN","PASSPORT"]
    },
    seasons: {
      label: "The Seasons",
      note: "Weather & holidays",
      words: ["SPRING","SUMMER","AUTUMN","WINTER","GARDEN","HARVEST","SNOW","RAIN","SUNSHINE","BREEZE","PICNIC","HOLIDAY","ORCHARD","MAPLE","PUMPKIN","FROST","MEADOW","BLOOM","TWILIGHT","UMBRELLA","SCARF","JUNE","OCTOBER"]
    },
    home: {
      label: "Home & Family",
      note: "Rooms & people",
      words: ["PORCH","QUILT","KITCHEN","PARLOR","FAMILY","MOTHER","FATHER","SISTER","BROTHER","DINNER","SUNDAY","LETTER","MEMORY","PHOTO","HEARTH","BLANKET","TEAPOT","WINDOW","GATHERING","GRANDCHILD","VERANDA","NEIGHBOR"]
    },
    birds: {
      label: "Birds & Blooms",
      note: "Backyard & garden",
      words: ["ROBIN","SPARROW","CARDINAL","FINCH","WREN","BLUEBIRD","SWALLOW","LILAC","DAHLIA","PEONY","CROCUS","TULIP","VIOLET","ORCHID","DELPHINIUM","NEST","FEEDER","SONGBIRD","PETAL","SPRIG"]
    },
    baking: {
      label: "Baking Day",
      note: "Flour & warmth",
      words: ["BREAD","BUTTER","YEAST","DOUGH","OVEN","SUGAR","FLOUR","COOKIE","CAKE","CINNAMON","VANILLA","WHISK","ROLLINGPIN","BATTER","SPATULA","MUFFIN","BISCUIT","CUSTARD","PECAN","GINGER","NUTMEG","ICING"]
    },
    ocean: {
      label: "Ocean & Shore",
      note: "Salt air & shore",
      words: ["OCEAN","WAVES","SHELL","SAND","TIDE","HARBOR","BOAT","SAILOR","LIGHTHOUSE","SEAGULL","PEBBLE","SUNSET","ISLAND","ANCHOR","SAIL","DOCK","CAPTAIN","HORIZON","SEABREEZE","FISHING","ROWBOAT","CLAM"]
    },
    farm: {
      label: "Farm & Country",
      note: "Fields & barns",
      words: ["BARN","HORSE","CHICKEN","ROOSTER","TRACTOR","FIELD","FENCE","HAYSTACK","ORCHARD","MEADOW","CATTLE","WHEAT","PLOW","SILO","SPRINGHOUSE","PIGLET","GRAIN","PASTURE","SADDLE","LANTERN","CIDER"]
    }
  };

  MPS.themeList = Object.keys(MPS.THEMES).map(function (k) {
    return { key: k, label: MPS.THEMES[k].label, note: MPS.THEMES[k].note, count: MPS.THEMES[k].words.length };
  });
})();
