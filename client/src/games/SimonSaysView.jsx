// client/src/games/SimonSaysView.jsx
import React, { useEffect, useState } from 'react';

const PADS = [
  { id: 0, color: '#ef4444', label: 'RED' },
  { id: 1, color: '#3b82f6', label: 'BLUE' },
  { id: 2, color: '#10b981', label: 'GREEN' },
  { id: 3, color: '#f59e0b', label: 'GOLD' },
];

export default function SimonSaysView({ state, onAction, disabled = false }) {
  const { sequence, level, inputIdx, score, phase } = state;
  const [litPad, setLitPad] = useState(null);
  const [playingSeq, setPlayingSeq] = useState(false);

  useEffect(() => {
    if (phase !== 'playing') return;
    setPlayingSeq(true);
    let idx = 0;
    const timers = [];

    const step = () => {
      if (idx >= level) {
        setLitPad(null);
        setPlayingSeq(false);
        return;
      }
      const pad = sequence[idx];
      setLitPad(pad);
      timers.push(setTimeout(() => setLitPad(null), 380));
      idx += 1;
      timers.push(setTimeout(step, 560));
    };

    timers.push(setTimeout(step, 350));
    return () => timers.forEach(clearTimeout);
  }, [level, sequence, phase]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div style={{ display: 'flex', gap: '0.8rem' }}>
        <span className="badge badge-orange" style={{ fontWeight: 800 }}>Level: {level} / {sequence.length}</span>
        <span className="badge badge-gold" style={{ fontWeight: 800 }}>Score: {score}</span>
      </div>

      <div style={{ fontWeight: 800, fontSize: '0.9rem', color: playingSeq ? '#ea580c' : '#2563eb' }}>
        {phase === 'lost'
          ? '❌ Wrong Pad! Sequence broken.'
          : playingSeq
          ? '👀 Watch the sequence...'
          : `👆 Your turn! (${inputIdx} / ${level})`}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 110px)', gap: '12px' }}>
        {PADS.map((p) => {
          const isLit = litPad === p.id;
          return (
            <button
              key={p.id}
              disabled={disabled || phase !== 'playing' || playingSeq}
              onClick={() => onAction({ type: 'press', pad: p.id })}
              style={{
                width: '110px',
                height: '110px',
                borderRadius: '18px',
                border: '3px solid #0f172a',
                background: p.color,
                opacity: isLit ? 1 : 0.65,
                transform: isLit ? 'scale(1.06)' : 'scale(1)',
                boxShadow: isLit ? `0 0 24px ${p.color}` : 'none',
                color: '#ffffff',
                fontWeight: 900,
                cursor: !disabled && !playingSeq && phase === 'playing' ? 'pointer' : 'default',
                transition: 'all 0.12s ease',
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
