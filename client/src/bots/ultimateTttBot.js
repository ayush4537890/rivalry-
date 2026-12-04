// client/src/bots/ultimateTttBot.js — Ultimate Tic-Tac-Toe Bot
export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;

  const allowedBoards =
    state.activeBoard !== null
      ? [state.activeBoard]
      : state.miniWinners.map((w, i) => (w === null ? i : -1)).filter((i) => i !== -1);

  const moves = [];
  for (const b of allowedBoards) {
    for (let c = 0; c < 9; c++) {
      if (state.boards[b][c] === null) moves.push({ boardIdx: b, cellIdx: c });
    }
  }
  if (moves.length === 0) return null;

  if (difficulty !== 'easy') {
    // Prefer center cell (4) or avoid sending opponent to a Free Move board
    const nonFree = moves.filter((m) => state.miniWinners[m.cellIdx] === null);
    const pool = nonFree.length > 0 ? nonFree : moves;
    const center = pool.find((m) => m.cellIdx === 4);
    if (center && Math.random() < 0.6) return { type: 'move', ...center };
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { type: 'move', ...pick };
  }

  const pick = moves[Math.floor(Math.random() * moves.length)];
  return { type: 'move', ...pick };
}
