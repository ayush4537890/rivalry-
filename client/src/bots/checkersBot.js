// client/src/bots/checkersBot.js — Checkers Bot (Captures & King Promotion)
import { getLegalMoves } from '../engines/checkers.js';

export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const moves = getLegalMoves(state.board, state.currentPlayer);
  if (moves.length === 0) return null;

  if (difficulty === 'easy') {
    const m = moves[Math.floor(Math.random() * moves.length)];
    return { type: 'move', from: m.from, to: m.to };
  }

  // Prefer captures or king promotions
  const scored = moves.map((m) => {
    let score = m.cap ? 20 : 0;
    if ((state.currentPlayer === 1 && m.to[0] === 7) || (state.currentPlayer === 0 && m.to[0] === 0)) {
      score += 10;
    }
    return { m, score: score + Math.random() * 4 };
  });
  scored.sort((a, b) => b.score - a.score);
  return { type: 'move', from: scored[0].m.from, to: scored[0].m.to };
}
