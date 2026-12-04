// client/src/games/SosDuelView.jsx
import React, { useState } from 'react';

export default function SosDuelView({ state, onAction, disabled = false }) {
  const { size, board, scores, currentPlayer, phase } = state;
  const [letter, setLetter] = useState('S');
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue SOS: {scores[0]}</span>
        <span className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
          {phase === 'playing' ? (isP1 ? '🔵 BLUE TURN' : '🔴 RED TURN') : '🏆 SOS COMPLETE'}
        </span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red SOS: {scores[1]}</span>
      </div>

      {/* Letter Selector */}
      <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'center' }}>
        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Place Letter:</span>
        {['S', 'O'].map((l) => (
          <button
            key={l}
            onClick={() => setLetter(l)}
            className={`btn ${letter === l ? 'btn-primary' : ''}`}
            style={{ padding: '0.4rem 1.2rem', fontWeight: 900, fontSize: '1rem' }}
          >
            {l}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${size}, 46px)`, gap: '5px', padding: '10px', background: '#fff7ed', borderRadius: '14px', border: '2px solid #fed7aa' }}>
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              disabled={disabled || phase !== 'playing' || cell !== null}
              onClick={() => onAction({ type: 'place', row: r, col: c, letter })}
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '8px',
                border: '2px solid #e2e8f0',
                background: '#ffffff',
                fontWeight: 900,
                fontSize: '1.25rem',
                color: cell === 'S' ? '#2563eb' : '#ea580c',
                cursor: !disabled && cell === null ? 'pointer' : 'default',
              }}
            >
              {cell || ''}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
