// client/src/bots/chompBot.js — Chomp Bot (Avoids Poison Square Unless Forced)
export function getMove(state) {
  if (!state || state.phase !== 'playing') return null;
  const safe = [];
  let poisonAvailable = false;

  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      if (state.grid[r][c]) {
        if (r === state.rows - 1 && c === 0) poisonAvailable = true;
        else safe.push({ row: r, col: c });
      }
    }
  }

  if (safe.length > 0) {
    const pick = safe[Math.floor(Math.random() * safe.length)];
    return { type: 'bite', row: pick.row, col: pick.col };
  }
  if (poisonAvailable) {
    return { type: 'bite', row: state.rows - 1, col: 0 };
  }
  return null;
}
