(() => {
  "use strict";

  const engine = window.ChemchemFight;
  const app = document.querySelector("#app");
  const backButton = document.querySelector("#back-button");
  const image = (name) => `./images/${name.split("/").map(encodeURIComponent).join("/")}`;
  const TITLE_IMAGE = "fight titre.png";
  const BACK_IMAGE = "fight derrière.png";
  const cardImage = (type) => engine.SPECIALS.has(String(type))
    ? image(`fight ${type}.png`)
    : image(`fight ${Number(type)}.png`);
  const html = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const delay = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

  const COPY = {
    fr: {
      title: "Le Petit Fight", rules: "Explications", tutorial: "Tuto", on: "ON", off: "OFF", play: "JOUER",
      players: "Nombre de joueurs", total: "joueurs au total", countHint: "Choisissez de 2 à 5 joueurs, vous comprise. Les autres places sont occupées par des joueurs.",
      playerCount: (count) => `${count} joueurs`, back: "Retour", next: "Suivant", start: "Commencer la partie",
      yesReplay: "Oui, refaire le tuto", noReplay: "Non, commencer à jouer", replayQuestion: "Souhaitez-vous refaire le tutoriel ?",
      replay: "Rejouer", leave: "Quitter la partie en cours ?", you: "Vous", player: (number) => `Joueur ${number}`,
      draw: "Pioche", center: "Tas central", target: "À battre", points: "Cartes", hand: "Vous", playCard: "Valider le coup",
      chooseCard: "Sélectionnez une ou plusieurs cartes, puis validez.", chooseSpecialTarget: "Choisissez un joueur pour l’effet de cette carte.",
      invalid: "Ce coup ne bat pas la carte centrale. Vérifiez la somme, le produit ou la valeur de la carte.",
      mustBeat: "Vous pouvez battre la carte centrale : choisissez un coup valide plutôt que de poser une carte plus faible.",
      allCardsFinalTurn: "Vous ne pouvez jouer toutes vos cartes restantes qu’à votre dernier tour, si elles battent la carte centrale.",
      oneCard: "Quand vous ne pouvez pas battre la carte centrale, vous devez poser exactement une carte.",
      chooseTarget: "Choisissez un joueur pour continuer.", noCenter: "Il n’y a plus de chiffre central à battre.",
      started: "La partie commence. Le premier joueur est choisi au hasard.", yourTurn: "À vous de jouer.", thinking: (name) => `${name} réfléchit…`,
      move: (name, cards) => `${name} joue ${cards}.`, collected: (name, count) => `${name} ajoute ${count} carte${count === 1 ? "" : "s"} à son tas de points (cartes centrales et cartes jouées).`,
      drew: (name) => `${name} pioche une carte.`, boom: (name, target, count) => `${name} utilise BOOM et vole ${count} carte${count === 1 ? "" : "s"} à ${target}.`,
      chaos: (name, target) => `${name} utilise CHAOS : ${target} est éliminé.`, eliminated: (name) => `${name} n’a plus de cartes et est éliminé.`,
      finalTurn: (name) => `${name} joue le dernier tour.`, centralBoom: "BOOM révélé : il retourne dans la pioche.",
      centralChaos: "CHAOS révélé : il est perdu sans effet; une nouvelle carte est révélée.",
      startRules: "Consulter les 8 pages originales (français)", rulesTitle: "Explications — Le Petit Fight",
      sourcePages: (language) => Array.from({ length: 8 }, (_, i) => {
        const number = i + 1;
        const filename = `${language === "fr" ? "fr" : "en"} fight r ${number}.png`;
        return `<img src="${image(filename)}" alt="${language === "fr" ? `Page ${number} des règles françaises` : `Page ${number} des règles anglaises`}" loading="lazy">`;
      }).join(""),
      rulesSections: [
        ["Contenu", "Le paquet compte 99 cartes : 11 cartes 1; 12 cartes de chaque valeur de 2 à 6; 5 cartes de chaque valeur de 7 à 10; 4 cartes 11; 3 BOOM et 1 CHAOS."],
        ["But et préparation", "De 2 à 5 joueurs, dès 7 ans. Mélangez les cartes et distribuez 8 cartes à chacun. Chaque joueur garde sa main secrète. Révélez une carte centrale; les autres cartes forment la pioche face cachée."],
        ["Tour de jeu", "Le joueur actif tente de battre la carte centrale. S’il y arrive, il ajoute à son tas de points toutes les cartes centrales ainsi que toutes les cartes qu’il vient de jouer, pioche exactement une carte (si la pioche en contient encore), puis révèle une nouvelle carte centrale. S’il ne peut pas la battre, il doit jouer exactement une carte : elle s’ajoute au centre, sans prise de cartes ni pioche. Jouer toutes ses cartes restantes est réservé à son dernier tour et seulement si elles battent la centrale. Le dernier tour est accordé s’il reste une centrale et qu’il ne reste qu’une carte dans la pioche ou qu’un seul joueur a encore des cartes en main."],
        ["Trois façons de battre la centrale", "1) Une carte égale ou supérieure au nombre central. 2) Plusieurs cartes dont la somme est égale ou supérieure au nombre central. 3) Exactement deux cartes dont le produit est exactement égal au nombre central. Si aucune option n’est possible, le joueur ne peut pas battre la centrale."],
        ["BOOM", "Quand elle est jouée, BOOM permet de prendre au hasard 2 cartes dans la main d’un joueur choisi, sans les regarder; elles vont dans la main du joueur qui a joué BOOM. Si la nouvelle carte centrale révélée depuis la pioche est BOOM, elle retourne dans la pioche et une autre centrale est révélée."],
        ["CHAOS", "Quand elle est jouée, CHAOS élimine le joueur choisi : sa main retourne dans la pioche, mais son tas de points reste en jeu. Une CHAOS révélée comme centrale est perdue sans effet; une autre centrale est révélée par-dessus."],
        ["Élimination", "Un joueur est éliminé dès qu’il n’a plus de carte en main. Il ne joue plus; son tas de points reste comptabilisé."],
        ["Fin et score", "La partie finit lorsqu’il n’y a plus de carte centrale ou lorsqu’un seul joueur possède encore des cartes en main. Si la centrale existe encore, le joueur actif effectue son dernier tour. Les cartes encore en main qui ne peuvent plus être jouées sont mises de côté et ne comptent pas. Le plus grand tas de points gagne; en cas d’égalité, les joueurs ex æquo gagnent. CHAOS dans le tas de points vaut 5 points supplémentaires."]
      ],
      sourceLabel: "Voir les 8 pages originales (français)",
      tutorialTitle: "Tutoriel — Le Petit Fight", tutorialIntro: "Apprenez les trois coups possibles, les cartes spéciales et le décompte final en jouant les situations ci-dessous.",
      tutorialSteps: [
        { title: "Option 1 — une carte", text: "La centrale vaut 4. Une carte 4 ou plus suffit; jouez le 4.", target: 4, hand: ["4", "2"], expected: ["4"] },
        { title: "Option 2 — addition", text: "La centrale vaut 7. Jouez 3 et 4 ensemble : leur somme vaut 7. Vous prenez les 3 cartes (le 7 central et les 2 jouées) et vous piochez exactement une carte.", target: 7, hand: ["3", "4", "2"], expected: ["3", "4"] },
        { title: "Option 3 — multiplication", text: "La centrale vaut 12. Jouez exactement deux cartes, 3 et 4 : 3 × 4 = 12.", target: 12, hand: ["3", "4", "2"], expected: ["3", "4"] },
        { title: "Si vous ne pouvez pas battre", text: "Aucune carte ni combinaison ne bat 11. Vous devez tout de même poser une seule carte : elle devient la nouvelle centrale.", target: 11, hand: ["2", "3", "4"], expected: ["2"] },
        { title: "BOOM", text: "Jouez BOOM, puis choisissez un joueur : vous lui prenez jusqu’à 2 cartes au hasard sans les regarder.", target: 11, hand: ["boom", "1"], expected: ["boom"], special: true },
        { title: "CHAOS", text: "Jouez CHAOS, puis désignez un joueur : il est éliminé et sa main retourne dans la pioche.", target: 6, hand: ["chaos", "1"], expected: ["chaos"], special: true },
        { title: "Fin et points", text: "La centrale vaut 11 : jouez le 11. La carte jouée rejoint aussi le tas de points. Chaque carte de ce tas vaut un point; CHAOS y ajoute 5 points. Les cartes encore en main à la fin ne comptent pas.", target: 11, hand: ["11", "1"], expected: ["11"] },
        { title: "Dernier tour", text: "Il reste une carte dans la pioche : c’est votre dernier tour. Vous pouvez jouer toutes vos cartes restantes uniquement si elles battent la centrale. Jouez 3 et 4 pour battre 7; les deux cartes jouées et la carte centrale vont dans votre tas de points, puis vous piochez une seule carte.", target: 7, hand: ["3", "4"], expected: ["3", "4"], finalTurn: true, drawPile: ["5"] }
      ],
      selectExercise: "Sélectionnez les cartes indiquées, puis validez le coup.", exerciseDone: "Bien joué ! Lisez l’explication, puis passez à la suite.",
      exerciseWrong: "Essayez le coup décrit dans cette étape.", finishTitle: "Tutoriel terminé", winner: "Gagnant", standings: "Résultats finaux", score: "Score total", cardsCount: "cartes dans le tas de points", chaosBonus: "+5 bonus CHAOS",
      gameOver: "Fin de la partie", tied: "Égalité : les joueurs ex æquo gagnent.", win: "Vous gagnez !", lose: "Un autre joueur gagne.", noCards: "Aucune carte centrale à battre.",
      turnHistory: "Historique de la partie", emptyHistory: "Aucune carte jouée pour le moment.",
      help: "Choisissez les cartes qui forment l’un des trois coups possibles. Si aucun coup ne bat la centrale, jouez une seule carte.",
      targetOwn: "Vous", targetOption: (name, count) => `${name} · ${count} carte${count === 1 ? "" : "s"} en main`
    },
    en: {
      title: "Little Fight", rules: "Explanations", tutorial: "Tutorial", on: "ON", off: "OFF", play: "PLAY",
      players: "Number of players", total: "players total", countHint: "Choose 2 to 5 players, including yourself. The other seats are computer-controlled players.",
      playerCount: (count) => `${count} players`, back: "Back", next: "Next", start: "Start the game",
      yesReplay: "Yes, replay the tutorial", noReplay: "No, start playing", replayQuestion: "Would you like to replay the tutorial?",
      replay: "Play again", leave: "Leave the current game?", you: "You", player: (number) => `Player ${number}`,
      draw: "Draw pile", center: "Central pile", target: "To beat", points: "Cards", hand: "You", playCard: "Confirm play",
      chooseCard: "Select one or more cards, then confirm.", chooseSpecialTarget: "Choose a player for this card’s effect.",
      invalid: "This play does not beat the central card. Check the sum, product, or card value.",
      mustBeat: "You can beat the central card: choose a valid play instead of placing a weaker card.",
      allCardsFinalTurn: "You may play all your remaining cards only on your final turn, and only if they beat the central card.",
      oneCard: "If you cannot beat the central card, you must play exactly one card.",
      chooseTarget: "Choose a player to continue.", noCenter: "There is no central number to beat.",
      started: "The game begins. The first player is chosen at random.", yourTurn: "Your turn.", thinking: (name) => `${name} is thinking…`,
      move: (name, cards) => `${name} played ${cards}.`, collected: (name, count) => `${name} adds ${count} card${count === 1 ? "" : "s"} to their point pile (central cards and cards just played).`,
      drew: (name) => `${name} draws a card.`, boom: (name, target, count) => `${name} uses BOOM and steals ${count} card${count === 1 ? "" : "s"} from ${target}.`,
      chaos: (name, target) => `${name} uses CHAOS: ${target} is eliminated.`, eliminated: (name) => `${name} has no cards left and is eliminated.`,
      finalTurn: (name) => `${name} plays the final turn.`, centralBoom: "BOOM revealed: it returns to the draw pile.",
      centralChaos: "CHAOS revealed: it is lost without effect; another card is revealed.",
      rulesTitle: "Explanations — Little Fight", sourceLabel: "View the 8 original rule pages (English)",
      sourcePages: (language) => Array.from({ length: 8 }, (_, i) => {
        const number = i + 1;
        const filename = `${language === "fr" ? "fr" : "en"} fight r ${number}.png`;
        return `<img src="${image(filename)}" alt="${language === "fr" ? `Page ${number} des règles françaises` : `Page ${number} of the English rules`}" loading="lazy">`;
      }).join(""),
      rulesSections: [
        ["Contents", "The deck has 99 cards: eleven 1s; twelve of each value from 2 to 6; five of each value from 7 to 10; four 11s; three BOOM and one CHAOS."],
        ["Goal and setup", "For 2 to 5 players, ages 7+. Shuffle and deal 8 cards to each player. Keep hands secret. Reveal one central card; the remaining cards form the face-down draw pile."],
        ["Turns", "The active player tries to beat the central card. If successful, they add all central cards and all cards they just played to their point pile, draw exactly one card (if any remain), and reveal a new central card. If they cannot beat it, they must play exactly one card; it joins the center, with no points collected and no draw. Playing all remaining hand cards is allowed only on the final turn and only if they beat the central card. A final turn is given when a central card remains and the draw pile has one card left or only one player still has cards in hand."],
        ["Three ways to beat the central card", "1) One card equal to or greater than the central number. 2) Multiple cards whose sum is equal to or greater than the central number. 3) Exactly two cards whose product is exactly the central number. If none is possible, the player cannot beat the central card."],
        ["BOOM", "When played, BOOM lets you take 2 random cards from a player’s hand without looking; they go into your hand. If BOOM is revealed as the new central card from the draw pile, return it to the pile and reveal another central card."],
        ["CHAOS", "When played, CHAOS eliminates a chosen player: their hand goes back into the draw pile, but their point pile stays in play. A CHAOS revealed as a central card is lost without effect; reveal another central card on top of it."],
        ["Elimination", "A player is eliminated as soon as they have no cards in hand. They no longer play; their point pile still counts."],
        ["End and score", "The game ends when no central card remains or only one player still has cards in hand. If a central card remains, the active player takes their final turn. Remaining hand cards that cannot be played are set aside and do not count. The largest point pile wins; tied players all win. CHAOS in a point pile is worth 5 extra points."]
      ],
      tutorialTitle: "Tutorial — Little Fight", tutorialIntro: "Learn the three ways to play, the special cards, and final scoring by playing the practice situations below.",
      tutorialSteps: [
        { title: "Option 1 — one card", text: "The central card is 4. One card worth 4 or more is enough; play the 4.", target: 4, hand: ["4", "2"], expected: ["4"] },
        { title: "Option 2 — addition", text: "The central card is 7. Play 3 and 4 together: their sum is 7. You collect 3 cards (the central 7 and both cards played) and draw exactly one card.", target: 7, hand: ["3", "4", "2"], expected: ["3", "4"] },
        { title: "Option 3 — multiplication", text: "The central card is 12. Play exactly two cards, 3 and 4: 3 × 4 = 12.", target: 12, hand: ["3", "4", "2"], expected: ["3", "4"] },
        { title: "When you cannot beat it", text: "No card or combination beats 11. You must still play one card; it becomes the new central card.", target: 11, hand: ["2", "3", "4"], expected: ["2"] },
        { title: "BOOM", text: "Play BOOM, then choose a player: take up to 2 random cards from their hand without looking.", target: 11, hand: ["boom", "1"], expected: ["boom"], special: true },
        { title: "CHAOS", text: "Play CHAOS, then choose a player: they are eliminated and their hand returns to the draw pile.", target: 6, hand: ["chaos", "1"], expected: ["chaos"], special: true },
        { title: "End and score", text: "The central card is 11: play the 11. The card you play also joins your point pile. Each card in that pile is worth one point; CHAOS there adds 5. Cards left in hand at the end do not count.", target: 11, hand: ["11", "1"], expected: ["11"] },
        { title: "Final turn", text: "One card remains in the draw pile, so this is your final turn. You may play all your remaining cards only if they beat the central card. Play 3 and 4 to beat 7; both played cards and the central card go into your point pile, then you draw just one card.", target: 7, hand: ["3", "4"], expected: ["3", "4"], finalTurn: true, drawPile: ["5"] }
      ],
      selectExercise: "Select the cards described, then confirm the play.", exerciseDone: "Well played! Read the explanation, then continue.",
      exerciseWrong: "Try the play described in this step.", finishTitle: "Tutorial complete", winner: "Winner", standings: "Final standings", score: "Total score", cardsCount: "cards in the point pile", chaosBonus: "+5 CHAOS bonus",
      gameOver: "Game over", tied: "Tie: all tied players win.", win: "You win!", lose: "Another player wins.", noCards: "No central card to beat.",
      turnHistory: "Game history", emptyHistory: "No cards have been played yet.",
      help: "Choose the cards for one of the three valid plays. If no play can beat the central card, play one card.",
      targetOwn: "You", targetOption: (name, count) => `${name} · ${count} card${count === 1 ? "" : "s"} in hand`
    }
  };

  const TUTORIAL_SCENARIOS = COPY.fr.tutorialSteps;
  let language = localStorage.getItem("chemchem-lang") === "en" ? "en" : "fr";
  let active = false;
  let screen = "setup";
  let playerCount = 2;
  let tutorialOn = false;
  let tutorialIndex = 0;
  let tutorialGame = null;
  let tutorialPlayed = false;
  let selectedIds = [];
  let pendingTargetCardId = null;
  let game = null;
  let history = [];
  let statusMessage = "";
  let advancing = false;
  let returnToRules = "setup";
  let lastPlayedText = "";
  let latestDrawnPlayerId = null;
  let humanDrawnCardType = null;

  const t = () => COPY[language];
  const playerName = (player) => player.human ? t().you : t().player(player.robotNumber);
  const activeGame = () => screen === "tutorial-game" ? tutorialGame : game;

  function setScreen(next) {
    screen = next;
    render();
  }

  function updateTopbar() {
    document.documentElement.lang = language;
    if (backButton) backButton.hidden = !active;
    document.querySelectorAll("[data-language]").forEach((button) => {
      button.classList.toggle("active", button.dataset.language === language);
    });
  }

  function cardLabel(type) {
    return engine.SPECIALS.has(String(type)) ? String(type).toUpperCase() : String(type);
  }

  function cardFace(type, className = "") {
    return `<img class="fight-card-face ${className}" src="${cardImage(type)}" alt="${html(cardLabel(type))}" loading="lazy">`;
  }

  function renderSetup() {
    const counts = Array.from({ length: 4 }, (_, i) => i + 2).map((count) => `
      <button class="fight-count-option ${count === playerCount ? "is-selected" : ""}" type="button" data-fight-action="choose-count" data-count="${count}" aria-pressed="${count === playerCount}">${html(t().playerCount(count))}</button>
    `).join("");
    app.innerHTML = `
      <section class="fight-page fight-setup" aria-label="${html(t().title)}">
        <img class="fight-title-image" src="${image(TITLE_IMAGE)}" alt="${html(t().title)}">
        <button class="fight-btn fight-btn--red" type="button" data-fight-action="rules">${html(t().rules)}</button>
        <button class="fight-tutorial-toggle" type="button" data-fight-action="toggle-tutorial" aria-pressed="${tutorialOn}">
          <span>${html(t().tutorial)}</span><span class="fight-toggle ${tutorialOn ? "is-on" : ""}">${tutorialOn ? t().on : t().off}</span>
        </button>
        <div class="fight-player-setting">
          <button class="fight-player-count" type="button" data-fight-action="toggle-count" aria-expanded="${screen === "setup-counts"}">
            <span>${html(t().players)}</span><strong>${playerCount}</strong><span aria-hidden="true">⌄</span>
          </button>
          <div class="fight-count-options" ${screen === "setup-counts" ? "" : "hidden"}>${counts}</div>
          <p>${html(t().countHint)}</p>
        </div>
        <button class="fight-btn fight-btn--primary" type="button" data-fight-action="play">${html(t().play)}</button>
      </section>`;
  }

  function renderRules() {
    const sections = t().rulesSections.map(([title, text]) => `
      <section class="fight-rule-section"><h2>${html(title)}</h2><p>${html(text)}</p></section>
    `).join("");
    app.innerHTML = `
      <section class="fight-page fight-rules" aria-labelledby="fight-rules-title">
        <div class="fight-page-heading"><h1 id="fight-rules-title">${html(t().rulesTitle)}</h1><button class="fight-btn fight-btn--small" type="button" data-fight-action="back-rules">${html(t().back)}</button></div>
        ${sections}
        <details class="fight-original-rules"><summary>${html(t().sourceLabel)}</summary><div class="fight-rule-pages">${t().sourcePages(language)}</div></details>
      </section>`;
  }

  function makePracticeCard(type, id) {
    return { id, type: String(type) };
  }

  function createTutorialState(index) {
    const scenario = t().tutorialSteps[index];
    if (!scenario) return;
    const practice = engine.createGame(2);
    practice.players[0].hand = scenario.hand.map((type, cardIndex) => makePracticeCard(type, `practice-${index}-${cardIndex}`));
    practice.players[1].hand = ["1", "2", "3"].map((type, cardIndex) => makePracticeCard(type, `practice-target-${index}-${cardIndex}`));
    practice.players.forEach((player) => { player.pointPile = []; player.eliminated = false; });
    practice.centerPile = [makePracticeCard(scenario.target, `practice-center-${index}`)];
    const drawTypes = scenario.drawPile || ["1", "2", "3", "4", "5"];
    practice.drawPile = drawTypes.map((type, cardIndex) => makePracticeCard(type, `practice-draw-${index}-${cardIndex}`));
    practice.currentIndex = 0;
    practice.finished = false;
    practice.result = null;
    practice.finalTurnPlayerId = scenario.finalTurn ? practice.players[0].id : null;
    tutorialGame = practice;
    tutorialPlayed = false;
    selectedIds = [];
    pendingTargetCardId = null;
    lastPlayedText = "";
    statusMessage = scenario.text;
    screen = "tutorial-game";
    render();
  }

  function renderTutorialIntro() {
    app.innerHTML = `
      <section class="fight-page fight-tutorial-intro">
        <img class="fight-title-image" src="${image(TITLE_IMAGE)}" alt="${html(t().title)}">
        <h1>${html(t().tutorialTitle)}</h1><p>${html(t().tutorialIntro)}</p>
        <button class="fight-btn fight-btn--primary" type="button" data-fight-action="tutorial-start">${html(t().start)}</button>
      </section>`;
  }

  function renderTutorialDone() {
    app.innerHTML = `
      <section class="fight-page fight-tutorial-done"><h1>${html(t().finishTitle)}</h1>
        <p>${html(t().replayQuestion)}</p>
        <button class="fight-btn fight-btn--secondary" type="button" data-fight-action="tutorial-replay">${html(t().yesReplay)}</button>
        <button class="fight-btn fight-btn--primary" type="button" data-fight-action="tutorial-skip">${html(t().noReplay)}</button>
      </section>`;
  }

  function seatAngles(total) {
    const map = {
      2: [0], 3: [-90, 90], 4: [-90, 0, 90], 5: [-108, -36, 36, 108],
      6: [-120, -60, 0, 60, 120]
    };
    return map[total] || [0];
  }

  function renderOpponent(player, index, total, gameState = game) {
    const angle = seatAngles(total)[index] ?? 0;
    const backs = player.hand.map((_, cardIndex) => `<img class="${latestDrawnPlayerId === player.id && cardIndex === player.hand.length - 1 ? "fight-hidden-draw-arrival" : ""}" src="${image(BACK_IMAGE)}" alt="" loading="lazy">`).join("");
    const isActive = gameState && gameState.players[gameState.currentIndex]?.id === player.id;
    return `<article class="fight-opponent ${isActive ? "is-active" : ""}" style="--fight-seat-angle:${angle}deg" aria-label="${html(playerName(player))}">
      <h3>${html(playerName(player))}${isActive ? " ·" : ""}</h3><div class="fight-hidden-hand">${backs}</div>
      <p>${html(t().points)}: <strong>${player.pointPile.length}</strong></p></article>`;
  }

  function setupHistoryWheel() {
    const wheel = app.querySelector(".fight-history");
    if (!wheel) return;
    const items = Array.from(wheel.querySelectorAll("li"));
    const update = () => {
      const middle = wheel.getBoundingClientRect().top + wheel.clientHeight / 2;
      let nearest = 0;
      let distance = Infinity;
      items.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        const difference = Math.abs(rect.top + rect.height / 2 - middle);
        if (difference < distance) { distance = difference; nearest = index; }
      });
      items.forEach((item, index) => {
        item.classList.toggle("is-centered", index === nearest);
        item.classList.toggle("is-neighbor", Math.abs(index - nearest) === 1);
      });
    };
    wheel.addEventListener("scroll", update, { passive: true });
    wheel.addEventListener("wheel", (event) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (delta) { event.preventDefault(); wheel.scrollTop += delta; }
    }, { passive: false });
    let startY = 0;
    let scrollTop = 0;
    let dragging = false;
    wheel.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragging = true; startY = event.clientY; scrollTop = wheel.scrollTop;
      wheel.classList.add("is-dragging"); wheel.setPointerCapture(event.pointerId);
    });
    wheel.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      wheel.scrollTop = scrollTop + startY - event.clientY;
      event.preventDefault();
    });
    const stop = () => { dragging = false; wheel.classList.remove("is-dragging"); };
    wheel.addEventListener("pointerup", stop);
    wheel.addEventListener("pointercancel", stop);
    requestAnimationFrame(update);
  }

  function cardSetText(cards) {
    return cards.map((card) => cardLabel(card.type)).join(" + ");
  }

  function friendlyEvent(event, sourceGame = game) {
    const state = sourceGame;
    const player = state?.players.find((entry) => entry.id === event.playerId);
    const name = player ? playerName(player) : t().you;
    if (event.type === "played") return t().move(name, event.cardTypes.map(cardLabel).join(" + "));
    if (event.type === "collected") return t().collected(name, event.count);
    if (event.type === "drawn") return t().drew(name);
    if (event.type === "boom-stolen") {
      const target = state.players.find((entry) => entry.id === event.targetId);
      return t().boom(name, target ? playerName(target) : "", event.count);
    }
    if (event.type === "eliminated") {
      const target = state.players.find((entry) => entry.id === (event.targetId || event.playerId));
      return event.cause === "chaos" ? t().chaos(name, target ? playerName(target) : "") : t().eliminated(target ? playerName(target) : name);
    }
    if (event.type === "central-boom-returned") return t().centralBoom;
    if (event.type === "central-chaos-lost") return t().centralChaos;
    if (event.type === "final-turn") {
      const target = state.players.find((entry) => entry.id === event.playerId);
      return t().finalTurn(target ? playerName(target) : "");
    }
    return "";
  }

  function recordEvents(events) {
    events.forEach((event) => {
      const text = friendlyEvent(event);
      if (text) history.push(text);
    });
    const drawEvent = events.find((event) => event.type === "drawn");
    latestDrawnPlayerId = drawEvent?.playerId || null;
    humanDrawnCardType = drawEvent?.playerId === "human" ? drawEvent.cardType : null;
    if (drawEvent) window.setTimeout(() => {
      if (latestDrawnPlayerId === drawEvent.playerId) latestDrawnPlayerId = null;
    }, 900);
    lastPlayedText = history[history.length - 1] || "";
  }

  function animateHumanDraw() {
    const source = app.querySelector(".fight-draw-pile img");
    const target = app.querySelector(".fight-hand .fight-draw-arrival .fight-card-face");
    if (!source || !target || !humanDrawnCardType) return;
    const drawnType = humanDrawnCardType;
    humanDrawnCardType = null;
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const flight = document.createElement("span");
    flight.className = "fight-draw-flight";
    flight.setAttribute("aria-hidden", "true");
    flight.innerHTML = `<img class="fight-flight-back" src="${source.src}" alt=""><img class="fight-flight-front" src="${cardImage(drawnType)}" alt="">`;
    Object.assign(flight.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    document.body.appendChild(flight);
    const scale = to.width / from.width;
    requestAnimationFrame(() => { flight.style.transform = `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${scale})`; });
    window.setTimeout(() => flight.classList.add("is-flipping"), 260);
    window.setTimeout(() => flight.remove(), 850);
  }

  function targetChoices(targetGame, cardId) {
    if (!targetGame) return "";
    const card = targetGame.players[targetGame.currentIndex].hand.find((entry) => entry.id === cardId);
    const candidates = targetGame.players.filter((player) => !player.eliminated && player.hand.length > 0);
    const title = card?.type === "boom" ? "BOOM" : "CHAOS";
    return `<aside class="fight-effect-panel"><h2>${html(title)}</h2><p>${html(t().chooseSpecialTarget)}</p><div class="fight-choice-list">${candidates.map((player) => {
      const own = player.human ? t().targetOwn : playerName(player);
      return `<button class="fight-btn fight-btn--secondary" type="button" data-fight-action="choose-target" data-target-id="${html(player.id)}">${html(t().targetOption(own, player.hand.length))}</button>`;
    }).join("")}</div><button class="fight-text-button" type="button" data-fight-action="cancel-target">${html(t().back)}</button></aside>`;
  }

  function renderGameBoard(isTutorial = false) {
    const state = isTutorial ? tutorialGame : game;
    if (!state) return renderSetup();
    const player = state.players[0];
    const isHumanTurn = isTutorial || (state.players[state.currentIndex]?.human && !advancing);
    const targetValue = engine.getCentralValue(state);
    const humanCanBeat = Boolean(engine.findWinningPlay(player.hand, targetValue));
    const selectedCards = player.hand.filter((card) => selectedIds.includes(card.id));
    const handCards = player.hand.map((card, cardIndex) => {
      const selected = selectedIds.includes(card.id);
      const disabled = !isHumanTurn || tutorialPlayed;
      const arrived = humanDrawnCardType && cardIndex === player.hand.length - 1;
      return `<button class="fight-hand-card ${selected ? "is-selected" : ""} ${arrived ? "fight-draw-arrival" : ""}" type="button" data-fight-action="select-card" data-card-id="${html(card.id)}" aria-pressed="${selected}" aria-label="${html(cardLabel(card.type))}" ${disabled ? "disabled" : ""}>${cardFace(card.type)}</button>`;
    }).join("");
    const central = state.centerPile[state.centerPile.length - 1];
    const opponents = state.players.slice(1).map((entry, index) => renderOpponent(entry, index, state.players.length, state)).join("");
    const currentHistory = isTutorial ? [] : history.slice().reverse();
    const historyMarkup = currentHistory.map((item) => `<li>${html(item)}</li>`).join("") || `<li>${html(t().emptyHistory)}</li>`;
    const scenario = isTutorial ? t().tutorialSteps[tutorialIndex] : null;
    const specialChoice = pendingTargetCardId && !isTutorial ? targetChoices(state, pendingTargetCardId) : (isTutorial && pendingTargetCardId ? targetChoices(state, pendingTargetCardId) : "");
    const banner = isTutorial ? `<article class="fight-tutorial-card"><strong>${tutorialIndex + 1}/${t().tutorialSteps.length} · ${html(scenario.title)}</strong><p>${html(scenario.text)}</p></article>` : "";
    const gameTitle = `<img class="fight-game-title-image" src="${image(TITLE_IMAGE)}" alt="${html(t().title)}">`;
    const selectedCheck = engine.assessPlay(selectedCards, targetValue);
    let helper = isTutorial ? (tutorialPlayed ? t().exerciseDone : t().selectExercise) : (statusMessage || (isHumanTurn ? t().yourTurn : t().thinking(playerName(state.players[state.currentIndex]))));
    if (!isTutorial && isHumanTurn && !pendingTargetCardId && !selectedCheck.valid && selectedCards.length) {
      helper = humanCanBeat ? t().mustBeat : (selectedCards.length > 1 ? t().oneCard : t().invalid);
    }
    const canSubmit = selectedCards.length > 0 && isHumanTurn && !tutorialPlayed && !pendingTargetCardId;
    const targetLabel = targetValue === null ? t().noCards : `${t().target}: ${targetValue}`;
    const tutorialControls = isTutorial ? `
      <div class="fight-game-actions">
        <button class="fight-btn fight-btn--primary" type="button" data-fight-action="tutorial-play" ${!canSubmit ? "disabled" : ""}>${html(t().playCard)}</button>
        ${tutorialPlayed ? `<button class="fight-btn fight-btn--primary" type="button" data-fight-action="tutorial-next">${html(tutorialIndex === t().tutorialSteps.length - 1 ? t().finishTitle : t().next)}</button>` : ""}
      </div>` : `
      <div class="fight-game-actions"><button class="fight-btn fight-btn--primary" type="button" data-fight-action="play-selected" ${!canSubmit ? "disabled" : ""}>${html(t().playCard)}</button></div>`;

    app.innerHTML = `
      <section class="fight-page fight-game" aria-label="${html(t().title)}">
        <div class="fight-game-heading">${gameTitle}<button class="fight-rules-icon" type="button" data-fight-action="game-rules" aria-label="${html(t().rules)}" title="${html(t().rules)}"><img src="${image("image logo paramètre.png")}" alt=""></button></div>
        ${banner}
        <p class="fight-status" role="status" aria-live="polite">${html(helper)}</p>
        <div class="fight-history" role="region" aria-label="${html(t().turnHistory)}" tabindex="0"><ol>${historyMarkup}</ol></div>
        <div class="fight-play-surface ${state.players.length === 2 ? "fight-two-player" : ""}"><div class="fight-opponents">${opponents}</div>
          <p class="fight-last-play" aria-live="polite">${html(isTutorial ? (tutorialPlayed ? t().exerciseDone : scenario.text) : lastPlayedText)}</p>
          <div class="fight-table"><div class="fight-piles">
            <div class="fight-pile fight-draw-pile"><img src="${image(BACK_IMAGE)}" alt=""><span>${html(t().draw)}<strong>${state.drawPile.length}</strong></span></div>
            <div class="fight-pile fight-center-pile">${central ? cardFace(central.type, "fight-played-card") : `<div class="fight-empty-pile">${html(t().center)}</div>`}<span>${html(t().center)}<strong>${state.centerPile.length}</strong></span><em>${html(targetLabel)}</em></div>
          </div></div>
          <div class="fight-human-seat ${isHumanTurn ? "is-active" : ""}"><div class="fight-hand-heading"><h2>${html(t().hand)}</h2><span>${player.hand.length}</span></div>
            <div class="fight-hand">${handCards}</div>
            <div class="fight-point-pile"><span>${html(t().points)}</span><strong>${player.pointPile.length}</strong></div>
          </div>
        </div>
        ${specialChoice}
        ${tutorialControls}
        ${!isTutorial ? `<p class="fight-help">${html(t().help)}</p>` : ""}
      </section>`;
    if (!isTutorial) setupHistoryWheel();
    if (humanDrawnCardType && !isTutorial) requestAnimationFrame(animateHumanDraw);
  }

  function renderGameOver() {
    const result = game.result;
    const userWon = result.winners.includes("human");
    const winnerNames = result.winners.map((id) => playerName(game.players.find((player) => player.id === id))).join(", ");
    const userTied = result.winners.length > 1 && userWon;
    const outcome = userTied ? t().tied : (userWon ? t().win : t().lose);
    const standings = result.standings.slice().sort((a, b) => b.score - a.score).map((standing) => {
      const player = game.players.find((entry) => entry.id === standing.playerId);
      const winner = result.winners.includes(standing.playerId);
      return `<li class="${winner ? "is-winner" : ""}"><span>${html(playerName(player))}${winner ? " ★" : ""}</span><strong>${standing.cardCount} ${html(t().cardsCount)}</strong><small>${html(t().score)} : ${standing.score}${standing.chaosBonus ? ` · ${html(t().chaosBonus)}` : ""}</small></li>`;
    }).join("");
    app.innerHTML = `<section class="fight-page fight-game-over"><img class="fight-title-image" src="${image(TITLE_IMAGE)}" alt="${html(t().title)}">
      <h1>${html(t().gameOver)}</h1><h2>${html(outcome)}</h2><p>${html(winnerNames)}</p><h3>${html(t().standings)}</h3><ol class="fight-standings">${standings}</ol>
      <div class="fight-game-actions"><button class="fight-btn fight-btn--secondary" type="button" data-fight-action="exit">${html(t().back)}</button><button class="fight-btn fight-btn--primary" type="button" data-fight-action="replay">${html(t().replay)}</button></div></section>`;
  }

  function render() {
    if (!active) return;
    updateTopbar();
    if (screen === "setup" || screen === "setup-counts") renderSetup();
    else if (screen === "rules") renderRules();
    else if (screen === "tutorial-intro") renderTutorialIntro();
    else if (screen === "tutorial-game") renderGameBoard(true);
    else if (screen === "tutorial-done") renderTutorialDone();
    else if (screen === "game") renderGameBoard(false);
    else if (screen === "gameover") renderGameOver();
  }

  function assignPlayerLabels() {
    for (let offset = 0; offset < game.players.length; offset += 1) {
      const player = game.players[(game.currentIndex + offset) % game.players.length];
      if (!player.human) player.robotNumber = offset + 1;
    }
  }

  function startTutorial() {
    tutorialIndex = 0;
    pendingTargetCardId = null;
    screen = "tutorial-intro";
    render();
  }

  function startGame() {
    game = engine.createGame(playerCount);
    game.currentIndex = Math.floor(Math.random() * game.players.length);
    assignPlayerLabels();
    history = [];
    game.openingEvents.forEach((event) => {
      const text = event.type === "central-boom-returned" ? t().centralBoom : event.type === "central-chaos-lost" ? t().centralChaos : "";
      if (text) history.push(text);
    });
    selectedIds = [];
    pendingTargetCardId = null;
    lastPlayedText = "";
    statusMessage = t().started;
    advancing = false;
    screen = game.finished ? "gameover" : "game";
    render();
    if (screen === "game") advanceToHuman();
  }

  function selectRobotTarget(state, card) {
    const candidates = state.players.filter((player) => !player.eliminated && player.hand.length > 0 && player.id !== state.players[state.currentIndex].id);
    if (!candidates.length) return state.players[state.currentIndex].id;
    const sorted = candidates.slice().sort((a, b) => {
      if (card.type === "boom") return b.hand.length - a.hand.length;
      return (b.pointPile.length + b.hand.length) - (a.pointPile.length + a.hand.length);
    });
    return sorted[0].id;
  }

  function chooseRobotCards(state) {
    const player = state.players[state.currentIndex];
    const central = engine.getCentralValue(state);
    const winning = engine.findWinningPlay(player.hand, central);
    if (winning) return { ids: winning.cards.map((card) => card.id), targetId: null };
    const special = player.hand.find((card) => card.type === "chaos") || player.hand.find((card) => card.type === "boom");
    const card = special || player.hand[Math.floor(Math.random() * player.hand.length)];
    return { ids: [card.id], targetId: engine.SPECIALS.has(card.type) ? selectRobotTarget(state, card) : null };
  }

  async function advanceToHuman() {
    if (advancing || !game || screen !== "game") return;
    advancing = true;
    while (active && screen === "game" && !game.finished) {
      const player = game.players[game.currentIndex];
      if (player.human) {
        statusMessage = t().yourTurn;
        advancing = false;
        render();
        return;
      }
      statusMessage = t().thinking(playerName(player));
      render();
      await delay(850);
      if (!active || screen !== "game" || game.finished) break;
      const choice = chooseRobotCards(game);
      const result = engine.playTurn(game, choice.ids, { targetId: choice.targetId });
      if (!result.ok) {
        statusMessage = t().invalid;
        advancing = false;
        render();
        return;
      }
      recordEvents(result.events);
      render();
      await delay(950);
    }
    advancing = false;
    if (game?.finished) {
      screen = "gameover";
      render();
    } else if (active && screen === "game") render();
  }

  function submitPlay(isTutorial, targetId = null) {
    const state = isTutorial ? tutorialGame : game;
    const result = engine.playTurn(state, selectedIds, { targetId });
    if (!result.ok) {
      statusMessage = result.reason === "winning-play-required" ? t().mustBeat
        : result.reason === "one-card-required" ? t().oneCard
          : result.reason === "all-cards-final-turn" ? t().allCardsFinalTurn
          : result.reason === "choose-target" ? t().chooseTarget : t().invalid;
      pendingTargetCardId = null;
      render();
      return false;
    }
    selectedIds = [];
    pendingTargetCardId = null;
    if (isTutorial) {
      tutorialPlayed = true;
      statusMessage = t().exerciseDone;
      history = result.events.map((event) => friendlyEvent(event, tutorialGame)).filter(Boolean);
      lastPlayedText = history.at(-1) || t().exerciseDone;
      render();
      return true;
    }
    recordEvents(result.events);
    if (result.finished) {
      screen = "gameover";
      render();
    } else {
      statusMessage = t().yourTurn;
      render();
      advanceToHuman();
    }
    return true;
  }

  function beginUserPlay(isTutorial) {
    const state = isTutorial ? tutorialGame : game;
    const player = state.players[state.currentIndex];
    const selectedCards = player.hand.filter((card) => selectedIds.includes(card.id));
    if (!selectedCards.length) return;
    const target = engine.getCentralValue(state);
    const found = engine.findWinningPlay(player.hand, target);
    const move = engine.assessPlay(selectedCards, target);
    if (!move.valid && found) {
      statusMessage = t().mustBeat;
      render();
      return;
    }
    if (!move.valid && selectedCards.length !== 1) {
      statusMessage = t().oneCard;
      render();
      return;
    }
    if (!move.valid && engine.SPECIALS.has(selectedCards[0].type)) {
      pendingTargetCardId = selectedCards[0].id;
      render();
      return;
    }
    submitPlay(isTutorial);
  }

  function enterFight() {
    active = true;
    screen = "setup";
    pendingTargetCardId = null;
    render();
  }

  function exitFight() {
    active = false;
    window.location.reload();
  }

  function handleAction(event) {
    if (!(event.target instanceof Element) || !active) return;
    const button = event.target.closest("[data-fight-action]");
    if (!button) return;
    const action = button.dataset.fightAction;

    if (action === "rules") { returnToRules = screen; setScreen("rules"); return; }
    if (action === "game-rules") { returnToRules = screen; setScreen("rules"); return; }
    if (action === "back-rules") { setScreen(returnToRules); return; }
    if (action === "toggle-tutorial") { tutorialOn = !tutorialOn; render(); return; }
    if (action === "toggle-count") { setScreen(screen === "setup-counts" ? "setup" : "setup-counts"); return; }
    if (action === "choose-count") { playerCount = Number(button.dataset.count); setScreen("setup"); return; }
    if (action === "play") { tutorialOn ? startTutorial() : startGame(); return; }
    if (action === "tutorial-start") { createTutorialState(0); return; }
    if (action === "tutorial-replay") { startTutorial(); return; }
    if (action === "tutorial-skip") { startGame(); return; }
    if (action === "tutorial-next") {
      if (!tutorialPlayed) return;
      if (tutorialIndex >= t().tutorialSteps.length - 1) { setScreen("tutorial-done"); return; }
      tutorialIndex += 1; createTutorialState(tutorialIndex); return;
    }
    if (action === "select-card") {
      const id = button.dataset.cardId;
      selectedIds = selectedIds.includes(id) ? selectedIds.filter((entry) => entry !== id) : [...selectedIds, id];
      statusMessage = "";
      render(); return;
    }
    if (action === "play-selected") { beginUserPlay(false); return; }
    if (action === "tutorial-play") { beginUserPlay(true); return; }
    if (action === "choose-target") {
      const targetId = button.dataset.targetId;
      if (screen === "tutorial-game") submitPlay(true, targetId);
      else submitPlay(false, targetId);
      return;
    }
    if (action === "cancel-target") { pendingTargetCardId = null; render(); return; }
    if (action === "exit") { exitFight(); return; }
    if (action === "replay") { startGame(); return; }
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const selectedGame = event.target.closest('[data-game="2"]');
    if (selectedGame) {
      event.preventDefault();
      event.stopImmediatePropagation();
      enterFight();
      return;
    }

    if (!active) return;
    const languageButton = event.target.closest("[data-language]");
    if (languageButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      language = languageButton.dataset.language === "en" ? "en" : "fr";
      localStorage.setItem("chemchem-lang", language);
      render();
      return;
    }

    if (event.target.closest("#back-button")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (screen === "setup" || screen === "setup-counts" || screen === "gameover") exitFight();
      else if (screen === "game" && !game?.finished) {
        if (window.confirm(t().leave)) exitFight();
      } else if (screen === "rules") setScreen(returnToRules);
      else setScreen("setup");
    }
  }, true);
  document.addEventListener("click", handleAction);
})();
