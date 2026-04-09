import React, { useState } from 'react';

const StartScreen = ({ onStart }) => {
  const [difficulty, setDifficulty] = useState('EASY');

  const difficulties = [
    { id: 'EASY', name: 'Easy', grid: '4x4', pairs: 8 },
    { id: 'MEDIUM', name: 'Medium', grid: '5x4', pairs: 10 },
    { id: 'HARD', name: 'Hard', grid: '6x5', pairs: 15 },
    { id: 'EXPERT', name: 'Expert', grid: '6x6', pairs: 18 }
  ];

  return (
    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', maxWidth: '600px', width: '100%' }}>
      <h1 className="title-glow">Memory Quest</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Test your focus and memory</p>
      
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Select Difficulty</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
          {difficulties.map(diff => (
            <div 
              key={diff.id}
              onClick={() => setDifficulty(diff.id)}
              style={{
                padding: '1rem',
                borderRadius: '12px',
                border: `2px solid ${difficulty === diff.id ? 'var(--accent)' : 'var(--card-border)'}`,
                background: difficulty === diff.id ? 'rgba(139, 92, 246, 0.1)' : 'rgba(255,255,255,0.02)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: difficulty === diff.id ? '0 0 15px var(--accent-glow)' : 'none'
              }}
            >
              <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.25rem' }}>{diff.name}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{diff.grid} | {diff.pairs} Pairs</div>
            </div>
          ))}
        </div>
      </div>
      
      <button 
        className="btn" 
        style={{ width: '100%', fontSize: '1.2rem', padding: '1rem' }}
        onClick={() => onStart(difficulty)}
      >
        Start Game
      </button>
    </div>
  );
};

export default StartScreen;
