// client/src/engines/wordle.js — Wordle 5-Letter (Two-Pass Duplicate Letter Evaluation)
import { WORDS_5 } from '../core/wordBank.js';
import { createRandom } from '../core/random.js';

export function evaluateGuess(guess, target) {
  const res = Array(5).fill('gray');
  const counts = {};
  for (const ch of target) counts[ch] = (counts[ch] || 0) + 1;

  // Pass 1: Exact Greens
  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) {
      res[i] = 'green';
      counts[guess[i]] -= 1;
    }
  }
  // Pass 2: Misplaced Yellows up to remaining quota
  for (let i = 0; i < 5; i++) {
    if (res[i] === 'green') continue;
    const ch = guess[i];
    if (counts[ch] > 0) {
      res[i] = 'yellow';
      counts[ch] -= 1;
    }
  }
  return res;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  const target = WORDS_5[rng.int(WORDS_5.length)];
  return {
    target,
    guesses: [], // { word, colors }
    maxGuesses: 6,
    error: null,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'guess') {
    return { ...state, events };
  }

  const word = String(action.word || '').trim().toUpperCase();
  if (word.length !== 5 || !/^[A-Z]{5}$/.test(word)) {
    state.error = 'Enter a 5-letter word.';
    return { ...state, events };
  }

  const colors = evaluateGuess(word, state.target);
  state.guesses = [...state.guesses, { word, colors }];
  state.error = null;
  events.push({ type: 'guess', word, colors });

  if (word === state.target) {
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0 });
  } else if (state.guesses.length >= state.maxGuesses) {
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
    attempts: state.guesses.length,
  };
}

export function inspect(state) {
  return {
    wordLength: 5,
    attemptsUsed: `${state.guesses.length} / ${state.maxGuesses}`,
    dictionarySize: WORDS_5.length,
    phase: state.phase,
  };
}
