// client/src/games/GomokuView.jsx
import React from 'react';

export default function GomokuView({ state, onAction, disabled = false }) {
  const { size, board, currentPlayer, phase } = state;
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
        {phase === 'playing' ? (isP1 ? '🔵 BLUE TURN (5 in a row)' : '🔴 RED TURN (5 in a row)') : '🏆 5-IN-A-ROW!'}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, 30px)`,
          gap: '2px',
          background: '#d97706',
          padding: '8px',
          borderRadius: '12px',
          border: '3px solid #92400e',
        }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              disabled={disabled || phase !== 'playing' || cell !== null}
              onClick={() => onAction({ type: 'place', row: r, col: c })}
              style={{
                width: '30px',
                height: '30px',
                background: '#fef3c7',
                border: '1px solid #f59e0b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: !disabled && cell === null ? 'pointer' : 'default',
                padding: 0,
              }}
            >
              {cell !== null && (
                <div
                  style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    background: cell === 0 ? '#2563eb' : '#dc2626',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                  }}
                />
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
