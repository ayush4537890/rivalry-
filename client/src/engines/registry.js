import * as ticTacToeEngine from './ticTacToe.js';
import * as ticTacToeBot from '../bots/ticTacToeBot.js';

import * as connectFourEngine from './connectFour.js';
import * as connectFourBot from '../bots/connectFourBot.js';

import * as minesweeperEngine from './minesweeper.js';
import * as minesweeperBot from '../bots/minesweeperBot.js';

import * as sudokuEngine from './sudoku.js';
import * as sudokuBot from '../bots/sudokuBot.js';

import * as speedSudokuEngine from './speedSudoku.js';

import * as memoryEngine from './memory.js';
import * as memoryBot from '../bots/memoryBot.js';

import * as game2048Engine from './game2048.js';
import * as game2048Bot from '../bots/game2048Bot.js';

import * as nimArenaEngine from './nimArena.js';
import * as nimBot from '../bots/nimBot.js';

import * as towerOfHanoiEngine from './towerOfHanoi.js';
import * as mazeRunnerEngine from './mazeRunner.js';

// Batch 1 DSA Expansion
import * as hexBridgeEngine from './hexBridge.js';
import * as hexBridgeBot from '../bots/hexBridgeBot.js';
import * as wordLadderEngine from './wordLadder.js';
import * as othelloEngine from './othello.js';
import * as othelloBot from '../bots/othelloBot.js';
import * as bstRushEngine from './bstRush.js';

// Batch 2 1v1 Board & Strategy
import * as dotsAndBoxesEngine from './dotsAndBoxes.js';
import * as dotsAndBoxesBot from '../bots/dotsAndBoxesBot.js';
import * as rpsBlitzEngine from './rpsBlitz.js';
import * as rpsBlitzBot from '../bots/rpsBlitzBot.js';
import * as battleshipEngine from './battleship.js';
import * as battleshipBot from '../bots/battleshipBot.js';
import * as checkersEngine from './checkers.js';
import * as checkersBot from '../bots/checkersBot.js';
import * as mancalaEngine from './mancala.js';
import * as mancalaBot from '../bots/mancalaBot.js';
import * as gomokuEngine from './gomoku.js';
import * as gomokuBot from '../bots/gomokuBot.js';
import * as ultimateTttEngine from './ultimateTtt.js';
import * as ultimateTttBot from '../bots/ultimateTttBot.js';
import * as chompEngine from './chomp.js';
import * as chompBot from '../bots/chompBot.js';

// Batch 3 1v1 Arcade & Duel
import * as sosDuelEngine from './sosDuel.js';
import * as sosDuelBot from '../bots/sosDuelBot.js';
import * as quoridorEngine from './quoridor.js';
import * as quoridorBot from '../bots/quoridorBot.js';
import * as snakesLaddersEngine from './snakesLadders.js';
import * as snakesLaddersBot from '../bots/snakesLaddersBot.js';
import * as ludoMiniEngine from './ludoMini.js';
import * as ludoMiniBot from '../bots/ludoMiniBot.js';
import * as mathBlitzEngine from './mathBlitz.js';
import * as mathBlitzBot from '../bots/mathBlitzBot.js';
import * as pongDuelEngine from './pongDuel.js';
import * as pongDuelBot from '../bots/pongDuelBot.js';
import * as tankArtilleryEngine from './tankArtillery.js';
import * as tankArtilleryBot from '../bots/tankArtilleryBot.js';

// Batch 4 Solo Word & Logic Puzzles
import * as wordleEngine from './wordle.js';
import * as hangmanEngine from './hangman.js';
import * as typingBlitzEngine from './typingBlitz.js';
import * as nonogramEngine from './nonogram.js';
import * as colorFloodEngine from './colorFlood.js';
import * as lightsOutEngine from './lightsOut.js';
import * as fifteenPuzzleEngine from './fifteenPuzzle.js';
import * as game24Engine from './game24.js';

// Batch 5 Solo Reflex & Canvas Arcade
import * as numberGuessEngine from './numberGuess.js';
import * as simonSaysEngine from './simonSays.js';
import * as reactionTimeEngine from './reactionTime.js';
import * as whackAMoleEngine from './whackAMole.js';
import * as flappyNeonEngine from './flappyNeon.js';
import * as brickBreakerEngine from './brickBreaker.js';
import * as spaceInvadersEngine from './spaceInvaders.js';

