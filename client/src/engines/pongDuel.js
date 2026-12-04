// client/src/engines/pongDuel.js — Neon Pong 1v1 Engine (Canvas Real-Time Duel)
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
    state.scores = action.scores || state.scores;
    state.phase = 'won';
    state.winner = action.winner;
    events.push({ type: 'win', winner: action.winner });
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
    blueScore: state.scores[0],
    redScore: state.scores[1],
    targetScore: state.targetScore,
    phase: state.phase,
  };
}
