// client/src/engines/spaceInvaders.js — Space Invaders Mini (Canvas Wave Shooter)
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
    state.score = Number(action.score) || 0;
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
    phase: state.phase,
  };
}
