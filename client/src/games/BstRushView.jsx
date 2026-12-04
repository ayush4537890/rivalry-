// client/src/games/BstRushView.jsx — React View for Sort Attack / BST Rush
import React from 'react';

function TreeNodeView({ node }) {
  if (!node) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: '#ea580c',
          color: '#ffffff',
          fontWeight: 900,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 3px 8px rgba(234, 88, 12, 0.28)',
        }}
      >
        {node.val}
      </div>
      {(node.left || node.right) && (
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <div style={{ minWidth: '40px', display: 'flex', justifyContent: 'center' }}>
            {node.left ? <TreeNodeView node={node.left} /> : <span style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>∅</span>}
          </div>
          <div style={{ minWidth: '40px', display: 'flex', justifyContent: 'center' }}>
            {node.right ? <TreeNodeView node={node.right} /> : <span style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>∅</span>}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BstRushView({ state, onAction, disabled = false }) {
  const { root, queue, score, lastNote, phase } = state;
  const nextVal = queue[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem', width: '100%' }}>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="badge badge-gold" style={{ fontWeight: 800 }}>Score: {score}</span>
        <span className="badge badge-blue" style={{ fontWeight: 800 }}>Remaining: {queue.length}</span>
      </div>

      {/* Live BST Diagram */}
      <div
        style={{
          padding: '1.2rem',
          background: '#f8fafc',
          borderRadius: '16px',
          border: '2px solid #e2e8f0',
          overflowX: 'auto',
          maxWidth: '100%',
        }}
      >
        <TreeNodeView node={root} />
      </div>

      {lastNote && (
        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{lastNote}</div>
      )}

      {phase === 'playing' && nextVal !== undefined && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.8rem' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#0f172a' }}>
            Incoming Number: <span style={{ color: '#2563eb', fontSize: '1.4rem' }}>{nextVal}</span> (Root is {root.val})
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              disabled={disabled}
              onClick={() => onAction({ type: 'choose', dir: 'left' })}
              className="btn btn-blue"
              style={{ fontWeight: 800, padding: '0.7rem 1.4rem' }}
            >
              ↙ Insert LEFT (&lt; {root.val})
            </button>
            <button
              disabled={disabled}
              onClick={() => onAction({ type: 'choose', dir: 'right' })}
              className="btn btn-primary"
              style={{ fontWeight: 800, padding: '0.7rem 1.4rem' }}
            >
              Insert RIGHT (&gt; {root.val}) ↘
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
