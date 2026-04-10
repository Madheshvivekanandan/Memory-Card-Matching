import React, { useState, useEffect } from 'react';
import Card from './Card';

const GameBoard = ({ gameData, onFinish, onQuit }) => {
  const [deck, setDeck] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedIndices, setMatchedIndices] = useState(new Set());
  const [mismatchedIndices, setMismatchedIndices] = useState([]);
  const [locked, setLocked] = useState(true); // Locked during preview or resolving
  const [previewPhase, setPreviewPhase] = useState(true);
  const [previewTimer, setPreviewTimer] = useState(3);
  const [previewEnding, setPreviewEnding] = useState(false); // triggers cascade flip-back CSS
  
  const [timeLeft, setTimeLeft] = useState(180);
  const [moves, setMoves] = useState(0);

  // Initialize and get preview deck
  useEffect(() => {
    const fetchPreview = async () => {
      try {
        const res = await fetch(`/api/game/${gameData.id}/preview`);
        if (!res.ok) throw new Error('Failed to get deck');
        const data = await res.json();
        setDeck(data.deck);
        
        // Start countdown for preview
        let pt = 3;
        const pInt = setInterval(() => {
          pt -= 1;
          setPreviewTimer(pt);
          if (pt <= 0) {
            clearInterval(pInt);
            // Trigger staggered cascade flip-back before unlocking
            setPreviewEnding(true);
            const totalCards = data.deck.length;
            const cascadeDuration = totalCards * 35 + 400; // wait for all cards to flip
            setTimeout(() => {
              setPreviewEnding(false);
              setPreviewPhase(false);
              setLocked(false);
            }, cascadeDuration);
          }
        }, 1000);
      } catch (e) {
        console.error(e);
      }
    };
    fetchPreview();
  }, [gameData.id]);

  // Main game timer
  useEffect(() => {
    if (previewPhase) return;
    
    // Poll state every 1s from backend to keep sync
    const tInt = setInterval(async () => {
      try {
        const res = await fetch(`/api/game/${gameData.id}/state`);
        const state = await res.json();
        
        setTimeLeft(state.time_left);
        setMoves(state.moves);
        
        if (state.status === 'WON' || state.status === 'LOST') {
          clearInterval(tInt);
          onFinish({
            status: state.status,
            score: state.score,
            moves: state.moves,
            timeElapsed: state.time_elapsed
          });
        }
      } catch (e) {
        console.error(e);
      }
    }, 1000);
    
    return () => clearInterval(tInt);
  }, [previewPhase, gameData.id, onFinish]);

  const handleCardClick = async (index) => {
    if (locked || previewPhase) return;
    if (flippedIndices.includes(index)) return;
    if (matchedIndices.has(index)) return;
    
    // Optimistic UI flip
    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);
    
    if (newFlipped.length === 2) {
      setLocked(true); // Lock until result comes back and animations finish
    }

    try {
      const res = await fetch(`/api/game/${gameData.id}/flip`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ index })
      });
      const result = await res.json();
      
      // We might need to ensure the card value matches our deck, but deck is already fetched.
      if (newFlipped.length === 2 && result.match !== undefined) {
         if (result.match) {
           // Match!
           setTimeout(() => {
             setMatchedIndices(new Set(result.matched_indices));
             setFlippedIndices([]);
             setLocked(false);
             
             if (result.status === 'WON') {
               // Let the interval catch it or finish directly
               onFinish({
                 status: 'WON',
                 score: result.score,
                 moves: moves + 1,
                 timeElapsed: 180 - timeLeft
               });
             }
           }, 600); // Small delay to admire the match
         } else {
           // Mismatch!
           setMismatchedIndices(newFlipped);
           setTimeout(() => {
             setMismatchedIndices([]);
             setFlippedIndices([]);
             setLocked(false);
           }, 1000); // 1-second delay before flipping back
         }
      }
    } catch (e) {
      console.error(e);
      // Revert optimism if error
      setFlippedIndices(flippedIndices.filter(i => i !== index));
      setLocked(false);
    }
  };

  const fmtTime = (s) => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', maxWidth: '1000px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 2rem', marginBottom: '2rem', alignItems: 'center' }}>
         <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Time Left</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: timeLeft <= 30 ? 'var(--error)' : 'white' }}>
              <span className={timeLeft <= 30 && !previewPhase ? 'timer-urgent' : ''}>
                {fmtTime(timeLeft)}
              </span>
            </div>
         </div>
         <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Moves</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{moves}</div>
         </div>
         <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Pairs</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
              {matchedIndices.size / 2} / {gameData.grid.total / 2}
            </div>
         </div>
         <button className="btn btn-secondary" onClick={onQuit}>Quit</button>
      </div>
      
      {/* Grid */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
         {previewPhase && (
           <div style={{
             position: 'absolute', zIndex: 10, background: 'rgba(15, 23, 42, 0.95)',
             top: '-60px', display: 'flex', alignItems: 'center', gap: '1rem',
             padding: '0.5rem 2rem', borderRadius: '50px',
             boxShadow: '0 8px 32px rgba(139, 92, 246, 0.3)', border: '1px solid var(--accent)'
           }}>
             <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Memorize the cards!</h2>
             <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent)' }}>{previewTimer}</div>
           </div>
         )}
         
         <div style={{ 
           display: 'grid', 
           gridTemplateColumns: `repeat(${gameData.grid.cols}, 1fr)`,
           gap: '12px',
           width: '100%',
           maxWidth: `${gameData.grid.cols * 110}px`
         }}>
            {deck.map((cardVal, idx) => {
              const isMatched = matchedIndices.has(idx);
              const isFlippedReq = flippedIndices.includes(idx);
              const isMismatched = mismatchedIndices.includes(idx);
              // Face up if preview phase, or flipped by user, or already matched
              const isFlipped = previewPhase || isFlippedReq || isMatched;
              
              return (
                <Card 
                  key={idx}
                  cardId={idx}
                  imagePath={cardVal}
                  isFlipped={isFlipped}
                  isMatched={isMatched}
                  isMismatched={isMismatched}
                  isPreviewEnding={previewEnding}
                  cardIndex={idx}
                  onClick={() => handleCardClick(idx)}
                />
              );
            })}
         </div>
      </div>
    </div>
  );
};

export default GameBoard;
