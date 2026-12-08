// client/src/games/AirHockeyView.jsx — Real-Time HTML5 Canvas Air Hockey (Mouse/Touch/WASD vs AI or P2)
import React, { useEffect, useRef, useState } from 'react';

export default function AirHockeyView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [scores, setScores] = useState([0, 0]);
  const keysRef = useRef({});
  const pointerTargetRef = useRef(null);
  const wonSentRef = useRef(false);
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;

  useEffect(() => {
    const down = (e) => { keysRef.current[e.key] = true; };
    const up = (e) => { keysRef.current[e.key] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    if (disabled || state.phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const W = 540;
    const H = 310;
    const GOAL_HALF = 56;
    const MALLET_R = 20;
    const PUCK_R = 13;

    let p1 = { x: 85, y: H / 2, vx: 0, vy: 0 };
    let p2 = { x: W - 85, y: H / 2, vx: 0, vy: 0 };
    let puck = { x: W / 2, y: H / 2, vx: 190, vy: 110 };
    const sc = [0, 0];
    let last = performance.now();
    let rafId;

    const resetPuck = (dir) => {
      puck = {
        x: W / 2 + dir * 40,
        y: H / 2,
        vx: 0,
        vy: 0,
      };
    };

    const collideMallet = (mallet, isAI) => {
      const dx = puck.x - mallet.x;
      const dy = puck.y - mallet.y;
      const dist = Math.hypot(dx, dy);
      const minDist = MALLET_R + PUCK_R;
      if (dist > 0 && dist < minDist) {
        const nx = dx / dist;
        const ny = dy / dist;
        puck.x = mallet.x + nx * minDist;
        puck.y = mallet.y + ny * minDist;
        const relVx = puck.vx - mallet.vx;
        const relVy = puck.vy - mallet.vy;
        const vn = relVx * nx + relVy * ny;
        if (vn < 0) {
          puck.vx -= 1.85 * vn * nx;
          puck.vy -= 1.85 * vn * ny;
        }
        const hitBoost = isAI ? 240 : 280;
        puck.vx += mallet.vx * 0.5 + nx * (hitBoost * 0.25);
        puck.vy += mallet.vy * 0.5 + ny * (hitBoost * 0.25);
        const speed = Math.hypot(puck.vx, puck.vy);
        if (speed > 560) {
          puck.vx = (puck.vx / speed) * 560;
          puck.vy = (puck.vy / speed) * 560;
        }
      }
    };

    const loop = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;

      // Player 1 movement (pointer drag on left half OR WASD)
      const prevP1X = p1.x;
      const prevP1Y = p1.y;
      if (pointerTargetRef.current) {
        const tx = Math.max(MALLET_R + 6, Math.min(W / 2 - MALLET_R - 4, pointerTargetRef.current.x));
        const ty = Math.max(MALLET_R + 6, Math.min(H - MALLET_R - 6, pointerTargetRef.current.y));
        p1.x += (tx - p1.x) * Math.min(1, dt * 16);
        p1.y += (ty - p1.y) * Math.min(1, dt * 16);
      } else {
        const spd = 300;
        if (keysRef.current['w'] || keysRef.current['W']) p1.y -= spd * dt;
        if (keysRef.current['s'] || keysRef.current['S']) p1.y += spd * dt;
        if (keysRef.current['a'] || keysRef.current['A']) p1.x -= spd * dt;
        if (keysRef.current['d'] || keysRef.current['D']) p1.x += spd * dt;
      }
      p1.x = Math.max(MALLET_R + 6, Math.min(W / 2 - MALLET_R - 4, p1.x));
      p1.y = Math.max(MALLET_R + 6, Math.min(H - MALLET_R - 6, p1.y));
      p1.vx = (p1.x - prevP1X) / (dt || 0.016);
      p1.vy = (p1.y - prevP1Y) / (dt || 0.016);

      // Player 2 movement (Arrows OR AI Defense/Strike)
      const prevP2X = p2.x;
      const prevP2Y = p2.y;
      const arrowUsed =
        keysRef.current['ArrowUp'] ||
        keysRef.current['ArrowDown'] ||
        keysRef.current['ArrowLeft'] ||
        keysRef.current['ArrowRight'];

      if (arrowUsed) {
        const spd = 300;
        if (keysRef.current['ArrowUp']) p2.y -= spd * dt;
        if (keysRef.current['ArrowDown']) p2.y += spd * dt;
        if (keysRef.current['ArrowLeft']) p2.x -= spd * dt;
        if (keysRef.current['ArrowRight']) p2.x += spd * dt;
      } else {
        const tx = puck.x > W * 0.45 ? Math.max(W / 2 + MALLET_R + 10, puck.x + 10) : W - 65;
        const ty = puck.x > W * 0.4 ? puck.y : H / 2 + (puck.y - H / 2) * 0.45;
        const dx = tx - p2.x;
        const dy = ty - p2.y;
        const dist = Math.hypot(dx, dy) || 1;
        const step = Math.min(dist, 245 * dt);
        p2.x += (dx / dist) * step;
        p2.y += (dy / dist) * step;
      }
      p2.x = Math.max(W / 2 + MALLET_R + 4, Math.min(W - MALLET_R - 6, p2.x));
      p2.y = Math.max(MALLET_R + 6, Math.min(H - MALLET_R - 6, p2.y));
      p2.vx = (p2.x - prevP2X) / (dt || 0.016);
      p2.vy = (p2.y - prevP2Y) / (dt || 0.016);

      // Puck motion + ice friction
      puck.x += puck.vx * dt;
      puck.y += puck.vy * dt;
      puck.vx *= Math.pow(0.992, dt * 60);
      puck.vy *= Math.pow(0.992, dt * 60);

      // Top/bottom bounce
      if (puck.y <= PUCK_R + 4) { puck.y = PUCK_R + 4; puck.vy = Math.abs(puck.vy) * 0.94; }
      if (puck.y >= H - PUCK_R - 4) { puck.y = H - PUCK_R - 4; puck.vy = -Math.abs(puck.vy) * 0.94; }

      // Left/right walls & goals
      const inGoalMouth = Math.abs(puck.y - H / 2) < GOAL_HALF - PUCK_R * 0.4;
      if (puck.x <= PUCK_R + 4) {
        if (inGoalMouth) {
          puck.y = Math.max(H / 2 - GOAL_HALF + PUCK_R, Math.min(H / 2 + GOAL_HALF - PUCK_R, puck.y));
          if (puck.x < -2) {
            sc[1] += 1;
            setScores([...sc]);
            resetPuck(1);
          }
        } else {
          puck.x = PUCK_R + 4;
          puck.vx = Math.abs(puck.vx) * 0.94;
        }
      } else if (puck.x >= W - PUCK_R - 4) {
        if (inGoalMouth) {
          puck.y = Math.max(H / 2 - GOAL_HALF + PUCK_R, Math.min(H / 2 + GOAL_HALF - PUCK_R, puck.y));
          if (puck.x > W + 2) {
            sc[0] += 1;
            setScores([...sc]);
            resetPuck(-1);
          }
        } else {
          puck.x = W - PUCK_R - 4;
          puck.vx = -Math.abs(puck.vx) * 0.94;
        }
      }

      collideMallet(p1, false);
      collideMallet(p2, !arrowUsed);

      // Render Rink
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.strokeRect(3, 3, W - 6, H - 6);

      // Center line & circle
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(W / 2, H);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 46, 0, Math.PI * 2);
      ctx.stroke();

      // Goals
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(0, H / 2 - GOAL_HALF, 7, GOAL_HALF * 2);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(W - 7, H / 2 - GOAL_HALF, 7, GOAL_HALF * 2);

      // Mallets
      for (const [m, fill, ring] of [[p1, '#3b82f6', '#93c5fd'], [p2, '#ef4444', '#fca5a5']]) {
        ctx.beginPath();
        ctx.arc(m.x, m.y, MALLET_R, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = ring;
        ctx.stroke();
      }

      // Puck
      ctx.beginPath();
      ctx.arc(puck.x, puck.y, PUCK_R, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fef08a';
      ctx.stroke();

      if ((sc[0] >= 5 || sc[1] >= 5) && !wonSentRef.current) {
        wonSentRef.current = true;
        onActionRef.current({ type: 'win', winner: sc[0] >= 5 ? 0 : 1, scores: [...sc] });
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [disabled, state.phase]);

  const updatePointer = (e) => {
    if (disabled || state.phase !== 'playing') return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    pointerTargetRef.current = {
      x: ((clientX - rect.left) / rect.width) * 540,
      y: ((clientY - rect.top) / rect.height) * 310,
    };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 900, fontSize: '0.95rem' }}>BLUE: {scores[0]}</span>
        <span style={{ fontWeight: 900, color: '#64748b' }}>FIRST TO 5</span>
        <span className="badge badge-red" style={{ fontWeight: 900, fontSize: '0.95rem' }}>RED: {scores[1]}</span>
      </div>

      <canvas
        ref={canvasRef}
        width={540}
        height={310}
        onMouseMove={updatePointer}
        onMouseLeave={() => { pointerTargetRef.current = null; }}
        onTouchMove={updatePointer}
        onTouchStart={updatePointer}
        style={{
          width: '100%',
          maxWidth: '540px',
          aspectRatio: '540 / 310',
          borderRadius: '14px',
          border: '3px solid #cbd5e1',
          touchAction: 'none',
          cursor: 'crosshair',
        }}
      />

      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
        Move mouse / touch / WASD for Blue mallet • Use Arrow keys for Local 2P (or let AI defend Red goal).
      </p>
    </div>
  );
}
