// client/src/core/outcomeSummary.js — Unified "How You Won / Lost" Explainer & Match Stats

export function formatDuration(ms) {
  const safeMs = Math.max(0, Number(ms) || 0);
  if (safeMs < 1000) return `${safeMs}ms`;
  const totalSec = safeMs / 1000;
  if (totalSec < 60) return `${totalSec.toFixed(1)}s`;
  const m = Math.floor(totalSec / 60);
  const s = Math.floor(totalSec % 60);
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

function getPlayerLabel(players, idx, isBotOpponent) {
  if (idx === null || idx === undefined || idx === 'draw') return null;
  if (players?.[idx]?.username) return players[idx].username;
  if (isBotOpponent && idx === 1) return 'RoboRival';
  return idx === 0 ? 'Blue (P1)' : 'Red (P2)';
}

function getGameSpecificReason({ gameId, finalState, finalStatus, phase, winnerIdx, winnerName, isSolo }) {
  const s = finalState || {};
  const st = finalStatus || {};

  switch (gameId) {
    case 'chess': {
      const r = st.endReason || s.endReason;
      if (r === 'checkmate') return `${winnerName || 'Winner'} delivered Checkmate on move #${Math.floor((s.moveCount || 0) / 2) + 1}.`;
      if (r === 'stalemate') return 'Draw by Stalemate — side to move has no legal moves and is not in check.';
      if (r === '50-move') return 'Draw by 50-Move Rule (50 consecutive moves without capture or pawn push).';
      if (r === 'insufficient-material') return 'Draw by Insufficient Material — neither side can force checkmate.';
      break;
    }
    case 'carrom':
    case 'pool-8ball':
    case 'crazy-eights':
      if (s.lastNote || s.actionNote) return s.lastNote || s.actionNote;
      break;
    case 'blackjack':
      if (phase === 'won') return `Finished challenge with $${s.chips ?? s.score ?? 100} chips (Goal: $100+).`;
      return `Ended with $${s.chips ?? s.score ?? 0} chips (needed $100+ to profit). ${s.resultMessage || ''}`.trim();
    case 'solitaire':
      return `Stacked ${st.foundationCards ?? 52} / 52 cards onto suit foundations in ${s.moves || 0} moves.`;
    case 'minesweeper':
      if (phase === 'won') return 'Cleared every safe tile without detonating a single mine!';
      return 'Detonated a hidden mine — remaining mine locations are visible on the board below.';
    case 'wordle':
      if (phase === 'won') return `Guessed "${s.target}" in ${s.guesses?.length || 1} / ${s.maxGuesses || 6} tries!`;
      return `Used all ${s.maxGuesses || 6} guesses — the secret word was "${s.target || ''}".`;
    case 'hangman':
      if (phase === 'won') return `Rescued "${s.word}" with ${s.wrongCount || 0} wrong letters.`;
      return `Ran out of lives (${s.maxWrong || 6} misses) — the word was "${s.word || ''}".`;
    case 'speed-sudoku':
      if (phase === 'dnf') return `60s countdown expired (${st.filledCount || 0} / ${st.totalCells || 16} cells filled).`;
      return 'Solved the 4×4 Speed Sudoku grid before the timer hit zero!';
    case 'sudoku':
      return 'Completed the entire 9×9 Sudoku grid with zero conflicts!';
    case '2048': {
      const top = st.maxTile || 0;
      if (phase === 'won') return `Merged up to the ${top} tile!`;
      return `No valid merges or empty spaces remaining (Highest tile: ${top || 'N/A'}).`;
    }
    case 'color-flood':
      if (phase === 'won') return `Flooded the whole board in ${s.moves || 0} / ${s.maxMoves || 22} moves!`;
      return `Reached the ${s.maxMoves || 22}-move limit before flooding every tile.`;
    case 'simon-says':
      if (phase === 'won') return `Repeated every glowing sequence flawlessly!`;
      return `Clicked the wrong color pad on Round ${s.level || 1}.`;
    case 'othello':
      if (s.counts) {
        return phase === 'draw'
          ? `Tied board — Blue ${s.counts[0]} vs Red ${s.counts[1]} discs.`
          : `Final disc count: Blue ${s.counts[0]} – Red ${s.counts[1]}.`;
      }
      break;
    case 'dots-and-boxes':
    case 'mancala':
    case 'sos-duel':
      if (s.scores) {
        return phase === 'draw'
          ? `Deadlocked tie at ${s.scores[0]} – ${s.scores[1]}.`
          : `Final board score: ${s.scores[0]} – ${s.scores[1]}.`;
      }
      break;
    case 'air-hockey':
    case 'pong-duel':
      if (s.scores) return `Final scoreboard: Blue ${s.scores[0]} – Red ${s.scores[1]}.`;
      break;
    case 'quoridor':
      return `${winnerName || 'Winner'} navigated past all walls to reach the opposite goal row!`;
    case 'hex-bridge':
      return `${winnerName || 'Winner'} completed an unbroken Union-Find bridge across the board!`;
    case 'battleship':
      return `${winnerName || 'Winner'} located and sank every ship in the opponent's fleet!`;
    case 'tic-tac-toe':
    case 'connect-four':
    case 'gomoku':
    case 'ultimate-ttt':
      if (phase === 'draw') return 'Every playable cell filled with no winning line — Tie game.';
      return `${winnerName || 'Winner'} completed the winning line!`;
    case 'checkers':
      return `${winnerName || 'Winner'} captured or immobilized all enemy checkers!`;
    case 'nim-arena':
      return `${winnerName || 'Winner'} forced the winning pile configuration!`;
    case 'maze-runner':
      return 'Found the path from Start to Goal in the maze!';
    case 'tower-of-hanoi':
      return `Moved all disks to the target peg in ${s.moves || 0} moves (Optimal: ${s.optimalMoves || '?'}).`;
    case 'word-ladder':
      return `Bridged the word chain in ${Math.max(0, (s.chain?.length || 1) - 1)} steps (Optimal: ${s.optimalSteps || '?'}).`;
    case 'snake':
      return `Snake hit an obstacle or its own tail after scoring ${s.score || 0} pts.`;
    case 'block-stack':
      return `Stack reached the top after clearing ${s.lines || 0} lines (${s.score || 0} pts).`;
    case 'dino-run':
      return `Collided with a desert obstacle at distance ${s.score || 0}.`;
    case 'fruit-slice':
      return `Run ended with ${s.score || 0} slice points (missed 3 fruits or hit a bomb).`;
    case 'whack-a-mole':
      return `25-second blitz finished with ${s.score || 0} total points!`;
    case 'flappy-neon':
    case 'brick-breaker':
    case 'space-invaders':
      return `Run finished with a final score of ${s.score || 0} pts!`;
    default:
      break;
  }

  if (isSolo) {
    if (phase === 'won' || phase === 'finished') return 'Objective completed successfully!';
    if (phase === 'dnf') return 'Timer expired before completion.';
    return 'Game over — inspect the final board below to see what happened.';
  }
  if (phase === 'draw' || winnerIdx === 'draw') return 'Match ended in an even draw.';
  return `${winnerName || 'Winner'} secured the decisive win!`;
}

export function getOutcomeDetails({
  gameId,
  finalState,
  finalStatus,
  isSolo,
  players,
  isBotOpponent,
  winnerIdx,
  durationMs = 0,
  isNewBest = false,
}) {
  const s = finalState || {};
  const st = finalStatus || {};
  const phase = st.phase || s.phase || 'playing';
  const winnerName = getPlayerLabel(players, winnerIdx, isBotOpponent);

  const reason = getGameSpecificReason({
    gameId,
    finalState: s,
    finalStatus: st,
    phase,
    winnerIdx,
    winnerName,
    isSolo,
  });

  const stats = [];
  if (durationMs > 0) {
    stats.push({ label: 'Time', value: formatDuration(durationMs) });
  }
  if (s.score !== undefined && s.score !== null && s.score !== 0) {
    stats.push({ label: 'Score', value: `${s.score} pts` });
  }
  if (s.moveCount) {
    stats.push({ label: 'Moves', value: String(s.moveCount) });
  } else if (s.moves) {
    stats.push({ label: 'Moves', value: String(s.moves) });
  } else if (s.shotCount) {
    stats.push({ label: 'Shots', value: String(s.shotCount) });
  } else if (s.turnCount) {
    stats.push({ label: 'Turns', value: String(s.turnCount) });
  }
  if (s.lines !== undefined && gameId === 'block-stack') {
    stats.push({ label: 'Lines', value: String(s.lines) });
  }
  if (s.guesses && gameId === 'wordle') {
    stats.push({ label: 'Guesses', value: `${s.guesses.length}/${s.maxGuesses || 6}` });
  }
  if (s.chips !== undefined && gameId === 'blackjack') {
    stats.push({ label: 'Final Chips', value: `$${s.chips}` });
  }
  if (s.scores && Array.isArray(s.scores) && s.scores.length === 2) {
    stats.push({ label: 'Scoreboard', value: `${s.scores[0]} - ${s.scores[1]}` });
  }

  return {
    phase,
    reason,
    stats: stats.slice(0, 4),
    isNewBest: Boolean(isNewBest),
    winnerName,
  };
}
