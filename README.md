# Etymancer's Quest

A retro, terminal-styled vocabulary RPG. You play an **Etymancer**: study a Grimoire, cast spells by answering vocabulary questions, earn gold and mana, equip better gear, and challenge a six-boss campaign when you decide you are ready.

The project is intentionally small and static: no build step and no runtime dependencies. It can be opened directly or served as a static site, and it is installable as a PWA.

## Running locally

```bash
python3 -m http.server
# open http://localhost:8000
```

You can also open `index.html` directly in a modern browser.

## Grimoire data

The Grimoire selector has two top-level categories:

- **The Word Within the Word**: independent numbered Lists #10 (`roots`), #11 (`roots11`) and #12 (`roots12`).
- **Spelling / Vocabulary**: nine worksheets, ordered from Tuck A/B/C to Crispin 1/2/4, Crispin & Middle Ages 5, then 21 Balloons 1/2. Crispin 3 was not in the supplied archive.

For spelling lists, **cells accumulate forward**, while weekly vocabulary words belong only to their own list. On each spelling Grimoire's review page, they appear in separate **Cells** and **Vocabulary Words** sections (with counts), in either review direction. The Word Within the Word review layout is unchanged. The cumulative cell count goes from 2 on Tuck A to 23 on 21 Balloons 2. Repeated cells (`in-`, `ject-`, and `trans`) do not become duplicated terms.

Every Grimoire keeps independent mastery, gold, equipment and boss-campaign progress. Existing save IDs are unchanged: **Tuck B** retains `words`, **21 Balloons 2** retains `words21`, and Word Within the Word List #10 retains `roots`. The relative sequence across books is inferred from the filenames rather than verified school dates, and can be reordered without changing saved progress.

## Core study loop

Questions run in both directions: term → meaning and meaning → term. Correct answers earn gold and mana and build a streak; misses/fizzles reveal the answer and reset the streak.

Streaks increase the reward multiplier, up to x5. Per-term mastery progresses through:

**New → Learning → Familiar → Mastered**

Adaptive review gives more exposure to weaker and recently missed material while spacing recently answered terms so the same term does not immediately repeat.

The **Grimoire** remains available as a study/reference screen and shows mastery status for every term.

## Gear and Inventory

Gold can be spent in the **Arcane Emporium** on robes, staves/weapons, and mana upgrades. Purchased equipment is owned permanently within that Grimoire and can be re-equipped from **Inventory**.

INT and STR affect duel damage; STR also contributes to duel HP. The legacy internal `player.level` field remains for compatibility, but Etymancer Level is intentionally not presented as a progression system until a real level model is defined.

## Boss campaign

Bosses are **not** triggered every ten spells anymore.

Open **Bosses** whenever you want and choose from six bosses. All undefeated bosses are visible from the start with fixed baseline difficulty. Starting a boss fight intentionally replaces any suspended normal-casting question.

During an active duel:

- the active boss can be resumed without resetting HP or the current question;
- other bosses are unavailable until the fight ends;
- correct answers damage the boss;
- misses damage the player;
- Channel spends 10 mana to double a successful hit.

Boss victories grant campaign credit, gold, and a full mana refill. Campaign completion is tracked independently per Grimoire. Defeating all six completes the campaign without ending normal study/casting.

Boss-specific mechanics and personalities are intentionally separate from the campaign framework.

## Session/navigation state

Persistent study/RPG progress lives in `localStorage`. Encounter/navigation state is session-only and uses an explicit flow-state model, so leaving gameplay for Grimoire, Emporium, Inventory, or other side screens can return to the correct question/result/duel without persisting stale DOM snapshots across reloads.

A cold reload preserves saved progress but starts a fresh page session rather than pretending an old in-memory encounter still exists.

## PWA

`manifest.json` keeps the GitHub Pages start URL at `/etymancers-quest/` and references the root-level icon assets:

- `favicon.svg`
- `apple-touch-icon.png`
- `icon-192.png`
- `icon-512.png`
- `icon-512-maskable.png`

