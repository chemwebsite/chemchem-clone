(function attachFightEngine(root) {
  "use strict";

  const CARD_COUNTS = Object.freeze({
    "1": 11, "2": 12, "3": 12, "4": 12, "5": 12, "6": 12,
    "7": 5, "8": 5, "9": 5, "10": 5, "11": 4,
    boom: 3, chaos: 1
  });
  const SPECIALS = new Set(["boom", "chaos"]);
  const HAND_SIZE = 8;
  const MIN_PLAYERS = 2;
  const MAX_PLAYERS = 5;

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
        cards.push({ id: `fight-${nextId++}`, type });
      }
    });
    return cards;
  }

  function cardValue(card) {
    if (!card || SPECIALS.has(card.type)) return null;
    const value = Number(card.type);
    return Number.isInteger(value) && value >= 1 && value <= 11 ? value : null;
  }

  function getCentralValue(game) {
    for (let index = game.centerPile.length - 1; index >= 0; index -= 1) {
      const value = cardValue(game.centerPile[index]);
      if (value !== null) return value;
    }
    return null;
  }

  function insertAtRandom(cards, card, random) {
    const index = Math.floor(random() * (cards.length + 1));
    cards.splice(index, 0, card);
  }

  function revealCentral(game) {
    const events = [];
    const maxAttempts = game.drawPile.length * 3 + 4;
    let attempts = 0;

    while (game.drawPile.length && attempts < maxAttempts) {
      attempts += 1;
      const card = game.drawPile.pop();
      if (card.type === "boom") {
        insertAtRandom(game.drawPile, card, game.random);
        events.push({ type: "central-boom-returned" });
        continue;
      }

      game.centerPile.push(card);
      if (card.type === "chaos") {
        events.push({ type: "central-chaos-lost" });
        continue;
      }

      events.push({ type: "central-revealed", cardType: card.type });
      return { card, events };
    }

    return { card: null, events };
  }

  function makePlayers(playerCount) {
    const players = [{ id: "human", human: true, hand: [], pointPile: [], eliminated: false }];
    for (let index = 1; index < playerCount; index += 1) {
      players.push({ id: `player-${index}`, human: false, robotNumber: index, hand: [], pointPile: [], eliminated: false });
    }
    return players;
  }

  function createGame(playerCount = 2, random = Math.random) {
    if (!Number.isInteger(playerCount) || playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
      throw new RangeError("Le Petit Fight se joue de 2 à 5 joueurs au total.");
    }

    const players = makePlayers(playerCount);
    const drawPile = shuffle(createDeck(), random);
    for (let round = 0; round < HAND_SIZE; round += 1) {
      players.forEach((player) => player.hand.push(drawPile.pop()));
    }

    const game = {
      players,
      drawPile,
      centerPile: [],
      currentIndex: 0,
      finished: false,
      result: null,
      finalTurnPlayerId: null,
      random
    };
    const opening = revealCentral(game);
    game.openingEvents = opening.events;
    if (getCentralValue(game) === null) finishGame(game);
    return game;
  }

  function assessPlay(cards, centralValue) {
    if (!Array.isArray(cards) || !cards.length || centralValue === null || centralValue === undefined) {
      return { valid: false, reason: "no-central-number" };
    }
    const values = cards.map(cardValue);
    if (values.some((value) => value === null)) return { valid: false, reason: "special-not-number" };

    if (cards.length === 1 && values[0] >= centralValue) {
      return { valid: true, kind: "single", total: values[0], centralValue };
    }
    if (cards.length > 1) {
      const sum = values.reduce((total, value) => total + value, 0);
      if (sum >= centralValue) return { valid: true, kind: "addition", total: sum, centralValue };
    }
    if (cards.length === 2 && values[0] * values[1] === centralValue) {
      return { valid: true, kind: "multiplication", total: values[0] * values[1], centralValue };
    }
    return { valid: false, reason: "does-not-beat", centralValue, values };
  }

  function findWinningPlay(hand, centralValue) {
    if (!Array.isArray(hand) || centralValue === null || centralValue === undefined) return null;
    const numeric = hand
      .filter((card) => cardValue(card) !== null)
      .slice()
      .sort((a, b) => cardValue(a) - cardValue(b));

    const single = numeric.find((card) => cardValue(card) >= centralValue);
    if (single) return { cards: [single], kind: "single" };

    let bestPair = null;
    for (let left = 0; left < numeric.length; left += 1) {
      for (let right = left + 1; right < numeric.length; right += 1) {
        const sum = cardValue(numeric[left]) + cardValue(numeric[right]);
        if (sum >= centralValue && (!bestPair || sum < bestPair.total)) {
          bestPair = { cards: [numeric[left], numeric[right]], kind: "addition", total: sum };
        }
      }
    }
    if (bestPair) return bestPair;

    const byValueDescending = numeric.slice().sort((a, b) => cardValue(b) - cardValue(a));
    const addition = [];
    let total = 0;
    for (const card of byValueDescending) {
      addition.push(card);
      total += cardValue(card);
      if (addition.length > 1 && total >= centralValue) {
        return { cards: addition, kind: "addition", total };
      }
    }

    for (let left = 0; left < numeric.length; left += 1) {
      for (let right = left + 1; right < numeric.length; right += 1) {
        if (cardValue(numeric[left]) * cardValue(numeric[right]) === centralValue) {
          return { cards: [numeric[left], numeric[right]], kind: "multiplication" };
        }
      }
    }
    return null;
  }

  function activePlayers(game) {
    return game.players.filter((player) => !player.eliminated && player.hand.length > 0);
  }

  function finishGame(game) {
    if (!game || game.finished) return game?.result || null;
    const standings = game.players.map((player) => {
      const chaosBonus = player.pointPile.filter((card) => card.type === "chaos").length * 5;
      return {
        playerId: player.id,
        cardCount: player.pointPile.length,
        chaosBonus,
        score: player.pointPile.length + chaosBonus
      };
    });
    const highest = Math.max(0, ...standings.map((standing) => standing.score));
    const winners = standings.filter((standing) => standing.score === highest).map((standing) => standing.playerId);
    game.discardedCenter = game.centerPile.slice();
    game.centerPile = [];
    game.finished = true;
    game.finalTurnPlayerId = null;
    game.result = { standings, winners };
    return game.result;
  }

  function chooseNextIndex(game, fromIndex) {
    for (let step = 1; step <= game.players.length; step += 1) {
      const index = (fromIndex + step) % game.players.length;
      const player = game.players[index];
      if (!player.eliminated && player.hand.length > 0) return index;
    }
    return -1;
  }

  function resolveTarget(game, targetId) {
    return game.players.find((player) => player.id === targetId && !player.eliminated && player.hand.length > 0) || null;
  }

  function playTurn(game, selectedIds, options = {}) {
    if (!game || game.finished) return { ok: false, reason: "finished", events: [] };
    const player = game.players[game.currentIndex];
    if (!player || player.eliminated || !player.hand.length) return { ok: false, reason: "player-eliminated", events: [] };

    const ids = Array.isArray(selectedIds) ? selectedIds : [];
    if (new Set(ids).size !== ids.length) return { ok: false, reason: "duplicate-card", events: [] };
    const cards = ids.map((id) => player.hand.find((card) => card.id === id));
    if (!cards.length || cards.some((card) => !card)) return { ok: false, reason: "card-not-in-hand", events: [] };

    const centralValue = getCentralValue(game);
    const move = assessPlay(cards, centralValue);
    const availableWinningPlay = findWinningPlay(player.hand, centralValue);
    const isWinningPlay = move.valid;
    const playedCard = cards.length === 1 ? cards[0] : null;
    const wasFinalTurn = game.finalTurnPlayerId === player.id;
    let target = null;

    if (!isWinningPlay && availableWinningPlay) {
      return { ok: false, reason: "winning-play-required", events: [], suggested: availableWinningPlay };
    }
    if (!isWinningPlay && cards.length !== 1) {
      return { ok: false, reason: "one-card-required", events: [] };
    }
    if (!isWinningPlay && playedCard && SPECIALS.has(playedCard.type)) {
      target = resolveTarget(game, options.targetId);
      if (!target) return { ok: false, reason: "choose-target", cardType: playedCard.type, events: [] };
    }
    if (cards.length > 1 && cards.length === player.hand.length && !wasFinalTurn) {
      return { ok: false, reason: "all-cards-final-turn", events: [] };
    }

    const selected = new Set(ids);
    player.hand = player.hand.filter((card) => !selected.has(card.id));
    const events = [{ type: "played", playerId: player.id, cardTypes: cards.map((card) => card.type) }];

    if (isWinningPlay) {
      const collected = game.centerPile.splice(0);
      const scoredCards = [...collected, ...cards];
      player.pointPile.push(...scoredCards);
      events.push({ type: "collected", playerId: player.id, count: scoredCards.length, cards: scoredCards });
      if (game.drawPile.length > 0) {
        const drawn = game.drawPile.pop();
        player.hand.push(drawn);
        events.push({ type: "drawn", playerId: player.id, cardType: drawn.type });
      }
      const revealed = revealCentral(game);
      events.push(...revealed.events);
    } else {
      game.centerPile.push(playedCard);
      if (playedCard.type === "boom") {
        const taken = [];
        for (let index = 0; index < 2 && target.hand.length; index += 1) {
          const randomIndex = Math.floor(game.random() * target.hand.length);
          taken.push(target.hand.splice(randomIndex, 1)[0]);
        }
        player.hand.push(...taken);
        events.push({ type: "boom-stolen", playerId: player.id, targetId: target.id, count: taken.length });
        if (!target.hand.length) {
          target.eliminated = true;
          events.push({ type: "eliminated", playerId: target.id, cause: "boom" });
        }
      } else if (playedCard.type === "chaos") {
        const returned = target.hand.splice(0);
        game.drawPile = shuffle([...game.drawPile, ...returned], game.random);
        target.eliminated = true;
        events.push({ type: "eliminated", playerId: player.id, targetId: target.id, cause: "chaos", returned: returned.length });
      }
    }

    if (!player.hand.length) {
      player.eliminated = true;
      events.push({ type: "eliminated", playerId: player.id, cause: "empty-hand" });
    }

    const remaining = activePlayers(game);
    if (remaining.length === 0) {
      finishGame(game);
      events.push({ type: "game-ended", result: game.result });
      return { ok: true, playerId: player.id, cards, move, events, finished: true };
    }
    if (remaining.length === 1) {
      const lastPlayer = remaining[0];
      if (!wasFinalTurn && getCentralValue(game) !== null) {
        game.currentIndex = game.players.indexOf(lastPlayer);
        game.finalTurnPlayerId = lastPlayer.id;
        events.push({ type: "final-turn", playerId: lastPlayer.id });
        return { ok: true, playerId: player.id, cards, move, events, finished: false };
      }
      finishGame(game);
      events.push({ type: "game-ended", result: game.result });
      return { ok: true, playerId: player.id, cards, move, events, finished: true };
    }

    const nextIndex = chooseNextIndex(game, game.currentIndex);
    if (nextIndex < 0) {
      finishGame(game);
      events.push({ type: "game-ended", result: game.result });
      return { ok: true, playerId: player.id, cards, move, events, finished: true };
    }

    game.currentIndex = nextIndex;
    if (wasFinalTurn || (game.drawPile.length === 0 && game.centerPile.length === 0)) {
      finishGame(game);
      events.push({ type: "game-ended", result: game.result });
    } else if (game.drawPile.length <= 1 && getCentralValue(game) !== null) {
      game.finalTurnPlayerId = game.players[nextIndex].id;
      events.push({ type: "final-turn", playerId: game.finalTurnPlayerId });
    } else {
      game.finalTurnPlayerId = null;
    }

    return { ok: true, playerId: player.id, cards, move, events, finished: game.finished };
  }

  const api = Object.freeze({
    CARD_COUNTS,
    SPECIALS,
    HAND_SIZE,
    MIN_PLAYERS,
    MAX_PLAYERS,
    shuffle,
    createDeck,
    cardValue,
    getCentralValue,
    assessPlay,
    findWinningPlay,
    activePlayers,
    createGame,
    playTurn,
    finishGame,
    revealCentral
  });

  root.ChemchemFight = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
