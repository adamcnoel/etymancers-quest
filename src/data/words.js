// Vocabulary Words Grimoire. Cells accumulate; the words are replaced with each new spelling list.
// Current sheet: Spelling List 21 — Balloons 2 (user-provided, December 2026).
//
// Update VOCAB_CURRENT_WORDS for the next sheet; add new cells to VOCAB_CELLS.
// The five earlier cells are retained from the previous source. Additional earlier
// cells can be added when their backlog is available.
//
// The printed "am, ami-" is a single cell with multiple acceptable spellings.
// Aliases keep it as ONE mastery term while accepting "am" or "ami" in reverse recall.
const VOCAB_LIST_TITLE = "21 Balloons 2";

const VOCAB_CELLS = {
  // Previously present cells — retain progress when the current words rotate.
  con: ["with", "together"],
  trans: ["across"],
  gress: ["step"],
  re: ["back again"],
  dolor: ["pain", "sorrow"],

  // Cells on Spelling List 21.
  "am, ami-": { definition: "love", aliases: ["am", "ami", "ami-"] },
  "inter-": { definition: "between", aliases: ["inter"] },
  "mal-": { definition: "bad", aliases: ["mal"] } // Handwritten on the supplied sheet.
};

const VOCAB_CURRENT_WORDS = {
  fickle: ["changing one's loyalties or affections frequently"],
  desolate: ["deserted (place)", "miserable (person)"],
  paltry: ["small", "meager (amount)"],
  amiable: ["friendly and pleasant"],
  cordial: ["warm, gracious and welcoming"],
  intermittent: ["occurring at irregular intervals", "sporadic"],
  contrite: ["truly sorry (for something you've done)"]
};

// Keep the stable 'words' Grimoire and saved mastery for accumulated cells.
// Older weekly words are intentionally NOT included in the active question pool.
const WORDS = {...VOCAB_CELLS, ...VOCAB_CURRENT_WORDS};
