// client/src/games/QuoridorView.jsx — Quoridor Mini with Legal Move Highlights & Crisp Wall Bars
import React, { useState } from 'react';
import { getLegalPawnMoves } from '../engines/quoridor.js';

const CELL = 44;
const GAP = 8;
const STEP = CELL + GAP;

export default function QuoridorView({ state, onAction, disabled = false }) {
  const { size, pawns, wallsLeft, hWalls, vWalls, currentPlayer, lastError, phase } = state;
  const [mode, setMode] = useState('pawn'); // 'pawn' | 'h' | 'v'
  const isP1 = currentPlayer === 0;

  // Auto-switch back to pawn mode if active player has 0 walls left
  const effectiveMode = wallsLeft[currentPlayer] <= 0 ? 'pawn' : mode;
  const legalMoves = phase === 'playing' && effectiveMode === 'pawn' ? getLegalPawnMoves(state, currentPlayer) : [];
  const legalSet = new Set(legalMoves.map(([r, c]) => `${r},${c}`));

  const boardPx = size * CELL + (size - 1) * GAP;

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
        <button onClick={() => setMode('pawn')} className={`btn ${effectiveMode === 'pawn' ? 'btn-primary' : ''}`} style={{ fontSize: '0.82rem', fontWeight: 800 }}>
          🏃 Move Pawn
        </button>
        <button
          onClick={() => setMode('h')}
          disabled={wallsLeft[currentPlayer] <= 0}
          className={`btn ${effectiveMode === 'h' ? 'btn-gold' : ''}`}
          style={{ fontSize: '0.82rem', fontWeight: 800, opacity: wallsLeft[currentPlayer] <= 0 ? 0.5 : 1 }}
        >
          ➖ Place Horiz. Wall
        </button>
        <button
          onClick={() => setMode('v')}
          disabled={wallsLeft[currentPlayer] <= 0}
          className={`btn ${effectiveMode === 'v' ? 'btn-gold' : ''}`}
          style={{ fontSize: '0.82rem', fontWeight: 800, opacity: wallsLeft[currentPlayer] <= 0 ? 0.5 : 1 }}
        >
          ❘ Place Vert. Wall
        </button>
      </div>

      {lastError && <div style={{ color: '#dc2626', fontSize: '0.84rem', fontWeight: 700 }}>⚠️ {lastError}</div>}

      {/* Board Container with Crisp Wall Overlay */}
      <div
        style={{
          padding: '12px',
          background: '#fff7ed',
          borderRadius: '16px',
          border: '2px solid #fed7aa',
        }}
      >
        <div style={{ position: 'relative', width: `${boardPx}px`, height: `${boardPx}px` }}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${size}, ${CELL}px)`, gap: `${GAP}px` }}>
            {Array.from({ length: size }).map((_, r) =>
              Array.from({ length: size }).map((__, c) => {
                const isBlue = pawns[0][0] === r && pawns[0][1] === c;
                const isRed = pawns[1][0] === r && pawns[1][1] === c;
                const isLegal = !disabled && legalSet.has(`${r},${c}`);
                const canPlaceWall = !disabled && phase === 'playing' && effectiveMode !== 'pawn' && r < size - 1 && c < size - 1;

                return (
                  <button
                    key={`${r}-${c}`}
                    disabled={disabled || phase !== 'playing' || (effectiveMode === 'pawn' && !isLegal)}
                    onClick={() => {
                      if (effectiveMode === 'pawn' && isLegal) onAction({ type: 'pawn', row: r, col: c });
                      else if (canPlaceWall) onAction({ type: 'wall', kind: effectiveMode, row: r, col: c });
                    }}
                    style={{
                      width: `${CELL}px`,
                      height: `${CELL}px`,
                      borderRadius: '8px',
                      border: isLegal
                        ? `2px solid ${isP1 ? '#3b82f6' : '#ef4444'}`
                        : r === 0
                        ? '2px solid #93c5fd'
                        : r === size - 1
                        ? '2px solid #fca5a5'
                        : '1px solid #cbd5e1',
                      background: isBlue
                        ? '#2563eb'
                        : isRed
                        ? '#dc2626'
                        : isLegal
                        ? isP1
                          ? '#dbeafe'
                          : '#fee2e2'
                        : '#ffffff',
                      color: '#ffffff',
                      fontSize: '1.1rem',
                      fontWeight: 900,
                      cursor: isLegal || canPlaceWall ? 'pointer' : 'default',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0,
                    }}
                  >
                    {isBlue ? '🔵' : isRed ? '🔴' : isLegal ? <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: isP1 ? '#2563eb' : '#dc2626', opacity: 0.6 }} /> : ''}
                  </button>
                );
              })
            )}
          </div>

          {/* Crisp Straight Horizontal Walls */}
          {hWalls.map((w, idx) => (
            <div
              key={`h-${idx}`}
              style={{
                position: 'absolute',
                left: `${w.col * STEP}px`,
                top: `${w.row * STEP + CELL + 1}px`,
                width: `${CELL * 2 + GAP}px`,
                height: `${GAP - 2}px`,
                background: '#0f172a',
                borderRadius: '4px',
                pointerEvents: 'none',
                boxShadow: '0 2px 4px rgba(0,0,0,0.25)',
              }}
            />
          ))}

          {/* Crisp Straight Vertical Walls */}
          {vWalls.map((w, idx) => (
            <div
              key={`v-${idx}`}
              style={{
                position: 'absolute',
                left: `${w.col * STEP + CELL + 1}px`,
                top: `${w.row * STEP}px`,
                width: `${GAP - 2}px`,
                height: `${CELL * 2 + GAP}px`,
                background: '#0f172a',
                borderRadius: '4px',
                pointerEvents: 'none',
                boxShadow: '0 2px 4px rgba(0,0,0,0.25)',
              }}
            />
          ))}
        </div>
      </div>

      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        {effectiveMode === 'pawn'
          ? 'Click any highlighted square to move (or jump over an adjacent rival!).'
          : 'Click any inner tile to place a 2-tile wall below/right of it (BFS prevents trapping).'}
      </div>
    </div>
  );
}
