// client/src/engines/lightsOut.js — Lights Out (5x5 Reverse-Toggle Guaranteed Solvable)
import { createRandom } from '../core/random.js';

const SIZE = 5;

function toggleAt(grid, r, c) {
  for (const [dr, dc] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
      grid[nr][nc] = !grid[nr][nc];
    }
  }
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  // Guarantee 100% solvability by applying random toggles from an all-off board
  for (let i = 0; i < 8; i++) {
    toggleAt(grid, rng.int(SIZE), rng.int(SIZE));
  }
  if (grid.every((row) => row.every((v) => !v))) {
    toggleAt(grid, 2, 2);
  }

  return {
    size: SIZE,
    grid,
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
  const { row, col } = action;
  if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return { ...state, events };

  toggleAt(state.grid, row, col);
  state.moves += 1;
  events.push({ type: 'toggle', row, col });

  if (state.grid.every((r) => r.every((v) => !v))) {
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
  let onCount = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) if (state.grid[r][c]) onCount++;
  }
  return {
    gridSize: `${SIZE}x${SIZE}`,
    lightsRemainingOn: onCount,
    movesMade: state.moves,
    phase: state.phase,
  };
}
