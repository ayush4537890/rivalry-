// client/src/games/DotsAndBoxesView.jsx
import React from 'react';

export default function DotsAndBoxesView({ state, onAction, disabled = false }) {
  const { size, hLines, vLines, boxes, scores, currentPlayer, phase } = state;
  const isP1 = currentPlayer === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>🔵 Blue: {scores[0]}</span>
        <span className="badge" style={{ fontWeight: 800, background: isP1 ? '#eff6ff' : '#fef2f2', color: isP1 ? '#1d4ed8' : '#b91c1c' }}>
          {phase === 'playing' ? (isP1 ? '🔵 BLUE TURN' : '🔴 RED TURN') : '🏁 COMPLETE'}
        </span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>🔴 Red: {scores[1]}</span>
      </div>

      <div style={{ padding: '1rem', background: '#fff7ed', borderRadius: '18px', border: '2px solid #fed7aa' }}>
        {Array.from({ length: size + 1 }).map((_, r) => (
          <React.Fragment key={r}>
            {/* Dot + Horizontal Line Row */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {Array.from({ length: size + 1 }).map((_, c) => (
                <React.Fragment key={c}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#0f172a' }} />
                  {c < size && (
                    <button
                      disabled={disabled || phase !== 'playing' || hLines[r][c] !== null}
                      onClick={() => onAction({ type: 'line', kind: 'h', row: r, col: c })}
                      style={{
                        width: '48px',
                        height: '12px',
                        borderRadius: '6px',
                        border: 'none',
                        background: hLines[r][c] === 0 ? '#2563eb' : hLines[r][c] === 1 ? '#dc2626' : '#e2e8f0',
                        cursor: !disabled && hLines[r][c] === null ? 'pointer' : 'default',
                      }}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
            {/* Vertical Line + Box Row */}
            {r < size && (
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {Array.from({ length: size + 1 }).map((_, c) => (
                  <React.Fragment key={c}>
                    <button
                      disabled={disabled || phase !== 'playing' || vLines[r][c] !== null}
                      onClick={() => onAction({ type: 'line', kind: 'v', row: r, col: c })}
                      style={{
                        width: '12px',
                        height: '48px',
                        borderRadius: '6px',
                        border: 'none',
                        background: vLines[r][c] === 0 ? '#2563eb' : vLines[r][c] === 1 ? '#dc2626' : '#e2e8f0',
                        cursor: !disabled && vLines[r][c] === null ? 'pointer' : 'default',
                      }}
                    />
                    {c < size && (
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '8px',
                          background: boxes[r][c] === 0 ? '#dbeafe' : boxes[r][c] === 1 ? '#fee2e2' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 900,
                          color: boxes[r][c] === 0 ? '#1d4ed8' : '#b91c1c',
                        }}
                      >
                        {boxes[r][c] === 0 ? 'P1' : boxes[r][c] === 1 ? 'P2' : ''}
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
