// Regression: nine spelling worksheets, chronological cell inheritance, and save IDs.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const ROOT = path.resolve(__dirname, '..');
const original = fs.readFileSync(path.join(ROOT, 'src/data/words.js'), 'utf8');
const archive = fs.readFileSync(path.join(ROOT, 'src/data/vocab-archive.js'), 'utf8');
const d = new Function(original + '\n' + archive +
  '\nreturn {WORDS,VOCAB_WORKSHEETS,VOCAB_SHEET_CELLS,VOCAB_SHEET_DATA};')();
const ids = ['tuckA','words','tuckC','crispin1','crispin2','crispin4','crispinMA5','balloons1','words21'];
const cellCounts = [2,5,9,10,14,17,20,21,23];
const wordCounts = [6,6,6,6,6,6,6,7,7];
assert.deepStrictEqual(d.VOCAB_WORKSHEETS.map(s => s.id), ids);
for (let i = 0; i < ids.length; i++) {
  const id = ids[i], sheet = d.VOCAB_WORKSHEETS[i];
  assert.strictEqual(Object.keys(d.VOCAB_SHEET_CELLS[id]).length, cellCounts[i], id + ': cells');
  assert.strictEqual(Object.keys(sheet.words).length, wordCounts[i], id + ': weekly words');
  assert.strictEqual(Object.keys(d.VOCAB_SHEET_DATA[id]).length, cellCounts[i] + wordCounts[i], id + ': total terms');
  if (i) {
    for (const cell of Object.keys(d.VOCAB_SHEET_CELLS[ids[i - 1]]))
      assert(Object.hasOwn(d.VOCAB_SHEET_CELLS[id], cell), id + ': missing prior cell ' + cell);
  }
}
assert.deepStrictEqual(d.VOCAB_SHEET_DATA.words, d.WORDS, 'Tuck B content must match legacy save');
assert(!Object.hasOwn(d.VOCAB_SHEET_DATA.tuckA, 'gress'));
assert(!Object.hasOwn(d.VOCAB_SHEET_DATA.words, 'in-'));
assert(!Object.hasOwn(d.VOCAB_SHEET_DATA.words, 'mal-'));
assert(!Object.hasOwn(d.VOCAB_SHEET_DATA.balloons1, 'am, ami-'));
assert(Object.hasOwn(d.VOCAB_SHEET_DATA.balloons1, 'mal-'));
assert(Object.hasOwn(d.VOCAB_SHEET_DATA.words21, 'mal-'));
assert(!Object.hasOwn(d.VOCAB_SHEET_DATA.words21, 'flotsam'));
assert(!Object.hasOwn(d.VOCAB_SHEET_DATA.words21, 'acrimonious'));
assert.deepStrictEqual(d.VOCAB_SHEET_CELLS.tuckC['in-'].definitions,['in','not']);
assert.deepStrictEqual(d.VOCAB_SHEET_CELLS.crispin1['in-'].definitions,['not','in']);
assert.deepStrictEqual(d.VOCAB_SHEET_CELLS.crispin1['ish-'].definitions,['relating to','characteristic']);
assert.deepStrictEqual(d.VOCAB_SHEET_CELLS.words21['am, ami-'].aliases, ['am','ami','ami-']);
assert.deepStrictEqual(d.VOCAB_SHEET_CELLS.crispin2['ign/ignis-'].aliases, ['ign','ign-','ignis','ignis-']);
assert.deepStrictEqual(d.VOCAB_WORKSHEETS[8].words.contrite, ["truly sorry (for something you've done)"]);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
assert(html.includes('src="src/data/vocab-archive.js"'));
assert(html.includes('VOCAB_WORKSHEETS.forEach'));
assert(html.includes("category: 'word-within-word'"));
assert(html.includes("category: 'spelling-vocab'"));
assert(html.includes('this.terms[candidate]?.aliases?.includes(typed)'));
console.log('PASS: all nine worksheets, 23 cumulative Balloons 2 cells, separate weekly words, stable saves');
