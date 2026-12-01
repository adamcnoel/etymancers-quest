// Source-transcription and game-wiring regression for Word Within the Word — List #12.
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const dataSource = fs.readFileSync(path.join(root, 'src/data/roots-list-12.js'), 'utf8');
const entries = new Function(dataSource + '\nreturn ROOTS_LIST_12;')();
const expected = {
    "an-": {
        "definition": "without",
        "origin": "Greek",
        "exampleCount": 5
    },
    "ab": {
        "definition": "away",
        "origin": "Latin",
        "exampleCount": 7
    },
    "mel": {
        "definition": "song",
        "origin": "Greek",
        "exampleCount": 5
    },
    "aden": {
        "definition": "gland",
        "origin": "Greek",
        "exampleCount": 4
    },
    "aer": {
        "definition": "air",
        "origin": "Greek",
        "exampleCount": 7
    },
    "alb": {
        "definition": "white",
        "origin": "Latin",
        "exampleCount": 6
    },
    "ase": {
        "definition": "enzyme",
        "origin": "Greek",
        "exampleCount": 4
    },
    "epi": {
        "definition": "on",
        "origin": "Greek",
        "exampleCount": 6
    },
    "hum": {
        "definition": "earth",
        "origin": "Latin",
        "exampleCount": 6
    },
    "-be": {
        "definition": "life",
        "origin": "Greek",
        "exampleCount": 3
    },
    "bon": {
        "definition": "good",
        "origin": "Latin",
        "exampleCount": 7
    },
    "struct": {
        "definition": "build",
        "origin": "Latin",
        "exampleCount": 6
    },
    "chlor": {
        "definition": "green",
        "origin": "Greek",
        "exampleCount": 4
    },
    "cyan": {
        "definition": "blue",
        "origin": "Greek",
        "exampleCount": 6
    },
    "cyt": {
        "definition": "cell",
        "origin": "Greek",
        "exampleCount": 5
    },
    "diplo": {
        "definition": "double",
        "origin": "Greek",
        "exampleCount": 5
    },
    "dys": {
        "definition": "bad",
        "origin": "Greek",
        "exampleCount": 5
    },
    "eco": {
        "definition": "house",
        "origin": "Greek",
        "exampleCount": 6
    },
    "emia": {
        "definition": "blood",
        "origin": "Greek",
        "exampleCount": 4
    },
    "enter": {
        "definition": "intestine",
        "origin": "Latin",
        "exampleCount": 4
    },
    "erythro": {
        "definition": "red",
        "origin": "Greek",
        "exampleCount": 4
    },
    "idio": {
        "definition": "peculiar",
        "origin": "Greek",
        "exampleCount": 5
    },
    "exo": {
        "definition": "out",
        "origin": "Greek",
        "exampleCount": 7
    },
    "im": {
        "definition": "not",
        "origin": "Latin",
        "exampleCount": 6
    },
    "fil": {
        "definition": "thread",
        "origin": "Latin",
        "exampleCount": 6
    }
};
const keys = Object.keys(entries);

assert.strictEqual(keys.length, 25, 'There must be 25 unique word parts');
assert.deepStrictEqual(keys, Object.keys(expected), 'Terms and their printed order should match the study sheet');
let exampleTotal = 0;
for (const [term, baseline] of Object.entries(expected)) {
    const actual = entries[term];
    assert.strictEqual(actual.definition, baseline.definition, `Definition differs for ${term}`);
    assert.strictEqual(actual.origin, baseline.origin, `Origin differs for ${term}`);
    assert(Array.isArray(actual.examples), `Missing examples for ${term}`);
    assert.strictEqual(actual.examples.length, baseline.exampleCount, `Incorrect number of examples for ${term}`);
    assert(actual.examples.every(s => typeof s === 'string' && s.trim() === s && s.length), `Malformed example for ${term}`);
    exampleTotal += actual.examples.length;
}
assert.strictEqual(exampleTotal, 133, 'Total example words should match scanned sheet');
assert.deepStrictEqual(entries['an-'].examples, ['anemia', 'anechoic', 'anaerobic', 'anorexia', 'anarchy']);
assert.deepStrictEqual(entries['-be'].examples, ['microbe', 'aerobe', 'anaerobe']);
assert(entries.bon.examples.includes('bon vivant'));
assert(entries.cyan.examples.includes('pyocyanin'));
assert(entries.fil.examples.includes('filicineae'));
assert.strictEqual(entries.enter.origin, 'Latin', 'Retain the origin label printed on the sheet');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(html.includes('src="src/data/roots-list-12.js"'), 'List #12 browser script path must be declared');
assert(html.includes('rawData: ROOTS_LIST_12'), 'List #12 must be selectable as its own Grimoire');
assert(html.includes('roots12: {'), 'List #12 must have a distinct, stable save ID');
console.log(`PASS: List #12 — ${keys.length} roots, ${exampleTotal} examples, printed definitions/origins, separate Grimoire wiring`);
