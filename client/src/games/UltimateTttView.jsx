// client/src/games/UltimateTttView.jsx
import React from 'react';

export default function UltimateTttView({ state, onAction, disabled = false }) {
  const { boards, miniWinners, activeBoard, currentPlayer, phase } = state;
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
        {phase === 'playing'
          ? `${isP1 ? '🔵 BLUE' : '🔴 RED'} • ${activeBoard === null ? 'FREE MOVE (Any Open Board)' : `Must play in Board #${activeBoard + 1}`}`
          : '🏆 ULTIMATE VICTORY!'}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', background: '#0f172a', padding: '8px', borderRadius: '14px' }}>
        {boards.map((mini, bIdx) => {
          const w = miniWinners[bIdx];
          const isTarget = phase === 'playing' && (activeBoard === null || activeBoard === bIdx) && w === null;

          return (
            <div
              key={bIdx}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 28px)',
                gap: '3px',
                padding: '6px',
                borderRadius: '8px',
                background: w === 0 ? '#dbeafe' : w === 1 ? '#fee2e2' : isTarget ? '#fff7ed' : '#f1f5f9',
                border: isTarget ? '2px solid #ea580c' : '2px solid transparent',
              }}
            >
              {mini.map((cell, cIdx) => (
                <button
                  key={cIdx}
                  disabled={disabled || !isTarget || cell !== null}
                  onClick={() => onAction({ type: 'move', boardIdx: bIdx, cellIdx: cIdx })}
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '4px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontWeight: 900,
                    fontSize: '0.85rem',
                    color: cell === 0 ? '#2563eb' : '#dc2626',
                    cursor: !disabled && isTarget && cell === null ? 'pointer' : 'default',
                  }}
                >
                  {cell === 0 ? 'X' : cell === 1 ? 'O' : ''}
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
