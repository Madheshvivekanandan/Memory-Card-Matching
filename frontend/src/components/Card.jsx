import React from 'react';

const Card = ({ cardId, isFlipped, isMatched, isMismatched, onClick, imagePath }) => {
  return (
    <div 
      className={`card-container ${isFlipped ? 'is-flipped' : ''} ${isMatched ? 'is-matched' : ''} ${isMismatched ? 'is-mismatched' : ''}`}
      onClick={onClick}
    >
      <div className="card-inner">
        {/* Front of card (face down state) */}
        <div className="card-face card-front">
           <div className="card-front-pattern"></div>
        </div>
        
        {/* Back of card (face up state showing image) */}
        <div className="card-face card-back">
          {isFlipped || isMatched ? (
            <img src={imagePath ? `/images/Cards/${imagePath}` : ''} alt="Card" />
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default Card;
