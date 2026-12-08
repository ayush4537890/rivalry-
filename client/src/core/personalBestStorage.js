// client/src/core/personalBestStorage.js — Lightweight Local Personal Best Records
const STORAGE_KEY = 'ra_personal_bests_v1';

const GAME_METRIC_CONFIG = {
  '2048': { name: '2048 Sliding Puzzle', type: 'score', unit: 'pts', icon: '🔢' },
  'minesweeper': { name: 'Minesweeper Race', type: 'time', unit: 'time', icon: '💣' },
  'speed-sudoku': { name: 'Speed Sudoku', type: 'time', unit: 'time', icon: '⚡' },
  'sudoku': { name: 'Sudoku (9x9 Classic)', type: 'time', unit: 'time', icon: '🧩' },
  'memory': { name: 'Memory Card Flip', type: 'time', unit: 'time', icon: '🎴' },
  'tic-tac-toe': { name: 'Tic-Tac-Toe', type: 'streak', unit: 'wins', icon: '❌' },
  'connect-four': { name: 'Connect Four', type: 'streak', unit: 'wins', icon: '🔴' },
  'nim-arena': { name: 'Nim Battle', type: 'streak', unit: 'wins', icon: '🪙' },
  'tower-of-hanoi': { name: 'Tower of Hanoi', type: 'time', unit: 'time', icon: '🗼' },
  'maze-runner': { name: 'Maze Runner', type: 'time', unit: 'time', icon: '🧭' },
  'hex-bridge': { name: 'Hex Bridge', type: 'streak', unit: 'wins', icon: '⬡' },
  'word-ladder': { name: 'Word Ladder', type: 'time', unit: 'time', icon: '🪜' },
  'othello': { name: 'Othello / Reversi', type: 'streak', unit: 'wins', icon: '⚫' },
  'bst-rush': { name: 'BST Rush', type: 'score', unit: 'pts', icon: '🌳' },
  'dots-and-boxes': { name: 'Dots & Boxes', type: 'streak', unit: 'wins', icon: '🔲' },
  'rps-blitz': { name: 'Rock Paper Scissors', type: 'streak', unit: 'wins', icon: '✊' },
  'battleship': { name: 'Battleship Mini', type: 'streak', unit: 'wins', icon: '🚢' },
  'checkers': { name: 'Checkers', type: 'streak', unit: 'wins', icon: '👑' },
  'mancala': { name: 'Mancala (Kalah)', type: 'streak', unit: 'wins', icon: '🥜' },
  'gomoku': { name: 'Gomoku (5-in-a-Row)', type: 'streak', unit: 'wins', icon: '⭕' },
  'ultimate-ttt': { name: 'Ultimate Tic-Tac-Toe', type: 'streak', unit: 'wins', icon: '⊞' },
  'chomp': { name: 'Chomp', type: 'streak', unit: 'wins', icon: '🍫' },
  'sos-duel': { name: 'SOS Grid Duel', type: 'streak', unit: 'wins', icon: '🔤' },
  'quoridor': { name: 'Quoridor Mini', type: 'streak', unit: 'wins', icon: '🧱' },
  'snakes-ladders': { name: 'Snakes & Ladders', type: 'streak', unit: 'wins', icon: '🐍' },
  'ludo-mini': { name: 'Ludo Mini Sprint', type: 'streak', unit: 'wins', icon: '🎲' },
  'math-blitz': { name: 'Math Blitz 1v1', type: 'streak', unit: 'wins', icon: '🧮' },
  'pong-duel': { name: 'Neon Pong 1v1', type: 'streak', unit: 'wins', icon: '🏓' },
  'tank-artillery': { name: 'Tank Artillery', type: 'streak', unit: 'wins', icon: '🎯' },
  'wordle': { name: 'Wordle 5-Letter', type: 'time', unit: 'time', icon: '🟩' },
  'hangman': { name: 'Hangman Rescue', type: 'time', unit: 'time', icon: '🔤' },
  'typing-blitz': { name: 'Typing Speed Blitz', type: 'time', unit: 'time', icon: '⌨️' },
  'nonogram': { name: 'Nonogram 5×5', type: 'time', unit: 'time', icon: '🖼️' },
  'color-flood': { name: 'Color Flood', type: 'time', unit: 'time', icon: '🎨' },
  'lights-out': { name: 'Lights Out', type: 'time', unit: 'time', icon: '💡' },
  'fifteen-puzzle': { name: 'Sliding 15-Puzzle', type: 'time', unit: 'time', icon: '🔢' },
  'game-24': { name: '24-Game Solver', type: 'time', unit: 'time', icon: '🃏' },
  'number-guess': { name: 'Hot/Cold Guess', type: 'time', unit: 'time', icon: '🔍' },
  'simon-says': { name: 'Simon Says', type: 'score', unit: 'pts', icon: '🟥' },
  'reaction-time': { name: 'Reaction Reflex', type: 'time', unit: 'time', icon: '⚡' },
  'whack-a-mole': { name: 'Whack-a-Mole', type: 'score', unit: 'pts', icon: '🐹' },
  'flappy-neon': { name: 'Flappy Neon', type: 'score', unit: 'pts', icon: '🐤' },
  'brick-breaker': { name: 'Brick Breaker', type: 'score', unit: 'pts', icon: '🧱' },
  'space-invaders': { name: 'Space Invaders Mini', type: 'score', unit: 'pts', icon: '👾' },
  'chess': { name: 'Classic Chess', type: 'streak', unit: 'wins', icon: '♞' },
  'crazy-eights': { name: 'Switch Cards (Crazy 8s)', type: 'streak', unit: 'wins', icon: '🃏' },
  'carrom': { name: 'Carrom Striker', type: 'streak', unit: 'wins', icon: '🥏' },
  'pool-8ball': { name: '8-Ball Pool Mini', type: 'streak', unit: 'wins', icon: '🎱' },
  'air-hockey': { name: 'Air Hockey', type: 'streak', unit: 'wins', icon: '🏒' },
  'blackjack': { name: 'Blackjack 21', type: 'score', unit: 'pts', icon: '🂡' },
  'solitaire': { name: 'Klondike Solitaire', type: 'time', unit: 'time', icon: '♠️' },
  'snake': { name: 'Classic Snake', type: 'score', unit: 'pts', icon: '🐍' },
  'block-stack': { name: 'Block Stacker', type: 'score', unit: 'pts', icon: '🟦' },
  'dino-run': { name: 'Dino Jump Run', type: 'score', unit: 'pts', icon: '🦖' },
  'fruit-slice': { name: 'Fruit Slice Dojo', type: 'score', unit: 'pts', icon: '🍉' },
};

