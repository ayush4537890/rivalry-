// client/src/engines/simonSays.js — Simon Says Color Sequence
import { createRandom } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  const sequence = Array.from({ length: 6 }, () => rng.int(4));
  return {
    sequence,
    level: 1,
    inputIdx: 0,
    score: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'press') {
    return { ...state, events };
  }

  const pad = action.pad;
  if (pad === state.sequence[state.inputIdx]) {
    state.inputIdx += 1;
    state.score += 25;
    events.push({ type: 'correct', pad });

    if (state.inputIdx >= state.level) {
      if (state.level >= state.sequence.length) {
        state.phase = 'won';
        state.winner = 0;
        events.push({ type: 'win', winner: 0, score: state.score });
      } else {
        state.level += 1;
        state.inputIdx = 0;
        events.push({ type: 'level-up', level: state.level });
      }
    }
  } else {
    state.phase = 'lost';
    state.winner = null;
    events.push({ type: 'loss' });
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    level: state.level,
  };
}

export function inspect(state) {
  return {
    currentLevel: `${state.level} / ${state.sequence.length}`,
    score: state.score,
    phase: state.phase,
  };
}
