// client/src/bots/nimBot.js — Nim Battle AI (Sprague-Grundy Bitwise XOR)
export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;

  const nonEmpty = [];
  for (let i = 0; i < state.piles.length; i++) {
    if (state.piles[i] > 0) nonEmpty.push(i);
  }
  if (nonEmpty.length === 0) return null;

  // Easy: completely random pile & count
  if (difficulty === 'easy') {
    const pile = nonEmpty[Math.floor(Math.random() * nonEmpty.length)];
    const count = 1 + Math.floor(Math.random() * state.piles[pile]);
    return { type: 'take', pile, count };
  }

  // Optimal XOR calculation
  const xorSum = state.piles.reduce((acc, v) => acc ^ v, 0);

  if (difficulty === 'medium' && Math.random() < 0.45 && nonEmpty.length > 1) {
    const pile = nonEmpty[Math.floor(Math.random() * nonEmpty.length)];
    const count = 1 + Math.floor(Math.random() * state.piles[pile]);
    return { type: 'take', pile, count };
  }

  // Hard (or Medium optimal): leave xorSum === 0 if possible
  if (xorSum !== 0) {
    for (let i = 0; i < state.piles.length; i++) {
      const target = state.piles[i] ^ xorSum;
      if (target < state.piles[i]) {
        return { type: 'take', pile: i, count: state.piles[i] - target };
      }
    }
  }

  // Losing position (xorSum === 0): take 1 from largest pile to delay
  let bestPile = nonEmpty[0];
  for (const idx of nonEmpty) {
    if (state.piles[idx] > state.piles[bestPile]) bestPile = idx;
  }
  return { type: 'take', pile: bestPile, count: 1 };
}
