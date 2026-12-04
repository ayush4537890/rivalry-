// client/src/engines/checkers.js — Checkers / Draughts (8x8 Mandatory Jump & King Promotion)
import { createRandom } from '../core/random.js';

const SIZE = 8;

function initBoard() {
  const b = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  // P1 (Red/0 at bottom rows 5..7) vs P0 (Blue/0 at top? Let's make P0 = Blue at rows 5..7 moving UP, P1 = Red at rows 0..2 moving DOWN)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < SIZE; c++) {
      if ((r + c) % 2 === 1) b[r][c] = { player: 1, king: false };
    }
  }
  for (let r = 5; r < 8; r++) {
    for (let c = 0; c < SIZE; c++) {
      if ((r + c) % 2 === 1) b[r][c] = { player: 0, king: false };
    }
  }
  return b;
}

function getMoveDirs(piece) {
  if (piece.king) return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  return piece.player === 0 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
}

export function getLegalMoves(board, player) {
  const jumps = [];
  const steps = [];

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const p = board[r][c];
      if (!p || p.player !== player) continue;
      for (const [dr, dc] of getMoveDirs(p)) {
        const mr = r + dr;
        const mc = c + dc;
        const jr = r + 2 * dr;
        const jc = c + 2 * dc;
        if (jr >= 0 && jr < SIZE && jc >= 0 && jc < SIZE) {
          if (board[mr][mc] && board[mr][mc].player === 1 - player && board[jr][jc] === null) {
            jumps.push({ from: [r, c], to: [jr, jc], cap: [mr, mc] });
          }
        }
        if (mr >= 0 && mr < SIZE && mc >= 0 && mc < SIZE && board[mr][mc] === null) {
          steps.push({ from: [r, c], to: [mr, mc], cap: null });
        }
      }
    }
  }
  // Mandatory jump rule!
  return jumps.length > 0 ? jumps : steps;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    size: SIZE,
    board: initBoard(),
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
  if (state.phase !== 'playing' || !action || action.type !== 'move') {
    return { ...state, events };
  }

  const { from, to } = action;
  const player = state.currentPlayer;
  const legal = getLegalMoves(state.board, player);
  const matched = legal.find(
    (m) => m.from[0] === from[0] && m.from[1] === from[1] && m.to[0] === to[0] && m.to[1] === to[1]
  );

  if (!matched) return { ...state, events };

  const piece = { ...state.board[from[0]][from[1]] };
  state.board[from[0]][from[1]] = null;
  if (matched.cap) {
    state.board[matched.cap[0]][matched.cap[1]] = null;
  }

  // King promotion
  if ((player === 0 && to[0] === 0) || (player === 1 && to[0] === SIZE - 1)) {
    piece.king = true;
  }
  state.board[to[0]][to[1]] = piece;
  state.moveCount += 1;

  events.push({ type: 'move', from, to, captured: Boolean(matched.cap) });

  // Check if opponent has any legal moves remaining
  const next = 1 - player;
  if (getLegalMoves(state.board, next).length === 0) {
    state.phase = 'won';
    state.winner = player;
    events.push({ type: 'win', winner: player });
  } else {
    state.currentPlayer = next;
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
  let p0 = 0;
  let p1 = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (state.board[r][c]?.player === 0) p0++;
      if (state.board[r][c]?.player === 1) p1++;
    }
  }
  return {
    bluePieces: p0,
    redPieces: p1,
    movesPlayed: state.moveCount,
    legalMovesAvailable: getLegalMoves(state.board, state.currentPlayer).length,
    phase: state.phase,
  };
}
