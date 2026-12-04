// client/src/bots/battleshipBot.js — Battleship Target-Hunt Bot
export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const me = state.currentPlayer;
  const myShots = state.shots[me];
  const size = state.size;
  const open = [];
  const huntTargets = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (myShots[r][c] === null) {
        open.push({ row: r, col: c });
        // Check adjacent hits for hunt mode
        const adjHit = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dr, dc]) => {
          const nr = r + dr;
          const nc = c + dc;
          return nr >= 0 && nr < size && nc >= 0 && nc < size && myShots[nr][nc] === 'hit';
        });
        if (adjHit) huntTargets.push({ row: r, col: c });
      }
    }
  }
  if (open.length === 0) return null;

  if (difficulty !== 'easy' && huntTargets.length > 0) {
    const pick = huntTargets[Math.floor(Math.random() * huntTargets.length)];
    return { type: 'fire', row: pick.row, col: pick.col };
  }
  const pick = open[Math.floor(Math.random() * open.length)];
  return { type: 'fire', row: pick.row, col: pick.col };
}
