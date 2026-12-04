// client/src/engines/snakesLadders.js — Snakes & Ladders (Seeded 10x10 Race)
import { createRandom } from '../core/random.js';

const LADDERS = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 };
const SNAKES = { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 };

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    positions: [1, 1],
    lastRoll: null,
    lastNote: 'Roll the dice to start climbing!',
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
  if (state.phase !== 'playing' || !action || action.type !== 'roll') {
    return { ...state, events };
  }

  const player = state.currentPlayer;
  const roll = 1 + state.rng.int(6);
  state.lastRoll = roll;
  state.moveCount += 1;

  let pos = state.positions[player] + roll;
  let note = `${player === 0 ? 'Blue' : 'Red'} rolled ${roll}`;

  if (pos > 100) {
    pos = state.positions[player]; // Exact roll required to hit 100
    note += ` (Need exact roll to reach 100!)`;
  } else {
    if (LADDERS[pos]) {
      note += ` -> Ladder up ${pos} ➔ ${LADDERS[pos]}! 🪜`;
      pos = LADDERS[pos];
    } else if (SNAKES[pos]) {
      note += ` -> Snake bite ${pos} ➔ ${SNAKES[pos]}! 🐍`;
      pos = SNAKES[pos];
    } else {
      note += ` -> Landed on ${pos}.`;
    }
  }

  state.positions[player] = pos;
  state.lastNote = note;
  events.push({ type: 'roll', roll, pos, player });

  if (pos === 100) {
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
    bluePosition: `${state.positions[0]} / 100`,
    redPosition: `${state.positions[1]} / 100`,
    lastRoll: state.lastRoll || '-',
    turnsPlayed: state.moveCount,
    phase: state.phase,
  };
}
