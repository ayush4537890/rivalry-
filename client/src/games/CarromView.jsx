// client/src/games/CarromView.jsx — Interactive Carrom Board with Aim Guide & Shot Replay
import React, { useEffect, useRef, useState } from 'react';
import { BOARD_PAD, BOARD_SIZE, POCKETS, POCKET_R, STRIKER_R, findSafeStrikerX } from '../engines/carrom.js';

export default function CarromView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [strikerX, setStrikerX] = useState(200);
  const [aimAngle, setAimAngle] = useState(state.currentPlayer === 0 ? -Math.PI / 2 : Math.PI / 2);
  const [power, setPower] = useState(0.75);
  const [animating, setAnimating] = useState(false);
  const lastShotSeenRef = useRef(state.shotCount);

  useEffect(() => {
    setAimAngle(state.currentPlayer === 0 ? -Math.PI / 2 : Math.PI / 2);
  }, [state.currentPlayer]);

  // Draw function
  const drawFrame = (bodies, showGuide) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Outer wooden border + warm cream playing surface
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(BOARD_PAD, BOARD_PAD, BOARD_SIZE - BOARD_PAD * 2, BOARD_SIZE - BOARD_PAD * 2);

    // Center circle & baselines
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(200, 200, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(92, 336);
    ctx.lineTo(308, 336);
    ctx.moveTo(92, 64);
    ctx.lineTo(308, 64);
    ctx.stroke();

    // 4 Corner Pockets
    for (const [px, py] of POCKETS) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(px, py, POCKET_R, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bodies (coins + striker)
    for (const b of bodies) {
      if (b.pocketed) continue;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r || 11, 0, Math.PI * 2);
      if (b.color === 'white') ctx.fillStyle = '#eff6ff';
      else if (b.color === 'black') ctx.fillStyle = '#1e293b';
      else if (b.color === 'queen') ctx.fillStyle = '#dc2626';
      else ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = b.color === 'white' ? '#2563eb' : b.color === 'black' ? '#ef4444' : b.color === 'queen' ? '#fde047' : '#78350f';
      ctx.stroke();
    }

    // Interactive Striker preview & aim line
    if (showGuide && state.phase === 'playing') {
      const baseY = state.currentPlayer === 0 ? 336 : 64;
      const sx = findSafeStrikerX(state.coins, strikerX, baseY);

      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sx, baseY);
      ctx.lineTo(sx + Math.cos(aimAngle) * (80 + power * 90), baseY + Math.sin(aimAngle) * (80 + power * 90));
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(sx, baseY, STRIKER_R, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = state.currentPlayer === 0 ? '#2563eb' : '#dc2626';
      ctx.stroke();
    }
  };

  // Animate shot replay when shotCount increases
  useEffect(() => {
    if (state.shotCount > lastShotSeenRef.current && state.lastShotFrames?.length > 0) {
      lastShotSeenRef.current = state.shotCount;
      setAnimating(true);
      let idx = 0;
      let raf;
      const tick = () => {
        if (idx < state.lastShotFrames.length) {
          drawFrame(state.lastShotFrames[idx], false);
          idx += 2;
          raf = requestAnimationFrame(tick);
        } else {
          drawFrame(state.coins.map((c) => ({ ...c, r: 11 })), !disabled);
          setAnimating(false);
        }
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }
    lastShotSeenRef.current = state.shotCount;
  }, [state.shotCount, state.lastShotFrames]);

  useEffect(() => {
    if (!animating) {
      drawFrame(state.coins.map((c) => ({ ...c, r: 11 })), !disabled);
    }
  }, [state.coins, strikerX, aimAngle, power, disabled, animating, state.currentPlayer, state.phase]);

  const handleCanvasPointer = (e) => {
    if (disabled || animating || state.phase !== 'playing') return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * BOARD_SIZE;
    const py = ((e.clientY - rect.top) / rect.height) * BOARD_SIZE;
    const baseY = state.currentPlayer === 0 ? 336 : 64;
    const sx = findSafeStrikerX(state.coins, strikerX, baseY);
    setAimAngle(Math.atan2(py - baseY, px - sx));
  };

  const whiteLeft = state.coins.filter((c) => c.color === 'white' && !c.pocketed).length;
  const blackLeft = state.coins.filter((c) => c.color === 'black' && !c.pocketed).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>⚪ Blue Coins Left: {whiteLeft}</span>
        <span className={`badge ${state.currentPlayer === 0 ? 'badge-blue' : 'badge-red'}`} style={{ fontWeight: 900 }}>
          {state.currentPlayer === 0 ? 'BLUE TURN (Bottom)' : 'RED TURN (Top)'}
        </span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>⚫ Red Coins Left: {blackLeft}</span>
      </div>

      <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#475569' }}>{state.lastNote}</div>

      <canvas
        ref={canvasRef}
        width={BOARD_SIZE}
        height={BOARD_SIZE}
        onClick={handleCanvasPointer}
        style={{
          width: '100%',
          maxWidth: '370px',
          aspectRatio: '1 / 1',
          borderRadius: '14px',
          cursor: disabled || animating ? 'default' : 'crosshair',
          boxShadow: '0 8px 24px rgba(120, 53, 15, 0.25)',
        }}
      />

      {state.phase === 'playing' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', width: '100%', maxWidth: '370px', background: '#fff7ed', padding: '0.85rem 1rem', borderRadius: '14px', border: '2px solid #fed7aa' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 800, color: '#0f172a' }}>
            <span>Striker Position</span>
            <input
              type="range"
              min={92}
              max={308}
              value={strikerX}
              disabled={disabled || animating}
              onChange={(e) => setStrikerX(Number(e.target.value))}
              style={{ width: '58%' }}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 800, color: '#0f172a' }}>
            <span>Shot Power ({Math.round(power * 100)}%)</span>
            <input
              type="range"
              min={0.3}
              max={1}
              step={0.05}
              value={power}
              disabled={disabled || animating}
              onChange={(e) => setPower(Number(e.target.value))}
              style={{ width: '58%' }}
            />
          </label>
          <button
            onClick={() => onAction({ type: 'shoot', x: strikerX, angle: aimAngle, power })}
            disabled={disabled || animating}
            className="btn btn-primary"
            style={{ fontWeight: 900, padding: '0.55rem 1rem', marginTop: '0.2rem' }}
          >
            💥 Strike!
          </button>
        </div>
      )}
    </div>
  );
}
