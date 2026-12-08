// client/src/games/FruitSliceView.jsx — Interactive Swipe Blade Fruit Slicer Dojo
import React, { useEffect, useRef, useState } from 'react';

const FRUITS = [
  { emoji: '🍉', color: '#22c55e' },
  { emoji: '🍊', color: '#f97316' },
  { emoji: '🍋', color: '#eab308' },
  { emoji: '🍓', color: '#ef4444' },
  { emoji: '🥝', color: '#84cc16' },
];

export default function FruitSliceView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [hud, setHud] = useState({ score: 0, lives: 3 });
  const trailRef = useRef([]);
  const slicingRef = useRef(false);
  const finishedRef = useRef(false);
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;

  useEffect(() => {
    if (disabled || state.phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const W = 540;
    const H = 340;
    let items = [];
    let particles = [];
    let sc = 0;
    let lives = 3;
    let spawnTimer = 0.5;
    let last = performance.now();
    let rafId;

    const spawnWave = () => {
      const count = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const isBomb = Math.random() < 0.17;
        const fruit = FRUITS[Math.floor(Math.random() * FRUITS.length)];
        const x = 90 + Math.random() * (W - 180);
        const dirToCenter = x < W / 2 ? 1 : -1;
        items.push({
          x,
          y: H + 24,
          vx: dirToCenter * (40 + Math.random() * 85),
          vy: -(390 + Math.random() * 110),
          r: 23,
          isBomb,
          emoji: isBomb ? '💣' : fruit.emoji,
          color: isBomb ? '#1e293b' : fruit.color,
          sliced: false,
        });
      }
    };

    const distPointToSeg = (px, py, x1, y1, x2, y2) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) return Math.hypot(px - x1, py - y1);
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    };

    const loop = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnWave();
        spawnTimer = Math.max(0.7, 1.45 - sc * 0.002);
      }

      // Prune old blade trail points (>140ms)
      trailRef.current = trailRef.current.filter((pt) => now - pt.t < 140);

      // Update items & check blade intersection
      for (const it of items) {
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.vy += 470 * dt;

        if (!it.sliced && trailRef.current.length >= 2) {
          for (let i = 1; i < trailRef.current.length; i++) {
            const p1 = trailRef.current[i - 1];
            const p2 = trailRef.current[i];
            if (distPointToSeg(it.x, it.y, p1.x, p1.y, p2.x, p2.y) <= it.r + 6) {
              it.sliced = true;
              if (it.isBomb) {
                if (!finishedRef.current) {
                  finishedRef.current = true;
                  onActionRef.current({ type: 'finish', score: sc });
                }
                return;
              }
              sc += 10;
              setHud({ score: sc, lives });
              for (let k = 0; k < 8; k++) {
                particles.push({
                  x: it.x,
                  y: it.y,
                  vx: (Math.random() - 0.5) * 220,
                  vy: (Math.random() - 0.5) * 220,
                  color: it.color,
                  life: 0.45,
                });
              }
              break;
            }
          }
        }
      }

      // Check missed fruits falling below bottom
      const nextItems = [];
      for (const it of items) {
        if (it.sliced) continue;
        if (it.y > H + 40 && it.vy > 0) {
          if (!it.isBomb) {
            lives -= 1;
            setHud({ score: sc, lives: Math.max(0, lives) });
            if (lives <= 0 && !finishedRef.current) {
              finishedRef.current = true;
              onActionRef.current({ type: 'finish', score: sc });
              return;
            }
          }
        } else {
          nextItems.push(it);
        }
      }
      items = nextItems;

      particles.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      });
      particles = particles.filter((p) => p.life > 0);

      // Render Dojo Wood Background
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
      ctx.lineWidth = 2;
      for (let y = 40; y < H; y += 50) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Particles
      for (const p of particles) {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fruits & Bombs
      ctx.font = '34px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const it of items) {
        ctx.fillText(it.emoji, it.x, it.y);
      }

      // Blade Trail
      if (trailRef.current.length >= 2) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(trailRef.current[0].x, trailRef.current[0].y);
        for (let i = 1; i < trailRef.current.length; i++) {
          ctx.lineTo(trailRef.current[i].x, trailRef.current[i].y);
        }
        ctx.stroke();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [disabled, state.phase]);

  const addTrailPoint = (e) => {
    if (disabled || state.phase !== 'playing') return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    trailRef.current.push({
      x: ((clientX - rect.left) / rect.width) * 540,
      y: ((clientY - rect.top) / rect.height) * 340,
      t: performance.now(),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
        <span className="badge badge-gold" style={{ fontWeight: 900 }}>🍉 Score: {hud.score}</span>
        <span className="badge badge-red" style={{ fontWeight: 900 }}>
          Lives: {'❤️'.repeat(Math.max(0, hud.lives)) || '💀'}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={540}
        height={340}
        onMouseDown={(e) => { slicingRef.current = true; addTrailPoint(e); }}
        onMouseMove={(e) => { if (slicingRef.current) addTrailPoint(e); }}
        onMouseUp={() => { slicingRef.current = false; }}
        onMouseLeave={() => { slicingRef.current = false; }}
        onTouchStart={(e) => { slicingRef.current = true; addTrailPoint(e); }}
        onTouchMove={(e) => { slicingRef.current = true; addTrailPoint(e); }}
        onTouchEnd={() => { slicingRef.current = false; }}
        style={{
          width: '100%',
          maxWidth: '540px',
          aspectRatio: '540 / 340',
          borderRadius: '14px',
          border: '3px solid #d97706',
          touchAction: 'none',
          cursor: 'crosshair',
        }}
      />

      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
        Click and drag (or swipe) across fruits to slice them — avoid slicing 💣 Bombs!
      </p>
    </div>
  );
}
