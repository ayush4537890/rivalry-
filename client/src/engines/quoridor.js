// client/src/engines/quoridor.js — Quoridor Mini (7x7 Wall Maze Duel with Jump Rule & BFS Path Guard)
import { createRandom } from '../core/random.js';
import { Queue } from '../dsa/structures.js';

const SIZE = 7;

export function hasEdgeBlocked(hWalls, vWalls, r, c, nr, nc) {
  if (nr === r - 1) {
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

export function getLegalPawnMoves(state, player = state.currentPlayer) {
  const [r, c] = state.pawns[player];
  const [or, oc] = state.pawns[1 - player];
  const moves = [];
  const inB = (x, y) => x >= 0 && x < SIZE && y >= 0 && y < SIZE;

  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = r + dr;
    const nc = c + dc;
    if (!inB(nr, nc) || hasEdgeBlocked(state.hWalls, state.vWalls, r, c, nr, nc)) continue;

    if (nr === or && nc === oc) {
      // Opponent adjacent: try straight jump over opponent
      const jr = nr + dr;
      const jc = nc + dc;
      if (inB(jr, jc) && !hasEdgeBlocked(state.hWalls, state.vWalls, nr, nc, jr, jc)) {
        moves.push([jr, jc]);
      } else {
        // Blocked behind opponent: allow diagonal side-steps around opponent
        const perp = dr !== 0 ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
        for (const [sdr, sdc] of perp) {
          const sr = nr + sdr;
          const sc = nc + sdc;
          if (inB(sr, sc) && !hasEdgeBlocked(state.hWalls, state.vWalls, nr, nc, sr, sc)) {
            moves.push([sr, sc]);
          }
        }
      }
    } else {
      moves.push([nr, nc]);
    }
  }
  return moves;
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
    hWalls: [],
    vWalls: [],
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
    const [nr, nc] = [action.row, action.col];
    const legal = getLegalPawnMoves(state, player);
    if (!legal.some(([lr, lc]) => lr === nr && lc === nc)) {
      return { ...state, events };
    }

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
    if (state.wallsLeft[player] <= 0) {
      state.lastError = 'No walls remaining! Switch to Move Pawn.';
      return { ...state, events };
    }
    const { kind, row, col } = action;
    if (row < 0 || row >= SIZE - 1 || col < 0 || col >= SIZE - 1) {
      state.lastError = 'Walls must be placed inside the inner 6×6 intersections.';
      return { ...state, events };
    }

    // Check overlap or crossing '+' intersection
    if (kind === 'h') {
      if (state.hWalls.some((w) => w.row === row && Math.abs(w.col - col) <= 1)) {
        state.lastError = 'Wall overlaps an existing horizontal wall.';
        return { ...state, events };
      }
      if (state.vWalls.some((w) => w.row === row && w.col === col)) {
        state.lastError = 'Cannot cross an existing vertical wall.';
        return { ...state, events };
      }
    } else if (kind === 'v') {
      if (state.vWalls.some((w) => w.col === col && Math.abs(w.row - row) <= 1)) {
        state.lastError = 'Wall overlaps an existing vertical wall.';
        return { ...state, events };
      }
      if (state.hWalls.some((w) => w.row === row && w.col === col)) {
        state.lastError = 'Cannot cross an existing horizontal wall.';
        return { ...state, events };
      }
    } else {
      return { ...state, events };
    }

    const nextH = kind === 'h' ? [...state.hWalls, { row, col }] : state.hWalls;
    const nextV = kind === 'v' ? [...state.vWalls, { row, col }] : state.vWalls;

    // BFS Reachability Loophole Guard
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
