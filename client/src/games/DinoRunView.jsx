// client/src/games/DinoRunView.jsx — Endless Desert Runner Canvas (Jump & Duck)
import React, { useEffect, useRef, useState } from 'react';

export default function DinoRunView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const jumpPressedRef = useRef(false);
  const duckHeldRef = useRef(false);
  const finishedRef = useRef(false);
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;

  useEffect(() => {
    const down = (e) => {
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        jumpPressedRef.current = true;
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        duckHeldRef.current = true;
      }
    };
    const up = (e) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        duckHeldRef.current = false;
      }
    };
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
    const H = 220;
    const GROUND_Y = 178;

    let dinoY = GROUND_Y - 38;
    let dinoVy = 0;
    let speed = 250;
    let dist = 0;
    let spawnTimer = 0.8;
    let obstacles = [];
    let last = performance.now();
    let rafId;

    const loop = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;

      const ducking = duckHeldRef.current;
      const dinoH = ducking ? 22 : 38;
      const dinoW = ducking ? 38 : 28;
      const standingY = GROUND_Y - dinoH;

      if (jumpPressedRef.current) {
        jumpPressedRef.current = false;
        if (dinoY >= standingY - 2) {
          dinoVy = -450;
        }
      }

      if (ducking && dinoY < standingY) {
        dinoVy += 2100 * dt; // Fast-fall when ducking midair
      } else {
        dinoVy += 1350 * dt;
      }

      dinoY += dinoVy * dt;
      if (dinoY >= standingY) {
        dinoY = standingY;
        dinoVy = 0;
      }

      speed = Math.min(540, speed + 8 * dt);
      dist += speed * dt * 0.08;
      const currentScore = Math.floor(dist);
      setScore(currentScore);

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = 0.78 + Math.random() * 0.75;
        const flying = currentScore > 120 && Math.random() < 0.35;
        if (flying) {
          obstacles.push({ x: W + 20, y: GROUND_Y - 52, w: 34, h: 20, kind: 'bird' });
        } else {
          const tall = Math.random() > 0.5;
          obstacles.push({
            x: W + 20,
            y: GROUND_Y - (tall ? 42 : 28),
            w: tall ? 20 : 28,
            h: tall ? 42 : 28,
            kind: 'cactus',
          });
        }
      }

      obstacles.forEach((o) => { o.x -= speed * dt; });
      obstacles = obstacles.filter((o) => o.x > -60);

      // Hitbox check (forgiving 4px margin)
      const dx = 54 + 4;
      const dy = dinoY + 4;
      const dw = dinoW - 8;
      const dh = dinoH - 6;

      for (const o of obstacles) {
        if (dx < o.x + o.w && dx + dw > o.x && dy < o.y + o.h && dy + dh > o.y) {
          if (!finishedRef.current) {
            finishedRef.current = true;
            onActionRef.current({ type: 'finish', score: currentScore });
          }
          return;
        }
      }

      // Render Desert Sky & Ground
      ctx.fillStyle = '#fff7ed';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(W, GROUND_Y);
      ctx.stroke();

      // Obstacles
      for (const o of obstacles) {
        ctx.fillStyle = o.kind === 'bird' ? '#7c3aed' : '#15803d';
        ctx.fillRect(o.x, o.y, o.w, o.h);
      }

      // Dino
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(54, dinoY, dinoW, dinoH);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(54 + dinoW - 9, dinoY + 5, 5, 5);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [disabled, state.phase]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem', width: '100%' }}>
      <div className="badge badge-gold" style={{ fontWeight: 900, fontSize: '0.95rem' }}>
        🦖 Distance Score: {score}
      </div>

      <canvas
        ref={canvasRef}
        width={540}
        height={220}
        onClick={() => { if (!disabled) jumpPressedRef.current = true; }}
        style={{
          width: '100%',
          maxWidth: '540px',
          aspectRatio: '540 / 220',
          borderRadius: '14px',
          border: '3px solid #ea580c',
          cursor: 'pointer',
        }}
      />

      <div style={{ display: 'flex', gap: '0.8rem' }}>
        <button
          className="btn btn-primary"
          disabled={disabled}
          onClick={() => { jumpPressedRef.current = true; }}
          style={{ fontWeight: 800, padding: '0.55rem 1.4rem' }}
        >
          ⬆️ Jump
        </button>
        <button
          className="btn"
          disabled={disabled}
          onMouseDown={() => { duckHeldRef.current = true; }}
          onMouseUp={() => { duckHeldRef.current = false; }}
          onMouseLeave={() => { duckHeldRef.current = false; }}
          onTouchStart={() => { duckHeldRef.current = true; }}
          onTouchEnd={() => { duckHeldRef.current = false; }}
          style={{ fontWeight: 800, padding: '0.55rem 1.4rem' }}
        >
          ⬇️ Duck
        </button>
      </div>
    </div>
  );
}
