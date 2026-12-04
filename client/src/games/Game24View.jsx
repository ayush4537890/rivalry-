// client/src/games/Game24View.jsx
import React, { useState } from 'react';

export default function Game24View({ state, onAction, disabled = false }) {
  const { cards, attempts, error, phase } = state;
  const [expr, setExpr] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (disabled || phase !== 'playing' || !expr.trim()) return;
    onAction({ type: 'solve', expr });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem', maxWidth: 460 }}>
      <div className="badge badge-gold" style={{ fontWeight: 800 }}>Target: 24 • Attempts: {attempts}</div>

      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {cards.map((num, idx) => (
          <div
            key={idx}
            style={{
              width: '68px',
              height: '88px',
              borderRadius: '14px',
              background: '#ffffff',
              border: '3px solid #ea580c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.9rem',
              fontWeight: 900,
              color: '#0f172a',
              boxShadow: '0 6px 14px rgba(234, 88, 12, 0.14)',
            }}
          >
            {num}
          </div>
        ))}
      </div>

      {error && <div style={{ color: '#dc2626', fontWeight: 700, fontSize: '0.85rem', textAlign: 'center' }}>⚠️ {error}</div>}

      {phase === 'playing' && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <input
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="e.g. (8 / (3 - 8 / 3))"
            disabled={disabled}
            style={{ width: '220px', padding: '0.65rem 0.9rem', fontSize: '1rem', fontWeight: 700, borderRadius: '10px', border: '2px solid #2563eb' }}
          />
          <button type="submit" disabled={disabled} className="btn btn-primary" style={{ fontWeight: 800 }}>
            Check = 24
          </button>
        </form>
      )}

      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Use all 4 numbers exactly once with +, -, *, / and parentheses to make 24.
      </div>
    </div>
  );
}
