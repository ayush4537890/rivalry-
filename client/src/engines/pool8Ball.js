// client/src/engines/pool8Ball.js — 8-Ball Pool Mini (1v1 Deterministic Billiards Physics)
import { createRandom } from '../core/random.js';

export const TABLE_W = 480;
export const TABLE_H = 260;
export const RAIL = 22;
export const BALL_R = 10;
export const POCKET_R = 17;
export const POCKETS = [
  [26, 26],
  [240, 22],
  [454, 26],
  [26, 234],
  [240, 238],
  [454, 234],
];

function createRack() {
  const balls = [{ id: 0, kind: 'cue', x: 125, y: 130, pocketed: false }];
  // Compact 9-ball diamond/triangle rack: 4 solids (P0), 4 stripes (P1), 1 8-ball
  const positions = [
    [325, 130, 1, 'solid'],
    [344, 118, 9, 'stripe'],
    [344, 142, 2, 'solid'],
    [363, 106, 10, 'stripe'],
    [363, 130, 8, 'eight'],
    [363, 154, 3, 'solid'],
    [382, 118, 4, 'solid'],
    [382, 142, 11, 'stripe'],
    [401, 130, 12, 'stripe'],
  ];
  for (const [x, y, id, kind] of positions) {
    balls.push({ id, kind, x, y, pocketed: false });
  }
  return balls;
}

function findCueRespawn(balls) {
  const candidates = [[125, 130], [100, 130], [150, 130], [125, 95], [125, 165]];
  for (const [cx, cy] of candidates) {
    const clear = balls.every((b) => b.id === 0 || b.pocketed || Math.hypot(b.x - cx, b.y - cy) >= BALL_R * 2 + 2);
    if (clear) return [cx, cy];
  }
  return [125, 130];
}

