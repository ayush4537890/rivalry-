// client/src/games/CarromView.jsx — Championship Rosewood & Maple Carrom Board with Slingshot Aim
import React, { useEffect, useRef, useState } from 'react';
import { BOARD_PAD, BOARD_SIZE, POCKETS, POCKET_R, STRIKER_R, findSafeStrikerX } from '../engines/carrom.js';

function getReflectedRay(sx, sy, angle, maxBounceDist = 220) {
  const minB = BOARD_PAD + STRIKER_R;
  const maxB = BOARD_SIZE - BOARD_PAD - STRIKER_R;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);

  let bestT = maxBounceDist;
  let hitVertical = false;
  let hitHorizontal = false;

  if (dx > 0.001) {
    const t = (maxB - sx) / dx;
    if (t > 0 && t < bestT) { bestT = t; hitVertical = true; hitHorizontal = false; }
  } else if (dx < -0.001) {
    const t = (minB - sx) / dx;
    if (t > 0 && t < bestT) { bestT = t; hitVertical = true; hitHorizontal = false; }
  }
  if (dy > 0.001) {
    const t = (maxB - sy) / dy;
    if (t > 0 && t < bestT) { bestT = t; hitHorizontal = true; hitVertical = false; }
  } else if (dy < -0.001) {
    const t = (minB - sy) / dy;
    if (t > 0 && t < bestT) { bestT = t; hitHorizontal = true; hitVertical = false; }
  }

  const hx = sx + dx * bestT;
  const hy = sy + dy * bestT;
  const bounced = hitVertical || hitHorizontal;
  const rx = hitVertical ? -dx : dx;
  const ry = hitHorizontal ? -dy : dy;

  return { hx, hy, bounced, bx: hx + rx * 65, by: hy + ry * 65 };
}

