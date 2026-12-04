// client/src/games/WordLadderView.jsx — React View for Word Ladder (Trie + BFS)
import React, { useState } from 'react';

export default function WordLadderView({ state, onAction, disabled = false }) {
  const { start, target, chain, optimalSteps, error, phase } = state;
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (disabled || phase !== 'playing' || !input.trim()) return;
    onAction({ type: 'step', word: input.trim() });
    setInput('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem', maxWidth: 460, width: '100%' }}>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>Start: {start}</span>
        <span className="badge badge-gold" style={{ fontWeight: 800 }}>Target: {target}</span>
        <span className="badge badge-orange" style={{ fontWeight: 800 }}>BFS Optimal: {optimalSteps} steps</span>
      </div>

      {/* Ladder Chain */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%', alignItems: 'center' }}>
        {chain.map((w, idx) => (
          <div
            key={`${w}-${idx}`}
            style={{
              display: 'flex',
              gap: '8px',
              padding: '0.5rem 1rem',
              borderRadius: '12px',
              background: w === target ? '#dcfce7' : idx === 0 ? '#eff6ff' : '#fff7ed',
              border: w === target ? '2px solid #10b981' : '2px solid #fed7aa',
              fontWeight: 900,
              fontSize: '1.25rem',
              letterSpacing: '0.25em',
              color: '#0f172a',
            }}
          >
            {w}
          </div>
        ))}
      </div>

      {error && (
        <div style={{ color: '#dc2626', fontSize: '0.85rem', fontWeight: 700, textAlign: 'center' }}>
          ⚠️ {error}
        </div>
      )}

      {phase === 'playing' && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center' }}>
          <input
            type="text"
            maxLength={4}
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="4-LETTER"
            disabled={disabled}
            style={{
              width: '150px',
              padding: '0.6rem 0.9rem',
              fontSize: '1.1rem',
              fontWeight: 800,
              textAlign: 'center',
              letterSpacing: '0.2em',
              borderRadius: '10px',
              border: '2px solid #ea580c',
              background: '#ffffff',
              color: '#0f172a',
            }}
          />
          <button type="submit" disabled={disabled} className="btn btn-primary" style={{ fontWeight: 800 }}>
            Add Step ➔
          </button>
        </form>
      )}

      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Change 1 letter at a time to reach <strong>{target}</strong> using valid 4-letter English words.
      </div>
    </div>
  );
}
