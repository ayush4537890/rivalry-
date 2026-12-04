// client/src/bots/gomokuBot.js — Gomoku Threat-Aware Bot
export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const size = state.size;
  const me = state.currentPlayer;
  const opp = 1 - me;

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

  const center = Math.floor(size / 2);
  let best = empty[0];
  let bestScore = -Infinity;

  const lineScore = (r, c, p) => {
    let maxRun = 0;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      let run = 0;
      for (let s = 1; s < 5; s++) {
        const nr = r + dr * s;
        const nc = c + dc * s;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && state.board[nr][nc] === p) run++;
        else break;
      }
      for (let s = 1; s < 5; s++) {
        const nr = r - dr * s;
        const nc = c - dc * s;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && state.board[nr][nc] === p) run++;
        else break;
      }
      if (run > maxRun) maxRun = run;
    }
    return maxRun;
  };

  for (const { row, col } of empty) {
    const myRun = lineScore(row, col, me);
    const oppRun = lineScore(row, col, opp);
    let score = myRun * 15 + oppRun * 13 - (Math.abs(row - center) + Math.abs(col - center));
    if (myRun >= 4) score += 1000;
    else if (oppRun >= 4) score += 800;
    if (difficulty === 'medium') score += Math.random() * 6;
    if (score > bestScore) {
      bestScore = score;
      best = { row, col };
    }
  }

  return { type: 'place', row: best.row, col: best.col };
}
