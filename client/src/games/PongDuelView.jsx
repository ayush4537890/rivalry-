// client/src/games/PongDuelView.jsx — Real-time HTML5 Canvas Pong Duel (dt clamped)
import React, { useEffect, useRef, useState } from 'react';

export default function PongDuelView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [scores, setScores] = useState([0, 0]);
  const keysRef = useRef({});
  const wonSentRef = useRef(false);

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

    const W = 520;
    const H = 300;
    let p1Y = H / 2 - 35;
    let p2Y = H / 2 - 35;
    let bx = W / 2;
    let by = H / 2;
    let vx = 230;
    let vy = 140;
    const sc = [0, 0];
    let last = performance.now();
    let rafId;

    const resetBall = (dir) => {
      bx = W / 2;
      by = H / 2;
      vx = dir * 230;
      vy = (Math.random() > 0.5 ? 1 : -1) * 140;
    };

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); // Loophole guard: clamp dt <= 50ms
      last = now;

      // P1 (W/S)
      if (keysRef.current['w'] || keysRef.current['W']) p1Y -= 260 * dt;
      if (keysRef.current['s'] || keysRef.current['S']) p1Y += 260 * dt;
      p1Y = Math.max(0, Math.min(H - 70, p1Y));

      // P2 (ArrowUp/ArrowDown OR auto-follow AI if no arrow pressed)
      if (keysRef.current['ArrowUp']) p2Y -= 260 * dt;
      else if (keysRef.current['ArrowDown']) p2Y += 260 * dt;
      else {
        const target = by - 35;
        p2Y += Math.sign(target - p2Y) * Math.min(185 * dt, Math.abs(target - p2Y));
      }
      p2Y = Math.max(0, Math.min(H - 70, p2Y));

      bx += vx * dt;
      by += vy * dt;

      if (by <= 8 || by >= H - 8) vy = -vy;

      // Paddle collisions
      if (bx <= 24 && by >= p1Y && by <= p1Y + 70 && vx < 0) vx = -vx * 1.05;
      if (bx >= W - 24 && by >= p2Y && by <= p2Y + 70 && vx > 0) vx = -vx * 1.05;

      if (bx < 0) {
        sc[1] += 1;
        setScores([...sc]);
        resetBall(1);
      } else if (bx > W) {
        sc[0] += 1;
        setScores([...sc]);
        resetBall(-1);
      }

      // Draw
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(10, p1Y, 12, 70);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(W - 22, p2Y, 12, 70);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fill();

      if ((sc[0] >= 5 || sc[1] >= 5) && !wonSentRef.current) {
        wonSentRef.current = true;
        onAction({ type: 'win', winner: sc[0] >= 5 ? 0 : 1, scores: sc });
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [disabled, state.phase, onAction]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div style={{ display: 'flex', gap: '1rem' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue: {scores[0]} / 5</span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red: {scores[1]} / 5</span>
      </div>
      <canvas ref={canvasRef} width={520} height={300} style={{ borderRadius: '14px', border: '3px solid #ea580c', maxWidth: '100%' }} />
      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        Controls: <strong>W / S</strong> for Blue (P1) • <strong>↑ / ↓</strong> for Red (P2) or AI auto-paddle. First to 5 wins!
      </div>
    </div>
  );
}
