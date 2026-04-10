import React, { useState } from 'react';
import StartScreen from './components/StartScreen';
import GameBoard from './components/GameBoard';
import ResultScreen from './components/ResultScreen';

function App() {
  const [gameState, setGameState] = useState('START'); // START, PLAYING, RESULT
  const [gameData, setGameData] = useState(null);
  const [resultData, setResultData] = useState(null);

  const startGame = async (difficulty) => {
    try {
      const res = await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ difficulty })
      });
      if (!res.ok) throw new Error('Failed to start game');
      const data = await res.json();
      setGameData(data);
      setGameState('PLAYING');
    } catch (err) {
      alert('Error starting game: ' + err.message);
    }
  };

  const finishGame = (result) => {
    setResultData(result);
    setGameState('RESULT');
  };

  const playAgain = () => {
    setGameState('START');
    setGameData(null);
    setResultData(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      {gameState === 'START' && (
        <div key="start" className="screen-enter" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <StartScreen onStart={startGame} />
        </div>
      )}
      {gameState === 'PLAYING' && gameData && (
        <div key="playing" className="screen-enter" style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center' }}>
          <GameBoard gameData={gameData} onFinish={finishGame} onQuit={playAgain} />
        </div>
      )}
      {gameState === 'RESULT' && resultData && (
        <div key="result" className="screen-enter" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <ResultScreen resultData={resultData} onPlayAgain={playAgain} />
        </div>
      )}
    </div>
  );
}

export default App;
