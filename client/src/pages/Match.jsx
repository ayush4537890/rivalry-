// client/src/pages/Match.jsx — Main Battleground & Series Orchestrator
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { createSeries, recordRound, nextGame, seriesWinner } from '../core/series.js';
import { createStopwatch, createCountdown } from '../core/stopwatch.js';
import { getGame } from '../engines/registry.js';
import { useSound } from '../audio/SoundContext.jsx';
import api from '../net/api.js';
import { socket, sendMove, requestRematch, acceptRematch } from '../net/socket.js';
import { saveRivalryResult } from '../core/rivalryStorage.js';
import { saveMatchRecord } from '../core/matchHistoryStorage.js';
import { recordGameResult } from '../core/personalBestStorage.js';
import { getOutcomeDetails } from '../core/outcomeSummary.js';

import SeriesScore from '../components/SeriesScore.jsx';
import Countdown321 from '../components/Countdown321.jsx';
import CrushedStamp from '../components/CrushedStamp.jsx';
import LoserFlash from '../components/LoserFlash.jsx';
import DSAInspector from '../components/DSAInspector.jsx';
import Timer from '../components/Timer.jsx';

// Game View Components (Pure Solo + 1v1 Versus)
import TicTacToeView from '../games/TicTacToeView.jsx';
import ConnectFourView from '../games/ConnectFourView.jsx';
import MemoryView from '../games/MemoryView.jsx';
import MinesweeperView from '../games/MinesweeperView.jsx';
import SudokuView from '../games/SudokuView.jsx';
import SpeedSudokuView from '../games/SpeedSudokuView.jsx';
import Game2048View from '../games/Game2048View.jsx';
import NimArenaView from '../games/NimArenaView.jsx';
import TowerOfHanoiView from '../games/TowerOfHanoiView.jsx';
import MazeRunnerView from '../games/MazeRunnerView.jsx';
import HexBridgeView from '../games/HexBridgeView.jsx';
import WordLadderView from '../games/WordLadderView.jsx';
import OthelloView from '../games/OthelloView.jsx';
import BstRushView from '../games/BstRushView.jsx';
import DotsAndBoxesView from '../games/DotsAndBoxesView.jsx';
import RpsBlitzView from '../games/RpsBlitzView.jsx';
import BattleshipView from '../games/BattleshipView.jsx';
import CheckersView from '../games/CheckersView.jsx';
import MancalaView from '../games/MancalaView.jsx';
import GomokuView from '../games/GomokuView.jsx';
import UltimateTttView from '../games/UltimateTttView.jsx';
import ChompView from '../games/ChompView.jsx';
import SosDuelView from '../games/SosDuelView.jsx';
import QuoridorView from '../games/QuoridorView.jsx';
import SnakesLaddersView from '../games/SnakesLaddersView.jsx';
import LudoMiniView from '../games/LudoMiniView.jsx';
import MathBlitzView from '../games/MathBlitzView.jsx';
import PongDuelView from '../games/PongDuelView.jsx';
import TankArtilleryView from '../games/TankArtilleryView.jsx';
import WordleView from '../games/WordleView.jsx';
import HangmanView from '../games/HangmanView.jsx';
import TypingBlitzView from '../games/TypingBlitzView.jsx';
import NonogramView from '../games/NonogramView.jsx';
import ColorFloodView from '../games/ColorFloodView.jsx';
import LightsOutView from '../games/LightsOutView.jsx';
import FifteenPuzzleView from '../games/FifteenPuzzleView.jsx';
import Game24View from '../games/Game24View.jsx';
import NumberGuessView from '../games/NumberGuessView.jsx';
import SimonSaysView from '../games/SimonSaysView.jsx';
import ReactionTimeView from '../games/ReactionTimeView.jsx';
import WhackAMoleView from '../games/WhackAMoleView.jsx';
import FlappyNeonView from '../games/FlappyNeonView.jsx';
import BrickBreakerView from '../games/BrickBreakerView.jsx';
import SpaceInvadersView from '../games/SpaceInvadersView.jsx';
import ChessView from '../games/ChessView.jsx';
import CrazyEightsView from '../games/CrazyEightsView.jsx';
import CarromView from '../games/CarromView.jsx';
import Pool8BallView from '../games/Pool8BallView.jsx';
import AirHockeyView from '../games/AirHockeyView.jsx';
import BlackjackView from '../games/BlackjackView.jsx';
import SolitaireView from '../games/SolitaireView.jsx';
import SnakeView from '../games/SnakeView.jsx';
import BlockStackView from '../games/BlockStackView.jsx';
import DinoRunView from '../games/DinoRunView.jsx';
import FruitSliceView from '../games/FruitSliceView.jsx';

