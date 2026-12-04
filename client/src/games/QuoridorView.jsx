// client/src/games/QuoridorView.jsx
import React, { useState } from 'react';

export default function QuoridorView({ state, onAction, disabled = false }) {
  const { size, pawns, wallsLeft, hWalls, vWalls, currentPlayer, lastError, phase } = state;
  const [mode, setMode] = useState('pawn'); // 'pawn' | 'h' | 'v'
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue Walls: {wallsLeft[0]}</span>
        <span className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
          {phase === 'playing' ? (isP1 ? '🔵 BLUE (Goal: Top Row)' : '🔴 RED (Goal: Bottom Row)') : '🏆 GOAL REACHED!'}
        </span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red Walls: {wallsLeft[1]}</span>
      </div>

      {/* Mode Switcher */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button onClick={() => setMode('pawn')} className={`btn ${mode === 'pawn' ? 'btn-primary' : ''}`} style={{ fontSize: '0.82rem', fontWeight: 800 }}>
          🏃 Move Pawn
        </button>
        <button
          onClick={() => setMode('h')}
          disabled={wallsLeft[currentPlayer] <= 0}
          className={`btn ${mode === 'h' ? 'btn-gold' : ''}`}
          style={{ fontSize: '0.82rem', fontWeight: 800 }}
        >
          ➖ Place Horiz. Wall
        </button>
        <button
          onClick={() => setMode('v')}
          disabled={wallsLeft[currentPlayer] <= 0}
          className={`btn ${mode === 'v' ? 'btn-gold' : ''}`}
          style={{ fontSize: '0.82rem', fontWeight: 800 }}
        >
          ❘ Place Vert. Wall
        </button>
      </div>

      {lastError && <div style={{ color: '#dc2626', fontSize: '0.84rem', fontWeight: 700 }}>⚠️ {lastError}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${size}, 42px)`, gap: '6px', padding: '12px', background: '#fff7ed', borderRadius: '14px', border: '2px solid #fed7aa', position: 'relative' }}>
        {Array.from({ length: size }).map((_, r) =>
          Array.from({ length: size }).map((__, c) => {
            const isBlue = pawns[0][0] === r && pawns[0][1] === c;
            const isRed = pawns[1][0] === r && pawns[1][1] === c;
            const hasHBelow = hWalls.some((w) => w.row === r && (w.col === c || w.col === c - 1));
            const hasVRight = vWalls.some((w) => w.col === c && (w.row === r || w.row === r - 1));

            return (
              <button
                key={`${r}-${c}`}
                disabled={disabled || phase !== 'playing'}
                onClick={() => {
                  if (mode === 'pawn') onAction({ type: 'pawn', row: r, col: c });
                  else onAction({ type: 'wall', kind: mode, row: r, col: c });
                }}
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '8px',
                  borderTop: r === 0 ? '3px solid #93c5fd' : '1px solid #cbd5e1',
                  borderBottom: hasHBelow ? '5px solid #0f172a' : r === size - 1 ? '3px solid #fca5a5' : '1px solid #cbd5e1',
                  borderRight: hasVRight ? '5px solid #0f172a' : '1px solid #cbd5e1',
                  borderLeft: '1px solid #cbd5e1',
                  background: isBlue ? '#2563eb' : isRed ? '#dc2626' : '#ffffff',
                  color: '#ffffff',
                  fontSize: '1.1rem',
                  fontWeight: 900,
                  cursor: !disabled && phase === 'playing' ? 'pointer' : 'default',
                }}
              >
                {isBlue ? '🔵' : isRed ? '🔴' : ''}
              </button>
            );
          })
        )}
      </div>

      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Move 1 step orthogonally or click a tile to place a 2-tile wall below/right of it (BFS prevents trapping).
      </div>
    </div>
  );
}
