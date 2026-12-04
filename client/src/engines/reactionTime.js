// client/src/engines/reactionTime.js — Reaction Time & Reflex Benchmark
import { createRandom } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    round: 1,
    totalRounds: 3,
    times: [],
    bestMs: null,
    score: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'record') {
    return { ...state, events };
  }

  const ms = Math.max(50, Math.round(Number(action.ms) || 300));
  state.times = [...state.times, ms];
  state.bestMs = state.bestMs === null ? ms : Math.min(state.bestMs, ms);
  state.score = Math.round(state.times.reduce((a, b) => a + b, 0) / state.times.length);
  events.push({ type: 'record', ms });

  if (state.times.length >= state.totalRounds) {
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0 });
  } else {
    state.round += 1;
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    round: state.round,
  };
}

export function inspect(state) {
  return {
    roundsCompleted: `${state.times.length} / ${state.totalRounds}`,
    bestReactionMs: state.bestMs ? `${state.bestMs} ms` : '-',
    averageMs: state.score ? `${state.score} ms` : '-',
    phase: state.phase,
  };
}
