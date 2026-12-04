// client/src/bots/hexBridgeBot.js — Hex Bridge Bot (Neighbor Connectivity Heuristic)
const HEX_DIRS = [
  [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0],
];

export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;

  const size = state.size;
  const me = state.currentPlayer;
  const empty = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (state.board[r][c] === null) empty.push({ row: r, col: c });
    }
  }
  if (empty.length === 0) return null;

  if (difficulty === 'easy') {
    const pick = empty[Math.floor(Math.random() * empty.length)];
    return { type: 'place', row: pick.row, col: pick.col };
  }

  // Score cells by friendly neighbor connections + center proximity + bridge progression
  let best = empty[0];
  let bestScore = -Infinity;
  const center = (size - 1) / 2;

  for (const { row, col } of empty) {
    let score = 0;
    for (const [dr, dc] of HEX_DIRS) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        if (state.board[nr][nc] === me) score += 12;
        else if (state.board[nr][nc] === 1 - me) score += 5; // blocking value
      }
    }
    const distCenter = Math.abs(row - center) + Math.abs(col - center);
    score += (size - distCenter) * 2;
    if (difficulty === 'medium') score += Math.random() * 8;
    if (score > bestScore) {
      bestScore = score;
      best = { row, col };
    }
  }

  return { type: 'place', row: best.row, col: best.col };
}
