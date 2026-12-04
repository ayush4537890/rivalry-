// client/src/engines/towerOfHanoi.js — Tower of Hanoi Engine (3 Explicit LIFO Stacks)
import { Stack } from '../dsa/structures.js';
import { createRandom } from '../core/random.js';

const DEFAULT_DISCS = 4;

export function create(seed = 1, options = {}) {
  const numDiscs = options.numDiscs || DEFAULT_DISCS;
  const rng = createRandom(seed);

  // DSA: 3 independent LIFO Stacks representing Peg A, Peg B, Peg C
  const pegs = [new Stack(), new Stack(), new Stack()];
  for (let d = numDiscs; d >= 1; d--) {
    pegs[0].push(d);
  }

  return {
    numDiscs,
    pegs,
    moves: 0,
    optimalMoves: Math.pow(2, numDiscs) - 1,
    lastError: null,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

function getStackArray(stack) {
  return stack.items ? [...stack.items] : [];
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'move') {
    return { ...state, events };
  }

  const { from, to } = action;
  if (
    typeof from !== 'number' ||
    typeof to !== 'number' ||
    from < 0 ||
    from > 2 ||
    to < 0 ||
    to > 2 ||
    from === to
  ) {
    return { ...state, events };
  }

  const source = state.pegs[from];
  const target = state.pegs[to];

  if (source.size === 0) {
    state.lastError = 'Source peg is empty.';
    return { ...state, events };
  }

  const movingDisc = source.peek();
  const targetTop = target.size > 0 ? target.peek() : null;

  if (targetTop !== null && movingDisc > targetTop) {
    state.lastError = `Invalid move: Cannot place disc ${movingDisc} onto smaller disc ${targetTop}!`;
    events.push({ type: 'invalid', from, to, reason: state.lastError });
    return { ...state, events };
  }

  // Valid LIFO pop -> push
  source.pop();
  target.push(movingDisc);
  state.moves += 1;
  state.lastError = null;
  events.push({ type: 'move', from, to, disc: movingDisc });

  // Win check: all discs stacked on Peg C (index 2)
  if (state.pegs[2].size === state.numDiscs) {
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0, moves: state.moves });
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    moves: state.moves,
    optimalMoves: state.optimalMoves,
  };
}

export function inspect(state) {
  const eff = state.moves > 0 ? `${Math.min(100, Math.round((state.optimalMoves / state.moves) * 100))}%` : '100%';
  return {
    pegA_Stack: `[${getStackArray(state.pegs[0]).join(', ')}] (size ${state.pegs[0].size})`,
    pegB_Stack: `[${getStackArray(state.pegs[1]).join(', ')}] (size ${state.pegs[1].size})`,
    pegC_Stack: `[${getStackArray(state.pegs[2]).join(', ')}] (size ${state.pegs[2].size})`,
    movesMade: state.moves,
    optimalMoves: `${state.optimalMoves} (2^${state.numDiscs} - 1)`,
    efficiency: eff,
    phase: state.phase,
  };
}
