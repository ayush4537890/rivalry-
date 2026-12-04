// client/src/engines/hangman.js — Hangman / Word Rescue
import { HANGMAN_CATEGORIES } from '../core/wordBank.js';
import { createRandom } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  const cats = Object.keys(HANGMAN_CATEGORIES);
  const category = cats[rng.int(cats.length)];
  const words = HANGMAN_CATEGORIES[category];
  const word = words[rng.int(words.length)];

  return {
    category,
    word,
    guessed: [],
    wrongCount: 0,
    maxWrong: 6,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'letter') {
    return { ...state, events };
  }

  const ch = String(action.letter || '').toUpperCase();
  if (!/^[A-Z]$/.test(ch) || state.guessed.includes(ch)) {
    return { ...state, events };
  }

  state.guessed = [...state.guessed, ch];
  const hit = state.word.includes(ch);
  if (!hit) state.wrongCount += 1;

  events.push({ type: 'letter', letter: ch, hit });

  const allRevealed = state.word.split('').every((c) => state.guessed.includes(c));
  if (allRevealed) {
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0 });
  } else if (state.wrongCount >= state.maxWrong) {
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
    wrongCount: state.wrongCount,
  };
}

export function inspect(state) {
  return {
    category: state.category,
    wordLength: state.word.length,
    mistakes: `${state.wrongCount} / ${state.maxWrong}`,
    lettersGuessed: state.guessed.length,
    phase: state.phase,
  };
}
