// client/src/games/RpsBlitzView.jsx
import React from 'react';

const ICONS = { rock: '🪨 Rock', paper: '📄 Paper', scissors: '✂️ Scissors' };

export default function RpsBlitzView({ state, onAction, disabled = false }) {
  const { round, targetWins, scores, currentPlayer, history, phase } = state;
  const isP1 = currentPlayer === 0;
  const last = history[history.length - 1];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue: {scores[0]} / {targetWins}</span>
        <span className="badge badge-orange" style={{ fontWeight: 800 }}>Round {round}</span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red: {scores[1]} / {targetWins}</span>
      </div>

      <div
        className="badge"
        style={{
          padding: '0.5rem 1.4rem',
          fontSize: '0.95rem',
          fontWeight: 800,
          background: isP1 ? '#eff6ff' : '#fef2f2',
          color: isP1 ? '#1d4ed8' : '#b91c1c',
        }}
      >
        {phase === 'playing'
          ? isP1
            ? '🔵 PLAYER 1: Secretly pick your move!'
            : '🔴 PLAYER 2: Pick your move!'
          : '🏆 BLITZ COMPLETE!'}
      </div>

      {phase === 'playing' && (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {['rock', 'paper', 'scissors'].map((choice) => (
            <button
              key={choice}
              disabled={disabled}
              onClick={() => onAction({ type: 'pick', choice })}
              className="btn btn-primary"
              style={{ padding: '1rem 1.6rem', fontSize: '1.15rem', fontWeight: 800 }}
            >
              {ICONS[choice]}
            </button>
          ))}
        </div>
      )}

      {last && (
        <div className="card" style={{ padding: '0.9rem 1.4rem', background: '#f8fafc', textAlign: 'center' }}>
          <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '0.2rem' }}>
            Last Round (#{last.round}): {ICONS[last.p0]} vs {ICONS[last.p1]}
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: last.winner === 0 ? '#2563eb' : last.winner === 1 ? '#dc2626' : '#ea580c' }}>
            {last.winner === 0 ? '🔵 Blue won the round!' : last.winner === 1 ? '🔴 Red won the round!' : '🤝 Round Tied!'}
          </div>
        </div>
      )}
    </div>
  );
}
