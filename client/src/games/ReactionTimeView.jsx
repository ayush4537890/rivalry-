// client/src/games/ReactionTimeView.jsx
import React, { useEffect, useRef, useState } from 'react';

export default function ReactionTimeView({ state, onAction, disabled = false }) {
  const { round, totalRounds, times, bestMs, phase } = state;
  const [stage, setStage] = useState('waiting'); // 'waiting' | 'ready' | 'early'
  const startRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (phase !== 'playing') return;
    setStage('waiting');
    const delay = 1200 + Math.random() * 2200;
    timerRef.current = setTimeout(() => {
      startRef.current = performance.now();
      setStage('ready');
    }, delay);
    return () => clearTimeout(timerRef.current);
  }, [round, phase]);

  const handleClick = () => {
    if (disabled || phase !== 'playing') return;
    if (stage === 'waiting') {
      clearTimeout(timerRef.current);
      setStage('early');
      timerRef.current = setTimeout(() => {
        setStage('waiting');
        timerRef.current = setTimeout(() => {
          startRef.current = performance.now();
          setStage('ready');
        }, 1200 + Math.random() * 1800);
      }, 900);
    } else if (stage === 'ready') {
      const ms = Math.round(performance.now() - startRef.current);
      onAction({ type: 'record', ms });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>Round: {round} / {totalRounds}</span>
        <span className="badge badge-gold" style={{ fontWeight: 800 }}>Best: {bestMs ? `${bestMs} ms` : '-'}</span>
      </div>

      <button
        onClick={handleClick}
        disabled={disabled || phase !== 'playing'}
        style={{
          width: '100%',
          maxWidth: '460px',
          height: '210px',
          borderRadius: '20px',
          border: 'none',
          background: stage === 'ready' ? '#16a34a' : stage === 'early' ? '#f59e0b' : '#dc2626',
          color: '#ffffff',
          fontSize: '1.6rem',
          fontWeight: 900,
          cursor: 'pointer',
          boxShadow: '0 10px 25px rgba(0,0,0,0.14)',
        }}
      >
        {stage === 'ready'
          ? '⚡ CLICK NOW!'
          : stage === 'early'
          ? '⚠️ Too Early! Wait for Green...'
          : '⏳ Wait for GREEN...'}
      </button>

      {times.length > 0 && (
        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>
          Recorded: {times.map((t) => `${t}ms`).join(' • ')}
        </div>
      )}
    </div>
  );
}
