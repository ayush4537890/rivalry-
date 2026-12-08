// client/src/bots/carromBot.js — Carrom Striker AI (Pocket Alignment Aim)
import { findSafeStrikerX, POCKETS } from '../engines/carrom.js';

export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const p = state.currentPlayer;
  const ownColor = p === 0 ? 'white' : 'black';
  const baseY = p === 0 ? 336 : 64;

  const targets = state.coins.filter((c) => !c.pocketed && (c.color === ownColor || c.color === 'queen'));
  if (targets.length === 0) return null;

  let bestShot = null;
  let bestScore = -Infinity;

  for (let x = 110; x <= 290; x += 36) {
    const sx = findSafeStrikerX(state.coins, x, baseY);
    for (const target of targets) {
      for (const [px, py] of POCKETS) {
        const dxTP = px - target.x;
        const dyTP = py - target.y;
        const distTP = Math.hypot(dxTP, dyTP) || 1;
        // Ghost striker contact point behind target coin along pocket vector
        const gx = target.x - (dxTP / distTP) * 23;
        const gy = target.y - (dyTP / distTP) * 23;

        const dxSG = gx - sx;
        const dySG = gy - baseY;
        const distSG = Math.hypot(dxSG, dySG) || 1;

        const alignment = (dxSG * dxTP + dySG * dyTP) / (distSG * distTP);
        if (alignment < 0.25) continue;

        const score = alignment * 50 - (distTP + distSG) * 0.05 + (target.color === 'queen' ? 5 : 10);
        if (score > bestScore) {
          bestScore = score;
          bestShot = {
            x: sx,
            angle: Math.atan2(dySG, dxSG),
            power: Math.min(0.95, Math.max(0.55, (distSG + distTP) / 420)),
          };
        }
      }
    }
  }

  if (!bestShot) {
    const t = targets[0];
    const sx = findSafeStrikerX(state.coins, 200, baseY);
    bestShot = { x: sx, angle: Math.atan2(t.y - baseY, t.x - sx), power: 0.8 };
  }

  const jitter = difficulty === 'easy' ? 0.16 : difficulty === 'medium' ? 0.06 : 0.015;
  return {
    type: 'shoot',
    x: bestShot.x,
    angle: bestShot.angle + (Math.random() - 0.5) * jitter,
    power: bestShot.power,
  };
}
