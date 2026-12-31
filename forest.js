(() => {
  "use strict";

  const engine = window.ChemchemForest;
  const app = document.querySelector("#app");
  const backButton = document.querySelector("#back-button");
  const image = (name) => `./images/${name.split("/").map(encodeURIComponent).join("/")}`;
  const CARD_IMAGES = Object.freeze({
    fire: "forêt feu.png",
    water: "forêt eau.png",
    earth: "forêt terre.png",
    air: "forêt vent.png",
    ether: "forêt éther.png",
    eagle: "forêt aigle.png",
    bridge: "forêt pont de bois.png",
    snake: "forêt serpent.png"
  });

  const COPY = {
    fr: {
      title: "La Petite Forêt", players: "Nombre de joueurs", playerTotal: "joueurs au total",
      peopleCount: (count) => `Vous + ${count - 1} joueur${count > 2 ? "s" : ""} : ${Array.from({ length: count - 1 }, (_, i) => `Joueur ${i + 1}`).join(", ")}`,
      explanations: "Explications", tutorial: "Tuto", on: "ON", off: "OFF", play: "JOUER",
      back: "Retour", close: "Fermer", next: "Suivant", previous: "Précédent", startGame: "Commencer la partie",
      repeatTutorial: "Oui, refaire le tuto", noTutorial: "Non, commencer à jouer", tutorialReplayPrompt: "Souhaitez-vous refaire le tutoriel ?",
      replay: "Rejouer", you: "Vous", robot: (number) => `Joueur ${number}`,
      cards: { fire: "Feu", water: "Eau", earth: "Terre", air: "Air", ether: "Éther", eagle: "Aigle", bridge: "Pont de bois", snake: "Serpent" },
      countHint: "Choisissez de 2 à 6 joueurs, vous comprise. Les autres sont des joueurs.",
      setupBots: "Une seule personne joue : les autres places sont occupées par des joueurs.",
      rules: [
        { title: "Les cartes", text: "Le paquet contient 75 cartes : 13 Feu, 12 Eau, 14 Terre, 15 Air, 4 Éther, 4 Aigle, 8 Pont de bois et 5 Serpent." },
        { title: "But et préparation", text: "La partie se joue de 2 à 6 joueurs, dès 8 ans. Ayez le moins de cartes possible dans votre tas de pénalité. Mélangez le paquet; chaque joueur reçoit 3 cartes face cachée. Les mains restent secrètes et le reste forme la pioche centrale." },
        { title: "Tour de jeu et pioche automatique", text: "Le jeu avance dans le sens horaire. Le premier joueur pose un élément s’il en a un; s’il n’a aucun élément, il pose une spéciale. Chaque joueur suivant répond à la carte précédente avec un élément qui la calme ou l’aggrave, ou avec une spéciale. Après chaque carte jouée, l’application donne automatiquement une carte au joueur pour revenir à 3 en main, si la pioche le permet. Il n’y a pas de bouton Piocher." },
        { title: "Réactions des éléments", text: "Feu : Eau le calme, Air l’aggrave. Eau : Terre le calme; aucun élément ne l’aggrave. Terre : aucun élément ne la calme; Feu l’aggrave. Air : Terre le calme; aucun élément ne l’aggrave." },
        { title: "Cartes spéciales", text: "Éther transfère tout le tas central, Éther compris, vers le tas de pénalité d’un joueur choisi. Aigle permet, facultativement et si votre tas de pénalité contient une carte, d’échanger une carte de votre main contre une carte cachée de ce tas. Pont de bois esquive la défense exigée par l’élément précédent : il ne fait pas sauter le tour suivant. Serpent partage la moitié de votre tas de pénalité avec un autre joueur choisi; mélangez face cachée et donnez au joueur choisi la carte supplémentaire s’il y en a une." },
        { title: "Cas particuliers", text: "Si vous ne pouvez jouer aucune carte, prenez tout le tas central dans votre tas de pénalité, face cachée; le joueur suivant peut alors jouer n’importe quelle carte. Après Éther, le joueur suivant joue aussi librement. Après Pont de bois, Aigle ou Serpent, il répond à l’élément qui précédait la spéciale. Après deux spéciales consécutives, ou si le tas central ne contient qu’une spéciale, n’importe quelle carte peut être jouée. Ne jouez jamais deux cartes identiques à la suite; une seule carte se joue à la fois." },
        { title: "Fin de la partie", text: "La partie s’arrête immédiatement lorsque la pioche centrale est vide. Les cartes encore en main sont ajoutées aux tas de pénalité. Le tas central est mis de côté et n’est pas compté. Le joueur qui a le moins de cartes de pénalité gagne; en cas d’égalité, celui qui a le plus de cartes spéciales dans son tas de pénalité l’emporte." }
      ],
      sourceRules: "Voir les 12 pages originales des règles (français)",
      tutorialSteps: [
        { title: "Votre premier tour", text: "Au premier tour, posez un élément si vous en avez un. Jouez un élément de votre main pour commencer." },
        { title: "Répondre à Feu", text: "Eau calme Feu et Air l’aggrave. Choisissez l’une de ces deux réponses légales; Terre ne convient pas." },
        { title: "Pont de bois", text: "Pont de bois esquive la défense contre Feu. Jouez le Pont : le joueur suivant ne perdra pas son tour." },
        { title: "Éther", text: "Jouez Éther puis choisissez un joueur : tout le tas central, Éther compris, rejoint sa pénalité. Le joueur suivant pourra commencer librement." },
        { title: "Aucune carte jouable", text: "Votre main ne contient aucune réponse à Feu. Prenez le tas central dans votre pénalité; le tour suivant sera libre." },
        { title: "Aigle", text: "Jouez Aigle. Vous pouvez échanger une carte de votre main contre une carte cachée de votre propre pénalité, ou jouer Aigle sans échange." },
        { title: "Serpent et fin du tuto", text: "Jouez Serpent puis choisissez un autre joueur. La moitié de votre pénalité est partagée face cachée; la carte impaire va au destinataire. La pioche est automatiquement remplacée après chaque carte jouée." }
      ],
      rulesTitle: "Explications — La Petite Forêt",
      tutorialTitle: "Tuto — La Petite Forêt",
      drawPile: "Pioche centrale", centerPile: "Tas central", penalty: "Pénalité", hand: "Vous",
      yourTurn: "À vous de jouer.", robotTurn: (name) => `${name} réfléchit…`, started: "La partie commence. Une carte est donnée automatiquement après chaque coup.",
      played: (name, card) => `${name} joue ${card}. Une carte lui est donnée automatiquement si la pioche le permet.`,
      collected: (name, count) => `${name} ne pouvait pas jouer : ${count} carte${count === 1 ? "" : "s"} du tas central rejoint sa pénalité.`,
      lastPlayed: (name, card) => `${name} a joué ${card}.`, historyTitle: "Historique de la partie", historyEmpty: "Aucune carte jouée pour le moment.",
      historyCollected: (name, count) => `${name} prend le tas central (${count} carte${count === 1 ? "" : "s"}).`,
      noMove: "Aucune carte jouable : le tas central est pris automatiquement.",
      selectCard: "Choisissez une carte jouable, puis appuyez sur « Jouer la carte ».", playCard: "Jouer la carte", yourPenalty: "Votre pénalité", tutorialChoose: "Choisissez une carte de l’exercice, puis jouez-la.", tutorialPlayed: "Action réalisée ! Lisez l’explication, puis passez à l’étape suivante.", collectPile: "Prendre le tas central",
      disabled: "Cette carte ne répond pas à l’élément précédent.",
      etherTitle: "Choisir le joueur pénalisé", etherText: "Tout le tas central, Éther compris, sera placé dans le tas de pénalité de ce joueur.",
      snakeTitle: "Choisir le joueur qui reçoit la moitié", snakeText: "Les cartes de votre pénalité sont partagées face cachée; la carte impaire va au destinataire.",
      eagleTitle: "Échanger une carte ?", eagleText: "Échangez facultativement une carte de votre main contre une carte cachée de votre tas de pénalité.",
      exchange: "Choisir une carte à échanger", confirmExchange: "Confirmer l’échange", skipExchange: "Jouer Aigle sans échange", cancel: "Annuler",
      cardName: (type) => COPY.fr.cards[type], cardAlt: (type) => `Carte ${COPY.fr.cards[type]}`,
      endTitle: "Fin de la partie", resultWon: "Vous gagnez !", resultLost: "Un joueur gagne.", resultTie: "Égalité entre les gagnants.",
      standing: "Classement final", specialCount: "spéciales", automaticPenalty: "Tas de pénalité",
      leavePrompt: "Quitter la partie en cours ?", playerLabel: (player) => player.human ? "Vous" : `Joueur ${player.robotNumber}`,
      robotSummary: (count) => count === 1 ? "1 joueur vous affronte." : `${count} joueurs vous affrontent.`,
      pickCount: (count) => `${count} joueurs`, drawCount: (count) => `${count} cartes`,
      noWinner: "Partie terminée.",
      descriptions: { fire: "Feu", water: "Eau", earth: "Terre", air: "Air", ether: "Éther", eagle: "Aigle", bridge: "Pont de bois", snake: "Serpent" }
    },
    en: {
      title: "Little Forest", players: "Number of players", playerTotal: "players total",
      peopleCount: (count) => `You + ${count - 1} player${count > 2 ? "s" : ""}: ${Array.from({ length: count - 1 }, (_, i) => `Player ${i + 1}`).join(", ")}`,
      explanations: "Explanations", tutorial: "Tutorial", on: "ON", off: "OFF", play: "PLAY",
      back: "Back", close: "Close", next: "Next", previous: "Previous", startGame: "Start the game",
      repeatTutorial: "Yes, replay the tutorial", noTutorial: "No, start playing", tutorialReplayPrompt: "Would you like to replay the tutorial?",
      replay: "Play again", you: "You", robot: (number) => `Player ${number}`,
      cards: { fire: "Fire", water: "Water", earth: "Earth", air: "Air", ether: "Ether", eagle: "Eagle", bridge: "Wooden bridge", snake: "Snake" },
      countHint: "Choose 2 to 6 players, including yourself. The others are players.",
      setupBots: "One person plays; all remaining places are filled by other players.",
      rules: [
        { title: "Cards", text: "The deck has 75 cards: 13 Fire, 12 Water, 14 Earth, 15 Air, 4 Ether, 4 Eagle, 8 Wooden bridge and 5 Snake." },
        { title: "Goal and setup", text: "The game is for 2 to 6 players, ages 8+. Aim to have the fewest cards in your Penalty Pile. Shuffle the deck; deal 3 face-down cards to each player. Hands stay secret and the remaining cards form the central draw pile." },
        { title: "Turns and automatic draw", text: "Play proceeds clockwise. The first player plays an element if they have one; if they have no element, they play a special card. Each next player reacts to the previous card with an element that calms or intensifies it, or with a special card. After every card played, the app automatically gives that player a card to return to 3 in hand, if the draw pile allows. There is no Draw button." },
        { title: "Element reactions", text: "Fire: Water calms it; Air intensifies it. Water: Earth calms it; no element intensifies it. Earth: no element calms it; Fire intensifies it. Air: Earth calms it; no element intensifies it." },
        { title: "Special cards", text: "Ether transfers the entire central pile, including Ether, to a chosen player’s Penalty Pile. Eagle optionally swaps one card from your hand for a hidden card from your own Penalty Pile, if it has one. Wooden bridge lets you avoid defending against the previous element; it does not skip the next player’s turn. Snake shares half your Penalty Pile with another chosen player; shuffle face down and give the chosen player the extra card if the count is odd." },
        { title: "Special cases", text: "If you cannot play any card, take the entire central pile into your face-down Penalty Pile; the next player may then play any card. The next player may also play freely after Ether. After Wooden bridge, Eagle or Snake, they respond to the element that came before the special. After two specials in a row, or when the central pile contains only one special, any card may be played. Never play the same card twice in a row; only one card can be played at a time." },
        { title: "End of the game", text: "The game ends immediately when the central draw pile is empty. Cards still in players’ hands are added to their Penalty Piles. The central pile is set aside and is not counted. The player with the fewest penalty cards wins; in a tie, the player with the most special cards in their Penalty Pile wins." }
      ],
      sourceRules: "View the 12 original rule pages (English)",
      tutorialSteps: [
        { title: "Your first turn", text: "On the first turn, play an element if you have one. Play an element from your hand to start." },
        { title: "Answering Fire", text: "Water calms Fire and Air intensifies it. Choose either legal response; Earth does not work." },
        { title: "Wooden bridge", text: "Wooden bridge avoids defending against Fire. Play the bridge: the next player does not lose their turn." },
        { title: "Ether", text: "Play Ether, then choose a player: the entire central pile, including Ether, goes to their penalty pile. The next player may start freely." },
        { title: "No playable card", text: "Your hand has no answer to Fire. Take the central pile into your penalty pile; the next turn is free." },
        { title: "Eagle", text: "Play Eagle. You may exchange a card from your hand for a hidden card from your own penalty pile, or play Eagle without swapping." },
        { title: "Snake and tutorial finish", text: "Play Snake and choose another player. Half your penalty is shared face down; the recipient gets the odd card. The draw pile automatically replaces each played card." }
      ],
      rulesTitle: "Rules — Little Forest",
      tutorialTitle: "Tutorial — Little Forest",
      drawPile: "Central draw pile", centerPile: "Central pile", penalty: "Penalty", hand: "You",
      yourTurn: "Your turn.", robotTurn: (name) => `${name} is thinking…`, started: "The game is starting. A card is automatically dealt after each play.",
      played: (name, card) => `${name} played ${card}. A card is automatically dealt if the draw pile allows.`,
      collected: (name, count) => `${name} had no legal play: ${count} central card${count === 1 ? "" : "s"} added to their penalty pile.`,
      lastPlayed: (name, card) => `${name} played ${card}.`, historyTitle: "Game history", historyEmpty: "No cards have been played yet.",
      historyCollected: (name, count) => `${name} takes the central pile (${count} card${count === 1 ? "" : "s"}).`,
      noMove: "No legal card: the central pile is collected automatically.",
      selectCard: "Choose a playable card, then press “Play card”.", playCard: "Play card", yourPenalty: "Your penalty pile", tutorialChoose: "Choose a practice card, then play it.", tutorialPlayed: "Action complete! Read the explanation, then continue to the next step.", collectPile: "Take the central pile",
      disabled: "This card does not react to the previous element.",
      etherTitle: "Choose who receives the penalty", etherText: "The entire central pile, including Ether, will go into this player’s Penalty Pile.",
      snakeTitle: "Choose who receives half", snakeText: "Your penalty cards are shared face down; the recipient gets the odd extra card.",
      eagleTitle: "Swap a card?", eagleText: "Optionally swap one card from your hand for a hidden card from your Penalty Pile.",
      exchange: "Choose a card to exchange", confirmExchange: "Confirm exchange", skipExchange: "Play Eagle without swapping", cancel: "Cancel",
      cardName: (type) => COPY.en.cards[type], cardAlt: (type) => ` ${COPY.en.cards[type]} card`,
      endTitle: "Game over", resultWon: "You win!", resultLost: "Another player wins.", resultTie: "The winners are tied.",
      standing: "Final standings", specialCount: "specials", automaticPenalty: "Penalty Pile",
      leavePrompt: "Leave the current game?", playerLabel: (player) => player.human ? "You" : `Player ${player.robotNumber}`,
      robotSummary: (count) => count === 1 ? "1 player is playing against you." : `${count} players are playing against you.`,
      pickCount: (count) => `${count} players`, drawCount: (count) => `${count} cards`,
      noWinner: "Game ended.",
      descriptions: { fire: "Fire", water: "Water", earth: "Earth", air: "Air", ether: "Ether", eagle: "Eagle", bridge: "Wooden bridge", snake: "Snake" }
    }
  };

  const TUTORIAL_SCENARIOS = [
    { openingTurn: true, center: [], previousElement: null, hand: ["fire", "water", "earth"], penalty: [] },
    { center: ["fire"], previousElement: "fire", hand: ["water", "air", "earth"], penalty: [] },
    { center: ["fire"], previousElement: "fire", hand: ["bridge", "earth", "earth"], penalty: [] },
    { center: ["fire"], previousElement: "fire", hand: ["ether", "earth", "fire"], penalty: [] },
    { center: ["fire"], previousElement: "fire", hand: ["earth", "earth", "earth"], penalty: [] },
    { center: ["air"], previousElement: "air", hand: ["eagle", "air", "air"], penalty: ["water", "earth"] },
    { center: ["fire"], previousElement: "fire", hand: ["snake", "fire", "fire"], penalty: ["water", "earth", "air"] }
  ];

  let language = localStorage.getItem("chemchem-lang") === "en" ? "en" : "fr";
  let active = false;
  let screen = "setup";
  let playerCount = 2;
  let countOpen = false;
  let tutorialOn = false;
  let tutorialIndex = 0;
  let game = null;
  let playHistory = [];
  let selectedCardId = null;
  let pendingChoice = null;
  let eagleSwapId = null;
  let statusMessage = "";
  let advancing = false;
  let latestPlay = null;
  let returnToRules = "setup";
  let tutorialCardSelected = null;
  let tutorialPlayedType = null;
  let tutorialPlayed = false;
  const t = () => COPY[language];
  const delay = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));
  const html = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

  function label(type) {
    return t().cards[type] || type;
  }

  function historyText(entry) {
    const player = game?.players.find((candidate) => candidate.id === entry.playerId);
    if (!player) return "";
    if (entry.type === "played") return t().lastPlayed(playerName(player), label(entry.cardType));
    if (entry.type === "collected") return t().historyCollected(playerName(player), entry.count);
    return "";
  }

  function cardFace(type, extraClass = "") {
    return `<img class="forest-card-face ${extraClass}" src="${image(CARD_IMAGES[type])}" alt="${html(t().cardAlt(type))}" loading="lazy">`;
  }

  function setupHistoryWheel() {
    const wheel = app.querySelector(".forest-history");
    if (!wheel) return;
    const items = Array.from(wheel.querySelectorAll("li"));
    const updateFocus = () => {
      const centerY = wheel.getBoundingClientRect().top + wheel.clientHeight / 2;
      let closestIndex = 0;
      let closestDistance = Infinity;
      items.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - centerY);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });
      items.forEach((item, index) => {
        item.classList.toggle("is-centered", index === closestIndex);
        item.classList.toggle("is-neighbor", Math.abs(index - closestIndex) === 1);
      });
    };
    wheel.addEventListener("scroll", updateFocus, { passive: true });
    wheel.addEventListener("wheel", (event) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (delta === 0) return;
      event.preventDefault();
      wheel.scrollTop += delta;
    }, { passive: false });
    let pointerStartY = 0;
    let scrollStartY = 0;
    let dragging = false;
    wheel.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragging = true;
      pointerStartY = event.clientY;
      scrollStartY = wheel.scrollTop;
      wheel.classList.add("is-dragging");
      wheel.setPointerCapture(event.pointerId);
    });
    wheel.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      wheel.scrollTop = scrollStartY + pointerStartY - event.clientY;
      event.preventDefault();
    });
    const stopDragging = () => {
      dragging = false;
      wheel.classList.remove("is-dragging");
    };
    wheel.addEventListener("pointerup", stopDragging);
    wheel.addEventListener("pointercancel", stopDragging);
    requestAnimationFrame(updateFocus);
  }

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

  function renderSetup() {
    const options = [2, 3, 4, 5, 6].map((count) => `
      <button class="forest-count-option ${count === playerCount ? "is-selected" : ""}" type="button" data-forest-action="choose-count" data-count="${count}" aria-pressed="${count === playerCount}">${html(t().pickCount(count))}</button>
    `).join("");
    app.innerHTML = `
      <section class="forest-page forest-setup" aria-labelledby="forest-title">
        <h1 id="forest-title"><img class="forest-title-image" src="${image('forêt titre.png')}" alt="${html(t().title)}"></h1>
        <button class="forest-btn forest-btn--red" type="button" data-forest-action="rules">${html(t().explanations)}</button>
        <button class="forest-tutorial-toggle" type="button" data-forest-action="toggle-tutorial" aria-pressed="${tutorialOn}">
          <span>${html(t().tutorial)}</span><span class="forest-toggle ${tutorialOn ? "is-on" : ""}">${tutorialOn ? t().on : t().off}</span>
        </button>
        <div class="forest-player-setting">
          <button class="forest-player-count" type="button" data-forest-action="toggle-count" aria-expanded="${countOpen}">
            <span>${html(t().players)}</span><strong>${playerCount}</strong><span aria-hidden="true">⌄</span>
          </button>
          <div class="forest-count-options" ${countOpen ? "" : "hidden"}>${options}</div>
          <p class="forest-count-hint">${html(t().countHint)}</p>
          <p class="forest-robot-summary">${html(t().peopleCount(playerCount))}</p>
        </div>
        <button class="forest-btn forest-btn--primary" type="button" data-forest-action="play">${html(t().play)}</button>
      </section>
    `;
  }

  function renderRules() {
    const sections = t().rules.map((rule) => `
      <section class="forest-rule-section"><h2>${html(rule.title)}</h2><p>${html(rule.text)}</p></section>
    `).join("");
    const sourcePages = Array.from({ length: 12 }, (_, index) => {
      const page = index + 1;
      const filename = `${language === "fr" ? "fr" : "en"} forêt r ${page}.png`;
      const alt = language === "fr" ? `Page ${page} des règles françaises` : `Page ${page} of the English rules`;
      return `<img src="${image(filename)}" alt="${html(alt)}" loading="lazy">`;
    }).join("");
    app.innerHTML = `
      <section class="forest-page forest-rules" aria-labelledby="forest-rules-title">
        <div class="forest-page-heading"><h1 id="forest-rules-title">${html(t().rulesTitle)}</h1><button class="forest-btn forest-btn--small" type="button" data-forest-action="back-setup">${html(t().back)}</button></div>
        ${sections}
        <details class="forest-original-rules"><summary>${html(t().sourceRules)}</summary><div class="forest-rule-pages">${sourcePages}</div></details>
      </section>
    `;
  }

  function renderTutorial() {
    const steps = t().tutorialSteps;
    const step = steps[tutorialIndex];
    const choices = step.cards.map((type, index) => `
      <button class="forest-tutorial-choice ${tutorialCardSelected === type ? "is-selected" : ""}" type="button" data-forest-action="tutorial-select" data-card-type="${html(type)}" aria-pressed="${tutorialCardSelected === type}">
        ${cardFace(type)}<span>${html(label(type))}</span>
      </button>
    `).join("");
    const center = tutorialPlayedType ? cardFace(tutorialPlayedType, "forest-played-card") : `<div class="forest-empty-pile">${html(t().centerPile)}</div>`;
    app.innerHTML = `
      <section class="forest-page forest-tutorial" aria-labelledby="forest-tutorial-title">
        <div class="forest-page-heading"><h1 id="forest-tutorial-title">${html(t().tutorialTitle)}</h1><span>${tutorialIndex + 1}/${steps.length}</span></div>
        <article class="forest-tutorial-card"><h2>${html(step.title)}</h2><p>${html(step.text)}</p></article>
        <div class="forest-tutorial-play">
          <p>${html(tutorialPlayed ? t().tutorialPlayed : t().tutorialChoose)}</p>
          <div class="forest-play-surface forest-tutorial-surface">
            <div class="forest-table"><div class="forest-pile forest-center-pile">${center}<span>${html(t().centerPile)}</span></div></div>
          </div>
          <div class="forest-tutorial-visuals">${choices}</div>
          <button class="forest-btn forest-btn--primary" type="button" data-forest-action="tutorial-play" ${!tutorialCardSelected || tutorialPlayed ? "disabled" : ""}>${html(t().playCard)}</button>
        </div>
        <div class="forest-tutorial-actions">
          ${tutorialIndex < steps.length - 1
            ? `<button class="forest-btn forest-btn--primary" type="button" data-forest-action="tutorial-next" ${tutorialPlayed ? "" : "disabled"}>${html(t().next)}</button>`
            : `<button class="forest-btn forest-btn--primary" type="button" data-forest-action="start-game" ${tutorialPlayed ? "" : "disabled"}>${html(t().startGame)}</button>`}
        </div>
      </section>
    `;
  }

  function playerName(player) {
    return player.human ? t().you : t().robot(player.robotNumber);
  }

  function numberRobotsFromStartingPlayer() {
    let robotNumber = 1;
    for (let offset = 0; offset < game.players.length; offset += 1) {
      const player = game.players[(game.currentIndex + offset) % game.players.length];
      if (!player.human) player.robotNumber = robotNumber++;
    }
  }

  function robotSeatAngle(totalPlayers, robotIndex) {
    const seatsByPlayerCount = {
      2: [0],
      3: [-90, 90],
      4: [-90, 0, 90],
      5: [-108, -36, 36, 108],
      6: [-120, -60, 0, 60, 120]
    };
    return (seatsByPlayerCount[totalPlayers] || [0])[robotIndex] ?? 0;
  }

  function renderRobot(player, index) {
    const isTurn = game.players[game.currentIndex].id === player.id;
    const drawArrived = latestPlay?.events?.some((event) => event.type === "automatic-draw" && event.playerId === player.id);
    const angle = robotSeatAngle(game.players.length, index);
    const backs = player.hand.map((_, cardIndex) => `<img class="${drawArrived && cardIndex === player.hand.length - 1 ? "forest-hidden-draw-arrival" : ""}" src="${image("forêt arrière.png")}" alt="" loading="lazy">`).join("");
    return `
      <article class="forest-opponent ${isTurn ? "is-active" : ""}" style="--seat-angle:${angle}deg" aria-label="${html(playerName(player))}">
        <h3>${html(playerName(player))}${isTurn ? " ·" : ""}</h3>
        <div class="forest-hidden-hand">${backs}</div>
        <div class="forest-opponent-penalty"><span>${html(t().yourPenalty)}</span><strong>${player.penalty.length}</strong></div>
      </article>
    `;
  }

  function animateHumanDraw() {
    const source = app.querySelector(".forest-draw-pile img");
    const target = app.querySelector(".forest-hand .forest-draw-arrival .forest-card-face");
    if (!source || !target) return;
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const flight = document.createElement("span");
    flight.className = "forest-draw-flight";
    flight.setAttribute("aria-hidden", "true");
    flight.innerHTML = `<img class="forest-flight-back" src="${source.src}" alt=""><img class="forest-flight-front" src="${target.src}" alt="">`;
    Object.assign(flight.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    document.body.appendChild(flight);
    const dx = to.left - from.left;
    const dy = to.top - from.top;
    const scale = to.width / from.width;
    requestAnimationFrame(() => { flight.style.transform = `translate(${dx}px,${dy}px) scale(${scale})`; });
    window.setTimeout(() => flight.classList.add("is-flipping"), 260);
    window.setTimeout(() => flight.remove(), 950);
  }

  function renderPending() {
    if (!pendingChoice) return "";
    const player = game.players[0];
    if (pendingChoice.type === "ether" || pendingChoice.type === "snake") {
      const isEther = pendingChoice.type === "ether";
      const choices = game.players.filter((candidate) => isEther || candidate.id !== player.id).map((candidate) => `
        <button class="forest-btn forest-btn--secondary" type="button" data-forest-action="target-player" data-target-id="${html(candidate.id)}">${html(playerName(candidate))} · ${candidate.penalty.length}</button>
      `).join("");
      return `<aside class="forest-effect-panel"><h2>${html(isEther ? t().etherTitle : t().snakeTitle)}</h2><p>${html(isEther ? t().etherText : t().snakeText)}</p><div class="forest-choice-list">${choices}</div><button class="forest-text-button" type="button" data-forest-action="cancel-choice">${html(t().cancel)}</button></aside>`;
    }
    if (pendingChoice.type === "eagle") {
      return `<aside class="forest-effect-panel"><h2>${html(t().eagleTitle)}</h2><p>${html(t().eagleText)}</p><div class="forest-choice-list"><button class="forest-btn forest-btn--secondary" type="button" data-forest-action="eagle-start">${html(t().exchange)}</button><button class="forest-btn forest-btn--primary" type="button" data-forest-action="eagle-skip">${html(t().skipExchange)}</button></div><button class="forest-text-button" type="button" data-forest-action="cancel-choice">${html(t().cancel)}</button></aside>`;
    }
    if (pendingChoice.type === "eagle-swap") {
      const candidates = player.hand.filter((card) => card.id !== selectedCardId).map((card) => `
        <button class="forest-swap-card ${card.id === eagleSwapId ? "is-selected" : ""}" type="button" data-forest-action="eagle-select-card" data-card-id="${html(card.id)}" aria-pressed="${card.id === eagleSwapId}">
          ${cardFace(card.type)}<span>${html(label(card.type))}</span>
        </button>
      `).join("");
      return `<aside class="forest-effect-panel"><h2>${html(t().eagleTitle)}</h2><p>${html(t().eagleText)}</p><div class="forest-swap-options">${candidates}</div><div class="forest-choice-list"><button class="forest-btn forest-btn--primary" type="button" data-forest-action="eagle-confirm" ${eagleSwapId ? "" : "disabled"}>${html(t().confirmExchange)}</button><button class="forest-btn forest-btn--secondary" type="button" data-forest-action="eagle-skip">${html(t().skipExchange)}</button></div></aside>`;
    }
    return "";
  }

  function renderGame() {
    if (!game) return renderSetup();
    const human = game.players[0];
    const legalIds = new Set(engine.getLegalCards(game, 0).map((card) => card.id));
    const humanTurn = game.players[game.currentIndex].human && !advancing;
    const topCard = game.centerPile[game.centerPile.length - 1] || null;
    const robots = game.players.slice(1).map(renderRobot).join("");
    const humanDrawn = latestPlay?.events?.some((event) => event.type === "automatic-draw" && event.playerId === "human");
    const hand = human.hand.map((card, index) => {
      const canPlay = legalIds.has(card.id);
      const chosen = selectedCardId === card.id;
      const disabled = !humanTurn || !canPlay || Boolean(pendingChoice);
      return `
        <button class="forest-hand-card ${chosen ? "is-selected" : ""} ${canPlay ? "is-playable" : "is-unplayable"} ${humanDrawn && index === human.hand.length - 1 ? "forest-draw-arrival" : ""}" type="button" data-forest-action="select-card" data-card-id="${html(card.id)}" aria-pressed="${chosen}" aria-label="${html(label(card.type))}" ${disabled ? "disabled" : ""}>
          ${cardFace(card.type)}<span>${html(label(card.type))}</span>
        </button>
      `;
    }).join("");
    const effect = renderPending();
    const gameStatus = statusMessage || (humanTurn ? t().yourTurn : t().robotTurn(playerName(game.players[game.currentIndex])));
    const latestHistory = playHistory.length ? historyText(playHistory[playHistory.length - 1]) : t().historyEmpty;
    const historyItems = playHistory.slice().reverse().map((entry) => `<li>${html(historyText(entry))}</li>`).join("");
    const isTutorial = screen === "tutorial-game";
    const tutorialBanner = isTutorial ? `<article class="forest-tutorial-card"><strong>${tutorialIndex + 1}/${t().tutorialSteps.length} · ${html(t().tutorialSteps[tutorialIndex].title)}</strong><p>${html(t().tutorialSteps[tutorialIndex].text)}</p></article>` : "";
    const tutorialControls = isTutorial ? (tutorialIndex < TUTORIAL_SCENARIOS.length - 1
      ? `<button class="forest-btn forest-btn--primary" type="button" data-forest-action="tutorial-next" ${tutorialPlayed ? "" : "disabled"}>${html(t().next)}</button>`
      : `<div class="forest-tutorial-finish"><p>${html(t().tutorialReplayPrompt)}</p><button class="forest-btn forest-btn--secondary" type="button" data-forest-action="tutorial-replay" ${tutorialPlayed ? "" : "disabled"}>${html(t().repeatTutorial)}</button><button class="forest-btn forest-btn--primary" type="button" data-forest-action="start-game" ${tutorialPlayed ? "" : "disabled"}>${html(t().noTutorial)}</button></div>`) : "";
    const tutorialCollect = isTutorial && legalIds.size === 0 ? `<button class="forest-btn forest-btn--secondary" type="button" data-forest-action="tutorial-collect">${html(t().collectPile)}</button>` : "";
    app.innerHTML = `
      <section class="forest-page forest-game" aria-labelledby="forest-game-title">
        <div class="forest-game-heading"><h1 id="forest-game-title"><img class="forest-title-image" src="${image('forêt titre.png')}" alt="${html(t().title)}"></h1><div class="forest-game-heading-actions"><button class="forest-rules-arrow" type="button" data-forest-action="game-rules" aria-label="${html(t().explanations)}" title="${html(t().explanations)}"><img src="${image('image logo paramètre.png')}" alt=""></button></div></div>
        <p class="forest-status" role="status" aria-live="polite">${html(gameStatus)}</p>
        <div class="forest-history" role="region" aria-label="${html(t().historyTitle)}" tabindex="0"><ol>${historyItems || `<li>${html(t().historyEmpty)}</li>`}</ol></div>
        ${tutorialBanner}
        <div class="forest-play-surface"><div class="forest-opponents">${robots}</div>
          <p class="forest-last-play" aria-live="polite">${html(latestHistory)}</p>
          <div class="forest-table">
            <div class="forest-pile forest-draw-pile"><img src="${image("forêt arrière.png")}" alt="" loading="lazy"><span>${html(t().drawPile)}<strong>${game.drawPile.length}</strong></span></div>
            <div class="forest-pile forest-center-pile">${topCard ? `${cardFace(topCard.type, latestPlay?.card?.id === topCard.id ? "forest-played-card" : "")}` : `<div class="forest-empty-pile">${html(t().centerPile)}</div>`}<span>${html(t().centerPile)}<strong>${game.centerPile.length}</strong></span></div>
          </div>
          <div class="forest-human-seat ${humanTurn ? "is-active" : ""}">
            <div class="forest-hand-heading"><h2>${html(t().hand)}</h2><span>${human.hand.length}/3</span></div>
            <div class="forest-hand">${hand}</div>
            <div class="forest-own-penalty"><span>${html(t().yourPenalty)}</span><div class="forest-own-penalty-cards">${human.penalty.slice(0, 5).map(() => `<img src="${image("forêt arrière.png")}" alt="" loading="lazy">`).join("")}</div><strong>${human.penalty.length}</strong></div>
          </div>
        </div>
        ${effect}
        <p class="forest-game-help">${html(humanTurn ? (legalIds.size ? t().selectCard : t().noMove) : t().robotTurn(playerName(game.players[game.currentIndex])))}</p>
        <div class="forest-game-actions"><button class="forest-btn forest-btn--primary" type="button" data-forest-action="play-selected" ${!humanTurn || !selectedCardId || Boolean(pendingChoice) || tutorialPlayed ? "disabled" : ""}>${html(t().playCard)}</button>${tutorialCollect}${tutorialControls}</div>
      </section>
    `;
    setupHistoryWheel();
    if (humanDrawn) requestAnimationFrame(animateHumanDraw);
  }

  function renderGameOver() {
    const result = game.result;
    const userWon = result.winners.includes("human");
    const winnerNames = result.winners.map((id) => playerName(game.players.find((player) => player.id === id))).join(", ");
    const userTied = result.winners.length > 1 && userWon;
    const outcome = userTied ? t().resultTie : (userWon ? t().resultWon : t().resultLost);
    const rows = result.standings.slice().sort((a, b) => a.penaltyCount - b.penaltyCount || b.specialCount - a.specialCount).map((standing) => {
      const player = game.players.find((entry) => entry.id === standing.playerId);
      const winner = result.winners.includes(standing.playerId);
      return `<li class="${winner ? "is-winner" : ""}"><span>${html(playerName(player))}${winner ? " ★" : ""}</span><strong>${standing.penaltyCount}</strong><small>${standing.specialCount} ${html(t().specialCount)}</small></li>`;
    }).join("");
    app.innerHTML = `
      <section class="forest-page forest-game-over" aria-labelledby="forest-end-title">
        <h1 id="forest-end-title">${html(t().endTitle)}</h1><h2>${html(outcome)}</h2>
        <p>${html(winnerNames || t().noWinner)}</p>
        <h3>${html(t().standing)}</h3><ol class="forest-standings">${rows}</ol>
        <div class="forest-game-actions"><button class="forest-btn forest-btn--secondary" type="button" data-forest-action="exit">${html(t().back)}</button><button class="forest-btn forest-btn--primary" type="button" data-forest-action="replay">${html(t().replay)}</button></div>
      </section>
    `;
  }

  function render() {
    if (!active) return;
    updateTopbar();
    if (screen === "setup") renderSetup();
    else if (screen === "rules") renderRules();
    else if (screen === "tutorial") renderTutorial();
    else if (screen === "game" || screen === "tutorial-game") renderGame();
    else if (screen === "gameover") renderGameOver();
  }

  function enterForest() {
    active = true;
    screen = "setup";
    countOpen = false;
    render();
  }

  function exitForest() {
    active = false;
    window.location.reload();
  }

  function selectedCard() {
    return game?.players[0].hand.find((card) => card.id === selectedCardId) || null;
  }

  function showSelectedEffectOrPlay() {
    const card = selectedCard();
    if (!card) return;
    if (card.type === "ether") {
      pendingChoice = { type: "ether" };
      render();
      return;
    }
    if (card.type === "snake" && game.players[0].penalty.length > 0) {
      pendingChoice = { type: "snake" };
      render();
      return;
    }
    if (card.type === "eagle" && game.players[0].penalty.length > 0) {
      pendingChoice = { type: "eagle" };
      render();
      return;
    }
    commitUserPlay({});
  }

  function commitUserPlay(options) {
    const card = selectedCard();
    if (!card) return;
    const result = engine.playCard(game, card.id, options);
    if (!result.ok) {
      statusMessage = t().disabled;
      pendingChoice = null;
      render();
      return;
    }
    statusMessage = t().played(t().you, label(card.type));
    if (screen !== "tutorial-game") playHistory.push({ type: "played", playerId: "human", cardType: card.type });
    selectedCardId = null;
    pendingChoice = null;
    eagleSwapId = null;
    latestPlay = result;
    if (screen === "tutorial-game") {
      game.currentIndex = 0;
      tutorialPlayed = true;
      statusMessage = t().tutorialPlayed;
      render();
      return;
    }
    if (game.finished) {
      screen = "gameover";
      render();
    } else {
      render();
      advanceToHuman();
    }
  }

  function chooseBotOptions(player, card) {
    const others = game.players.filter((candidate) => candidate.id !== player.id);
    if (card.type === "ether") {
      const victim = others.slice().sort((a, b) => b.penalty.length - a.penalty.length)[0];
      return { targetId: victim?.id || player.id };
    }
    if (card.type === "snake" && player.penalty.length > 0) {
      const recipient = others.slice().sort((a, b) => a.penalty.length - b.penalty.length)[0];
      return { targetId: recipient?.id };
    }
    if (card.type === "eagle" && player.penalty.length > 0) {
      const outgoing = player.hand.find((entry) => entry.id !== card.id && entry.type === "fire")
        || player.hand.find((entry) => entry.id !== card.id);
      return outgoing ? { swapHandId: outgoing.id } : {};
    }
    return {};
  }

  function chooseBotCard(cards, player) {
    const candidates = cards.slice();
    const ether = candidates.find((card) => card.type === "ether" && game.centerPile.length >= 3);
    if (ether) return ether;
    const snake = candidates.find((card) => card.type === "snake" && player.penalty.length > 0);
    if (snake) return snake;
    const elements = candidates.filter((card) => engine.ELEMENTS.has(card.type));
    if (elements.length) return elements[Math.floor(Math.random() * elements.length)];
    return candidates[0];
  }

  async function advanceToHuman() {
    if (advancing || !game || screen !== "game") return;
    advancing = true;
    while (active && screen === "game" && !game.finished) {
      const player = game.players[game.currentIndex];
      if (player.human) {
        const moves = engine.getLegalCards(game);
        if (moves.length === 0) {
          const collected = engine.collectCentralPile(game);
          statusMessage = collected.ok ? t().collected(t().you, collected.count) : t().noMove;
          if (collected.ok) playHistory.push({ type: "collected", playerId: player.id, count: collected.count });
          selectedCardId = null;
          pendingChoice = null;
          render();
          await delay(850);
          continue;
        }
        statusMessage = t().yourTurn;
        advancing = false;
        render();
        return;
      }

      statusMessage = t().robotTurn(playerName(player));
      render();
      await delay(850);
      if (!active || screen !== "game" || game.finished) break;

      const moves = engine.getLegalCards(game);
      if (moves.length === 0) {
        const collected = engine.collectCentralPile(game);
        statusMessage = t().collected(playerName(player), collected.count);
        if (collected.ok) playHistory.push({ type: "collected", playerId: player.id, count: collected.count });
        render();
        await delay(850);
        continue;
      }

      const card = chooseBotCard(moves, player);
      const options = chooseBotOptions(player, card);
      const result = engine.playCard(game, card.id, options);
      statusMessage = t().played(playerName(player), label(card.type));
      playHistory.push({ type: "played", playerId: player.id, cardType: card.type });
      latestPlay = result;
      render();
      await delay(1000);
    }

    if (game.finished) {
      advancing = false;
      screen = "gameover";
      render();
      return;
    }
    advancing = false;
    if (active && screen === "game") render();
  }

  function setupTutorialScenario(index) {
    const scenario = TUTORIAL_SCENARIOS[index];
    game = engine.createGame(playerCount);
    const makeCards = (types, prefix) => types.map((type, i) => ({ id: `${prefix}-${index}-${i}`, type }));
    game.players[0].hand = makeCards(scenario.hand, "practice-hand");
    game.players[0].penalty = makeCards(scenario.penalty, "practice-penalty");
    game.centerPile = makeCards(scenario.center || [], "practice-center");
    game.currentIndex = 0;
    game.previousElement = scenario.previousElement;
    game.specialStreak = scenario.specialStreak || 0;
    game.openingTurn = Boolean(scenario.openingTurn);
    game.freePlay = Boolean(scenario.freePlay);
    game.finished = false;
    game.result = null;
    screen = "tutorial-game";
    tutorialPlayed = false;
    selectedCardId = null;
    pendingChoice = null;
    eagleSwapId = null;
    latestPlay = null;
    statusMessage = t().tutorialSteps[index].text;
    advancing = false;
    render();
  }

  function startTutorial() {
    tutorialIndex = 0;
    setupTutorialScenario(tutorialIndex);
  }

  function startGame() {
    game = engine.createGame(playerCount);
    playHistory = [];
    game.currentIndex = Math.floor(Math.random() * game.players.length);
    numberRobotsFromStartingPlayer();
    screen = "game";
    tutorialPlayed = false;
    selectedCardId = null;
    pendingChoice = null;
    eagleSwapId = null;
    latestPlay = null;
    statusMessage = t().started;
    advancing = false;
    render();
    advanceToHuman();
  }

  function handleForestAction(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("[data-forest-action]");
    if (!button || !active) return;
    const action = button.dataset.forestAction;

    if (action === "rules") { returnToRules = "setup"; setScreen("rules"); return; }
    if (action === "game-rules") { returnToRules = screen; setScreen("rules"); return; }
    if (action === "back-setup") { setScreen(returnToRules); return; }
    if (action === "toggle-tutorial") { tutorialOn = !tutorialOn; render(); return; }
    if (action === "toggle-count") { countOpen = !countOpen; render(); return; }
    if (action === "choose-count") { playerCount = Number(button.dataset.count); countOpen = false; render(); return; }
    if (action === "play") {
      if (tutorialOn) startTutorial();
      else startGame();
      return;
    }
    if (action === "tutorial-next") { if (tutorialPlayed) { tutorialIndex = Math.min(TUTORIAL_SCENARIOS.length - 1, tutorialIndex + 1); setupTutorialScenario(tutorialIndex); } return; }
    if (action === "tutorial-replay") { startTutorial(); return; }
    if (action === "tutorial-collect") { const result = engine.collectCentralPile(game); if (result.ok) { game.currentIndex = 0; tutorialPlayed = true; statusMessage = t().collected(t().you, result.count); render(); } return; }
    if (action === "start-game") { startGame(); return; }
    if (action === "select-card") {
      const cardId = button.dataset.cardId;
      selectedCardId = selectedCardId === cardId ? null : cardId;
      statusMessage = t().yourTurn;
      render();
      return;
    }
    if (action === "play-selected") { showSelectedEffectOrPlay(); return; }
    if (action === "target-player") {
      const targetId = button.dataset.targetId;
      commitUserPlay({ targetId });
      return;
    }
    if (action === "cancel-choice") { pendingChoice = null; eagleSwapId = null; render(); return; }
    if (action === "eagle-start") { pendingChoice = { type: "eagle-swap" }; eagleSwapId = null; render(); return; }
    if (action === "eagle-select-card") { eagleSwapId = button.dataset.cardId; render(); return; }
    if (action === "eagle-confirm") { commitUserPlay({ swapHandId: eagleSwapId }); return; }
    if (action === "eagle-skip") { commitUserPlay({}); return; }
    if (action === "exit") { exitForest(); return; }
    if (action === "replay") { startGame(); return; }
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const selectedGame = event.target.closest('[data-game="1"]');
    if (selectedGame) {
      event.preventDefault();
      event.stopImmediatePropagation();
      enterForest();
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
      if (screen === "setup") exitForest();
      else if (screen === "game" && !game?.finished) {
        if (window.confirm(t().leavePrompt)) exitForest();
      } else if (screen === "gameover") exitForest();
      else setScreen("setup");
      return;
    }
  }, true);

  document.addEventListener("click", handleForestAction);
})();