export default function Match() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const { playSound } = useSound();

  const urlGameId = params.gameId;
  const isUrlSolo = urlGameId ? getGame(urlGameId).modeType === 'solo' : false;

  const rawConfig = location.state || {
    format: 1,
    titleMode: false,
    games: [urlGameId || 'tic-tac-toe'],
    players: isUrlSolo
      ? [{ id: 'p1', username: 'Player 1' }]
      : [
          { id: 'p1', username: 'Player 1' },
          { id: 'bot_med', username: 'RoboRival MEDIUM', isBot: true, botDifficulty: 'medium' },
        ],
    isOnline: false,
    isSolo: isUrlSolo,
  };

  const isSolo = Boolean(rawConfig.isSolo);
  const isOnline = Boolean(rawConfig.isOnline);
  const myPlayerIndex = rawConfig.myPlayerIndex !== undefined ? rawConfig.myPlayerIndex : 0;
  const isBotOpponent = Boolean(rawConfig.players?.[1]?.isBot);

  const config = {
    ...rawConfig,
    format: isSolo ? 1 : rawConfig.format || 1,
    games: rawConfig.games?.length ? rawConfig.games : ['tic-tac-toe'],
    titleMode: isBotOpponent || isSolo ? false : Boolean(rawConfig.titleMode),
  };

  const [series, setSeries] = useState(() => createSeries(config));
  const [roundPhase, setRoundPhase] = useState('countdown'); // 'countdown', 'playing', 'round-end', 'series-end'

  const initialGameId = nextGame(series) || config.games[0] || 'tic-tac-toe';
  const [currentGameId, setCurrentGameId] = useState(initialGameId);

  // Dynamic Browser Tab Title
  useEffect(() => {
    const game = getGame(currentGameId);
    document.title = `Play ${game.name} — Rivalry Arena`;
  }, [currentGameId]);
  const [engineInstance, setEngineInstance] = useState(() => getGame(initialGameId).engine);
  const [engineState, setEngineState] = useState(() => {
    const game = getGame(initialGameId);
    const roundSeed = config.seed || Date.now();
    if (initialGameId === 'speed-sudoku') {
      return game.engine.create(roundSeed, { size: 4, timeLimitMs: 60000 });
    }
    return game.engine.create(roundSeed);
  });

  const [winnerOverlay, setWinnerOverlay] = useState(null); // 'crushed', 'loser', null
  const [rematchOffer, setRematchOffer] = useState(null); // name of requester if rematch requested
  const [matchGeneration, setMatchGeneration] = useState(0);
  const [seriesEndDetails, setSeriesEndDetails] = useState(null);
  const [modalRevealed, setModalRevealed] = useState(false);

  // Stopwatch / timer ref
  const stopwatchRef = useRef(createStopwatch());
  const countdownRef = useRef(null);
  const revealTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    };
  }, []);

  // Load and start new round
  const startRound = useCallback((gameId) => {
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    setModalRevealed(false);
    const game = getGame(gameId);
    setEngineInstance(game.engine);
    const roundSeed = (config.seed ? config.seed + matchGeneration * 1000 : Date.now()) + series.round * 100;

    stopwatchRef.current.reset();
    stopwatchRef.current.start();

    let initial = null;
    if (gameId === 'speed-sudoku') {
      countdownRef.current = createCountdown(60000);
      initial = game.engine.create(roundSeed, { size: 4, timeLimitMs: 60000 });
      countdownRef.current.start();
    } else {
      countdownRef.current = null;
      initial = game.engine.create(roundSeed);
    }

    setEngineState(initial);
    setRoundPhase('playing');
  }, [config.seed, matchGeneration, series.round]);

  // Restart whole match / series (Rematch)
  const resetAndRestartMatch = useCallback(() => {
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    setWinnerOverlay(null);
    setRematchOffer(null);
    setSeriesEndDetails(null);
    setModalRevealed(false);
    setMatchGeneration((g) => g + 1);
    const freshSeries = createSeries(config);
    setSeries(freshSeries);
    const firstGame = nextGame(freshSeries) || config.games?.[0] || 'tic-tac-toe';
    setCurrentGameId(firstGame);

    // Pre-initialize fresh engine state for the new match
    const game = getGame(firstGame);
    setEngineInstance(game.engine);
    const roundSeed = Date.now();
    const initial =
      firstGame === 'speed-sudoku'
        ? game.engine.create(roundSeed, { size: 4, timeLimitMs: 60000 })
        : game.engine.create(roundSeed);
    setEngineState(initial);
    setRoundPhase('countdown');
  }, [config]);

  // Handle engine action from UI, Bot, or Remote Socket
  const handleEngineAction = useCallback((action, isRemote = false, isBotMove = false) => {
    if (!engineInstance || !engineState) return;

    // Turn-based validation: block local moves out of turn (online or during RoboRival's delay)
    const game = getGame(currentGameId);
    if (isOnline && game.format === 'turn-based' && !isRemote) {
      if (engineState.currentPlayer !== myPlayerIndex) {
        console.warn('Blocked move: Not your turn!');
        return;
      }
    }
    if (!isOnline && !isRemote && !isBotMove && !isSolo && isBotOpponent && game.format === 'turn-based') {
      if (engineState.currentPlayer === 1) {
        return;
      }
    }

    // Normalize action object in case type is omitted
    let normalized = action;
    if (action && !action.type) {
      if (action.row !== undefined && action.col !== undefined && action.val !== undefined) {
        normalized = { type: 'move', ...action };
      } else if (action.row !== undefined && action.col !== undefined) {
        normalized = { type: 'move', ...action };
      } else if (action.col !== undefined) {
        normalized = { type: 'drop', ...action };
      } else if (action.index !== undefined) {
        normalized = { type: 'flip', ...action };
      } else if (action.dir !== undefined) {
        normalized = { type: 'move', ...action };
      }
    }

    const result = engineInstance.apply(engineState, normalized);
    const nextState = (result && result.state) ? result.state : result;
    const events = (result && result.events) || [];

    if (!nextState) return;
    setEngineState({ ...nextState });

    // In online mode, broadcast local move to opponent
    if (isOnline && !isRemote && config.roomCode) {
      sendMove(config.roomCode, currentGameId, normalized);
    }

    // Play sounds mapped to events
    for (const evt of events) {
      if (evt.type === 'win') playSound('win_nikal');
      else if (evt.type === 'loss') playSound('loss_khatam');
      else if (evt.type === 'combo') playSound('combo_hype');
      else if (evt.type === 'move') playSound('slide');
    }

    // Check round status
    const currentStatus = engineInstance.status(nextState);
    if (
      currentStatus &&
      (currentStatus.phase === 'won' ||
        currentStatus.phase === 'lost' ||
        currentStatus.phase === 'dnf' ||
        currentStatus.phase === 'draw' ||
        currentStatus.phase === 'finished')
    ) {
      handleRoundFinish(currentStatus, nextState);
    }
  }, [engineInstance, engineState, currentGameId, isOnline, isSolo, isBotOpponent, myPlayerIndex, config.roomCode, playSound]);

  const handleRoundFinish = (status, finalState = engineState) => {
    if (countdownRef.current) countdownRef.current.pause();
    stopwatchRef.current.pause();

    let roundWinner = null;
    if (status.phase === 'won') {
      roundWinner =
        status.winner !== null && status.winner !== undefined && status.winner !== 'self'
          ? status.winner
          : (finalState.currentPlayer ?? 0);
    } else if (status.phase === 'lost' || status.phase === 'dnf') {
      roundWinner = isSolo ? null : 1 - (finalState.currentPlayer ?? 0);
    } else if (status.phase === 'draw') {
      roundWinner = 'draw';
    } else if (status.phase === 'finished') {
      roundWinner = status.winner;
    }

    const elapsed = stopwatchRef.current.elapsed ? stopwatchRef.current.elapsed() : 0;

    const roundResult = {
      game: currentGameId,
      winner: roundWinner,
      time: elapsed,
    };

    const nextSeries = recordRound(series, roundResult);
    setSeries(nextSeries);

    const roundOutcome = getOutcomeDetails({
      gameId: currentGameId,
      finalState,
      finalStatus: status,
      isSolo,
      players: config.players,
      isBotOpponent,
      winnerIdx: roundWinner,
      durationMs: elapsed,
      isNewBest: false,
    });

    // Brief 850ms reveal pause so the winning move / final shot plays cleanly before modal rises
    setModalRevealed(false);
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    revealTimerRef.current = setTimeout(() => {
      setModalRevealed(true);
    }, 850);

    if (nextSeries.complete) {
      handleSeriesComplete(nextSeries, finalState, status, roundOutcome);
    } else {
      setSeriesEndDetails({
        phase: status?.phase || finalState?.phase,
        finalState,
        outcome: roundOutcome,
      });
      setRoundPhase('round-end');
    }
  };

  const handleSeriesComplete = async (completedSeries, finalState = engineState, finalStatus = null, preOutcome = null) => {
    setRoundPhase('series-end');
    const winnerIdx = seriesWinner(completedSeries);
    const userWon = winnerIdx === myPlayerIndex;
    const isTitleMatch = !isBotOpponent && !isSolo && Boolean(config.titleMode);
    const opponentPlayer = config.players ? config.players[1 - myPlayerIndex] : null;
    const elapsedMs = stopwatchRef.current?.elapsed ? stopwatchRef.current.elapsed() : 0;

    // In Solo mode: play sound & record personal best using final round state
    if (isSolo) {
      const soloPhase = finalStatus?.phase || finalState?.phase;
      const soloWon = soloPhase === 'won' || soloPhase === 'finished';
      playSound(soloWon ? 'win_nikal' : 'loss_khatam');
      const bestRes = recordGameResult({
        gameId: currentGameId,
        gameName: getGame(currentGameId)?.name,
        score: finalState?.score || 0,
        timeMs: elapsedMs,
        won: soloWon,
      });
      setSeriesEndDetails({
        phase: soloPhase,
        finalState,
        outcome: {
          ...(preOutcome || getOutcomeDetails({ gameId: currentGameId, finalState, finalStatus, isSolo: true, winnerIdx: soloWon ? 0 : null, durationMs: elapsedMs })),
          isNewBest: Boolean(bestRes?.isNewBest),
        },
      });
      saveMatchRecord({
        gameName: getGame(currentGameId)?.name || 'Solo Puzzle',
        gameId: currentGameId,
        opponentName: 'Solo Practice',
        opponentType: 'solo',
        isTitleMatch: false,
        won: soloWon,
        score: finalState?.score ? `${finalState.score} pts` : soloWon ? 'Completed' : soloPhase === 'dnf' ? 'Time Up' : 'Failed',
        durationSec: Math.round(elapsedMs / 1000),
      });
      return;
    }

    // Record game outcome for personal best streak / time
    const bestRes = recordGameResult({
      gameId: currentGameId,
      gameName: getGame(currentGameId)?.name,
      score: finalState?.score || 0,
      timeMs: elapsedMs,
      won: userWon,
    });
    setSeriesEndDetails({
      phase: finalStatus?.phase || finalState?.phase,
      finalState,
      outcome: {
        ...(preOutcome || getOutcomeDetails({ gameId: currentGameId, finalState, finalStatus, isSolo: false, players: config.players, isBotOpponent, winnerIdx, durationMs: elapsedMs })),
        isNewBest: Boolean(bestRes?.isNewBest),
      },
    });

    // Record every 1v1 match (bot, friend, title) to user's local Match History
    saveMatchRecord({
      gameName: getGame(currentGameId)?.name || 'Battle Arena',
      gameId: currentGameId,
      opponentName: opponentPlayer?.username || (isBotOpponent ? 'RoboRival' : 'Opponent'),
      opponentType: isBotOpponent ? 'bot' : 'human',
      isTitleMatch,
      won: userWon,
      score: `${completedSeries.wins[0]} - ${completedSeries.wins[1]}`,
      durationSec: Math.round(elapsedMs / 1000),
    });

    // In 1v1: Sound & Overlays
    if (userWon) {
      playSound('win_nikal');
      // STRICT: CRUSHED! 7-day title overlay appears ONLY when titleMode was explicitly enabled in 1v1 Human match
      if (isTitleMatch) {
        setWinnerOverlay('crushed');
      }
    } else if (winnerIdx !== null && winnerIdx !== 'draw') {
      playSound('loss_khatam');
      // STRICT: Loser flash overlay appears ONLY in human-vs-human title matches
      if (isTitleMatch) {
        setWinnerOverlay('loser');
      }
    }

    // STRICT: Save 7-Day Rivalry Title ONLY if Human-vs-Human AND titleMode === true
    if (isTitleMatch && winnerIdx !== null && winnerIdx !== 'draw' && config.players?.length >= 2) {
      const winner = config.players[winnerIdx];
      const loser = config.players[1 - winnerIdx];
      saveRivalryResult({
        winnerName: winner?.username || 'Winner',
        winnerId: winner?.id || 'p1',
        loserName: loser?.username || 'Opponent',
        loserId: loser?.id || 'p2',
        gameName: getGame(currentGameId)?.name || 'Battle Arena',
        score: `${completedSeries.wins[0]} - ${completedSeries.wins[1]}`,
      });

      // Persist title match to server
      try {
        await api.post('/matches', {
          players: config.players,
          mode: 'title',
          format: completedSeries.format,
          games: completedSeries.results,
          finalScore: completedSeries.wins,
          winner: config.players[winnerIdx]?.id || 'p1',
          titleMode: true,
        });
      } catch (e) {
        console.warn('[series] could not persist title match to server:', e.message);
      }
    } else if (!isSolo) {
      // Friendly match or Bot match: save to server history without title staking
      try {
        await api.post('/matches', {
          players: config.players,
          mode: isBotOpponent ? 'bot' : 'friendly',
          format: completedSeries.format,
          games: completedSeries.results,
          finalScore: completedSeries.wins,
          winner: winnerIdx !== null && winnerIdx !== 'draw' ? config.players[winnerIdx]?.id : null,
          titleMode: false,
        });
      } catch (e) {
        // Offline mode fallback
      }
    }
  };

  // Bot AI loop for turn-based games
  useEffect(() => {
    if (roundPhase !== 'playing' || !engineState || !engineInstance || isOnline || isSolo) return;

    const game = getGame(currentGameId);
    const isBotMatch = config.players[1]?.isBot;
    const botDifficulty = config.players[1]?.botDifficulty || 'medium';

    if (!isBotMatch) return;

    // Turn-based Bot Moves (when player 1 is the bot)
    if (game.format === 'turn-based' && engineState.currentPlayer === 1 && engineState.phase === 'playing') {
      if (engineState.lockUntilMismatchResolved) return;

      const timer = setTimeout(() => {
        if (!game.bot?.getMove) return;
        const botMove = game.bot.getMove(engineState, botDifficulty);
        if (botMove) {
          handleEngineAction(botMove, false, true);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [engineState, roundPhase, currentGameId, isOnline, isSolo, config.players, engineInstance, handleEngineAction]);

  // Trigger timeout when countdown-based games (Speed Sudoku) expire
  useEffect(() => {
    if (roundPhase !== 'playing' || currentGameId !== 'speed-sudoku') return;
    if (!countdownRef.current || engineState?.phase !== 'playing') return;

    const timer = setInterval(() => {
      if (countdownRef.current?.expired?.()) {
        clearInterval(timer);
        handleEngineAction({ type: 'timeout' });
      }
    }, 200);

    return () => clearInterval(timer);
  }, [roundPhase, currentGameId, engineState?.phase, handleEngineAction]);

  // Online Socket listeners for opponent moves and rematch
  useEffect(() => {
    if (!isOnline) return;

    function onOpponentMove(data) {
      if (data && data.gameId === currentGameId && data.action) {
        handleEngineAction(data.action, true /* fromRemote */);
      }
    }

    function onRematchOffered(data) {
      setRematchOffer(data?.from || 'Opponent');
    }

    function onRematchStart() {
      resetAndRestartMatch();
    }

    socket.on('opponent-move', onOpponentMove);
    socket.on('rematch-offered', onRematchOffered);
    socket.on('rematch-start', onRematchStart);

    return () => {
      socket.off('opponent-move', onOpponentMove);
      socket.off('rematch-offered', onRematchOffered);
      socket.off('rematch-start', onRematchStart);
    };
  }, [isOnline, currentGameId, handleEngineAction, resetAndRestartMatch]);

  // Rematch action trigger
  const handleRematchClick = () => {
    if (isOnline) {
      requestRematch(config.roomCode);
      alert('Rematch challenge sent to opponent! Waiting for acceptance...');
    } else {
      resetAndRestartMatch();
    }
  };

  const handleAcceptRematch = () => {
    if (isOnline && config.roomCode) {
      acceptRematch(config.roomCode);
    }
    resetAndRestartMatch();
  };

  // Turn check for online and bot turn-based matches
  const activeGameMeta = getGame(currentGameId);
  const isMyTurn = !isOnline || engineState?.currentPlayer === myPlayerIndex;
  const isBotTurn =
    !isOnline &&
    !isSolo &&
    isBotOpponent &&
    activeGameMeta.format === 'turn-based' &&
    engineState?.currentPlayer === 1;
  const isBoardDisabled = roundPhase !== 'playing' || !isMyTurn || isBotTurn;

  // Views mapping
  const renderGameView = () => {
    if (!engineState) return null;

    switch (currentGameId) {
      case 'tic-tac-toe':
        return <TicTacToeView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'connect-four':
        return <ConnectFourView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'memory':
        return <MemoryView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'minesweeper':
        return <MinesweeperView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'sudoku':
        return <SudokuView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'speed-sudoku':
        return <SpeedSudokuView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case '2048':
        return <Game2048View state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'nim-arena':
        return <NimArenaView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'tower-of-hanoi':
        return <TowerOfHanoiView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'maze-runner':
        return <MazeRunnerView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'hex-bridge':
        return <HexBridgeView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'word-ladder':
        return <WordLadderView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'othello':
        return <OthelloView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'bst-rush':
        return <BstRushView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'dots-and-boxes':
        return <DotsAndBoxesView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'rps-blitz':
        return <RpsBlitzView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'battleship':
        return <BattleshipView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'checkers':
        return <CheckersView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'mancala':
        return <MancalaView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'gomoku':
        return <GomokuView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'ultimate-ttt':
        return <UltimateTttView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'chomp':
        return <ChompView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'sos-duel':
        return <SosDuelView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'quoridor':
        return <QuoridorView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'snakes-ladders':
        return <SnakesLaddersView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'ludo-mini':
        return <LudoMiniView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'math-blitz':
        return <MathBlitzView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'pong-duel':
        return <PongDuelView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'tank-artillery':
        return <TankArtilleryView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'wordle':
        return <WordleView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'hangman':
        return <HangmanView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'typing-blitz':
        return <TypingBlitzView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'nonogram':
        return <NonogramView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'color-flood':
        return <ColorFloodView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'lights-out':
        return <LightsOutView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'fifteen-puzzle':
        return <FifteenPuzzleView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'game-24':
        return <Game24View state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'number-guess':
        return <NumberGuessView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'simon-says':
        return <SimonSaysView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'reaction-time':
        return <ReactionTimeView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'whack-a-mole':
        return <WhackAMoleView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'flappy-neon':
        return <FlappyNeonView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'brick-breaker':
        return <BrickBreakerView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'space-invaders':
        return <SpaceInvadersView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'chess':
        return <ChessView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'crazy-eights':
        return (
          <CrazyEightsView
            state={engineState}
            onAction={handleEngineAction}
            disabled={isBoardDisabled}
            viewerPlayer={isBotOpponent ? 0 : isOnline ? myPlayerIndex : null}
          />
        );
      case 'carrom':
        return <CarromView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'pool-8ball':
        return <Pool8BallView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'air-hockey':
        return <AirHockeyView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'blackjack':
        return <BlackjackView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'solitaire':
        return <SolitaireView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'snake':
        return <SnakeView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'block-stack':
        return <BlockStackView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'dino-run':
        return <DinoRunView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      case 'fruit-slice':
        return <FruitSliceView state={engineState} onAction={handleEngineAction} disabled={roundPhase !== 'playing'} />;
      default:
        return <div>Select a game to begin</div>;
    }
  };

  const winnerIdx = seriesWinner(series);
  const winnerPlayer = winnerIdx !== null && winnerIdx !== 'draw' ? config.players[winnerIdx] : null;

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>
      {/* 3-2-1 Countdown Overlay */}
      {roundPhase === 'countdown' && (
        <Countdown321 onComplete={() => startRound(currentGameId)} />
      )}

      {/* Series Victory CRUSHED! Overlay with auto-dismiss and close button */}
      {winnerOverlay === 'crushed' && (
        <CrushedStamp
          winnerName={config.players[winnerIdx]?.username || 'Player 1'}
          loserName={config.players[1 - winnerIdx]?.username || 'Opponent'}
          onDismiss={() => setWinnerOverlay(null)}
        />
      )}

      {/* Defeat Flash Overlay */}
      {winnerOverlay === 'loser' && (
        <LoserFlash onComplete={() => setWinnerOverlay(null)} />
      )}

      {/* Online Rematch Offer Banner */}
      {rematchOffer && (
        <div
          style={{
            padding: '1rem 1.4rem',
            background: '#eff6ff',
            border: '2px solid #93c5fd',
            borderRadius: '16px',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(37, 99, 235, 0.12)',
          }}
        >
          <div style={{ fontWeight: 800, color: '#1d4ed8', fontSize: '1rem' }}>
            ⚔️ {rematchOffer} has challenged you to a REMATCH!
          </div>
          <div style={{ display: 'flex', gap: '0.8rem' }}>
            <button onClick={handleAcceptRematch} className="btn btn-blue" style={{ padding: '0.5rem 1.4rem' }}>
              ✓ Accept Rematch
            </button>
            <button onClick={() => setRematchOffer(null)} className="btn btn-danger" style={{ padding: '0.5rem 1.2rem' }}>
              ✕ Decline
            </button>
          </div>
        </div>
      )}

      {/* Header Series Scoreboard */}
      <SeriesScore
        series={series}
        p1Name={config.players[0]?.username}
        p2Name={config.players[1]?.username}
        isSolo={isSolo}
      />

      {/* Active Game Banner & Timer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.4rem' }}>{getGame(currentGameId).name}</h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {getGame(currentGameId).format.toUpperCase()} MODE
          </span>
          {isOnline && getGame(currentGameId).format === 'turn-based' && (
            <div
              style={{
                marginTop: '0.2rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: isMyTurn ? 'var(--p1-blue-bright)' : 'var(--text-muted)',
              }}
            >
              {isMyTurn ? '🔵 YOUR TURN TO MOVE' : '⏳ Waiting for opponent move...'}
            </div>
          )}
        </div>

        <Timer
          stopwatch={stopwatchRef.current}
          countdown={countdownRef.current}
          isRunning={roundPhase === 'playing'}
        />
      </div>

      {/* The Active Game Canvas / Board */}
      <div
        className="card"
        style={{
          minHeight: '460px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <div
          key={`${currentGameId}-${matchGeneration}-${series.round}`}
          style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}
        >
          {/* Persistent Non-Blocking Outcome Banner when inspecting the final board */}
          {(roundPhase === 'round-end' || roundPhase === 'series-end') && (
            <div
              style={{
                width: '100%',
                background: 'linear-gradient(90deg, #fff7ed 0%, #eff6ff 100%)',
                border: '2px solid #fdba74',
                borderRadius: '14px',
                padding: '0.7rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                flexWrap: 'wrap',
                boxShadow: '0 4px 12px rgba(234, 88, 12, 0.1)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', minWidth: '200px', flex: 1 }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 900, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span>
                    {isSolo
                      ? (seriesEndDetails?.phase === 'won' || seriesEndDetails?.phase === 'finished')
                        ? '🏆 Won'
                        : seriesEndDetails?.phase === 'dnf'
                        ? "⏰ Time's Up"
                        : '💥 Game Over'
                      : winnerPlayer
                      ? `🏆 ${winnerPlayer.username} Won`
                      : '🤝 Draw'}
                  </span>
                  {seriesEndDetails?.outcome?.isNewBest && (
                    <span className="badge badge-gold" style={{ fontSize: '0.68rem', padding: '0.12rem 0.5rem' }}>
                      NEW BEST!
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569' }}>
                  {seriesEndDetails?.outcome?.reason || 'Match finished — inspect final board below.'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setModalRevealed(true)}
                  className="btn"
                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', fontWeight: 800, background: '#ffffff' }}
                >
                  📊 Summary
                </button>
                {roundPhase === 'round-end' ? (
                  <button
                    onClick={() => {
                      const next = nextGame(series);
                      if (next) {
                        if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
                        setModalRevealed(false);
                        setCurrentGameId(next);
                        setRoundPhase('countdown');
                      }
                    }}
                    className="btn btn-primary"
                    style={{ padding: '0.4rem 0.95rem', fontSize: '0.8rem', fontWeight: 800 }}
                  >
                    Next Round ➔
                  </button>
                ) : (
                  <button
                    onClick={handleRematchClick}
                    className="btn btn-primary"
                    style={{ padding: '0.4rem 0.95rem', fontSize: '0.8rem', fontWeight: 800 }}
                  >
                    ⚔️ Rematch
                  </button>
                )}
                <button
                  onClick={() => navigate(isSolo ? '/' : '/lobby')}
                  className="btn"
                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', fontWeight: 700, background: '#ffffff' }}
                >
                  {isSolo ? '🎮 Games' : '🏠 Lobby'}
                </button>
              </div>
            </div>
          )}

          {renderGameView()}
        </div>

        {/* Round End Modal (Dismissible so user can inspect board) */}
        {roundPhase === 'round-end' && modalRevealed && (
          <div
            onClick={() => setModalRevealed(false)}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(255, 255, 255, 0.88)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 'var(--radius)',
              zIndex: 100,
              padding: '1.2rem',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '480px',
                background: '#ffffff',
                borderRadius: '20px',
                padding: '1.8rem',
                border: '3px solid #fed7aa',
                boxShadow: '0 16px 40px rgba(234, 88, 12, 0.2)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1rem',
                textAlign: 'center',
              }}
            >
              <button
                onClick={() => setModalRevealed(false)}
                title="Inspect Final Board"
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '14px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  cursor: 'pointer',
                  fontWeight: 900,
                  color: '#475569',
                }}
              >
                ✕
              </button>

              <h3 style={{ fontSize: '1.75rem', color: '#0f172a', fontWeight: 900, margin: 0 }}>
                Round {series.round} Complete!
              </h3>

              {seriesEndDetails?.outcome?.reason && (
                <div style={{ background: '#fff7ed', border: '1.5px solid #fdba74', color: '#9a3412', borderRadius: '12px', padding: '0.6rem 1rem', fontWeight: 700, fontSize: '0.92rem', width: '100%' }}>
                  {seriesEndDetails.outcome.reason}
                </div>
              )}

              <div style={{ fontSize: '1.25rem', color: '#ea580c', fontWeight: 800 }}>
                Series Score: {series.wins[0]} - {series.wins[1]}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  onClick={() => setModalRevealed(false)}
                  className="btn"
                  style={{ padding: '0.68rem 1.2rem', fontWeight: 700, background: '#f8fafc' }}
                >
                  👁️ View Board
                </button>
                <button
                  onClick={() => {
                    const next = nextGame(series);
                    if (next) {
                      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
                      setModalRevealed(false);
                      setCurrentGameId(next);
                      setRoundPhase('countdown');
                    }
                  }}
                  className="btn btn-primary"
                  style={{ padding: '0.68rem 1.8rem', fontWeight: 800 }}
                >
                  Next Round ➔
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Match Finished / Series End Dialog (Dismissible + Shows Exact Win/Loss Reason & Stats) */}
        {roundPhase === 'series-end' && modalRevealed && (
          <div
            onClick={() => setModalRevealed(false)}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(255, 255, 255, 0.88)',
              backdropFilter: 'blur(9px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 'var(--radius)',
              zIndex: 100,
              padding: '1.2rem',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '520px',
                background: '#ffffff',
                borderRadius: '22px',
                padding: '2rem 1.8rem',
                border: '3px solid #fed7aa',
                boxShadow: '0 18px 44px rgba(234, 88, 12, 0.22)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1.15rem',
                textAlign: 'center',
              }}
            >
              <button
                onClick={() => setModalRevealed(false)}
                title="View Final Board"
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '14px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  cursor: 'pointer',
                  fontWeight: 900,
                  color: '#475569',
                }}
              >
                ✕
              </button>

              {(() => {
                const soloPhase = seriesEndDetails?.phase || engineState?.phase;
                const soloWon = soloPhase === 'won' || soloPhase === 'finished';
                const soloTimedOut = soloPhase === 'dnf';
                const outcome = seriesEndDetails?.outcome;
                const revealWord =
                  isSolo &&
                  !soloWon &&
                  (currentGameId === 'wordle' || currentGameId === 'hangman') &&
                  (seriesEndDetails?.finalState?.target ||
                    seriesEndDetails?.finalState?.word ||
                    engineState?.target ||
                    engineState?.word);

                return (
                  <>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                      <span className="badge badge-orange" style={{ fontSize: '0.84rem', padding: '0.35rem 1rem' }}>
                        {!isBotOpponent && !isSolo && config.titleMode
                          ? '🏆 7-DAY TITLE MATCH COMPLETED'
                          : isBotOpponent
                          ? '🤖 BOT PRACTICE COMPLETED'
                          : isSolo
                          ? soloTimedOut
                            ? '⏰ TIME EXPIRED'
                            : soloWon
                            ? '🧩 SOLO PUZZLE COMPLETED'
                            : '💥 PUZZLE FAILED'
                          : '🤝 FRIENDLY MATCH COMPLETED'}
                      </span>
                      {outcome?.isNewBest && (
                        <span className="badge badge-gold" style={{ fontSize: '0.84rem', padding: '0.35rem 0.9rem', fontWeight: 900 }}>
                          🏆 NEW PERSONAL BEST!
                        </span>
                      )}
                    </div>

                    <h2 style={{ fontSize: '2.2rem', margin: 0, color: '#0f172a', fontWeight: 900 }}>
                      {isSolo
                        ? soloWon
                          ? 'Puzzle Completed!'
                          : soloTimedOut
                          ? "Time's Up!"
                          : 'Better Luck Next Time!'
                        : winnerPlayer
                        ? `${winnerPlayer.username} Victorious!`
                        : 'Battle Ended in a Draw!'}
                    </h2>

                    {/* How You Won / Lost Explanation Box */}
                    {outcome?.reason && (
                      <div
                        style={{
                          width: '100%',
                          background: isSolo && !soloWon ? '#fef2f2' : '#fff7ed',
                          border: `2px solid ${isSolo && !soloWon ? '#fca5a5' : '#fed7aa'}`,
                          borderRadius: '14px',
                          padding: '0.75rem 1rem',
                          color: isSolo && !soloWon ? '#991b1b' : '#9a3412',
                          fontWeight: 700,
                          fontSize: '0.96rem',
                          lineHeight: 1.45,
                        }}
                      >
                        <div style={{ fontSize: '0.72rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em', opacity: 0.8, marginBottom: '0.2rem' }}>
                          How It Ended
                        </div>
                        {outcome.reason}
                      </div>
                    )}

                    {revealWord && (
                      <div style={{ fontSize: '1.05rem', color: '#475569', fontWeight: 700 }}>
                        The word was:{' '}
                        <span style={{ color: '#ea580c', fontWeight: 900, letterSpacing: '2px' }}>
                          {revealWord}
                        </span>
                      </div>
                    )}

                    {!isSolo && (
                      <div style={{ fontSize: '1.25rem', color: '#ea580c', fontWeight: 800 }}>
                        Final Score: {series.wins[0]} - {series.wins[1]}
                      </div>
                    )}

                    {/* Compact Key Match Stats Chips */}
                    {outcome?.stats?.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                        {outcome.stats.map((st) => (
                          <div
                            key={st.label}
                            style={{
                              background: '#f8fafc',
                              border: '1.5px solid #e2e8f0',
                              borderRadius: '10px',
                              padding: '0.35rem 0.75rem',
                              fontSize: '0.82rem',
                              fontWeight: 800,
                              color: '#334155',
                            }}
                          >
                            <span style={{ color: '#64748b', fontWeight: 700 }}>{st.label}: </span>
                            {st.value}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}

              {/* Action Buttons: View Final Board, Rematch, Exit */}
              <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.2rem' }}>
                <button
                  onClick={() => setModalRevealed(false)}
                  className="btn"
                  style={{ padding: '0.78rem 1.35rem', fontSize: '0.95rem', fontWeight: 800, background: '#f8fafc' }}
                >
                  👁️ View Final Board
                </button>
                <button
                  onClick={handleRematchClick}
                  className="btn btn-primary"
                  style={{ padding: '0.78rem 2rem', fontSize: '1rem', fontWeight: 800 }}
                >
                  ⚔️ Rematch
                </button>
                <button
                  onClick={() => navigate(isSolo ? '/' : '/lobby')}
                  className="btn"
                  style={{
                    padding: '0.78rem 1.45rem',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    background: '#ffffff',
                  }}
                >
                  {isSolo ? '🎮 Back to Games' : '🏠 Return to Lobby'}
                </button>
              </div>

              {/* Optional Title Badge link if human-vs-human title mode was enabled */}
              {!isBotOpponent && !isSolo && config.titleMode && (
                <button
                  onClick={() => navigate('/profile')}
                  className="btn btn-gold"
                  style={{ marginTop: '0.3rem', padding: '0.5rem 1.4rem', fontSize: '0.85rem' }}
                >
                  🏆 View Reclaimed Titles in Profile ➔
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Live Academic DSA Inspector */}
      <DSAInspector
        engine={engineInstance}
        state={engineState}
        gameTitle={getGame(currentGameId).name}
        gameId={currentGameId}
      />
    </div>
  );
}
