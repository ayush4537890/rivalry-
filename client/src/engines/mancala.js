// client/src/engines/mancala.js — Mancala (Kalah Rules: Capture & End-Sweep)
import { createRandom } from '../core/random.js';

// Pits: 0..5 (P0), 6 (P0 Store), 7..12 (P1), 13 (P1 Store)
export function create(seed = 1) {
  const rng = createRandom(seed);
  const pits = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0];
  return {
    pits,
    currentPlayer: 0,
    moveCount: 0,
    lastNote: null,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'sow') {
    return { ...state, events };
  }

  const player = state.currentPlayer;
  const pitIdx = action.pit; // Expected 0..5 for P0, 7..12 for P1
  const minPit = player === 0 ? 0 : 7;
  const maxPit = player === 0 ? 5 : 12;
  const ownStore = player === 0 ? 6 : 13;
  const oppStore = player === 0 ? 13 : 6;

  if (typeof pitIdx !== 'number' || pitIdx < minPit || pitIdx > maxPit || state.pits[pitIdx] === 0) {
    return { ...state, events };
  }

  let seeds = state.pits[pitIdx];
  state.pits[pitIdx] = 0;
  let idx = pitIdx;

  while (seeds > 0) {
    idx = (idx + 1) % 14;
    if (idx === oppStore) continue; // Skip opponent's store
    state.pits[idx] += 1;
    seeds -= 1;
  }

  state.moveCount += 1;
  state.lastNote = null;

  // Empty pit capture check: landed in own pit, was empty before (now 1), opposite > 0
  if (idx >= minPit && idx <= maxPit && state.pits[idx] === 1) {
    const opposite = 12 - idx;
    if (state.pits[opposite] > 0) {
      const captured = state.pits[opposite] + 1;
      state.pits[opposite] = 0;
      state.pits[idx] = 0;
      state.pits[ownStore] += captured;
      state.lastNote = `Captured ${captured} seeds!`;
    }
  }

  // Check if either side is completely empty
  const p0Empty = state.pits.slice(0, 6).every((v) => v === 0);
  const p1Empty = state.pits.slice(7, 13).every((v) => v === 0);

  if (p0Empty || p1Empty) {
    // Sweep remaining seeds into respective owner's store
    for (let i = 0; i < 6; i++) {
      state.pits[6] += state.pits[i];
      state.pits[i] = 0;
    }
    for (let i = 7; i < 13; i++) {
      state.pits[13] += state.pits[i];
      state.pits[i] = 0;
    }

    if (state.pits[6] === state.pits[13]) {
      state.phase = 'draw';
      state.winner = 'draw';
      events.push({ type: 'draw' });
    } else {
      state.phase = 'won';
      state.winner = state.pits[6] > state.pits[13] ? 0 : 1;
      events.push({ type: 'win', winner: state.winner });
    }
    return { ...state, events };
  }

  // Extra turn if last seed landed in own store
  if (idx === ownStore) {
    state.lastNote = (state.lastNote ? state.lastNote + ' ' : '') + 'Extra turn!';
  } else {
    state.currentPlayer = 1 - player;
  }

  events.push({ type: 'sow', pit: pitIdx, lastIdx: idx });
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
    blueStore: state.pits[6],
    redStore: state.pits[13],
    totalSeedsOnBoard: state.pits.reduce((a, b) => a + b, 0),
    movesPlayed: state.moveCount,
    phase: state.phase,
  };
}
