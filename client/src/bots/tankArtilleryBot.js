// client/src/bots/tankArtilleryBot.js
export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  // Target distance ~76 units; optimal 45 deg needs v^2/g ~ 76 => v ~ 27.3 => power ~ 76
  const basePower = 76 - state.wind * 1.5;
  const jitter = difficulty === 'hard' ? 3 : difficulty === 'medium' ? 10 : 22;
  const power = Math.round(Math.max(20, Math.min(100, basePower + (Math.random() * 2 - 1) * jitter)));
  const angle = Math.round(40 + Math.random() * 10);
  return { type: 'fire', angle, power };
}
