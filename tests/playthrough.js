// Comprehensive playthrough harness for Etymancer's Quest.
// Run from the repository with: node tests/playthrough.js
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

let store = {};
const els = {};
const container = {dataset: {screen: 'menu'}};
const ID_LIST = ['word-set','level','gold','mana','max-mana','streak','intelligence',
    'strength','armor','weapon','game-area','answer-input','new-game-btn'];

function resetDom() {
    container.dataset.screen = 'menu';
    ID_LIST.forEach(id => els[id] = {
        textContent:'', innerHTML:'', value:'', focus(){ this.focused = true; }, focused:false, onclick:null,
        querySelector(){ return null; }, appendChild(){}, parentNode:null
    });
}
resetDom();
const timers = [];
global.document = {
    getElementById: id => els[id] || null,
    querySelector: selector => selector === '.game-container' ? container : null,
    createElement: () => ({
        textContent:'', innerHTML:'', className:'', querySelector(){ return null; },
        appendChild(){}, remove(){}, setAttribute(){}
    })
};
global.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k,v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
};
global.setTimeout = fn => { timers.push(fn); };

function loadGame() {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const inline = html.match(/<script>([\s\S]*?)<\/script>/g).pop()
        .replace(/^<script>/, '').replace(/<\/script>$/, '');
    const extensions = [
        'src/core/mastery.js',
        'src/core/mastery-spacing.js',
        'src/ui/ui.js',
        'src/ui/grimoire-sort.js',
        'src/features/boss-flow.js',
        'src/core/flow-state.js',
        'src/ui/ui-navigation.js',
        'src/features/inventory.js'
    ];
    const data = ['src/data/roots.js','src/data/roots-list-11.js','src/data/roots-list-12.js','src/data/words.js','src/data/vocab-archive.js','src/data/equipment.js'];
    const src = data
        .map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n')
        + '\n' + inline
        + '\n' + extensions.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n')
        + '\nmodule.exports = {game, EtymancerGame, WORD_SETS};';
    const mod = {exports:{}};
    new Function('module','document','localStorage','setTimeout', src)
        (mod, global.document, global.localStorage, global.setTimeout);
    return mod.exports;
}

