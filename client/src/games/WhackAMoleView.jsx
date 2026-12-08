// client/src/games/WhackAMoleView.jsx
import React, { useEffect, useRef, useState } from 'react';

export default function WhackAMoleView({ state, onAction, disabled = false }) {
  const [moleIdx, setMoleIdx] = useState(0);
  const [golden, setGolden] = useState(false);
  const [whackedThisTick, setWhackedThisTick] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25);

  const scoreRef = useRef(state.score);
  scoreRef.current = state.score;
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;
  const timeLeftRef = useRef(25);

  useEffect(() => {
    if (disabled || state.phase !== 'playing') return;
    const moveTimer = setInterval(() => {
      setMoleIdx(Math.floor(Math.random() * 9));
      setGolden(Math.random() < 0.2);
      setWhackedThisTick(false);
    }, 750);

    const secTimer = setInterval(() => {
      if (timeLeftRef.current <= 1) {
        clearInterval(moveTimer);
        clearInterval(secTimer);
        timeLeftRef.current = 0;
        setTimeLeft(0);
        onActionRef.current({ type: 'finish', score: scoreRef.current });
      } else {
        timeLeftRef.current -= 1;
        setTimeLeft(timeLeftRef.current);
      }
    }, 1000);

    return () => {
      clearInterval(moveTimer);
      clearInterval(secTimer);
    };
  }, [disabled, state.phase]);

  const handleHoleClick = (idx) => {
    if (disabled || state.phase !== 'playing' || idx !== moleIdx || whackedThisTick) return;
    setWhackedThisTick(true); // Debounce double clicks on same mole
    onAction({ type: 'whack', golden });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
      <div style={{ display: 'flex', gap: '0.9rem' }}>
        <span className="badge badge-gold" style={{ fontWeight: 800 }}>Score: {state.score}</span>
        <span className="badge badge-red" style={{ fontWeight: 800 }}>Time Left: {timeLeft}s</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 86px)', gap: '10px', padding: '14px', background: '#dcfce7', borderRadius: '18px', border: '3px solid #16a34a' }}>
        {Array.from({ length: 9 }).map((_, idx) => {
          const hasMole = idx === moleIdx && !whackedThisTick && state.phase === 'playing';
          return (
            <button
              key={idx}
              onClick={() => handleHoleClick(idx)}
              style={{
                width: '86px',
                height: '86px',
                borderRadius: '50%',
                border: '3px solid #78350f',
                background: hasMole ? (golden ? '#facc15' : '#92400e') : '#451a03',
                fontSize: '2rem',
                cursor: hasMole ? 'pointer' : 'default',
              }}
            >
              {hasMole ? (golden ? '🌟' : '🐹') : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
}
