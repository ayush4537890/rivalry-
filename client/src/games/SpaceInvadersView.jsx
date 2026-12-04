// client/src/games/SpaceInvadersView.jsx
import React, { useEffect, useRef, useState } from 'react';

export default function SpaceInvadersView({ state, onAction, disabled = false }) {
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

    let shipX = W / 2 - 18;
    let bullets = [];
    let cooldown = 0;
    let alienDir = 1;
    let curScore = 0;
    const aliens = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 7; c++) {
        aliens.push({ x: 40 + c * 52, y: 24 + r * 30, alive: true });
      }
    }

    let last = performance.now();
    let rafId;

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cooldown = Math.max(0, cooldown - dt);

      if (keysRef.current['ArrowLeft'] || keysRef.current['a']) shipX -= 240 * dt;
      if (keysRef.current['ArrowRight'] || keysRef.current['d']) shipX += 240 * dt;
      shipX = Math.max(10, Math.min(W - 46, shipX));

      if ((keysRef.current[' '] || keysRef.current['ArrowUp']) && cooldown <= 0 && bullets.length < 3) {
        bullets.push({ x: shipX + 18, y: H - 30 });
        cooldown = 0.25;
      }

      bullets = bullets.map((b) => ({ ...b, y: b.y - 340 * dt })).filter((b) => b.y > -10);

      let hitWall = false;
      for (const al of aliens) {
        if (!al.alive) continue;
        al.x += alienDir * 55 * dt;
        if (al.x < 12 || al.x > W - 36) hitWall = true;
      }
      if (hitWall) {
        alienDir = -alienDir;
        for (const al of aliens) if (al.alive) al.y += 14;
      }

      for (const b of bullets) {
        for (const al of aliens) {
          if (al.alive && b.x >= al.x && b.x <= al.x + 24 && b.y >= al.y && b.y <= al.y + 18) {
            al.alive = false;
            b.y = -999;
            curScore += 50;
            setScore(curScore);
          }
        }
      }

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#22c55e';
      for (const al of aliens) if (al.alive) ctx.fillRect(al.x, al.y, 24, 18);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(shipX, H - 24, 36, 14);
      ctx.fillStyle = '#facc15';
      for (const b of bullets) ctx.fillRect(b.x - 2, b.y, 4, 10);

      const allDead = aliens.every((a) => !a.alive);
      const invaded = aliens.some((a) => a.alive && a.y >= H - 38);
      if ((allDead || invaded) && !finishedRef.current) {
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
      <canvas ref={canvasRef} width={460} height={300} style={{ borderRadius: '14px', border: '3px solid #16a34a', maxWidth: '100%' }} />
      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        Move with <strong>◀ / ▶</strong> and press <strong>SPACE / ↑</strong> to shoot all invaders!
      </div>
    </div>
  );
}
