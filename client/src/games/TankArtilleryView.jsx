// client/src/games/TankArtilleryView.jsx
import React, { useState } from 'react';

export default function TankArtilleryView({ state, onAction, disabled = false }) {
  const { hp, positions, wind, lastShot, currentPlayer, phase } = state;
  const [angle, setAngle] = useState(45);
  const [power, setPower] = useState(72);
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue HP: {hp[0]}%</span>
        <span className="badge badge-gold" style={{ fontWeight: 800 }}>💨 Wind: {wind > 0 ? `+${wind} ➔` : wind < 0 ? `⬅ ${wind}` : 'Calm'}</span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red HP: {hp[1]}%</span>
      </div>

      {/* Arena Horizon */}
      <div style={{ width: '100%', maxWidth: 500, height: '140px', background: 'linear-gradient(180deg, #e0f2fe 0%, #bae6fd 70%, #15803d 70%, #166534 100%)', borderRadius: '16px', border: '2px solid #93c5fd', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', bottom: '38px', left: `${positions[0]}%`, transform: 'translateX(-50%)', fontSize: '1.8rem' }}>🟦</div>
        <div style={{ position: 'absolute', bottom: '38px', left: `${positions[1]}%`, transform: 'translateX(-50%)', fontSize: '1.8rem' }}>🟥</div>
        {lastShot && (
          <div style={{ position: 'absolute', bottom: '42px', left: `${lastShot.impactX}%`, transform: 'translateX(-50%)', fontSize: '1.4rem' }}>
            💥
          </div>
        )}
      </div>

      {lastShot && (
        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
          Last Shot landed at {lastShot.impactX}m — {lastShot.damage > 0 ? `Direct Hit! -${lastShot.damage} HP` : 'Missed!'}
        </div>
      )}

      {phase === 'playing' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.8rem' }}>
          <div style={{ display: 'flex', gap: '1.2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <label style={{ fontWeight: 700, fontSize: '0.88rem' }}>
              Angle ({angle}°):{' '}
              <input type="range" min={10} max={80} value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
            </label>
            <label style={{ fontWeight: 700, fontSize: '0.88rem' }}>
              Power ({power}%):{' '}
              <input type="range" min={20} max={100} value={power} onChange={(e) => setPower(Number(e.target.value))} />
            </label>
          </div>
          <button
            disabled={disabled}
            onClick={() => onAction({ type: 'fire', angle, power })}
            className="btn btn-primary"
            style={{ padding: '0.7rem 2rem', fontWeight: 900 }}
          >
            🔥 {isP1 ? 'Blue Fire!' : 'Red Fire!'}
          </button>
        </div>
      )}
    </div>
  );
}
