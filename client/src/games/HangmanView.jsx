// client/src/games/HangmanView.jsx
import React from 'react';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function HangmanView({ state, onAction, disabled = false }) {
  const { category, word, guessed, wrongCount, maxWrong, phase } = state;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem', maxWidth: 520 }}>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>Category: {category}</span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>Mistakes: {wrongCount} / {maxWrong}</span>
      </div>

      {/* Masked Word */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', padding: '1rem', background: '#fff7ed', borderRadius: '14px', border: '2px solid #fed7aa' }}>
        {word.split('').map((ch, idx) => {
          const shown = guessed.includes(ch) || phase === 'lost';
          return (
            <div
              key={idx}
              style={{
                width: '34px',
                height: '42px',
                borderBottom: '3px solid #0f172a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem',
                fontWeight: 900,
                color: !guessed.includes(ch) && phase === 'lost' ? '#dc2626' : '#0f172a',
              }}
            >
              {shown ? ch : ''}
            </div>
          );
        })}
      </div>

      {/* Letter Keyboard */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center' }}>
        {ALPHABET.map((ch) => {
          const used = guessed.includes(ch);
          const hit = used && word.includes(ch);
          return (
            <button
              key={ch}
              disabled={disabled || phase !== 'playing' || used}
              onClick={() => onAction({ type: 'letter', letter: ch })}
              className="btn"
              style={{
                width: '38px',
                height: '38px',
                padding: 0,
                justifyContent: 'center',
                fontWeight: 800,
                background: !used ? '#ffffff' : hit ? '#dcfce7' : '#fee2e2',
                borderColor: !used ? '#cbd5e1' : hit ? '#10b981' : '#ef4444',
                color: !used ? '#0f172a' : hit ? '#047857' : '#b91c1c',
              }}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </div>
  );
}
