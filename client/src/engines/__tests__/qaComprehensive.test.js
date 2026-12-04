// client/src/engines/__tests__/qaComprehensive.test.js
// Comprehensive QA Suite: Series State Machine, Bots, PRNG, Stopwatch, Storage Edge Cases
import { describe, it, expect, beforeEach } from 'vitest';

const store = {};
globalThis.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
  clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
};

import { createSeries, recordRound, nextGame, seriesWinner } from '../../core/series.js';
import { createRandom, shuffle } from '../../core/random.js';
import { formatTime } from '../../core/stopwatch.js';
import { getPersonalBests, recordGameResult } from '../../core/personalBestStorage.js';
import { getActiveRivalries, saveRivalryResult } from '../../core/rivalryStorage.js';
import { getMatchHistory, saveMatchRecord } from '../../core/matchHistoryStorage.js';

import * as TicTacToe from '../ticTacToe.js';
import * as ConnectFour from '../connectFour.js';
import * as Memory from '../memory.js';
import * as Minesweeper from '../minesweeper.js';
import * as Game2048 from '../game2048.js';
import * as Sudoku from '../sudoku.js';

import * as TicTacToeBot from '../../bots/ticTacToeBot.js';
import * as ConnectFourBot from '../../bots/connectFourBot.js';
import * as MemoryBot from '../../bots/memoryBot.js';
import * as MinesweeperBot from '../../bots/minesweeperBot.js';
import * as Game2048Bot from '../../bots/game2048Bot.js';
import * as SudokuBot from '../../bots/sudokuBot.js';

describe('QA Suite 1: Series State Machine (series.js)', () => {
  it('completes Best-of-3 when a player reaches 2 wins', () => {
    let s = createSeries({ games: ['tic-tac-toe', 'connect-four'], format: 3, seed: 100 });
    expect(nextGame(s)).toBeTruthy();

    s = recordRound(s, { game: nextGame(s), winner: 0 });
    expect(s.complete).toBe(false);
    expect(s.wins).toEqual([1, 0]);

    s = recordRound(s, { game: nextGame(s), winner: 0 });
    expect(s.complete).toBe(true);
    expect(seriesWinner(s)).toBe(0);
    expect(nextGame(s)).toBeNull();
  });

  it('triggers sudden-death decider in Best-of-2 when tied 1-1', () => {
    let s = createSeries({ games: ['tic-tac-toe'], format: 2, seed: 200 });
    s = recordRound(s, { game: 'tic-tac-toe', winner: 0 });
    s = recordRound(s, { game: 'tic-tac-toe', winner: 1 });

    expect(s.wins).toEqual([1, 1]);
    expect(s.complete).toBe(false);
    expect(s.gameQueue.size).toBe(1); // Sudden death decider enqueued

    s = recordRound(s, { game: 'tic-tac-toe', winner: 1 });
    expect(s.complete).toBe(true);
    expect(seriesWinner(s)).toBe(1);
  });

  it('replays draws up to 2 times swapping starter, then voids on 3rd draw', () => {
    let s = createSeries({ games: ['tic-tac-toe'], format: 3, seed: 300 });
    expect(s.startingPlayer).toBe(0);

    s = recordRound(s, { game: 'tic-tac-toe', winner: 'draw' });
    expect(s.drawRetries).toBe(1);
    expect(s.startingPlayer).toBe(1);
    expect(s.round).toBe(0);

    s = recordRound(s, { game: 'tic-tac-toe', winner: 'draw' });
    expect(s.drawRetries).toBe(2);
    expect(s.startingPlayer).toBe(0);

    s = recordRound(s, { game: 'tic-tac-toe', winner: 'draw' });
    expect(s.drawRetries).toBe(0);
    expect(s.round).toBe(1);
    expect(s.results[2].type).toBe('draw-voided');
  });
});

