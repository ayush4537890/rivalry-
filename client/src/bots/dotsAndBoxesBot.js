// client/src/bots/dotsAndBoxesBot.js — Dots & Boxes Bot (Claims 3-sided boxes first)
export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const n = state.size;
  const lines = [];

  for (let r = 0; r <= n; r++) {
    for (let c = 0; c < n; c++) {
      if (state.hLines[r][c] === null) lines.push({ kind: 'h', row: r, col: c });
    }
  }
  for (let r = 0; r < n; r++) {
    for (let c = 0; c <= n; c++) {
      if (state.vLines[r][c] === null) lines.push({ kind: 'v', row: r, col: c });
    }
  }
  if (lines.length === 0) return null;

  if (difficulty === 'easy') {
    const m = lines[Math.floor(Math.random() * lines.length)];
    return { type: 'line', ...m };
  }

  // Count sides around each box
  const countSides = (r, c) =>
    (state.hLines[r][c] !== null ? 1 : 0) +
    (state.hLines[r + 1][c] !== null ? 1 : 0) +
    (state.vLines[r][c] !== null ? 1 : 0) +
    (state.vLines[r][c + 1] !== null ? 1 : 0);

  const adjacentBoxes = (m) => {
    const adj = [];
    if (m.kind === 'h') {
      if (m.row > 0) adj.push([m.row - 1, m.col]);
      if (m.row < n) adj.push([m.row, m.col]);
    } else {
      if (m.col > 0) adj.push([m.row, m.col - 1]);
      if (m.col < n) adj.push([m.row, m.col]);
    }
    return adj;
  };

  // 1. Take any line that completes a 3-sided box
  for (const m of lines) {
    if (adjacentBoxes(m).some(([r, c]) => countSides(r, c) === 3)) {
      return { type: 'line', ...m };
    }
  }

  // 2. Avoid giving away a 2-sided box if safe moves exist
  const safe = lines.filter((m) => adjacentBoxes(m).every(([r, c]) => countSides(r, c) < 2));
  const pool = safe.length > 0 ? safe : lines;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return { type: 'line', ...pick };
}
