// client/src/games/SnakesLaddersView.jsx
import React from 'react';

export default function SnakesLaddersView({ state, onAction, disabled = false }) {
  const { positions, lastRoll, lastNote, currentPlayer, phase } = state;
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue: Square {positions[0]}</span>
        <span className="badge badge-gold" style={{ fontWeight: 800 }}>🎲 Last Roll: {lastRoll || '-'}</span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red: Square {positions[1]}</span>
      </div>

      {/* Progress Track Visual (1 to 100) */}
      <div style={{ width: '100%', maxWidth: 520, display: 'flex', flexDirection: 'column', gap: '0.7rem', padding: '1.2rem', background: '#fff7ed', borderRadius: '16px', border: '2px solid #fed7aa' }}>
        <div>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#2563eb', marginBottom: '0.25rem' }}>
            🔵 Player 1 ({positions[0]} / 100)
          </div>
          <div style={{ height: '18px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${positions[0]}%`, height: '100%', background: '#2563eb', transition: 'width 0.3s ease' }} />
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#dc2626', marginBottom: '0.25rem' }}>
            🔴 Player 2 ({positions[1]} / 100)
          </div>
          <div style={{ height: '18px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${positions[1]}%`, height: '100%', background: '#dc2626', transition: 'width 0.3s ease' }} />
          </div>
        </div>
      </div>

      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', textAlign: 'center' }}>
        {lastNote}
      </div>

      {phase === 'playing' && (
        <button
          disabled={disabled}
          onClick={() => onAction({ type: 'roll' })}
          className="btn btn-primary"
          style={{ padding: '0.85rem 2.2rem', fontSize: '1.1rem', fontWeight: 900 }}
        >
          🎲 {isP1 ? 'Blue Roll Dice' : 'Red Roll Dice'}
        </button>
      )}
    </div>
  );
}
