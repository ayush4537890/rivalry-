// client/src/engines/ludoMini.js — Ludo Mini (2-Token 24-Tile Sprint)
import { createRandom } from '../core/random.js';

const TRACK_LEN = 24;
const SAFE_SPOTS = new Set([0, 6, 12, 18]);

export function create(seed = 1) {
  const rng = createRandom(seed);
  // progress: -1 = in yard, 0..23 = track steps from own start, 24 = home!
  return {
    tokens: [[-1, -1], [-1, -1]],
    lastRoll: null,
    consecutiveSixes: 0,
    awaitingTokenChoice: false,
    lastNote: 'Roll the dice! Roll 6 to deploy a token.',
    currentPlayer: 0,
    moveCount: 0,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

function toGlobalSquare(player, progress) {
  const offset = player === 0 ? 0 : 12;
  return (progress + offset) % TRACK_LEN;
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action) return { ...state, events };
  const player = state.currentPlayer;

  if (action.type === 'roll' && !state.awaitingTokenChoice) {
    const roll = 1 + state.rng.int(6);
    state.lastRoll = roll;
    state.moveCount += 1;

    if (roll === 6) {
      state.consecutiveSixes += 1;
      if (state.consecutiveSixes >= 3) {
        state.consecutiveSixes = 0;
        state.lastNote = 'Three 6s in a row! Turn forfeited.';
        state.currentPlayer = 1 - player;
        return { ...state, events };
      }
    } else {
      state.consecutiveSixes = 0;
    }

    const movable = state.tokens[player]
      .map((p, idx) => (p === -1 && roll === 6) || (p >= 0 && p + roll <= TRACK_LEN) ? idx : -1)
      .filter((i) => i !== -1);

    if (movable.length === 0) {
      state.lastNote = `${player === 0 ? 'Blue' : 'Red'} rolled ${roll} (No legal moves).`;
      state.currentPlayer = 1 - player;
      return { ...state, events };
    }

    state.awaitingTokenChoice = true;
    state.lastNote = `${player === 0 ? 'Blue' : 'Red'} rolled ${roll}! Choose a token to move.`;
    events.push({ type: 'roll', roll });
    return { ...state, events };
  }

  if (action.type === 'move-token' && state.awaitingTokenChoice) {
    const idx = action.tokenIdx;
    const roll = state.lastRoll;
    const cur = state.tokens[player][idx];
    if (cur === undefined) return { ...state, events };
    if (cur === -1 && roll !== 6) return { ...state, events };
    if (cur >= 0 && cur + roll > TRACK_LEN) return { ...state, events };

    const nextPos = cur === -1 ? 0 : cur + roll;
    state.tokens[player][idx] = nextPos;
    state.awaitingTokenChoice = false;

    // Capture opponent if on non-safe track square
    if (nextPos < TRACK_LEN) {
      const sq = toGlobalSquare(player, nextPos);
      if (!SAFE_SPOTS.has(sq)) {
        const opp = 1 - player;
        for (let oi = 0; oi < 2; oi++) {
          const opPos = state.tokens[opp][oi];
          if (opPos >= 0 && opPos < TRACK_LEN && toGlobalSquare(opp, opPos) === sq) {
            state.tokens[opp][oi] = -1;
            state.lastNote = `Captured opponent token #${oi + 1}!`;
          }
        }
      }
    }

    if (state.tokens[player].every((p) => p === TRACK_LEN)) {
      state.phase = 'won';
      state.winner = player;
      events.push({ type: 'win', winner: player });
      return { ...state, events };
    }

    if (roll !== 6) {
      state.currentPlayer = 1 - player;
    } else {
      state.lastNote = 'Rolled 6! Bonus roll!';
    }
    events.push({ type: 'move-token', idx, nextPos });
    return { ...state, events };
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
    blueTokens: `[${state.tokens[0].join(', ')}]`,
    redTokens: `[${state.tokens[1].join(', ')}]`,
    trackLength: TRACK_LEN,
    lastRoll: state.lastRoll || '-',
    phase: state.phase,
  };
}
