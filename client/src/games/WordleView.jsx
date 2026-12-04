// client/src/games/WordleView.jsx
import React, { useState } from 'react';

const COLOR_MAP = {
  green: { bg: '#16a34a', border: '#15803d', text: '#ffffff' },
  yellow: { bg: '#eab308', border: '#ca8a04', text: '#ffffff' },
  gray: { bg: '#64748b', border: '#475569', text: '#ffffff' },
};

export default function WordleView({ state, onAction, disabled = false }) {
  const { target, guesses, maxGuesses, error, phase } = state;
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (disabled || phase !== 'playing' || !input.trim()) return;
    onAction({ type: 'guess', word: input.trim() });
    setInput('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div className="badge badge-orange" style={{ fontWeight: 800 }}>
        Attempts: {guesses.length} / {maxGuesses}
      </div>

      {/* 6x5 Guess Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {Array.from({ length: maxGuesses }).map((_, r) => {
          const g = guesses[r];
          return (
            <div key={r} style={{ display: 'flex', gap: '6px' }}>
              {Array.from({ length: 5 }).map((__, c) => {
                const ch = g ? g.word[c] : '';
                const style = g ? COLOR_MAP[g.colors[c]] : { bg: '#ffffff', border: '#cbd5e1', text: '#0f172a' };
                return (
                  <div
                    key={c}
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '10px',
                      background: style.bg,
                      border: `2px solid ${style.border}`,
                      color: style.text,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: '1.4rem',
                    }}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {error && <div style={{ color: '#dc2626', fontWeight: 700, fontSize: '0.85rem' }}>⚠️ {error}</div>}
      {phase === 'lost' && <div style={{ color: '#dc2626', fontWeight: 900 }}>Out of tries! The word was {target}.</div>}

      {phase === 'playing' && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.6rem' }}>
          <input
            type="text"
            maxLength={5}
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="5 LETTERS"
            disabled={disabled}
            style={{ width: '160px', padding: '0.6rem', fontSize: '1.1rem', fontWeight: 800, textAlign: 'center', letterSpacing: '0.18em', borderRadius: '10px', border: '2px solid #ea580c' }}
          />
          <button type="submit" disabled={disabled} className="btn btn-primary" style={{ fontWeight: 800 }}>
            Guess ➔
          </button>
        </form>
      )}
    </div>
  );
}
