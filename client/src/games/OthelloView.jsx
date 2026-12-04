// client/src/games/OthelloView.jsx — React View for Othello / Reversi
import React from 'react';
import { getValidMoves } from '../engines/othello.js';

export default function OthelloView({ state, onAction, disabled = false }) {
  const { size, board, currentPlayer, lastNote, phase } = state;
  const isP1 = currentPlayer === 0;
  const validMoves = phase === 'playing' ? getValidMoves(board, currentPlayer) : [];
  const validSet = new Set(validMoves.map((m) => `${m.row},${m.col}`));

  let p0Count = 0;
  let p1Count = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 0) p0Count++;
      else if (board[r][c] === 1) p1Count++;
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue: {p0Count}</span>
        <div
          className="badge"
          style={{
            fontWeight: 800,
            borderColor: isP1 ? '#93c5fd' : '#fca5a5',
            background: isP1 ? '#eff6ff' : '#fef2f2',
            color: isP1 ? '#1d4ed8' : '#b91c1c',
          }}
        >
          {phase === 'playing' ? (isP1 ? '🔵 BLUE TURN' : '🔴 RED TURN') : '🏁 MATCH COMPLETE'}
        </div>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red: {p1Count}</span>
      </div>

      {lastNote && (
        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ea580c' }}>
          ℹ️ {lastNote}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, 42px)`,
          gap: '3px',
          background: '#065f46',
          padding: '8px',
          borderRadius: '14px',
          border: '3px solid #047857',
          boxShadow: '0 10px 25px rgba(4, 120, 87, 0.2)',
        }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isValid = !disabled && validSet.has(`${r},${c}`);
            return (
              <div
                key={`${r}-${c}`}
                onClick={() => isValid && onAction({ type: 'place', row: r, col: c })}
                style={{
                  width: '42px',
                  height: '42px',
                  background: '#10b981',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: isValid ? 'pointer' : 'default',
                }}
              >
                {cell !== null ? (
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: cell === 0 ? 'linear-gradient(135deg, #60a5fa, #2563eb)' : 'linear-gradient(135deg, #f87171, #dc2626)',
                      border: '2px solid #ffffff',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
                    }}
                  />
                ) : isValid ? (
                  <div
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: isP1 ? 'rgba(37, 99, 235, 0.45)' : 'rgba(220, 38, 38, 0.45)',
                    }}
                  />
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
