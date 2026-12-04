// client/src/games/ChompView.jsx
import React from 'react';

export default function ChompView({ state, onAction, disabled = false }) {
  const { rows, cols, grid, currentPlayer, phase } = state;
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
        {phase === 'playing' ? (isP1 ? '🔵 BLUE TURN — Take a bite!' : '🔴 RED TURN — Take a bite!') : '☠️ POISON EATEN!'}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 44px)`, gap: '5px', padding: '12px', background: '#fefce8', borderRadius: '16px', border: '2px solid #fde047' }}>
        {grid.map((row, r) =>
          row.map((present, c) => {
            const isPoison = r === rows - 1 && c === 0;
            return (
              <button
                key={`${r}-${c}`}
                disabled={disabled || phase !== 'playing' || !present}
                onClick={() => onAction({ type: 'bite', row: r, col: c })}
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '8px',
                  border: 'none',
                  background: !present ? 'transparent' : isPoison ? '#16a34a' : '#78350f',
                  color: '#ffffff',
                  fontSize: '1.2rem',
                  cursor: !disabled && present ? 'pointer' : 'default',
                }}
              >
                {present ? (isPoison ? '☠️' : '🍫') : ''}
              </button>
            );
          })
        )}
      </div>

      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        Clicking a square eats it and everything above/right of it. Avoid the green ☠️ poison square!
      </div>
    </div>
  );
}
