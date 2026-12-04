// client/src/engines/tankArtillery.js — Tank Turn Artillery (Projectile Physics Duel)
import { createRandom } from '../core/random.js';

export function create(seed = 1) {
  const rng = createRandom(seed);
  const wind = -2 + rng.int(5); // -2..+2
  return {
    hp: [100, 100],
    positions: [12, 88], // 0..100 horizontal arena
    wind,
    lastShot: null,
    currentPlayer: 0,
    moveCount: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'fire') {
    return { ...state, events };
  }

  const player = state.currentPlayer;
  const angleDeg = Math.max(5, Math.min(85, Number(action.angle) || 45));
  const power = Math.max(10, Math.min(100, Number(action.power) || 60));
  const rad = (angleDeg * Math.PI) / 180;
  const dir = player === 0 ? 1 : -1;

  // Projectile range formula with wind
  const v = power * 0.36;
  const g = 9.8;
  const range = (v * v * Math.sin(2 * rad)) / g + state.wind * 2;
  const impactX = Math.max(0, Math.min(100, Math.round(state.positions[player] + dir * range)));

  const targetX = state.positions[1 - player];
  const dist = Math.abs(impactX - targetX);
  let damage = 0;
  if (dist <= 4) damage = 45;
  else if (dist <= 9) damage = 25;
  else if (dist <= 14) damage = 10;

  state.hp[1 - player] = Math.max(0, state.hp[1 - player] - damage);
  state.moveCount += 1;
  state.lastShot = { player, angle: angleDeg, power, impactX, damage };
  state.wind = -2 + state.rng.int(5);

  events.push({ type: 'fire', impactX, damage });

  if (state.hp[1 - player] <= 0) {
    state.phase = 'won';
    state.winner = player;
    events.push({ type: 'win', winner: player });
  } else {
    state.currentPlayer = 1 - player;
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    currentPlayer: state.currentPlayer,
    moveCount: state.moveCount,
  };
}

export function inspect(state) {
  return {
    blueHP: `${state.hp[0]}%`,
    redHP: `${state.hp[1]}%`,
    windSpeed: state.wind,
    shotsFired: state.moveCount,
    phase: state.phase,
  };
}
