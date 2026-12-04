// client/src/engines/sosDuel.js — SOS Grid Duel (6x6 S/O Triplet Scoring)
import { createRandom } from '../core/random.js';

const SIZE = 6;
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

function countNewSOS(board, r, c, letter) {
  let count = 0;
  const inB = (x, y) => x >= 0 && x < SIZE && y >= 0 && y < SIZE;

  if (letter === 'O') {
    for (const [dr, dc] of DIRS) {
      if (inB(r - dr, c - dc) && inB(r + dr, c + dc) && board[r - dr][c - dc] === 'S' && board[r + dr][c + dc] === 'S') {
        count++;
      }
    }
  } else if (letter === 'S') {
    for (const [dr, dc] of DIRS) {
      for (const sign of [-1, 1]) {
        const mr = r + dr * sign;
        const mc = c + dc * sign;
        const er = r + 2 * dr * sign;
        const ec = c + 2 * dc * sign;
        if (inB(mr, mc) && inB(er, ec) && board[mr][mc] === 'O' && board[er][ec] === 'S') {
          count++;
        }
      }
    }
  }
  return count;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    size: SIZE,
    board: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)),
    scores: [0, 0],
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
  const { row, col, letter } = action;
  if (!['S', 'O'].includes(letter) || row < 0 || row >= SIZE || col < 0 || col >= SIZE || state.board[row][col] !== null) {
    return { ...state, events };
  }

  const player = state.currentPlayer;
  state.board[row][col] = letter;
  state.moveCount += 1;

  const gained = countNewSOS(state.board, row, col, letter);
  state.scores[player] += gained;
  events.push({ type: 'place', row, col, letter, gained });

  if (state.moveCount >= SIZE * SIZE) {
    if (state.scores[0] === state.scores[1]) {
      state.phase = 'draw';
      state.winner = 'draw';
      events.push({ type: 'draw' });
    } else {
      state.phase = 'won';
      state.winner = state.scores[0] > state.scores[1] ? 0 : 1;
      events.push({ type: 'win', winner: state.winner });
    }
  } else if (gained === 0) {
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
    blueSOS: state.scores[0],
    redSOS: state.scores[1],
    movesPlayed: state.moveCount,
    phase: state.phase,
  };
}
