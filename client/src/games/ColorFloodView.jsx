// client/src/games/ColorFloodView.jsx
import React from 'react';

const PALETTE = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export default function ColorFloodView({ state, onAction, disabled = false }) {
  const { size, grid, moves, maxMoves, phase } = state;
  const activeColor = grid[0][0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div className="badge badge-orange" style={{ fontWeight: 800 }}>
        Moves: {moves} / {maxMoves}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${size}, 28px)`, gap: '2px', padding: '8px', background: '#0f172a', borderRadius: '12px' }}>
        {grid.map((row, r) =>
          row.map((colIdx, c) => (
            <div key={`${r}-${c}`} style={{ width: '28px', height: '28px', background: PALETTE[colIdx], borderRadius: '3px' }} />
          ))
        )}
      </div>

      {phase === 'playing' && (
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {PALETTE.map((hex, idx) => (
            <button
              key={idx}
              disabled={disabled || idx === activeColor}
              onClick={() => onAction({ type: 'flood', color: idx })}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: hex,
                border: idx === activeColor ? '4px solid #0f172a' : '2px solid #ffffff',
                boxShadow: '0 3px 8px rgba(0,0,0,0.2)',
                opacity: idx === activeColor ? 0.5 : 1,
                cursor: idx === activeColor ? 'default' : 'pointer',
              }}
            />
          ))}
        </div>
      )}
      {phase === 'lost' && <div style={{ color: '#dc2626', fontWeight: 800 }}>Out of moves! Try again.</div>}
    </div>
  );
}
