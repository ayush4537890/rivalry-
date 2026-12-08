// client/src/games/CrazyEightsView.jsx — Switch Cards / Crazy 8s Interactive Table
import React, { useState } from 'react';
import { isCardPlayable, SUITS } from '../engines/crazyEights.js';

const isRedSuit = (suit) => suit === '♥' || suit === '♦';

function PlayingCard({ card, selectable, highlighted, onClick, small = false }) {
  const red = isRedSuit(card.suit);
  return (
    <button
      onClick={onClick}
      disabled={!selectable}
      style={{
        width: small ? '64px' : '70px',
        height: small ? '92px' : '102px',
        borderRadius: '11px',
        background: '#ffffff',
        border: highlighted ? '3px solid #ea580c' : selectable ? '2px solid #2563eb' : '2px solid #cbd5e1',
        boxShadow: selectable ? '0 6px 14px rgba(37, 99, 235, 0.16)' : '0 2px 6px rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '0.35rem 0.45rem',
        color: red ? '#dc2626' : '#0f172a',
        cursor: selectable ? 'pointer' : 'default',
        opacity: selectable === false ? 0.55 : 1,
        transform: selectable ? 'translateY(-3px)' : 'none',
        transition: 'transform 0.12s ease',
        fontWeight: 900,
      }}
    >
      <div style={{ fontSize: '0.92rem', lineHeight: 1, textAlign: 'left' }}>{card.rank}</div>
      <div style={{ fontSize: '1.75rem', lineHeight: 1, alignSelf: 'center' }}>{card.suit}</div>
      <div style={{ fontSize: '0.78rem', lineHeight: 1, alignSelf: 'flex-end' }}>
        {card.rank === '8' ? 'WILD' : card.rank === '2' ? '+2' : card.rank === 'J' ? 'SKIP' : card.suit}
      </div>
    </button>
  );
}

export default function CrazyEightsView({ state, onAction, disabled = false, viewerPlayer = null }) {
  const [wildCardId, setWildCardId] = useState(null);
  const topDiscard = state.discard[state.discard.length - 1];
  const displayPlayer = viewerPlayer !== null ? viewerPlayer : state.currentPlayer;
  const oppPlayer = 1 - displayPlayer;
  const activeHand = state.hands[displayPlayer];
  const canInteractTurn = !disabled && state.phase === 'playing' && (viewerPlayer === null || state.currentPlayer === viewerPlayer);

  const handleCardClick = (card) => {
    if (!canInteractTurn) return;
    if (!isCardPlayable(card, topDiscard, state.activeSuit)) return;
    if (card.rank === '8') {
      setWildCardId(card.id);
    } else {
      onAction({ type: 'play', cardId: card.id });
    }
  };

  const handleWildSuit = (suit) => {
    if (!wildCardId) return;
    const cid = wildCardId;
    setWildCardId(null);
    onAction({ type: 'play', cardId: cid, suit });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem', width: '100%', maxWidth: '640px', position: 'relative' }}>
      {/* Player Badges */}
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>
          🔵 Blue Cards: {state.hands[0].length}
        </span>
        <span className={`badge ${state.currentPlayer === 0 ? 'badge-blue' : 'badge-red'}`} style={{ fontWeight: 900 }}>
          {state.currentPlayer === 0 ? 'BLUE TURN' : 'RED TURN'}
        </span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>
          🔴 Red Cards: {state.hands[1].length}
        </span>
      </div>

      {/* Action Note */}
      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#475569', background: '#fff7ed', padding: '0.35rem 0.9rem', borderRadius: '999px', border: '1px solid #fed7aa' }}>
        {state.actionNote}
      </div>

      {/* Opponent Face-Down Card Backs */}
      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', flexWrap: 'wrap' }}>
        {Array.from({ length: Math.min(state.hands[oppPlayer].length, 10) }).map((_, i) => (
          <div
            key={i}
            style={{
              width: '28px',
              height: '40px',
              borderRadius: '6px',
              background: oppPlayer === 1 ? 'linear-gradient(135deg, #dc2626, #ea580c)' : 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              border: '2px solid #ffffff',
              boxShadow: '0 2px 4px rgba(0,0,0,0.14)',
            }}
          />
        ))}
      </div>

      {/* Center Table: Draw Pile + Discard Pile + Active Suit */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.6rem', padding: '1.1rem 1.8rem', background: '#ecfdf5', border: '2px solid #86efac', borderRadius: '18px' }}>
        <button
          onClick={() => canInteractTurn && !state.drawnThisTurn && onAction({ type: 'draw' })}
          disabled={!canInteractTurn || state.drawnThisTurn}
          style={{
            width: '74px',
            height: '104px',
            borderRadius: '11px',
            background: 'linear-gradient(135deg, #1d4ed8 0%, #ea580c 100%)',
            color: '#ffffff',
            border: '3px solid #ffffff',
            boxShadow: '0 6px 14px rgba(15, 23, 42, 0.2)',
            fontWeight: 900,
            fontSize: '0.82rem',
            cursor: !canInteractTurn || state.drawnThisTurn ? 'default' : 'pointer',
            opacity: state.drawnThisTurn ? 0.55 : 1,
          }}
        >
          DRAW
          <div style={{ fontSize: '0.72rem', opacity: 0.9, marginTop: '4px' }}>({state.deck.length})</div>
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
          <PlayingCard card={topDiscard} selectable={undefined} highlighted />
          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: isRedSuit(state.activeSuit) ? '#dc2626' : '#0f172a' }}>
            Suit: {state.activeSuit}
          </span>
        </div>

        {state.drawnThisTurn && canInteractTurn && (
          <button
            onClick={() => onAction({ type: 'pass' })}
            disabled={!canInteractTurn}
            className="btn"
            style={{ fontWeight: 800, padding: '0.55rem 1rem' }}
          >
            Pass Turn ➔
          </button>
        )}
      </div>

      {/* Displayed Player's Hand */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b' }}>
          {displayPlayer === 0 ? 'BLUE HAND' : 'RED HAND'} • 8 = Wild | 2 = Draw +2 | J = Skip
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', justifyContent: 'center' }}>
          {activeHand.map((card) => {
            const playable = canInteractTurn && isCardPlayable(card, topDiscard, state.activeSuit);
            return (
              <PlayingCard
                key={card.id}
                card={card}
                selectable={playable}
                onClick={() => handleCardClick(card)}
              />
            );
          })}
        </div>
      </div>

      {/* Wild Suit Picker */}
      {wildCardId && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(15, 23, 42, 0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '16px', zIndex: 15 }}>
          <div className="card" style={{ background: '#ffffff', padding: '1.1rem 1.4rem', textAlign: 'center', border: '2px solid #ea580c' }}>
            <div style={{ fontWeight: 800, marginBottom: '0.75rem', color: '#0f172a' }}>Choose Wild Suit:</div>
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              {SUITS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleWildSuit(s)}
                  className="btn"
                  style={{ fontSize: '1.7rem', padding: '0.4rem 0.85rem', color: isRedSuit(s) ? '#dc2626' : '#0f172a' }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
