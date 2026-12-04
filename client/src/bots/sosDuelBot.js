// client/src/bots/sosDuelBot.js — SOS Duel Bot
export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const size = state.size;
  const empty = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (state.board[r][c] === null) empty.push({ row: r, col: c });
    }
  }
  if (empty.length === 0) return null;

  const pick = empty[Math.floor(Math.random() * empty.length)];
  const letter = Math.random() < 0.5 ? 'S' : 'O';
  return { type: 'place', row: pick.row, col: pick.col, letter };
}
