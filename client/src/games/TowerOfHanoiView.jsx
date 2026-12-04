// client/src/games/TowerOfHanoiView.jsx — React View for Tower of Hanoi (3 LIFO Stacks)
import React, { useState } from 'react';
import { motion } from 'framer-motion';

const DISC_COLORS = {
  1: { bg: '#3b82f6', border: '#1d4ed8' },
  2: { bg: '#10b981', border: '#047857' },
  3: { bg: '#f59e0b', border: '#b45309' },
  4: { bg: '#ef4444', border: '#b91c1c' },
  5: { bg: '#8b5cf6', border: '#6d28d9' },
};

const PEG_NAMES = ['Peg A (Start)', 'Peg B (Aux)', 'Peg C (Goal)'];

export default function TowerOfHanoiView({ state, onAction, disabled = false }) {
  const { pegs, numDiscs, moves, optimalMoves, lastError, phase } = state;
  const [selectedPeg, setSelectedPeg] = useState(null);

  const handlePegClick = (pegIdx) => {
    if (disabled || phase !== 'playing') return;

    if (selectedPeg === null) {
      if (pegs[pegIdx].size > 0) {
        setSelectedPeg(pegIdx);
      }
      return;
    }

    if (selectedPeg === pegIdx) {
      setSelectedPeg(null);
      return;
    }

    onAction({ type: 'move', from: selectedPeg, to: pegIdx });
    setSelectedPeg(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem', width: '100%' }}>
      {/* Top Stats */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-orange" style={{ fontSize: '0.9rem', padding: '0.4rem 1.1rem', fontWeight: 800 }}>
          Moves: {moves}
        </span>
        <span className="badge badge-blue" style={{ fontSize: '0.9rem', padding: '0.4rem 1.1rem', fontWeight: 800 }}>
          Optimal: {optimalMoves} (2^{numDiscs} - 1)
        </span>
      </div>

      {lastError && (
        <div
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '10px',
            background: '#fef2f2',
            border: '1px solid #fca5a5',
            color: '#b91c1c',
            fontSize: '0.85rem',
            fontWeight: 700,
          }}
        >
          ⚠️ {lastError}
        </div>
      )}

      {/* 3 LIFO Stack Pegs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(110px, 170px))',
          gap: '1rem',
          padding: '1.5rem 1rem 1rem',
          background: '#fff7ed',
          borderRadius: '20px',
          border: '2px solid #fed7aa',
        }}
      >
        {pegs.map((pegStack, idx) => {
          const discs = pegStack.items ? [...pegStack.items] : [];
          const isSelected = selectedPeg === idx;

          return (
            <div
              key={idx}
              onClick={() => handlePegClick(idx)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                height: '200px',
                padding: '0.8rem 0.5rem',
                borderRadius: '14px',
                background: isSelected ? '#ffffff' : idx === 2 ? '#fefce8' : '#ffffffaa',
                border: isSelected ? '3px solid #ea580c' : idx === 2 ? '2px dashed #f59e0b' : '2px solid #e2e8f0',
                cursor: !disabled && phase === 'playing' ? 'pointer' : 'default',
                position: 'relative',
              }}
            >
              {/* Vertical Peg Rod */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '34px',
                  width: '8px',
                  height: '135px',
                  background: '#cbd5e1',
                  borderRadius: '4px',
                  zIndex: 0,
                }}
              />

              {/* Stacked Discs (bottom to top) */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column-reverse',
                  alignItems: 'center',
                  gap: '4px',
                  zIndex: 1,
                  width: '100%',
                }}
              >
                {discs.map((d, dIdx) => {
                  const isTop = dIdx === discs.length - 1;
                  const colors = DISC_COLORS[d] || DISC_COLORS[1];
                  const widthPct = 36 + d * 14;
                  return (
                    <motion.div
                      key={d}
                      layout
                      animate={isSelected && isTop ? { y: -8, scale: 1.05 } : { y: 0, scale: 1 }}
                      style={{
                        width: `${widthPct}%`,
                        height: '24px',
                        borderRadius: '8px',
                        background: colors.bg,
                        border: `2px solid ${colors.border}`,
                        color: '#ffffff',
                        fontWeight: 900,
                        fontSize: '0.78rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: isSelected && isTop ? '0 8px 16px rgba(234, 88, 12, 0.35)' : '0 2px 4px rgba(0,0,0,0.15)',
                      }}
                    >
                      {d}
                    </motion.div>
                  );
                })}
              </div>

              {/* Base Label */}
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0f172a', marginTop: '0.5rem', zIndex: 1 }}>
                {PEG_NAMES[idx]}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textAlign: 'center' }}>
        {selectedPeg !== null
          ? `Selected top disc from ${PEG_NAMES[selectedPeg]}. Click a destination peg to drop it.`
          : 'Click a peg to pick up its top disc, then click another peg to move it to Peg C.'}
      </div>
    </div>
  );
}
