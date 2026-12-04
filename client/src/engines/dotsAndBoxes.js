// client/src/engines/dotsAndBoxes.js — Dots & Boxes (4x4 boxes / 5x5 dots)
import { createRandom } from '../core/random.js';

const BOXES = 4; // 4x4 boxes = 5x5 dots

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    size: BOXES,
    hLines: Array.from({ length: BOXES + 1 }, () => Array(BOXES).fill(null)),
    vLines: Array.from({ length: BOXES }, () => Array(BOXES + 1).fill(null)),
    boxes: Array.from({ length: BOXES }, () => Array(BOXES).fill(null)),
    scores: [0, 0],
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
  if (state.phase !== 'playing' || !action || action.type !== 'line') {
    return { ...state, events };
  }

  const { kind, row, col } = action; // kind: 'h' | 'v'
  const player = state.currentPlayer;

  if (kind === 'h') {
    if (row < 0 || row > BOXES || col < 0 || col >= BOXES || state.hLines[row][col] !== null) {
      return { ...state, events };
    }
    state.hLines[row][col] = player;
  } else if (kind === 'v') {
    if (row < 0 || row >= BOXES || col < 0 || col > BOXES || state.vLines[row][col] !== null) {
      return { ...state, events };
    }
    state.vLines[row][col] = player;
  } else {
    return { ...state, events };
  }

  state.moveCount += 1;
  let claimed = 0;

  // Check all boxes to see if any newly completed
  for (let r = 0; r < BOXES; r++) {
    for (let c = 0; c < BOXES; c++) {
      if (
        state.boxes[r][c] === null &&
        state.hLines[r][c] !== null &&
        state.hLines[r + 1][c] !== null &&
        state.vLines[r][c] !== null &&
        state.vLines[r][c + 1] !== null
      ) {
        state.boxes[r][c] = player;
        state.scores[player] += 1;
        claimed += 1;
      }
    }
  }

  events.push({ type: 'line', kind, row, col, claimed });

  const totalClaimed = state.scores[0] + state.scores[1];
  if (totalClaimed === BOXES * BOXES) {
    if (state.scores[0] === state.scores[1]) {
      state.phase = 'draw';
      state.winner = 'draw';
      events.push({ type: 'draw' });
    } else {
      state.phase = 'won';
      state.winner = state.scores[0] > state.scores[1] ? 0 : 1;
      events.push({ type: 'win', winner: state.winner });
    }
  } else if (claimed === 0) {
    // Only switch turn if no box was closed; closing 1 or 2 boxes grants 1 extra turn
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
    gridBoxes: `${BOXES}x${BOXES}`,
    blueBoxes: state.scores[0],
    redBoxes: state.scores[1],
    movesPlayed: state.moveCount,
    phase: state.phase,
  };
}
