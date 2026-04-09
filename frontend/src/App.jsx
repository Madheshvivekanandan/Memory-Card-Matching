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
      {gameState === 'START' && <StartScreen onStart={startGame} />}
      {gameState === 'PLAYING' && gameData && (
        <GameBoard gameData={gameData} onFinish={finishGame} onQuit={playAgain} />
      )}
      {gameState === 'RESULT' && resultData && (
        <ResultScreen resultData={resultData} onPlayAgain={playAgain} />
      )}
    </div>
  );
}

export default App;
