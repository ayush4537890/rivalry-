// client/src/engines/mathBlitz.js — Math Blitz 1v1 (Integer Arithmetic Duel)
import { createRandom, shuffle } from '../core/random.js';

function makeQuestion(rng) {
  const op = ['+', '-', '*'][rng.int(3)];
  let a = 2 + rng.int(18);
  let b = 2 + rng.int(12);
  if (op === '-' && a < b) [a, b] = [b, a];
  const ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
  const choices = shuffle(
    [ans, ans + 1 + rng.int(4), Math.max(0, ans - 1 - rng.int(4)), ans + 10],
    rng
  );
  // Ensure 4 unique choices
  const uniq = Array.from(new Set(choices));
  while (uniq.length < 4) uniq.push(ans + uniq.length + 1);
  return { text: `${a} ${op} ${b} = ?`, ans, choices: shuffle(uniq.slice(0, 4), rng) };
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  return {
    question: makeQuestion(rng),
    scores: [0, 0],
    targetScore: 5,
    currentPlayer: 0,
    moveCount: 0,
    lastNote: null,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action || action.type !== 'answer') {
    return { ...state, events };
  }

  const player = state.currentPlayer;
  const correct = Number(action.value) === state.question.ans;
  state.moveCount += 1;

  if (correct) {
    state.scores[player] += 1;
    state.lastNote = `${player === 0 ? 'Blue' : 'Red'} answered ${action.value} — Correct! (+1)`;
  } else {
    state.lastNote = `${player === 0 ? 'Blue' : 'Red'} answered ${action.value} (Correct was ${state.question.ans})`;
  }

  events.push({ type: 'answer', player, correct });

  if (state.scores[player] >= state.targetScore) {
    state.phase = 'won';
    state.winner = player;
    events.push({ type: 'win', winner: player });
  } else {
    state.currentPlayer = 1 - player;
    state.question = makeQuestion(state.rng);
  }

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
    blueScore: `${state.scores[0]} / ${state.targetScore}`,
    redScore: `${state.scores[1]} / ${state.targetScore}`,
    currentProblem: state.question.text,
    turnsPlayed: state.moveCount,
    phase: state.phase,
  };
}
