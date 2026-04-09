import React from 'react';

const ResultScreen = ({ resultData, onPlayAgain }) => {
  const isWin = resultData.status === 'WON';
  
  return (
    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px', width: '100%' }}>
      <h1 className="title-glow" style={{ color: isWin ? 'var(--success)' : 'var(--error)' }}>
        {isWin ? 'You Won!' : 'Time\'s Up!'}
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        {isWin ? 'Great memory and sharp reflexes.' : 'Better luck next time.'}
      </p>
      
      <div style={{ background: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: '16px', marginBottom: '2rem' }}>
         <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--card-border)' }}>
            <span style={{ color: 'var(--text-muted)' }}>Score</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent)' }}>{isWin ? resultData.score : 0}</span>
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
