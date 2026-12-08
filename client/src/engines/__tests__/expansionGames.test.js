// client/src/engines/__tests__/expansionGames.test.js
import { describe, it, expect } from 'vitest';
import { GAME_REGISTRY } from '../registry.js';
import * as HexBridge from '../hexBridge.js';
import * as WordLadder from '../wordLadder.js';
import * as Othello from '../othello.js';
import * as BstRush from '../bstRush.js';
import * as Mancala from '../mancala.js';
import * as UltimateTtt from '../ultimateTtt.js';
import * as Quoridor from '../quoridor.js';
import * as Wordle from '../wordle.js';
import * as FifteenPuzzle from '../fifteenPuzzle.js';
import * as ColorFlood from '../colorFlood.js';
import * as Game24 from '../game24.js';

describe('44-Game Expansion Suite & Loophole Guards', () => {
  it('registers all expansion games in GAME_REGISTRY', () => {
    expect(GAME_REGISTRY.length).toBeGreaterThanOrEqual(44);
  });

  it('HexBridge detects Left->Right Union-Find bridge win for Blue', () => {
    let s = HexBridge.create(1);
    for (let c = 0; c < 7; c++) {
      s = HexBridge.apply(s, { type: 'place', row: 0, col: c });
      if (s.phase === 'playing') {
        s = HexBridge.apply(s, { type: 'place', row: 6, col: c });
      }
    }
    expect(s.phase).toBe('won');
    expect(s.winner).toBe(0);
  });

  it('WordLadder solves guaranteed BFS optimal path', () => {
    let s = WordLadder.create(42);
    for (let i = 1; i < s.optimalPath.length; i++) {
      s = WordLadder.apply(s, { type: 'step', word: s.optimalPath[i] });
    }
    expect(s.phase).toBe('won');
  });

  it('Othello flips bracketed discs on valid move', () => {
    let s = Othello.create(1);
    s = Othello.apply(s, { type: 'place', row: 2, col: 3 });
    expect(s.board[2][3]).toBe(0);
    expect(s.board[3][3]).toBe(0); // Flipped from 1 to 0
  });

  it('BstRush inserts into correct BST branch and maintains sorted in-order', () => {
    let s = BstRush.create(10);
    while (s.queue.length > 0) {
      const dir = s.queue[0] < s.root.val ? 'left' : 'right';
      s = BstRush.apply(s, { type: 'choose', dir });
    }
    expect(s.phase).toBe('won');
    expect(s.score).toBe(900);
  });

  it('Mancala executes empty-pit capture when opposite pit is non-empty', () => {
    let s = Mancala.create(1);
    s.pits = [0, 1, 0, 0, 0, 0, 10, 5, 0, 0, 0, 0, 0, 10];
    // Wait: index 2 opposite is 12 - 2 = 10; let's put seeds at index 10
    s.pits = [0, 1, 0, 0, 0, 0, 10, 0, 0, 0, 5, 0, 0, 10];
    s = Mancala.apply(s, { type: 'sow', pit: 1 }); // lands on empty pit 2 -> captures pit 10 (5) + 1 = 6
    expect(s.pits[6]).toBe(16);
    expect(s.pits[10]).toBe(0);
  });

  it('UltimateTTT triggers Free Move rule when target board is already won', () => {
    let s = UltimateTtt.create(1);
    s.miniWinners[4] = 0; // Board 4 already won
    s = UltimateTtt.apply(s, { type: 'move', boardIdx: 0, cellIdx: 4 }); // Sends to won board 4
    expect(s.activeBoard).toBeNull(); // Free Move!
  });

  it('Quoridor BFS guard blocks walls that seal off a player from their goal', () => {
    let s = Quoridor.create(1);
    // Block row 0 with 3 horizontal walls across cols 0, 2, 4 -> col 6 gap, then block col 6
    s = Quoridor.apply(s, { type: 'wall', kind: 'h', row: 0, col: 0 });
    s = Quoridor.apply(s, { type: 'wall', kind: 'h', row: 0, col: 2 });
    s = Quoridor.apply(s, { type: 'wall', kind: 'h', row: 0, col: 4 });
    // Now only col 6 is open; placing vertical wall at (0, 5) seals row 0 completely!
    const beforeWalls = s.vWalls.length;
    s = Quoridor.apply(s, { type: 'wall', kind: 'v', row: 0, col: 5 });
    expect(s.vWalls.length).toBe(beforeWalls);
    expect(s.lastError).toContain('Illegal wall');
  });

  it('Quoridor supports face-to-face pawn jumping and blocks crossing walls', () => {
    let s = Quoridor.create(1);
    s.pawns = [[4, 3], [3, 3]]; // Blue at (4,3), Red directly above at (3,3)
    const moves = Quoridor.getLegalPawnMoves(s, 0);
    // Blue should be able to jump over Red to (2,3)!
    expect(moves.some(([r, c]) => r === 2 && c === 3)).toBe(true);

    // Crossing '+' wall check
    s = Quoridor.apply(s, { type: 'wall', kind: 'h', row: 1, col: 1 });
    s = Quoridor.apply(s, { type: 'wall', kind: 'v', row: 1, col: 1 });
    expect(s.vWalls.length).toBe(0);
    expect(s.lastError).toContain('cross');
  });

  it('Wordle two-pass evaluation handles duplicate letters accurately', () => {
    expect(Wordle.evaluateGuess('BOOST', 'ROBOT')).toEqual(['yellow', 'green', 'yellow', 'gray', 'green']);
    expect(Wordle.evaluateGuess('APPLE', 'SLATE')).toEqual(['yellow', 'gray', 'gray', 'yellow', 'green']);
  });

  it('15-Puzzle inversion parity detects solvable vs Sam Loyd unsolvable boards', () => {
    expect(FifteenPuzzle.isSolvable([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0])).toBe(true);
    expect(FifteenPuzzle.isSolvable([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0])).toBe(false);
    const created = FifteenPuzzle.create(99);
    expect(FifteenPuzzle.isSolvable(created.board)).toBe(true);
  });

  it('ColorFlood ignores clicking the already active color without wasting a move', () => {
    let s = ColorFlood.create(1);
    const active = s.grid[0][0];
    s = ColorFlood.apply(s, { type: 'flood', color: active });
    expect(s.moves).toBe(0);
  });

  it('Game24 rejects invalid card reuse and accepts valid 24 expression', () => {
    let s = Game24.create(1);
    s.cards = [1, 2, 3, 4];
    s = Game24.apply(s, { type: 'solve', expr: '4 * 6' }); // 6 not in cards
    expect(s.phase).toBe('playing');
    expect(s.error).toContain('exactly once');

    s = Game24.apply(s, { type: 'solve', expr: '1 * 2 * 3 * 4' });
    expect(s.phase).toBe('won');
  });
});
