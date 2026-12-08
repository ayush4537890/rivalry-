// client/src/games/SolitaireView.jsx — Klondike Solitaire Interactive Card Table
import React, { useState } from 'react';
import { SUITS } from '../engines/solitaire.js';

export default function SolitaireView({ state, onAction, disabled = false }) {
  const [selected, setSelected] = useState(null); // { area, index, cardIndex }

  const totalDone = state.foundations.reduce((s, f) => s + f.length, 0);

  const isSelectedCard = (area, index, cardIndex) => {
    if (!selected || selected.area !== area || selected.index !== index) return false;
    if (area === 'tableau') return cardIndex >= selected.cardIndex;
    return true;
  };

  const handleWasteClick = () => {
    if (disabled || state.phase !== 'playing' || state.waste.length === 0) return;
    if (selected?.area === 'waste') setSelected(null);
    else setSelected({ area: 'waste', index: 0, cardIndex: state.waste.length - 1 });
  };

  const handleFoundationClick = (fIdx) => {
    if (disabled || state.phase !== 'playing') return;
    if (selected) {
      onAction({ type: 'move', from: selected, to: { area: 'foundation', index: fIdx } });
      setSelected(null);
      return;
    }
    if (state.foundations[fIdx].length > 0) {
      setSelected({ area: 'foundation', index: fIdx, cardIndex: state.foundations[fIdx].length - 1 });
    }
  };

  const handleTableauClick = (colIdx, cardIndex) => {
    if (disabled || state.phase !== 'playing') return;
    const pile = state.tableau[colIdx];

    if (selected) {
      if (selected.area === 'tableau' && selected.index === colIdx && selected.cardIndex === cardIndex) {
        setSelected(null);
        return;
      }
      onAction({ type: 'move', from: selected, to: { area: 'tableau', index: colIdx } });
      setSelected(null);
      return;
    }

    if (cardIndex !== null && pile[cardIndex]?.faceUp) {
      setSelected({ area: 'tableau', index: colIdx, cardIndex });
    }
  };

  const sendCardQuickToFoundation = (area, index, card) => {
    if (disabled || !card || !card.faceUp) return;
    const fIdx = SUITS.indexOf(card.suit);
    if (fIdx >= 0) {
      setSelected(null);
      onAction({
        type: 'move',
        from: { area, index, cardIndex: area === 'tableau' ? state.tableau[index].length - 1 : state.waste.length - 1 },
        to: { area: 'foundation', index: fIdx },
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.95rem', width: '100%', maxWidth: '640px', userSelect: 'none' }}>
      {/* Top Hud */}
      <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        <span className="badge badge-gold" style={{ fontWeight: 800 }}>Score: {state.score}</span>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>Foundations: {totalDone} / 52</span>
        <span className="badge" style={{ background: '#f8fafc', borderColor: '#e2e8f0', fontWeight: 700 }}>Moves: {state.moves}</span>
        <button
          onClick={() => { setSelected(null); onAction({ type: 'autoFoundation' }); }}
          disabled={disabled || state.phase !== 'playing'}
          className="btn btn-primary"
          style={{ padding: '0.32rem 0.85rem', fontSize: '0.8rem', fontWeight: 800 }}
        >
          ⚡ Auto to Foundation
        </button>
      </div>

      {/* Green Felt Container */}
      <div
        style={{
          width: '100%',
          background: 'linear-gradient(180deg, #166534 0%, #14532d 100%)',
          borderRadius: '18px',
          border: '3px solid #78350f',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          boxShadow: '0 10px 24px rgba(20, 83, 45, 0.25)',
        }}
      >
        {/* Top Row: Stock + Waste + 4 Foundations */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.45rem', alignItems: 'start' }}>
          {/* Stock */}
          <button
            onClick={() => { setSelected(null); onAction({ type: 'draw' }); }}
            disabled={disabled}
            style={{
              height: '78px',
              borderRadius: '8px',
              border: '2px solid rgba(255,255,255,0.65)',
              background: state.stock.length > 0 ? 'linear-gradient(135deg, #2563eb 0%, #ea580c 100%)' : 'rgba(255,255,255,0.1)',
              color: '#ffffff',
              fontWeight: 900,
              fontSize: '0.78rem',
              cursor: 'pointer',
            }}
          >
            {state.stock.length > 0 ? `DECK (${state.stock.length})` : '↻ RESET'}
          </button>

          {/* Waste */}
          <div>
            {state.waste.length > 0 ? (
              (() => {
                const top = state.waste[state.waste.length - 1];
                const active = isSelectedCard('waste', 0, state.waste.length - 1);
                return (
                  <button
                    onClick={handleWasteClick}
                    onDoubleClick={() => sendCardQuickToFoundation('waste', 0, top)}
                    style={{
                      width: '100%',
                      height: '78px',
                      borderRadius: '8px',
                      background: '#ffffff',
                      border: active ? '3px solid #ea580c' : '2px solid #cbd5e1',
                      color: top.red ? '#dc2626' : '#0f172a',
                      fontWeight: 900,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: '0.25rem 0.35rem',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', textAlign: 'left' }}>{top.rank}</span>
                    <span style={{ fontSize: '1.35rem', alignSelf: 'center' }}>{top.suit}</span>
                    <span style={{ fontSize: '0.72rem', alignSelf: 'flex-end' }}>{top.suit}</span>
                  </button>
                );
              })()
            ) : (
              <div style={{ height: '78px', borderRadius: '8px', border: '2px dashed rgba(255,255,255,0.28)' }} />
            )}
          </div>

          <div />

          {/* 4 Foundations */}
          {state.foundations.map((pile, fIdx) => {
            const top = pile[pile.length - 1];
            const active = isSelectedCard('foundation', fIdx, pile.length - 1);
            return (
              <button
                key={SUITS[fIdx]}
                onClick={() => handleFoundationClick(fIdx)}
                style={{
                  height: '78px',
                  borderRadius: '8px',
                  background: top ? '#ffffff' : 'rgba(255,255,255,0.12)',
                  border: active ? '3px solid #ea580c' : top ? '2px solid #fbbf24' : '2px dashed rgba(255,255,255,0.4)',
                  color: top ? (top.red ? '#dc2626' : '#0f172a') : 'rgba(255,255,255,0.6)',
                  fontWeight: 900,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: top ? 'space-between' : 'center',
                  alignItems: top ? 'stretch' : 'center',
                  padding: '0.25rem 0.35rem',
                  cursor: 'pointer',
                }}
              >
                {top ? (
                  <>
                    <span style={{ fontSize: '0.82rem', textAlign: 'left' }}>{top.rank}</span>
                    <span style={{ fontSize: '1.35rem', alignSelf: 'center' }}>{top.suit}</span>
                    <span style={{ fontSize: '0.72rem', alignSelf: 'flex-end' }}>{top.suit}</span>
                  </>
                ) : (
                  <span style={{ fontSize: '1.4rem' }}>{SUITS[fIdx]}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* 7 Tableau Columns */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.45rem', minHeight: '260px' }}>
          {state.tableau.map((pile, colIdx) => (
            <div key={colIdx} style={{ position: 'relative', minHeight: `${Math.max(90, pile.length * 24 + 62)}px` }}>
              {pile.length === 0 ? (
                <button
                  onClick={() => handleTableauClick(colIdx, null)}
                  style={{
                    width: '100%',
                    height: '78px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.08)',
                    border: '2px dashed rgba(255,255,255,0.28)',
                    color: 'rgba(255,255,255,0.45)',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  K
                </button>
              ) : (
                pile.map((card, cIdx) => {
                  const active = isSelectedCard('tableau', colIdx, cIdx);
                  const isTop = cIdx === pile.length - 1;
                  return (
                    <button
                      key={card.id}
                      onClick={() => handleTableauClick(colIdx, cIdx)}
                      onDoubleClick={() => isTop && sendCardQuickToFoundation('tableau', colIdx, card)}
                      style={{
                        position: 'absolute',
                        top: `${cIdx * 23}px`,
                        left: 0,
                        width: '100%',
                        height: '74px',
                        borderRadius: '8px',
                        background: card.faceUp ? '#ffffff' : 'linear-gradient(135deg, #1d4ed8 0%, #ea580c 100%)',
                        border: active ? '3px solid #ea580c' : card.faceUp ? '2px solid #cbd5e1' : '2px solid #ffffff',
                        color: card.faceUp ? (card.red ? '#dc2626' : '#0f172a') : '#ffffff',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.18)',
                        padding: '0.2rem 0.3rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        fontWeight: 900,
                        cursor: card.faceUp || selected ? 'pointer' : 'default',
                        zIndex: cIdx + 1,
                      }}
                    >
                      {card.faceUp && (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '0.78rem', lineHeight: 1 }}>
                            <span>{card.rank}</span>
                            <span>{card.suit}</span>
                          </div>
                          {isTop && <span style={{ fontSize: '1.3rem', alignSelf: 'center', marginBottom: '0.35rem' }}>{card.suit}</span>}
                        </>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          ))}
        </div>
      </div>

      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, margin: 0 }}>
        Click card to select, click column/foundation to move • Double-click top card to quick-send to foundation.
      </p>
    </div>
  );
}