function formatTime(ms) {
  if (!ms || ms <= 0) return '0:00.000';
  const totalSec = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  const milli = ms % 1000;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}.${milli.toString().padStart(3, '0')}`;
}

export function getPersonalBests() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch (err) {
    console.warn('[personalBestStorage] read error:', err);
    return {};
  }
}

export function recordGameResult({ gameId, gameName, score = 0, timeMs = 0, won = false }) {
  if (!gameId) return { isNewBest: false };

  try {
    const allBests = getPersonalBests();
    const config = GAME_METRIC_CONFIG[gameId] || {
      name: gameName || 'Game',
      type: 'score',
      unit: 'pts',
      icon: '🎮',
    };

    const current = allBests[gameId] || {
      gameId,
      gameName: config.name,
      icon: config.icon,
      type: config.type,
      bestValue: null,
      display: 'No record yet',
      currentStreak: 0,
      achievedAt: null,
    };

    let isNewBest = false;
    const now = Date.now();

    if (config.type === 'score') {
      const numScore = Number(score) || 0;
      if (current.bestValue === null || numScore > current.bestValue) {
        current.bestValue = numScore;
        current.display = `${numScore.toLocaleString()} pts`;
        current.achievedAt = now;
        isNewBest = true;
      }
    } else if (config.type === 'time') {
      const numTime = Number(timeMs) || 0;
      if (won && numTime > 0) {
        if (current.bestValue === null || numTime < current.bestValue) {
          current.bestValue = numTime;
          current.display = formatTime(numTime);
          current.achievedAt = now;
          isNewBest = true;
        }
      }
    } else if (config.type === 'streak') {
      if (won) {
        const streak = (current.currentStreak || 0) + 1;
        current.currentStreak = streak;
        if (current.bestValue === null || streak > current.bestValue) {
          current.bestValue = streak;
          current.display = `${streak} ${streak === 1 ? 'Win' : 'Wins'} Streak`;
          current.achievedAt = now;
          isNewBest = true;
        }
      } else {
        current.currentStreak = 0;
      }
    }

    allBests[gameId] = current;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allBests));

    return { isNewBest, record: current };
  } catch (err) {
    console.warn('[personalBestStorage] save error:', err);
    return { isNewBest: false };
  }
}

export function getAllConfiguredGames() {
  return GAME_METRIC_CONFIG;
}
