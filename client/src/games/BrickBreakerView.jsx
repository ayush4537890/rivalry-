// client/src/games/BrickBreakerView.jsx
import React, { useEffect, useRef, useState } from 'react';

export default function BrickBreakerView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const keysRef = useRef({});
  const finishedRef = useRef(false);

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
    const W = 460;
    const H = 300;

    let padX = W / 2 - 42;
    let bx = W / 2;
    let by = H - 45;
    let vx = 175;
    let vy = -185;
    let curScore = 0;

    const bricks = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        bricks.push({ x: 18 + c * 62, y: 24 + r * 24, w: 54, h: 16, alive: true });
      }
    }

    let last = performance.now();
    let rafId;

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (keysRef.current['ArrowLeft'] || keysRef.current['a']) padX -= 300 * dt;
      if (keysRef.current['ArrowRight'] || keysRef.current['d']) padX += 300 * dt;
      padX = Math.max(0, Math.min(W - 84, padX));

      bx += vx * dt;
      by += vy * dt;

      if (bx <= 7 || bx >= W - 7) vx = -vx;
      if (by <= 7) vy = Math.abs(vy);

      // Paddle bounce
      if (by >= H - 26 && by <= H - 14 && bx >= padX && bx <= padX + 84 && vy > 0) {
        vy = -Math.max(140, Math.abs(vy)); // Anti-flat-bounce guard
        const hitOffset = (bx - (padX + 42)) / 42;
        vx = hitOffset * 240;
      }

      // Bricks
      for (const br of bricks) {
        if (br.alive && bx >= br.x && bx <= br.x + br.w && by >= br.y && by <= br.y + br.h) {
          br.alive = false;
          vy = -vy;
          curScore += 25;
          setScore(curScore);
          break;
        }
      }

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f97316';
      for (const br of bricks) if (br.alive) ctx.fillRect(br.x, br.y, br.w, br.h);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(padX, H - 20, 84, 10);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fill();

      const allCleared = bricks.every((b) => !b.alive);
      if ((by > H + 10 || allCleared) && !finishedRef.current) {
        finishedRef.current = true;
        onAction({ type: 'finish', score: curScore });
        return;
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [disabled, state.phase, onAction]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div className="badge badge-gold" style={{ fontWeight: 800 }}>Score: {score}</div>
      <canvas ref={canvasRef} width={460} height={300} style={{ borderRadius: '14px', border: '3px solid #2563eb', maxWidth: '100%' }} />
      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        Use <strong>◀ / ▶ Arrow Keys</strong> or <strong>A / D</strong> to bounce the ball and clear all bricks!
      </div>
    </div>
  );
}
