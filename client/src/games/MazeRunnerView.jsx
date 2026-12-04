// client/src/games/MazeRunnerView.jsx — React View for Maze Runner (DFS Gen + BFS Shortest Path)
import React, { useEffect } from 'react';

export default function MazeRunnerView({ state, onAction, disabled = false }) {
  const { size, grid, player, goal, steps, optimalSteps, optimalPath, showHint, phase } = state;

  useEffect(() => {
    function handleKeyDown(e) {
      if (disabled || phase !== 'playing') return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        onAction({ type: 'move', dir: 'up' });
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        onAction({ type: 'move', dir: 'down' });
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        onAction({ type: 'move', dir: 'left' });
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        onAction({ type: 'move', dir: 'right' });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, phase, onAction]);

  const hintSet = new Set(showHint ? optimalPath.map(([r, c]) => `${r},${c}`) : []);

  const handleCellClick = (r, c) => {
    if (disabled || phase !== 'playing') return;
    const dr = r - player[0];
    const dc = c - player[1];
    if (dr === -1 && dc === 0) onAction({ type: 'move', dir: 'up' });
    else if (dr === 1 && dc === 0) onAction({ type: 'move', dir: 'down' });
    else if (dr === 0 && dc === -1) onAction({ type: 'move', dir: 'left' });
    else if (dr === 0 && dc === 1) onAction({ type: 'move', dir: 'right' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      {/* Top Badges & BFS Hint Button */}
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        <span className="badge badge-orange" style={{ fontSize: '0.88rem', fontWeight: 800 }}>
          Steps: {steps}
        </span>
        <span className="badge badge-blue" style={{ fontSize: '0.88rem', fontWeight: 800 }}>
          BFS Shortest Path: {optimalSteps} steps
        </span>
        <button
          type="button"
          onClick={() => onAction({ type: 'toggle-hint' })}
          className={`btn ${showHint ? 'btn-gold' : ''}`}
          style={{ fontSize: '0.82rem', padding: '0.35rem 0.9rem', fontWeight: 800 }}
        >
          {showHint ? '🔍 Hide BFS Path' : '🔍 Show BFS Shortest Path'}
        </button>
      </div>

      {/* 9x9 Maze Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, 36px)`,
          gap: '3px',
          background: '#0f172a',
          padding: '10px',
          borderRadius: '16px',
          border: '3px solid #334155',
          boxShadow: '0 10px 25px rgba(15, 23, 42, 0.16)',
        }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const isPlayer = player[0] === r && player[1] === c;
            const isGoal = goal[0] === r && goal[1] === c;
            const isHint = hintSet.has(`${r},${c}`);
            const isWall = cell === 1;

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '6px',
                  background: isWall
                    ? '#1e293b'
                    : isPlayer
                    ? '#2563eb'
                    : isGoal
                    ? '#10b981'
                    : isHint
                    ? '#fef08a'
                    : '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                  fontWeight: 900,
                  cursor: !isWall ? 'pointer' : 'default',
                  boxShadow: isPlayer ? '0 0 12px rgba(37, 99, 235, 0.6)' : 'none',
                }}
              >
                {isPlayer ? '🏃' : isGoal ? '🏁' : isHint ? '•' : ''}
              </div>
            );
          })
        )}
      </div>

      {/* D-Pad Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
        <button onClick={() => onAction({ type: 'move', dir: 'up' })} disabled={disabled || phase !== 'playing'} className="btn" style={{ padding: '0.35rem 1.1rem' }}>
          ▲
        </button>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button onClick={() => onAction({ type: 'move', dir: 'left' })} disabled={disabled || phase !== 'playing'} className="btn" style={{ padding: '0.35rem 1.1rem' }}>
            ◀
          </button>
          <button onClick={() => onAction({ type: 'move', dir: 'down' })} disabled={disabled || phase !== 'playing'} className="btn" style={{ padding: '0.35rem 1.1rem' }}>
            ▼
          </button>
          <button onClick={() => onAction({ type: 'move', dir: 'right' })} disabled={disabled || phase !== 'playing'} className="btn" style={{ padding: '0.35rem 1.1rem' }}>
            ▶
          </button>
        </div>
      </div>

      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        Use Arrow Keys / WASD, D-Pad, or click adjacent tiles to reach 🏁 Goal!
      </div>
    </div>
  );
}
