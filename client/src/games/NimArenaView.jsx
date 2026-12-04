// client/src/games/NimArenaView.jsx — React View for Nim Battle (1v1 Bitwise XOR)
import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function NimArenaView({ state, onAction, disabled = false }) {
  const { piles, currentPlayer, phase, lastMove } = state;
  const [selectedPile, setSelectedPile] = useState(null);

  const isP1 = currentPlayer === 0;
  const activePile =
    selectedPile !== null && piles[selectedPile] > 0 ? selectedPile : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.3rem', width: '100%' }}>
      {/* Active Turn Indicator */}
      <div
        className="badge"
        style={{
          padding: '0.5rem 1.4rem',
          fontSize: '0.92rem',
          fontWeight: 800,
          borderColor: isP1 ? '#93c5fd' : '#fca5a5',
          background: isP1 ? '#eff6ff' : '#fef2f2',
          color: isP1 ? '#1d4ed8' : '#b91c1c',
        }}
      >
        {phase === 'playing'
          ? isP1
            ? '🔵 PLAYER 1 (BLUE) TURN — Pick a pile & take tokens'
            : '🔴 PLAYER 2 (RED) TURN — Pick a pile & take tokens'
          : '🏆 LAST TOKEN TAKEN — VICTORY!'}
      </div>

      {/* 4 Token Piles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(75px, 110px))',
          gap: '1rem',
          padding: '1.4rem',
          background: '#fff7ed',
          borderRadius: '20px',
          border: '2px solid #fed7aa',
          boxShadow: '0 8px 24px rgba(234, 88, 12, 0.08)',
        }}
      >
        {piles.map((count, idx) => {
          const isSelected = activePile === idx;
          const isEmpty = count === 0;
          return (
            <div
              key={idx}
              onClick={() => {
                if (!disabled && phase === 'playing' && !isEmpty) {
                  setSelectedPile(idx);
                }
              }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                minHeight: '190px',
                padding: '0.8rem 0.5rem',
                borderRadius: '14px',
                background: isSelected ? '#ffffff' : isEmpty ? '#f1f5f9' : '#fffbeb',
                border: isSelected
                  ? '3px solid #ea580c'
                  : isEmpty
                  ? '2px dashed #cbd5e1'
                  : '2px solid #fde68a',
                cursor: !disabled && phase === 'playing' && !isEmpty ? 'pointer' : 'default',
                transition: 'all 0.15s ease',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: '5px', alignItems: 'center', flex: 1, justifyContent: 'flex-start' }}>
                {Array.from({ length: count }).map((_, tIdx) => (
                  <motion.div
                    key={tIdx}
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    style={{
                      width: '48px',
                      height: '16px',
                      borderRadius: '999px',
                      background: isSelected
                        ? 'linear-gradient(90deg, #ff5500, #f59e0b)'
                        : 'linear-gradient(90deg, #3b82f6, #2563eb)',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
                    }}
                  />
                ))}
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.82rem', color: isEmpty ? '#94a3b8' : '#0f172a', marginTop: '0.4rem' }}>
                Pile {idx + 1} ({count})
              </div>
            </div>
          );
        })}
      </div>

      {/* Take Action Buttons */}
      {phase === 'playing' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
          {activePile !== null ? (
            <>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#c2410c' }}>
                How many tokens to remove from Pile {activePile + 1}?
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                {Array.from({ length: piles[activePile] }, (_, i) => i + 1).map((amt) => (
                  <button
                    key={amt}
                    disabled={disabled}
                    onClick={() => {
                      onAction({ type: 'take', pile: activePile, count: amt });
                      setSelectedPile(null);
                    }}
                    className="btn btn-primary"
                    style={{ padding: '0.45rem 1rem', fontWeight: 800 }}
                  >
                    Take {amt}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Click any non-empty pile above to choose how many tokens to take. Player who takes the last token wins!
            </div>
          )}
        </div>
      )}

      {lastMove && (
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Last move: {lastMove.player === 0 ? 'Blue (P1)' : 'Red (P2)'} took {lastMove.count} from Pile {lastMove.pile + 1}
        </div>
      )}
    </div>
  );
}
