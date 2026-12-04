// client/src/games/HexBridgeView.jsx — React View for Hex Bridge (Union-Find)
import React from 'react';

export default function HexBridgeView({ state, onAction, disabled = false }) {
  const { size, board, currentPlayer, phase } = state;
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div
        className="badge"
        style={{
          padding: '0.5rem 1.3rem',
          fontSize: '0.9rem',
          fontWeight: 800,
          borderColor: isP1 ? '#93c5fd' : '#fca5a5',
          background: isP1 ? '#eff6ff' : '#fef2f2',
          color: isP1 ? '#1d4ed8' : '#b91c1c',
        }}
      >
        {phase === 'playing'
          ? isP1
            ? '🔵 BLUE TURN — Connect LEFT ➔ RIGHT'
            : '🔴 RED TURN — Connect TOP ➔ BOTTOM'
          : '🏆 BRIDGE CONNECTED!'}
      </div>

      {/* Staggered Hex Grid */}
      <div
        style={{
          padding: '1.2rem 1.8rem',
          background: '#fff7ed',
          borderRadius: '20px',
          borderTop: '5px solid #dc2626',
          borderBottom: '5px solid #dc2626',
          borderLeft: '5px solid #2563eb',
          borderRight: '5px solid #2563eb',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}
      >
        {board.map((row, r) => (
          <div
            key={r}
            style={{
              display: 'flex',
              gap: '4px',
              marginLeft: `${r * 18}px`,
            }}
          >
            {row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                disabled={disabled || phase !== 'playing' || cell !== null}
                onClick={() => onAction({ type: 'place', row: r, col: c })}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: cell === 0 ? '2px solid #1d4ed8' : cell === 1 ? '2px solid #b91c1c' : '2px solid #cbd5e1',
                  background: cell === 0 ? '#3b82f6' : cell === 1 ? '#ef4444' : '#ffffff',
                  cursor: !disabled && phase === 'playing' && cell === null ? 'pointer' : 'default',
                  boxShadow: cell !== null ? '0 2px 6px rgba(0,0,0,0.2)' : 'none',
                }}
              />
            ))}
          </div>
        ))}
      </div>

      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        <span style={{ color: '#2563eb' }}>Blue connects Left ↔ Right</span> •{' '}
        <span style={{ color: '#dc2626' }}>Red connects Top ↕ Bottom</span>
      </div>
    </div>
  );
}
