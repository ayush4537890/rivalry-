// client/src/games/NumberGuessView.jsx
import React, { useState } from 'react';

export default function NumberGuessView({ state, onAction, disabled = false }) {
  const { history, low, high, error, phase } = state;
  const [val, setVal] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (disabled || phase !== 'playing' || !val) return;
    onAction({ type: 'guess', value: Number(val) });
    setVal('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem', maxWidth: 420, width: '100%' }}>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>Range: {low} – {high}</span>
        <span className="badge badge-orange" style={{ fontWeight: 800 }}>Guesses: {history.length}</span>
      </div>

      {error && <div style={{ color: '#dc2626', fontWeight: 700, fontSize: '0.85rem' }}>⚠️ {error}</div>}

      {phase === 'playing' && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.6rem' }}>
          <input
            type="number"
            min={1}
            max={100}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder="1 - 100"
            disabled={disabled}
            style={{ width: '120px', padding: '0.6rem', fontSize: '1.1rem', fontWeight: 800, textAlign: 'center', borderRadius: '10px', border: '2px solid #ea580c' }}
          />
          <button type="submit" disabled={disabled} className="btn btn-primary" style={{ fontWeight: 800 }}>
            Guess ➔
          </button>
        </form>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%', maxHeight: '200px', overflowY: 'auto' }}>
        {[...history].reverse().map((h, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.45rem 0.9rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontWeight: 700, fontSize: '0.88rem' }}>
            <span>#{h.guess}</span>
            <span style={{ color: h.hint.includes('CORRECT') ? '#16a34a' : '#ea580c' }}>{h.hint}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
