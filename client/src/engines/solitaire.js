// client/src/engines/solitaire.js — Klondike Solitaire (7-Column Tableau, 4 Foundations, Stock/Waste)
import { createRandom, shuffle } from '../core/random.js';

export const SUITS = ['♠', '♥', '♦', '♣'];
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const isRedSuit = (suit) => suit === '♥' || suit === '♦';

function rankValue(rank) {
  return RANKS.indexOf(rank) + 1; // A=1 .. K=13
}

function buildShuffledDeck(rng) {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${rank}${suit}`,
        suit,
        rank,
        val: rankValue(rank),
        red: isRedSuit(suit),
        faceUp: false,
      });
    }
  }
  return shuffle(deck, rng);
}

export function canPlaceOnFoundation(card, foundationPile, suitIdx) {
  if (!card || card.suit !== SUITS[suitIdx]) return false;
  return card.val === foundationPile.length + 1;
}

export function canPlaceOnTableau(card, targetPile) {
  if (!card) return false;
  if (targetPile.length === 0) return card.val === 13; // Only King on empty column
  const top = targetPile[targetPile.length - 1];
  if (!top.faceUp) return false;
  return card.red !== top.red && card.val === top.val - 1;
}

function cloneStateCollections(state) {
  return {
    tableau: state.tableau.map((pile) => pile.map((c) => ({ ...c }))),
    foundations: state.foundations.map((pile) => pile.map((c) => ({ ...c }))),
    stock: state.stock.map((c) => ({ ...c })),
    waste: state.waste.map((c) => ({ ...c })),
  };
}

function totalFoundations(foundations) {
  return foundations.reduce((sum, f) => sum + f.length, 0);
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  const deck = buildShuffledDeck(rng);
  const tableau = Array.from({ length: 7 }, () => []);

  for (let col = 0; col < 7; col++) {
    for (let row = 0; row <= col; row++) {
      const card = deck.pop();
      card.faceUp = row === col;
      tableau[col].push(card);
    }
  }

  const stock = deck.map((c) => ({ ...c, faceUp: false }));

  return {
    tableau,
    foundations: [[], [], [], []],
    stock,
    waste: [],
    moves: 0,
    score: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action) return { ...state, events };

  if (action.type === 'draw') {
    const cols = cloneStateCollections(state);
    if (cols.stock.length > 0) {
      const card = cols.stock.pop();
      card.faceUp = true;
      cols.waste.push(card);
    } else if (cols.waste.length > 0) {
      while (cols.waste.length > 0) {
        const card = cols.waste.pop();
        card.faceUp = false;
        cols.stock.push(card);
      }
    } else {
      return { ...state, events };
    }

    events.push({ type: 'move' });
    return { ...state, ...cols, moves: state.moves + 1, events };
  }

  if (action.type === 'autoFoundation') {
    const cols = cloneStateCollections(state);
    let moved = false;
    let bonus = 0;

    // Check waste top
    if (cols.waste.length > 0) {
      const wCard = cols.waste[cols.waste.length - 1];
      const fIdx = SUITS.indexOf(wCard.suit);
      if (canPlaceOnFoundation(wCard, cols.foundations[fIdx], fIdx)) {
        cols.foundations[fIdx].push(cols.waste.pop());
        moved = true;
        bonus += 10;
      }
    }

    // Or check tableau tops
    if (!moved) {
      for (let t = 0; t < 7; t++) {
        const pile = cols.tableau[t];
        if (pile.length === 0) continue;
        const card = pile[pile.length - 1];
        const fIdx = SUITS.indexOf(card.suit);
        if (canPlaceOnFoundation(card, cols.foundations[fIdx], fIdx)) {
          cols.foundations[fIdx].push(pile.pop());
          if (pile.length > 0 && !pile[pile.length - 1].faceUp) {
            pile[pile.length - 1].faceUp = true;
            bonus += 5;
          }
          moved = true;
          bonus += 10;
          break;
        }
      }
    }

    if (!moved) return { ...state, events };
    const done = totalFoundations(cols.foundations) === 52;
    if (done) events.push({ type: 'win', winner: 0 });
    else events.push({ type: 'move' });

    return {
      ...state,
      ...cols,
      moves: state.moves + 1,
      score: state.score + bonus,
      phase: done ? 'won' : 'playing',
      winner: done ? 0 : null,
      events,
    };
  }

  if (action.type === 'move' && action.from && action.to) {
    const cols = cloneStateCollections(state);
    const { from, to } = action;
    let movingCards = [];

    if (from.area === 'waste') {
      if (cols.waste.length === 0) return { ...state, events };
      movingCards = [cols.waste[cols.waste.length - 1]];
    } else if (from.area === 'tableau') {
      const pile = cols.tableau[from.index];
      if (!pile || from.cardIndex < 0 || from.cardIndex >= pile.length) return { ...state, events };
      if (!pile[from.cardIndex].faceUp) return { ...state, events };
      movingCards = pile.slice(from.cardIndex);
    } else if (from.area === 'foundation') {
      const fPile = cols.foundations[from.index];
      if (!fPile || fPile.length === 0) return { ...state, events };
      movingCards = [fPile[fPile.length - 1]];
    } else {
      return { ...state, events };
    }

    const leadCard = movingCards[0];
    let scoreDelta = 0;

    if (to.area === 'foundation') {
      if (movingCards.length !== 1) return { ...state, events };
      const fPile = cols.foundations[to.index];
      if (!fPile || !canPlaceOnFoundation(leadCard, fPile, to.index)) return { ...state, events };
      fPile.push(leadCard);
      scoreDelta += 10;
    } else if (to.area === 'tableau') {
      const tPile = cols.tableau[to.index];
      if (!tPile || !canPlaceOnTableau(leadCard, tPile)) return { ...state, events };
      if (from.area === 'tableau' && from.index === to.index) return { ...state, events };
      tPile.push(...movingCards);
      if (from.area === 'waste') scoreDelta += 5;
    } else {
      return { ...state, events };
    }

    // Remove from source
    if (from.area === 'waste') {
      cols.waste.pop();
    } else if (from.area === 'foundation') {
      cols.foundations[from.index].pop();
      scoreDelta = -10;
    } else if (from.area === 'tableau') {
      const sPile = cols.tableau[from.index];
      sPile.splice(from.cardIndex);
      if (sPile.length > 0 && !sPile[sPile.length - 1].faceUp) {
        sPile[sPile.length - 1].faceUp = true;
        scoreDelta += 5;
      }
    }

    const done = totalFoundations(cols.foundations) === 52;
    if (done) events.push({ type: 'win', winner: 0 });
    else events.push({ type: 'move' });

    return {
      ...state,
      ...cols,
      moves: state.moves + 1,
      score: Math.max(0, state.score + scoreDelta),
      phase: done ? 'won' : 'playing',
      winner: done ? 0 : null,
      events,
    };
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    score: state.score,
    foundationCards: totalFoundations(state.foundations),
  };
}

export function inspect(state) {
  return {
    foundationCards: `${totalFoundations(state.foundations)} / 52`,
    stockRemaining: state.stock.length,
    wasteCount: state.waste.length,
    moves: state.moves,
    score: state.score,
  };
}
