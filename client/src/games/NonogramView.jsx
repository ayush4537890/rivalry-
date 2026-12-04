// client/src/games/NonogramView.jsx
import React, { useState } from 'react';

export default function NonogramView({ state, onAction, disabled = false }) {
  const { size, clues, board, phase } = state;
  const [markMode, setMarkMode] = useState('fill'); // 'fill' | 'x'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.6rem' }}>
        <button onClick={() => setMarkMode('fill')} className={`btn ${markMode === 'fill' ? 'btn-primary' : ''}`} style={{ fontSize: '0.85rem', fontWeight: 800 }}>
          ⬛ Fill Cell
        </button>
        <button onClick={() => setMarkMode('x')} className={`btn ${markMode === 'x' ? 'btn-red' : ''}`} style={{ fontSize: '0.85rem', fontWeight: 800 }}>
          ✕ Mark Empty
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `80px repeat(${size}, 44px)`, gap: '4px', alignItems: 'center' }}>
        <div />
        {clues.cols.map((colClue, c) => (
          <div key={c} style={{ textAlign: 'center', fontWeight: 800, fontSize: '0.78rem', color: '#2563eb', lineHeight: 1.2 }}>
            {colClue.join('\n')}
          </div>
        ))}

        {board.map((row, r) => (
          <React.Fragment key={r}>
            <div style={{ textAlign: 'right', paddingRight: '8px', fontWeight: 800, fontSize: '0.82rem', color: '#ea580c' }}>
              {clues.rows[r].join(' ')}
            </div>
            {row.map((val, c) => (
              <button
                key={`${r}-${c}`}
                disabled={disabled || phase !== 'playing'}
                onClick={() => onAction({ type: 'toggle', row: r, col: c, mark: markMode })}
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '6px',
                  border: '2px solid #cbd5e1',
                  background: val === 1 ? '#0f172a' : val === -1 ? '#fef2f2' : '#ffffff',
                  color: '#dc2626',
                  fontWeight: 900,
                  cursor: !disabled && phase === 'playing' ? 'pointer' : 'default',
                }}
              >
                {val === -1 ? '✕' : ''}
              </button>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
