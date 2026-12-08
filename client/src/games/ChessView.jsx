// client/src/games/ChessView.jsx — Interactive 8x8 Chess Board with Legal Highlights & Promotion
import React, { useEffect, useMemo, useState } from 'react';
import { getLegalMoves, pieceOwner } from '../engines/chess.js';

const GLYPHS = {
  K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};

const PIECE_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function materialAdvantage(captured) {
  const sum = (arr) => arr.reduce((acc, ch) => acc + (PIECE_VAL[ch.toLowerCase()] || 0), 0);
  return sum(captured[0]) - sum(captured[1]);
}

export default function ChessView({ state, onAction, disabled = false }) {
  const [selected, setSelected] = useState(null); // [r, c]
  const [pendingPromo, setPendingPromo] = useState(null); // { from, to }

  useEffect(() => {
    setSelected(null);
  }, [state.moveCount]);

  const legalMoves = useMemo(() => {
    if (state.phase !== 'playing') return [];
    return getLegalMoves(state, state.currentPlayer);
  }, [state]);

  const legalForSelected = useMemo(() => {
    if (!selected) return [];
    return legalMoves.filter((m) => m.from[0] === selected[0] && m.from[1] === selected[1]);
  }, [legalMoves, selected]);

  const targetMap = useMemo(() => {
    const map = new Map();
    for (const m of legalForSelected) {
      const key = `${m.to[0]},${m.to[1]}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(m);
    }
    return map;
  }, [legalForSelected]);

  const handleSquareClick = (r, c) => {
    if (disabled || state.phase !== 'playing' || pendingPromo) return;
    const key = `${r},${c}`;
    const matchingMoves = targetMap.get(key);

    if (matchingMoves && matchingMoves.length > 0) {
      const hasPromotion = matchingMoves.some((m) => Boolean(m.promotion));
      if (hasPromotion) {
        setPendingPromo({ from: selected, to: [r, c] });
        return;
      }
      setSelected(null);
      onAction({ type: 'move', from: selected, to: [r, c] });
      return;
    }

    const piece = state.board[r][c];
    if (piece && pieceOwner(piece) === state.currentPlayer) {
      if (selected && selected[0] === r && selected[1] === c) {
        setSelected(null);
      } else {
        setSelected([r, c]);
      }
    } else {
      setSelected(null);
    }
  };

  const choosePromotion = (promo) => {
    if (!pendingPromo) return;
    const { from, to } = pendingPromo;
    setPendingPromo(null);
    setSelected(null);
    onAction({ type: 'move', from, to, promotion: promo });
  };

  const matDiff = materialAdvantage(state.captured);
  const currentKingChar = state.currentPlayer === 0 ? 'K' : 'k';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem', position: 'relative' }}>
      {/* Top Status Bar */}
      <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        <div
          className={`badge ${state.currentPlayer === 0 ? 'badge-blue' : 'badge-red'}`}
          style={{ padding: '0.38rem 1rem', fontWeight: 800, fontSize: '0.88rem' }}
        >
          {state.currentPlayer === 0 ? '♔ WHITE (BLUE) TURN' : '♚ BLACK (RED) TURN'}
        </div>
        {state.inCheck && state.phase === 'playing' && (
          <div className="badge badge-red" style={{ padding: '0.38rem 0.9rem', fontWeight: 900 }}>
            ⚠️ CHECK!
          </div>
        )}
        <div className="badge" style={{ background: '#f8fafc', borderColor: '#e2e8f0', fontWeight: 700 }}>
          Move #{Math.floor(state.moveCount / 2) + 1}
        </div>
      </div>

      {/* Black Captured Tray */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: '400px', minHeight: '24px', fontSize: '1.1rem', padding: '0 0.25rem' }}>
        <span style={{ color: '#334155' }}>
          {state.captured[1].map((p, i) => <span key={i}>{GLYPHS[p]}</span>)}
          {matDiff < 0 && <strong style={{ fontSize: '0.75rem', marginLeft: '4px', color: '#dc2626' }}>+{Math.abs(matDiff)}</strong>}
        </span>
        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#94a3b8' }}>BLACK CAPTURES</span>
      </div>

      {/* 8x8 Chessboard */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(8, minmax(38px, 48px))',
          gridTemplateRows: 'repeat(8, minmax(38px, 48px))',
          border: '4px solid #78350f',
          borderRadius: '10px',
          overflow: 'hidden',
          boxShadow: '0 10px 28px rgba(120, 53, 15, 0.22)',
          userSelect: 'none',
        }}
      >
        {state.board.map((row, r) =>
          row.map((piece, c) => {
            const isDark = (r + c) % 2 === 1;
            const isSelected = selected && selected[0] === r && selected[1] === c;
            const isTarget = targetMap.has(`${r},${c}`);
            const isLast =
              state.lastMove &&
              ((state.lastMove.from[0] === r && state.lastMove.from[1] === c) ||
                (state.lastMove.to[0] === r && state.lastMove.to[1] === c));
            const isCheckedKing = state.inCheck && piece === currentKingChar;

            let bg = isDark ? '#b45309' : '#fef3c7';
            if (isLast) bg = isDark ? '#ca8a04' : '#fde68a';
            if (isSelected) bg = '#60a5fa';
            if (isCheckedKing) bg = '#ef4444';

            const owner = pieceOwner(piece);
            const isOwnPiece = owner === state.currentPlayer && !disabled && state.phase === 'playing';

            return (
              <button
                key={`${r}-${c}`}
                onClick={() => handleSquareClick(r, c)}
                disabled={disabled}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  background: bg,
                  border: 'none',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: disabled ? 'default' : isTarget || isOwnPiece ? 'pointer' : 'default',
                  fontSize: '1.95rem',
                  lineHeight: 1,
                }}
              >
                {piece && (
                  <span
                    style={{
                      color: owner === 0 ? '#ffffff' : '#0f172a',
                      WebkitTextStroke: owner === 0 ? '1.3px #1e293b' : '0.4px rgba(255,255,255,0.25)',
                      textShadow:
                        owner === 0
                          ? '0 2px 3px rgba(15, 23, 42, 0.45)'
                          : '0 1px 2px rgba(255, 255, 255, 0.35)',
                      zIndex: 2,
                    }}
                  >
                    {GLYPHS[piece]}
                  </span>
                )}
                {isTarget && !piece && (
                  <span
                    style={{
                      width: '13px',
                      height: '13px',
                      borderRadius: '50%',
                      background: 'rgba(37, 99, 235, 0.55)',
                      position: 'absolute',
                    }}
                  />
                )}
                {isTarget && piece && (
                  <span
                    style={{
                      position: 'absolute',
                      inset: '3px',
                      borderRadius: '50%',
                      border: '3px solid rgba(220, 38, 38, 0.78)',
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </button>
            );
          })
        )}
      </div>

      {/* White Captured Tray */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: '400px', minHeight: '24px', fontSize: '1.1rem', padding: '0 0.25rem' }}>
        <span style={{ color: '#1e293b' }}>
          {state.captured[0].map((p, i) => <span key={i}>{GLYPHS[p]}</span>)}
          {matDiff > 0 && <strong style={{ fontSize: '0.75rem', marginLeft: '4px', color: '#2563eb' }}>+{matDiff}</strong>}
        </span>
        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#94a3b8' }}>WHITE CAPTURES</span>
      </div>

      {/* Promotion Picker Modal */}
      {pendingPromo && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 20,
            borderRadius: '14px',
          }}
        >
          <div className="card" style={{ background: '#ffffff', padding: '1.1rem 1.3rem', textAlign: 'center', border: '2px solid #ea580c' }}>
            <div style={{ fontWeight: 800, marginBottom: '0.7rem', color: '#0f172a' }}>Promote Pawn to:</div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              {['q', 'r', 'b', 'n'].map((pr) => {
                const sym = state.currentPlayer === 0 ? pr.toUpperCase() : pr;
                return (
                  <button
                    key={pr}
                    onClick={() => choosePromotion(pr)}
                    className="btn"
                    style={{ fontSize: '1.9rem', padding: '0.35rem 0.7rem', borderColor: '#cbd5e1' }}
                  >
                    {GLYPHS[sym]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
