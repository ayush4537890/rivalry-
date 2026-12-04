// client/src/engines/ultimateTtt.js — Ultimate Tic-Tac-Toe (Free Move Rule)
import { createRandom } from '../core/random.js';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkMiniWinner(cells) {
  for (const [a, b, c] of LINES) {
    if (cells[a] !== null && cells[a] === cells[b] && cells[a] === cells[c]) return cells[a];
  }
  if (cells.every((v) => v !== null)) return 'draw';
  return null;
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    boards: Array.from({ length: 9 }, () => Array(9).fill(null)),
    miniWinners: Array(9).fill(null), // 0, 1, 'draw', or null
    activeBoard: null, // null = Free Move anywhere active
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
  if (state.phase !== 'playing' || !action || action.type !== 'move') {
    return { ...state, events };
  }

  const { boardIdx, cellIdx } = action;
  if (boardIdx < 0 || boardIdx > 8 || cellIdx < 0 || cellIdx > 8) return { ...state, events };
  if (state.activeBoard !== null && state.activeBoard !== boardIdx) return { ...state, events };
  if (state.miniWinners[boardIdx] !== null) return { ...state, events };
  if (state.boards[boardIdx][cellIdx] !== null) return { ...state, events };

  const player = state.currentPlayer;
  state.boards[boardIdx][cellIdx] = player;
  state.moveCount += 1;

  const miniResult = checkMiniWinner(state.boards[boardIdx]);
  if (miniResult !== null) {
    state.miniWinners[boardIdx] = miniResult;
  }

  events.push({ type: 'move', boardIdx, cellIdx, player });

  // Check mega-board winner (only 0 or 1 count, not 'draw')
  const megaCells = state.miniWinners.map((w) => (w === 0 || w === 1 ? w : null));
  const megaWin = checkMiniWinner(megaCells);
  if (megaWin === 0 || megaWin === 1) {
    state.phase = 'won';
    state.winner = megaWin;
    events.push({ type: 'win', winner: megaWin });
    return { ...state, events };
  }

  if (state.miniWinners.every((w) => w !== null)) {
    state.phase = 'draw';
    state.winner = 'draw';
    events.push({ type: 'draw' });
    return { ...state, events };
  }

  // Free Move Rule: if target board is won or full, next player can play anywhere active
  state.activeBoard = state.miniWinners[cellIdx] === null ? cellIdx : null;
  state.currentPlayer = 1 - player;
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
    activeSubBoard: state.activeBoard === null ? 'FREE MOVE (Any Open)' : `Board #${state.activeBoard + 1}`,
    blueBoardsWon: state.miniWinners.filter((w) => w === 0).length,
    redBoardsWon: state.miniWinners.filter((w) => w === 1).length,
    movesPlayed: state.moveCount,
    phase: state.phase,
  };
}
