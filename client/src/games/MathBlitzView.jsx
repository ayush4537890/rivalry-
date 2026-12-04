// client/src/games/MathBlitzView.jsx
import React from 'react';

export default function MathBlitzView({ state, onAction, disabled = false }) {
  const { question, scores, targetScore, currentPlayer, lastNote, phase } = state;
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem' }}>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue: {scores[0]} / {targetScore}</span>
        <span className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
          {phase === 'playing' ? (isP1 ? '🔵 BLUE TURN' : '🔴 RED TURN') : '🏆 MATH CHAMPION!'}
        </span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red: {scores[1]} / {targetScore}</span>
      </div>

      <div
        style={{
          fontSize: '2.5rem',
          fontWeight: 900,
          color: '#0f172a',
          padding: '1.2rem 2.4rem',
          background: '#fff7ed',
          borderRadius: '18px',
          border: '2px solid #fed7aa',
        }}
      >
        {question.text}
      </div>

      {phase === 'playing' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 130px)', gap: '0.8rem' }}>
          {question.choices.map((val) => (
            <button
              key={val}
              disabled={disabled}
              onClick={() => onAction({ type: 'answer', value: val })}
              className="btn btn-primary"
              style={{ justifyContent: 'center', padding: '0.9rem', fontSize: '1.3rem', fontWeight: 900 }}
            >
              {val}
            </button>
          ))}
        </div>
      )}

      {lastNote && <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{lastNote}</div>}
    </div>
  );
}
