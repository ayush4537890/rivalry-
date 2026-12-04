// client/src/games/FifteenPuzzleView.jsx
import React from 'react';

export default function FifteenPuzzleView({ state, onAction, disabled = false }) {
  const { board, moves, phase } = state;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div className="badge badge-orange" style={{ fontWeight: 800 }}>Moves: {moves}</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 68px)', gap: '8px', padding: '12px', background: '#fff7ed', borderRadius: '18px', border: '3px solid #fed7aa' }}>
        {board.map((val, idx) => (
          <button
            key={idx}
            disabled={disabled || phase !== 'playing' || val === 0}
            onClick={() => onAction({ type: 'slide', index: idx })}
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '12px',
              border: val === 0 ? '2px dashed #cbd5e1' : '2px solid #ea580c',
              background: val === 0 ? '#f8fafc' : val === idx + 1 ? '#dcfce7' : '#ffffff',
              color: '#0f172a',
              fontSize: '1.45rem',
              fontWeight: 900,
              cursor: val !== 0 && !disabled ? 'pointer' : 'default',
            }}
          >
            {val !== 0 ? val : ''}
          </button>
        ))}
      </div>

      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        Slide tiles adjacent to the empty slot to order 1–15.
      </div>
    </div>
  );
}
