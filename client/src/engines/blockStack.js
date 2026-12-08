// client/src/engines/blockStack.js — Block Stacker (Classic 10x20 Falling Tetrominoes)
import { createRandom } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    score: 0,
    lines: 0,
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
    const lines = Math.max(0, Math.floor(Number(action.lines) || 0));
    events.push({ type: 'win', winner: 0, score });
    return {
      ...state,
      score,
      lines,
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
    lines: state.lines,
  };
}

export function inspect(state) {
  return {
    score: state.score,
    linesCleared: state.lines,
    phase: state.phase,
  };
}
