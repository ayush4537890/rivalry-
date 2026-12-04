// client/src/pages/Lobby.jsx — Pre-Match Lobby & Series Configuration (Offline / Local / Bot)
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getVersusGames } from '../engines/registry.js';
import { useAuth } from '../net/AuthContext.jsx';
import { getActiveRivalries, clearRivalry } from '../core/rivalryStorage.js';

export default function Lobby() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const versusGames = getVersusGames();
  const preselectedGame = location.state?.selectedGame;
  const requestedOpponent = location.state?.opponentType;
  const initialOpponent = requestedOpponent === 'local' ? 'local' : 'bot';

  const [opponentType, setOpponentType] = useState(initialOpponent); // 'bot' | 'local'
  const [botDifficulty, setBotDifficulty] = useState('medium'); // 'easy', 'medium', 'hard'
  const [format, setFormat] = useState(1); // 1 (Single match), 2, 3, 5
  const [titleMode, setTitleMode] = useState(false);
  const [selectedGames, setSelectedGames] = useState(
    preselectedGame && versusGames.some((g) => g.id === preselectedGame)
      ? [preselectedGame]
      : ['tic-tac-toe']
  );

  // Active Rivalry Grudges & Titles
  const [rivalries, setRivalries] = useState(() => getActiveRivalries());

  useEffect(() => {
    setRivalries(getActiveRivalries());
  }, [user]);

  const currentName = user?.username || 'Player 1';
  const activeGrudge = rivalries.find(
    (r) =>
      r.loserName?.toLowerCase() === currentName.toLowerCase() ||
      r.loserId === user?._id ||
      r.loserName?.toLowerCase() === 'player 1' ||
      r.loserName?.toLowerCase() === 'challenger'
  );
  const reigningTitle = rivalries.find(
    (r) =>
      r.winnerName?.toLowerCase() === currentName.toLowerCase() ||
      r.winnerId === user?._id
  );

  const handleRevengeChallenge = (record) => {
    if (!record) return;
    const opponentLower = (record.winnerName || '').toLowerCase();
    if (opponentLower.includes('bot') || opponentLower.includes('roborival')) {
      setOpponentType('bot');
      if (opponentLower.includes('easy')) setBotDifficulty('easy');
      else if (opponentLower.includes('hard')) setBotDifficulty('hard');
      else setBotDifficulty('medium');
    } else {
      setOpponentType('local');
    }

    const matchedGame = versusGames.find(
      (g) => g.name.toLowerCase() === (record.gameName || '').toLowerCase()
    );
    if (matchedGame) {
      setSelectedGames([matchedGame.id]);
    }
    setTitleMode(true);
  };

  const handleDismissGrudge = (id) => {
    clearRivalry(id);
    setRivalries(getActiveRivalries());
  };

  const handleSelectOpponentType = (type) => {
    setOpponentType(type);
    if (type === 'bot') {
      setTitleMode(false); // Bot matches never stake titles
    }
  };

  const toggleGame = (id) => {
    setSelectedGames((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((g) => g !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleStartLocalOrBotMatch = () => {
    const isBot = opponentType === 'bot';
    const effectiveTitleMode = isBot ? false : titleMode;

    const p1 = { id: user?._id || 'p1', username: user?.username || 'Player 1' };
    const p2 = isBot
      ? {
          id: `bot_${botDifficulty}`,
          username: `RoboRival ${botDifficulty.toUpperCase()}`,
          isBot: true,
          botDifficulty,
        }
      : { id: 'p2_local', username: 'Player 2 (Local)' };

    navigate('/play', {
      state: {
        format,
        titleMode: effectiveTitleMode,
        games: selectedGames,
        players: [p1, p2],
        isOnline: false,
      },
    });
  };

  return (
    <div style={{ maxWidth: 860, margin: '1rem auto', display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div>
        <h2 style={{ fontSize: '2.4rem', color: '#0f172a' }}>1v1 Rivalry Battle Lobby</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '0.2rem' }}>
          Configure your opponent, series format, and battle pool. Play against RoboRival AI or challenge a friend in Local Pass & Play.
        </p>
      </div>

      {/* Persistent Active Grudge / Crushed Banner */}
      {activeGrudge && (
        <div
          className="card"
          style={{
            border: '2px solid #ef4444',
            background: '#fef2f2',
            boxShadow: '0 8px 24px rgba(239, 68, 68, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.2rem',
          }}
        >
          <div>
            <div className="badge badge-red" style={{ marginBottom: '0.4rem', fontSize: '0.82rem' }}>
              💀 ACTIVE DEFEAT TITLE • 7 DAYS
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0f172a' }}>
              You were crushed by{' '}
              <span style={{ color: '#dc2626' }}>
                {activeGrudge.winnerName}
              </span>
            </div>
            <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
              Defeated in <strong>{activeGrudge.gameName}</strong> ({activeGrudge.score}). Defeat them back to reclaim your honor!
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
            <button
              onClick={() => handleRevengeChallenge(activeGrudge)}
              className="btn btn-red"
              style={{ padding: '0.75rem 1.8rem', fontWeight: 800 }}
            >
              ⚔️ Reclaim Honor (Rematch)
            </button>
            <button
              onClick={() => handleDismissGrudge(activeGrudge.id)}
              className="btn"
              style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}
              title="Dismiss Title"
            >
              ✕ Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Reigning Victory Title Banner */}
      {!activeGrudge && reigningTitle && (
        <div
          className="card"
          style={{
            border: '2px solid #f59e0b',
            background: '#fffbeb',
            boxShadow: '0 8px 24px rgba(245, 158, 11, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.2rem',
          }}
        >
          <div>
            <div className="badge badge-gold" style={{ marginBottom: '0.4rem', fontSize: '0.82rem' }}>
              👑 REIGNING TITLE CHAMPION
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0f172a' }}>
              You crushed{' '}
              <span style={{ color: '#d97706' }}>
                {reigningTitle.loserName}
              </span>
            </div>
            <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
              Conquered in <strong>{reigningTitle.gameName}</strong> ({reigningTitle.score}). Title is active for 7 days!
            </div>
          </div>
          <button
            onClick={() => handleRevengeChallenge(reigningTitle)}
            className="btn btn-gold"
            style={{ padding: '0.75rem 1.8rem', fontWeight: 800 }}
          >
            ⚔️ Defend Your Title Again
          </button>
        </div>
      )}

      {/* Opponent Selection (Bot AI or Local Pass & Play) */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem', color: '#2563eb' }}>1. Select Opponent Mode</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
          <button
            onClick={() => handleSelectOpponentType('bot')}
            className={`btn ${opponentType === 'bot' ? 'btn-blue' : ''}`}
            style={{ justifyContent: 'center', padding: '0.95rem', fontSize: '1rem' }}
          >
            🤖 Bot (RoboRival)
          </button>
          <button
            onClick={() => handleSelectOpponentType('local')}
            className={`btn ${opponentType === 'local' ? 'btn-blue' : ''}`}
            style={{ justifyContent: 'center', padding: '0.95rem', fontSize: '1rem' }}
          >
            👥 Local Pass & Play
          </button>
        </div>

        {/* Bot Difficulty Selector */}
        {opponentType === 'bot' && (
          <div style={{ marginTop: '1.2rem', display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
              AI Difficulty:
            </span>
            {['easy', 'medium', 'hard'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setBotDifficulty(lvl)}
                className="btn"
                style={{
                  fontSize: '0.88rem',
                  padding: '0.45rem 1.1rem',
                  borderColor: botDifficulty === lvl ? '#2563eb' : '#cbd5e1',
                  background: botDifficulty === lvl ? '#eff6ff' : '#ffffff',
                  color: botDifficulty === lvl ? '#1d4ed8' : 'var(--text-primary)',
                  fontWeight: botDifficulty === lvl ? 800 : 600,
                  boxShadow: botDifficulty === lvl ? '0 2px 8px rgba(37, 99, 235, 0.2)' : 'none',
                }}
              >
                {lvl.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Series Format & Title Stake */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem', color: '#ea580c' }}>2. Format & Stake Mode</h3>
        <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 700 }}>
              Series Length:
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {[1, 2, 3, 5].map((num) => (
                <button
                  key={num}
                  onClick={() => setFormat(num)}
                  className="btn"
                  style={{
                    padding: '0.45rem 1.2rem',
                    borderColor: format === num ? '#ea580c' : '#cbd5e1',
                    background: format === num ? '#fff7ed' : '#ffffff',
                    color: format === num ? '#c2410c' : 'var(--text-primary)',
                    fontWeight: format === num ? 800 : 600,
                    boxShadow: format === num ? '0 2px 8px rgba(234, 88, 12, 0.2)' : 'none',
                  }}
                >
                  {num === 1 ? 'Single Match (1 Round)' : `Best of ${num}`} {num === 2 ? '(Sudden Death)' : ''}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 700 }}>
              Rivalry Title:
            </div>
            {opponentType === 'bot' ? (
              <div
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  background: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                }}
              >
                🛡️ AI Practice Match (Titles disabled against bots)
              </div>
            ) : (
              <button
                onClick={() => setTitleMode(!titleMode)}
                className={`btn ${titleMode ? 'btn-gold' : ''}`}
                style={{ padding: '0.45rem 1.2rem', fontWeight: 800 }}
              >
                {titleMode ? '🏆 Title Stake ON (7-Day Badge)' : '🛡️ Friendly (No Title Staked)'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 1v1 Games Selection Pool */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
          <div>
            <h3 style={{ color: '#ea580c' }}>3. 1v1 Rivalry Games Pool</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Selected games will be played in turn-based order or multi-round series.
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setSelectedGames(versusGames.map((g) => g.id))}
              className="btn"
              style={{ fontSize: '0.8rem', padding: '0.35rem 0.9rem' }}
            >
              Select All 1v1
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.9rem' }}>
          {versusGames.map((g) => {
            const isSelected = selectedGames.includes(g.id);
            return (
              <div
                key={g.id}
                onClick={() => toggleGame(g.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.8rem',
                  padding: '0.8rem 1.1rem',
                  borderRadius: 'var(--radius-sm)',
                  border: isSelected ? '2px solid #ea580c' : '2px solid #e2e8f0',
                  background: isSelected ? '#fff7ed' : '#ffffff',
                  cursor: 'pointer',
                  boxShadow: isSelected ? '0 4px 12px rgba(234, 88, 12, 0.15)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontSize: '1.5rem' }}>{g.icon}</span>
                <div>
                  <div style={{ fontWeight: isSelected ? 800 : 600, color: isSelected ? '#c2410c' : 'var(--text-primary)', fontSize: '0.95rem' }}>
                    {g.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {g.format.toUpperCase()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Start Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
        <button
          onClick={handleStartLocalOrBotMatch}
          className="btn btn-primary"
          style={{ padding: '0.95rem 2.8rem', fontSize: '1.15rem', fontWeight: 800 }}
        >
          Start Battle ➔
        </button>
      </div>
    </div>
  );
}
