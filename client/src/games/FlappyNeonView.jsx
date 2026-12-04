// client/src/games/FlappyNeonView.jsx
import React, { useEffect, useRef, useState } from 'react';

export default function FlappyNeonView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const flapRef = useRef(false);
  const finishedRef = useRef(false);

  const triggerFlap = () => { flapRef.current = true; };

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' || e.key === 'ArrowUp') {
        e.preventDefault();
        triggerFlap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (disabled || state.phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 440;
    const H = 280;

    let y = H / 2;
    let vy = 0;
    let pipes = [{ x: W, gapY: 110, passed: false }];
    let curScore = 0;
    let last = performance.now();
    let rafId;

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (flapRef.current) {
        vy = -240;
        flapRef.current = false;
      }
      vy += 620 * dt;
      y += vy * dt;

      if (pipes[pipes.length - 1].x < W - 180) {
        pipes.push({ x: W, gapY: 70 + Math.random() * 140, passed: false });
      }

      let crashed = y < 10 || y > H - 10;
      for (const p of pipes) {
        p.x -= 140 * dt;
        if (!p.passed && p.x < 70) {
          p.passed = true;
          curScore += 1;
          setScore(curScore);
        }
        if (Math.abs(p.x - 80) < 22 && (y < p.gapY - 45 || y > p.gapY + 45)) {
          crashed = true;
        }
      }
      pipes = pipes.filter((p) => p.x > -40);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#10b981';
      for (const p of pipes) {
        ctx.fillRect(p.x - 16, 0, 32, p.gapY - 45);
        ctx.fillRect(p.x - 16, p.gapY + 45, 32, H - (p.gapY + 45));
      }
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(80, y, 11, 0, Math.PI * 2);
      ctx.fill();

      if (crashed && !finishedRef.current) {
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
      <div className="badge badge-orange" style={{ fontWeight: 800 }}>Pipes Cleared: {score}</div>
      <canvas
        ref={canvasRef}
        width={440}
        height={280}
        onClick={triggerFlap}
        style={{ borderRadius: '14px', border: '3px solid #ea580c', cursor: 'pointer', maxWidth: '100%' }}
      />
      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        Press <strong>SPACE / ↑</strong> or click the canvas to flap!
      </div>
    </div>
  );
}
