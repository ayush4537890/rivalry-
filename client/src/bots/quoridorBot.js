// client/src/bots/quoridorBot.js — Quoridor BFS Shortest-Path Bot
import { getLegalPawnMoves, hasEdgeBlocked } from '../engines/quoridor.js';
import { Queue } from '../dsa/structures.js';

function firstStepBFS(state, player) {
  const size = state.size;
  const start = state.pawns[player];
  const goalRow = player === 0 ? 0 : size - 1;
  const legalFirst = getLegalPawnMoves(state, player);
  if (legalFirst.length === 0) return null;

  // Immediate win check
  for (const [nr, nc] of legalFirst) {
    if (nr === goalRow) return [nr, nc];
  }

  // BFS from each legal first step to find shortest distance to goalRow
  let bestMove = legalFirst[0];
  let bestDist = Infinity;

  for (const first of legalFirst) {
    const q = new Queue();
    const visited = Array.from({ length: size }, () => Array(size).fill(false));
    q.enqueue([first[0], first[1], 1]);
    visited[start[0]][start[1]] = true;
    visited[first[0]][first[1]] = true;

    while (q.size > 0) {
      const [r, c, d] = q.dequeue();
      if (r === goalRow) {
        if (d < bestDist) {
          bestDist = d;
          bestMove = first;
        }
        break;
      }
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (
          nr >= 0 &&
          nr < size &&
          nc >= 0 &&
          nc < size &&
          !visited[nr][nc] &&
          !hasEdgeBlocked(state.hWalls, state.vWalls, r, c, nr, nc)
        ) {
          visited[nr][nc] = true;
          q.enqueue([nr, nc, d + 1]);
        }
      }
    }
  }

  return bestMove;
}

export function getMove(state) {
  if (!state || state.phase !== 'playing') return null;
  const step = firstStepBFS(state, state.currentPlayer);
  return step ? { type: 'pawn', row: step[0], col: step[1] } : null;
}
