// client/src/games/BattleshipView.jsx
import React from 'react';

export default function BattleshipView({ state, onAction, disabled = false }) {
  const { size, shots, hits, totalShipCells, currentPlayer, phase } = state;
  const isP1 = currentPlayer === 0;
  const activeShots = shots[currentPlayer];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue Hits: {hits[0]}/{totalShipCells}</span>
        <span className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
          {phase === 'playing' ? (isP1 ? '🔵 BLUE FIRING' : '🔴 RED FIRING') : '💥 FLEET SUNK!'}
        </span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red Hits: {hits[1]}/{totalShipCells}</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, 44px)`,
          gap: '6px',
          padding: '12px',
          background: '#0c4a6e',
          borderRadius: '16px',
          border: '3px solid #0284c7',
        }}
      >
        {activeShots.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              disabled={disabled || phase !== 'playing' || cell !== null}
              onClick={() => onAction({ type: 'fire', row: r, col: c })}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                border: 'none',
                background: cell === 'hit' ? '#ef4444' : cell === 'miss' ? '#94a3b8' : '#e0f2fe',
                color: '#ffffff',
                fontSize: '1.1rem',
                fontWeight: 900,
                cursor: !disabled && cell === null ? 'pointer' : 'default',
              }}
            >
              {cell === 'hit' ? '💥' : cell === 'miss' ? '•' : ''}
            </button>
          ))
        )}
      </div>

      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        Sink all {totalShipCells} hidden enemy ship segments! A hit grants a bonus shot.
      </div>
    </div>
  );
}
