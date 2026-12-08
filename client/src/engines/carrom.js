// client/src/engines/carrom.js — Carrom Striker (1v1 Deterministic 2D Pocket Physics)
import { createRandom } from '../core/random.js';

export const BOARD_SIZE = 400;
export const BOARD_PAD = 24;
export const POCKET_R = 19;
export const COIN_R = 11;
export const STRIKER_R = 14;
export const POCKETS = [
  [36, 36],
  [364, 36],
  [36, 364],
  [364, 364],
];

function createInitialCoins() {
  const cx = 200;
  const cy = 200;
  const coins = [{ id: 'Q', color: 'queen', x: cx, y: cy, pocketed: false }];

  // Inner ring: 5 alternating coins, outer ring: 5 alternating coins
  const innerR = 24;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    coins.push({
      id: `I${i}`,
      color: i % 2 === 0 ? 'white' : 'black',
      x: cx + Math.cos(a) * innerR,
      y: cy + Math.sin(a) * innerR,
      pocketed: false,
    });
  }
  const outerR = 47;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2 + 0.32;
    coins.push({
      id: `O${i}`,
      color: i % 2 === 1 ? 'white' : 'black',
      x: cx + Math.cos(a) * outerR,
      y: cy + Math.sin(a) * outerR,
      pocketed: false,
    });
  }
  return coins;
}

export function findSafeStrikerX(coins, desiredX, baseY) {
  const clamped = Math.max(92, Math.min(308, desiredX));
  const blocked = (x) =>
    coins.some((c) => !c.pocketed && Math.hypot(c.x - x, c.y - baseY) < COIN_R + STRIKER_R + 2);
  if (!blocked(clamped)) return clamped;
  for (let offset = 6; offset <= 216; offset += 6) {
    if (clamped + offset <= 308 && !blocked(clamped + offset)) return clamped + offset;
    if (clamped - offset >= 92 && !blocked(clamped - offset)) return clamped - offset;
  }
  return clamped;
}

