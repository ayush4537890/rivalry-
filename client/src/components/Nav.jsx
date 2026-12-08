// client/src/components/Nav.jsx — Slim Arcade Top Header with Global Search & Random Launcher
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../net/AuthContext.jsx';
import { useSound } from '../audio/SoundContext.jsx';
import { GAME_REGISTRY } from '../engines/registry.js';

export default function Nav() {
  const { user, activePlayer, setActivePlayer } = useAuth();
  const { muted, toggleMute } = useSound();
  const location = useLocation();
  const navigate = useNavigate();
  const [navSearch, setNavSearch] = useState('');

  const isLobby = location.pathname === '/lobby' || location.pathname === '/arena';
  const isGames = location.pathname === '/' || location.pathname === '/games';
  const isPlaying = location.pathname.startsWith('/play') || location.pathname.startsWith('/match');

  const handleGlobalSearch = (val) => {
    setNavSearch(val);
    navigate('/', { state: { searchQuery: val } });
  };

  const handleRandomGame = () => {
    const pick = GAME_REGISTRY[Math.floor(Math.random() * GAME_REGISTRY.length)];
    if (pick.modeType === 'solo') {
      navigate(`/play/${pick.id}`, {
        state: {
          format: 1,
          titleMode: false,
          games: [pick.id],
          players: [{ id: user?._id || 'p1', username: user?.username || 'Player 1' }],
          isSolo: true,
          isOnline: false,
        },
      });
    } else {
      navigate('/lobby', { state: { selectedGame: pick.id } });
    }
  };

  return (
    <nav
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        padding: '0.7rem 1.4rem',
        background: 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '2px solid #e2e8f0',
        boxShadow: '0 4px 20px rgba(234, 88, 12, 0.06)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        flexWrap: 'wrap',
      }}
    >
      {/* Left: Brand + Primary Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
        <Link to="/" onClick={() => setNavSearch('')} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <span style={{ fontSize: '1.65rem' }}>⚔️</span>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.35rem',
              fontWeight: 900,
              background: 'linear-gradient(135deg, #ff5500 0%, #ea580c 45%, #2563eb 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '0.03em',
            }}
          >
            RIVALRY ARENA
          </span>
        </Link>

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <Link
            to="/"
            className="btn"
            style={{
              padding: '0.42rem 0.95rem',
              fontSize: '0.84rem',
              background: isGames ? '#fff7ed' : '#ffffff',
              borderColor: isGames ? '#ea580c' : '#e2e8f0',
              color: isGames ? '#c2410c' : 'var(--text-primary)',
              fontWeight: isGames ? 800 : 600,
            }}
          >
            🎮 Discover
          </Link>
          <Link
            to="/lobby"
            className="btn"
            style={{
              padding: '0.42rem 0.95rem',
              fontSize: '0.84rem',
              background: isLobby ? '#fff7ed' : '#ffffff',
              borderColor: isLobby ? '#ea580c' : '#e2e8f0',
              color: isLobby ? '#c2410c' : 'var(--text-primary)',
              fontWeight: isLobby ? 800 : 600,
            }}
          >
            ⚔️ 1v1 Lobby
          </Link>
        </div>
      </div>

      {/* Center: Global Instant Search */}
      <div style={{ flex: '1 1 220px', maxWidth: '340px' }}>
        <input
          type="search"
          value={navSearch}
          onChange={(e) => handleGlobalSearch(e.target.value)}
          placeholder="🔍 Search 44 games..."
          style={{
            width: '100%',
            padding: '0.48rem 0.95rem',
            borderRadius: '999px',
            border: '2px solid #e2e8f0',
            background: '#f8fafc',
            color: '#0f172a',
            fontSize: '0.86rem',
            fontWeight: 600,
            outline: 'none',
          }}
        />
      </div>

      {/* Right: Utilities & Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        {isPlaying && (
          <button
            onClick={() => setActivePlayer((p) => (p === 0 ? 1 : 0))}
            className="btn"
            title="Switch Active Pass-and-Play Device Player"
            style={{
              padding: '0.42rem 0.85rem',
              fontSize: '0.78rem',
              fontWeight: 800,
              background: activePlayer === 0 ? '#eff6ff' : '#fef2f2',
              borderColor: activePlayer === 0 ? '#3b82f6' : '#ef4444',
              color: activePlayer === 0 ? '#1d4ed8' : '#b91c1c',
            }}
          >
            {activePlayer === 0 ? '🔵 P1' : '🔴 P2'}
          </button>
        )}

        <button
          onClick={handleRandomGame}
          className="btn btn-gold"
          title="Launch a random game"
          style={{ padding: '0.42rem 0.85rem', fontSize: '0.82rem' }}
        >
          🎲 Random
        </button>

        <button
          onClick={toggleMute}
          className="btn"
          title={muted ? 'Unmute Audio' : 'Mute Audio'}
          style={{ padding: '0.42rem 0.75rem', fontSize: '0.84rem' }}
        >
          {muted ? '🔇' : '🔊'}
        </button>

        <Link
          to="/profile"
          className="btn"
          style={{
            padding: '0.42rem 0.9rem',
            fontSize: '0.84rem',
            background: location.pathname === '/profile' ? '#eff6ff' : '#ffffff',
            borderColor: location.pathname === '/profile' ? '#3b82f6' : '#e2e8f0',
          }}
        >
          👤 {user?.username || 'Profile'}
        </Link>
      </div>
    </nav>
  );
}