function simulateShot(balls, angle, power) {
  const clampedPower = Math.max(0.25, Math.min(1, Number(power) || 0.75));
  const speed = 6 + clampedPower * 13;

  const bodies = balls
    .filter((b) => !b.pocketed)
    .map((b) => ({
      ...b,
      vx: b.id === 0 ? Math.cos(angle) * speed : 0,
      vy: b.id === 0 ? Math.sin(angle) * speed : 0,
    }));

  const pocketedThisShot = [];
  const frames = [];

  for (let step = 0; step < 240; step++) {
    for (let sub = 0; sub < 2; sub++) {
      for (const b of bodies) {
        if (b.pocketed) continue;
        b.x += b.vx * 0.5;
        b.y += b.vy * 0.5;

        const minX = RAIL + BALL_R;
        const maxX = TABLE_W - RAIL - BALL_R;
        const minY = RAIL + BALL_R;
        const maxY = TABLE_H - RAIL - BALL_R;

        // Check pocket capture before rail rebound
        let inPocket = false;
        for (const [px, py] of POCKETS) {
          if (Math.hypot(b.x - px, b.y - py) < POCKET_R) {
            b.pocketed = true;
            b.vx = 0;
            b.vy = 0;
            pocketedThisShot.push(b);
            inPocket = true;
            break;
          }
        }
        if (inPocket) continue;

        if (b.x < minX) { b.x = minX; b.vx = Math.abs(b.vx) * 0.88; }
        if (b.x > maxX) { b.x = maxX; b.vx = -Math.abs(b.vx) * 0.88; }
        if (b.y < minY) { b.y = minY; b.vy = Math.abs(b.vy) * 0.88; }
        if (b.y > maxY) { b.y = maxY; b.vy = -Math.abs(b.vy) * 0.88; }
      }

      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        if (a.pocketed) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          if (b.pocketed) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = BALL_R * 2;
          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;
            a.x -= nx * overlap * 0.5;
            a.y -= ny * overlap * 0.5;
            b.x += nx * overlap * 0.5;
            b.y += ny * overlap * 0.5;

            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const vn = dvx * nx + dvy * ny;
            if (vn > 0) {
              const imp = vn * 0.96;
              a.vx -= imp * nx;
              a.vy -= imp * ny;
              b.vx += imp * nx;
              b.vy += imp * ny;
            }
          }
        }
      }
    }

    let moving = false;
    for (const b of bodies) {
      if (b.pocketed) continue;
      b.vx *= 0.972;
      b.vy *= 0.972;
      if (Math.hypot(b.vx, b.vy) < 0.08) {
        b.vx = 0;
        b.vy = 0;
      } else {
        moving = true;
      }
    }

    if (step % 2 === 0 || !moving) {
      frames.push(
        bodies
          .filter((b) => !b.pocketed)
          .map((b) => ({ id: b.id, kind: b.kind, x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10 }))
      );
    }

    if (!moving) break;
  }

  const nextBalls = balls.map((orig) => {
    const updated = bodies.find((b) => b.id === orig.id);
    if (!updated) return orig;
    return { ...orig, x: updated.x, y: updated.y, pocketed: updated.pocketed };
  });

  return { nextBalls, pocketedThisShot, frames };
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    balls: createRack(),
    currentPlayer: 0, // 0 = Blue Solids (1-4), 1 = Red Stripes (9-12)
    shotCount: 0,
    lastNote: 'Blue shoots Solids • Red shoots Stripes • Sink 8-Ball last!',
    lastShotFrames: [],
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'shoot') {
    return { ...state, events };
  }

  const p = state.currentPlayer;
  const ownKind = p === 0 ? 'solid' : 'stripe';
  const remainingOwnBefore = state.balls.filter((b) => b.kind === ownKind && !b.pocketed).length;

  const sim = simulateShot(state.balls, Number(action.angle) || 0, action.power ?? 0.8);
  const nextBalls = sim.nextBalls.map((b) => ({ ...b }));

  const scratched = sim.pocketedThisShot.some((b) => b.id === 0);
  const sunkEight = sim.pocketedThisShot.some((b) => b.id === 8);
  const sunkOwn = sim.pocketedThisShot.some((b) => b.kind === ownKind);

  if (scratched) {
    const cue = nextBalls.find((b) => b.id === 0);
    const [rx, ry] = findCueRespawn(nextBalls);
    cue.pocketed = false;
    cue.x = rx;
    cue.y = ry;
  }

  let phase = 'playing';
  let winner = null;
  let nextPlayer = !scratched && sunkOwn ? p : 1 - p;
  let lastNote = scratched
    ? 'Cue ball scratch! Ball respawns & turn passes.'
    : sunkOwn
    ? `${p === 0 ? 'Blue' : 'Red'} potted a ball! Shoot again.`
    : 'Turn passes.';

  if (sunkEight) {
    const clearedGroupBeforeEight = remainingOwnBefore === 0;
    if (clearedGroupBeforeEight && !scratched) {
      phase = 'won';
      winner = p;
      lastNote = `🎱 Clean 8-Ball pocket! ${p === 0 ? 'Blue' : 'Red'} WINS!`;
    } else {
      phase = 'won';
      winner = 1 - p;
      lastNote = scratched ? '🎱 Scratch on the 8-Ball! Opponent wins.' : '🎱 Early 8-Ball foul! Opponent wins.';
    }
    events.push({ type: 'win', winner });
  } else {
    events.push({ type: 'move' });
  }

  return {
    ...state,
    balls: nextBalls,
    currentPlayer: phase === 'playing' ? nextPlayer : p,
    shotCount: state.shotCount + 1,
    lastNote,
    lastShotFrames: sim.frames,
    phase,
    winner,
    events,
  };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    currentPlayer: state.currentPlayer,
    solidsLeft: state.balls.filter((b) => b.kind === 'solid' && !b.pocketed).length,
    stripesLeft: state.balls.filter((b) => b.kind === 'stripe' && !b.pocketed).length,
  };
}

export function inspect(state) {
  return {
    turn: state.currentPlayer === 0 ? 'Blue (Solids)' : 'Red (Stripes)',
    solidsLeft: state.balls.filter((b) => b.kind === 'solid' && !b.pocketed).length,
    stripesLeft: state.balls.filter((b) => b.kind === 'stripe' && !b.pocketed).length,
    shots: state.shotCount,
  };
}
