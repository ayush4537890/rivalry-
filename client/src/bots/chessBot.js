// client/src/bots/chessBot.js — Chess AI (Alpha-Beta Minimax + Piece-Square Tables)
import {
  applyBoardMove,
  getLegalMovesForBoard,
  isInCheck,
  pieceOwner,
} from '../engines/chess.js';

const VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

const CENTER_BONUS = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [5, 10, 18, 22, 22, 18, 10, 5],
  [0, 5, 15, 25, 25, 15, 5, 0],
  [0, 5, 15, 25, 25, 15, 5, 0],
  [5, 10, 18, 22, 22, 18, 10, 5],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

function evaluateBoard(board, aiPlayer) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const owner = pieceOwner(p);
      const t = p.toLowerCase();
      let val = VALUES[t] || 0;
      if (t !== 'k' && t !== 'r') val += CENTER_BONUS[r][c];
      if (t === 'p') {
        const adv = owner === 0 ? 6 - r : r - 1;
        val += adv * 6;
      }
      score += owner === aiPlayer ? val : -val;
    }
  }
  return score;
}

function orderMoves(board, moves) {
  return [...moves].sort((a, b) => {
    const capA = board[a.to[0]][a.to[1]] ? VALUES[board[a.to[0]][a.to[1]].toLowerCase()] || 0 : 0;
    const capB = board[b.to[0]][b.to[1]] ? VALUES[board[b.to[0]][b.to[1]].toLowerCase()] || 0 : 0;
    const promoA = a.promotion === 'q' ? 800 : 0;
    const promoB = b.promotion === 'q' ? 800 : 0;
    return capB + promoB - (capA + promoA);
  });
}

function alphabeta(board, castling, epTarget, player, aiPlayer, depth, alpha, beta, maximizing) {
  const moves = getLegalMovesForBoard(board, castling, epTarget, player);
  if (moves.length === 0) {
    if (isInCheck(board, player)) {
      return player === aiPlayer ? -50000 - depth : 50000 + depth;
    }
    return 0;
  }
  if (depth === 0) {
    return evaluateBoard(board, aiPlayer);
  }

  const ordered = orderMoves(board, moves);

  if (maximizing) {
    let best = -Infinity;
    for (const m of ordered) {
      if (m.promotion && m.promotion !== 'q' && m.promotion !== 'n') continue;
      const res = applyBoardMove(board, castling, epTarget, m);
      const val = alphabeta(res.board, res.castling, res.epTarget, 1 - player, aiPlayer, depth - 1, alpha, beta, false);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of ordered) {
      if (m.promotion && m.promotion !== 'q' && m.promotion !== 'n') continue;
      const res = applyBoardMove(board, castling, epTarget, m);
      const val = alphabeta(res.board, res.castling, res.epTarget, 1 - player, aiPlayer, depth - 1, alpha, beta, true);
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const aiPlayer = state.currentPlayer;
  const moves = getLegalMovesForBoard(state.board, state.castling, state.epTarget, aiPlayer);
  if (moves.length === 0) return null;

  if (difficulty === 'easy') {
    const captures = moves.filter((m) => state.board[m.to[0]][m.to[1]]);
    const pool = captures.length > 0 && Math.random() < 0.65 ? captures : moves;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { type: 'move', from: pick.from, to: pick.to, promotion: pick.promotion };
  }

  const depth = difficulty === 'hard' ? 3 : 2;
  const ordered = orderMoves(state.board, moves);
  let bestScore = -Infinity;
  let bestMoves = [];

  for (const m of ordered) {
    if (m.promotion && m.promotion !== 'q' && m.promotion !== 'n') continue;
    const res = applyBoardMove(state.board, state.castling, state.epTarget, m);
    const val = alphabeta(
      res.board,
      res.castling,
      res.epTarget,
      1 - aiPlayer,
      aiPlayer,
      depth - 1,
      -Infinity,
      Infinity,
      false
    );
    if (val > bestScore) {
      bestScore = val;
      bestMoves = [m];
    } else if (val === bestScore) {
      bestMoves.push(m);
    }
  }

  const chosen = bestMoves[Math.floor(Math.random() * bestMoves.length)] || ordered[0];
  return { type: 'move', from: chosen.from, to: chosen.to, promotion: chosen.promotion };
}
