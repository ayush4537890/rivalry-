// client/src/engines/colorFlood.js — Color Flood (10x10 BFS Flood-It, Same-Color Guard)
import { createRandom } from '../core/random.js';
import { Queue } from '../dsa/structures.js';

const SIZE = 10;
const COLORS = 6;
const MAX_MOVES = 22;

export function create(seed = 1) {
  const rng = createRandom(seed);
  const grid = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => rng.int(COLORS))
  );
  return {
    size: SIZE,
    colors: COLORS,
    grid,
    moves: 0,
    maxMoves: MAX_MOVES,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'flood') {
    return { ...state, events };
  }

  const newColor = action.color;
  const oldColor = state.grid[0][0];
  // Loophole guard: clicking already-active color is a no-op
  if (typeof newColor !== 'number' || newColor < 0 || newColor >= COLORS || newColor === oldColor) {
    return { ...state, events };
  }

  const q = new Queue();
  const visited = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  q.enqueue([0, 0]);
  visited[0][0] = true;

  while (q.size > 0) {
    const [r, c] = q.dequeue();
    state.grid[r][c] = newColor;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && !visited[nr][nc] && state.grid[nr][nc] === oldColor) {
        visited[nr][nc] = true;
        q.enqueue([nr, nc]);
      }
    }
  }

  state.moves += 1;
  events.push({ type: 'flood', color: newColor });

  const allSame = state.grid.every((row) => row.every((v) => v === newColor));
  if (allSame) {
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0 });
  } else if (state.moves >= state.maxMoves) {
    state.phase = 'lost';
    state.winner = null;
    events.push({ type: 'loss' });
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    moves: state.moves,
  };
}

export function inspect(state) {
  return {
    gridSize: `${SIZE}x${SIZE}`,
    activeColor: state.grid[0][0],
    movesUsed: `${state.moves} / ${state.maxMoves}`,
    phase: state.phase,
  };
}
