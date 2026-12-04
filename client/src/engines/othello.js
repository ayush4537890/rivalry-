// client/src/engines/othello.js — Othello / Reversi (8-Directional Raycasting + Pass Rules)
import { createRandom } from '../core/random.js';

const SIZE = 8;
const DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

function getFlips(board, r, c, player) {
  if (board[r][c] !== null) return [];
  const opp = 1 - player;
  const flips = [];

  for (const [dr, dc] of DIRS) {
    const line = [];
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === opp) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    if (line.length > 0 && nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) {
      flips.push(...line);
    }
  }
  return flips;
}

export function getValidMoves(board, player) {
  const moves = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const flips = getFlips(board, r, c, player);
      if (flips.length > 0) moves.push({ row: r, col: c, flips });
    }
  }
  return moves;
}

function countDiscs(board) {
  let p0 = 0;
  let p1 = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) p0++;
      else if (board[r][c] === 1) p1++;
    }
  }
  return [p0, p1];
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  board[3][3] = 1;
  board[3][4] = 0;
  board[4][3] = 0;
  board[4][4] = 1;

  return {
    size: SIZE,
    board,
    currentPlayer: 0,
    moveCount: 0,
    lastNote: null,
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
  const player = state.currentPlayer;
  if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return { ...state, events };

  const flips = getFlips(state.board, row, col, player);
  if (flips.length === 0) return { ...state, events };

  state.board[row][col] = player;
  for (const [fr, fc] of flips) {
    state.board[fr][fc] = player;
  }
  state.moveCount += 1;
  state.lastNote = null;
  events.push({ type: 'place', row, col, flipped: flips.length });

  // Check next player's legal moves (Mandatory Pass + Double-Pass End Game rule)
  const next = 1 - player;
  const nextMoves = getValidMoves(state.board, next);
  if (nextMoves.length > 0) {
    state.currentPlayer = next;
  } else {
    const currMoves = getValidMoves(state.board, player);
    if (currMoves.length > 0) {
      state.currentPlayer = player; // Opponent must pass
      state.lastNote = `${next === 0 ? 'Blue (P1)' : 'Red (P2)'} had no legal moves and passed!`;
      events.push({ type: 'pass', player: next });
    } else {
      // Neither player has legal moves -> Game Over
      const [c0, c1] = countDiscs(state.board);
      if (c0 === c1) {
        state.phase = 'draw';
        state.winner = 'draw';
        events.push({ type: 'draw' });
      } else {
        state.phase = 'won';
        state.winner = c0 > c1 ? 0 : 1;
        events.push({ type: 'win', winner: state.winner });
      }
    }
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
  const [c0, c1] = countDiscs(state.board);
  const valid = getValidMoves(state.board, state.currentPlayer).length;
  return {
    blueDiscs: c0,
    redDiscs: c1,
    legalMovesAvailable: valid,
    movesPlayed: state.moveCount,
    phase: state.phase,
  };
}
