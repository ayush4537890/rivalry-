// client/src/games/MancalaView.jsx
import React from 'react';

export default function MancalaView({ state, onAction, disabled = false }) {
  const { pits, currentPlayer, lastNote, phase } = state;
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem', width: '100%' }}>
      <div className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
        {phase === 'playing' ? (isP1 ? '🔵 BLUE TURN (Bottom Row)' : '🔴 RED TURN (Top Row)') : '🏆 MANCALA COMPLETE!'}
      </div>

      {lastNote && <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ea580c' }}>✨ {lastNote}</div>}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '70px repeat(6, 54px) 70px',
          gridTemplateRows: '64px 64px',
          gap: '8px',
          padding: '14px',
          background: '#92400e',
          borderRadius: '20px',
          border: '3px solid #78350f',
          alignItems: 'center',
        }}
      >
        {/* Red Store (13) */}
        <div style={{ gridRow: '1 / 3', gridColumn: 1, height: '100%', background: '#fef2f2', borderRadius: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#dc2626' }}>
          <span style={{ fontSize: '0.7rem' }}>RED</span>
          <span style={{ fontSize: '1.4rem' }}>{pits[13]}</span>
        </div>

        {/* Top Row: P1 pits 12..7 */}
        {[12, 11, 10, 9, 8, 7].map((idx, colOffset) => {
          const canClick = !disabled && phase === 'playing' && !isP1 && pits[idx] > 0;
          return (
            <button
              key={idx}
              disabled={!canClick}
              onClick={() => onAction({ type: 'sow', pit: idx })}
              style={{
                gridRow: 1,
                gridColumn: colOffset + 2,
                height: '56px',
                borderRadius: '50%',
                border: canClick ? '2px solid #fca5a5' : 'none',
                background: '#fee2e2',
                color: '#991b1b',
                fontWeight: 900,
                fontSize: '1.1rem',
                cursor: canClick ? 'pointer' : 'default',
              }}
            >
              {pits[idx]}
            </button>
          );
        })}

        {/* Bottom Row: P0 pits 0..5 */}
        {[0, 1, 2, 3, 4, 5].map((idx, colOffset) => {
          const canClick = !disabled && phase === 'playing' && isP1 && pits[idx] > 0;
          return (
            <button
              key={idx}
              disabled={!canClick}
              onClick={() => onAction({ type: 'sow', pit: idx })}
              style={{
                gridRow: 2,
                gridColumn: colOffset + 2,
                height: '56px',
                borderRadius: '50%',
                border: canClick ? '2px solid #93c5fd' : 'none',
                background: '#dbeafe',
                color: '#1e40af',
                fontWeight: 900,
                fontSize: '1.1rem',
                cursor: canClick ? 'pointer' : 'default',
              }}
            >
              {pits[idx]}
            </button>
          );
        })}

        {/* Blue Store (6) */}
        <div style={{ gridRow: '1 / 3', gridColumn: 8, height: '100%', background: '#eff6ff', borderRadius: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#2563eb' }}>
          <span style={{ fontSize: '0.7rem' }}>BLUE</span>
          <span style={{ fontSize: '1.4rem' }}>{pits[6]}</span>
        </div>
      </div>
    </div>
  );
}
