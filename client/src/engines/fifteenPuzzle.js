// client/src/engines/fifteenPuzzle.js — Sliding 15-Puzzle (Inversion Parity Guaranteed Solvable)
import { createRandom, shuffle } from '../core/random.js';

const SIZE = 4;
const GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];

export function isSolvable(board) {
  const flat = board.filter((v) => v !== 0);
  let inversions = 0;
  for (let i = 0; i < flat.length; i++) {
    for (let j = i + 1; j < flat.length; j++) {
      if (flat[i] > flat[j]) inversions++;
    }
  }
  const blankIdx = board.indexOf(0);
  const blankRowFromBottom = SIZE - Math.floor(blankIdx / SIZE);
  return blankRowFromBottom % 2 === 1 ? inversions % 2 === 0 : inversions % 2 === 1;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  let board = shuffle(GOAL, rng);
  if (!isSolvable(board) || board.every((v, i) => v === GOAL[i])) {
    // Swap two non-zero tiles to flip permutation parity
    const a = board[0] !== 0 ? 0 : 2;
    const b = board[1] !== 0 ? 1 : 3;
    [board[a], board[b]] = [board[b], board[a]];
  }

  return {
    size: SIZE,
    board,
    moves: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'slide') {
    return { ...state, events };
  }

  const idx = action.index;
  const blankIdx = state.board.indexOf(0);
  if (idx < 0 || idx >= 16 || idx === blankIdx) return { ...state, events };

  const r1 = Math.floor(idx / SIZE);
  const c1 = idx % SIZE;
  const r2 = Math.floor(blankIdx / SIZE);
  const c2 = blankIdx % SIZE;

  if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return { ...state, events };

  const next = [...state.board];
  [next[idx], next[blankIdx]] = [next[blankIdx], next[idx]];
  state.board = next;
  state.moves += 1;
  events.push({ type: 'slide', index: idx });

  if (next.every((v, i) => v === GOAL[i])) {
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0 });
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    moves: state.moves,
  };
}

export function inspect(state) {
  let correct = 0;
  for (let i = 0; i < 15; i++) if (state.board[i] === i + 1) correct++;
  return {
    tilesInPosition: `${correct} / 15`,
    solvableParityVerified: isSolvable(state.board),
    movesMade: state.moves,
    phase: state.phase,
  };
}
