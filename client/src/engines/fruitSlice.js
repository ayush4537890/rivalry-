// client/src/engines/fruitSlice.js — Fruit Slice Dojo (Swipe Blade & Combo Multiplier)
import { createRandom } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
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

  if (action.type === 'finish') {
    const score = Math.max(0, Math.floor(Number(action.score) || 0));
    events.push({ type: 'win', winner: 0, score });
    return {
      ...state,
      score,
      phase: 'won',
      winner: 0,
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
  };
}

export function inspect(state) {
  return {
    score: state.score,
    phase: state.phase,
  };
}
