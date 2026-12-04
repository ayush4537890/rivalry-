// client/src/bots/othelloBot.js — Othello Corner-Weight & Mobility Bot
import { getValidMoves } from '../engines/othello.js';

const WEIGHTS = [
  [100, -20, 10, 5, 5, 10, -20, 100],
  [-20, -50, -2, -2, -2, -2, -50, -20],
  [10, -2, 5, 1, 1, 5, -2, 10],
  [5, -2, 1, 0, 0, 1, -2, 5],
  [5, -2, 1, 0, 0, 1, -2, 5],
  [10, -2, 5, 1, 1, 5, -2, 10],
  [-20, -50, -2, -2, -2, -2, -50, -20],
  [100, -20, 10, 5, 5, 10, -20, 100],
];

export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const moves = getValidMoves(state.board, state.currentPlayer);
  if (moves.length === 0) return null;

  if (difficulty === 'easy') {
    const m = moves[Math.floor(Math.random() * moves.length)];
    return { type: 'place', row: m.row, col: m.col };
  }

  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const posWeight = WEIGHTS[m.row][m.col];
    const flipBonus = m.flips.length * 2;
    const score = posWeight + flipBonus + (difficulty === 'medium' ? Math.random() * 10 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return { type: 'place', row: best.row, col: best.col };
}
