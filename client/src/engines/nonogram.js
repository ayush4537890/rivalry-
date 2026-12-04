// client/src/engines/nonogram.js — Nonogram (5x5 Picross with Clue-Matching Win Check)
import { createRandom } from '../core/random.js';

const SIZE = 5;

function getLineClues(line) {
  const clues = [];
  let run = 0;
  for (const v of line) {
    if (v === 1) run++;
    else if (run > 0) {
      clues.push(run);
      run = 0;
    }
  }
  if (run > 0) clues.push(run);
  return clues.length > 0 ? clues : [0];
}

function computeClues(grid) {
  const rows = grid.map((r) => getLineClues(r));
  const cols = [];
  for (let c = 0; c < SIZE; c++) {
    cols.push(getLineClues(grid.map((r) => r[c])));
  }
  return { rows, cols };
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  const solution = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => (rng.next() < 0.55 ? 1 : 0))
  );
  // Guarantee at least 1 filled cell
  solution[2][2] = 1;
  const clues = computeClues(solution);

  return {
    size: SIZE,
    clues,
    board: Array.from({ length: SIZE }, () => Array(SIZE).fill(0)), // 0=empty, 1=filled, -1=marked X
    moves: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'toggle') {
    return { ...state, events };
  }
  const { row, col, mark } = action;
  if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return { ...state, events };

  if (mark === 'x') {
    state.board[row][col] = state.board[row][col] === -1 ? 0 : -1;
  } else {
    state.board[row][col] = state.board[row][col] === 1 ? 0 : 1;
  }
  state.moves += 1;
  events.push({ type: 'toggle', row, col });

  // Win check by comparing current row/col run-length clues (handles symmetric solutions!)
  const filledGrid = state.board.map((r) => r.map((v) => (v === 1 ? 1 : 0)));
  const curr = computeClues(filledGrid);
  const solved =
    JSON.stringify(curr.rows) === JSON.stringify(state.clues.rows) &&
    JSON.stringify(curr.cols) === JSON.stringify(state.clues.cols);

  if (solved) {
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
  let filled = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) if (state.board[r][c] === 1) filled++;
  }
  return {
    gridSize: `${SIZE}x${SIZE}`,
    filledCells: filled,
    movesMade: state.moves,
    phase: state.phase,
  };
}