Those entry assets intentionally remain at the repository root so browser/PWA paths stay simple and stable. `tests/pwa-assets.js` verifies manifest, icon, stylesheet, data-script, bootstrap, and extension-loader paths.

## Project structure

```text
/
├── index.html                 # Core game class and static page shell
├── style.css                  # Retro terminal UI theme
├── manifest.json              # PWA metadata
├── favicon.svg
├── apple-touch-icon.png
├── icon-192.png
├── icon-512.png
├── icon-512-maskable.png
├── src/
│   ├── bootstrap.js           # Sequential extension loader + cache busting
│   ├── data/
│   │   ├── roots.js           # Word Within the Word List #10 (legacy save ID: roots)
│   │   ├── roots-list-11.js   # Word Within the Word List #11
│   │   ├── roots-list-12.js   # Word Within the Word List #12
│   │   ├── words.js           # Earlier Vocabulary Words data (legacy ID: words)
│   │   ├── vocab-archive.js   # Nine vocabulary sheets with forward-only cumulative cells
│   │   ├── equipment.js       # Equipment catalog
│   │   └── bosses.js          # Six-boss roster/data
│   ├── core/
│   │   ├── mastery.js
│   │   ├── mastery-spacing.js
│   │   └── flow-state.js
│   ├── ui/
│   │   ├── ui.js
│   │   ├── ui-navigation.js
│   │   ├── grimoire-status.js
│   │   ├── grimoire-sort.js
│   │   ├── cast-copy.js
│   │   └── duel-copy.js
│   ├── features/
│   │   ├── boss-flow.js
│   │   ├── boss-campaign.js
│   │   ├── inventory.js
│   │   └── level-hold.js
│   └── dev/
│       └── debug.js
├── tests/
└── .github/workflows/tests.yml
```

The repository root is limited to static-site/PWA entry files and assets. Game data and runtime JavaScript live under `src/`. `index.html` loads the five required data files first; after the core game is constructed, `src/bootstrap.js` loads the feature layers sequentially with a per-page cache-busting token.

## Tests

The GitHub Actions suite runs syntax checks plus gameplay, campaign, mastery, navigation, UI, cache-busting, and PWA path regressions.

For a broad local check:

```bash
node tests/playthrough.js
node tests/campaign-playthrough.js
node tests/pwa-assets.js
```

Individual regression scripts in `tests/` can also be run directly with Node.

## Editing vocabulary

`src/data/roots.js`, `src/data/roots-list-11.js`, and `src/data/roots-list-12.js` map each root to a definition and examples (Lists #11 and #12 also retain the printed origin):

```js
const ROOTS = {
  path: { definition: "feeling", examples: ["sympathy", "empathy", "apathy"] }
};
```

`src/data/words.js` remains the original **Tuck B** dataset and preserves its legacy `words` save ID. `src/data/vocab-archive.js` defines the nine worksheets' *new* cells and *weekly* words. One chronological accumulator builds each independent list:

```js
let cumulativeVocabularyCells = {};
VOCAB_WORKSHEETS.forEach(sheet => {
  cumulativeVocabularyCells = {...cumulativeVocabularyCells, ...sheet.newCells};
  VOCAB_SHEET_CELLS[sheet.id] = {...cumulativeVocabularyCells};
  VOCAB_SHEET_DATA[sheet.id] = {...cumulativeVocabularyCells, ...sheet.words};
});
```

Use the school-issued *Word Cells 26–27* reference as the authority for the 23 cumulative cell definitions. Comma-separated meanings are individually accepted (e.g., `re` means `back` or `again`); don't combine or paraphrase them. To add the next worksheet, append a new entry with a unique Grimoire ID, its newly introduced cells and only its vocabulary words. Earlier sheets remain unchanged. The missing Crispin 3 sheet can be inserted later if provided, without changing existing save IDs.

Parenthetical context is ignored during definition matching. If several words share a meaning, keep the shared meaning text consistent so reverse-direction questions can accept all valid terms.
