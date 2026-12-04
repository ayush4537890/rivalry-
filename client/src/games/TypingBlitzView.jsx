// client/src/games/TypingBlitzView.jsx
import React, { useState } from 'react';

export default function TypingBlitzView({ state, onAction, disabled = false }) {
  const { words, index, score, phase } = state;
  const [text, setText] = useState('');
  const currentWord = words[index] || '';

  const handleChange = (val) => {
    setText(val);
    if (!disabled && phase === 'playing' && val.trim().toLowerCase() === currentWord) {
      onAction({ type: 'submit', word: val });
      setText('');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-gold" style={{ fontWeight: 800 }}>Score: {score}</span>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>Word: {Math.min(index + 1, words.length)} / {words.length}</span>
      </div>

      {phase === 'playing' && (
        <>
          <div
            style={{
              fontSize: '2.6rem',
              fontWeight: 900,
              color: '#ea580c',
              padding: '1rem 2.5rem',
              background: '#fff7ed',
              borderRadius: '18px',
              border: '2px solid #fed7aa',
              letterSpacing: '0.06em',
            }}
          >
            {currentWord}
          </div>

          <input
            type="text"
            autoFocus
            value={text}
            disabled={disabled}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Type the word above..."
            style={{
              width: '280px',
              padding: '0.8rem 1rem',
              fontSize: '1.2rem',
              fontWeight: 700,
              textAlign: 'center',
              borderRadius: '12px',
              border: '2px solid #2563eb',
              outline: 'none',
            }}
          />
        </>
      )}
    </div>
  );
}
