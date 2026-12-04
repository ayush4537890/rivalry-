// client/src/bots/snakesLaddersBot.js
export function getMove(state) {
  if (!state || state.phase !== 'playing') return null;
  return { type: 'roll' };
}
