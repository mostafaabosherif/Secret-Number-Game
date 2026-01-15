import React from 'react';

export default function GameOver({ winner, players, onPlayAgain }) {
  return (
    <div className="game-over-container fade-in">
      <h1>🎉 GAME OVER 🎉</h1>
      <h2>Winner: {winner}</h2>

      <div className="reveal-section">
        <h3>Secret Numbers Revealed</h3>
        <div className="secrets-grid">
            {players.map((p, idx) => (
                <div key={idx} className="secret-card">
                    <div className="player-name">{p.name}</div>
                    <div className="secret-val">{p.secret}</div>
                </div>
            ))}
        </div>
      </div>

      <button className="btn-primary" onClick={onPlayAgain}>Play Again</button>
    </div>
  );
}
