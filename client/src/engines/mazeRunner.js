// client/src/engines/mazeRunner.js — Maze Runner Engine (DFS Maze Gen + BFS Shortest Path)
import { Queue } from '../dsa/structures.js';
import { createRandom, shuffle } from '../core/random.js';

const SIZE = 9; // Odd dimension for crisp DFS maze walls/passages

function generateMaze(rng) {
  // 1 = wall, 0 = path
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(1));
  const dirs = [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ];

  function carve(r, c) {
    grid[r][c] = 0;
    const order = shuffle(dirs, rng);
    for (const [dr, dc] of order) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && grid[nr][nc] === 1) {
        grid[r + dr / 2][c + dc / 2] = 0;
        carve(nr, nc);
      }
    }
  }

  carve(0, 0);
  grid[0][0] = 0;
  grid[SIZE - 1][SIZE - 1] = 0;
  return grid;
}

function solveBFS(grid) {
  const queue = new Queue();
  const visited = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  const parent = new Map();
  let nodesExplored = 0;

  queue.enqueue([0, 0]);
  visited[0][0] = true;

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  while (queue.size > 0) {
    const [r, c] = queue.dequeue();
    nodesExplored += 1;

    if (r === SIZE - 1 && c === SIZE - 1) {
      const path = [];
      let curr = `${r},${c}`;
      while (curr) {
        const [pr, pc] = curr.split(',').map(Number);
        path.unshift([pr, pc]);
        curr = parent.get(curr);
      }
      return { path, nodesExplored };
    }

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr >= 0 &&
        nr < SIZE &&
        nc >= 0 &&
        nc < SIZE &&
        grid[nr][nc] === 0 &&
        !visited[nr][nc]
      ) {
        visited[nr][nc] = true;
        parent.set(`${nr},${nc}`, `${r},${c}`);
        queue.enqueue([nr, nc]);
      }
    }
  }

  return { path: [], nodesExplored };
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  const grid = generateMaze(rng);
  const bfs = solveBFS(grid);

  return {
    size: SIZE,
    grid,
    player: [0, 0],
    goal: [SIZE - 1, SIZE - 1],
    steps: 0,
    optimalSteps: Math.max(0, bfs.path.length - 1),
    optimalPath: bfs.path,
    bfsNodesExplored: bfs.nodesExplored,
    showHint: false,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (!action) return { ...state, events };

  if (action.type === 'toggle-hint') {
    state.showHint = !state.showHint;
    return { ...state, events };
  }

  if (state.phase !== 'playing' || action.type !== 'move') {
    return { ...state, events };
  }

  const delta = {
    up: [-1, 0],
    down: [1, 0],
    left: [0, -1],
    right: [0, 1],
  }[action.dir];

  if (!delta) return { ...state, events };

  const nr = state.player[0] + delta[0];
  const nc = state.player[1] + delta[1];

  if (
    nr < 0 ||
    nr >= state.size ||
    nc < 0 ||
    nc >= state.size ||
    state.grid[nr][nc] === 1
  ) {
    return { ...state, events };
  }

  state.player = [nr, nc];
  state.steps += 1;
  events.push({ type: 'move', row: nr, col: nc });

  if (nr === state.goal[0] && nc === state.goal[1]) {
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0, steps: state.steps });
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    steps: state.steps,
    optimalSteps: state.optimalSteps,
  };
}

export function inspect(state) {
  return {
    gridSize: `${state.size}x${state.size}`,
    playerPosition: `(${state.player[0]}, ${state.player[1]})`,
    stepsTaken: state.steps,
    bfsOptimalSteps: state.optimalSteps,
    bfsNodesExplored: state.bfsNodesExplored,
    hintActive: state.showHint ? 'ON (BFS Path)' : 'OFF',
    phase: state.phase,
  };
}