export default function CarromView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [strikerX, setStrikerX] = useState(200);
  const [aimAngle, setAimAngle] = useState(state.currentPlayer === 0 ? -Math.PI / 2 : Math.PI / 2);
  const [power, setPower] = useState(0.75);
  const [animating, setAnimating] = useState(false);
  const [draggingSlingshot, setDraggingSlingshot] = useState(false);

  const dragOriginRef = useRef(null);
  const dragMovedRef = useRef(false);
  const lastShotSeenRef = useRef(state.shotCount);
  const powderTrailRef = useRef([]);

  useEffect(() => {
    setAimAngle(state.currentPlayer === 0 ? -Math.PI / 2 : Math.PI / 2);
  }, [state.currentPlayer]);

  const drawStarMandala = (ctx, cx, cy, r) => {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer lotus petals (16)
    ctx.strokeStyle = 'rgba(124, 45, 18, 0.55)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.quadraticCurveTo(r * 0.52, -7, r - 6, 0);
      ctx.quadraticCurveTo(r * 0.52, 7, 14, 0);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(180, 83, 9, 0.16)' : 'rgba(220, 38, 38, 0.12)';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Concentric rings
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 0, r - 5, 0, Math.PI * 2); ctx.stroke();

    // Inner Queen red circle
    ctx.fillStyle = 'rgba(220, 38, 38, 0.88)';
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.restore();
  };

  const drawBaseline = (ctx, x1, y1, x2, y2, horizontal = true) => {
    const offset = 11;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (horizontal) {
      ctx.moveTo(x1, y1 - offset); ctx.lineTo(x2, y2 - offset);
      ctx.moveTo(x1, y1 + offset); ctx.lineTo(x2, y2 + offset);
    } else {
      ctx.moveTo(x1 - offset, y1); ctx.lineTo(x2 - offset, y2);
      ctx.moveTo(x1 + offset, y1); ctx.lineTo(x2 + offset, y2);
    }
    ctx.stroke();

    for (const [cx, cy] of [[x1, y1], [x2, y2]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
      ctx.fillStyle = '#dc2626';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#451a03';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fef3c7';
      ctx.fill();
    }
  };

  const drawCoin = (ctx, b) => {
    const r = b.r || 11;
    // Soft overhead drop shadow
    ctx.save();
    ctx.beginPath();
    ctx.arc(b.x + 1.5, b.y + 2.5, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.fill();
    ctx.restore();

    const grad = ctx.createRadialGradient(b.x - r * 0.3, b.y - r * 0.3, r * 0.1, b.x, b.y, r);
    if (b.color === 'white') {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.7, '#f5e6c8');
      grad.addColorStop(1, '#d6bc8b');
    } else if (b.color === 'black') {
      grad.addColorStop(0, '#475569');
      grad.addColorStop(0.65, '#1e293b');
      grad.addColorStop(1, '#020617');
    } else if (b.color === 'queen') {
      grad.addColorStop(0, '#f87171');
      grad.addColorStop(0.6, '#dc2626');
      grad.addColorStop(1, '#7f1d1d');
    } else {
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.6, '#f59e0b');
      grad.addColorStop(1, '#92400e');
    }

    ctx.beginPath();
    ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle =
      b.color === 'white'
        ? '#2563eb'
        : b.color === 'black'
        ? '#ef4444'
        : b.color === 'queen'
        ? '#fde047'
        : '#451a03';
    ctx.stroke();

    // Turned wood concentric grooves
    ctx.strokeStyle =
      b.color === 'white'
        ? 'rgba(146, 64, 14, 0.25)'
        : b.color === 'black'
        ? 'rgba(255, 255, 255, 0.16)'
        : 'rgba(254, 240, 138, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.65, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.32, 0, Math.PI * 2); ctx.stroke();

    // Queen center crown star dot
    if (b.color === 'queen') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawFrame = (bodies, showGuide) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // 1. Deep Rosewood Outer Frame
    const frameGrad = ctx.createLinearGradient(0, 0, BOARD_SIZE, BOARD_SIZE);
    frameGrad.addColorStop(0, '#3b180c');
    frameGrad.addColorStop(0.5, '#5c2614');
    frameGrad.addColorStop(1, '#2b1006');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

    // Brass inner bevel rim
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(BOARD_PAD - 2, BOARD_PAD - 2, BOARD_SIZE - BOARD_PAD * 2 + 4, BOARD_SIZE - BOARD_PAD * 2 + 4);

    // 2. Polished Birch / Maple Surface with Overhead Spotlight
    const surfGrad = ctx.createRadialGradient(200, 200, 30, 200, 200, 250);
    surfGrad.addColorStop(0, '#fcf0d2');
    surfGrad.addColorStop(0.7, '#f3d9a4');
    surfGrad.addColorStop(1, '#dfc084');
    ctx.fillStyle = surfGrad;
    ctx.fillRect(BOARD_PAD, BOARD_PAD, BOARD_SIZE - BOARD_PAD * 2, BOARD_SIZE - BOARD_PAD * 2);

    // Subtle wood grain lines
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.06)';
    ctx.lineWidth = 1;
    for (let y = BOARD_PAD + 10; y < BOARD_SIZE - BOARD_PAD; y += 14) {
      ctx.beginPath();
      ctx.moveTo(BOARD_PAD, y);
      ctx.lineTo(BOARD_SIZE - BOARD_PAD, y);
      ctx.stroke();
    }

    // 3. Center Mandala + 4 Diagonal Arrows
    drawStarMandala(ctx, 200, 200, 54);

    ctx.strokeStyle = 'rgba(69, 26, 3, 0.55)';
    ctx.lineWidth = 1.3;
    for (const [px, py] of POCKETS) {
      const dx = px - 200;
      const dy = py - 200;
      const len = Math.hypot(dx, dy);
      const ux = dx / len;
      const uy = dy / len;
      const sx = 200 + ux * 74;
      const sy = 200 + uy * 74;
      const ex = px - ux * 36;
      const ey = py - uy * 36;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Foul arc near pocket
      const arcCenterAngle = Math.atan2(sy - ey, sx - ex);
      ctx.beginPath();
      ctx.arc(ex, ey, 14, arcCenterAngle - 1.15, arcCenterAngle + 1.15);
      ctx.stroke();
    }

    // 4. Four Tournament Baselines
    drawBaseline(ctx, 92, 336, 308, 336, true);
    drawBaseline(ctx, 92, 64, 308, 64, true);
    drawBaseline(ctx, 64, 92, 64, 308, false);
    drawBaseline(ctx, 336, 92, 336, 308, false);

    // 5. Recessed Leather/Brass Corner Pockets
    for (const [px, py] of POCKETS) {
      ctx.beginPath();
      ctx.arc(px, py, POCKET_R + 3, 0, Math.PI * 2);
      ctx.fillStyle = '#b45309';
      ctx.fill();

      const pGrad = ctx.createRadialGradient(px, py, 2, px, py, POCKET_R);
      pGrad.addColorStop(0, '#020617');
      pGrad.addColorStop(0.75, '#0f172a');
      pGrad.addColorStop(1, '#334155');
      ctx.beginPath();
      ctx.arc(px, py, POCKET_R, 0, Math.PI * 2);
      ctx.fillStyle = pGrad;
      ctx.fill();
    }

    // Subtle boric powder dust trail
    for (const pt of powderTrailRef.current) {
      ctx.fillStyle = `rgba(255, 255, 255, ${pt.alpha})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Coins + Active Replay Striker
    for (const b of bodies) {
      if (!b.pocketed) drawCoin(ctx, b);
    }

    // 7. Interactive Striker, Slingshot Ring & Laser Reflection Guide
    if (showGuide && state.phase === 'playing') {
      const baseY = state.currentPlayer === 0 ? 336 : 64;
      const sx = findSafeStrikerX(state.coins, strikerX, baseY);

      // Slingshot power gauge ring
      const ringRadius = STRIKER_R + 6 + power * 26;
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, baseY, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = draggingSlingshot ? 'rgba(234, 88, 12, 0.78)' : 'rgba(234, 88, 12, 0.32)';
      ctx.lineWidth = draggingSlingshot ? 3 : 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.restore();

      // Aim ray + rail bounce preview
      const ray = getReflectedRay(sx, baseY, aimAngle, 210);
      ctx.save();
      const rayGrad = ctx.createLinearGradient(sx, baseY, ray.hx, ray.hy);
      rayGrad.addColorStop(0, 'rgba(234, 88, 12, 0.95)');
      rayGrad.addColorStop(1, 'rgba(234, 88, 12, 0.35)');
      ctx.strokeStyle = rayGrad;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(sx, baseY);
      ctx.lineTo(ray.hx, ray.hy);
      if (ray.bounced) ctx.lineTo(ray.bx, ray.by);
      ctx.stroke();
      ctx.restore();

      // Striker Disc + Holographic Core
      drawCoin(ctx, { x: sx, y: baseY, r: STRIKER_R, color: 'striker' });
      ctx.beginPath();
      ctx.arc(sx, baseY, 5, 0, Math.PI * 2);
      ctx.fillStyle = state.currentPlayer === 0 ? '#2563eb' : '#dc2626';
      ctx.fill();
    }
  };

  // Animate shot replay cleanly
  useEffect(() => {
    if (state.shotCount > lastShotSeenRef.current && state.lastShotFrames?.length > 0) {
      lastShotSeenRef.current = state.shotCount;
      setAnimating(true);
      powderTrailRef.current = [];
      let idx = 0;
      let raf;
      const tick = () => {
        if (idx < state.lastShotFrames.length) {
          const frame = state.lastShotFrames[idx];
          const strikerBody = frame.find((b) => b.id === 'S');
          if (strikerBody) {
            powderTrailRef.current.push({ x: strikerBody.x, y: strikerBody.y, alpha: 0.45 });
            if (powderTrailRef.current.length > 14) powderTrailRef.current.shift();
            powderTrailRef.current.forEach((p) => { p.alpha *= 0.88; });
          }
          drawFrame(frame, false);
          idx += 2;
          raf = requestAnimationFrame(tick);
        } else {
          powderTrailRef.current = [];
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
  }, [state.coins, strikerX, aimAngle, power, disabled, animating, state.currentPlayer, state.phase, draggingSlingshot]);

  const toCanvasCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      px: ((clientX - rect.left) / rect.width) * BOARD_SIZE,
      py: ((clientY - rect.top) / rect.height) * BOARD_SIZE,
    };
  };

  const handlePointerDown = (e) => {
    if (disabled || animating || state.phase !== 'playing') return;
    const { px, py } = toCanvasCoords(e);
    const baseY = state.currentPlayer === 0 ? 336 : 64;
    const sx = findSafeStrikerX(state.coins, strikerX, baseY);
    const nearStriker = Math.hypot(px - sx, py - baseY) <= 44;

    dragOriginRef.current = { px, py, nearStriker, sx, baseY };
    dragMovedRef.current = false;
    if (nearStriker) setDraggingSlingshot(true);
  };

  const handlePointerMove = (e) => {
    if (!dragOriginRef.current || disabled || animating || state.phase !== 'playing') return;
    const { px, py } = toCanvasCoords(e);
    const { sx, baseY, nearStriker } = dragOriginRef.current;

    if (Math.hypot(px - dragOriginRef.current.px, py - dragOriginRef.current.py) > 6) {
      dragMovedRef.current = true;
    }

    if (nearStriker) {
      // Slingshot pullback opposite direction of pull!
      const dx = sx - px;
      const dy = baseY - py;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        setAimAngle(Math.atan2(dy, dx));
        setPower(Math.max(0.28, Math.min(1, dist / 95)));
      }
    } else {
      // Aim directly toward cursor
      setAimAngle(Math.atan2(py - baseY, px - sx));
    }
  };

  const handlePointerUp = (e) => {
    if (!dragOriginRef.current) return;
    const { nearStriker, sx, baseY } = dragOriginRef.current;
    const moved = dragMovedRef.current;
    dragOriginRef.current = null;
    setDraggingSlingshot(false);

    if (disabled || animating || state.phase !== 'playing') return;

    if (nearStriker && moved) {
      // Release slingshot to fire immediately!
      onAction({ type: 'shoot', x: sx, angle: aimAngle, power });
    } else if (!moved) {
      const { px, py } = toCanvasCoords(e.changedTouches ? { touches: e.changedTouches } : e);
      setAimAngle(Math.atan2(py - baseY, px - sx));
    }
  };

  const whiteLeft = state.coins.filter((c) => c.color === 'white' && !c.pocketed).length;
  const blackLeft = state.coins.filter((c) => c.color === 'black' && !c.pocketed).length;
  const queenLeft = state.coins.some((c) => c.id === 'Q' && !c.pocketed);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.8rem', width: '100%' }}>
      {/* Championship Header HUD */}
      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 900 }}>⚪ White Left: {whiteLeft}</span>
        <span className={`badge ${state.currentPlayer === 0 ? 'badge-blue' : 'badge-red'}`} style={{ fontWeight: 900 }}>
          {state.currentPlayer === 0 ? 'BLUE TURN (Bottom)' : 'RED TURN (Top)'}
        </span>
        <span className="badge badge-red" style={{ fontWeight: 900 }}>⚫ Black Left: {blackLeft}</span>
        {queenLeft ? (
          <span className="badge badge-gold" style={{ fontWeight: 800 }}>👑 Queen On Board</span>
        ) : state.queenState === 'pendingCover' ? (
          <span className="badge badge-orange" style={{ fontWeight: 900 }}>👑 Cover Queen Now!</span>
        ) : state.queenOwner !== null ? (
          <span className="badge badge-gold" style={{ fontWeight: 900 }}>
            👑 Queen: {state.queenOwner === 0 ? 'Blue' : 'Red'}
          </span>
        ) : null}
      </div>

      <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#475569' }}>{state.lastNote}</div>

      <canvas
        ref={canvasRef}
        width={BOARD_SIZE}
        height={BOARD_SIZE}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={() => { if (dragOriginRef.current) { dragOriginRef.current = null; setDraggingSlingshot(false); } }}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        style={{
          width: '100%',
          maxWidth: '396px',
          aspectRatio: '1 / 1',
          borderRadius: '18px',
          touchAction: 'none',
          cursor: disabled || animating ? 'default' : draggingSlingshot ? 'grabbing' : 'crosshair',
          boxShadow: '0 14px 32px rgba(59, 24, 12, 0.34)',
        }}
      />

      {/* Rosewood-Trimmed Striker & Power Dock */}
      {state.phase === 'playing' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem',
            width: '100%',
            maxWidth: '396px',
            background: 'linear-gradient(180deg, #fff7ed 0%, #ffedd5 100%)',
            padding: '0.85rem 1.05rem',
            borderRadius: '14px',
            border: '2px solid #fdba74',
            boxShadow: '0 4px 12px rgba(120, 53, 15, 0.08)',
          }}
        >
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', fontWeight: 800, color: '#451a03' }}>
            <span>🎯 Slide Striker</span>
            <input
              type="range"
              min={92}
              max={308}
              value={strikerX}
              disabled={disabled || animating}
              onChange={(e) => setStrikerX(Number(e.target.value))}
              style={{ width: '58%', accentColor: '#ea580c' }}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', fontWeight: 800, color: '#451a03' }}>
            <span>⚡ Shot Power ({Math.round(power * 100)}%)</span>
            <input
              type="range"
              min={0.28}
              max={1}
              step={0.04}
              value={power}
              disabled={disabled || animating}
              onChange={(e) => setPower(Number(e.target.value))}
              style={{ width: '58%', accentColor: '#ea580c' }}
            />
          </label>
          <button
            onClick={() => onAction({ type: 'shoot', x: strikerX, angle: aimAngle, power })}
            disabled={disabled || animating}
            className="btn btn-primary"
            style={{ fontWeight: 900, padding: '0.55rem 1rem', marginTop: '0.15rem' }}
          >
            💥 Strike!
          </button>
          <div style={{ fontSize: '0.74rem', color: '#7c2d12', fontWeight: 600, textAlign: 'center' }}>
            Pull back directly from the striker to slingshot-shoot, or tap any coin to aim + Strike.
          </div>
        </div>
      )}
    </div>
  );
}
