// client/src/bots/mathBlitzBot.js
export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  const acc = difficulty === 'hard' ? 0.95 : difficulty === 'medium' ? 0.75 : 0.45;
  if (Math.random() < acc) {
    return { type: 'answer', value: state.question.ans };
  }
  const wrong = state.question.choices.find((c) => c !== state.question.ans) ?? state.question.ans + 1;
  return { type: 'answer', value: wrong };
}
