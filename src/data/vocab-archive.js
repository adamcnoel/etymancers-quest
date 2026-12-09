// Nine worksheets from the supplied vocabulary PDF archive.
// Assumed order: Tuck A/B/C; Crispin 1/2/4, Crispin & Middle Ages 5;
// 21 Balloons 1/2. Crispin 3 was not supplied.
// New cells accumulate forward. Vocabulary words belong only to their own sheet.
// Existing WORDS (Tuck B) and save IDs 'words' and 'words21' are preserved.
const VOCAB_WORKSHEETS = [
  {
    id: 'tuckA', name: 'Tuck A', book: 'Tuck Everlasting',
    newCells: {con: WORDS.con, trans: WORDS.trans},
    words: {
      contiguous: ['in contact, touching'],
      tranquil: ['calm, quiet'],
      faltered: ['stumbled, hesitated'],
      galling: ['very annoying'],
      melancholy: ['deep sadness'],
      acquiesce: ['give in (to a request)']
    }
  },
  {
    id: 'words', name: 'Tuck B', book: 'Tuck Everlasting',
    newCells: {gress: WORDS.gress, re: WORDS.re, dolor: WORDS.dolor},
    words: {
      ravine: WORDS.ravine,
      condolences: WORDS.condolences,
      regress: WORDS.regress,
      nomadic: WORDS.nomadic,
      skeptical: WORDS.skeptical,
      acrimonious: WORDS.acrimonious
    }
  },
  {
    id: 'tuckC', name: 'Tuck C', book: 'Tuck Everlasting',
    newCells: {
      'in-': {definitions: ['in', 'not'], aliases: ['in', 'not']},
      'cis, cide-': {definition: 'cut', aliases: ['cis', 'cis-', 'cide', 'cide-']},
      'dom-': {definition: 'master or house', aliases: ['dom']},
      'ambi-': {definition: 'both', aliases: ['ambi']}
    },
    words: {
      solemn: ['sacred', 'formal', 'serious'],
      indomitable: ['not easily discouraged'],
      decisive: ['critical', 'that settles a dispute'],
      illustrious: ['famous', 'distinguished'],
      recede: ['to go back', 'ebb'],
      ambiguous: ['unclear (could be interpreted more than one way)']
    }
  },
  {
    id: 'crispin1', name: 'Crispin 1', book: 'Crispin',
    newCells: {
      'in-': {definitions: ['not', 'in'], aliases: ['not', 'in']},
      'ish-': {definitions: ['relating to', 'characteristic'], aliases: ['ish']}
    },
    words: {
      infidel: ['an unbeliever with respect to a particular religion'],
      mercenary: ['someone hired for service in a foreign army'],
      strident: ['harsh-sounding', 'shrill'],
      skittish: ['easily frightened', 'jumpy'],
      scrutinize: ['to examine closely'],
      bravado: ['daring, show-offish behavior (often to gain attention or mask inner fear)']
    }
  },
  {
    id: 'crispin2', name: 'Crispin 2', book: 'Crispin',
    newCells: {
      'bene-': {definition: 'good', aliases: ['bene']},
      'greg-': {definition: 'flock', aliases: ['greg']},
      'ign/ignis-': {definition: 'fire', aliases: ['ign', 'ign-', 'ignis', 'ignis-']},
      'ject-': {definition: 'throw', aliases: ['ject']}
    },
    words: {
      trajectory: ['curved path of something hurtling through space'],
      gregarious: ['sociable, fond of the company of others'],
      obstinate: ["stubborn, determined to have one's own way"],
      igneous: ['produced by volcanic action or heat', 'of fire'],
      benevolent: ['kind', 'charitable', 'good'],
      brevity: ['conciseness', 'briefness']
    }
  },
  {
    id: 'crispin4', name: 'Crispin 4', book: 'Crispin',
    newCells: {
      'ject-': {definition: 'throw', aliases: ['ject']},
      'flu-': {definition: 'flow', aliases: ['flu']},
      'super-': {definition: 'above or beyond', aliases: ['super']},
      'sur-': {definition: 'over or above', aliases: ['sur']}
    },
    words: {
      dejected: ['sad', 'depressed'],
      disdain: ['scorn', 'the feeling that someone is not worth your respect'],
      diligent: ['hard-working', 'conscientious'],
      tumultuous: ['full of commotion and chaos'],
      surmise: ['infer', 'guess'],
      buoyant: ['airy', 'bouncy']
    }
  },
  {
    id: 'crispinMA5', name: 'Crispin & Middle Ages 5', book: 'Crispin',
    newCells: {
      'it-': {definition: 'to go', aliases: ['it']},
      trans: WORDS.trans,
      'port-': {definition: 'to carry', aliases: ['port']},
      'fug-': {definition: 'to flee', aliases: ['fug']}
    },
    words: {
      initiation: ['a start', 'a rite marking the beginning'],
      circuitous: ['round-about', 'indirect'],
      portable: ['easily carried'],
      pilgrimage: ['a journey to a holy place', 'any long journey'],
      fugitive: ['one fleeing from danger or justice'],
      refuge: ['shelter or protection from danger']
    }
  },
  {
    id: 'balloons1', name: '21 Balloons 1', book: 'The Twenty-One Balloons',
    newCells: {'mal-': {definition: 'bad', aliases: ['mal']}},
    words: {
      flotsam: ['wreckage remaining afloat'],
      malady: ['illness', 'disease'],
      entice: ['to attract or lure'],
      agitate: ['move violently', 'stir around'],
      pinnacle: ['highest point or small spire on a roof'],
      haggard: ['tired', 'worn out'],
      chortle: ['chuckle with a snort', 'laugh']
    }
  },
  {
    id: 'words21', name: '21 Balloons 2', book: 'The Twenty-One Balloons',
    newCells: {
      'am, ami-': {definition: 'love', aliases: ['am', 'ami', 'ami-']},
      'inter-': {definition: 'between', aliases: ['inter']}
    },
    words: {
      fickle: ["changing one's loyalties or affections frequently"],
      desolate: ['deserted (place)', 'miserable (person)'],
      paltry: ['small', 'meager (amount)'],
      amiable: ['friendly and pleasant'],
      cordial: ['warm, gracious and welcoming'],
      intermittent: ['occurring at irregular intervals', 'sporadic'],
      contrite: ["truly sorry (for something you've done)"]
    }
  }
];

const VOCAB_SHEET_CELLS = {};
const VOCAB_SHEET_DATA = {};
let cumulativeVocabularyCells = {};
VOCAB_WORKSHEETS.forEach(sheet => {
  cumulativeVocabularyCells = {...cumulativeVocabularyCells, ...sheet.newCells};
  VOCAB_SHEET_CELLS[sheet.id] = {...cumulativeVocabularyCells};
  VOCAB_SHEET_DATA[sheet.id] = {...cumulativeVocabularyCells, ...sheet.words};
});
