// client/src/engines/chomp.js — Chomp (5x7 Poison Chocolate Grid)
import { createRandom } from '../core/random.js';

const ROWS = 5;
const COLS = 7;

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    rows: ROWS,
    cols: COLS,
    // true = chocolate piece still present; (ROWS-1, 0) is the poison square
    grid: Array.from({ length: ROWS }, () => Array(COLS).fill(true)),
    currentPlayer: 0,
    moveCount: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'bite') {
    return { ...state, events };
  }
  const { row, col } = action;
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS || !state.grid[row][col]) {
    return { ...state, events };
  }

  const player = state.currentPlayer;
  // Eat (r <= row, c >= col)
  for (let r = 0; r <= row; r++) {
    for (let c = col; c < COLS; c++) {
      state.grid[r][c] = false;
    }
  }
  state.moveCount += 1;
  events.push({ type: 'bite', row, col, player });

  // Poison square is bottom-left (ROWS - 1, 0)
  if (row === ROWS - 1 && col === 0) {
    state.phase = 'won';
    state.winner = 1 - player; // Player who ate poison loses!
    events.push({ type: 'win', winner: state.winner });
  } else {
    state.currentPlayer = 1 - player;
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    currentPlayer: state.currentPlayer,
    moveCount: state.moveCount,
  };
}

export function inspect(state) {
  let left = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) if (state.grid[r][c]) left++;
  }
  return {
    gridDimensions: `${ROWS}x${COLS}`,
    squaresRemaining: left,
    poisonSquare: `(${ROWS - 1}, 0)`,
    movesPlayed: state.moveCount,
    phase: state.phase,
  };
}
