// client/src/bots/rpsBlitzBot.js — Rock Paper Scissors Bot
const CHOICES = ['rock', 'paper', 'scissors'];

export function getMove(state, difficulty = 'medium') {
  if (!state || state.phase !== 'playing') return null;
  if (difficulty === 'hard' && state.history.length > 0) {
    // Counter player's most frequent previous choice
    const counts = { rock: 0, paper: 0, scissors: 0 };
    for (const h of state.history) counts[h.p0] = (counts[h.p0] || 0) + 1;
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    const counter = { rock: 'paper', paper: 'scissors', scissors: 'rock' }[top];
    if (Math.random() < 0.65) return { type: 'pick', choice: counter };
  }
  return { type: 'pick', choice: CHOICES[Math.floor(Math.random() * 3)] };
}
