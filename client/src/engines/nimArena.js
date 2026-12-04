// client/src/engines/nimArena.js — Nim Battle Engine (Bitwise XOR & Sprague-Grundy Game Theory)
import { createRandom } from '../core/random.js';

const INITIAL_PILES = [1, 3, 5, 7];

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    piles: [...INITIAL_PILES],
    currentPlayer: 0,
    moveCount: 0,
    phase: 'playing',
    winner: null,
    lastMove: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'take') {
    return { ...state, events };
  }

  const { pile, count } = action;
  if (
    typeof pile !== 'number' ||
    pile < 0 ||
    pile >= state.piles.length ||
    typeof count !== 'number' ||
    count < 1 ||
    count > state.piles[pile]
  ) {
    return { ...state, events };
  }

  const nextPiles = [...state.piles];
  nextPiles[pile] -= count;

  state.piles = nextPiles;
  state.moveCount += 1;
  state.lastMove = { player: state.currentPlayer, pile, count };
  events.push({ type: 'move', player: state.currentPlayer, pile, count });

  const remaining = nextPiles.reduce((sum, v) => sum + v, 0);
  if (remaining === 0) {
    state.phase = 'won';
    state.winner = state.currentPlayer;
    events.push({ type: 'win', winner: state.currentPlayer });
  } else {
    state.currentPlayer = 1 - state.currentPlayer;
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    currentPlayer: state.currentPlayer,
    moveCount: state.moveCount,
  };
}

export function inspect(state) {
  const xorSum = state.piles.reduce((acc, v) => acc ^ v, 0);
  const totalTokens = state.piles.reduce((acc, v) => acc + v, 0);
  return {
    piles: `[${state.piles.join(', ')}]`,
    nimSumXOR: `${xorSum} (0b${xorSum.toString(2).padStart(3, '0')})`,
    totalTokensRemaining: totalTokens,
    movesPlayed: state.moveCount,
    activePlayer: state.currentPlayer === 0 ? 'Player 1 (Blue)' : 'Player 2 (Red)',
    phase: state.phase,
  };
}
