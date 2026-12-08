// client/src/pages/Home.jsx — Poki/CrazyGames-Style Discovery Hub (Left Sidebar + Horizontal Shelves)
import React, { useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GAME_REGISTRY, getGame } from '../engines/registry.js';
import { getMatchHistory } from '../core/matchHistoryStorage.js';
import GameCard from '../components/GameCard.jsx';

const DSA_IDS = new Set([
  'tic-tac-toe', 'connect-four', 'memory', 'minesweeper', 'nim-arena',
  '2048', 'sudoku', 'speed-sudoku', 'tower-of-hanoi', 'maze-runner',
  'hex-bridge', 'word-ladder', 'othello', 'bst-rush',
]);

const CLASSIC_PACK_IDS = new Set([
  'chess', 'crazy-eights', 'carrom', 'pool-8ball', 'air-hockey',
  'blackjack', 'solitaire', 'snake', 'block-stack', 'dino-run', 'fruit-slice',
]);

function GameShelf({ title, badge, games, onViewAll }) {
  const shelfRef = useRef(null);
  const scrollBy = (dx) => {
    if (shelfRef.current) shelfRef.current.scrollBy({ left: dx, behavior: 'smooth' });
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <h3 style={{ fontSize: '1.15rem', color: '#0f172a', fontWeight: 800 }}>{title}</h3>
          {badge && (
            <span className="badge badge-orange" style={{ fontSize: '0.68rem', padding: '0.15rem 0.55rem' }}>
              {badge}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button onClick={() => scrollBy(-360)} className="btn" style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }} title="Scroll Left">
            ◀
          </button>
          <button onClick={() => scrollBy(360)} className="btn" style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }} title="Scroll Right">
            ▶
          </button>
          {onViewAll && (
            <button
              onClick={onViewAll}
              style={{
                background: 'none',
                border: 'none',
                color: '#ea580c',
                fontWeight: 800,
                fontSize: '0.84rem',
                cursor: 'pointer',
                marginLeft: '0.35rem',
              }}
            >
              View All ({games.length}) ➔
            </button>
          )}
        </div>
      </div>

      <div ref={shelfRef} className="game-shelf">
        {games.map((g) => (
          <GameCard key={g.id} game={g} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeCategory, setActiveCategory] = useState('discover');
  const navSearchQuery = location.state?.searchQuery || '';

  // Jump Back In (last 6 played)
  const recentGames = useMemo(() => {
    const hist = getMatchHistory();
    const seen = new Set();
    const list = [];
    for (const h of hist) {
      if (h.gameId && !seen.has(h.gameId)) {
        seen.add(h.gameId);
        list.push(getGame(h.gameId));
      }
      if (list.length >= 6) break;
    }
    return list;
  }, []);

  const versusGames = useMemo(() => GAME_REGISTRY.filter((g) => g.modeType === 'versus'), []);
  const soloGames = useMemo(() => GAME_REGISTRY.filter((g) => g.modeType === 'solo'), []);
  const classicPackGames = useMemo(() => GAME_REGISTRY.filter((g) => CLASSIC_PACK_IDS.has(g.id)), []);
  const dsaGames = useMemo(() => GAME_REGISTRY.filter((g) => DSA_IDS.has(g.id)), []);
  const strategyGames = useMemo(() => GAME_REGISTRY.filter((g) => g.category === 'Strategy'), []);
  const cardGames = useMemo(() => GAME_REGISTRY.filter((g) => g.category === 'Cards'), []);
  const puzzleGames = useMemo(() => GAME_REGISTRY.filter((g) => g.category === 'Puzzle'), []);
  const arcadeGames = useMemo(() => GAME_REGISTRY.filter((g) => g.category === 'Arcade'), []);

  const sidebarItems = [
    { id: 'discover', label: '🏠 Discover', count: null },
    { id: 'classics', label: '♞ Chess & Classics', count: classicPackGames.length },
    { id: 'versus', label: '⚔️ 1v1 Arena', count: versusGames.length },
    { id: 'solo', label: '🧩 Solo Games', count: soloGames.length },
    { id: 'dsa', label: '🧠 DSA Showcase', count: dsaGames.length },
    { id: 'divider' },
    { id: 'strategy', label: '♟️ Strategy', count: strategyGames.length },
    { id: 'cards', label: '🃏 Card Games', count: cardGames.length },
    { id: 'puzzle', label: '🔍 Puzzle', count: puzzleGames.length },
    { id: 'arcade', label: '🕹️ Arcade', count: arcadeGames.length },
    { id: 'all', label: '🌐 All Games', count: GAME_REGISTRY.length },
  ];

  const filteredGrid = useMemo(() => {
    const q = navSearchQuery.trim().toLowerCase();
    if (q) {
      return GAME_REGISTRY.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q)
      );
    }
    switch (activeCategory) {
      case 'classics': return classicPackGames;
      case 'versus': return versusGames;
      case 'solo': return soloGames;
      case 'dsa': return dsaGames;
      case 'strategy': return strategyGames;
      case 'cards': return cardGames;
      case 'puzzle': return puzzleGames;
      case 'arcade': return arcadeGames;
      case 'all': return GAME_REGISTRY;
      default: return null;
    }
  }, [activeCategory, navSearchQuery, classicPackGames, versusGames, soloGames, dsaGames, strategyGames, cardGames, puzzleGames, arcadeGames]);

  return (
    <div className="hub-layout">
      {/* Left Category Sidebar */}
      <aside className="hub-sidebar">
        {sidebarItems.map((item, idx) => {
          if (item.id === 'divider') {
            return <div key={`div-${idx}`} className="hub-sidebar-divider" style={{ height: '1px', background: '#e2e8f0', margin: '0.35rem 0.2rem' }} />;
          }
          const isActive = !navSearchQuery && activeCategory === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveCategory(item.id);
                if (navSearchQuery) navigate('/', { state: { searchQuery: '' } });
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.55rem 0.8rem',
                borderRadius: '11px',
                border: 'none',
                background: isActive ? '#fff7ed' : 'transparent',
                color: isActive ? '#c2410c' : '#334155',
                fontWeight: isActive ? 800 : 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                textAlign: 'left',
                boxShadow: isActive ? 'inset 3px 0 0 #ea580c' : 'none',
              }}
            >
              <span>{item.label}</span>
              {item.count !== null && (
                <span style={{ fontSize: '0.72rem', padding: '0.1rem 0.45rem', borderRadius: '999px', background: isActive ? '#fed7aa' : '#f1f5f9', color: isActive ? '#9a3412' : '#64748b', fontWeight: 800 }}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </aside>

      {/* Main Discovery / Category Content */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem', minWidth: 0 }}>
        {filteredGrid ? (
          /* Focused Search or Category Grid */
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', color: '#0f172a' }}>
                {navSearchQuery
                  ? `Search results for "${navSearchQuery}"`
                  : sidebarItems.find((s) => s.id === activeCategory)?.label}
              </h2>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                {filteredGrid.length} games
              </span>
            </div>

            {filteredGrid.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                No games matched your search. Try "Sudoku", "Wordle", "Pong", or "Nim".
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(205px, 1fr))', gap: '0.9rem' }}>
                {filteredGrid.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            )}
          </section>
        ) : (
          /* Clean Poki/Netflix-style Discovery Shelves */
          <>
            {/* Compact Hero Banner */}
            <section
              style={{
                padding: '1.6rem 1.8rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                background: 'linear-gradient(135deg, #fff7ed 0%, #fef2f2 60%, #eff6ff 100%)',
                borderRadius: '20px',
                border: '2px solid #fed7aa',
              }}
            >
              <div style={{ maxWidth: '540px' }}>
                <div className="badge badge-orange" style={{ marginBottom: '0.5rem', fontSize: '0.72rem' }}>
                  🔥 {GAME_REGISTRY.length} INSTANT GAMES • CHESS, CARDS, ARCADE &amp; DSA
                </div>
                <h1
                  style={{
                    fontSize: '2.05rem',
                    background: 'linear-gradient(135deg, #ff5500 0%, #dc2626 55%, #2563eb 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    lineHeight: 1.15,
                    marginBottom: '0.4rem',
                  }}
                >
                  BATTLE, SOLVE &amp; CRUSH YOUR RIVALS
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Pick a shelf below or choose any category from the left menu.
                </p>
              </div>

              <button
                onClick={() => navigate('/lobby')}
                className="btn btn-primary"
                style={{ padding: '0.75rem 1.6rem', fontSize: '0.95rem', fontWeight: 800 }}
              >
                ⚔️ Open 1v1 Battle Lobby
              </button>
            </section>

            {/* Jump Back In Shelf */}
            {recentGames.length > 0 && (
              <GameShelf title="⏱️ Jump Back In" badge="RECENT" games={recentGames} />
            )}

            {/* Shelf 0: New Chess, Cards & Classic Arcade Pack */}
            <GameShelf
              title="♞ Chess, Cards & Classic Arcade"
              badge="NEW PACK"
              games={classicPackGames}
              onViewAll={() => setActiveCategory('classics')}
            />

            {/* Shelf 1: Top 1v1 Rivalry Games */}
            <GameShelf
              title="⚔️ Top 1v1 Rivalry Games"
              badge="BOT & LOCAL 2P"
              games={versusGames.slice(0, 10)}
              onViewAll={() => setActiveCategory('versus')}
            />

            {/* Shelf 2: DSA Algorithm Showcase */}
            <GameShelf
              title="🧠 DSA Algorithm Showcase"
              badge="VIVA READY"
              games={dsaGames}
              onViewAll={() => setActiveCategory('dsa')}
            />

            {/* Shelf 3: Solo Puzzles & Reflex Arcade */}
            <GameShelf
              title="🧩 Solo Puzzles & Fast Arcade"
              badge="PERSONAL BESTS"
              games={soloGames.slice(0, 12)}
              onViewAll={() => setActiveCategory('solo')}
            />
          </>
        )}
      </div>
    </div>
  );
}
