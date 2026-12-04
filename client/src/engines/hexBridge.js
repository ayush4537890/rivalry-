// client/src/engines/hexBridge.js — Hex Bridge (Disjoint Set Union / Union-Find)
import { createRandom } from '../core/random.js';

const SIZE = 7;

class UnionFind {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(0);
  }
  find(x) {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }
  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    if (this.rank[ra] < this.rank[rb]) this.parent[ra] = rb;
    else if (this.rank[ra] > this.rank[rb]) this.parent[rb] = ra;
    else {
      this.parent[rb] = ra;
      this.rank[ra] += 1;
    }
    return true;
  }
  connected(a, b) {
    return this.find(a) === this.find(b);
  }
}

const HEX_DIRS = [
  [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0],
];

export function create(seed = 1) {
  const rng = createRandom(seed);
  const total = SIZE * SIZE;
  // Virtual nodes: total = LEFT/TOP, total+1 = RIGHT/BOTTOM
  return {
    size: SIZE,
    board: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)),
    uf: [new UnionFind(total + 2), new UnionFind(total + 2)],
    currentPlayer: 0, // 0 = Blue (Left->Right), 1 = Red (Top->Bottom)
    moveCount: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'place') {
    return { ...state, events };
  }
  const { row, col } = action;
  if (row < 0 || row >= SIZE || col < 0 || col >= SIZE || state.board[row][col] !== null) {
    return { ...state, events };
  }

  const player = state.currentPlayer;
  state.board[row][col] = player;
  state.moveCount += 1;

  const idx = row * SIZE + col;
  const uf = state.uf[player];
  const START = SIZE * SIZE;
  const END = SIZE * SIZE + 1;

  // Connect to virtual border nodes
  if (player === 0) {
    if (col === 0) uf.union(idx, START);
    if (col === SIZE - 1) uf.union(idx, END);
  } else {
    if (row === 0) uf.union(idx, START);
    if (row === SIZE - 1) uf.union(idx, END);
  }

  // Union with same-player hex neighbors
  for (const [dr, dc] of HEX_DIRS) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && state.board[nr][nc] === player) {
      uf.union(idx, nr * SIZE + nc);
    }
  }

  events.push({ type: 'place', row, col, player });

  if (uf.connected(START, END)) {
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
  const p0Roots = new Set();
  const p1Roots = new Set();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (state.board[r][c] === 0) p0Roots.add(state.uf[0].find(r * SIZE + c));
      if (state.board[r][c] === 1) p1Roots.add(state.uf[1].find(r * SIZE + c));
    }
  }
  return {
    gridSize: `${SIZE}x${SIZE} Hex`,
    blueComponents: p0Roots.size,
    redComponents: p1Roots.size,
    movesPlayed: state.moveCount,
    phase: state.phase,
  };
}
