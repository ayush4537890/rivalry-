// client/src/games/BlockStackView.jsx — Classic 10x20 Tetromino Block Stacker
import React, { useEffect, useRef, useState } from 'react';

const COLS = 10;
const ROWS = 20;
const CELL = 23;

const PIECES = [
  { color: '#06b6d4', shape: [[1, 1, 1, 1]] }, // I
  { color: '#eab308', shape: [[1, 1], [1, 1]] }, // O
  { color: '#a855f7', shape: [[0, 1, 0], [1, 1, 1]] }, // T
  { color: '#22c55e', shape: [[0, 1, 1], [1, 1, 0]] }, // S
  { color: '#ef4444', shape: [[1, 1, 0], [0, 1, 1]] }, // Z
  { color: '#2563eb', shape: [[1, 0, 0], [1, 1, 1]] }, // J
  { color: '#f97316', shape: [[0, 0, 1], [1, 1, 1]] }, // L
];

const rotateMat = (mat) => mat[0].map((_, i) => mat.map((row) => row[i]).reverse());
const randomPiece = () => {
  const p = PIECES[Math.floor(Math.random() * PIECES.length)];
  return {
    color: p.color,
    shape: p.shape.map((r) => [...r]),
    x: Math.floor((COLS - p.shape[0].length) / 2),
    y: 0,
  };
};

