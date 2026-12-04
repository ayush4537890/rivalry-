// client/src/bots/quoridorBot.js — Quoridor Bot
import { apply } from '../engines/quoridor.js';

export function getMove(state) {
  if (!state || state.phase !== 'playing') return null;
  const player = state.currentPlayer;
  const [r, c] = state.pawns[player];
  const goalDir = player === 0 ? -1 : 1;

  // Prefer advancing toward goal row
  const candidates = [
    [r + goalDir, c],
    [r, c - 1],
    [r, c + 1],
    [r - goalDir, c],
  ];

  for (const [nr, nc] of candidates) {
    const clone = {
      ...state,
      pawns: [state.pawns[0].slice(), state.pawns[1].slice()],
      wallsLeft: [...state.wallsLeft],
    };
    const res = apply(clone, { type: 'pawn', row: nr, col: nc });
    if (res.events.length > 0) {
      return { type: 'pawn', row: nr, col: nc };
    }
  }
  return null;
}
