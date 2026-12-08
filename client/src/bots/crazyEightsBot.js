// client/src/bots/crazyEightsBot.js — Crazy 8s AI (Action Cards & Dominant Suit Wilds)
import { isCardPlayable, SUITS } from '../engines/crazyEights.js';

function dominantSuit(hand, excludeId) {
  const counts = { '♠': 0, '♥': 0, '♦': 0, '♣': 0 };
  for (const c of hand) {
    if (c.id !== excludeId && c.rank !== '8') counts[c.suit] += 1;
  }
  return SUITS.reduce((best, s) => (counts[s] > counts[best] ? s : best), '♠');
}

export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const hand = state.hands[state.currentPlayer];
  const topDiscard = state.discard[state.discard.length - 1];
  const playable = hand.filter((c) => isCardPlayable(c, topDiscard, state.activeSuit));

  if (playable.length === 0) {
    return state.drawnThisTurn ? { type: 'pass' } : { type: 'draw' };
  }

  if (difficulty === 'easy') {
    const pick = playable[Math.floor(Math.random() * playable.length)];
    return {
      type: 'play',
      cardId: pick.id,
      suit: pick.rank === '8' ? SUITS[Math.floor(Math.random() * 4)] : undefined,
    };
  }

  // Prefer attack cards (2, J), then non-wild matching cards, save 8s for when stuck
  const scored = playable.map((c) => {
    let score = 10;
    if (c.rank === '2') score = 40;
    else if (c.rank === 'J') score = 35;
    else if (c.rank === '8') score = playable.length === 1 ? 25 : 2;
    else if (c.suit === state.activeSuit) score = 20;
    return { c, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const chosen = scored[0].c;

  return {
    type: 'play',
    cardId: chosen.id,
    suit: chosen.rank === '8' ? dominantSuit(hand, chosen.id) : undefined,
  };
}
