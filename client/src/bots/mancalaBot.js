// client/src/bots/mancalaBot.js — Mancala Bot (Extra-Turn & Capture Heuristic)
export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const player = state.currentPlayer;
  const minPit = player === 0 ? 0 : 7;
  const maxPit = player === 0 ? 5 : 12;
  const ownStore = player === 0 ? 6 : 13;

  const valid = [];
  for (let i = minPit; i <= maxPit; i++) {
    if (state.pits[i] > 0) valid.push(i);
  }
  if (valid.length === 0) return null;

  if (difficulty === 'easy') {
    return { type: 'sow', pit: valid[Math.floor(Math.random() * valid.length)] };
  }

  // Prefer extra-turn landing in ownStore
  for (const p of valid) {
    if ((p + state.pits[p]) % 14 === ownStore) {
      return { type: 'sow', pit: p };
    }
  }

  // Otherwise pick pit with most seeds or random
  valid.sort((a, b) => state.pits[b] - state.pits[a]);
  return { type: 'sow', pit: valid[0] };
}
