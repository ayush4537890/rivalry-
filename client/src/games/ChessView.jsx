// client/src/games/ChessView.jsx — Lichess/Chess.com-Grade 8x8 Board with Staunton SVGs & Coordinates
import React, { useEffect, useMemo, useState } from 'react';
import { getLegalMoves, pieceOwner } from '../engines/chess.js';
import { ChessPieceSvg } from './ChessPieces.jsx';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const PIECE_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function materialAdvantage(captured) {
  const sum = (arr) => arr.reduce((acc, ch) => acc + (PIECE_VAL[ch.toLowerCase()] || 0), 0);
  return sum(captured[0]) - sum(captured[1]);
}

function PlayerBar({ label, badgeColor, active, inCheck, capturedPieces, advantage }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: '432px',
        padding: '0.45rem 0.75rem',
        borderRadius: '12px',
        background: active ? (badgeColor === 'blue' ? '#eff6ff' : '#fef2f2') : '#f8fafc',
        border: active
          ? `2px solid ${badgeColor === 'blue' ? '#2563eb' : '#dc2626'}`
          : '2px solid #e2e8f0',
        boxShadow: active ? '0 4px 12px rgba(15, 23, 42, 0.08)' : 'none',
        transition: 'all 0.18s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
        <span
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: active ? (badgeColor === 'blue' ? '#2563eb' : '#dc2626') : '#cbd5e1',
            boxShadow: active ? `0 0 8px ${badgeColor === 'blue' ? '#2563eb' : '#dc2626'}` : 'none',
          }}
        />
        <span style={{ fontWeight: 900, fontSize: '0.86rem', color: '#0f172a' }}>{label}</span>
        {inCheck && (
          <span className="badge badge-red" style={{ fontSize: '0.7rem', padding: '0.1rem 0.45rem', fontWeight: 900 }}>
            CHECK!
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', minHeight: '22px' }}>
        {capturedPieces.map((p, i) => (
          <div key={i} style={{ marginLeft: i > 0 ? '-4px' : 0 }}>
            <ChessPieceSvg piece={p} size={20} />
          </div>
        ))}
        {advantage > 0 && (
          <span
            style={{
              marginLeft: '6px',
              fontSize: '0.76rem',
              fontWeight: 900,
              color: badgeColor === 'blue' ? '#1d4ed8' : '#b91c1c',
              background: '#ffffff',
              padding: '0.08rem 0.4rem',
              borderRadius: '999px',
              border: '1px solid #cbd5e1',
            }}
          >
            +{advantage}
          </span>
        )}
      </div>
    </div>
  );
}

