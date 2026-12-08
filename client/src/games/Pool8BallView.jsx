// client/src/games/Pool8BallView.jsx — Interactive 8-Ball Billiards Table UI
import React, { useEffect, useRef, useState } from 'react';
import { BALL_R, POCKETS, POCKET_R, RAIL, TABLE_H, TABLE_W } from '../engines/pool8Ball.js';

export default function Pool8BallView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [aimAngle, setAimAngle] = useState(0);
  const [power, setPower] = useState(0.75);
  const [animating, setAnimating] = useState(false);
  const lastShotSeenRef = useRef(state.shotCount);

  const drawTable = (balls, showCueStick) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Wood rails + green felt
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, TABLE_W, TABLE_H);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(RAIL, RAIL, TABLE_W - RAIL * 2, TABLE_H - RAIL * 2);

    // Head line
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(125, RAIL);
    ctx.lineTo(125, TABLE_H - RAIL);
    ctx.stroke();

    // 6 Pockets
    for (const [px, py] of POCKETS) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(px, py, POCKET_R, 0, Math.PI * 2);
      ctx.fill();
    }

    // Aim guide & cue stick
    const cue = balls.find((b) => b.id === 0 && !b.pocketed);
    if (showCueStick && cue && state.phase === 'playing') {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cue.x, cue.y);
      ctx.lineTo(cue.x + Math.cos(aimAngle) * 180, cue.y + Math.sin(aimAngle) * 180);
      ctx.stroke();
      ctx.restore();

      // Cue stick behind cue ball
      const pull = 16 + power * 24;
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cue.x - Math.cos(aimAngle) * pull, cue.y - Math.sin(aimAngle) * pull);
      ctx.lineTo(cue.x - Math.cos(aimAngle) * (pull + 95), cue.y - Math.sin(aimAngle) * (pull + 95));
      ctx.stroke();
    }

    // Balls
    for (const b of balls) {
      if (b.pocketed) continue;
      ctx.beginPath();
      ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
      if (b.kind === 'cue') ctx.fillStyle = '#ffffff';
      else if (b.kind === 'solid') ctx.fillStyle = '#2563eb';
      else if (b.kind === 'stripe') ctx.fillStyle = '#dc2626';
      else ctx.fillStyle = '#0f172a';
      ctx.fill();

      ctx.lineWidth = 1.8;
      ctx.strokeStyle = b.kind === 'stripe' ? '#ffffff' : 'rgba(15,23,42,0.5)';
      ctx.stroke();

      if (b.kind === 'stripe') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(b.x - BALL_R + 2, b.y - 3, (BALL_R - 2) * 2, 6);
      }

      if (b.id > 0) {
        ctx.fillStyle = b.kind === 'stripe' ? '#0f172a' : '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(b.id), b.x, b.y + 0.5);
      }
    }
  };

  useEffect(() => {
    if (state.shotCount > lastShotSeenRef.current && state.lastShotFrames?.length > 0) {
      lastShotSeenRef.current = state.shotCount;
      setAnimating(true);
      let idx = 0;
      let raf;
      const tick = () => {
        if (idx < state.lastShotFrames.length) {
          drawTable(state.lastShotFrames[idx], false);
          idx += 2;
          raf = requestAnimationFrame(tick);
        } else {
          drawTable(state.balls, !disabled);
          setAnimating(false);
        }
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }
    lastShotSeenRef.current = state.shotCount;
  }, [state.shotCount, state.lastShotFrames]);

  useEffect(() => {
    if (!animating) drawTable(state.balls, !disabled);
  }, [state.balls, aimAngle, power, disabled, animating, state.phase]);

  const handleCanvasAim = (e) => {
    if (disabled || animating || state.phase !== 'playing') return;
    const cue = state.balls.find((b) => b.id === 0);
    if (!cue) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * TABLE_W;
    const py = ((e.clientY - rect.top) / rect.height) * TABLE_H;
    setAimAngle(Math.atan2(py - cue.y, px - cue.x));
  };

  const solidsLeft = state.balls.filter((b) => b.kind === 'solid' && !b.pocketed).length;
  const stripesLeft = state.balls.filter((b) => b.kind === 'stripe' && !b.pocketed).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue Solids Left: {solidsLeft}</span>
        <span className={`badge ${state.currentPlayer === 0 ? 'badge-blue' : 'badge-red'}`} style={{ fontWeight: 900 }}>
          {state.currentPlayer === 0 ? 'BLUE TURN' : 'RED TURN'}
        </span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red Stripes Left: {stripesLeft}</span>
      </div>

      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>{state.lastNote}</div>

      <canvas
        ref={canvasRef}
        width={TABLE_W}
        height={TABLE_H}
        onClick={handleCanvasAim}
        style={{
          width: '100%',
          maxWidth: '500px',
          aspectRatio: `${TABLE_W} / ${TABLE_H}`,
          borderRadius: '14px',
          cursor: disabled || animating ? 'default' : 'crosshair',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.22)',
        }}
      />

      {state.phase === 'playing' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexWrap: 'wrap', justifyContent: 'center', background: '#fff7ed', padding: '0.7rem 1rem', borderRadius: '12px', border: '2px solid #fed7aa' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 800 }}>
            Power ({Math.round(power * 100)}%)
            <input
              type="range"
              min={0.3}
              max={1}
              step={0.05}
              value={power}
              disabled={disabled || animating}
              onChange={(e) => setPower(Number(e.target.value))}
            />
          </label>
          <button
            onClick={() => onAction({ type: 'shoot', angle: aimAngle, power })}
            disabled={disabled || animating}
            className="btn btn-primary"
            style={{ fontWeight: 900, padding: '0.5rem 1.3rem' }}
          >
            🎱 Shoot!
          </button>
        </div>
      )}
    </div>
  );
}
