// client/src/engines/typingBlitz.js — Typing Speed Blitz (20-Word Queue)
import { TYPING_WORDS } from '../core/wordBank.js';
import { createRandom, shuffle } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  const words = shuffle(TYPING_WORDS, rng).slice(0, 15);
  return {
    words,
    index: 0,
    correctWords: 0,
    totalChars: 0,
    score: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'submit') {
    return { ...state, events };
  }

  const typed = String(action.word || '').trim().toLowerCase();
  const target = state.words[state.index];
  if (typed === target) {
    state.correctWords += 1;
    state.totalChars += target.length;
    state.score += target.length * 10;
    state.index += 1;
    events.push({ type: 'match', word: target });

    if (state.index >= state.words.length) {
      state.phase = 'won';
      state.winner = 0;
      events.push({ type: 'win', winner: 0, score: state.score });
    }
  }
  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    progress: `${state.index} / ${state.words.length}`,
  };
}

export function inspect(state) {
  return {
    wordsCompleted: `${state.correctWords} / ${state.words.length}`,
    totalCharacters: state.totalChars,
    score: state.score,
    phase: state.phase,
  };
}