// Batch 6 Classic Chess, Cards & Arcade Expansion (Non-DSA)
import * as chessEngine from './chess.js';
import * as chessBot from '../bots/chessBot.js';
import * as crazyEightsEngine from './crazyEights.js';
import * as crazyEightsBot from '../bots/crazyEightsBot.js';
import * as carromEngine from './carrom.js';
import * as carromBot from '../bots/carromBot.js';
import * as pool8BallEngine from './pool8Ball.js';
import * as pool8BallBot from '../bots/pool8BallBot.js';
import * as airHockeyEngine from './airHockey.js';
import * as airHockeyBot from '../bots/airHockeyBot.js';
import * as blackjackEngine from './blackjack.js';
import * as solitaireEngine from './solitaire.js';
import * as snakeEngine from './snake.js';
import * as blockStackEngine from './blockStack.js';
import * as dinoRunEngine from './dinoRun.js';
import * as fruitSliceEngine from './fruitSlice.js';

export const GAME_REGISTRY = [
  // ── 1v1 Rivalry Games (Turn-based & Head-to-Head) ──
  {
    id: 'tic-tac-toe',
    name: 'Tic-Tac-Toe',
    category: 'Strategy',
    icon: '✳',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Three in a row. Blue (X) vs Red (O) with Minimax AI.',
    engine: ticTacToeEngine,
    bot: ticTacToeBot,
  },
  {
    id: 'connect-four',
    name: 'Connect Four',
    category: 'Strategy',
    icon: '◉',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Connect four in a row. Blue discs vs Red discs with 7-column stacks.',
    engine: connectFourEngine,
    bot: connectFourBot,
  },
  {
    id: 'memory',
    name: 'Memory Card Flip',
    category: 'Arcade',
    icon: '▧',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Flip emoji pairs. Match to earn extra turns; build combo streaks.',
    engine: memoryEngine,
    bot: memoryBot,
  },
  {
    id: 'minesweeper',
    name: 'Minesweeper Race',
    category: 'Puzzle',
    icon: '✹',
    format: 'race',
    modeType: 'versus',
    description: 'Identical seeded minefields. BFS flood-fill cascade; clear safely to win.',
    engine: minesweeperEngine,
    bot: minesweeperBot,
  },
  {
    id: 'nim-arena',
    name: 'Nim Battle',
    category: 'Strategy',
    icon: '🪙',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Remove tokens from any single pile. Take the last token to win using Bitwise XOR.',
    engine: nimArenaEngine,
    bot: nimBot,
  },
  {
    id: 'hex-bridge',
    name: 'Hex Bridge',
    category: 'Strategy',
    icon: '⬡',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Connect opposite borders on a 7×7 hex grid using Union-Find.',
    engine: hexBridgeEngine,
    bot: hexBridgeBot,
  },
  {
    id: 'othello',
    name: 'Othello / Reversi',
    category: 'Strategy',
    icon: '⚫',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Bracket and flip opponent discs in 8 directions on an 8×8 board.',
    engine: othelloEngine,
    bot: othelloBot,
  },
  {
    id: 'dots-and-boxes',
    name: 'Dots & Boxes',
    category: 'Strategy',
    icon: '🔲',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Draw lines between dots to claim boxes and earn bonus turns.',
    engine: dotsAndBoxesEngine,
    bot: dotsAndBoxesBot,
  },
  {
    id: 'rps-blitz',
    name: 'Rock Paper Scissors',
    category: 'Arcade',
    icon: '✊',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Best-of-5 Rock Paper Scissors blitz against RoboRival or local friend.',
    engine: rpsBlitzEngine,
    bot: rpsBlitzBot,
  },
  {
    id: 'battleship',
    name: 'Battleship Mini',
    category: 'Strategy',
    icon: '🚢',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Hunt and sink 3 hidden enemy ships on a 6×6 ocean grid.',
    engine: battleshipEngine,
    bot: battleshipBot,
  },
  {
    id: 'checkers',
    name: 'Checkers',
    category: 'Strategy',
    icon: '👑',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Classic 8×8 diagonal board with mandatory jumps and King promotions.',
    engine: checkersEngine,
    bot: checkersBot,
  },
  {
    id: 'mancala',
    name: 'Mancala (Kalah)',
    category: 'Strategy',
    icon: '🥜',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Sow seeds, capture opposite pits, and collect the most in your store.',
    engine: mancalaEngine,
    bot: mancalaBot,
  },
  {
    id: 'gomoku',
    name: 'Gomoku (5-in-a-Row)',
    category: 'Strategy',
    icon: '⭕',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Align 5 stones in any direction on an 11×11 board.',
    engine: gomokuEngine,
    bot: gomokuBot,
  },
  {
    id: 'ultimate-ttt',
    name: 'Ultimate Tic-Tac-Toe',
    category: 'Strategy',
    icon: '⊞',
    format: 'turn-based',
    modeType: 'versus',
    description: '9 nested 3×3 boards with the Free Move rule.',
    engine: ultimateTttEngine,
    bot: ultimateTttBot,
  },
  {
    id: 'chomp',
    name: 'Chomp',
    category: 'Strategy',
    icon: '🍫',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Eat chocolate chunks from top-right without touching the poison square.',
    engine: chompEngine,
    bot: chompBot,
  },
  {
    id: 'sos-duel',
    name: 'SOS Grid Duel',
    category: 'Strategy',
    icon: '🔤',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Place S or O on a 6×6 grid; each S-O-S triplet scores and grants a turn.',
    engine: sosDuelEngine,
    bot: sosDuelBot,
  },
  {
    id: 'quoridor',
    name: 'Quoridor Mini',
    category: 'Strategy',
    icon: '🧱',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Race to the opposite side while blocking rivals with BFS-checked walls.',
    engine: quoridorEngine,
    bot: quoridorBot,
  },
  {
    id: 'snakes-ladders',
    name: 'Snakes & Ladders',
    category: 'Arcade',
    icon: '🐍',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Climb ladders and dodge snakes in a seeded race to Square 100.',
    engine: snakesLaddersEngine,
    bot: snakesLaddersBot,
  },
  {
    id: 'ludo-mini',
    name: 'Ludo Mini Sprint',
    category: 'Arcade',
    icon: '🎲',
    format: 'turn-based',
    modeType: 'versus',
    description: '2-token track sprint with safe stars, captures, and 6-bonus rolls.',
    engine: ludoMiniEngine,
    bot: ludoMiniBot,
  },
  {
    id: 'math-blitz',
    name: 'Math Blitz 1v1',
    category: 'Puzzle',
    icon: '🧮',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Fast integer arithmetic duel—first to 5 correct answers wins.',
    engine: mathBlitzEngine,
    bot: mathBlitzBot,
  },
  {
    id: 'pong-duel',
    name: 'Neon Pong 1v1',
    category: 'Arcade',
    icon: '🏓',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Real-time canvas paddle duel (W/S vs ↑/↓ or AI). First to 5 wins.',
    engine: pongDuelEngine,
    bot: pongDuelBot,
  },
  {
    id: 'tank-artillery',
    name: 'Tank Artillery',
    category: 'Arcade',
    icon: '🎯',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Adjust angle, power, and wind physics to destroy the rival tank.',
    engine: tankArtilleryEngine,
    bot: tankArtilleryBot,
  },

  // ── Solo Puzzle & Arcade Games ──
  {
    id: '2048',
    name: '2048 Classic',
    category: 'Arcade',
    icon: '◈',
    format: 'solo',
    modeType: 'solo',
    description: 'Merge number tiles to reach 512, 1024, or 2048. Matrix row compression.',
    engine: game2048Engine,
    bot: game2048Bot,
  },
  {
    id: 'sudoku',
    name: 'Sudoku 9×9',
    category: 'Puzzle',
    icon: '▦',
    format: 'solo',
    modeType: 'solo',
    description: 'Classic 9×9 logic grid with instant O(1) conflict validation.',
    engine: sudokuEngine,
    bot: sudokuBot,
  },
  {
    id: 'speed-sudoku',
    name: 'Speed Sudoku',
    category: 'Puzzle',
    icon: '⌁',
    format: 'solo',
    modeType: 'solo',
    description: 'Race against the countdown timer in 4×4 or 6×6 subgrids.',
    engine: speedSudokuEngine,
    bot: sudokuBot,
  },
  {
    id: 'tower-of-hanoi',
    name: 'Tower of Hanoi',
    category: 'Puzzle',
    icon: '🗼',
    format: 'solo',
    modeType: 'solo',
    description: 'Move all 4 discs to Peg C using 3 LIFO Stacks.',
    engine: towerOfHanoiEngine,
    bot: null,
  },
  {
    id: 'maze-runner',
    name: 'Maze Runner',
    category: 'Puzzle',
    icon: '🧭',
    format: 'solo',
    modeType: 'solo',
    description: 'Navigate a DFS-generated 9×9 labyrinth vs BFS shortest path.',
    engine: mazeRunnerEngine,
    bot: null,
  },
  {
    id: 'word-ladder',
    name: 'Word Ladder',
    category: 'Puzzle',
    icon: '🪜',
    format: 'solo',
    modeType: 'solo',
    description: 'Transform a 4-letter start word to target using Trie + BFS shortest path.',
    engine: wordLadderEngine,
    bot: null,
  },
  {
    id: 'bst-rush',
    name: 'BST Rush',
    category: 'Puzzle',
    icon: '🌳',
    format: 'solo',
    modeType: 'solo',
    description: 'Route incoming numbers into Left/Right Binary Search Tree branches.',
    engine: bstRushEngine,
    bot: null,
  },
  {
    id: 'wordle',
    name: 'Wordle 5-Letter',
    category: 'Puzzle',
    icon: '🟩',
    format: 'solo',
    modeType: 'solo',
    description: 'Guess the hidden 5-letter word in 6 tries with 2-pass color clues.',
    engine: wordleEngine,
    bot: null,
  },
  {
    id: 'hangman',
    name: 'Hangman Rescue',
    category: 'Puzzle',
    icon: '🔤',
    format: 'solo',
    modeType: 'solo',
    description: 'Uncover tech, science, and country words before 6 mistakes.',
    engine: hangmanEngine,
    bot: null,
  },
  {
    id: 'typing-blitz',
    name: 'Typing Speed Blitz',
    category: 'Arcade',
    icon: '⌨️',
    format: 'solo',
    modeType: 'solo',
    description: 'Type 15 queued tech & arcade words as fast as possible.',
    engine: typingBlitzEngine,
    bot: null,
  },
  {
    id: 'nonogram',
    name: 'Nonogram 5×5',
    category: 'Puzzle',
    icon: '🖼️',
    format: 'solo',
    modeType: 'solo',
    description: 'Fill the 5×5 Picross grid matching every row and column clue.',
    engine: nonogramEngine,
    bot: null,
  },
  {
    id: 'color-flood',
    name: 'Color Flood',
    category: 'Puzzle',
    icon: '🎨',
    format: 'solo',
    modeType: 'solo',
    description: 'Unify the 10×10 color board from the top-left corner in ≤ 22 moves.',
    engine: colorFloodEngine,
    bot: null,
  },
  {
    id: 'lights-out',
    name: 'Lights Out',
    category: 'Puzzle',
    icon: '💡',
    format: 'solo',
    modeType: 'solo',
    description: 'Toggle lights and their 4 neighbors until all 25 tiles are off.',
    engine: lightsOutEngine,
    bot: null,
  },
  {
    id: 'fifteen-puzzle',
    name: 'Sliding 15-Puzzle',
    category: 'Puzzle',
    icon: '🔢',
    format: 'solo',
    modeType: 'solo',
    description: 'Order tiles 1–15 on a parity-verified solvable 4×4 board.',
    engine: fifteenPuzzleEngine,
    bot: null,
  },
  {
    id: 'game-24',
    name: '24-Game Solver',
    category: 'Puzzle',
    icon: '🃏',
    format: 'solo',
    modeType: 'solo',
    description: 'Combine 4 dealt cards with +, -, *, / to equal exactly 24.',
    engine: game24Engine,
    bot: null,
  },
  {
    id: 'number-guess',
    name: 'Hot/Cold Guess',
    category: 'Puzzle',
    icon: '🔍',
    format: 'solo',
    modeType: 'solo',
    description: 'Find the hidden number (1–100) using binary search deduction.',
    engine: numberGuessEngine,
    bot: null,
  },
  {
    id: 'simon-says',
    name: 'Simon Says',
    category: 'Arcade',
    icon: '🟥',
    format: 'solo',
    modeType: 'solo',
    description: 'Watch and repeat increasingly long glowing color sequences.',
    engine: simonSaysEngine,
    bot: null,
  },
  {
    id: 'reaction-time',
    name: 'Reaction Reflex',
    category: 'Arcade',
    icon: '⚡',
    format: 'solo',
    modeType: 'solo',
    description: 'Click the moment the panel turns green across 3 reflex rounds.',
    engine: reactionTimeEngine,
    bot: null,
  },
  {
    id: 'whack-a-mole',
    name: 'Whack-a-Mole',
    category: 'Arcade',
    icon: '🐹',
    format: 'solo',
    modeType: 'solo',
    description: '25-second arcade blitz; hit regular & golden moles for high scores.',
    engine: whackAMoleEngine,
    bot: null,
  },
  {
    id: 'flappy-neon',
    name: 'Flappy Neon',
    category: 'Arcade',
    icon: '🐤',
    format: 'solo',
    modeType: 'solo',
    description: 'Tap or press Space to fly through neon pipes.',
    engine: flappyNeonEngine,
    bot: null,
  },
  {
    id: 'brick-breaker',
    name: 'Brick Breaker',
    category: 'Arcade',
    icon: '🧱',
    format: 'solo',
    modeType: 'solo',
    description: 'Bounce the ball with your paddle to shatter all 28 bricks.',
    engine: brickBreakerEngine,
    bot: null,
  },
  {
    id: 'space-invaders',
    name: 'Space Invaders Mini',
    category: 'Arcade',
    icon: '👾',
    format: 'solo',
    modeType: 'solo',
    description: 'Defend the base and blast all 21 descending alien invaders.',
    engine: spaceInvadersEngine,
    bot: null,
  },
  // ── Classic Chess, Cards & Non-DSA Arcade Expansion ──
  {
    id: 'chess',
    name: 'Classic Chess',
    category: 'Strategy',
    icon: '♞',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Full 8x8 Chess with castling, en passant, promotion & Alpha-Beta AI.',
    engine: chessEngine,
    bot: chessBot,
  },
  {
    id: 'crazy-eights',
    name: 'Switch Cards (Crazy 8s)',
    category: 'Cards',
    icon: '🃏',
    format: 'turn-based',
    modeType: 'versus',
    description: 'UNO-style 1v1 shedding game: match suit/rank, drop +2, Skip & Wild 8s.',
    engine: crazyEightsEngine,
    bot: crazyEightsBot,
  },
  {
    id: 'carrom',
    name: 'Carrom Striker',
    category: 'Arcade',
    icon: '🥏',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Aim & strike coins into corner pockets. Clear your color & pocket the Queen.',
    engine: carromEngine,
    bot: carromBot,
  },
  {
    id: 'pool-8ball',
    name: '8-Ball Pool Mini',
    category: 'Arcade',
    icon: '🎱',
    format: 'turn-based',
    modeType: 'versus',
    description: 'Blue Solids vs Red Stripes. Clear your group and sink the 8-ball cleanly.',
    engine: pool8BallEngine,
    bot: pool8BallBot,
  },
  {
    id: 'air-hockey',
    name: 'Air Hockey',
    category: 'Arcade',
    icon: '🏒',
    format: 'arcade',
    modeType: 'versus',
    description: 'Fast real-time neon rink duel. First to 5 goals takes the match.',
    engine: airHockeyEngine,
    bot: airHockeyBot,
  },
  {
    id: 'blackjack',
    name: 'Blackjack 21',
    category: 'Cards',
    icon: '🂡',
    format: 'solo',
    modeType: 'solo',
    description: '5-hand casino showdown vs Dealer. Hit, Stand, or Double Down to beat $100.',
    engine: blackjackEngine,
    bot: null,
  },
  {
    id: 'solitaire',
    name: 'Klondike Solitaire',
    category: 'Cards',
    icon: '♠️',
    format: 'solo',
    modeType: 'solo',
    description: 'Classic 7-column Klondike patience. Build all 4 suit foundations Ace to King.',
    engine: solitaireEngine,
    bot: null,
  },
  {
    id: 'snake',
    name: 'Classic Snake',
    category: 'Arcade',
    icon: '🐍',
    format: 'solo',
    modeType: 'solo',
    description: 'Eat apples, grow longer, and dodge walls and your own tail.',
    engine: snakeEngine,
    bot: null,
  },
  {
    id: 'block-stack',
    name: 'Block Stacker',
    category: 'Arcade',
    icon: '🟦',
    format: 'solo',
    modeType: 'solo',
    description: 'Classic 10x20 falling block puzzle with ghost preview, hard drop & line clears.',
    engine: blockStackEngine,
    bot: null,
  },
  {
    id: 'dino-run',
    name: 'Dino Jump Run',
    category: 'Arcade',
    icon: '🦖',
    format: 'solo',
    modeType: 'solo',
    description: 'Jump cacti, duck flying dinos, and survive accelerating desert speeds.',
    engine: dinoRunEngine,
    bot: null,
  },
  {
    id: 'fruit-slice',
    name: 'Fruit Slice Dojo',
    category: 'Arcade',
    icon: '🍉',
    format: 'solo',
    modeType: 'solo',
    description: 'Swipe across flying fruits for juicy high scores while dodging bombs.',
    engine: fruitSliceEngine,
    bot: null,
  },
];

export function getGame(id) {
  return GAME_REGISTRY.find((game) => game.id === id) || GAME_REGISTRY[0];
}

export function getVersusGames() {
  return GAME_REGISTRY.filter((game) => game.modeType === 'versus');
}

export function getSoloGames() {
  return GAME_REGISTRY.filter((game) => game.modeType === 'solo');
}
