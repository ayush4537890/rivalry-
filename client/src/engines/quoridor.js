// client/src/engines/quoridor.js — Quoridor Mini (7x7 Wall Maze Duel with BFS Path Guard)
import { createRandom } from '../core/random.js';
import { Queue } from '../dsa/structures.js';

const SIZE = 7;

function hasEdgeBlocked(hWalls, vWalls, r, c, nr, nc) {
  if (nr === r - 1) {
    // Moving up across row r-1/r boundary
    return hWalls.some((w) => w.row === r - 1 && (w.col === c || w.col === c - 1));
  }
  if (nr === r + 1) {
    return hWalls.some((w) => w.row === r && (w.col === c || w.col === c - 1));
  }
  if (nc === c - 1) {
    return vWalls.some((w) => w.col === c - 1 && (w.row === r || w.row === r - 1));
  }
  if (nc === c + 1) {
    return vWalls.some((w) => w.col === c && (w.row === r || w.row === r - 1));
  }
  return false;
}

export function canReachGoal(pos, goalRow, hWalls, vWalls) {
  const q = new Queue();
  const visited = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  q.enqueue(pos);
  visited[pos[0]][pos[1]] = true;

  while (q.size > 0) {
    const [r, c] = q.dequeue();
    if (r === goalRow) return true;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr >= 0 &&
        nr < SIZE &&
        nc >= 0 &&
        nc < SIZE &&
        !visited[nr][nc] &&
        !hasEdgeBlocked(hWalls, vWalls, r, c, nr, nc)
      ) {
        visited[nr][nc] = true;
        q.enqueue([nr, nc]);
      }
    }
  }
  return false;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    size: SIZE,
    pawns: [[6, 3], [0, 3]], // P0 starts bottom (goal row 0), P1 starts top (goal row 6)
    wallsLeft: [5, 5],
    hWalls: [], // { row, col } spans (row,col)-(row,col+1) bottom edge
    vWalls: [], // { row, col } spans (row,col)-(row+1,col) right edge
    currentPlayer: 0,
    moveCount: 0,
    lastError: null,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action) return { ...state, events };
  const player = state.currentPlayer;
  state.lastError = null;

  if (action.type === 'pawn') {
    const [r, c] = state.pawns[player];
    const [nr, nc] = [action.row, action.col];
    if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) return { ...state, events };
    const dist = Math.abs(nr - r) + Math.abs(nc - c);
    const other = state.pawns[1 - player];
    if (dist !== 1 || (nr === other[0] && nc === other[1])) return { ...state, events };
    if (hasEdgeBlocked(state.hWalls, state.vWalls, r, c, nr, nc)) return { ...state, events };

    state.pawns[player] = [nr, nc];
    state.moveCount += 1;
    events.push({ type: 'pawn', row: nr, col: nc });

    const goalRow = player === 0 ? 0 : SIZE - 1;
    if (nr === goalRow) {
      state.phase = 'won';
      state.winner = player;
      events.push({ type: 'win', winner: player });
    } else {
      state.currentPlayer = 1 - player;
    }
    return { ...state, events };
  }

  if (action.type === 'wall') {
    if (state.wallsLeft[player] <= 0) return { ...state, events };
    const { kind, row, col } = action; // kind: 'h' | 'v'
    if (row < 0 || row >= SIZE - 1 || col < 0 || col >= SIZE - 1) return { ...state, events };

    const nextH = kind === 'h' ? [...state.hWalls, { row, col }] : state.hWalls;
    const nextV = kind === 'v' ? [...state.vWalls, { row, col }] : state.vWalls;

    // Check overlap
    if (kind === 'h' && state.hWalls.some((w) => w.row === row && Math.abs(w.col - col) <= 1)) {
      state.lastError = 'Wall overlaps an existing horizontal wall.';
      return { ...state, events };
    }
    if (kind === 'v' && state.vWalls.some((w) => w.col === col && Math.abs(w.row - row) <= 1)) {
      state.lastError = 'Wall overlaps an existing vertical wall.';
      return { ...state, events };
    }

    // BFS Reachability Loophole Guard: cannot seal off either player!
    if (!canReachGoal(state.pawns[0], 0, nextH, nextV) || !canReachGoal(state.pawns[1], SIZE - 1, nextH, nextV)) {
      state.lastError = 'Illegal wall: Cannot completely block a player from their goal!';
      return { ...state, events };
    }

    state.hWalls = nextH;
    state.vWalls = nextV;
    state.wallsLeft[player] -= 1;
    state.moveCount += 1;
    state.currentPlayer = 1 - player;
    events.push({ type: 'wall', kind, row, col });
    return { ...state, events };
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
    bluePos: `(${state.pawns[0][0]}, ${state.pawns[0][1]})`,
    redPos: `(${state.pawns[1][0]}, ${state.pawns[1][1]})`,
    wallsRemaining: `Blue ${state.wallsLeft[0]} | Red ${state.wallsLeft[1]}`,
    movesPlayed: state.moveCount,
    phase: state.phase,
  };
}
