// client/src/games/LightsOutView.jsx
import React from 'react';

export default function LightsOutView({ state, onAction, disabled = false }) {
  const { size, grid, moves, phase } = state;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div className="badge badge-orange" style={{ fontWeight: 800 }}>Moves: {moves}</div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${size}, 52px)`, gap: '6px', padding: '12px', background: '#0f172a', borderRadius: '16px' }}>
        {grid.map((row, r) =>
          row.map((on, c) => (
            <button
              key={`${r}-${c}`}
              disabled={disabled || phase !== 'playing'}
              onClick={() => onAction({ type: 'toggle', row: r, col: c })}
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '10px',
                border: 'none',
                background: on ? '#facc15' : '#334155',
                boxShadow: on ? '0 0 16px rgba(250, 204, 21, 0.7)' : 'none',
                cursor: !disabled && phase === 'playing' ? 'pointer' : 'default',
                fontSize: '1.2rem',
              }}
            >
              {on ? '💡' : ''}
            </button>
          ))
        )}
      </div>

      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        Clicking a tile toggles itself and its 4 orthogonal neighbors. Turn all lights OFF!
      </div>
    </div>
  );
}
