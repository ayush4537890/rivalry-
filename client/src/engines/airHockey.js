// client/src/engines/airHockey.js — Neon Air Hockey 1v1 Engine (First to 5 Goals)
import { createRandom } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    scores: [0, 0],
    targetScore: 5,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action) return { ...state, events };

  if (action.type === 'win') {
    const scores = action.scores || state.scores;
    const winner = action.winner ?? (scores[0] >= scores[1] ? 0 : 1);
    events.push({ type: 'win', winner });
    return {
      ...state,
      scores,
      phase: 'won',
      winner,
      events,
    };
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    scores: state.scores,
  };
}

export function inspect(state) {
  return {
    blueGoals: state.scores[0],
    redGoals: state.scores[1],
    targetScore: state.targetScore,
    phase: state.phase,
  };
}
