(() => {
  "use strict";

  const COLORS = ["vert", "brun", "mauve", "orange", "bleu", "rouge"];

  const MESSAGE_TEXTS = [
    "À la prochaine manche, tu peux avoir 6 cartes Actions en main au lieu de 5.",
    "À la prochaine manche, aucun effet négatif ne peut t’affecter.",
    "À la prochaine manche, tu peux choisir ta carte après avoir vu celles des autres.",
    "À la prochaine manche, ta carte Puissance est doublée.",
    "À la prochaine manche, tu peux échanger ta carte révélée avec celle d’un joueur.",
    "Une fois à la prochaine manche, ignore ta carte et avance comme si tu avais joué la meilleure Puissance des autres joueurs.",
    "À la prochaine manche, commence directement à la Ville 2.",
    "À la prochaine manche, tu peux annuler la Surprise pour toi pendant les deux premières manches.",
    "À la prochaine manche, ta Puissance gagne +2 pendant les deux premières manches.",
    "À la prochaine manche, après révélation, tu peux échanger une Puissance jouée contre une Puissance de ta main.",
    "Bravo ! Tu gagnes 2 Graines en plus.",
    "À la prochaine manche, tu peux voler 1 Graine à un joueur, une seule fois.",
    "Le premier Effet qui te cible à la prochaine manche est ignoré.",
    "Bravo ! Tu gagnes 1 Graine en plus."
  ];

  const SURPRISE_TEXTS = [
    "Toutes les Puissances sont augmentées de 1.",
    "Toutes les Puissances sont diminuées de 1.",
    "À la fin de chaque manche, le ou les joueurs dans la Ville la plus élevée reçoivent 3 Graines.",
    "Pendant tout le tour, les Effets des cartes Actions ne s’appliquent pas.",
    "Toute Puissance 6 jouée est augmentée de 2.",
    "Toute Puissance 8 jouée est diminuée de 2.",
    "Le joueur ayant la plus petite Puissance avance d’une Ville, sauf si un Effet l’en empêche.",
    "À la fin du tour, le ou les joueurs dans la Ville la moins élevée reçoivent 2 Graines.",
    "Au début du tour, chaque joueur donne sa main au joueur à sa gauche.",
    "Si un joueur utilise un Effet qui cible quelqu’un, il perd 1 Graine."
  ];

  const EFFECT_TEXTS = [
    "",
    "Après la révélation, échange ta carte avec celle d’un joueur. La carte reçue s’applique normalement.",
    "Après la révélation, rassemble les cartes révélées puis choisis quel joueur reçoit quelle carte.",
    "En cas d’égalité pour la Puissance la plus élevée, choisis le seul joueur qui avance.",
    "Choisis un joueur qui devait avancer : il n’avance pas et tu peux avancer à sa place.",
    "Choisis deux joueurs, dont toi : ils échangent leurs cartes révélées.",
    "Le ou les joueurs ayant la Puissance la plus élevée n’avancent pas.",
    "Le ou les joueurs ayant la Puissance la plus faible avancent d’une Ville.",
    "Choisis une Puissance de 1 à 10 pour cette carte.",
    "Choisis un joueur : il ne peut pas cibler de joueur cette manche.",
    "Échange une carte de la main d’un joueur avec sa carte révélée.",
    "Chaque joueur donne sa carte révélée au joueur à sa droite.",
    "Choisis deux joueurs, dont toi : ils échangent leurs positions.",
    "Choisis un joueur : il échange sa carte révélée contre la première carte de la pioche Actions.",
    "Choisis un joueur : il recule d’une Ville.",
    "Mélange toutes les mains face cachée, puis redistribue-les équitablement."
  ];

  const shuffle = (items) => {
    const result = items.slice();

    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  };

  function createActionDeck() {
    const deck = [];

    for (let value = 1; value <= 10; value += 1) {
      const count = value <= 2 ? 6 : 7;

      for (let copy = 0; copy < count; copy += 1) {
        deck.push({
          id: `p${value}-${copy}`,
          kind: "power",
          value
        });
      }
    }

    for (let effect = 1; effect <= 15; effect += 1) {
      deck.push({
        id: `e${effect}`,
        kind: "effect",
        value: effect
      });
    }

    return shuffle(deck);
  }

  function createSeedDeck() {
    return shuffle([
      ...Array(17).fill(1),
      ...Array(17).fill(2),
      ...Array(7).fill(3)
    ]);
  }

  function makePlayer(index, isHuman, color) {
    return {
      id: `player-${index}`,
      name: isHuman ? "Vous" : `Joueur ${index + 1}`,
      isHuman,
      color,
      position: 0,
      hand: [],
      seeds: [],
      messages: [],
      flags: {}
    };
  }

  function drawAction(game) {
    if (!game.actionDeck.length && game.actionDiscard.length) {
      game.actionDeck = shuffle(game.actionDiscard);
      game.actionDiscard = [];
    }

    return game.actionDeck.pop() || null;
  }

  function drawSeeds(game, player, numberOfCards) {
    let totalValue = 0;

    for (let i = 0; i < numberOfCards && game.seedDeck.length; i += 1) {
      const seed = game.seedDeck.pop();
      player.seeds.push(seed);
      totalValue += seed;
    }

    return totalValue;
  }

  /* Une Surprise est tirée au début du tour et reste la même pour ses manches. */
  function startManche(game) {
    if (!game.surprise) {
      if (!game.surpriseDeck.length && game.surpriseDiscard.length) {
        game.surpriseDeck = shuffle(game.surpriseDiscard);
        game.surpriseDiscard = [];
      }

      game.surprise = game.surpriseDeck.pop() || null;

      if (game.surprise) {
        game.log.push(
          `Surprise ${game.surprise} du tour ${game.tour} : ${SURPRISE_TEXTS[game.surprise - 1]}`
        );
        applySurpriseAtStart(game);
      }
    }

    game.revealed = [];
    game.phase = "playing";
    game.players.forEach((player) => { player.cannotTarget = false; });
  }

  function applySurpriseAtStart(game) {
    if (game.surprise !== 9) return;

    const hands = game.players.map((player) => player.hand.slice());

    game.players.forEach((player, index) => {
      /* Chaque joueur donne sa main au siège suivant à sa gauche. */
      player.hand = hands[(index - 1 + hands.length) % hands.length];
    });
  }

  function createGame(playerCount, selectedColor) {
    const shuffledColors = shuffle(COLORS);
    const humanColor = selectedColor || shuffledColors[0];
    const otherColors = shuffledColors.filter((color) => color !== humanColor);

    const players = [makePlayer(0, true, humanColor)];

    for (let index = 1; index < playerCount; index += 1) {
      players.push(makePlayer(index, false, otherColors[index - 1]));
    }

    const game = {
      players,
      actionDeck: createActionDeck(),
      actionDiscard: [],
      messageDeck: shuffle(
        Array.from({ length: 14 }, (_, index) => index + 1)
      ),
      surpriseDeck: shuffle(
        Array.from({ length: 10 }, (_, index) => index + 1)
      ),
      surpriseDiscard: [],
      seedDeck: createSeedDeck(),
      revealed: [],
      surprise: null,

      // Ces compteurs sont utilisés par l'affichage existant de pigeon.js.
      manche: 1,
      tour: 1,

      log: [],
      ended: false,
      winnerIds: [],
      phase: "playing"
    };

    for (const player of players) {
      while (player.hand.length < 5) {
        const card = drawAction(game);
        if (!card) break;
        player.hand.push(card);
      }
    }

    startManche(game);
    return game;
  }

  function chooseRobotCard(player) {
    if (!player.hand.length) return null;

    const powers = player.hand.filter((card) => card.kind === "power");
    const effects = player.hand.filter((card) => card.kind === "effect");

    if (effects.length && Math.random() < 0.28) {
      return effects[Math.floor(Math.random() * effects.length)];
    }

    const choices = powers.length ? powers : effects;

    return choices
      .slice()
      .sort((a, b) => b.value - a.value)[0];
  }

  function pickTarget(game, actor, chooseTarget) {
    const choices = game.players.filter((player) => player.id !== actor.id);

    if (!choices.length) return actor;

    if (actor.isHuman && typeof chooseTarget === "function") {
      return chooseTarget(choices) || choices[0];
    }

    return choices[Math.floor(Math.random() * choices.length)];
  }

  function powerValue(card) {
    return card && card.kind === "power" ? card.value : 0;
  }

  function effectivePower(game, item) {
    let value = powerValue(item.card);
    if (!value) return 0;
    if (game.surprise === 1) value += 1;
    if (game.surprise === 2) value -= 1;
    if (game.surprise === 5 && item.card.value === 6) value += 2;
    if (game.surprise === 6 && item.card.value === 8) value -= 2;
    if (item.player.flags.doublePower) value *= 2;
    if (item.player.flags.powerPlus2) value += 2;
    return value;
  }

  async function resolveEffects(game, options = {}) {
    /* La Surprise 4 neutralise les Effets pendant toutes les manches du tour. */
    if (game.surprise === 4) return;

    /* Une seule carte Effet s'applique : celle dont le numéro est le plus élevé. */
    const effects = game.revealed
      .filter((item) => item.card.kind === "effect")
      .sort((a, b) => b.card.value - a.card.value);
    if (!effects.length) return;

    const chosen = effects[0];
    const actor = chosen.player;
    const number = chosen.card.value;
    const others = game.players.filter((player) => player.id !== actor.id);
    const itemFor = (player) => game.revealed.find((item) => item.player.id === player.id);
    const chooseTarget = async (candidates = others) => {
      const choices = candidates.filter((player) => !player.cannotTarget || player.id === actor.id);
      if (!choices.length) return null;
      if (actor.isHuman && typeof options.chooseTarget === "function") {
        return await options.chooseTarget(choices, actor);
      }
      return choices[Math.floor(Math.random() * choices.length)];
    };
    const log = (text) => game.log.push(`Effet ${number} : ${text}`);
    let targeted = false;

    if (number === 1) {
      const target = await chooseTarget();
      const targetItem = target && itemFor(target);
      if (targetItem) {
        [chosen.card, targetItem.card] = [targetItem.card, chosen.card];
        targeted = true;
        log(`${actor.name} échange sa carte révélée avec celle de ${target.name}.`);
      }
    } else if (number === 2) {
      const cards = game.revealed.map((item) => item.card);
      let assignment = null;
      if (actor.isHuman && typeof options.chooseDistribution === "function") {
        assignment = await options.chooseDistribution(game.revealed, actor);
      }
      if (Array.isArray(assignment) && assignment.length === game.revealed.length) {
        game.revealed.forEach((item, index) => { item.card = assignment[index]; });
      } else {
        const shuffled = shuffle(cards);
        game.revealed.forEach((item, index) => { item.card = shuffled[index]; });
      }
      log(`${actor.name} redistribue les cartes révélées.`);
    } else if (number === 3) {
      const powers = game.revealed.filter((item) => powerValue(item.card) > 0);
      if (powers.length) {
        const highest = Math.max(...powers.map((item) => effectivePower(game, item)));
        const tied = powers.filter((item) => effectivePower(game, item) === highest);
        const winner = tied.length > 1 && actor.isHuman && typeof options.chooseTarget === "function"
          ? (await options.chooseTarget(tied.map((item) => item.player), actor)) || tied[0].player
          : (tied.find((item) => item.player.id === actor.id) || tied[0]).player;
        game.revealed.filter((item) => effectivePower(game, item) === highest)
          .forEach((item) => { item.noAdvance = item.player.id !== winner.id; });
        targeted = tied.length > 1;
        log(`${winner.name} est le seul joueur autorisé à avancer en cas d’égalité.`);
      }
    } else if (number === 4) {
      const candidatesWithPower = game.revealed.filter((item) => effectivePower(game, item) > 0);
      const highestPower = candidatesWithPower.length
        ? Math.max(...candidatesWithPower.map((item) => effectivePower(game, item)))
        : 0;
      const candidates = candidatesWithPower
        .filter((item) => item.player.id !== actor.id && effectivePower(game, item) === highestPower && !item.blocked && !item.noAdvance)
        .map((item) => item.player);
      const target = candidates.length ? await chooseTarget(candidates) : null;
      if (target) {
        const targetItem = itemFor(target);
        targetItem.blocked = true;
        actor.position = Math.min(5, actor.position + 1);
        targeted = true;
        log(`${target.name} est bloqué; ${actor.name} avance à sa place.`);
      }
    } else if (number === 5) {
      let pair = null;
      if (actor.isHuman && typeof options.chooseTwoPlayers === "function") {
        pair = await options.chooseTwoPlayers(game.players, actor);
      }
      if (!Array.isArray(pair) || pair.length !== 2) {
        const target = await chooseTarget();
        pair = target ? [actor, target] : null;
      }
      if (pair) {
        const first = itemFor(pair[0]);
        const second = itemFor(pair[1]);
        if (first && second) {
          [first.card, second.card] = [second.card, first.card];
          targeted = true;
          log(`${pair[0].name} et ${pair[1].name} échangent leurs cartes révélées.`);
        }
      }
    } else if (number === 6) {
      const powers = game.revealed.filter((item) => effectivePower(game, item) > 0);
      if (powers.length) {
        const highest = Math.max(...powers.map((item) => effectivePower(game, item)));
        powers.filter((item) => effectivePower(game, item) === highest)
          .forEach((item) => { item.noAdvance = true; });
        log(`Les Puissances les plus élevées n’avancent pas.`);
      }
    } else if (number === 7) {
      const powers = game.revealed.filter((item) => effectivePower(game, item) > 0);
      if (powers.length) {
        const lowest = Math.min(...powers.map((item) => effectivePower(game, item)));
        powers.filter((item) => effectivePower(game, item) === lowest)
          .forEach((item) => { item.forceAdvance = true; });
        log(`Les joueurs ayant la Puissance la plus faible avancent.`);
      }
    } else if (number === 8) {
      const selectedValue = actor.isHuman && typeof options.choosePower === "function"
        ? await options.choosePower()
        : null;
      const value = Number(selectedValue) || 1 + Math.floor(Math.random() * 10);
      chosen.card = { id: `chosen-${Date.now()}`, kind: "power", value };
      log(`${actor.name} transforme son Effet en Puissance ${value}.`);
    } else if (number === 9) {
      const target = await chooseTarget();
      if (target) {
        target.cannotTarget = true;
        targeted = true;
        log(`${target.name} ne peut pas être ciblé cette manche.`);
      }
    } else if (number === 10) {
      let target = null;
      let cardId = null;
      const candidates = game.players.filter((player) =>
        player.id !== actor.id && player.hand.length > 0
      );
      if (actor.isHuman && typeof options.chooseHandCard === "function") {
        const choice = await options.chooseHandCard(candidates);
        if (choice) {
          target = candidates.find((player) => player.id === choice.playerId) || null;
          cardId = choice.cardId;
        }
      } else {
        target = candidates[Math.floor(Math.random() * candidates.length)] || null;
        if (target) cardId = target.hand[Math.floor(Math.random() * target.hand.length)].id;
      }
      const targetItem = target && itemFor(target);
      if (target && targetItem) {
        const handIndex = target.hand.findIndex((card) => card.id === cardId);
        if (handIndex >= 0) {
          const oldRevealed = targetItem.card;
          targetItem.card = target.hand[handIndex];
          target.hand[handIndex] = oldRevealed;
          targeted = true;
          log(`${actor.name} échange une carte de la main de ${target.name} avec sa carte révélée.`);
        }
      } else {
        log("Aucune carte en main disponible à échanger.");
      }
    } else if (number === 11) {
      const cards = game.revealed.map((item) => item.card);
      game.revealed.forEach((item, index) => {
        item.card = cards[(index + cards.length - 1) % cards.length];
      });
      log("Toutes les cartes révélées passent au joueur suivant.");
    } else if (number === 12) {
      let pair = null;
      if (actor.isHuman && typeof options.chooseTwoPlayers === "function") {
        pair = await options.chooseTwoPlayers(game.players, actor);
      }
      if (!Array.isArray(pair) || pair.length !== 2) {
        const target = await chooseTarget();
        pair = target ? [actor, target] : null;
      }
      if (pair) {
        [pair[0].position, pair[1].position] = [pair[1].position, pair[0].position];
        targeted = true;
        log(`${pair[0].name} et ${pair[1].name} échangent leurs positions.`);
      }
    } else if (number === 13) {
      const target = await chooseTarget();
      const targetItem = target && itemFor(target);
      const draw = drawAction(game);
      if (targetItem && draw) {
        game.actionDiscard.push(targetItem.card);
        targetItem.card = draw;
        targeted = true;
        log(`${target.name} reçoit la première carte de la pioche Actions.`);
      }
    } else if (number === 14) {
      const target = await chooseTarget();
      if (target) {
        target.position = Math.max(0, target.position - 1);
        targeted = true;
        log(`${target.name} recule d’une Ville.`);
      }
    } else if (number === 15) {
      const allCards = shuffle(game.players.flatMap((player) => player.hand));
      let index = 0;
      game.players.forEach((player) => {
        const size = Math.floor(allCards.length / game.players.length) +
          (index < allCards.length % game.players.length ? 1 : 0);
        player.hand = allCards.slice(index, index + size);
        index += size;
      });
      log("Toutes les mains sont mélangées puis redistribuées.");
    }

    /* Surprise 10 : un Effet qui cible quelqu’un coûte une Graine à son auteur. */
    if (targeted && game.surprise === 10 && actor.seeds.length) {
      actor.seeds.pop();
      log(`${actor.name} perd 1 Graine à cause de la Surprise 10.`);
    }
  }

  function resolvePowers(game) {
    const powers = game.revealed.map((item) => ({
      ...item,
      power: effectivePower(game, item)
    }));
    const played = powers.filter((item) => item.power > 0);

    /* La Puissance maximale est déterminée avant d'appliquer les annulations. */
    if (played.length) {
      const highest = Math.max(...played.map((item) => item.power));
      played.filter((item) => item.power === highest && !item.blocked && !item.noAdvance)
        .forEach((item) => {
          item.player.position = Math.min(5, item.player.position + 1);
          game.log.push(`${item.player.name} avance grâce à la Puissance ${item.card.value}.`);
        });
    }

    /* Surprise 7 : la plus faible Puissance avance aussi, sauf si un Effet la bloque. */
    if (game.surprise === 7 && played.length) {
      const lowest = Math.min(...played.map((item) => item.power));
      played.filter((item) => item.power === lowest && !item.blocked && !item.noAdvance)
        .forEach((item) => {
          item.player.position = Math.min(5, item.player.position + 1);
          game.log.push(`${item.player.name} avance aussi grâce à la Surprise 7.`);
        });
    }

    played.filter((item) => item.forceAdvance && !item.blocked && !item.noAdvance)
      .forEach((item) => {
        item.player.position = Math.min(5, item.player.position + 1);
        game.log.push(`${item.player.name} avance grâce à l’Effet 7.`);
      });
  }

  function awardEndOfMancheSurprise(game) {
    if (game.surprise === 3) {
      const highestPosition = Math.max(
        ...game.players.map((player) => player.position)
      );

      game.players
        .filter((player) => player.position === highestPosition)
        .forEach((player) => {
          drawSeeds(game, player, 3);
          game.log.push(`${player.name} reçoit 3 Graines grâce à la Surprise 3.`);
        });
    }
  }

  function awardEndOfTourSurprise(game) {
    if (game.surprise !== 8) return;

    const lowestPosition = Math.min(
      ...game.players.map((player) => player.position)
    );

    game.players
      .filter((player) => player.position === lowestPosition)
      .forEach((player) => {
        drawSeeds(game, player, 2);
        game.log.push(`${player.name} reçoit 2 Graines grâce à la Surprise 8.`);
      });
  }

  function endManche(game) {
    const finishers = game.players.filter(
      (player) => player.position >= 5
    );

    for (const player of finishers) {
      if (game.messageDeck.length) {
        const messageNumber = game.messageDeck.pop();
        player.messages.push(messageNumber);
        player.flags.messageNo = messageNumber;
        drawSeeds(game, player, Math.ceil(messageNumber / 5));
        game.log.push(`${player.name} atteint les Messages et en reçoit un.`);
      }
    }

    const playersRequestingCitySeeds = game.players.reduce(
      (sum, player) =>
        sum + (player.position > 0 && player.position < 5 ? 1 : 0),
      0
    );

    if (game.seedDeck.length < playersRequestingCitySeeds) {
      game.ended = true;
    }

    if (!game.ended) {
      for (const player of game.players) {
        if (player.position > 0 && player.position < 5) {
          const matchingSeedIndex = game.seedDeck.findIndex(
            (seed) => seed === player.position
          );

          if (matchingSeedIndex >= 0) {
            player.seeds.push(game.seedDeck.splice(matchingSeedIndex, 1)[0]);
            game.log.push(`${player.name} reçoit 1 Graine correspondant à la Ville ${player.position}.`);
          }
        }

        player.position = player.flags.startCity2 ? 2 : 0;
        player.flags.startCity2 = false;
        player.flags.doublePower = false;
        player.flags.powerPlus2 = false;

        while (player.hand.length < 5) {
          const card = drawAction(game);
          if (!card) break;
          player.hand.push(card);
        }
      }
    }

    if (!game.messageDeck.length || !game.seedDeck.length) {
      game.ended = true;
    }

    if (!game.ended) {
      if (game.surprise) game.surpriseDiscard.push(game.surprise);
      game.surprise = null;
      game.tour += 1;
      game.manche = 1;
      startManche(game);
    }
  }

  function finishGameIfNeeded(game) {
    if (!game.ended) return;

    const scores = game.players.map(
      (player) =>
        player.seeds.reduce((sum, seed) => sum + seed, 0) +
        player.messages.length * 2
    );

    const highestScore = Math.max(...scores);

    game.winnerIds = game.players
      .filter((player, index) => scores[index] === highestScore)
      .map((player) => player.id);
  }

  function revealManche(game, humanCardId) {
    if (game.ended || game.phase === "revealed") return game;
    game.revealed = game.players.map((player) => {
      const card = player.isHuman
        ? player.hand.find((item) => item.id === humanCardId)
        : chooseRobotCard(player);
      if (!card) return { player, card: { id: "pass", kind: "power", value: 0 } };
      player.hand = player.hand.filter((item) => item.id !== card.id);
      return { player, card };
    });
    game.phase = "revealed";
    return game;
  }

  async function resolveManche(game, options = {}) {
    if (game.ended || game.phase !== "revealed") return game;

    const revealedSummary = game.revealed.map((item) =>
      `${item.player.name} : ${item.card.kind === "effect" ? `Effet ${item.card.value}` : `Puissance ${item.card.value}`}`
    ).join(" · ");
    game.log.push(revealedSummary);
    await resolveEffects(game, options);
    resolvePowers(game);
    awardEndOfMancheSurprise(game);

    game.revealed.forEach((item) => {
      if (item.card && item.card.id !== "pass") game.actionDiscard.push(item.card);
    });

    const mancheOver = game.players.some(
      (player) => player.position >= 5 || player.hand.length === 0
    );
    if (mancheOver) {
      awardEndOfTourSurprise(game);
      endManche(game);
    } else {
      game.manche += 1;
      startManche(game);
    }
    game.revealed = [];
    game.phase = "playing";
    finishGameIfNeeded(game);
    return game;
  }

  async function playManche(game, humanCardId, options = {}) {
    revealManche(game, humanCardId);
    return resolveManche(game, options);
  }

  function cardImage(card) {
    if (card.kind === "effect") {
      return `pigeon actions ${card.value}.png`;
    }

    return `pigeon actions chiffre ${card.value}.png`;
  }

  window.PigeonEngine = {
    COLORS,
    MESSAGE_TEXTS,
    SURPRISE_TEXTS,
    EFFECT_TEXTS,
    shuffle,
    createGame,
    playManche,
    revealManche,
    resolveManche,
    cardImage,
    chooseRobotCard
  };
})();