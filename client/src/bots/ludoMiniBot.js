// client/src/bots/ludoMiniBot.js
export function getMove(state) {
  if (!state || state.phase !== 'playing') return null;
  if (!state.awaitingTokenChoice) return { type: 'roll' };

  const player = state.currentPlayer;
  const roll = state.lastRoll;
  const movable = state.tokens[player]
    .map((p, idx) => ((p === -1 && roll === 6) || (p >= 0 && p + roll <= 24) ? idx : -1))
    .filter((i) => i !== -1);

  if (movable.length === 0) return null;
  return { type: 'move-token', tokenIdx: movable[0] };
}
