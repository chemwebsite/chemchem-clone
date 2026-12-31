(() => {
  "use strict";

  const WORDS = [
    ["boule de bowling", "bowling ball"], ["bulletin", "newsletter"],
    ["billet", "ticket"], ["pince", "clip"], ["sabot", "clog"],
    ["souris", "mouse"], ["mèche", "wick"], ["étui", "case"],
    ["tamis", "sieve"], ["mine", "pencil lead"],
    ["pince à linge", "clothespin"], ["sifflet", "whistle"],
    ["clé", "key"], ["feuille", "leaf"], ["cagoule", "balaclava"],
    ["chaussette", "sock"], ["pelle", "shovel"], ["trombone", "paper clip"],
    ["trompette", "trumpet"], ["graine de café", "coffee bean"],
    ["coupe-ongles", "nail clippers"], ["biberon", "baby bottle"],
    ["télécommande", "remote control"], ["vitre", "windowpane"],
    ["télévision", "television"], ["stylo", "pen"], ["ballon", "ball"],
    ["brosse à dents", "toothbrush"], ["marteau", "hammer"],
    ["loupe", "magnifying glass"], ["échelle", "ladder"], ["coussin", "cushion"],
    ["tabouret", "stool"], ["caddie", "shopping cart"], ["plante", "plant"],
    ["peluche", "stuffed animal"], ["toupie", "spinning top"], ["encre", "ink"],
    ["basilic", "basil"], ["basilique", "basilica"], ["dé", "die"],
    ["radiateur", "radiator"], ["élastique", "rubber band"], ["miroir", "mirror"],
    ["boussole", "compass"], ["épices poulet", "chicken seasoning"],
    ["croquettes de chat", "cat kibble"], ["médicament", "medicine"],
    ["tuyau", "hose"], ["casserole", "saucepan"], ["cravate", "tie"],
    ["lentille", "contact lens"], ["pièce", "coin"], ["tableau", "painting"],
    ["paille", "straw"], ["couverture", "blanket"], ["coffre", "trunk"],
    ["bijou", "jewel"], ["bouton", "button"], ["ampoule", "light bulb"]
  ].map(([fr, en], index) => ({ id: `word-${index + 1}`, fr, en }));

  const PHASES = [
    ["philosophie", "philosophy"], ["philosophie", "philosophy"],
    ["philosophie", "philosophy"], ["philosophie", "philosophy"],
    ["nettoyer les vitres d’un immeuble", "clean the windows of an office building"],
    ["tricoter un pull dans le bus", "knit a sweater on the bus"],
    ["un fait scientifiquement prouvé", "a scientifically proven fact"],
    ["ne pas faire de bruit à minuit", "make no noise at midnight"],
    ["choisir une place dans le train", "choose a seat on the train"],
    ["remercier le public", "thank the audience"],
    ["cuisiner un repas de Noël", "cook Christmas dinner"],
    ["passer son permis de conduire", "take your driving test"],
    ["lire un livre de bricolage", "read a DIY book"],
    ["organiser une fête dans une ferme", "organize a party on a farm"],
    ["assister à une manifestation", "attend a demonstration"],
    ["pêcher un poisson dans une baignoire", "catch a fish in a bathtub"],
    ["préparer un repas gastronomique dans une tente de camping", "prepare a gourmet meal in a camping tent"],
    ["imaginer une histoire", "make up a story"],
    ["se blesser avec un économe", "get hurt with a vegetable peeler"],
    ["être bloqué dans un ascenseur", "get stuck in an elevator"],
    ["appeler son patron pour un retard", "call your boss to say you’ll be late"],
    ["réconcilier deux personnes", "reconcile two people"],
    ["écrire un poème avec des rimes", "write a rhyming poem"],
    ["annuler un rendez-vous chez le vétérinaire", "cancel a vet appointment"],
    ["appeler la police à cause d’un corbeau", "call the police because of a crow"],
    ["demander un service à un(e) ami(e)", "ask a friend for a favor"],
    ["(parlez en anglais) chercher son chat perdu", "(speak English) look for your lost cat"],
    ["envoyer un message vocal à un(e) collègue", "send a voice message to a colleague"],
    ["écrire une carte postale depuis la Moldavie", "write a postcard from Moldova"],
    ["(rajoutez le mot bonbon) repasser un vêtement", "(include the word ‘candy’) iron a piece of clothing"]
  ].map(([fr, en], index) => ({ id: `phase-${index + 1}`, fr, en }));

  function shuffle(items, random = Math.random) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function createGame(names, random = Math.random) {
    const players = names.map((name, index) => ({
      id: `player-${index + 1}`,
      name: String(name).trim(),
      score: 0,
      word: null,
      spoke: false
    }));
    return {
      players,
      wordDeck: shuffle(WORDS, random),
      usedWords: [],
      phaseDeck: shuffle(PHASES, random),
      currentPhase: null,
      round: 0,
      startIndex: Math.floor(random() * players.length),
      currentPlayerOffset: 0,
      gameScore: 0,
      selectedWinnerId: null,
      status: "setup"
    };
  }

  function drawWord(game) {
    if (!game.wordDeck.length) {
      if (!game.usedWords.length) return null;
      game.wordDeck = shuffle(game.usedWords);
      game.usedWords = [];
    }
    return game.wordDeck.pop() || null;
  }

  function orderedPlayers(game) {
    const count = game.players.length;
    return Array.from({ length: count }, (_, offset) => game.players[(game.startIndex + offset) % count]);
  }

  function startRound(game) {
    if (!game.phaseDeck.length) {
      game.currentPhase = null;
      game.status = "finished";
      return false;
    }
    game.round += 1;
    game.currentPhase = game.phaseDeck.pop();
    game.currentPlayerOffset = 0;
    game.selectedWinnerId = null;
    game.players.forEach((player) => {
      player.word = null;
      player.spoke = false;
    });
    game.status = "revealing";
    return true;
  }

  function revealNextWord(game) {
    if (game.status !== "revealing") return null;
    const ordered = orderedPlayers(game);
    const player = ordered[game.currentPlayerOffset];
    if (!player || player.word) return null;
    const word = drawWord(game);
    if (!word) return null;
    player.word = word;
    player.spoke = true;
    game.usedWords.push(word);
    game.currentPlayerOffset += 1;
    if (game.currentPlayerOffset >= game.players.length) game.status = "voting";
    return { player, word };
  }

  function selectWinner(game, playerId) {
    if (game.status !== "voting") return false;
    if (playerId !== "game" && !game.players.some((player) => player.id === playerId)) return false;
    game.selectedWinnerId = playerId;
    return true;
  }

  function awardSelectedPhase(game) {
    if (!game.selectedWinnerId) return false;
    if (game.selectedWinnerId === "game") game.gameScore += 1;
    else {
      const winner = game.players.find((player) => player.id === game.selectedWinnerId);
      if (winner) winner.score += 1;
    }
    return true;
  }

  function nextRound(game) {
    if (game.status !== "voting" || !game.selectedWinnerId) return false;
    awardSelectedPhase(game);
    if (!game.phaseDeck.length) {
      game.status = "finished";
      game.currentPhase = null;
      return true;
    }
    game.startIndex = (game.startIndex + 1) % game.players.length;
    return startRound(game);
  }

  function finishNow(game) {
    if (game.status === "voting") awardSelectedPhase(game);
    game.status = "finished";
    game.currentPhase = null;
  }

  function standings(game) {
    const results = [
      ...game.players.map((player) => ({ id: player.id, name: player.name, score: player.score, isGame: false })),
      { id: "game", name: "game", score: game.gameScore, isGame: true }
    ];
    const top = Math.max(...results.map((entry) => entry.score));
    return results.map((entry) => ({ ...entry, winner: entry.score === top }));
  }

  window.ChemchemIncoherence = {
    WORDS,
    PHASES,
    shuffle,
    createGame,
    drawWord,
    orderedPlayers,
    startRound,
    revealNextWord,
    selectWinner,
    nextRound,
    finishNow,
    standings
  };
})();
