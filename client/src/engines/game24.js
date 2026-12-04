// client/src/engines/game24.js — 24-Game Card Solver (Pre-Verified Solvable Hands)
import { createRandom } from '../core/random.js';

const SOLVABLE_HANDS = [
  [1, 3, 4, 6],
  [3, 3, 8, 8],
  [1, 5, 5, 5],
  [2, 3, 4, 5],
  [4, 4, 7, 7],
  [1, 2, 3, 4],
  [2, 2, 6, 6],
  [3, 4, 5, 6],
  [1, 4, 5, 6],
  [2, 4, 6, 8],
  [3, 6, 6, 9],
  [5, 5, 7, 11],
];

function safeEval(expr) {
  // Strict whitelist: only digits, +, -, *, /, (, ), spaces
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) return null;
  try {
    const val = Function(`"use strict"; return (${expr});`)();
    return typeof val === 'number' && Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  const cards = [...SOLVABLE_HANDS[rng.int(SOLVABLE_HANDS.length)]];
  return {
    cards,
    attempts: 0,
    error: null,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'solve') {
    return { ...state, events };
  }

  const expr = String(action.expr || '').trim();
  const usedNums = (expr.match(/\d+/g) || []).map(Number).sort((a, b) => a - b);
  const expectedNums = [...state.cards].sort((a, b) => a - b);

  if (JSON.stringify(usedNums) !== JSON.stringify(expectedNums)) {
    state.error = `You must use each of the 4 cards [${state.cards.join(', ')}] exactly once!`;
    return { ...state, events };
  }

  const val = safeEval(expr);
  state.attempts += 1;

  if (val !== null && Math.abs(val - 24) < 1e-6) {
    state.error = null;
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0, expr });
  } else {
    state.error = val === null ? 'Invalid arithmetic expression.' : `Evaluates to ${Number(val.toFixed(2))}, not 24!`;
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    attempts: state.attempts,
  };
}

export function inspect(state) {
  return {
    dealtCards: `[${state.cards.join(', ')}]`,
    target: 24,
    attemptsMade: state.attempts,
    phase: state.phase,
  };
}
