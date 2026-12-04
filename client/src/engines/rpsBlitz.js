// client/src/engines/rpsBlitz.js — Rock Paper Scissors (Best-of-5 Blitz)
import { createRandom } from '../core/random.js';

const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    round: 1,
    targetWins: 3,
    scores: [0, 0],
    picks: [null, null],
    currentPlayer: 0,
    history: [],
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'pick') {
    return { ...state, events };
  }

  const choice = action.choice;
  if (!['rock', 'paper', 'scissors'].includes(choice)) return { ...state, events };

  const player = state.currentPlayer;
  state.picks[player] = choice;

  if (player === 0) {
    state.currentPlayer = 1;
    events.push({ type: 'pick', player: 0 });
    return { ...state, events };
  }

  // Both picked -> resolve round
  const p0 = state.picks[0];
  const p1 = state.picks[1];
  let roundWinner = 'draw';
  if (BEATS[p0] === p1) {
    roundWinner = 0;
    state.scores[0] += 1;
  } else if (BEATS[p1] === p0) {
    roundWinner = 1;
    state.scores[1] += 1;
  }

  state.history.push({ round: state.round, p0, p1, winner: roundWinner });
  state.picks = [null, null];
  state.round += 1;
  state.currentPlayer = 0;
  events.push({ type: 'round', p0, p1, winner: roundWinner });

  if (state.scores[0] >= state.targetWins || state.scores[1] >= state.targetWins) {
    state.phase = 'won';
    state.winner = state.scores[0] > state.scores[1] ? 0 : 1;
    events.push({ type: 'win', winner: state.winner });
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    currentPlayer: state.currentPlayer,
    round: state.round,
  };
}

export function inspect(state) {
  return {
    round: state.round,
    blueScore: state.scores[0],
    redScore: state.scores[1],
    targetWins: state.targetWins,
    roundsPlayed: state.history.length,
    phase: state.phase,
  };
}
