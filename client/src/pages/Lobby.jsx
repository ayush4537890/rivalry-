// client/src/pages/Lobby.jsx — Clean 2-Column 1v1 Rivalry Lobby (Bot AI & Local Pass & Play)
import React, { useState, useEffect, useMemo } from 'react';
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
  const [botDifficulty, setBotDifficulty] = useState('medium'); // 'easy' | 'medium' | 'hard'
  const [format, setFormat] = useState(1);
  const [titleMode, setTitleMode] = useState(false);
  const [poolSearch, setPoolSearch] = useState('');
  const [selectedGames, setSelectedGames] = useState(
    preselectedGame && versusGames.some((g) => g.id === preselectedGame)
      ? [preselectedGame]
      : ['tic-tac-toe']
  );

  const [rivalries, setRivalries] = useState(() => getActiveRivalries());
  useEffect(() => { setRivalries(getActiveRivalries()); }, [user]);

  const currentName = user?.username || 'Player 1';
  const activeGrudge = rivalries.find(
    (r) =>
      r.loserName?.toLowerCase() === currentName.toLowerCase() ||
      r.loserId === user?._id ||
      r.loserName?.toLowerCase() === 'player 1' ||
      r.loserName?.toLowerCase() === 'challenger'
  );
  const reigningTitle = rivalries.find(
    (r) => r.winnerName?.toLowerCase() === currentName.toLowerCase() || r.winnerId === user?._id
  );

  const handleRevengeChallenge = (record) => {
    if (!record) return;
    const opp = (record.winnerName || '').toLowerCase();
    if (opp.includes('bot') || opp.includes('roborival')) {
      setOpponentType('bot');
      setBotDifficulty(opp.includes('easy') ? 'easy' : opp.includes('hard') ? 'hard' : 'medium');
    } else {
      setOpponentType('local');
    }
    const matched = versusGames.find((g) => g.name.toLowerCase() === (record.gameName || '').toLowerCase());
    if (matched) setSelectedGames([matched.id]);
    setTitleMode(true);
  };

  const handleDismissGrudge = (id) => {
    clearRivalry(id);
    setRivalries(getActiveRivalries());
  };

  const handleSelectOpponentType = (type) => {
    setOpponentType(type);
    if (type === 'bot') setTitleMode(false);
  };

  const toggleGame = (id) => {
    setSelectedGames((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((g) => g !== id);
      }
      return [...prev, id];
    });
  };

  const filteredPool = useMemo(() => {
    const q = poolSearch.trim().toLowerCase();
    if (!q) return versusGames;
    return versusGames.filter((g) => g.name.toLowerCase().includes(q) || g.category.toLowerCase().includes(q));
  }, [poolSearch, versusGames]);

  const handleStartLocalOrBotMatch = () => {
    const isBot = opponentType === 'bot';
    const effectiveTitleMode = isBot ? false : titleMode;

    const p1 = { id: user?._id || 'p1', username: user?.username || 'Player 1' };
    const p2 = isBot
      ? { id: `bot_${botDifficulty}`, username: `RoboRival ${botDifficulty.toUpperCase()}`, isBot: true, botDifficulty }
      : { id: 'p2_local', username: 'Player 2 (Local)' };

    navigate('/play', {
      state: { format, titleMode: effectiveTitleMode, games: selectedGames, players: [p1, p2], isOnline: false },
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
      <div>
        <h2 style={{ fontSize: '2rem', color: '#0f172a' }}>⚔️ 1v1 Rivalry Battle Lobby</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.15rem' }}>
          Configure your opponent &amp; series on the left, pick your games on the right, and launch immediately.
        </p>
      </div>

      {/* Persistent Active Grudge / Title Banner */}
      {activeGrudge && (
        <div className="card" style={{ border: '2px solid #ef4444', background: '#fef2f2', padding: '1rem 1.3rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge badge-red" style={{ fontSize: '0.72rem', marginBottom: '0.3rem' }}>💀 ACTIVE DEFEAT TITLE • 7 DAYS</span>
            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f172a' }}>
              Crushed by <span style={{ color: '#dc2626' }}>{activeGrudge.winnerName}</span> in {activeGrudge.gameName} ({activeGrudge.score})
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button onClick={() => handleRevengeChallenge(activeGrudge)} className="btn btn-red" style={{ fontWeight: 800 }}>⚔️ Reclaim Honor</button>
            <button onClick={() => handleDismissGrudge(activeGrudge.id)} className="btn">✕</button>
          </div>
        </div>
      )}

      {!activeGrudge && reigningTitle && (
        <div className="card" style={{ border: '2px solid #f59e0b', background: '#fffbeb', padding: '1rem 1.3rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge badge-gold" style={{ fontSize: '0.72rem', marginBottom: '0.3rem' }}>👑 REIGNING CHAMPION</span>
            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f172a' }}>
              You crushed <span style={{ color: '#d97706' }}>{reigningTitle.loserName}</span> in {reigningTitle.gameName} ({reigningTitle.score})
            </div>
          </div>
          <button onClick={() => handleRevengeChallenge(reigningTitle)} className="btn btn-gold" style={{ fontWeight: 800 }}>⚔️ Defend Title</button>
        </div>
      )}

      {/* Clean 2-Column Lobby Grid */}
      <div className="lobby-grid">
        {/* Left Column: Match Setup & Launch CTA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div className="card" style={{ padding: '1.3rem' }}>
            <h3 style={{ marginBottom: '0.85rem', color: '#2563eb', fontSize: '1.1rem' }}>1. Select Opponent</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
              <button onClick={() => handleSelectOpponentType('bot')} className={`btn ${opponentType === 'bot' ? 'btn-blue' : ''}`} style={{ justifyContent: 'center', padding: '0.75rem' }}>
                🤖 Bot (RoboRival)
              </button>
              <button onClick={() => handleSelectOpponentType('local')} className={`btn ${opponentType === 'local' ? 'btn-blue' : ''}`} style={{ justifyContent: 'center', padding: '0.75rem' }}>
                👥 Pass &amp; Play
              </button>
            </div>

            {opponentType === 'bot' && (
              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Difficulty:</span>
                {['easy', 'medium', 'hard'].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setBotDifficulty(lvl)}
                    className="btn"
                    style={{
                      fontSize: '0.8rem',
                      padding: '0.35rem 0.9rem',
                      borderColor: botDifficulty === lvl ? '#2563eb' : '#cbd5e1',
                      background: botDifficulty === lvl ? '#eff6ff' : '#ffffff',
                      color: botDifficulty === lvl ? '#1d4ed8' : 'var(--text-primary)',
                      fontWeight: botDifficulty === lvl ? 800 : 600,
                    }}
                  >
                    {lvl.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: '1.3rem' }}>
            <h3 style={{ marginBottom: '0.85rem', color: '#ea580c', fontSize: '1.1rem' }}>2. Series Format &amp; Stake</h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {[1, 2, 3, 5].map((num) => (
                <button
                  key={num}
                  onClick={() => setFormat(num)}
                  className="btn"
                  style={{
                    padding: '0.4rem 0.95rem',
                    fontSize: '0.82rem',
                    borderColor: format === num ? '#ea580c' : '#cbd5e1',
                    background: format === num ? '#fff7ed' : '#ffffff',
                    color: format === num ? '#c2410c' : 'var(--text-primary)',
                    fontWeight: format === num ? 800 : 600,
                  }}
                >
                  {num === 1 ? '1 Round' : `Best of ${num}`}
                </button>
              ))}
            </div>

            {opponentType === 'bot' ? (
              <div style={{ padding: '0.55rem 0.9rem', borderRadius: '10px', background: '#f1f5f9', border: '1px solid #cbd5e1', fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                🛡️ AI Practice Match (7-Day Titles disabled vs bots)
              </div>
            ) : (
              <button onClick={() => setTitleMode(!titleMode)} className={`btn ${titleMode ? 'btn-gold' : ''}`} style={{ padding: '0.45rem 1.1rem', fontWeight: 800, fontSize: '0.86rem' }}>
                {titleMode ? '🏆 Title Stake ON (7-Day Badge)' : '🛡️ Friendly (No Title Staked)'}
              </button>
            )}
          </div>

          <button
            onClick={handleStartLocalOrBotMatch}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '1rem', fontSize: '1.15rem', fontWeight: 900 }}
          >
            Start Battle ({selectedGames.length} {selectedGames.length === 1 ? 'Game' : 'Games'}) ➔
          </button>
        </div>

        {/* Right Column: Searchable Scrollable 1v1 Games Picker */}
        <div className="card" style={{ padding: '1.3rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <h3 style={{ color: '#ea580c', fontSize: '1.1rem' }}>3. 1v1 Games Pool ({versusGames.length})</h3>
            <button onClick={() => setSelectedGames(versusGames.map((g) => g.id))} className="btn" style={{ fontSize: '0.76rem', padding: '0.3rem 0.75rem' }}>
              Select All
            </button>
          </div>

          <input
            type="search"
            value={poolSearch}
            onChange={(e) => setPoolSearch(e.target.value)}
            placeholder="🔍 Filter 1v1 games..."
            style={{ padding: '0.55rem 0.9rem', borderRadius: '10px', border: '2px solid #cbd5e1', fontSize: '0.88rem', outline: 'none' }}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: '0.6rem', maxHeight: '380px', overflowY: 'auto', paddingRight: '4px' }}>
            {filteredPool.map((g) => {
              const isSelected = selectedGames.includes(g.id);
              return (
                <div
                  key={g.id}
                  onClick={() => toggleGame(g.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.6rem 0.8rem',
                    borderRadius: '10px',
                    border: isSelected ? '2px solid #ea580c' : '2px solid #e2e8f0',
                    background: isSelected ? '#fff7ed' : '#ffffff',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '1.3rem' }}>{g.icon}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: isSelected ? 800 : 600, color: isSelected ? '#c2410c' : '#0f172a', fontSize: '0.84rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {g.name}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700 }}>{g.category}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
