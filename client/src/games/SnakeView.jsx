// client/src/games/SnakeView.jsx — Classic Arcade Snake Canvas (WASD/Arrows + Touch D-Pad)
import React, { useEffect, useRef, useState } from 'react';

const GRID = 20;
const CELL = 20;
const SIZE = GRID * CELL;

export default function SnakeView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const dirQueueRef = useRef([]);
  const currDirRef = useRef([1, 0]);
  const finishedRef = useRef(false);
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;

  const enqueueDir = (nx, ny) => {
    const last = dirQueueRef.current[dirQueueRef.current.length - 1] || currDirRef.current;
    if (last[0] === -nx && last[1] === -ny) return; // Prevent 180 self-reverse
    if (last[0] === nx && last[1] === ny) return;
    if (dirQueueRef.current.length < 3) dirQueueRef.current.push([nx, ny]);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') enqueueDir(0, -1);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') enqueueDir(0, 1);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') enqueueDir(-1, 0);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') enqueueDir(1, 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (disabled || state.phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let snake = [[10, 10], [9, 10], [8, 10]];
    const spawnFood = (body) => {
      let fx, fy;
      do {
        fx = Math.floor(Math.random() * GRID);
        fy = Math.floor(Math.random() * GRID);
      } while (body.some(([bx, by]) => bx === fx && by === fy));
      return [fx, fy];
    };
    let food = spawnFood(snake);
    let sc = 0;
    let lastTick = performance.now();
    let rafId;

    const draw = () => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, SIZE, SIZE);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 1; i < GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL);
        ctx.lineTo(SIZE, i * CELL);
        ctx.stroke();
      }

      // Food apple
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(food[0] * CELL + CELL / 2, food[1] * CELL + CELL / 2, CELL * 0.38, 0, Math.PI * 2);
      ctx.fill();

      // Snake segments
      snake.forEach(([sx, sy], idx) => {
        ctx.fillStyle = idx === 0 ? '#f97316' : idx % 2 === 0 ? '#22c55e' : '#16a34a';
        ctx.fillRect(sx * CELL + 2, sy * CELL + 2, CELL - 4, CELL - 4);
      });
    };

    const loop = (now) => {
      const stepMs = Math.max(72, 130 - sc * 1.2);
      if (now - lastTick >= stepMs) {
        lastTick = now;
        if (dirQueueRef.current.length > 0) {
          currDirRef.current = dirQueueRef.current.shift();
        }
        const [dx, dy] = currDirRef.current;
        const head = [snake[0][0] + dx, snake[0][1] + dy];

        const hitWall = head[0] < 0 || head[0] >= GRID || head[1] < 0 || head[1] >= GRID;
        const ateFood = head[0] === food[0] && head[1] === food[1];
        const bodyToCheck = ateFood ? snake : snake.slice(0, -1);
        const hitSelf = bodyToCheck.some(([bx, by]) => bx === head[0] && by === head[1]);

        if ((hitWall || hitSelf) && !finishedRef.current) {
          finishedRef.current = true;
          draw();
          onActionRef.current({ type: 'finish', score: sc });
          return;
        }

        snake = [head, ...snake];
        if (ateFood) {
          sc += 10;
          setScore(sc);
          food = spawnFood(snake);
        } else {
          snake.pop();
        }
      }

      draw();
      rafId = requestAnimationFrame(loop);
    };

    draw();
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [disabled, state.phase]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
      <div className="badge badge-gold" style={{ fontWeight: 900, fontSize: '0.95rem' }}>
        🐍 Score: {score}
      </div>

      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        style={{
          width: '100%',
          maxWidth: '370px',
          aspectRatio: '1 / 1',
          borderRadius: '14px',
          border: '3px solid #16a34a',
          boxShadow: '0 8px 22px rgba(22, 163, 74, 0.2)',
        }}
      />

      {/* Touch D-Pad */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 46px)', gap: '6px' }}>
        <div />
        <button className="btn" onClick={() => enqueueDir(0, -1)} disabled={disabled}>▲</button>
        <div />
        <button className="btn" onClick={() => enqueueDir(-1, 0)} disabled={disabled}>◀</button>
        <button className="btn" onClick={() => enqueueDir(0, 1)} disabled={disabled}>▼</button>
        <button className="btn" onClick={() => enqueueDir(1, 0)} disabled={disabled}>▶</button>
      </div>
    </div>
  );
}
