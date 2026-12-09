// Source shape and behavior for the rotating Vocabulary Words Grimoire.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'src/data/words.js'), 'utf8');
const data = new Function(src + '\nreturn {VOCAB_LIST_TITLE, VOCAB_CELLS, VOCAB_CURRENT_WORDS, WORDS};')();
assert.strictEqual(data.VOCAB_LIST_TITLE, '21 Balloons 2');
assert.deepStrictEqual(Object.keys(data.VOCAB_CELLS),
    ['con', 'trans', 'gress', 're', 'dolor', 'am, ami-', 'inter-', 'mal-']);
assert.deepStrictEqual(Object.keys(data.VOCAB_CURRENT_WORDS),
    ['fickle', 'desolate', 'paltry', 'amiable', 'cordial', 'intermittent', 'contrite']);
assert.deepStrictEqual(Object.keys(data.WORDS), [...Object.keys(data.VOCAB_CELLS), ...Object.keys(data.VOCAB_CURRENT_WORDS)]);
assert.strictEqual(Object.keys(data.WORDS).length, 15);
assert.deepStrictEqual(data.VOCAB_CELLS['am, ami-'].aliases, ['am', 'ami', 'ami-']);
assert.deepStrictEqual(data.VOCAB_CELLS['inter-'].aliases, ['inter']);
assert.deepStrictEqual(data.VOCAB_CELLS['mal-'].aliases, ['mal']);
assert.deepStrictEqual(data.VOCAB_CELLS.dolor, ['pain', 'sorrow']);
assert.deepStrictEqual(data.VOCAB_CURRENT_WORDS.desolate, ['deserted (place)', 'miserable (person)']);
assert.deepStrictEqual(data.VOCAB_CURRENT_WORDS.paltry, ['small', 'meager (amount)']);
assert.deepStrictEqual(data.VOCAB_CURRENT_WORDS.intermittent, ['occurring at irregular intervals', 'sporadic']);
assert.deepStrictEqual(data.VOCAB_CURRENT_WORDS.contrite, ["truly sorry (for something you've done)"]);
assert(!Object.hasOwn(data.WORDS, 'acrimonious'), 'Previous weekly words must not be active');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(index.includes('VOCAB_LIST_TITLE'), 'Grimoire metadata should show current spelling list');
assert(index.includes('this.terms[candidate]?.aliases?.includes(typed)'), 'Multiform cell aliases must be accepted for reverse recall');
console.log('PASS: 8 accumulated known cells, 7 current words, alias handling and independent source structure');
