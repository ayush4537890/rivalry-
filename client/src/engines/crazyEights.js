// client/src/engines/crazyEights.js — Switch Cards / Crazy 8s (1v1 Action Card Duel)
import { createRandom, shuffle } from '../core/random.js';

export const SUITS = ['♠', '♥', '♦', '♣'];
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function buildShuffledDeck(rng) {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ id: `${rank}${suit}`, suit, rank });
    }
  }
  return shuffle(deck, rng);
}

export function isCardPlayable(card, topDiscard, activeSuit) {
  if (!card || !topDiscard) return false;
  if (card.rank === '8') return true;
  return card.suit === activeSuit || card.rank === topDiscard.rank;
}

function drawCardsFromDeck(deck, discard, count, rng) {
  const nextDeck = [...deck];
  let nextDiscard = [...discard];
  const drawn = [];

  for (let i = 0; i < count; i++) {
    if (nextDeck.length === 0 && nextDiscard.length > 1) {
      const top = nextDiscard[nextDiscard.length - 1];
      const recycled = shuffle(nextDiscard.slice(0, -1), rng);
      nextDeck.push(...recycled);
      nextDiscard = [top];
    }
    if (nextDeck.length > 0) {
      drawn.push(nextDeck.pop());
    }
  }

  return { drawn, deck: nextDeck, discard: nextDiscard };
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  const deck = buildShuffledDeck(rng);
  const hands = [deck.splice(0, 7), deck.splice(0, 7)];

  // Ensure starter discard is a plain card (not 8, 2, or J)
  let starterIdx = deck.findIndex((c) => !['8', '2', 'J'].includes(c.rank));
  if (starterIdx < 0) starterIdx = 0;
  const [starter] = deck.splice(starterIdx, 1);

  return {
    hands,
    deck,
    discard: [starter],
    activeSuit: starter.suit,
    currentPlayer: 0,
    drawnThisTurn: false,
    actionNote: 'Match suit, rank, or play an 8 (Wild)!',
    turnCount: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action) return { ...state, events };

  const p = state.currentPlayer;
  const opp = 1 - p;
  const topDiscard = state.discard[state.discard.length - 1];

  if (action.type === 'play') {
    const idx = state.hands[p].findIndex((c) => c.id === action.cardId);
    if (idx === -1) return { ...state, events };

    const card = state.hands[p][idx];
    if (!isCardPlayable(card, topDiscard, state.activeSuit)) {
      return { ...state, events };
    }

    const nextHands = [state.hands[0].slice(), state.hands[1].slice()];
    nextHands[p].splice(idx, 1);

    let nextDeck = state.deck.slice();
    let nextDiscard = [...state.discard, card];
    let nextSuit = card.rank === '8' && SUITS.includes(action.suit) ? action.suit : card.suit;
    let nextPlayer = opp;
    let actionNote = `${p === 0 ? 'Blue' : 'Red'} played ${card.id}`;

    // Check immediate win before action penalties
    if (nextHands[p].length === 0) {
      events.push({ type: 'win', winner: p });
      return {
        ...state,
        hands: nextHands,
        deck: nextDeck,
        discard: nextDiscard,
        activeSuit: nextSuit,
        drawnThisTurn: false,
        actionNote: `${p === 0 ? 'Blue' : 'Red'} emptied their hand!`,
        turnCount: state.turnCount + 1,
        phase: 'won',
        winner: p,
        events,
      };
    }

    if (card.rank === '2') {
      const res = drawCardsFromDeck(nextDeck, nextDiscard, 2, state.rng);
      nextDeck = res.deck;
      nextDiscard = res.discard;
      nextHands[opp].push(...res.drawn);
      nextPlayer = p; // Opponent loses turn after drawing 2
      actionNote = `⚡ Draw +2! ${opp === 0 ? 'Blue' : 'Red'} draws 2 cards & skips.`;
    } else if (card.rank === 'J') {
      nextPlayer = p;
      actionNote = `⛔ Jack Skip! ${p === 0 ? 'Blue' : 'Red'} plays again!`;
    } else if (card.rank === '8') {
      actionNote = `🌈 Wild 8! Active suit set to ${nextSuit}`;
    }

    events.push({ type: 'move', card: card.id });

    return {
      ...state,
      hands: nextHands,
      deck: nextDeck,
      discard: nextDiscard,
      activeSuit: nextSuit,
      currentPlayer: nextPlayer,
      drawnThisTurn: false,
      actionNote,
      turnCount: state.turnCount + 1,
      events,
    };
  }

  if (action.type === 'draw') {
    if (state.drawnThisTurn) return { ...state, events };
    const res = drawCardsFromDeck(state.deck, state.discard, 1, state.rng);
    const nextHands = [state.hands[0].slice(), state.hands[1].slice()];

    if (res.drawn.length === 0) {
      events.push({ type: 'move', pass: true });
      return {
        ...state,
        currentPlayer: opp,
        drawnThisTurn: false,
        actionNote: 'Deck empty — turn passed!',
        turnCount: state.turnCount + 1,
        events,
      };
    }

    const drawnCard = res.drawn[0];
    nextHands[p].push(drawnCard);
    const canPlayDrawn = isCardPlayable(drawnCard, topDiscard, state.activeSuit);
    events.push({ type: 'move', drew: true });

    if (canPlayDrawn) {
      return {
        ...state,
        hands: nextHands,
        deck: res.deck,
        discard: res.discard,
        drawnThisTurn: true,
        actionNote: `${p === 0 ? 'Blue' : 'Red'} drew a playable card!`,
        events,
      };
    }

    return {
      ...state,
      hands: nextHands,
      deck: res.deck,
      discard: res.discard,
      currentPlayer: opp,
      drawnThisTurn: false,
      actionNote: `${p === 0 ? 'Blue' : 'Red'} drew a card & passed.`,
      turnCount: state.turnCount + 1,
      events,
    };
  }

  if (action.type === 'pass' && state.drawnThisTurn) {
    events.push({ type: 'move', pass: true });
    return {
      ...state,
      currentPlayer: opp,
      drawnThisTurn: false,
      actionNote: `${p === 0 ? 'Blue' : 'Red'} kept card & passed.`,
      turnCount: state.turnCount + 1,
      events,
    };
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    currentPlayer: state.currentPlayer,
    handSizes: [state.hands[0].length, state.hands[1].length],
  };
}

export function inspect(state) {
  return {
    turn: state.currentPlayer === 0 ? 'Blue' : 'Red',
    activeSuit: state.activeSuit,
    deckRemaining: state.deck.length,
    handSizes: [state.hands[0].length, state.hands[1].length],
  };
}
