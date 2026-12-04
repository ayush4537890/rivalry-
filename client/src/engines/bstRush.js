// client/src/engines/bstRush.js — Sort Attack / BST Rush (Binary Search Tree Insertion)
import { createRandom, shuffle } from '../core/random.js';

function insertBST(node, val) {
  if (!node) return { val, left: null, right: null };
  if (val < node.val) return { ...node, left: insertBST(node.left, val) };
  return { ...node, right: insertBST(node.right, val) };
}

function getTreeHeight(node) {
  if (!node) return 0;
  return 1 + Math.max(getTreeHeight(node.left), getTreeHeight(node.right));
}

function inOrder(node, out = []) {
  if (!node) return out;
  inOrder(node.left, out);
  out.push(node.val);
  inOrder(node.right, out);
  return out;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  // Generate 10 unique numbers for clean BST construction
  const pool = Array.from({ length: 50 }, (_, i) => i + 10);
  const deck = shuffle(pool, rng).slice(0, 10);

  return {
    root: { val: deck[0], left: null, right: null },
    queue: deck.slice(1),
    score: 0,
    mistakes: 0,
    lastNote: null,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'choose') {
    return { ...state, events };
  }

  if (state.queue.length === 0) return { ...state, events };

  const currentVal = state.queue[0];
  // User chooses which side of root (or target) to route: 'left' (<) or 'right' (>)
  // Let's compare against current node or root for fast interactive BST routing!
  const expected = currentVal < state.root.val ? 'left' : 'right';

  if (action.dir === expected) {
    state.root = insertBST(state.root, currentVal);
    state.queue = state.queue.slice(1);
    state.score += 100;
    state.lastNote = `Inserted ${currentVal} into ${expected.toUpperCase()} subtree (+100 pts)`;
    events.push({ type: 'insert', val: currentVal, dir: expected });

    if (state.queue.length === 0) {
      state.phase = 'won';
      state.winner = 0;
      events.push({ type: 'win', winner: 0, score: state.score });
    }
  } else {
    state.mistakes += 1;
    state.score = Math.max(0, state.score - 25);
    state.lastNote = `Wrong branch! ${currentVal} is ${currentVal < state.root.val ? 'less' : 'greater'} than root ${state.root.val}.`;
    events.push({ type: 'mistake' });
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    score: state.score,
    remaining: state.queue.length,
  };
}

export function inspect(state) {
  return {
    rootValue: state.root.val,
    treeHeight: getTreeHeight(state.root),
    inOrderSorted: `[${inOrder(state.root).join(', ')}]`,
    remainingQueue: state.queue.length,
    score: state.score,
    phase: state.phase,
  };
}
