(function attachForestEngine(root) {
  "use strict";

  const CARD_COUNTS = Object.freeze({
    fire: 13,
    water: 12,
    earth: 14,
    air: 15,
    ether: 4,
    eagle: 4,
    bridge: 8,
    snake: 5
  });
  const ELEMENTS = new Set(["fire", "water", "earth", "air"]);
  const SPECIALS = new Set(["ether", "eagle", "bridge", "snake"]);
  const CALMS = Object.freeze({ fire: "water", water: "earth", earth: null, air: "earth" });
  const INTENSIFIES = Object.freeze({ fire: "air", water: null, earth: "fire", air: null });

  function shuffle(cards, random = Math.random) {
    const result = cards.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function createDeck() {
    let nextId = 1;
    const cards = [];
    Object.entries(CARD_COUNTS).forEach(([type, count]) => {
      for (let copy = 0; copy < count; copy += 1) {
        cards.push({ id: `forest-${nextId++}`, type });
      }
    });
    return cards;
  }

  function createGame(playerCount = 2, random = Math.random) {
    if (!Number.isInteger(playerCount) || playerCount < 2 || playerCount > 6) {
      throw new RangeError("La Petite Forêt se joue de 2 à 6 joueurs au total.");
    }

    const players = [{ id: "human", human: true, hand: [], penalty: [] }];
    for (let i = 1; i < playerCount; i += 1) {
      players.push({ id: `robot-${i}`, human: false, robotNumber: i, hand: [], penalty: [] });
    }

    const drawPile = shuffle(createDeck(), random);
    for (let round = 0; round < 3; round += 1) {
      players.forEach((player) => player.hand.push(drawPile.pop()));
    }

    return {
      players,
      drawPile,
      centerPile: [],
      discardedCenter: [],
      currentIndex: 0,
      previousElement: null,
      specialStreak: 0,
      openingTurn: true,
      freePlay: false,
      finished: false,
      result: null,
      random
    };
  }

  function getLegalCards(state, playerIndex = state.currentIndex) {
    if (!state || state.finished || !state.players[playerIndex]) return [];
    const player = state.players[playerIndex];
    const topCard = state.centerPile[state.centerPile.length - 1] || null;
    const handHasElement = player.hand.some((card) => ELEMENTS.has(card.type));

    return player.hand.filter((card) => {
      if (state.openingTurn) {
        return handHasElement ? ELEMENTS.has(card.type) : SPECIALS.has(card.type);
      }
      if (!topCard || state.freePlay) return true;
      if (card.type === topCard.type) return false;
      if (SPECIALS.has(card.type)) return true;
      if (state.specialStreak >= 2) return true;
      if (state.centerPile.length === 1 && SPECIALS.has(topCard.type)) return true;

      const elementToAnswer = state.previousElement;
      if (!elementToAnswer) return true;
      return CALMS[elementToAnswer] === card.type || INTENSIFIES[elementToAnswer] === card.type;
    });
  }

  function isLegalCard(state, cardId, playerIndex = state.currentIndex) {
    return getLegalCards(state, playerIndex).some((card) => card.id === cardId);
  }

  function nextPlayer(state) {
    state.currentIndex = (state.currentIndex + 1) % state.players.length;
  }

  function chooseTarget(state, targetId, excludedId = null) {
    const target = state.players.find((player) => player.id === targetId && player.id !== excludedId);
    if (target) return target;
    return state.players.find((player) => player.id !== excludedId) || state.players[0];
  }

  function finishGame(state) {
    if (state.finished) return state.result;

    state.players.forEach((player) => {
      player.penalty.push(...player.hand);
      player.hand = [];
    });
    state.discardedCenter = state.centerPile.slice();
    state.centerPile = [];
    state.finished = true;

    const standings = state.players.map((player) => ({
      playerId: player.id,
      penaltyCount: player.penalty.length,
      specialCount: player.penalty.filter((card) => SPECIALS.has(card.type)).length
    }));
    const lowestPenalty = Math.min(...standings.map((entry) => entry.penaltyCount));
    const fewest = standings.filter((entry) => entry.penaltyCount === lowestPenalty);
    const highestSpecial = Math.max(...fewest.map((entry) => entry.specialCount));
    const winners = fewest
      .filter((entry) => entry.specialCount === highestSpecial)
      .map((entry) => entry.playerId);

    state.result = { standings, winners };
    return state.result;
  }

  function playCard(state, cardId, options = {}) {
    if (!state || state.finished) return { ok: false, reason: "finished", events: [] };
    const player = state.players[state.currentIndex];
    const cardIndex = player.hand.findIndex((card) => card.id === cardId);
    if (cardIndex < 0 || !isLegalCard(state, cardId)) {
      return { ok: false, reason: "not-playable", events: [] };
    }

    const [card] = player.hand.splice(cardIndex, 1);
    state.centerPile.push(card);
    state.openingTurn = false;
    state.freePlay = false;
    const events = [{ type: "played", playerId: player.id, cardType: card.type }];

    if (ELEMENTS.has(card.type)) {
      state.previousElement = card.type;
      state.specialStreak = 0;
    } else {
      state.specialStreak += 1;

      if (card.type === "ether") {
        const target = chooseTarget(state, options.targetId);
        target.penalty.push(...state.centerPile);
        const transferred = state.centerPile.length;
        state.centerPile = [];
        state.previousElement = null;
        state.specialStreak = 0;
        state.freePlay = true;
        events.push({ type: "ether-transfer", targetId: target.id, count: transferred });
      }

      if (card.type === "eagle" && player.penalty.length > 0 && options.swapHandId) {
        const outgoingIndex = player.hand.findIndex((entry) => entry.id === options.swapHandId);
        if (outgoingIndex >= 0) {
          const penaltyIndex = Number.isInteger(options.penaltyIndex)
            ? Math.max(0, Math.min(options.penaltyIndex, player.penalty.length - 1))
            : Math.floor(state.random() * player.penalty.length);
          const [incoming] = player.penalty.splice(penaltyIndex, 1);
          const [outgoing] = player.hand.splice(outgoingIndex, 1);
          player.penalty.push(outgoing);
          player.hand.push(incoming);
          events.push({ type: "eagle-swap", playerId: player.id });
        }
      }

      if (card.type === "bridge") {
        events.push({
          type: "bridge-no-skip",
          nextPlayerId: state.players[(state.currentIndex + 1) % state.players.length].id
        });
      }

      if (card.type === "snake" && player.penalty.length > 0) {
        const target = chooseTarget(state, options.targetId, player.id);
        const shuffledPenalty = shuffle(player.penalty, state.random);
        const amount = Math.ceil(shuffledPenalty.length / 2);
        const transferred = shuffledPenalty.splice(0, amount);
        player.penalty = shuffledPenalty;
        target.penalty.push(...transferred);
        events.push({ type: "snake-share", targetId: target.id, count: transferred.length });
      }
    }

    if (state.drawPile.length > 0) {
      player.hand.push(state.drawPile.pop());
      events.push({ type: "automatic-draw", playerId: player.id });
    }

    if (state.drawPile.length === 0) {
      finishGame(state);
      events.push({ type: "game-ended", result: state.result });
    } else {
      nextPlayer(state);
    }

    return { ok: true, card, playerId: player.id, events, finished: state.finished };
  }

  function collectCentralPile(state) {
    if (!state || state.finished) return { ok: false, reason: "finished" };
    const player = state.players[state.currentIndex];
    if (getLegalCards(state).length > 0) return { ok: false, reason: "has-play" };

    const count = state.centerPile.length;
    player.penalty.push(...state.centerPile);
    state.centerPile = [];
    state.previousElement = null;
    state.specialStreak = 0;
    state.openingTurn = false;
    state.freePlay = true;
    nextPlayer(state);
    return { ok: true, playerId: player.id, count };
  }

  const api = Object.freeze({
    CARD_COUNTS,
    ELEMENTS,
    SPECIALS,
    CALMS,
    INTENSIFIES,
    createDeck,
    shuffle,
    createGame,
    getLegalCards,
    isLegalCard,
    playCard,
    collectCentralPile,
    finishGame
  });

  root.ChemchemForest = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);