// client/src/engines/wordLadder.js — Word Ladder (Trie + BFS Shortest Transformation)
import { WORDS_4 } from '../core/wordBank.js';
import { createRandom } from '../core/random.js';
import { Queue } from '../dsa/structures.js';

function diffOne(a, b) {
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff === 1;
}

class TrieNode {
  constructor() {
    this.children = {};
    this.isWord = false;
  }
}

class WordTrie {
  constructor(words) {
    this.root = new TrieNode();
    for (const w of words) this.insert(w);
  }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children[ch]) node.children[ch] = new TrieNode();
      node = node.children[ch];
    }
    node.isWord = true;
  }
  has(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children[ch]) return false;
      node = node.children[ch];
    }
    return node.isWord;
  }
}

const DICT_TRIE = new WordTrie(WORDS_4);

function bfsShortestLadder(start, target) {
  const queue = new Queue();
  const visited = new Set([start]);
  const parent = new Map();
  queue.enqueue(start);

  while (queue.size > 0) {
    const curr = queue.dequeue();
    if (curr === target) {
      const path = [];
      let p = target;
      while (p) {
        path.unshift(p);
        p = parent.get(p);
      }
      return path;
    }
    for (const w of WORDS_4) {
      if (!visited.has(w) && diffOne(curr, w)) {
        visited.add(w);
        parent.set(w, curr);
        queue.enqueue(w);
      }
    }
  }
  return null;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  // Pick a guaranteed reachable pair with distance 3..5
  let start = 'CODE';
  let target = 'DATA';
  let optimalPath = bfsShortestLadder(start, target) || ['CODE', 'CORE', 'CARE', 'DARE', 'DATE', 'DATA'];

  for (let attempt = 0; attempt < 25; attempt++) {
    const s = WORDS_4[rng.int(WORDS_4.length)];
    const t = WORDS_4[rng.int(WORDS_4.length)];
    if (s !== t) {
      const path = bfsShortestLadder(s, t);
      if (path && path.length >= 4 && path.length <= 6) {
        start = s;
        target = t;
        optimalPath = path;
        break;
      }
    }
  }

  return {
    start,
    target,
    chain: [start],
    optimalPath,
    optimalSteps: optimalPath.length - 1,
    error: null,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'step') {
    return { ...state, events };
  }

  const word = String(action.word || '').trim().toUpperCase();
  const current = state.chain[state.chain.length - 1];

  if (word.length !== 4) {
    state.error = 'Word must be exactly 4 letters.';
    return { ...state, events };
  }
  if (!DICT_TRIE.has(word)) {
    state.error = `"${word}" is not in the built-in 4-letter dictionary.`;
    return { ...state, events };
  }
  if (!diffOne(current, word)) {
    state.error = `"${word}" must differ from "${current}" by exactly 1 letter.`;
    return { ...state, events };
  }
  if (state.chain.includes(word)) {
    state.error = `"${word}" was already used in your ladder.`;
    return { ...state, events };
  }

  state.chain = [...state.chain, word];
  state.error = null;
  events.push({ type: 'step', word });

  if (word === state.target) {
    state.phase = 'won';
    state.winner = 0;
    events.push({ type: 'win', winner: 0 });
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    steps: state.chain.length - 1,
    optimalSteps: state.optimalSteps,
  };
}

export function inspect(state) {
  return {
    dictionarySize: WORDS_4.length,
    startWord: state.start,
    targetWord: state.target,
    currentChain: state.chain.join(' -> '),
    stepsTaken: state.chain.length - 1,
    bfsOptimalSteps: state.optimalSteps,
    phase: state.phase,
  };
}