let pass = 0;
const failures = [];
function check(label, cond, detail='') {
    if (cond) pass++;
    else failures.push(`${label}${detail ? ' — ' + detail : ''}`);
}
function eq(label, actual, expected) {
    check(label, actual === expected, `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}
function section(name) { console.log(`\n=== ${name} ===`); }
const html = () => els['game-area'].innerHTML;
function correctAnswerFor(g) {
    const {type, term} = g.currentAnswer;
    return type === 'definition' ? g.getDefinitionsForTerm(term)[0] : term;
}
function answer(g, value) { els['answer-input'].value = value; g.submitAnswer(); }
function freshGame(setId) {
    store = {}; resetDom(); timers.length = 0;
    const m = loadGame();
    m.game.chooseWordSet(setId);
    m.game.newGame();
    return m;
}

section('1. Boot, lists, save isolation');
{
    store = {}; resetDom();
    const m = loadGame();
    m.game.showStart();
    check('first launch shows picker', html().includes('The Word Within the Word') && html().includes('Spelling / Vocabulary'));
    m.game.chooseWordSet('roots');
    eq('roots list active', m.game.wordSet.id, 'roots');
    eq('original Roots list is labeled List #10', m.game.wordSet.name, 'The Word Within the Word · List #10');
    eq('List #10 retains the original 25 word parts', Object.keys(m.game.terms).length, 25);
    eq('starting INT includes gear', m.game.player.intelligence, 15);
    eq('starting STR', m.game.player.strength, 10);
    m.game.player.gold = 123; m.game.saveGame();
    m.game.chooseWordSet('words');
    eq('words list has independent save', m.game.player.gold, 0);
    m.game.player.gold = 42; m.game.saveGame();
    m.game.chooseWordSet('roots');
    eq('roots save restored', m.game.player.gold, 123);
    m.game.chooseWordSet('roots11');
    eq('List #11 Grimoire active', m.game.wordSet.id, 'roots11');
    eq('List #11 retains its numbered label', m.game.wordSet.name, 'The Word Within the Word · List #11');
    eq('List #11 contains exactly 25 word parts', Object.keys(m.game.terms).length, 25);
    eq('List #11 suffix is preserved', m.game.getDefinitionsForTerm('-i')[0], 'plural');
    eq('List #11 starts with independent gold', m.game.player.gold, 0);
    m.game.currentAnswer = {type: 'term', term: 'ag', definition: 'to do'};
    check('shared meaning accepts either ag or act in reverse', m.game.evaluateAnswer('ag') && m.game.evaluateAnswer('act'));
    m.game.player.gold = 19; m.game.saveGame();
    m.game.chooseWordSet('roots');
    eq('original roots progress survives List #11 selection', m.game.player.gold, 123);
    m.game.chooseWordSet('roots11');
    eq('List #11 progress survives switching', m.game.player.gold, 19);
    m.game.chooseWordSet('words');
    eq('vocabulary words progress survives List #11 selection', m.game.player.gold, 42);
    m.game.chooseWordSet('roots12');
    eq('List #12 Grimoire active', m.game.wordSet.id, 'roots12');
    eq('List #12 has the numbered display name', m.game.wordSet.name, 'The Word Within the Word · List #12');
    eq('List #12 contains exactly 25 word parts', Object.keys(m.game.terms).length, 25);
    eq('List #12 preserves initial an- prefix and meaning', m.game.getDefinitionsForTerm('an-')[0], 'without');
    eq('List #12 preserves -be suffix and meaning', m.game.getDefinitionsForTerm('-be')[0], 'life');
    check('List #12 has example words for new word parts', m.game.getExamplesForTerm('cyan').includes('pyocyanin'));
    eq('List #12 starts with separate progress', m.game.player.gold, 0);
    m.game.player.gold = 29; m.game.saveGame();
    m.game.chooseWordSet('roots');
    eq('List #10 gold survives List #12 selection', m.game.player.gold, 123);
    m.game.chooseWordSet('roots11');
    eq('List #11 gold survives List #12 selection', m.game.player.gold, 19);
    m.game.chooseWordSet('words');
    eq('Vocabulary Words gold survives List #12 selection', m.game.player.gold, 42);
    m.game.chooseWordSet('roots12');
    eq('List #12 gold survives switching Grimoires', m.game.player.gold, 29);

}

section('2. Casting, streaks, rewards, answer matching');
{
    const {game} = freshGame('roots');
    game.askQuestion();
    const firstGold = game.getGoldReward();
    answer(game, correctAnswerFor(game));
    eq('correct cast increments streak', game.player.streak, 1);
    eq('correct cast awards gold', game.player.gold, firstGold);
    eq('correct cast awards mana', game.player.mana, 5);

    game.askQuestion();
    answer(game, correctAnswerFor(game));
    eq('second correct starts combo', game.getComboMultiplier(), 2);

    game.askQuestion();
    answer(game, 'zzzzz');
    eq('miss resets streak', game.player.streak, 0);
    check('miss reveals answer', /fizzles/i.test(html()));

    const sampleRoot = Object.keys(game.terms)[0];
    const sampleDefinition = game.getDefinitionsForTerm(sampleRoot)[0];
    const significantWord = sampleDefinition.split(/[\s,/]+/)
        .find(word => word.length >= 3 && !['the','and','for','with'].includes(word));
    check('significant definition word accepted', game.isDefinitionMatch(significantWord, sampleDefinition));
    game.currentAnswer = {type:'term', term:sampleRoot, definition:sampleDefinition};
    check('reverse root accepted', game.evaluateAnswer(sampleRoot));
}

section('3. Grouped Grimoire chooser and cumulative spelling worksheets');
{
    const {game} = freshGame('words');
    game.openGrimoire();
    check('Grimoire first presents exactly two categories',
        (html().match(/class="spellbook-card"/g) || []).length === 2);
    check('both study families are named', html().includes('The Word Within the Word') &&
        html().includes('Spelling / Vocabulary'));
    check('no individual worksheets shown before category choice', !html().includes('Tuck B'));
    game.chooseGrimoireCategory('word-within-word');
    check('roots family contains all three numbered lists', html().includes('List #10') &&
        html().includes('List #11') && html().includes('List #12'));
    check('roots family excludes spelling lists', !html().includes('Tuck A'));
    game.openGrimoire();
    game.chooseGrimoireCategory('spelling-vocab');
    check('spelling category contains nine chronological sheets', 
        (html().match(/spellbook-card/g) || []).length === 9 &&
        html().includes('Tuck A') && html().includes('Tuck B') &&
        html().includes('Crispin 2') && html().includes('21 Balloons 2'));
    check('spelling category excludes numbered roots', !html().includes('List #11'));
    eq('Tuck B keeps the original words save ID', game.wordSet.id, 'words');
    eq('Tuck B contains five cells and six words', Object.keys(game.terms).length, 11);
    check('Tuck B has no later cells', !game.terms['mal-'] && !game.terms['am, ami-']);
    check('Tuck B retains prior words', !!game.terms.acrimonious);
    const tuckBForward = html();
    const tuckBCells = tuckBForward.indexOf('aria-label="Cells"');
    const tuckBWords = tuckBForward.indexOf('aria-label="Vocabulary Words"');
    check('Tuck B displays cells before vocabulary words', tuckBCells >= 0 && tuckBWords > tuckBCells);
    check('Tuck B group counts are five cells and six words',
        tuckBForward.slice(tuckBCells,tuckBWords).includes('5 terms') &&
        tuckBForward.slice(tuckBWords).includes('6 terms'));
    check('Tuck B does not mix words into cell rows',
        !tuckBForward.slice(tuckBCells,tuckBWords).includes('class="grimoire-prompt">acrimonious') &&
        tuckBForward.slice(tuckBWords).includes('class="grimoire-prompt">acrimonious'));
    check('cell rows remain alphabetically ordered',
        tuckBForward.slice(tuckBCells,tuckBWords).indexOf('class="grimoire-prompt">con') <
        tuckBForward.slice(tuckBCells,tuckBWords).indexOf('class="grimoire-prompt">dolor'));
    game.player.gold = 65; game.saveGame();

    game.selectSpellbookForSetup('tuckA');
    eq('Tuck A contains two cells and six words', Object.keys(game.terms).length, 8);
    check('Tuck A excludes Tuck B cells', !game.terms.gress && !game.terms.dolor);
    game.selectSpellbookForSetup('tuckC');
    eq('Tuck C contains nine cells and six words', Object.keys(game.terms).length, 15);
    check('Tuck C excludes later Crispin words', !game.terms.strident);
    game.selectSpellbookForSetup('crispin1');
    eq('Crispin 1 has ten cells', Object.keys(game.terms).length, 16);
    game.currentAnswer = {type:'definition', term:'in-'};
    check('the in- cell accepts both in and not', game.evaluateAnswer('in') && game.evaluateAnswer('not'));
    game.currentAnswer = {type:'definition', term:'ish-'};
    check('the ish- cell accepts both printed meanings', game.evaluateAnswer('relating to') && game.evaluateAnswer('characteristic'));
    game.selectSpellbookForSetup('crispin2');
    eq('Crispin 2 has fourteen cells', Object.keys(game.terms).length, 20);
    game.selectSpellbookForSetup('crispin4');
    eq('Crispin 4 has seventeen cells', Object.keys(game.terms).length, 23);
    game.selectSpellbookForSetup('crispinMA5');
    eq('Crispin & Middle Ages 5 has twenty cells', Object.keys(game.terms).length, 26);
    game.selectSpellbookForSetup('balloons1');
    eq('21 Balloons 1 has twenty-one cells and seven words', Object.keys(game.terms).length, 28);
    check('mal- is introduced in Balloons 1', !!game.terms['mal-'] && !game.terms['am, ami-']);
    game.selectSpellbookForSetup('words21');
    eq('21 Balloons 2 has twenty-three cells and seven words', Object.keys(game.terms).length, 30);
    check('Balloons 2 inherits mal- but excludes older weekly words', !!game.terms['mal-'] &&
        !game.terms.flotsam && !game.terms.acrimonious);
    const balloonsForward = html();
    const balloonsCells = balloonsForward.indexOf('aria-label="Cells"');
    const balloonsWords = balloonsForward.indexOf('aria-label="Vocabulary Words"');
    check('Balloons 2 has separate review sections in the correct order',
        balloonsCells >= 0 && balloonsWords > balloonsCells);
    check('Balloons 2 review shows 23 cumulative cells and 7 weekly words',
        balloonsForward.slice(balloonsCells,balloonsWords).includes('23 terms') &&
        balloonsForward.slice(balloonsWords).includes('7 terms'));
    check('Balloons 2 puts mal- only under cells and fickle only under words',
        balloonsForward.slice(balloonsCells,balloonsWords).includes('class="grimoire-prompt">mal-') &&
        !balloonsForward.slice(balloonsCells,balloonsWords).includes('class="grimoire-prompt">fickle') &&
        balloonsForward.slice(balloonsWords).includes('class="grimoire-prompt">fickle'));
    game.setGrimoireDirection('reverse');
    const balloonsReverse = html();
    const reverseCells = balloonsReverse.indexOf('aria-label="Cells"');
    const reverseWords = balloonsReverse.indexOf('aria-label="Vocabulary Words"');
    check('reverse review keeps both sections and their counts',
        reverseCells >= 0 && reverseWords > reverseCells &&
        balloonsReverse.slice(reverseCells,reverseWords).includes('23 terms') &&
        balloonsReverse.slice(reverseWords).includes('7 terms'));
    check('reverse review keeps cells and words in the correct sections',
        balloonsReverse.slice(reverseCells,reverseWords).includes('class="grimoire-answer">am, ami-') &&
        !balloonsReverse.slice(reverseCells,reverseWords).includes('class="grimoire-answer">fickle') &&
        balloonsReverse.slice(reverseWords).includes('class="grimoire-answer">fickle'));
    game.setGrimoireDirection('forward');
    game.currentAnswer = {type:'definition', term:'desolate'};
    check('latest word accepts both meanings', game.getDefinitionsForTerm('desolate').every(d => game.evaluateAnswer(d)));
    check('single printed meaning deserted is accepted', game.evaluateAnswer('deserted'));
    check('single printed meaning miserable is accepted', game.evaluateAnswer('miserable'));
    check('two correct meanings in one answer are accepted', game.evaluateAnswer('deserted, miserable'));
    check('two correct meanings with semicolon are accepted', game.evaluateAnswer('miserable; deserted'));
    check('mixed correct and incorrect meanings are rejected', !game.evaluateAnswer('deserted, banana'));
    check('empty additional meaning is rejected', !game.evaluateAnswer('deserted,'));
    game.currentAnswer = {type:'definition', term:'cordial'};
    check('single school definition containing a comma still works',
        game.evaluateAnswer('warm, gracious and welcoming'));
    game.currentAnswer = {type:'definition', term:'desolate'};
    check('parenthetical context is ignored', game.isDefinitionMatch('deserted', 'deserted (place)'));
    game.currentAnswer = {type:'term', term:'am, ami-', definition:'love'};
    check('multi-form cell accepts am and ami', game.evaluateAnswer('am') && game.evaluateAnswer('ami'));
    game.currentAnswer = {type:'term', term:'ign/ignis-', definition:'fire'};
    check('historic multi-form cell accepts ignis', game.evaluateAnswer('ignis'));
    // The school's cumulative cell sheet, not a paraphrase, defines accepted meanings.
    const checkedDefinitions = {
        re: ['back', 'again'],
        'dom-': ['master', 'house'],
        'super-': ['above', 'beyond'],
        'sur-': ['over', 'above'],
        'it-': ['go'],
        'port-': ['carry'],
        'fug-': ['flee']
    };
    for (const [term, definitions] of Object.entries(checkedDefinitions)) {
        game.currentAnswer = {type:'definition', term};
        for (const definition of definitions) {
            check(`school meaning ${term}: ${definition} accepted`, game.evaluateAnswer(definition));
        }
        eq(`school definitions for ${term} are exact`, JSON.stringify(game.getDefinitionsForTerm(term)),
           JSON.stringify(definitions));
    }
    game.currentAnswer = {type:'term', term:'super-', definition:'above'};
    check('reverse recall accepts super- and sur- for above',
        game.evaluateAnswer('super-') && game.evaluateAnswer('sur-'));

    game.player.gold = 24; game.saveGame();
    game.selectSpellbookForSetup('words');
    eq('Tuck B save still independent', game.player.gold, 65);
    game.selectSpellbookForSetup('words21');
    eq('Balloons 2 save still independent', game.player.gold, 24);
    game.openGrimoire();
    check('returning to Grimoire shows categories first', html().includes('Choose your study material.'));
    game.chooseGrimoireCategory('word-within-word');
    game.selectSpellbookForSetup('roots11');
    check('Word Within the Word keeps its original ungrouped review',
        html().includes('class="grimoire-list"') && !html().includes('class="grimoire-term-group"'));
}

section('4. Shop and gear replacement');
{
    const {game} = freshGame('roots');
    game.player.gold = 1000;
    const s0 = game.player.strength, i0 = game.player.intelligence;
    game.buyItem('leather armor');
    eq('armor purchase replaces old armor STR', game.player.strength, s0 + 5);
    eq('armor purchase removes old armor INT', game.player.intelligence, i0 - 3);
    game.buyItem('magic wand');
    eq('weapon purchase equips wand', game.player.weapon, 'magic wand');
    const before = {str:game.player.strength, int:game.player.intelligence};
    game.equipItem('cloth robe');
    check('vault re-equip changes stats', game.player.strength !== before.str || game.player.intelligence !== before.int);

    const g2 = freshGame('roots').game;
    g2.player.gold = 10000;
    eq('first mana crystal costs 300', g2.manaUpgrade().cost, 300);
    g2.buyManaUpgrade();
    eq('mana crystal raises max mana', g2.player.maxMana, 40);
}

section('5. Duel Cast and Channel');
{
    const {game} = freshGame('roots');
    game.player.mana = 30;
    game.startDuel('Lexivore');
    game.duel.bossHp = game.duel.bossMaxHp = 100000;
    game.duel.playerHp = game.duel.playerMaxHp = 100000;
    game.duelTurn();
    const base = game.baseSpellDamage() + (game.duel.duelStreak + 1) * 2;
    const hp = game.duel.bossHp;
    els['answer-input'].value = correctAnswerFor(game);
    game.duelCast(false);
    eq('normal duel cast deals advertised damage', hp - game.duel.bossHp, base);

    game.duel.bossHp = game.duel.bossMaxHp = 100000;
    game.duel.playerHp = game.duel.playerMaxHp = 100000;
    game.duelTurn();
    const plain = game.baseSpellDamage() + (game.duel.duelStreak + 1) * 2;
    const hp2 = game.duel.bossHp, mana2 = game.player.mana;
    els['answer-input'].value = correctAnswerFor(game);
    game.duelCast(true);
    eq('channel doubles damage', hp2 - game.duel.bossHp, plain * 2);
    eq('channel costs 10 mana', mana2 - game.player.mana, 10);
}

section('6. Legacy save migration');
{
    store = {}; resetDom();
    store.etymancerSave = JSON.stringify({
        player:{level:4,strength:88,intelligence:91,gold:320,mana:12,maxMana:30,streak:3,
            armor:'plate armor',weapon:'magic wand',ownedItems:['cloth robe','wooden staff','plate armor','magic wand']},
        questionsAnswered:41,
        questionPool:[{root:'graph',type:'root'}]
    });
    localStorage.setItem('etymancerWordSet','roots');
    const m = loadGame();
    eq('legacy level kept', m.game.player.level, 4);
    eq('legacy STR normalized to equipped gear', m.game.player.strength, 25);
    eq('legacy INT normalized to equipped gear', m.game.player.intelligence, 20);
    check('legacy save key removed', localStorage.getItem('etymancerSave') === null);
}

section('7. Mastery progression and adaptive review');
{
    const {game} = freshGame('roots');
    const rootTerms = Object.keys(game.terms);
    const term = rootTerms[0];
    const strong = rootTerms[1];
    check('mastery test has two valid roots', Boolean(term && strong));
    eq('fresh term starts New', game.masteryStage(term), 'New');
    eq('New weight', game.masteryWeight(term), 5);

    game.recordMastery(term, true);
    eq('first correct -> Learning', game.masteryStage(term), 'Learning');
    game.recordMastery(term, true);
    game.recordMastery(term, true);
    eq('third correct -> Familiar', game.masteryStage(term), 'Familiar');
    for (let i = 0; i < 3; i++) game.recordMastery(term, true);
    eq('six correct -> Mastered', game.masteryStage(term), 'Mastered');
    eq('Mastered stays in rotation', game.masteryWeight(term), 1);

    game.saveGame();
    const m2 = loadGame();
    eq('mastery survives reload', m2.game.masteryStage(term), 'Mastered');
    eq('attempts survive reload', m2.game.mastery[term]?.attempts, 6);

    m2.game.recordMastery(term, false);
    eq('miss demotes Mastered -> Familiar', m2.game.masteryStage(term), 'Familiar');
    eq('recent miss boosts review weight', m2.game.masteryWeight(term), 4);
    m2.game.recordMastery(term, false);
    eq('second miss demotes Familiar -> Learning', m2.game.masteryStage(term), 'Learning');
    eq('Learning recent-miss weight', m2.game.masteryWeight(term), 6);

    for (let i = 0; i < 6; i++) m2.game.recordMastery(strong, true);

    m2.game.masterySequence += 3;
    m2.game.refillQuestionPool();
    const weakCount = m2.game.questionPool.filter(q => q.term === term).length;
    const strongCount = m2.game.questionPool.filter(q => q.term === strong).length;
    check('adaptive pool repeats weak terms more often', weakCount > strongCount, `${weakCount} vs ${strongCount}`);

    const recentTerm = rootTerms[2];
    m2.game.recordMastery(recentTerm, true);
    m2.game.refillQuestionPool();
    eq('recent term excluded from full question pool',
        m2.game.questionPool.filter(q => q.term === recentTerm).length, 0);
    m2.game.masterySequence += 3;
    m2.game.refillQuestionPool();
    check('recent term returns after spacing window',
        m2.game.questionPool.some(q => q.term === recentTerm));

    const summary = m2.game.masterySummary();
    eq('mastery buckets add to total', summary.New + summary.Learning + summary.Familiar + summary.Mastered, summary.total);

    m2.game.saveGame();
    m2.game.chooseWordSet('words');
    const wordTerm = Object.keys(m2.game.terms)[0];
    m2.game.recordMastery(wordTerm, true);
    eq('other list has independent mastery', m2.game.masteryStage(wordTerm), 'Learning');
    m2.game.newGame();
    eq('New Game resets active mastery', m2.game.masteryStage(wordTerm), 'New');
    m2.game.chooseWordSet('roots');
    eq('other list mastery survives', m2.game.masteryStage(term), 'Learning');
}

section('8. Browser-session flow journeys');
{
    store = {}; resetDom();
    localStorage.setItem('etymancerWordSet', 'roots');
    localStorage.setItem('etymancerSave:roots', JSON.stringify({
        player: {...freshGame('roots').game.player, gold: 77},
        questionsAnswered: 23,
        questionPool: []
    }));
    resetDom();
    const cold = loadGame().game;
    check('cold load with saved progress says adventure ready', html().includes('Your adventure is ready to begin.'));
    check('cold load offers Begin Casting', html().includes('Begin Casting'));
    check('cold load does not offer Continue Casting', !html().includes('Continue Casting'));
    eq('cold load preserves saved spell count', cold.questionsAnswered, 23);
    eq('cold load preserves saved gold', cold.player.gold, 77);

    const {game} = freshGame('roots');
    game.questionsAnswered = 9;
    game.askQuestion();
    eq('debug-equivalent setup reaches spell 10', game.questionsAnswered, 10);
    answer(game, correctAnswerFor(game));
    check('spell 10 result remains visible', html().includes('Continue'));
    check('spell 10 does not auto-offer boss', !html().includes('air crackles'));
    eq('spell 10 flow state is casting result', game.flow.gameplayState, 'casting-result');
    game.nextQuestion();
    check('Continue opens boss offer', html().includes('air crackles'));
    eq('boss offer remains spell 10', game.questionsAnswered, 10);
    eq('boss offer flow state recorded', game.flow.gameplayState, 'boss-offer');

    game.showSpellbookSetup();
    game.showMainMenu();
    eq('boss-offer detour does not create spell 11', game.questionsAnswered, 10);
    game.askQuestion();
    check('boss-offer chained detour returns to boss offer', html().includes('air crackles'));
    eq('boss-offer chained detour still spell 10', game.questionsAnswered, 10);

    game.startDuel('Lexivore');
    game.duel.bossHp -= 7;
    const bossHp = game.duel.bossHp;
    const playerHp = game.duel.playerHp;
    const duelQuestion = game.currentQuestion;
    game.showMainMenu();
    game.showSpellbookSetup();
    game.showShop();
    game.showMainMenu();
    game.askQuestion();
    eq('duel detour preserves boss HP', game.duel.bossHp, bossHp);
    eq('duel detour preserves player HP', game.duel.playerHp, playerHp);
    eq('duel detour preserves question', game.currentQuestion, duelQuestion);
    eq('duel detour returns to duel question', game.flow.gameplayState, 'duel-question');

    els['answer-input'].value = 'partial duel answer';
    game.showSpellbookSetup();
    game.showMainMenu();
    game.askQuestion();
    eq('duel draft survives detour', els['answer-input'].value, 'partial duel answer');

    const normal = freshGame('roots').game;
    normal.askQuestion();
    answer(normal, correctAnswerFor(normal));
    const resultQuestion = normal.currentQuestion;
    eq('normal result state recorded', normal.flow.gameplayState, 'casting-result');
    normal.showSpellbookSetup();
    normal.showMainMenu();
    normal.askQuestion();
    eq('result detour returns to result state', normal.flow.gameplayState, 'casting-result');
    eq('result detour preserves question', normal.currentQuestion, resultQuestion);
    check('result detour still shows Continue', html().includes('Continue'));

    normal.showSpellbookSetup();
    normal.selectSpellbookForSetup('words');
    check('Grimoire switch clears old return target', !normal.flow.returnTo);
    eq('Grimoire switch activates words', normal.wordSet.id, 'words');
}

console.log(`\n=== RESULT: ${pass} checks passed, ${failures.length} failed ===`);
if (failures.length) {
    console.log('\nFAILURES:');
    failures.forEach(f => console.log(' x ' + f));
    process.exitCode = 1;
}