export default function ChessView({ state, onAction, disabled = false }) {
  const [selected, setSelected] = useState(null); // [r, c]
  const [dragFrom, setDragFrom] = useState(null);
  const [pendingPromo, setPendingPromo] = useState(null); // { from, to }

  useEffect(() => {
    setSelected(null);
    setDragFrom(null);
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

  const attemptMove = (fromSq, toR, toC) => {
    const matchingMoves = legalMoves.filter(
      (m) => m.from[0] === fromSq[0] && m.from[1] === fromSq[1] && m.to[0] === toR && m.to[1] === toC
    );
    if (matchingMoves.length === 0) return false;
    if (matchingMoves.some((m) => Boolean(m.promotion))) {
      setPendingPromo({ from: fromSq, to: [toR, toC] });
      return true;
    }
    setSelected(null);
    setDragFrom(null);
    onAction({ type: 'move', from: fromSq, to: [toR, toC] });
    return true;
  };

  const handleSquareClick = (r, c) => {
    if (disabled || state.phase !== 'playing' || pendingPromo) return;
    if (selected && attemptMove(selected, r, c)) return;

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
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem', position: 'relative', width: '100%' }}>
      {/* Black Player Plaque */}
      <PlayerBar
        label="BLACK (RED)"
        badgeColor="red"
        active={state.phase === 'playing' && state.currentPlayer === 1}
        inCheck={state.inCheck && state.currentPlayer === 1 && state.phase === 'playing'}
        capturedPieces={state.captured[1]}
        advantage={matDiff < 0 ? Math.abs(matDiff) : 0}
      />

      {/* Mahogany / Walnut Framed 8x8 Chessboard */}
      <div
        style={{
          padding: '10px',
          background: 'linear-gradient(145deg, #451a03 0%, #78350f 55%, #451a03 100%)',
          borderRadius: '14px',
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.28), inset 0 1px 2px rgba(255,255,255,0.2)',
          border: '2px solid #92400e',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(8, minmax(38px, 51px))',
            gridTemplateRows: 'repeat(8, minmax(38px, 51px))',
            borderRadius: '4px',
            overflow: 'hidden',
            boxShadow: 'inset 0 0 0 1px rgba(15,23,42,0.4)',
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

              const baseColor = isDark ? '#b58863' : '#f0d9b5';
              const coordColor = isDark ? '#f0d9b5' : '#9a6b47';
              const owner = pieceOwner(piece);
              const isOwnPiece = owner === state.currentPlayer && !disabled && state.phase === 'playing';

              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleSquareClick(r, c)}
                  draggable={isOwnPiece}
                  onDragStart={() => {
                    if (!isOwnPiece) return;
                    setDragFrom([r, c]);
                    setSelected([r, c]);
                  }}
                  onDragOver={(e) => {
                    if (dragFrom) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragFrom && !disabled && state.phase === 'playing') {
                      attemptMove(dragFrom, r, c);
                    }
                    setDragFrom(null);
                  }}
                  disabled={disabled}
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    background: baseColor,
                    border: 'none',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: disabled ? 'default' : isTarget || isOwnPiece ? 'pointer' : 'default',
                  }}
                >
                  {/* Last move yellow wash */}
                  {isLast && (
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(234, 179, 8, 0.42)',
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {/* Selected square highlight */}
                  {isSelected && (
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(37, 99, 235, 0.34)',
                        boxShadow: 'inset 0 0 0 2.5px rgba(37, 99, 235, 0.85)',
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {/* Check radial red halo */}
                  {isCheckedKing && (
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'radial-gradient(circle, rgba(220,38,38,0.92) 15%, rgba(220,38,38,0.45) 55%, rgba(220,38,38,0) 78%)',
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {/* In-Square Algebraic Rank & File Coordinates */}
                  {c === 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '2px',
                        left: '3px',
                        fontSize: '0.62rem',
                        fontWeight: 800,
                        color: coordColor,
                        lineHeight: 1,
                        pointerEvents: 'none',
                      }}
                    >
                      {8 - r}
                    </span>
                  )}
                  {r === 7 && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '2px',
                        right: '3px',
                        fontSize: '0.62rem',
                        fontWeight: 800,
                        color: coordColor,
                        lineHeight: 1,
                        pointerEvents: 'none',
                      }}
                    >
                      {FILES[c]}
                    </span>
                  )}

                  {/* Staunton Vector Piece */}
                  {piece && (
                    <div style={{ position: 'relative', zIndex: 2, transform: isSelected ? 'scale(1.07)' : 'none', transition: 'transform 0.1s ease' }}>
                      <ChessPieceSvg piece={piece} size={42} />
                    </div>
                  )}

                  {/* Empty target dot */}
                  {isTarget && !piece && (
                    <span
                      style={{
                        width: '15px',
                        height: '15px',
                        borderRadius: '50%',
                        background: 'rgba(15, 23, 42, 0.22)',
                        position: 'absolute',
                        zIndex: 3,
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {/* Capture target ring */}
                  {isTarget && piece && (
                    <span
                      style={{
                        position: 'absolute',
                        inset: '2px',
                        borderRadius: '50%',
                        border: '4px solid rgba(15, 23, 42, 0.28)',
                        zIndex: 3,
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* White Player Plaque */}
      <PlayerBar
        label="WHITE (BLUE)"
        badgeColor="blue"
        active={state.phase === 'playing' && state.currentPlayer === 0}
        inCheck={state.inCheck && state.currentPlayer === 0 && state.phase === 'playing'}
        capturedPieces={state.captured[0]}
        advantage={matDiff > 0 ? matDiff : 0}
      />

      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b' }}>
        Move #{Math.floor(state.moveCount / 2) + 1} • Click or drag pieces to move
      </div>

      {/* Pawn Promotion Picker Modal */}
      {pendingPromo && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 20,
            borderRadius: '14px',
          }}
        >
          <div className="card" style={{ background: '#ffffff', padding: '1.1rem 1.4rem', textAlign: 'center', border: '3px solid #ea580c' }}>
            <div style={{ fontWeight: 900, marginBottom: '0.75rem', color: '#0f172a' }}>Promote Pawn to:</div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              {['q', 'r', 'b', 'n'].map((pr) => {
                const sym = state.currentPlayer === 0 ? pr.toUpperCase() : pr;
                return (
                  <button
                    key={pr}
                    onClick={() => choosePromotion(pr)}
                    className="btn"
                    style={{ padding: '0.45rem 0.65rem', borderColor: '#cbd5e1', background: '#f8fafc' }}
                  >
                    <ChessPieceSvg piece={sym} size={38} />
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
