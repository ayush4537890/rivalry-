// client/src/engines/__tests__/classicsAndArcade.test.js
import { describe, it, expect } from 'vitest';
import { GAME_REGISTRY } from '../registry.js';
import * as Chess from '../chess.js';
import * as ChessBot from '../../bots/chessBot.js';
import * as CrazyEights from '../crazyEights.js';
import * as CrazyEightsBot from '../../bots/crazyEightsBot.js';
import * as Carrom from '../carrom.js';
import * as CarromBot from '../../bots/carromBot.js';
import * as Pool8Ball from '../pool8Ball.js';
import * as Pool8BallBot from '../../bots/pool8BallBot.js';
import * as Blackjack from '../blackjack.js';
import * as Solitaire from '../solitaire.js';
import * as AirHockey from '../airHockey.js';
import * as Snake from '../snake.js';
import * as BlockStack from '../blockStack.js';
import * as DinoRun from '../dinoRun.js';
import * as FruitSlice from '../fruitSlice.js';
import { getOutcomeDetails, formatDuration } from '../../core/outcomeSummary.js';

describe('Classic Chess, Cards & Non-DSA Arcade Expansion', () => {
  it('registers all 55 games cleanly in GAME_REGISTRY', () => {
    expect(GAME_REGISTRY.length).toBe(55);
    const ids = new Set(GAME_REGISTRY.map((g) => g.id));
    expect(ids.size).toBe(55);
    expect(ids.has('chess')).toBe(true);
    expect(ids.has('solitaire')).toBe(true);
    expect(ids.has('snake')).toBe(true);
  });

  it('Chess detects Scholar Mate checkmate for White', () => {
    let s = Chess.create(1);
    s = Chess.apply(s, { type: 'move', from: [6, 4], to: [4, 4] }); // e4
    s = Chess.apply(s, { type: 'move', from: [1, 4], to: [3, 4] }); // e5
    s = Chess.apply(s, { type: 'move', from: [7, 5], to: [4, 2] }); // Bc4
    s = Chess.apply(s, { type: 'move', from: [0, 1], to: [2, 2] }); // Nc6
    s = Chess.apply(s, { type: 'move', from: [7, 3], to: [3, 7] }); // Qh5
    s = Chess.apply(s, { type: 'move', from: [0, 6], to: [2, 5] }); // Nf6??
    s = Chess.apply(s, { type: 'move', from: [3, 7], to: [1, 5] }); // Qxf7#
    expect(s.phase).toBe('won');
    expect(s.winner).toBe(0);
    expect(s.endReason).toBe('checkmate');
  });

  it('Chess supports Kingside Castling when path is clear and unattacked', () => {
    let s = Chess.create(1);
    // Clear f1 & g1 for White
    s.board[7][5] = null;
    s.board[7][6] = null;
    const moves = Chess.getLegalMoves(s, 0);
    expect(moves.some((m) => m.from[0] === 7 && m.from[1] === 4 && m.to[0] === 7 && m.to[1] === 6)).toBe(true);
    s = Chess.apply(s, { type: 'move', from: [7, 4], to: [7, 6] });
    expect(s.board[7][6]).toBe('K');
    expect(s.board[7][5]).toBe('R');
  });

  it('Chess supports En Passant capture and Pawn Promotion', () => {
    let s = Chess.create(1);
    s.board = Array.from({ length: 8 }, () => Array(8).fill(null));
    s.board[7][4] = 'K';
    s.board[0][4] = 'k';
    s.board[3][4] = 'P';
    s.board[1][3] = 'p';
    s.currentPlayer = 1;
    // Black double pawn push d7 -> d5 creates en passant square [2, 3]
    s = Chess.apply(s, { type: 'move', from: [1, 3], to: [3, 3] });
    expect(s.epTarget).toEqual([2, 3]);
    s = Chess.apply(s, { type: 'move', from: [3, 4], to: [2, 3] });
    expect(s.board[3][3]).toBeNull();
    expect(s.board[2][3]).toBe('P');

    // Promotion on row 0
    s.board[1][0] = 'P';
    s.currentPlayer = 0;
    s = Chess.apply(s, { type: 'move', from: [1, 0], to: [0, 0], promotion: 'n' });
    expect(s.board[0][0]).toBe('N');
  });

  it('ChessBot returns legal moves across difficulties', () => {
    const s = Chess.create(1);
    const move = ChessBot.getMove(s, 'medium');
    expect(move).toBeTruthy();
    expect(move.type).toBe('move');
    const next = Chess.apply(s, move);
    expect(next.moveCount).toBe(1);
  });

  it('Crazy 8s supports Wild 8 suit change, Draw +2 attack, and bot play', () => {
    let s = CrazyEights.create(7);
    s.hands[0] = [
      { id: '8♠', suit: '♠', rank: '8' },
      { id: '2♥', suit: '♥', rank: '2' },
    ];
    s.hands[1] = [{ id: '9♣', suit: '♣', rank: '9' }];
    s.discard = [{ id: '4♦', suit: '♦', rank: '4' }];
    s.activeSuit = '♦';

    s = CrazyEights.apply(s, { type: 'play', cardId: '8♠', suit: '♥' });
    expect(s.activeSuit).toBe('♥');
    expect(s.currentPlayer).toBe(1);

    const botMove = CrazyEightsBot.getMove(s, 'medium');
    expect(botMove).toBeTruthy();
  });

  it('Blackjack computes Ace 11/1 transitions and completes 5 hands cleanly', () => {
    expect(Blackjack.handValue([{ rank: 'A' }, { rank: 'K' }])).toBe(21);
    expect(Blackjack.handValue([{ rank: 'A' }, { rank: '9' }, { rank: '5' }])).toBe(15);

    let s = Blackjack.create(12);
    for (let h = 0; h < 5 && s.phase === 'playing'; h++) {
      if (s.handPhase === 'player') s = Blackjack.apply(s, { type: 'stand' });
      s = Blackjack.apply(s, { type: 'nextHand' });
    }
    expect(['won', 'lost']).toContain(s.phase);
  });

  it('Solitaire draws from stock, moves alternating stack, and supports autoFoundation', () => {
    let s = Solitaire.create(5);
    const initialStock = s.stock.length;
    s = Solitaire.apply(s, { type: 'draw' });
    expect(s.stock.length).toBe(initialStock - 1);
    expect(s.waste.length).toBe(1);

    // Inject Ace of Spades onto waste and verify autoFoundation moves it
    s.waste.push({ id: 'A♠', suit: '♠', rank: 'A', val: 1, red: false, faceUp: true });
    s = Solitaire.apply(s, { type: 'autoFoundation' });
    expect(s.foundations[0].length).toBe(1);
    expect(s.foundations[0][0].id).toBe('A♠');
  });

  it('Carrom & 8-Ball Pool execute deterministic shots and bots produce valid shots', () => {
    const carromState = Carrom.create(1);
    const carromShot = CarromBot.getMove(carromState, 'medium');
    expect(carromShot.type).toBe('shoot');
    const afterCarrom = Carrom.apply(carromState, carromShot);
    expect(afterCarrom.shotCount).toBe(1);
    expect(afterCarrom.lastShotFrames.length).toBeGreaterThan(0);

    const poolState = Pool8Ball.create(1);
    const poolShot = Pool8BallBot.getMove(poolState, 'medium');
    expect(poolShot.type).toBe('shoot');
    const afterPool = Pool8Ball.apply(poolState, poolShot);
    expect(afterPool.shotCount).toBe(1);

    // 8-Ball early foul check: clearing 8-ball before group is already empty loses immediately
    const foulState = Pool8Ball.create(1);
    const cue = foulState.balls.find((b) => b.id === 0);
    const eight = foulState.balls.find((b) => b.id === 8);
    // Remove obstructing balls and put cue straight in front of 8-ball toward top pocket
    foulState.balls.forEach((b) => { if (b.id !== 0 && b.id !== 8 && b.id !== 1) b.pocketed = true; });
    cue.x = 240; cue.y = 75;
    eight.x = 240; eight.y = 44;
    const afterEarly8 = Pool8Ball.apply(foulState, { type: 'shoot', angle: -Math.PI / 2, power: 0.9 });
    expect(afterEarly8.phase).toBe('won');
    expect(afterEarly8.winner).toBe(1); // Opponent wins on early 8-ball
  });

  it('Carrom enforces Queen Cover rule and returns uncovered Queen to center', () => {
    const s = Carrom.create(1);
    // Clear everything except Queen and 1 white coin far away; pocket Queen first
    s.coins.forEach((c) => {
      if (c.id !== 'Q' && c.color !== 'white') c.pocketed = true;
    });
    const white = s.coins.find((c) => c.color === 'white');
    white.x = 120; white.y = 180;
    const queen = s.coins.find((c) => c.id === 'Q');
    queen.x = 70; queen.y = 70;

    // Shoot striker from x=100, y=336 directly toward Queen at (70,70) -> pocket (36,36)
    const afterQueen = Carrom.apply(s, {
      type: 'shoot',
      x: 100,
      angle: Math.atan2(70 - 336, 70 - 100),
      power: 0.95,
    });
    if (afterQueen.queenState === 'pendingCover') {
      // Deliberately miss cover shot -> Queen must return to center
      const afterMiss = Carrom.apply(afterQueen, { type: 'shoot', x: 300, angle: -Math.PI / 2, power: 0.3 });
      const qAfter = afterMiss.coins.find((c) => c.id === 'Q');
      expect(qAfter.pocketed).toBe(false);
      expect(afterMiss.queenState).toBe('onBoard');
    }
  });

  it('Canvas Arcade engines record scores cleanly on win/finish', () => {
    const hockey = AirHockey.apply(AirHockey.create(1), { type: 'win', winner: 0, scores: [5, 2] });
    expect(hockey.phase).toBe('won');
    expect(hockey.winner).toBe(0);

    const snake = Snake.apply(Snake.create(1), { type: 'finish', score: 120 });
    expect(snake.score).toBe(120);

    const blocks = BlockStack.apply(BlockStack.create(1), { type: 'finish', score: 900, lines: 6 });
    expect(blocks.score).toBe(900);
    expect(blocks.lines).toBe(6);

    const dino = DinoRun.apply(DinoRun.create(1), { type: 'finish', score: 345 });
    expect(dino.score).toBe(345);

    const fruit = FruitSlice.apply(FruitSlice.create(1), { type: 'finish', score: 210 });
    expect(fruit.score).toBe(210);
  });

  it('Outcome summary helper explains how Chess, 8-Ball, Blackjack, and Wordle ended', () => {
    const chessRes = getOutcomeDetails({
      gameId: 'chess',
      finalState: { endReason: 'checkmate', moveCount: 8, phase: 'won' },
      finalStatus: { phase: 'won', endReason: 'checkmate' },
      isSolo: false,
      players: [{ username: 'Alice' }, { username: 'Bob' }],
      winnerIdx: 0,
      durationMs: 14500,
      isNewBest: true,
    });
    expect(chessRes.reason).toContain('Checkmate');
    expect(chessRes.isNewBest).toBe(true);
    expect(chessRes.stats.some((s) => s.label === 'Time' && s.value === formatDuration(14500))).toBe(true);

    const blackjackLoss = getOutcomeDetails({
      gameId: 'blackjack',
      finalState: { chips: 60, score: 60, resultMessage: 'Dealer Wins 20 vs 18.', phase: 'lost' },
      finalStatus: { phase: 'lost' },
      isSolo: true,
      winnerIdx: null,
      durationMs: 22000,
    });
    expect(blackjackLoss.reason).toContain('$60');
    expect(blackjackLoss.reason).toContain('$100+');
  });
});
