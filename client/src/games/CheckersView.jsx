// client/src/games/CheckersView.jsx
import React, { useState } from 'react';
import { getLegalMoves } from '../engines/checkers.js';

export default function CheckersView({ state, onAction, disabled = false }) {
  const { size, board, currentPlayer, phase } = state;
  const [selected, setSelected] = useState(null);
  const isP1 = currentPlayer === 0;
  const legal = phase === 'playing' ? getLegalMoves(board, currentPlayer) : [];

  const handleCellClick = (r, c) => {
    if (disabled || phase !== 'playing') return;
    if (selected) {
      const match = legal.find(
        (m) => m.from[0] === selected[0] && m.from[1] === selected[1] && m.to[0] === r && m.to[1] === c
      );
      if (match) {
        onAction({ type: 'move', from: selected, to: [r, c] });
        setSelected(null);
        return;
      }
    }
    if (board[r][c]?.player === currentPlayer) {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  const targetSet = new Set(
    selected
      ? legal
          .filter((m) => m.from[0] === selected[0] && m.from[1] === selected[1])
          .map((m) => `${m.to[0]},${m.to[1]}`)
      : []
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
        {phase === 'playing' ? (isP1 ? '🔵 BLUE TURN (Upwards)' : '🔴 RED TURN (Downwards)') : '👑 CHECKERS COMPLETE!'}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, 42px)`,
          border: '4px solid #7c2d12',
          borderRadius: '10px',
          overflow: 'hidden',
        }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isDark = (r + c) % 2 === 1;
            const isSel = selected && selected[0] === r && selected[1] === c;
            const isTarget = targetSet.has(`${r},${c}`);

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                style={{
                  width: '42px',
                  height: '42px',
                  background: isSel ? '#fde047' : isTarget ? '#86efac' : isDark ? '#78350f' : '#fef3c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {cell && (
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: cell.player === 0 ? '#2563eb' : '#dc2626',
                      border: '2px solid #ffffff',
                      color: '#ffffff',
                      fontWeight: 900,
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {cell.king ? '👑' : ''}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
