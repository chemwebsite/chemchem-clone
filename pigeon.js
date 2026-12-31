(() => {
  "use strict";

  const app = document.querySelector("#app");
  const backButton = document.querySelector("#back-button");
  const languageSwitch = document.querySelector(".language-switch");
  const dialog = document.querySelector("#app-dialog");
  const dialogContent = document.querySelector("#dialog-content");

  if (!app || !window.PigeonEngine) return;

  const image = (name) =>
    `./images/${name.split("/").map(encodeURIComponent).join("/")}`;

  const backImage = "pigeon derrière actions.png";

  let active = false;
  let playersCount = 2;
  let selectedBird = null;
  let tutorial = false;
  let game = null;
  let selectedCardId = null;
  let previousLanguageDisplay = "";
  let resolving = false;
  let pendingChoice = null;

  if (dialog) {
    dialog.addEventListener("close", () => {
      if (pendingChoice) {
        const resolve = pendingChoice;
        pendingChoice = null;
        resolve(null);
      }
    });
  }

  const escapeHTML = (value) =>
    String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);

  function enter() {
    active = true;
    previousLanguageDisplay = languageSwitch
      ? languageSwitch.style.display
      : "";

    if (languageSwitch) languageSwitch.style.display = "none";

    document.body.classList.add("game-mode");
    renderSetup();
  }

  function leave() {
    active = false;
    game = null;
    document.querySelector(".pigeon-reveal-overlay")?.remove();
    document.body.classList.remove("game-mode");

    if (languageSwitch) {
      languageSwitch.style.display = previousLanguageDisplay;
    }

    if (backButton) backButton.hidden = true;

    app.innerHTML = "";
    window.location.reload();
  }

  function showRules() {
    if (!dialog || !dialogContent) return;

    const rulePages = Array.from({ length: 12 }, (_, index) =>
      `<img src="${image(`pigeon r ${index + 1}.png`)}"
        alt="Règle ${index + 1}" loading="lazy">`
    ).join("");

    dialogContent.innerHTML = `
      <h2 id="dialog-title">Le Petit Pigeon Voyageur — Explications</h2>
      <p>
        Chaque manche, tous les joueurs choisissent une carte Action face cachée.
        Les cartes sont révélées ensemble. Les Effets et les Puissances sont
        ensuite appliqués selon les règles du jeu et la Surprise de la manche.
      </p>
      <p>
        Les pigeons avancent sur les quatre Villes, puis vers les Messages.
        Les Graines gagnées sont comptées dans le panier de chaque joueur.
      </p>
      <p>
        La partie se termine lorsque la pioche Messages ou la pioche Graines
        ne permet plus de continuer.
      </p>
      <details class="pigeon-original-rules">
        <summary>Voir les pages originales des règles</summary>
        <div class="pigeon-rule-pages">${rulePages}</div>
      </details>`;

    if (!dialog.open) dialog.showModal();
  }

  function renderSetup() {
    if (backButton) backButton.hidden = false;

    app.innerHTML = `
      <section class="pigeon-page pigeon-setup">
        <img class="pigeon-title"
          src="${image("pigeon titre.png")}"
          alt="Le Petit Pigeon Voyageur">

        <button class="pigeon-btn pigeon-btn--red"
          type="button" data-pigeon="rules">
          Explications
        </button>

        <button class="pigeon-tutorial-toggle"
          type="button" data-pigeon="tutorial">
          <span>Tuto</span>
          <span class="pigeon-toggle ${tutorial ? "is-on" : ""}">
            ${tutorial ? "ON" : "OFF"}
          </span>
        </button>

        <div class="pigeon-player-setting">
          <label for="pigeon-count">Nombre de joueurs</label>
          <select id="pigeon-count">
            ${[2, 3, 4, 5, 6].map((number) => `
              <option value="${number}"
                ${number === playersCount ? "selected" : ""}>
                ${number}
              </option>`).join("")}
          </select>
        </div>

        <div class="pigeon-select">
          <strong>Choisis ton pigeon</strong>
          <p>
            C’est facultatif. Sans sélection, ton pigeon sera choisi au hasard.
          </p>
          <div class="pigeon-choices">
            ${PigeonEngine.COLORS.map((color) => `
              <button class="pigeon-choice
                ${selectedBird === color ? "is-selected" : ""}"
                type="button"
                data-pigeon="bird"
                data-color="${escapeHTML(color)}"
                aria-pressed="${selectedBird === color}">
                <img src="${image(`pigeon ${color}.png`)}"
                  alt="Pigeon ${escapeHTML(color)}">
              </button>`).join("")}
          </div>
        </div>

        <button class="pigeon-btn pigeon-btn--primary"
          type="button" data-pigeon="start">
          Jouer
        </button>
      </section>`;
  }

  function startGame() {
    document.querySelector(".pigeon-reveal-overlay")?.remove();
    game = PigeonEngine.createGame(playersCount, selectedBird);
    selectedCardId = null;
    resolving = false;
    renderGame();
  }

  function cardFront(card) {
    return image(PigeonEngine.cardImage(card));
  }

  function playerPigeon(player) {
    return `
      <img class="pigeon-token"
        src="${image(`pigeon ${player.color}.png`)}"
        alt="Pigeon de ${escapeHTML(player.name)}">`;
  }

  /*
   * Ces angles reprennent ceux de La Petite Forêt et du Petit Fight.
   * L’index concerne les adversaires uniquement; « Vous » est toujours en bas.
   */
  function pigeonSeatAngle(totalPlayers, opponentIndex) {
    const seatsByPlayerCount = {
      2: [0],
      3: [-90, 90],
      4: [-90, 0, 90],
      5: [-108, -36, 36, 108],
      6: [-120, -60, 0, 60, 120]
    };

    return (seatsByPlayerCount[totalPlayers] || [0])[opponentIndex] ?? 0;
  }

  function renderOpponent(player, opponentIndex) {
    const angle = pigeonSeatAngle(game.players.length, opponentIndex);
    const seedTotal = player.seeds.reduce((sum, value) => sum + value, 0);
    const hiddenCards = player.hand
      .map(() => `<img src="${image(backImage)}" alt="Carte cachée">`)
      .join("");

    return `
      <article class="pigeon-opponent"
        style="--pigeon-seat-angle:${angle}deg"
        aria-label="${escapeHTML(player.name)}">
        <h3>${escapeHTML(player.name)}</h3>
        <div class="pigeon-seat-name">${playerPigeon(player)}</div>
        <div class="pigeon-hidden-hand">${hiddenCards}</div>
        <p class="pigeon-opponent-basket">
          Panier : <strong>${seedTotal}</strong> graine(s)
        </p>
      </article>`;
  }

  function renderHuman(player) {
    const seedTotal = player.seeds.reduce((sum, value) => sum + value, 0);

    const handCards = player.hand.map((card) => `
      <button class="pigeon-card
        ${selectedCardId === card.id ? "is-selected" : ""}"
        type="button"
        data-pigeon="card"
        data-id="${escapeHTML(card.id)}"
        aria-pressed="${selectedCardId === card.id}">
        <img src="${cardFront(card)}"
          alt="${card.kind === "effect"
            ? `Effet ${card.value}`
            : `Puissance ${card.value}`}">
      </button>`).join("");

    return `
      <section class="pigeon-human-seat"
        aria-label="Vous, joueuse 1">
        <div class="pigeon-seat-name">
          <strong>Vous</strong>
          ${playerPigeon(player)}
        </div>
        <div class="pigeon-basket">
          Panier : <b>${seedTotal}</b> graine(s)
        </div>
        <div class="pigeon-seat-cards">
          <div class="pigeon-hand-cards">
            ${handCards || "<span>Plus de cartes en main</span>"}
          </div>
        </div>
        <button class="pigeon-btn pigeon-btn--primary"
          type="button"
          data-pigeon="reveal"
          ${selectedCardId && game.phase === "playing" ? "" : "disabled"}
          ${game.phase !== "playing" ? "hidden" : ""}>
          Révéler ma carte
        </button>
      </section>`;
  }

  function renderTrack() {
    return [1, 2, 3, 4, 5].map((position) => {
      const pigeons = game.players
        .filter((player) => player.position === position)
        .map(playerPigeon)
        .join("");

      if (position === 5) {
        return `
          <div class="pigeon-city pigeon-city--messages">
            <img src="${image("pigeon derrière messages.png")}"
              alt="Pioche Messages face cachée">
            <strong>Messages</strong>
            <small>${game.messageDeck.length}</small>
            <div class="pigeon-city-pigeons">${pigeons}</div>
          </div>`;
      }

      return `
        <div class="pigeon-city">
          <img src="${image(`pigeon ville ${position}.png`)}"
            alt="Ville ${position}">
          <strong>Ville ${position}</strong>
          <div class="pigeon-city-pigeons">${pigeons}</div>
        </div>`;
    }).join("");
  }

  function renderGameOver() {
    const scores = game.players.map((player) => ({
      player,
      seeds: player.seeds.reduce((sum, value) => sum + value, 0),
      score:
        player.seeds.reduce((sum, value) => sum + value, 0) +
        player.messages.length * 2
    }));

    const winners = new Set(game.winnerIds);

    app.innerHTML = `
      <section class="pigeon-page pigeon-game-over">
        <h1>Fin de la partie</h1>
        <ol class="pigeon-score">
          ${scores.map(({ player, seeds, score }) => `
            <li class="${winners.has(player.id) ? "is-winner" : ""}">
              ${escapeHTML(player.name)} — ${score} points
              <small>
                ${seeds} points en Graines
                + ${player.messages.length} Message(s)
              </small>
            </li>`).join("")}
        </ol>
        <button class="pigeon-btn pigeon-btn--primary"
          type="button" data-pigeon="again">
          Rejouer
        </button>
        <button class="pigeon-btn pigeon-btn--secondary"
          type="button" data-pigeon="home">
          Retour
        </button>
      </section>`;
  }

  function renderGame() {
    document.querySelector(".pigeon-reveal-overlay")?.remove();
    if (!game) return;
    if (backButton) backButton.hidden = false;

    if (game.ended) {
      renderGameOver();
      return;
    }

    const human = game.players.find((player) => player.isHuman);
    const opponents = game.players.filter((player) => !player.isHuman);

    const opponentMarkup = opponents
      .map((player, index) => renderOpponent(player, index))
      .join("");

    const currentSurprise = game.surprise
      ? PigeonEngine.SURPRISE_TEXTS[game.surprise - 1]
      : "Aucune Surprise pour ce tour.";

    const recentLog = game.log
      .map((line) => `<p>${escapeHTML(line)}</p>`)
      .join("");

    const revealed = game.phase === "revealed" && !resolving
      ? game.revealed.map((item) => `
          <div class="pigeon-revealed">
            <strong>${escapeHTML(item.player.name)}</strong>
            <img src="${cardFront(item.card)}" alt="${item.card.kind === "effect" ? `Effet ${item.card.value}` : `Puissance ${item.card.value}`}">
          </div>`).join("")
      : "";

    const revealButton = game.phase === "revealed" && !resolving
      ? `<button class="pigeon-btn pigeon-btn--primary pigeon-confirm-reveal" type="button" data-pigeon="confirm-reveal">OK</button>`
      : "";

    app.innerHTML = `
      <section class="pigeon-page pigeon-game">
        <header class="pigeon-game-heading">
          <img src="${image("pigeon titre.png")}"
            alt="Le Petit Pigeon Voyageur">
          <button class="pigeon-settings"
            type="button"
            data-pigeon="rules"
            aria-label="Explications">
            <img src="${image("image logo paramètre.png")}" alt="">
          </button>
        </header>

        <div class="pigeon-board">
          <div class="pigeon-history-panel">
            <aside class="pigeon-history" aria-label="Historique de la partie">
              <div class="pigeon-history-lines">
                ${recentLog || "<p>La partie commence.</p>"}
              </div>
            </aside>
            <div class="pigeon-round-indicator">
              Manche ${game.manche} • Tour ${game.tour}
            </div>
            <div class="pigeon-current-surprise">
              <strong>Surprise de ce tour</strong>
              <p>${escapeHTML(currentSurprise)}</p>
            </div>
          </div>

          <div class="pigeon-play-surface pigeon-play-surface--players-${game.players.length}">
            <div class="pigeon-table">
              <div class="pigeon-track">${renderTrack()}</div>
            </div>

            <div class="pigeon-opponents">${opponentMarkup}</div>
            ${human ? renderHuman(human) : ""}
          </div>
        </div>

        ${tutorial
          ? `<p class="pigeon-hint">
              Tuto : choisis une Action, puis appuie sur
              « Révéler ma carte ».
            </p>`
          : ""}
      </section>`;

    if (revealed) {
      const overlay = document.createElement("div");
      overlay.className = "pigeon-reveal-overlay";
      overlay.innerHTML = `
        <section class="pigeon-reveal-overlay__content"
          role="dialog"
          aria-modal="true"
          aria-label="Cartes révélées">
          <h2 class="pigeon-reveal-overlay__title">Cartes révélées</h2>
          <div class="pigeon-revealed-list">${revealed}</div>
          ${revealButton}
        </section>`;
      document.body.appendChild(overlay);
    }

    const history = app.querySelector(".pigeon-history");
    if (history) history.scrollTop = history.scrollHeight;
  }

  function choiceDialog(title, body) {
    if (!dialog || !dialogContent) return Promise.resolve(null);
    if (dialog.open) dialog.close();
    dialogContent.innerHTML = `<h2 id="dialog-title">${escapeHTML(title)}</h2>${body}`;
    return new Promise((resolve) => {
      pendingChoice = resolve;
      const finish = (value) => {
        if (!pendingChoice) return;
        const done = pendingChoice;
        pendingChoice = null;
        if (dialog.open) dialog.close();
        done(value);
      };
      dialogContent.querySelectorAll("[data-pigeon-choice]").forEach((button) => {
        button.addEventListener("click", () => finish(button.dataset.pigeonChoice), { once: true });
      });
      dialog.addEventListener("cancel", () => finish(null), { once: true });
      dialog.showModal();
    });
  }

  function targetCard(player) {
    const revealed = game?.revealed.find((item) => item.player.id === player.id);
    return revealed ? cardFront(revealed.card) : image(`pigeon ${player.color}.png`);
  }

  async function chooseTarget(choices) {
    if (!choices.length) return null;
    const body = `<p>Choisis un joueur :</p><div class="pigeon-choice-cards">${choices.map((player) => `
      <button class="pigeon-choice-card" type="button" data-pigeon-choice="${escapeHTML(player.id)}">
        <img src="${targetCard(player)}" alt="Carte de ${escapeHTML(player.name)}">
        <strong>${escapeHTML(player.name)}</strong>
      </button>`).join("")}</div>`;
    const id = await choiceDialog("Choisir un joueur", body);
    return choices.find((player) => player.id === id) || null;
  }

  async function chooseHandCard(players) {
    const candidates = players.filter((player) => player.hand.length > 0);
    if (!candidates.length) return null;
    const groups = candidates.map((player) => `
      <section class="pigeon-hand-choice-group">
        <h3>${escapeHTML(player.name)}</h3>
        <div class="pigeon-choice-cards pigeon-hand-choice-cards">${player.hand.map((card) => `
          <button class="pigeon-choice-card" type="button"
            data-pigeon-choice="${escapeHTML(`${player.id}::${card.id}`)}">
            <img src="${cardFront(card)}" alt="${card.kind === "effect" ? `Effet ${card.value}` : `Puissance ${card.value}`}">
            <strong>${card.kind === "effect" ? `Effet ${card.value}` : `Puissance ${card.value}`}</strong>
          </button>`).join("")}</div>
      </section>`).join("");
    const value = await choiceDialog(
      "Choisir une carte à échanger",
      `<p>Choisis parmi les cartes en main des autres joueurs. La carte choisie sera échangée avec sa carte révélée.</p>${groups}`
    );
    if (!value) return null;
    const [playerId, cardId] = value.split("::");
    return { playerId, cardId };
  }

  async function choosePower() {
    const body = `<p>Choisis la Puissance de ta carte :</p><div class="pigeon-power-choices">${Array.from({ length: 10 }, (_, i) =>
      `<button class="pigeon-btn pigeon-btn--secondary" type="button" data-pigeon-choice="${i + 1}">${i + 1}</button>`
    ).join("")}</div>`;
    const selected = await choiceDialog("Choisir une Puissance", body);
    return selected === null ? null : Number(selected);
  }

  async function chooseTwoPlayers(players, actor) {
    const others = players.filter((player) => player.id !== actor.id);
    const second = await chooseTarget(others);
    return second ? [actor, second] : null;
  }

  async function chooseDistribution(revealed) {
    const options = revealed.map((item) => item.player);
    const body = `<p>Pour chaque carte, choisis le joueur qui la recevra.</p>
      <form class="pigeon-distribution-form">
        <div class="pigeon-distribution-cards">${revealed.map((item, index) => `
          <label class="pigeon-distribution-card">
            <img src="${cardFront(item.card)}" alt="Carte de ${escapeHTML(item.player.name)}">
            <span>Attribuer à</span>
            <select data-distribution-index="${index}">
              <option value="">Choisir un joueur…</option>
              ${options.map((player) => `<option value="${escapeHTML(player.id)}" ${player.id === item.player.id ? "selected" : ""}>${escapeHTML(player.name)}</option>`).join("")}
            </select>
          </label>`).join("")}</div>
        <p class="pigeon-distribution-error" aria-live="polite"></p>
        <button class="pigeon-btn pigeon-btn--primary" type="submit">Valider la répartition</button>
      </form>`;
    if (!dialog || !dialogContent) return null;
    if (dialog.open) dialog.close();
    dialogContent.innerHTML = `<h2 id="dialog-title">Répartir les cartes</h2>${body}`;
    return new Promise((resolve) => {
      const form = dialogContent.querySelector("form");
      let submitted = false;
      const selects = Array.from(form.querySelectorAll("select"));
      const updateOptions = (changedSelect) => {
        if (changedSelect?.value) {
          selects.forEach((other) => {
            if (other !== changedSelect && other.value === changedSelect.value) other.value = "";
          });
        }
        const selectedIds = selects.map((select) => select.value).filter(Boolean);
        selects.forEach((select) => {
          Array.from(select.options).forEach((option) => {
            option.disabled = Boolean(option.value && option.value !== select.value && selectedIds.includes(option.value));
          });
        });
      };
      selects.forEach((select) => select.addEventListener("change", () => updateOptions(select)));
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const assigned = new Array(revealed.length);
        selects.forEach((select, cardIndex) => {
          const destinationIndex = options.findIndex((player) => player.id === select.value);
          if (destinationIndex >= 0) assigned[destinationIndex] = revealed[cardIndex].card;
        });
        if (!assigned.every(Boolean)) {
          form.querySelector(".pigeon-distribution-error").textContent = "Attribue une carte à chaque joueur avant de valider.";
          return;
        }
        submitted = true;
        const result = assigned;
        if (dialog.open) dialog.close();
        resolve(result);
      }, { once: true });
      dialog.addEventListener("cancel", () => resolve(null), { once: true });
      dialog.addEventListener("close", () => { if (!submitted) resolve(null); }, { once: true });
      dialog.showModal();
    });
  }

  function reveal() {
    if (!game || !selectedCardId || game.phase !== "playing") return;
    PigeonEngine.revealManche(game, selectedCardId);
    selectedCardId = null;
    renderGame();
  }

  async function confirmReveal() {
    if (!game || game.phase !== "revealed" || resolving) return;
    resolving = true;
    renderGame();
    await PigeonEngine.resolveManche(game, {
      chooseTarget,
      choosePower,
      chooseHandCard,
      chooseTwoPlayers,
      chooseDistribution
    });
    resolving = false;
    selectedCardId = null;
    renderGame();
  }

  document.addEventListener("click", (event) => {
    const gameButton = event.target.closest('[data-game="3"]');

    if (gameButton && !active) {
      event.preventDefault();
      event.stopImmediatePropagation();
      enter();
      return;
    }

    if (!active) return;

    const actionButton = event.target.closest("[data-pigeon]");
    if (!actionButton) return;

    event.preventDefault();

    const action = actionButton.dataset.pigeon;

    if (action === "rules") {
      showRules();
    } else if (action === "tutorial") {
      tutorial = !tutorial;
      renderSetup();
    } else if (action === "bird") {
      selectedBird =
        selectedBird === actionButton.dataset.color
          ? null
          : actionButton.dataset.color;
      renderSetup();
    } else if (action === "start" || action === "again") {
      startGame();
    } else if (action === "home") {
      leave();
    } else if (action === "card") {
      const cardId = actionButton.dataset.id;
      selectedCardId = selectedCardId === cardId ? null : cardId;
      renderGame();
    } else if (action === "reveal") {
      reveal();
    } else if (action === "confirm-reveal") {
      confirmReveal();
    }
  }, true);

  document.addEventListener("change", (event) => {
    if (active && event.target.id === "pigeon-count") {
      playersCount = Number(event.target.value);
      renderSetup();
    }
  });

  document.addEventListener("click", (event) => {
    if (active && event.target.closest("#back-button")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      leave();
    }
  }, true);
})();