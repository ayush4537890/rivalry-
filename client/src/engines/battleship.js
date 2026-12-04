// client/src/engines/battleship.js — Mini 6x6 Battleship Engine
import { createRandom } from '../core/random.js';

const SIZE = 6;
const SHIP_LENGTHS = [3, 2, 2]; // 7 total ship segments per player

function placeShips(rng) {
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  for (const len of SHIP_LENGTHS) {
    let placed = false;
    for (let attempt = 0; attempt < 100 && !placed; attempt++) {
      const horiz = rng.int(2) === 0;
      const r = rng.int(horiz ? SIZE : SIZE - len + 1);
      const c = rng.int(horiz ? SIZE - len + 1 : SIZE);
      let ok = true;
      for (let k = 0; k < len; k++) {
        if (grid[horiz ? r : r + k][horiz ? c + k : c] !== 0) ok = false;
      }
      if (ok) {
        for (let k = 0; k < len; k++) {
          grid[horiz ? r : r + k][horiz ? c + k : c] = 1;
        }
        placed = true;
      }
    }
  }
  return grid;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    size: SIZE,
    ships: [placeShips(rng), placeShips(rng)], // ships[0] belongs to P1, ships[1] to P2
    shots: [
      Array.from({ length: SIZE }, () => Array(SIZE).fill(null)), // P1 shots at P2
      Array.from({ length: SIZE }, () => Array(SIZE).fill(null)), // P2 shots at P1
    ],
    hits: [0, 0],
    totalShipCells: SHIP_LENGTHS.reduce((a, b) => a + b, 0),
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
  const { row, col } = action;
  const player = state.currentPlayer;
  const target = 1 - player;

  if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return { ...state, events };
  if (state.shots[player][row][col] !== null) return { ...state, events }; // Already fired here

  const isHit = state.ships[target][row][col] === 1;
  state.shots[player][row][col] = isHit ? 'hit' : 'miss';
  state.moveCount += 1;
  if (isHit) state.hits[player] += 1;

  events.push({ type: 'fire', row, col, hit: isHit });

  if (state.hits[player] >= state.totalShipCells) {
    state.phase = 'won';
    state.winner = player;
    events.push({ type: 'win', winner: player });
  } else if (!isHit) {
    state.currentPlayer = target;
  }
  // Hit grants another shot!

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
    gridSize: `${SIZE}x${SIZE}`,
    blueHits: `${state.hits[0]} / ${state.totalShipCells}`,
    redHits: `${state.hits[1]} / ${state.totalShipCells}`,
    shotsFired: state.moveCount,
    phase: state.phase,
  };
}
