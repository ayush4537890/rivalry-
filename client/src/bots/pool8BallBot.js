// client/src/bots/pool8BallBot.js — 8-Ball Pool AI (Ghost-Ball Pocket Alignment)
import { BALL_R, POCKETS } from '../engines/pool8Ball.js';

export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const p = state.currentPlayer;
  const ownKind = p === 0 ? 'solid' : 'stripe';
  const cue = state.balls.find((b) => b.id === 0);
  if (!cue) return null;

  const ownBalls = state.balls.filter((b) => b.kind === ownKind && !b.pocketed);
  const targets = ownBalls.length > 0 ? ownBalls : state.balls.filter((b) => b.id === 8 && !b.pocketed);
  if (targets.length === 0) return null;

  let best = null;
  let bestScore = -Infinity;

  for (const t of targets) {
    for (const [px, py] of POCKETS) {
      const dxTP = px - t.x;
      const dyTP = py - t.y;
      const distTP = Math.hypot(dxTP, dyTP) || 1;

      const gx = t.x - (dxTP / distTP) * (BALL_R * 2);
      const gy = t.y - (dyTP / distTP) * (BALL_R * 2);

      const dxCG = gx - cue.x;
      const dyCG = gy - cue.y;
      const distCG = Math.hypot(dxCG, dyCG) || 1;

      const align = (dxCG * dxTP + dyCG * dyTP) / (distCG * distTP);
      if (align < 0.2) continue;

      const score = align * 60 - (distTP + distCG) * 0.04;
      if (score > bestScore) {
        bestScore = score;
        best = {
          angle: Math.atan2(dyCG, dxCG),
          power: Math.min(0.95, Math.max(0.5, (distCG + distTP) / 420)),
        };
      }
    }
  }

  if (!best) {
    const t = targets[0];
    best = { angle: Math.atan2(t.y - cue.y, t.x - cue.x), power: 0.78 };
  }

  const jitter = difficulty === 'easy' ? 0.16 : difficulty === 'medium' ? 0.055 : 0.015;
  return {
    type: 'shoot',
    angle: best.angle + (Math.random() - 0.5) * jitter,
    power: best.power,
  };
}
