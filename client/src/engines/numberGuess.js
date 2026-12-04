// client/src/engines/numberGuess.js — Number Guessing Hot/Cold (Binary Search Deduction)
import { createRandom } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  const target = 1 + rng.int(100);
  return {
    target,
    history: [], // { guess, hint }
    low: 1,
    high: 100,
    error: null,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'guess') {
    return { ...state, events };
  }

  const num = Number(action.value);
  if (!Number.isInteger(num) || num < 1 || num > 100) {
    state.error = 'Enter a whole number between 1 and 100.';
    return { ...state, events };
  }
  if (state.history.some((h) => h.guess === num)) {
    state.error = `You already guessed ${num}!`;
    return { ...state, events };
  }

  state.error = null;
  let hint = 'CORRECT!';
  if (num < state.target) {
    hint = 'TOO LOW (Go Higher ↑)';
    state.low = Math.max(state.low, num + 1);
  } else if (num > state.target) {
    hint = 'TOO HIGH (Go Lower ↓)';
    state.high = Math.min(state.high, num - 1);
  }

  state.history = [...state.history, { guess: num, hint }];
  events.push({ type: 'guess', num, hint });

  if (num === state.target) {
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0 });
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    attempts: state.history.length,
  };
}

export function inspect(state) {
  return {
    possibleRange: `${state.low} .. ${state.high}`,
    attemptsMade: state.history.length,
    binarySearchMaxSteps: 7,
    phase: state.phase,
  };
}
