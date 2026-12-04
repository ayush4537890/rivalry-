// client/src/engines/__tests__/newGames.test.js
import { describe, it, expect } from 'vitest';
import * as NimArena from '../nimArena.js';
import * as NimBot from '../../bots/nimBot.js';
import * as TowerOfHanoi from '../towerOfHanoi.js';
import * as MazeRunner from '../mazeRunner.js';
import { GAME_REGISTRY } from '../registry.js';

describe('New Zero-DB Games Suite (Nim Battle, Tower of Hanoi, Maze Runner)', () => {
  it('registers all games including Nim, Tower of Hanoi, and Maze Runner in GAME_REGISTRY', () => {
    expect(GAME_REGISTRY.length).toBeGreaterThanOrEqual(10);
    expect(GAME_REGISTRY.some((g) => g.id === 'nim-arena')).toBe(true);
    expect(GAME_REGISTRY.some((g) => g.id === 'tower-of-hanoi')).toBe(true);
    expect(GAME_REGISTRY.some((g) => g.id === 'maze-runner')).toBe(true);
  });

  it('Nim Battle: enforces valid pile removal, turn switching, and last-token win', () => {
    let s = NimArena.create(42);
    expect(s.piles).toEqual([1, 3, 5, 7]);

    // Invalid take (0 tokens) ignored
    s = NimArena.apply(s, { type: 'take', pile: 0, count: 0 });
    expect(s.moveCount).toBe(0);

    // Clear all 4 piles
    s = NimArena.apply(s, { type: 'take', pile: 0, count: 1 });
    expect(s.currentPlayer).toBe(1);
    s = NimArena.apply(s, { type: 'take', pile: 1, count: 3 });
    expect(s.currentPlayer).toBe(0);
    s = NimArena.apply(s, { type: 'take', pile: 2, count: 5 });
    expect(s.currentPlayer).toBe(1);
    s = NimArena.apply(s, { type: 'take', pile: 3, count: 7 });

    expect(s.phase).toBe('won');
    expect(s.winner).toBe(1);
    expect(NimBot.getMove(s, 'hard')).toBeNull();
  });

  it('NimBot (Hard): plays optimal XOR strategy leaving nim-sum 0', () => {
    const s = NimArena.create(1);
    s.piles = [0, 3, 5, 0]; // xor = 3 ^ 5 = 6 -> should remove 2 from pile 2 (leaving [0, 3, 3, 0])
    const move = NimBot.getMove(s, 'hard');
    expect(move).toEqual({ type: 'take', pile: 2, count: 2 });
  });

  it('Tower of Hanoi: enforces monotonic LIFO stack rule and solves 3-disc tower', () => {
    let s = TowerOfHanoi.create(1, { numDiscs: 3 });
    expect(s.optimalMoves).toBe(7);

    // Move disc 1 from Peg A (0) -> Peg C (2)
    s = TowerOfHanoi.apply(s, { type: 'move', from: 0, to: 2 });
    expect(s.moves).toBe(1);

    // Invalid: try moving disc 2 from Peg A (0) onto disc 1 on Peg C (2)
    s = TowerOfHanoi.apply(s, { type: 'move', from: 0, to: 2 });
    expect(s.moves).toBe(1); // Rejected!
    expect(s.lastError).toContain('Invalid move');

    // Finish optimal 7-move solution
    s = TowerOfHanoi.apply(s, { type: 'move', from: 0, to: 1 }); // 2: A->B
    s = TowerOfHanoi.apply(s, { type: 'move', from: 2, to: 1 }); // 1: C->B
    s = TowerOfHanoi.apply(s, { type: 'move', from: 0, to: 2 }); // 3: A->C
    s = TowerOfHanoi.apply(s, { type: 'move', from: 1, to: 0 }); // 1: B->A
    s = TowerOfHanoi.apply(s, { type: 'move', from: 1, to: 2 }); // 2: B->C
    s = TowerOfHanoi.apply(s, { type: 'move', from: 0, to: 2 }); // 1: A->C

    expect(s.phase).toBe('won');
    expect(s.moves).toBe(7);
  });

  it('Maze Runner: generates solvable 9x9 maze and finds BFS shortest path to goal', () => {
    let s = MazeRunner.create(777);
    expect(s.optimalPath.length).toBeGreaterThan(1);
    expect(s.optimalPath[0]).toEqual([0, 0]);
    expect(s.optimalPath[s.optimalPath.length - 1]).toEqual([8, 8]);

    // Walk the exact BFS optimalPath
    for (let i = 1; i < s.optimalPath.length; i++) {
      const [pr, pc] = s.player;
      const [nr, nc] = s.optimalPath[i];
      const dir =
        nr < pr ? 'up' : nr > pr ? 'down' : nc < pc ? 'left' : 'right';
      s = MazeRunner.apply(s, { type: 'move', dir });
    }

    expect(s.phase).toBe('won');
    expect(s.steps).toBe(s.optimalSteps);
  });
});
