// client/src/engines/gomoku.js — Gomoku (11x11 5-in-a-Row)
import { createRandom } from '../core/random.js';

const SIZE = 11;
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

function checkWinAt(board, r, c, player) {
  for (const [dr, dc] of DIRS) {
    let count = 1;
    for (let step = 1; step < 5; step++) {
      const nr = r + dr * step;
      const nc = c + dc * step;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) count++;
      else break;
    }
    for (let step = 1; step < 5; step++) {
      const nr = r - dr * step;
      const nc = c - dc * step;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) count++;
      else break;
    }
    if (count >= 5) return true;
  }
  return false;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    size: SIZE,
    board: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)),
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
  if (state.phase !== 'playing' || !action || action.type !== 'place') {
    return { ...state, events };
  }
  const { row, col } = action;
  if (row < 0 || row >= SIZE || col < 0 || col >= SIZE || state.board[row][col] !== null) {
    return { ...state, events };
  }

  const player = state.currentPlayer;
  state.board[row][col] = player;
  state.moveCount += 1;
  events.push({ type: 'place', row, col, player });

  if (checkWinAt(state.board, row, col, player)) {
    state.phase = 'won';
    state.winner = player;
    events.push({ type: 'win', winner: player });
  } else if (state.moveCount >= SIZE * SIZE) {
    state.phase = 'draw';
    state.winner = 'draw';
    events.push({ type: 'draw' });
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
  return {
    gridSize: `${SIZE}x${SIZE}`,
    winLength: 5,
    stonesPlaced: state.moveCount,
    phase: state.phase,
  };
}
