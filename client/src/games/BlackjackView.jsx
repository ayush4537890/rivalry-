// client/src/games/BlackjackView.jsx — Blackjack 21 Felt Table UI
import React from 'react';
import { handValue } from '../engines/blackjack.js';

function CardChip({ card, hidden = false }) {
  if (hidden) {
    return (
      <div
        style={{
          width: '66px',
          height: '96px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #1d4ed8 0%, #ea580c 100%)',
          border: '3px solid #ffffff',
          boxShadow: '0 4px 10px rgba(0,0,0,0.18)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontWeight: 900,
          fontSize: '1.3rem',
        }}
      >
        ?
      </div>
    );
  }
  const red = card.suit === '♥' || card.suit === '♦';
  return (
    <div
      style={{
        width: '66px',
        height: '96px',
        borderRadius: '10px',
        background: '#ffffff',
        border: '2px solid #cbd5e1',
        boxShadow: '0 4px 10px rgba(0,0,0,0.12)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '0.35rem 0.45rem',
        color: red ? '#dc2626' : '#0f172a',
        fontWeight: 900,
      }}
    >
      <span style={{ fontSize: '0.95rem', lineHeight: 1 }}>{card.rank}</span>
      <span style={{ fontSize: '1.7rem', lineHeight: 1, alignSelf: 'center' }}>{card.suit}</span>
      <span style={{ fontSize: '0.85rem', lineHeight: 1, alignSelf: 'flex-end' }}>{card.rank}</span>
    </div>
  );
}

export default function BlackjackView({ state, onAction, disabled = false }) {
  const showDealerHole = state.handPhase !== 'player';
  const playerTotal = handValue(state.playerHand);
  const dealerShownTotal = showDealerHole
    ? handValue(state.dealerHand)
    : handValue([state.dealerHand[0]]);
  const isFinalHand = state.handNumber >= state.maxHands || state.chips < 20;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem', width: '100%', maxWidth: '520px' }}>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-gold" style={{ fontWeight: 900 }}>Chips: ${state.chips} (Goal: $100+)</span>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>Hand: {state.handNumber} / {state.maxHands}</span>
        <span className="badge badge-orange" style={{ fontWeight: 800 }}>Bet: ${state.bet}</span>
      </div>

      {/* Felt Casino Table */}
      <div
        style={{
          width: '100%',
          background: 'radial-gradient(circle, #15803d 0%, #14532d 100%)',
          borderRadius: '22px',
          border: '4px solid #78350f',
          padding: '1.3rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.1rem',
          color: '#ffffff',
          boxShadow: '0 10px 25px rgba(20, 83, 45, 0.25)',
        }}
      >
        {/* Dealer */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', opacity: 0.9, marginBottom: '0.45rem' }}>
            DEALER ({dealerShownTotal}{!showDealerHole ? '+' : ''})
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {state.dealerHand.map((card, i) => (
              <CardChip key={`${card.id}-${i}`} card={card} hidden={!showDealerHole && i === 1} />
            ))}
          </div>
        </div>

        {/* Status Banner */}
        <div style={{ background: 'rgba(15, 23, 42, 0.55)', padding: '0.4rem 1rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.9rem' }}>
          {state.resultMessage}
        </div>

        {/* Player */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
            {state.playerHand.map((card, i) => (
              <CardChip key={`${card.id}-${i}`} card={card} />
            ))}
          </div>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, letterSpacing: '0.08em', color: '#fde047' }}>
            YOUR HAND ({playerTotal})
          </div>
        </div>
      </div>

      {/* Controls */}
      {state.phase === 'playing' && (
        <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {state.handPhase === 'player' ? (
            <>
              <button
                onClick={() => onAction({ type: 'hit' })}
                disabled={disabled}
                className="btn btn-primary"
                style={{ fontWeight: 800, padding: '0.65rem 1.4rem' }}
              >
                🃏 Hit
              </button>
              <button
                onClick={() => onAction({ type: 'stand' })}
                disabled={disabled}
                className="btn btn-blue"
                style={{ fontWeight: 800, padding: '0.65rem 1.4rem' }}
              >
                ✋ Stand
              </button>
              <button
                onClick={() => onAction({ type: 'double' })}
                disabled={disabled || state.playerHand.length !== 2 || state.chips < state.bet * 2}
                className="btn"
                style={{ fontWeight: 800, padding: '0.65rem 1.2rem' }}
              >
                💰 Double (2×)
              </button>
            </>
          ) : (
            <button
              onClick={() => onAction({ type: 'nextHand' })}
              disabled={disabled}
              className="btn btn-primary"
              style={{ fontWeight: 800, padding: '0.7rem 1.8rem' }}
            >
              {isFinalHand ? '🏁 Finish Challenge' : 'Next Hand ➔'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
