// client/src/components/GameCard.jsx — Minimal Poki/CrazyGames-Style Visual Tile Card
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../net/AuthContext.jsx';

export default function GameCard({ game }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSolo = game.modeType === 'solo';

  const handleSelect = () => {
    if (isSolo) {
      navigate(`/play/${game.id}`, {
        state: {
          format: 1,
          titleMode: false,
          games: [game.id],
          players: [{ id: user?._id || 'p1', username: user?.username || 'Player 1' }],
          isSolo: true,
          isOnline: false,
        },
      });
    } else {
      navigate('/lobby', { state: { selectedGame: game.id } });
    }
  };

  return (
    <div
      className="card"
      onClick={handleSelect}
      title={game.description}
      style={{
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '0.95rem 1rem',
        minHeight: '142px',
        transition: 'all 0.16s ease',
        background: '#ffffff',
        border: isSolo ? '2px solid #fed7aa' : '2px solid #bfdbfe',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.borderColor = isSolo ? 'var(--warm-orange)' : 'var(--p1-blue)';
        e.currentTarget.style.boxShadow = isSolo
          ? '0 10px 22px rgba(234, 88, 12, 0.16)'
          : '0 10px 22px rgba(37, 99, 235, 0.16)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.borderColor = isSolo ? '#fed7aa' : '#bfdbfe';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.03)';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '14px',
            background: isSolo ? '#fff7ed' : '#eff6ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.7rem',
          }}
        >
          {game.icon}
        </div>
        <span
          className="badge"
          style={{
            borderColor: isSolo ? '#fed7aa' : '#bfdbfe',
            color: isSolo ? '#c2410c' : '#1d4ed8',
            background: isSolo ? '#fff7ed' : '#eff6ff',
            fontWeight: 800,
            fontSize: '0.66rem',
            padding: '0.18rem 0.5rem',
          }}
        >
          {isSolo ? 'SOLO' : '1v1'}
        </span>
      </div>

      <div style={{ marginTop: '0.75rem' }}>
        <div style={{ color: '#0f172a', fontSize: '0.98rem', fontWeight: 800, lineHeight: 1.25 }}>
          {game.name}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.35rem' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            {game.category}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: isSolo ? '#ea580c' : '#2563eb' }}>
            Play ▶
          </span>
        </div>
      </div>
    </div>
  );
}
