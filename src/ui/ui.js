// Responsive screen/navigation layer for Etymancer's Quest.
// Keeps presentation concerns outside the learning/RPG engine so each view can
// grow independently (Grimoire, richer shop, character detail, art, etc.).
(function () {
    if (typeof EtymancerGame === 'undefined' || typeof game === 'undefined') return;

    const proto = EtymancerGame.prototype;
    if (proto.__uiShellInstalled) return;
    proto.__uiShellInstalled = true;

    const originalAskQuestion = proto.askQuestion;
    const originalShowCastResult = proto.showCastResult;
    const originalOfferBossFight = proto.offerBossFight;
    const originalDuelTurn = proto.duelTurn;
    const originalWinDuel = proto.winDuel;
    const originalLoseDuel = proto.loseDuel;
    const originalShowShop = proto.showShop;
    const originalShowPurchaseResult = proto.showPurchaseResult;
    const originalShowPurchaseFailure = proto.showPurchaseFailure;
    const originalUpdateStats = proto.updateStats;

    let grimoireDirection = 'forward';

    proto.grimoireSetsForSelection = function () {
        return Object.values(WORD_SETS)
            .filter(set => set.category === this._grimoireCategory)
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    };

    // Every new trip into Grimoire begins with the two study families.
    proto.openGrimoire = function () {
        this._grimoireCategory = null;
        this.showSpellbookSetup();
    };

    proto.chooseGrimoireCategory = function (category) {
        if (category !== 'word-within-word' && category !== 'spelling-vocab') return;
        this._grimoireCategory = category;
        this.showSpellbookSetup();
    };

    function area() {
        return document.getElementById('game-area');
    }

    function shell() {
        return document.querySelector('.game-container');
    }

    function safe(text) {
        if (game.escapeHtml) return game.escapeHtml(text);
        return String(text);
    }

    function masteryFor(term) {
        return typeof game.masteryStage === 'function' ? game.masteryStage(term) : 'New';
    }

    function masterySummary() {
        return typeof game.masterySummary === 'function'
            ? game.masterySummary()
            : {New: Object.keys(game.terms || {}).length, Learning: 0, Familiar: 0, Mastered: 0, total: Object.keys(game.terms || {}).length};
    }

    proto.ensureUiShell = function () {
        const main = document.querySelector('.main-panel');
        const gameArea = area();
        if (!main || !gameArea) return;

        if (!document.getElementById('compact-hud')) {
            const hud = document.createElement('button');
            hud.id = 'compact-hud';
            hud.className = 'compact-hud';
            hud.type = 'button';
            hud.setAttribute('aria-label', 'Open Etymancer character sheet');
            hud.onclick = () => this.showCharacterSheet();
            main.insertBefore(hud, gameArea);
        }

        if (!document.getElementById('gameplay-nav')) {
            const nav = document.createElement('nav');
            nav.id = 'gameplay-nav';
            nav.className = 'gameplay-nav';
            nav.setAttribute('aria-label', 'Game navigation');
            nav.innerHTML = `
                <button type="button" onclick="game.showMainMenu()">Menu</button>
                <button type="button" onclick="game.openGrimoire()">Grimoire</button>
                <button type="button" onclick="game.showShop()">Emporium</button>`;
            main.appendChild(nav);
        }
    };

    proto.setScreen = function (name) {
        this.ensureUiShell();
        const container = shell();
        if (container) container.dataset.screen = name;
        this.updateCompactHud();
    };

    proto.updateCompactHud = function () {
        const hud = document.getElementById('compact-hud');
        if (!hud || !this.player || !this.wordSet) return;
        const summary = masterySummary();
        hud.innerHTML = `
            <span class="hud-primary">Lv ${this.player.level}</span>
            <span>${this.player.gold}g</span>
            <span>Mana ${this.player.mana}/${this.player.maxMana}</span>
            <span>Streak ${this.player.streak}</span>
            <span>${summary.Mastered}/${summary.total} mastered</span>
            <span class="hud-open">Etymancer ▸</span>`;
    };

    proto.showMainMenu = function () {
        this.setScreen('menu');
        const gameArea = area();
        if (!gameArea) return;

        const hasGame = !!(this.wordSet && this.player);
        const summary = hasGame ? masterySummary() : null;
        gameArea.innerHTML = `
            <section class="screen-section menu-screen">
                <div class="screen-kicker">MAIN MENU</div>
                ${hasGame ? `
                    <div class="menu-status-card">
                        <div class="screen-title">Welcome back, Etymancer.</div>
                        <div>${safe(this.wordSet.name)} · Level ${this.player.level}</div>
                        <div class="examples">${summary.Mastered}/${summary.total} mastered · ${this.player.gold} gold · Mana ${this.player.mana}/${this.player.maxMana}</div>
                    </div>
                    <div class="menu-actions">
                        <button class="primary-action" onclick="game.askQuestion()">Continue Casting</button>
                        <button onclick="game.openGrimoire()">Grimoire</button>
                        <button onclick="game.showCharacterSheet()">Etymancer</button>
                        <button onclick="game.showShop()">Arcane Emporium</button>
                        <button onclick="game.showHelp()">How to Play</button>
                        <button onclick="game.showResetConfirm()">Reset Grimoire</button>
                    </div>` : `
                    <div class="screen-title">Choose a Grimoire to begin.</div>
                    <div class="examples">Review the material before casting, then enter the dungeon when you're ready.</div>
                    <div class="menu-actions">
                        <button class="primary-action" onclick="game.showSpellbookSetup()">Choose Grimoire</button>
                        <button onclick="game.showHelp()">How to Play</button>
                    </div>`}
            </section>`;
    };

    proto.showResetConfirm = function () {
        this.setScreen('menu');
        if (!this.wordSet) return this.showSpellbookSetup();
        area().innerHTML = `
            <section class="screen-section">
                <div class="screen-kicker">RESET GRIMOIRE</div>
                <div class="screen-title">Reset ${safe(this.wordSet.name)}?</div>
                <p>This resets progress for this Grimoire only.</p>
                <div class="view-actions">
                    <button class="danger-action" onclick="game.showMainMenu()">Cancel</button>
                </div>
            </section>`;
    };

    proto.renderSpellbookCards = function () {
        return this.grimoireSetsForSelection().map(set => {
            const active = this.wordSet && set.id === this.wordSet.id;
            const count = Object.keys(set.terms).length;
            let progress = '';
            try {
                const saved = localStorage.getItem(`etymancerSave:${set.id}`);
                if (saved) {
                    const state = JSON.parse(saved);
                    const mastery = state.mastery || {};
                    const mastered = Object.values(mastery).filter(m => m && m.stage === 'Mastered').length;
                    progress = ` · ${mastered}/${count} mastered`;
                }
            } catch (err) {}

            return `<button class="spellbook-card ${active ? 'active' : ''}" onclick="game.selectSpellbookForSetup('${set.id}')">
                <span class="spellbook-name">${active ? '★ ' : ''}${safe(set.name)}</span>
                <span class="spellbook-meta">${safe(set.grade)} · ${count} ${safe(set.termLabel)}s${progress}</span>
                <span class="spellbook-blurb">${safe(set.blurb)}</span>
            </button>`;
        }).join('');
    };

    proto.selectSpellbookForSetup = function (setId) {
        if (!WORD_SETS[setId]) return;
        this._grimoireCategory = WORD_SETS[setId].category;
        if (!this.wordSet || this.wordSet.id !== setId) this.activateWordSet(setId);
        this.showSpellbookSetup();
    };

    proto.renderGrimoireRows = function () {
        if (!this.wordSet) return '';

        // Keep the existing row layout and mastery chips for either direction.
        // The sorting layer orders this.terms before calling this renderer.
        const renderTerms = terms => {
            if (grimoireDirection === 'reverse') {
                return terms.flatMap(term => this.getDefinitionsForTerm(term).map(definition => `
                    <div class="grimoire-row">
                        <div class="grimoire-prompt">${safe(definition)}</div>
                        <div class="grimoire-answer">${safe(term)}</div>
                        <div class="mastery-chip" data-stage="${masteryFor(term)}">${masteryFor(term)}</div>
                    </div>`)).join('');
            }

            return terms.map(term => {
                const definitions = this.getDefinitionsForTerm(term);
                const examples = this.getExamplesForTerm(term);
                return `<div class="grimoire-row">
                    <div class="grimoire-prompt">${safe(term)}</div>
                    <div class="grimoire-answer">
                        ${definitions.map(safe).join(' · ')}
                        ${examples.length ? `<div class="grimoire-examples">${examples.map(safe).join(', ')}</div>` : ''}
                    </div>
                    <div class="mastery-chip" data-stage="${masteryFor(term)}">${masteryFor(term)}</div>
                </div>`;
            }).join('');
        };

        const terms = Object.keys(this.terms);
        if (this.wordSet.category !== 'spelling-vocab' || !this.wordSet.cellTerms) {
            return renderTerms(terms);
        }

        const cellTerms = this.wordSet.cellTerms;
        const cells = terms.filter(term => Object.prototype.hasOwnProperty.call(cellTerms, term));
        const words = terms.filter(term => !Object.prototype.hasOwnProperty.call(cellTerms, term));

        const renderGroup = (title, groupTerms) => `
            <section class="grimoire-term-group" aria-label="${title}">
                <h3 class="grimoire-term-heading">
                    ${title}
                    <span class="grimoire-term-count">${groupTerms.length} terms</span>
                </h3>
                ${renderTerms(groupTerms)}
            </section>`;

        return renderGroup('Cells', cells) + renderGroup('Vocabulary Words', words);
    };

    proto.setGrimoireDirection = function (direction) {
        grimoireDirection = direction === 'reverse' ? 'reverse' : 'forward';
        this.showSpellbookSetup();
    };

    proto.showSpellbookSetup = function () {
        this.setScreen('spellbook');
        const gameArea = area();
        if (!gameArea) return;

        const activeContent = this.wordSet && this.wordSet.category === this._grimoireCategory ? `
            <section class="grimoire-panel">
                <div class="section-heading-row">
                    <div class="screen-title">${safe(this.wordSet.name)}</div>
                    <div class="segmented-control" aria-label="Grimoire review direction">
                        <button class="${grimoireDirection === 'forward' ? 'selected' : ''}" onclick="game.setGrimoireDirection('forward')">${safe(this.wordSet.termLabel)} → meaning</button>
                        <button class="${grimoireDirection === 'reverse' ? 'selected' : ''}" onclick="game.setGrimoireDirection('reverse')">meaning → ${safe(this.wordSet.termLabel)}</button>
                    </div>
                </div>
                <div class="grimoire-list">${this.renderGrimoireRows()}</div>
                <div class="view-actions sticky-actions">
                    <button class="primary-action" onclick="game.askQuestion()">${this.questionsAnswered ? 'Continue Casting' : 'Begin Casting'}</button>
                    <button onclick="game.showMainMenu()">Main Menu</button>
                </div>
            </section>` : `
            <section class="empty-grimoire">
                <div class="screen-title">Choose a Grimoire to review its contents.</div>
            </section>`;

        const choosingFamily = !this._grimoireCategory;
        const familyName = this._grimoireCategory === 'word-within-word'
            ? 'The Word Within the Word'
            : 'Spelling / Vocabulary';
        gameArea.innerHTML = choosingFamily ? `
            <section class="screen-section spellbook-setup">
                <div class="screen-kicker">GRIMOIRE</div>
                <div class="screen-title">Choose your study material.</div>
                <div class="spellbook-grid">
                    <button class="spellbook-card" onclick="game.chooseGrimoireCategory('word-within-word')">
                        <span class="spellbook-name">The Word Within the Word</span>
                        <span class="spellbook-blurb">Greek and Latin roots · numbered lists</span>
                    </button>
                    <button class="spellbook-card" onclick="game.chooseGrimoireCategory('spelling-vocab')">
                        <span class="spellbook-name">Spelling / Vocabulary</span>
                        <span class="spellbook-blurb">Weekly spelling lists · cumulative cells</span>
                    </button>
                </div>
                ${this.wordSet ? '<div class="view-actions"><button onclick="game.showMainMenu()">Main Menu</button></div>' : ''}
            </section>` : `
            <section class="screen-section spellbook-setup">
                <div class="screen-kicker">GRIMOIRE / ${safe(familyName)}</div>
                <div class="screen-title">Choose a list to study.</div>
                <div class="view-actions"><button onclick="game.openGrimoire()">Back to Categories</button></div>
                <div class="spellbook-grid">${this.renderSpellbookCards()}</div>
                ${activeContent}
            </section>`;
    };

    proto.showCharacterSheet = function () {
        if (!this.wordSet || !this.player) return this.showSpellbookSetup();
        this.setScreen('character');
        const summary = masterySummary();
        area().innerHTML = `
            <section class="screen-section character-sheet">
                <div class="screen-kicker">ETYMANCER // CHARACTER SHEET</div>
                <div class="screen-title">Level ${this.player.level} ${safe(this.wordSet.name)} Etymancer</div>
                <div class="character-grid">
                    <div class="detail-card">
                        <div class="detail-label">Resources</div>
                        <div class="detail-value">${this.player.gold} gold</div>
                        <div>Mana ${this.player.mana} / ${this.player.maxMana}</div>
                        <div>Streak ${this.player.streak}</div>
                    </div>
                    <div class="detail-card">
                        <div class="detail-label">Power</div>
                        <div class="detail-value">${this.player.intelligence} INT</div>
                        <div class="detail-value">${this.player.strength} STR</div>
                        <div>Base spell damage ${this.baseSpellDamage()}</div>
                    </div>
                    <div class="detail-card">
                        <div class="detail-label">Equipment</div>
                        <div>Robes: ${safe(this.player.armor)}</div>
                        <div>Staff: ${safe(this.player.weapon)}</div>
                        <button onclick="game.showShop()">Open Emporium</button>
                    </div>
                    <div class="detail-card mastery-card">
                        <div class="detail-label">Mastery</div>
                        <div class="detail-value">${summary.Mastered} / ${summary.total} mastered</div>
                        <div>${summary.Familiar} familiar · ${summary.Learning} learning · ${summary.New} new</div>
                        <button onclick="game.showSpellbookSetup()">Open Grimoire</button>
                    </div>
                </div>
                <div class="view-actions">
                    <button class="primary-action" onclick="game.askQuestion()">Back to Casting</button>
                    <button onclick="game.showMainMenu()">Main Menu</button>
                </div>
            </section>`;
    };

    proto.showStart = function () {
        this.showMainMenu();
    };

    proto.askQuestion = function () {
        const result = originalAskQuestion.call(this);
        this.setScreen('gameplay');
        return result;
    };

    proto.showCastResult = function (resultText, userAnswer) {
        const result = originalShowCastResult.call(this, resultText, userAnswer);
        this.setScreen('gameplay');
        return result;
    };

    proto.offerBossFight = function () {
        const result = originalOfferBossFight.call(this);
        this.setScreen('gameplay');
        return result;
    };

    proto.duelTurn = function () {
        const result = originalDuelTurn.call(this);
        this.setScreen('gameplay');
        return result;
    };

    proto.winDuel = function (outcome) {
        const result = originalWinDuel.call(this, outcome);
        this.setScreen('gameplay');
        return result;
    };

    proto.loseDuel = function (outcome) {
        const result = originalLoseDuel.call(this, outcome);
        this.setScreen('gameplay');
        return result;
    };

    proto.showShop = function () {
        const result = originalShowShop.call(this);
        const gameArea = area();
        if (gameArea) {
            gameArea.innerHTML = gameArea.innerHTML.replace(/ for you(?=\))/g, '');
            gameArea.innerHTML += `<div class="view-actions secondary-actions">
                <button onclick="game.showCharacterSheet()">Etymancer</button>
                <button onclick="game.showMainMenu()">Main Menu</button>
            </div>`;
        }
        this.setScreen('shop');
        return result;
    };

    proto.showPurchaseResult = function (message) {
        const result = originalShowPurchaseResult.call(this, message);
        this.setScreen('shop');
        return result;
    };

    proto.showPurchaseFailure = function (cost) {
        const result = originalShowPurchaseFailure.call(this, cost);
        this.setScreen('shop');
        return result;
    };

    proto.showHelp = function () {
        this.setScreen('support');
        area().innerHTML = `
            <section class="screen-section">
                <div class="screen-kicker">HOW TO PLAY</div>
                <div class="screen-title">Study words. Cast spells. Defeat bosses.</div>
                <p>Choose a Grimoire, review its material, then answer questions to earn gold and mana. Build streaks, buy stronger gear, and fight a boss every 10 spells.</p>
                <div class="detail-card">
                    <div class="detail-label">Casting</div>
                    <div>Correct answers earn gold and mana. Wrong answers or Fizzle break your streak but reveal the answer.</div>
                </div>
                <div class="detail-card">
                    <div class="detail-label">Combos</div>
                    <div>Consecutive correct answers raise your combo multiplier, increasing both gold and mana rewards.</div>
                </div>
                <div class="detail-card">
                    <div class="detail-label">Progression</div>
                    <div>Use gold in the Arcane Emporium to improve your gear and mana. Every 10 spells, a boss can challenge you to a duel.</div>
                </div>
                <div class="view-actions">
                    ${this.wordSet ? '<button class="primary-action" onclick="game.askQuestion()">Back to Casting</button>' : ''}
                    <button onclick="game.showMainMenu()">Main Menu</button>
                </div>
            </section>`;
    };

    proto.updateStats = function () {
        const result = originalUpdateStats.call(this);
        this.updateCompactHud();
        return result;
    };

    // The inline script rendered the legacy start screen before ui.js loaded.
    // Replace it with the new screen architecture immediately.
    game.ensureUiShell();
    game.showMainMenu();
})();
