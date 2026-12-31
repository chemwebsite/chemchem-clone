(() => {
  "use strict";

  const Engine = window.ChemchemIncoherence;
  const app = document.querySelector("#app");
  const backButton = document.querySelector("#back-button");
  const dialog = document.querySelector("#app-dialog");
  const dialogContent = document.querySelector("#dialog-content");
  if (!Engine || !app) return;

  const image = (name) => `./images/${name.split("/").map((part) => encodeURIComponent(part.normalize("NFD"))).join("/")}`;
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const COPY = {
    fr: {
      title: "La Petite Incohérence", players: "Nombre de joueurs", explanations: "Explications", play: "JOUER", back: "Retour",
      countHint: "Choisissez de 2 à 10 joueurs. Entrez un prénom pour chaque personne.", namePlaceholder: (n) => `Prénom du joueur ${n}`,
      rulesNote: "La version numérique permet de jouer jusqu’à 10 personnes. Les règles illustrées ci-dessous indiquent 2 à 6 joueurs.",
      invalidNames: "Entre un prénom pour chaque joueur avant de commencer.", turnRound: (turn, n) => `Tour ${turn} • Manche ${n}`, drawWord: (name) => `Clique pour donner un mot à ${name}`, wordsReady: "Tous les mots sont distribués", choose: "Choisir ce joueur",
      whoWon: "Qui a gagné ?", gameWon: "Le jeu (aucun lien logique)",
      selected: "Sélectionné", next: "Prochaine manche", finish: "Terminer le jeu", endTitle: "Fin de la partie",
      gameName: "Le jeu", replay: "Rejouer", home: "Retour à l’accueil", score: "situations gagnées", crown: "Gagnant(e)",
      pickWinner: "Choisissez le joueur qui a fait le lien le plus logique. Si aucun lien n’est jugé logique, choisissez « Le jeu ». ",
      finishedByButton: "La partie a été terminée.", phaseLabel: "Situation", add: "Ajouter", addWord: "Ajouter un mot", addSituation: "Ajouter une situation",
      addPlaceholder: "Écris ton mot ou ta situation ici…", addEmpty: "Écris quelque chose avant d’ajouter.", addDuplicate: "Tu as déjà ajouté ce contenu.", rulesTitle: "Explications — La Petite Incohérence",
      rulePages: "Pages originales des règles (français)", close: "Fermer"
    },
    en: {
      title: "Little Inconsistency", players: "Number of players", explanations: "Explanations", play: "PLAY", back: "Back",
      countHint: "Choose 2 to 10 players. Enter a first name for each person.", namePlaceholder: (n) => `Player ${n} name`,
      rulesNote: "The digital version supports up to 10 people. The illustrated rules below specify 2 to 6 players.",
      invalidNames: "Enter a first name for every player before starting.", turnRound: (turn, n) => `Turn ${turn} • Round ${n}`, drawWord: (name) => `Tap to give a word to ${name}`, wordsReady: "All words have been dealt", choose: "Choose this player",
      whoWon: "Who won?", gameWon: "The game (no logical connection)",
      selected: "Selected", next: "Next round", finish: "End game", endTitle: "Game over",
      gameName: "The game", replay: "Play again", home: "Home", score: "situations won", crown: "Winner",
      pickWinner: "Choose the player who made the most logical connection. If none is considered logical, choose “The game”. ",
      finishedByButton: "The game was ended.", phaseLabel: "Situation", add: "Add", addWord: "Add a word", addSituation: "Add a situation",
      addPlaceholder: "Type your word or situation here…", addEmpty: "Type something before adding.", addDuplicate: "You have already added this content.", rulesTitle: "Rules — Little Inconsistency",
      rulePages: "Original rules pages (English)", close: "Close"
    }
  };

  let active = false;
  let playerCount = 2;
  let names = ["", ""];
  let game = null;
  let pendingReveal = null;
  let inlineMessage = "";
  let addPanelOpen = false;
  let addType = "";
  let addDraft = "";
  let addError = "";

  const language = () => localStorage.getItem("chemchem-lang") === "en" ? "en" : "fr";
  const t = () => COPY[language()];
  const label = (item) => item?.[language()] || "";
  const CUSTOM_CONTENT_KEY = "chemchem-inco-custom-v1";

  function loadCustomContent() {
    try {
      const stored = JSON.parse(localStorage.getItem(CUSTOM_CONTENT_KEY) || "{}");
      const valid = (items) => Array.isArray(items) ? items.filter((item) => item && typeof item.fr === "string" && typeof item.en === "string" && item.fr.trim() && item.en.trim()) : [];
      return { words: valid(stored.words), situations: valid(stored.situations) };
    } catch (_) {
      return { words: [], situations: [] };
    }
  }

  function normalizeCustomText(value) {
    return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase();
  }

  function saveCustomAddition() {
    const text = addDraft.trim();
    if (!text) {
      addError = t().addEmpty;
      renderGame();
      return;
    }
    const custom = loadCustomContent();
    const list = addType === "word" ? custom.words : custom.situations;
    if (list.some((item) => normalizeCustomText(item.fr) === normalizeCustomText(text))) {
      addError = t().addDuplicate;
      renderGame();
      return;
    }
    const item = { id: `custom-${addType}-${Date.now()}-${Math.random().toString(36).slice(2)}`, fr: text, en: text };
    list.push(item);
    try {
      localStorage.setItem(CUSTOM_CONTENT_KEY, JSON.stringify(custom));
    } catch (_) {}
    const deck = addType === "word" ? game.wordDeck : game.phaseDeck;
    const position = Math.floor(Math.random() * (deck.length + 1));
    deck.splice(position, 0, item);
    addPanelOpen = false;
    addType = "";
    addDraft = "";
    addError = "";
    renderGame();
  }

  function setTopbar() {
    document.documentElement.lang = language();
    if (backButton) backButton.hidden = !active;
    document.querySelectorAll("[data-language]").forEach((button) => button.classList.toggle("active", button.dataset.language === language()));
  }

  function enter() {
    active = true;
    document.body.classList.add("inco-game-mode");
    renderSetup();
  }

  function leave() {
    active = false;
    game = null;
    pendingReveal = null;
    document.body.classList.remove("inco-game-mode");
    window.location.reload();
  }

  function showRules() {
    if (!dialog || !dialogContent) return;
    const pages = Array.from({ length: 7 }, (_, index) => {
      const prefix = language() === "fr" ? "fr" : "en";
      return `<img src="${image(`${prefix} inco r ${index + 1}.png`)}" alt="${escapeHTML(language() === "fr" ? `Règle ${index + 1}` : `Rule ${index + 1}`)}" loading="lazy">`;
    }).join("");
    dialogContent.innerHTML = `<h2 id="dialog-title">${t().rulesTitle}</h2><p class="inco-rules-note">${t().rulesNote}</p><details class="inco-original-rules"><summary>${t().rulePages}</summary><div class="inco-rule-pages">${pages}</div></details>`;
    if (!dialog.open) dialog.showModal();
  }

  function renderSetup() {
    setTopbar();
    app.innerHTML = `<section class="inco-page inco-setup">
      <h1 class="inco-title"><img class="inco-title-image" src="${image("inco titre.png")}" alt="${escapeHTML(t().title)}"></h1>
      <button class="inco-btn inco-btn--red" type="button" data-inco="rules">${t().explanations}</button>
      <div class="inco-player-setting">
        <label class="inco-player-count-row" for="inco-count" style="cursor:pointer">
          <strong>${t().players}</strong>
          <div class="inco-count-select">
            <select id="inco-count" aria-label="${t().players}">${Array.from({ length: 9 }, (_, i) => i + 2).map((count) => `<option value="${count}" ${count === playerCount ? "selected" : ""}>${count}</option>`).join("")}</select>
          </div>
        </label>
        <p>${t().countHint}</p>
      </div>
      <div class="inco-name-fields">${Array.from({ length: playerCount }, (_, i) => `<label class="inco-name-field"><span>${i + 1}</span><input type="text" maxlength="24" autocomplete="off" data-player-name="${i}" placeholder="${escapeHTML(t().namePlaceholder(i + 1))}" value="${escapeHTML(names[i] || "")}"></label>`).join("")}</div>
      <p class="inco-inline-message" aria-live="polite">${escapeHTML(inlineMessage)}</p>
      <button class="inco-btn inco-btn--primary" type="button" data-inco="start">${t().play}</button>
    </section>`;
  }

  function startGame() {
    const fields = [...app.querySelectorAll("[data-player-name]")];
    names = fields.map((field) => field.value.trim());
    if (names.some((name) => !name)) {
      inlineMessage = t().invalidNames;
      renderSetup();
      return;
    }
    inlineMessage = "";
    game = Engine.createGame(names);
    const custom = loadCustomContent();
    game.wordDeck = Engine.shuffle([...game.wordDeck, ...custom.words]);
    game.phaseDeck = Engine.shuffle([...game.phaseDeck, ...custom.situations]);
    pendingReveal = null;
    Engine.startRound(game);
    renderGame();
  }

  function playerSeat(seatIndex, count) {
    const positions = {
      2: [[3, 1], [3, 3]],
      3: [[5, 2], [3, 3], [1, 2]],
      4: [[3, 1], [5, 2], [3, 3], [1, 2]],
      5: [[2, 1], [4, 1], [5, 2], [3, 3], [1, 2]],
      6: [[2, 1], [4, 1], [5, 2], [4, 3], [2, 3], [1, 2]],
      7: [[2, 1], [4, 1], [5, 2], [5, 3], [3, 3], [1, 3], [1, 2]],
      8: [[2, 1], [3, 1], [4, 1], [5, 2], [4, 3], [3, 3], [2, 3], [1, 2]],
      9: [[1, 1], [2, 1], [4, 1], [5, 1], [5, 2], [4, 3], [3, 3], [2, 3], [1, 2]],
      10: [[1, 1], [2, 1], [4, 1], [5, 1], [5, 2], [5, 3], [4, 3], [2, 3], [1, 3], [1, 2]]
    };
    const [column, row] = positions[count][seatIndex];
    return `grid-column:${column};grid-row:${row}`;
  }

  function renderPlayers(players, orderIndex) {
    return players.map((player, seatIndex) => {
      const selected = game.selectedWinnerId === player.id;
      const orderNumber = orderIndex.get(player.id) + 1;
      const word = player.word
        ? escapeHTML(label(player.word).toLocaleUpperCase(language() === "fr" ? "fr-FR" : "en-US"))
        : "";
      const identity = `<span class="inco-player-id"><span class="inco-order" aria-label="${orderNumber}">${orderNumber}</span><strong class="inco-player-name">${escapeHTML(player.name)}</strong><small class="inco-player-score" aria-label="${player.score} ${t().score}">${player.score}</small></span>`;
      const nameControl = game.status === "voting"
        ? `<button class="inco-player-pick ${selected ? "is-selected" : ""}" type="button" data-inco="vote" data-player="${escapeHTML(player.id)}" aria-pressed="${selected}">${identity}</button>`
        : `<div class="inco-player-pick">${identity}</div>`;
      return `<div class="inco-seat ${selected ? "is-selected" : ""}" style="${playerSeat(seatIndex, players.length)}"><strong class="inco-word-value ${word ? "has-word" : ""}" aria-live="polite">${word || "&nbsp;"}</strong>${nameControl}</div>`;
    }).join("");
  }

  function drawWordFromCenter() {
    if (!game || game.status !== "revealing") return;
    const result = Engine.revealNextWord(game);
    if (!result) return;
    renderGame();
  }

  function renderGame() {
    if (!game) return;
    setTopbar();
    const ordered = Engine.orderedPlayers(game);
    const orderIndex = new Map(ordered.map((player, index) => [player.id, index]));
    const current = game.status === "revealing" ? ordered[game.currentPlayerOffset] : null;
    const turn = game.status === "revealing" ? game.currentPlayerOffset + 1 : game.players.length;
    const cardHint = current ? t().drawWord(current.name) : t().wordsReady;
    const voteMarkup = game.status === "voting" ? `<section class="inco-voting"><h2>${t().whoWon}</h2><p>${t().pickWinner}</p><button class="inco-game-vote ${game.selectedWinnerId === "game" ? "is-selected" : ""}" type="button" data-inco="vote" data-player="game" aria-pressed="${game.selectedWinnerId === "game"}">${game.selectedWinnerId === "game" ? t().selected : t().gameWon} <span>${game.gameScore}</span></button></section>` : "";
    const addPanelMarkup = addPanelOpen ? `<div class="inco-add-panel" id="inco-add-panel"><div class="inco-add-options"><button class="inco-add-option ${addType === "word" ? "is-selected" : ""}" type="button" data-inco="select-add-type" data-add-type="word">${t().addWord}</button><button class="inco-add-option ${addType === "situation" ? "is-selected" : ""}" type="button" data-inco="select-add-type" data-add-type="situation">${t().addSituation}</button></div>${addType ? `<label class="inco-add-label" for="inco-add-text">${addType === "word" ? t().addWord : t().addSituation}</label><textarea id="inco-add-text" maxlength="160" placeholder="${escapeHTML(t().addPlaceholder)}">${escapeHTML(addDraft)}</textarea><button class="inco-add-submit" type="button" data-inco="submit-add">${t().add}</button>${addError ? `<p class="inco-add-error" role="alert">${escapeHTML(addError)}</p>` : ""}` : ""}</div>` : "";
    const roundControls = `<aside class="inco-game-rail"><p class="inco-round-summary">${escapeHTML(t().turnRound(turn, game.round))}</p><div class="inco-actions"><button class="inco-btn inco-btn--primary" type="button" data-inco="next" ${game.status === "voting" && game.selectedWinnerId ? "" : "disabled"}>${t().next}</button><button class="inco-btn inco-btn--red" type="button" data-inco="finish">${t().finish}</button><div class="inco-add-wrap"><button class="inco-btn inco-btn--primary inco-add-trigger" type="button" data-inco="toggle-add" aria-expanded="${addPanelOpen}" aria-controls="inco-add-panel">${t().add}</button>${addPanelMarkup}</div></div><p class="inco-deck-status">${game.phaseDeck.length} ${language() === "fr" ? "situations restantes" : "situations left"}</p></aside>`;

    app.innerHTML = `<section class="inco-page inco-game">
      <header class="inco-game-heading"><h1 class="inco-title"><img class="inco-title-image" src="${image("inco titre.png")}" alt="${escapeHTML(t().title)}"></h1><button class="inco-settings" type="button" data-inco="rules" aria-label="${t().explanations}"><img src="${image("image logo paramètre.png")}" alt=""></button></header>
      <div class="inco-game-layout">${roundControls}<main class="inco-board">
        <section class="inco-phase-panel"><span class="inco-phase-label">${t().phaseLabel}</span><p>${escapeHTML(label(game.currentPhase))}</p></section>
        <div class="inco-table inco-table--${ordered.length}" aria-label="${escapeHTML(t().title)}">
          ${renderPlayers(game.players, orderIndex)}
          <button class="inco-center-card" type="button" data-inco="draw-word" aria-label="${escapeHTML(cardHint)}" ${game.status !== "revealing" ? "disabled" : ""}><img src="${image("inco derrière mots.png")}" alt="${escapeHTML(cardHint)}"><span>${escapeHTML(cardHint)}</span></button>
        </div>
        ${voteMarkup}
      </main></div>
    </section>`;
  }

  function renderFinished() {
    setTopbar();
    const standings = Engine.standings(game);
    app.innerHTML = `<section class="inco-page inco-finished"><h1>${t().endTitle}</h1><p>${game.phaseDeck.length === 0 ? (language() === "fr" ? "Toutes les situations ont été jouées." : "All situations have been played.") : t().finishedByButton}</p><ol class="inco-standings">${standings.map((entry) => `<li class="${entry.winner ? "is-winner" : ""}"><span class="inco-result-name">${escapeHTML(entry.isGame ? t().gameName : entry.name)} ${entry.winner ? `<span class="inco-crown" aria-label="${t().crown}">♛</span>` : ""}</span><strong>${entry.score}</strong><small>${t().score}</small></li>`).join("")}</ol><div class="inco-actions"><button class="inco-btn inco-btn--primary" type="button" data-inco="replay">${t().replay}</button><button class="inco-btn inco-btn--secondary" type="button" data-inco="home">${t().home}</button></div></section>`;
  }

  document.addEventListener("click", (event) => {
    const gameButton = event.target.closest('[data-game="4"]');
    const languageButton = event.target.closest("[data-language]");
    if (languageButton && active) {
      event.preventDefault();
      event.stopImmediatePropagation();
      localStorage.setItem("chemchem-lang", languageButton.dataset.language === "en" ? "en" : "fr");
      if (!game) renderSetup();
      else if (game.status === "finished") renderFinished();
      else renderGame();
      return;
    }
    if (gameButton && !active) {
      event.preventDefault();
      event.stopImmediatePropagation();
      enter();
      return;
    }
    if (!active) return;
    const actionButton = event.target.closest("[data-inco]");
    if (!actionButton) return;
    event.preventDefault();
    const action = actionButton.dataset.inco;
    if (action === "toggle-add") {
      addPanelOpen = !addPanelOpen;
      addType = "";
      addDraft = "";
      addError = "";
      renderGame();
    } else if (action === "select-add-type") {
      addType = actionButton.dataset.addType === "situation" ? "situation" : "word";
      addDraft = "";
      addError = "";
      renderGame();
      app.querySelector("#inco-add-text")?.focus();
    } else if (action === "submit-add") saveCustomAddition();
    else if (action === "rules") showRules();
    else if (action === "start") startGame();
    else if (action === "draw-word") drawWordFromCenter();
    else if (action === "vote") {
      Engine.selectWinner(game, actionButton.dataset.player);
      renderGame();
    } else if (action === "next") {
      if (Engine.nextRound(game)) {
        if (game.status === "finished") renderFinished();
        else renderGame();
      }
    } else if (action === "finish") {
      Engine.finishNow(game);
      renderFinished();
    } else if (action === "replay") {
      names = game.players.map((player) => player.name);
      playerCount = names.length;
      game = null;
      renderSetup();
    } else if (action === "home") leave();
  }, true);

  document.addEventListener("change", (event) => {
    if (!active || event.target.id !== "inco-count") return;
    const fields = [...app.querySelectorAll("[data-player-name]")];
    names = fields.map((field) => field.value.trim());
    playerCount = Math.max(2, Math.min(10, Number(event.target.value) || 2));
    names = Array.from({ length: playerCount }, (_, i) => names[i] || "");
    renderSetup();
  });

  document.addEventListener("input", (event) => {
    if (!active) return;
    if (event.target.id === "inco-add-text") {
      addDraft = event.target.value;
      addError = "";
      return;
    }
    if (!event.target.matches("[data-player-name]")) return;
    names[Number(event.target.dataset.playerName)] = event.target.value;
    inlineMessage = "";
  });

  document.addEventListener("click", (event) => {
    if (active && event.target.closest("#back-button")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      leave();
    }
  }, true);

  if (dialog) {
  }
})();
