// client/src/engines/blackjack.js — Blackjack 21 (5-Hand Casino Challenge)
import { createRandom, shuffle } from '../core/random.js';

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function buildDeck(rng) {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ id: `${rank}${suit}`, suit, rank });
    }
  }
  return shuffle(deck, rng);
}

export function handValue(cards) {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    if (c.rank === 'A') {
      total += 11;
      aces += 1;
    } else if (['J', 'Q', 'K'].includes(c.rank)) {
      total += 10;
    } else {
      total += Number(c.rank);
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return total;
}

function dealNextHand(deck, rng, currentChips, betAmount) {
  const nextDeck = deck.length < 15 ? buildDeck(rng) : deck.slice();
  const playerHand = [nextDeck.pop(), nextDeck.pop()];
  const dealerHand = [nextDeck.pop(), nextDeck.pop()];
  const pVal = handValue(playerHand);
  const dVal = handValue(dealerHand);

  let chips = currentChips;
  let handPhase = 'player';
  let resultMessage = 'Hit, Stand, or Double Down!';

  if (pVal === 21 || dVal === 21) {
    handPhase = 'settled';
    if (pVal === 21 && dVal === 21) {
      resultMessage = 'Push! Double Blackjack.';
    } else if (pVal === 21) {
      chips += Math.round(betAmount * 1.5);
      resultMessage = `BLACKJACK! Won +$${Math.round(betAmount * 1.5)}!`;
    } else {
      chips -= betAmount;
      resultMessage = `Dealer Blackjack! Lost $${betAmount}.`;
    }
  }

  return { deck: nextDeck, playerHand, dealerHand, chips, bet: betAmount, handPhase, resultMessage };
}

function settleDealer(dealerHand, playerHand, deck, chips, bet) {
  const nextDealer = dealerHand.slice();
  const nextDeck = deck.slice();
  while (handValue(nextDealer) < 17 && nextDeck.length > 0) {
    nextDealer.push(nextDeck.pop());
  }

  const pVal = handValue(playerHand);
  const dVal = handValue(nextDealer);
  let nextChips = chips;
  let resultMessage = '';

  if (dVal > 21) {
    nextChips += bet;
    resultMessage = `Dealer Busted (${dVal})! Won +$${bet}!`;
  } else if (pVal > dVal) {
    nextChips += bet;
    resultMessage = `You Win ${pVal} vs ${dVal}! (+$${bet})`;
  } else if (pVal < dVal) {
    nextChips -= bet;
    resultMessage = `Dealer Wins ${dVal} vs ${pVal}. (-$${bet})`;
  } else {
    resultMessage = `Push (${pVal} - ${dVal}). Bet returned.`;
  }

  return { dealerHand: nextDealer, deck: nextDeck, chips: nextChips, handPhase: 'settled', resultMessage };
}

export function create(seed = 1) {
  const rng = createRandom(seed);
  const deck = buildDeck(rng);
  const deal = dealNextHand(deck, rng, 100, 20);

  return {
    ...deal,
    handNumber: 1,
    maxHands: 5,
    score: deal.chips,
    phase: 'playing',
    winner: null,
    events: [],
    rng,
  };
}

export function apply(state, action) {
  const events = [];
  if (state.phase !== 'playing' || !action) return { ...state, events };

  if (action.type === 'hit' && state.handPhase === 'player') {
    const nextDeck = state.deck.slice();
    const nextPlayer = [...state.playerHand, nextDeck.pop()];
    const pVal = handValue(nextPlayer);

    if (pVal > 21) {
      const nextChips = Math.max(0, state.chips - state.bet);
      events.push({ type: 'move', bust: true });
      return {
        ...state,
        deck: nextDeck,
        playerHand: nextPlayer,
        chips: nextChips,
        score: nextChips,
        handPhase: 'settled',
        resultMessage: `Busted at ${pVal}! Lost $${state.bet}.`,
        events,
      };
    }

    if (pVal === 21) {
      const settled = settleDealer(state.dealerHand, nextPlayer, nextDeck, state.chips, state.bet);
      events.push({ type: 'move' });
      return {
        ...state,
        ...settled,
        playerHand: nextPlayer,
        score: settled.chips,
        events,
      };
    }

    events.push({ type: 'move' });
    return {
      ...state,
      deck: nextDeck,
      playerHand: nextPlayer,
      resultMessage: `Total: ${pVal}. Hit or Stand?`,
      events,
    };
  }

  if (action.type === 'stand' && state.handPhase === 'player') {
    const settled = settleDealer(state.dealerHand, state.playerHand, state.deck, state.chips, state.bet);
    events.push({ type: 'move' });
    return {
      ...state,
      ...settled,
      score: settled.chips,
      events,
    };
  }

  if (action.type === 'double' && state.handPhase === 'player' && state.playerHand.length === 2 && state.chips >= state.bet * 2) {
    const doubleBet = state.bet * 2;
    const nextDeck = state.deck.slice();
    const nextPlayer = [...state.playerHand, nextDeck.pop()];
    const pVal = handValue(nextPlayer);

    if (pVal > 21) {
      const nextChips = Math.max(0, state.chips - doubleBet);
      events.push({ type: 'move', bust: true });
      return {
        ...state,
        deck: nextDeck,
        playerHand: nextPlayer,
        bet: doubleBet,
        chips: nextChips,
        score: nextChips,
        handPhase: 'settled',
        resultMessage: `Doubled & Busted at ${pVal}! (-$${doubleBet})`,
        events,
      };
    }

    const settled = settleDealer(state.dealerHand, nextPlayer, nextDeck, state.chips, doubleBet);
    events.push({ type: 'move' });
    return {
      ...state,
      ...settled,
      bet: doubleBet,
      playerHand: nextPlayer,
      score: settled.chips,
      events,
    };
  }

  if (action.type === 'nextHand' && state.handPhase === 'settled') {
    if (state.handNumber >= state.maxHands || state.chips < 20) {
      const won = state.chips >= 100;
      events.push({ type: won ? 'win' : 'loss' });
      return {
        ...state,
        score: state.chips,
        phase: won ? 'won' : 'lost',
        winner: won ? 0 : null,
        events,
      };
    }

    const deal = dealNextHand(state.deck, state.rng, state.chips, 20);
    events.push({ type: 'move' });
    return {
      ...state,
      ...deal,
      handNumber: state.handNumber + 1,
      score: deal.chips,
      events,
    };
  }

  return { ...state, events };
}

export function status(state) {
  return {
    phase: state.phase,
    winner: state.winner,
    score: state.score,
    chips: state.chips,
    handNumber: state.handNumber,
  };
}

export function inspect(state) {
  return {
    chips: state.chips,
    hand: `${state.handNumber}/${state.maxHands}`,
    playerTotal: handValue(state.playerHand),
    handPhase: state.handPhase,
  };
}
