// client/src/games/LudoMiniView.jsx
import React from 'react';

export default function LudoMiniView({ state, onAction, disabled = false }) {
  const { tokens, lastRoll, awaitingTokenChoice, lastNote, currentPlayer, phase } = state;
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem', width: '100%' }}>
      <div className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
        {phase === 'playing' ? (isP1 ? '🔵 BLUE TURN' : '🔴 RED TURN') : '🏆 BOTH TOKENS HOME!'}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(150px, 220px))', gap: '1rem' }}>
        {[0, 1].map((pIdx) => (
          <div
            key={pIdx}
            className="card"
            style={{
              padding: '1rem',
              border: `2px solid ${pIdx === 0 ? '#93c5fd' : '#fca5a5'}`,
              background: pIdx === 0 ? '#eff6ff' : '#fef2f2',
            }}
          >
            <div style={{ fontWeight: 900, color: pIdx === 0 ? '#1d4ed8' : '#b91c1c', marginBottom: '0.6rem' }}>
              {pIdx === 0 ? '🔵 Blue Tokens' : '🔴 Red Tokens'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {tokens[pIdx].map((prog, tIdx) => {
                const canMove =
                  !disabled &&
                  phase === 'playing' &&
                  awaitingTokenChoice &&
                  currentPlayer === pIdx &&
                  ((prog === -1 && lastRoll === 6) || (prog >= 0 && prog + lastRoll <= 24));

                return (
                  <button
                    key={tIdx}
                    disabled={!canMove}
                    onClick={() => onAction({ type: 'move-token', tokenIdx: tIdx })}
                    className={`btn ${canMove ? 'btn-primary' : ''}`}
                    style={{ justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 800 }}
                  >
                    <span>Token #{tIdx + 1}</span>
                    <span>{prog === -1 ? 'In Yard' : prog === 24 ? '🏠 HOME' : `${prog} / 24`}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', textAlign: 'center' }}>
        🎲 Roll: {lastRoll || '-'} • {lastNote}
      </div>

      {phase === 'playing' && !awaitingTokenChoice && (
        <button
          disabled={disabled}
          onClick={() => onAction({ type: 'roll' })}
          className="btn btn-primary"
          style={{ padding: '0.8rem 2rem', fontSize: '1.05rem', fontWeight: 900 }}
        >
          🎲 Roll Dice
        </button>
      )}
    </div>
  );
}