describe('QA Suite 2: Deterministic PRNG & Stopwatch Utilities', () => {
  it('produces identical sequences for identical seeds in Mulberry32', () => {
    const r1 = createRandom(12345);
    const r2 = createRandom(12345);
    const seq1 = [r1.next(), r1.next(), r1.next(), r1.next(), r1.next()];
    const seq2 = [r2.next(), r2.next(), r2.next(), r2.next(), r2.next()];
    expect(seq1).toEqual(seq2);
  });

  it('shuffle preserves all elements without mutation of original array', () => {
    const orig = [1, 2, 3, 4, 5, 6, 7, 8];
    const r = createRandom(999);
    const shuffled = shuffle(orig, r);
    expect(orig).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(shuffled.sort((a, b) => a - b)).toEqual(orig);
  });

  it('formats elapsed milliseconds accurately', () => {
    expect(formatTime(0)).toBe('0:00.000');
    expect(formatTime(-50)).toBe('0:00.000');
    expect(formatTime(65123)).toBe('1:05.123');
  });
});

describe('QA Suite 3: Bot AI Engines & Edge Cases', () => {
  it('TicTacToeBot returns legal move on empty board and null on finished board', () => {
    let s = TicTacToe.create(1);
    const move = TicTacToeBot.getMove(s, 'hard');
    expect(move).toMatchObject({ type: 'move' });
    expect(move.row).toBeGreaterThanOrEqual(0);
    expect(move.row).toBeLessThan(3);

    s.phase = 'won';
    expect(TicTacToeBot.getMove(s, 'hard')).toBeNull();
  });

  it('ConnectFourBot returns legal non-full column', () => {
    const s = ConnectFour.create(2);
    const move = ConnectFourBot.getMove(s, 'medium');
    expect(move).toMatchObject({ type: 'drop' });
    expect(move.col).toBeGreaterThanOrEqual(0);
    expect(move.col).toBeLessThan(7);
  });

  it('MemoryBot returns null when lockUntilMismatchResolved is true', () => {
    const s = Memory.create(3);
    s.lockUntilMismatchResolved = true;
    expect(MemoryBot.getMove(s, 'medium')).toBeNull();

    s.lockUntilMismatchResolved = false;
    const move = MemoryBot.getMove(s, 'medium');
    expect(move).toMatchObject({ type: 'flip' });
  });

  it('MinesweeperBot, Game2048Bot, and SudokuBot return valid actions on fresh states', () => {
    const ms = Minesweeper.create(4);
    expect(MinesweeperBot.getMove(ms, 'medium')).toBeTruthy();

    const g2 = Game2048.create(5);
    expect(Game2048Bot.getMove(g2, 'medium')).toMatchObject({ type: 'move' });

    const su = Sudoku.create(6);
    expect(SudokuBot.getMove(su, 'medium')).toBeTruthy();
  });
});

describe('QA Suite 4: Storage Resilience & Edge Cases', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  it('gracefully handles corrupted JSON in localStorage without crashing', () => {
    globalThis.localStorage.setItem('ra_personal_bests_v1', '{bad-json');
    globalThis.localStorage.setItem('ra_rivalry_titles_v1', 'not-an-array');
    globalThis.localStorage.setItem('ra_match_history_v1', '<<<');

    expect(getPersonalBests()).toEqual({});
    expect(getActiveRivalries()).toEqual([]);
    expect(getMatchHistory()).toEqual([]);
  });

  it('filters out expired 7-day titles automatically', () => {
    const expired = {
      id: 'old_1',
      winnerName: 'Alice',
      loserName: 'Bob',
      expiresAt: Date.now() - 10000,
    };
    globalThis.localStorage.setItem('ra_rivalry_titles_v1', JSON.stringify([expired]));
    expect(getActiveRivalries()).toEqual([]);
  });

  it('caps match history at 50 records', () => {
    for (let i = 0; i < 60; i++) {
      saveMatchRecord({ gameName: `Game ${i}`, won: i % 2 === 0 });
    }
    expect(getMatchHistory().length).toBe(50);
    expect(getMatchHistory()[0].gameName).toBe('Game 59');
  });

  it('does not record time-based personal best if puzzle was not won', () => {
    const res = recordGameResult({ gameId: 'minesweeper', timeMs: 12000, won: false });
    expect(res.isNewBest).toBe(false);
    expect(getPersonalBests().minesweeper.bestValue).toBeNull();
  });
});
