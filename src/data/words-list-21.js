// Spelling List 21 — Balloons 2 (December 2026).
// Every worksheet has its own Grimoire. Cells accumulate into LATER sheets;
// earlier Grimoires never acquire cells or vocabulary from newer ones.
//
// The original worksheet's list number is not yet identified. Its five
// source-defined cells are inherited here; its six vocabulary words are not.
const VOCAB_LIST_21_TITLE = "21 Balloons 2";
const VOCAB_LIST_21_CELLS = {
  con: WORDS.con,
  trans: WORDS.trans,
  gress: WORDS.gress,
  re: WORDS.re,
  dolor: WORDS.dolor,
  "am, ami-": {definition: "love", aliases: ["am", "ami", "ami-"]},
  "inter-": {definition: "between", aliases: ["inter"]},
  "mal-": {definition: "bad", aliases: ["mal"]} // Handwritten on the sheet.
};

const VOCAB_LIST_21_WORDS = {
  fickle: ["changing one's loyalties or affections frequently"],
  desolate: ["deserted (place)", "miserable (person)"],
  paltry: ["small", "meager (amount)"],
  amiable: ["friendly and pleasant"],
  cordial: ["warm, gracious and welcoming"],
  intermittent: ["occurring at irregular intervals", "sporadic"],
  contrite: ["truly sorry (for something you've done)"]
};

const WORDS_LIST_21 = {...VOCAB_LIST_21_CELLS, ...VOCAB_LIST_21_WORDS};
