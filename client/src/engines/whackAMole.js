// client/src/engines/whackAMole.js — Whack-a-Mole Arcade (30s Blitz)
import { createRandom } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    score: 0,
    hits: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action) return { ...state, events };

  if (action.type === 'whack') {
    state.hits += 1;
    state.score += action.golden ? 30 : 10;
    events.push({ type: 'whack', score: state.score });
  } else if (action.type === 'finish') {
    state.score = typeof action.score === 'number' ? action.score : state.score;
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0, score: state.score });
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
    molesWhacked: state.hits,
    phase: state.phase,
  };
}