export default function BlockStackView({ state, onAction, disabled = false }) {
  const canvasRef = useRef(null);
  const nextCanvasRef = useRef(null);
  const [hud, setHud] = useState({ score: 0, lines: 0, level: 1 });
  const commandQueueRef = useRef([]);
  const finishedRef = useRef(false);
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;

  const pushCmd = (cmd) => {
    if (!disabled && state.phase === 'playing') commandQueueRef.current.push(cmd);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') pushCmd('left');
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') pushCmd('right');
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') pushCmd('down');
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') pushCmd('rotate');
      if (e.key === ' ') pushCmd('drop');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [disabled, state.phase]);

  useEffect(() => {
    if (disabled || state.phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    let active = randomPiece();
    let next = randomPiece();
    let sc = 0;
    let totalLines = 0;
    let lastDrop = performance.now();
    let rafId;

    const collides = (piece, ox = piece.x, oy = piece.y, mat = piece.shape) => {
      for (let r = 0; r < mat.length; r++) {
        for (let c = 0; c < mat[r].length; c++) {
          if (!mat[r][c]) continue;
          const gx = ox + c;
          const gy = oy + r;
          if (gx < 0 || gx >= COLS || gy >= ROWS) return true;
          if (gy >= 0 && grid[gy][gx]) return true;
        }
      }
      return false;
    };

    const drawNext = () => {
      const nc = nextCanvasRef.current;
      if (!nc) return;
      const nctx = nc.getContext('2d');
      nctx.fillStyle = '#0f172a';
      nctx.fillRect(0, 0, nc.width, nc.height);
      const cell = 18;
      const ox = (nc.width - next.shape[0].length * cell) / 2;
      const oy = (nc.height - next.shape.length * cell) / 2;
      next.shape.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v) {
            nctx.fillStyle = next.color;
            nctx.fillRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
          }
        })
      );
    };

    const lockAndSpawn = () => {
      for (let r = 0; r < active.shape.length; r++) {
        for (let c = 0; c < active.shape[r].length; c++) {
          if (active.shape[r][c] && active.y + r >= 0) {
            grid[active.y + r][active.x + c] = active.color;
          }
        }
      }

      // Clear full lines
      let cleared = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (grid[r].every((cell) => cell !== null)) {
          grid.splice(r, 1);
          grid.unshift(Array(COLS).fill(null));
          cleared += 1;
          r += 1;
        }
      }
      if (cleared > 0) {
        const linePts = [0, 100, 300, 500, 800][cleared] || cleared * 200;
        const level = Math.floor(totalLines / 8) + 1;
        sc += linePts * level;
        totalLines += cleared;
        setHud({ score: sc, lines: totalLines, level: Math.floor(totalLines / 8) + 1 });
      }

      active = next;
      next = randomPiece();
      drawNext();

      if (collides(active) && !finishedRef.current) {
        finishedRef.current = true;
        onActionRef.current({ type: 'finish', score: sc, lines: totalLines });
        return false;
      }
      return true;
    };

    const draw = () => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
      ctx.lineWidth = 1;
      for (let c = 1; c < COLS; c++) {
        ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, ROWS * CELL); ctx.stroke();
      }
      for (let r = 1; r < ROWS; r++) {
        ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(COLS * CELL, r * CELL); ctx.stroke();
      }

      // Locked blocks
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c]) {
            ctx.fillStyle = grid[r][c];
            ctx.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
          }
        }
      }

      // Ghost preview
      let ghostY = active.y;
      while (!collides(active, active.x, ghostY + 1)) ghostY += 1;
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = active.color;
      active.shape.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v) ctx.fillRect((active.x + c) * CELL + 1, (ghostY + r) * CELL + 1, CELL - 2, CELL - 2);
        })
      );
      ctx.restore();

      // Active piece
      ctx.fillStyle = active.color;
      active.shape.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v) ctx.fillRect((active.x + c) * CELL + 1, (active.y + r) * CELL + 1, CELL - 2, CELL - 2);
        })
      );
    };

    drawNext();
    const loop = (now) => {
      while (commandQueueRef.current.length > 0) {
        const cmd = commandQueueRef.current.shift();
        if (cmd === 'left' && !collides(active, active.x - 1, active.y)) active.x -= 1;
        else if (cmd === 'right' && !collides(active, active.x + 1, active.y)) active.x += 1;
        else if (cmd === 'down') {
          if (!collides(active, active.x, active.y + 1)) {
            active.y += 1;
            sc += 1;
            setHud({ score: sc, lines: totalLines, level: Math.floor(totalLines / 8) + 1 });
          }
        } else if (cmd === 'rotate') {
          const rot = rotateMat(active.shape);
          for (const kick of [0, -1, 1, -2, 2]) {
            if (!collides(active, active.x + kick, active.y, rot)) {
              active.shape = rot;
              active.x += kick;
              break;
            }
          }
        } else if (cmd === 'drop') {
          let dist = 0;
          while (!collides(active, active.x, active.y + 1)) {
            active.y += 1;
            dist += 1;
          }
          sc += dist * 2;
          setHud({ score: sc, lines: totalLines, level: Math.floor(totalLines / 8) + 1 });
          if (!lockAndSpawn()) { draw(); return; }
          lastDrop = now;
        }
      }

      const level = Math.floor(totalLines / 8) + 1;
      const dropInterval = Math.max(140, 620 - (level - 1) * 55);
      if (now - lastDrop >= dropInterval) {
        lastDrop = now;
        if (!collides(active, active.x, active.y + 1)) {
          active.y += 1;
        } else if (!lockAndSpawn()) {
          draw();
          return;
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
      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-gold" style={{ fontWeight: 900 }}>Score: {hud.score}</span>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>Lines: {hud.lines}</span>
        <span className="badge badge-orange" style={{ fontWeight: 800 }}>Lvl: {hud.level}</span>
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap', justifyContent: 'center' }}>
        <canvas
          ref={canvasRef}
          width={COLS * CELL}
          height={ROWS * CELL}
          style={{
            borderRadius: '12px',
            border: '3px solid #2563eb',
            boxShadow: '0 8px 22px rgba(37, 99, 235, 0.22)',
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', alignItems: 'center' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b' }}>NEXT</div>
          <canvas
            ref={nextCanvasRef}
            width={92}
            height={78}
            style={{ borderRadius: '10px', border: '2px solid #cbd5e1' }}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 42px)', gap: '5px', marginTop: '0.4rem' }}>
            <div />
            <button className="btn" onClick={() => pushCmd('rotate')} disabled={disabled} title="Rotate">↻</button>
            <div />
            <button className="btn" onClick={() => pushCmd('left')} disabled={disabled}>◀</button>
            <button className="btn" onClick={() => pushCmd('down')} disabled={disabled}>▼</button>
            <button className="btn" onClick={() => pushCmd('right')} disabled={disabled}>▶</button>
          </div>
          <button
            className="btn btn-primary"
            disabled={disabled}
            onClick={() => pushCmd('drop')}
            style={{ width: '100%', fontWeight: 800, fontSize: '0.82rem', padding: '0.45rem' }}
          >
            ⬇ Hard Drop
          </button>
        </div>
      </div>
    </div>
  );
}
