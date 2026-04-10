import React, { useState, useEffect } from 'react';

// Confetti particles shown on win — randomised positions along the bottom
const CONFETTI = ['🎴', '✨', '⭐', '🃏', '💫', '🎉', '🌟', '🎊'];

const ResultScreen = ({ resultData, onPlayAgain }) => {
  const isWin = resultData.status === 'WON';
  const finalScore = isWin ? resultData.score : 0;

  // ── Score count-up animation ──────────────────────────────────────
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (finalScore === 0) return;
    const duration = 1000; // ms
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out quad
      const eased = 1 - (1 - progress) * (1 - progress);
      setDisplayScore(Math.round(eased * finalScore));
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }, [finalScore]);

  return (
    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px', width: '100%', position: 'relative', overflow: 'hidden' }}>
      
      {/* Win celebration particles */}
      {isWin && (
        <div className="confetti-wrap" aria-hidden="true">
          {CONFETTI.map((emoji, i) => (
            <span
              key={i}
              className="confetti-particle"
              style={{
                '--ci': i,
                left: `${8 + i * 11.5}%`,
              }}
            >
              {emoji}
            </span>
          ))}
        </div>
      )}

      <h1 className="title-glow" style={{ color: isWin ? 'var(--success)' : 'var(--error)' }}>
        {isWin ? 'You Won!' : 'Time\'s Up!'}
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        {isWin ? 'Great memory and sharp reflexes.' : 'Better luck next time.'}
      </p>
      
      <div style={{ background: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: '16px', marginBottom: '2rem' }}>
         <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--card-border)' }}>
            <span style={{ color: 'var(--text-muted)' }}>Score</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent)' }}>{displayScore}</span>
         </div>
         <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Time Elapsed</span>
            <span style={{ fontWeight: 'bold' }}>{resultData.timeElapsed}s</span>
         </div>
         <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Total Moves</span>
            <span style={{ fontWeight: 'bold' }}>{resultData.moves}</span>
         </div>
      </div>
      
      <button className="btn" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }} onClick={onPlayAgain}>
        Play Again
      </button>
    </div>
  );
};

export default ResultScreen;