function simulateShot(coins, player, rawX, angle, power) {
  const baseY = player === 0 ? 336 : 64;
  const sx = findSafeStrikerX(coins, rawX, baseY);
  const clampedPower = Math.max(0.25, Math.min(1, Number(power) || 0.7));
  const speed = 6 + clampedPower * 12;

  const bodies = coins
    .filter((c) => !c.pocketed)
    .map((c) => ({ ...c, vx: 0, vy: 0, r: COIN_R, isStriker: false }));

  const striker = {
    id: 'S',
    color: 'striker',
    x: sx,
    y: baseY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: STRIKER_R,
    isStriker: true,
    pocketed: false,
  };
  bodies.push(striker);

  const frames = [];
  const pocketedThisShot = [];

  for (let step = 0; step < 220; step++) {
    // Substeps for crisp non-tunneling collisions
    for (let sub = 0; sub < 2; sub++) {
      for (const b of bodies) {
        if (b.pocketed) continue;
        b.x += b.vx * 0.5;
        b.y += b.vy * 0.5;

        // Wall rebounds
        const minB = BOARD_PAD + b.r;
        const maxB = BOARD_SIZE - BOARD_PAD - b.r;
        if (b.x < minB) { b.x = minB; b.vx = Math.abs(b.vx) * 0.85; }
        if (b.x > maxB) { b.x = maxB; b.vx = -Math.abs(b.vx) * 0.85; }
        if (b.y < minB) { b.y = minB; b.vy = Math.abs(b.vy) * 0.85; }
        if (b.y > maxB) { b.y = maxB; b.vy = -Math.abs(b.vy) * 0.85; }

        // Pocket check
        for (const [px, py] of POCKETS) {
          if (Math.hypot(b.x - px, b.y - py) < POCKET_R) {
            b.pocketed = true;
            b.vx = 0;
            b.vy = 0;
            pocketedThisShot.push(b);
            break;
          }
        }
      }

      // Elastic collisions
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        if (a.pocketed) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          if (b.pocketed) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;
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
              const imp = vn * 0.94;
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
      b.vx *= 0.965;
      b.vy *= 0.965;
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
          .map((b) => ({ id: b.id, color: b.color, x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, r: b.r }))
      );
    }

    if (!moving) break;
  }

  const nextCoins = coins.map((c) => {
    const body = bodies.find((b) => b.id === c.id);
    if (!body) return c;
    return { ...c, x: body.x, y: body.y, pocketed: body.pocketed };
  });

  return { nextCoins, pocketedThisShot, frames };
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    coins: createInitialCoins(),
    currentPlayer: 0, // 0 = Blue (White coins, bottom), 1 = Red (Black coins, top)
    queenOwner: null,
    queenState: 'onBoard', // 'onBoard' | 'pendingCover' | 'covered'
    queenCandidate: null,
    shotCount: 0,
    lastNote: 'Slide striker & aim at your coins!',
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
  const ownColor = p === 0 ? 'white' : 'black';
  const sim = simulateShot(state.coins, p, action.x ?? 200, Number(action.angle) || -Math.PI / 2, action.power ?? 0.75);

  const nextCoins = sim.nextCoins.map((c) => ({ ...c }));
  let strikerFoul = false;
  let pocketedOwn = false;
  let pocketedQueen = false;

  for (const b of sim.pocketedThisShot) {
    if (b.isStriker) strikerFoul = true;
    else if (b.color === ownColor) pocketedOwn = true;
    else if (b.color === 'queen') pocketedQueen = true;
  }

  // On striker foul, return 1 pocketed own coin to the center spot
  if (strikerFoul) {
    const toReturn = nextCoins.find((c) => c.color === ownColor && c.pocketed);
    if (toReturn) {
      toReturn.pocketed = false;
      toReturn.x = 200;
      toReturn.y = 200;
    }
  }

  // Official ICF Queen Cover Rule:
  // Pocketing Queen requires pocketing own coin in the same shot OR immediately on the next cover shot.
  let nextQueenState = state.queenState || 'onBoard';
  let nextQueenOwner = state.queenOwner;
  let nextQueenCandidate = state.queenCandidate;
  let noteSuffix = '';

  const returnQueenToCenter = () => {
    const qCoin = nextCoins.find((c) => c.id === 'Q');
    if (qCoin) {
      qCoin.pocketed = false;
      qCoin.x = 200;
      qCoin.y = 200;
    }
    nextQueenState = 'onBoard';
    nextQueenOwner = null;
    nextQueenCandidate = null;
  };

  if (nextQueenState === 'pendingCover' && nextQueenCandidate === p) {
    if (!strikerFoul && pocketedOwn) {
      nextQueenState = 'covered';
      nextQueenOwner = p;
      nextQueenCandidate = null;
      noteSuffix = ' Queen covered!';
    } else {
      returnQueenToCenter();
      noteSuffix = ' Queen not covered — returned to center.';
    }
  } else if (pocketedQueen) {
    if (!strikerFoul && pocketedOwn) {
      nextQueenState = 'covered';
      nextQueenOwner = p;
      nextQueenCandidate = null;
      noteSuffix = ' Queen pocketed & covered!';
    } else if (!strikerFoul) {
      nextQueenState = 'pendingCover';
      nextQueenCandidate = p;
      noteSuffix = ' Queen pocketed — sink your own coin next to cover!';
    } else {
      returnQueenToCenter();
      noteSuffix = ' Striker foul — Queen returned to center.';
    }
  }

  const whiteLeft = nextCoins.filter((c) => c.color === 'white' && !c.pocketed).length;
  const blackLeft = nextCoins.filter((c) => c.color === 'black' && !c.pocketed).length;

  let phase = 'playing';
  let winner = null;
  let nextPlayer = !strikerFoul && (pocketedOwn || (pocketedQueen && nextQueenState === 'pendingCover')) ? p : 1 - p;
  let lastNote = strikerFoul
    ? `Striker foul! Turn passes.${noteSuffix}`
    : pocketedOwn || pocketedQueen
    ? `${p === 0 ? 'Blue' : 'Red'} scored!${noteSuffix}`
    : `No own coin pocketed — turn passes.${noteSuffix}`;

  if (whiteLeft === 0) {
    phase = 'won';
    winner = 0;
    lastNote = 'Blue cleared all White coins!';
    events.push({ type: 'win', winner: 0 });
  } else if (blackLeft === 0) {
    phase = 'won';
    winner = 1;
    lastNote = 'Red cleared all Black coins!';
    events.push({ type: 'win', winner: 1 });
  } else {
    events.push({ type: 'move' });
  }

  return {
    ...state,
    coins: nextCoins,
    currentPlayer: phase === 'playing' ? nextPlayer : p,
    queenOwner: nextQueenOwner,
    queenState: nextQueenState,
    queenCandidate: nextQueenCandidate,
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
    whiteRemaining: state.coins.filter((c) => c.color === 'white' && !c.pocketed).length,
    blackRemaining: state.coins.filter((c) => c.color === 'black' && !c.pocketed).length,
  };
}

export function inspect(state) {
  return {
    turn: state.currentPlayer === 0 ? 'Blue (White)' : 'Red (Black)',
    whiteLeft: state.coins.filter((c) => c.color === 'white' && !c.pocketed).length,
    blackLeft: state.coins.filter((c) => c.color === 'black' && !c.pocketed).length,
    queenOwner: state.queenOwner,
    shots: state.shotCount,
  };
}
