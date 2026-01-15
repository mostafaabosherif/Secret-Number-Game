import React, { useState } from 'react';
import { validateInput } from '../logic/gameEngine';

export default function GameBoard({ socket, roomCode, gameState, myPlayerId }) {
  const [guess, setGuess] = useState('');
  const [targetPlayerId, setTargetPlayerId] = useState('');

  const difficulty = gameState.config.difficulty;
  const turnPlayerIndex = gameState.turnIndex;
  const turnPlayer = gameState.players[turnPlayerIndex];
  const isMyTurn = turnPlayer.id === myPlayerId;
  
  // Filter out self from potential targets
  const opponents = gameState.players.filter(p => p.id !== myPlayerId);

  // Auto-select target if only one opponent
  if (opponents.length === 1 && targetPlayerId !== opponents[0].id) {
      setTargetPlayerId(opponents[0].id);
  }

  const handleGuess = (e) => {
    e.preventDefault();
    if (!isMyTurn) return;
    if (!targetPlayerId) {
        alert("Select a player to guess!");
        return;
    }

    const { isValid, error } = validateInput(guess, difficulty);
    if (!isValid) {
        alert(error);
        return;
    }

    socket.emit('submit_guess', { 
        roomCode, 
        guess, 
        targetPlayerId 
    });
    setGuess('');
  };

  return (
    <div className="game-board-container fade-in">
      <div className="status-bar">
        <h2>
            Turn: <span className="highlight">{isMyTurn ? "YOUR TURN" : turnPlayer.name}</span>
        </h2>
      </div>

      <div className="game-play-area">
        <form onSubmit={handleGuess} className="guess-form">
          <label>Guessing:</label>
          {opponents.length > 1 ? (
             <select 
                value={targetPlayerId} 
                onChange={e => setTargetPlayerId(e.target.value)}
                disabled={!isMyTurn}
             >
                <option value="" disabled>Select Player</option>
                {opponents.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                ))}
             </select>
          ) : (
            <span className="single-target">{opponents[0]?.name}</span>
          )}

          <div className="input-group">
            <input 
                type="text" 
                value={guess}
                onChange={e => {
                    if (/^\d*$/.test(e.target.value)) setGuess(e.target.value)
                }}
                maxLength={difficulty}
                placeholder={isMyTurn ? "Your guess..." : `Waiting for ${turnPlayer.name}...`}
                autoFocus={isMyTurn}
                disabled={!isMyTurn}
            />
            <button type="submit" className="btn-primary" disabled={!isMyTurn}>Submit</button>
          </div>
        </form>
      </div>

      <div className="history-log">
        <h3>Live Log</h3>
        <div className="log-list">
            {gameState.history.map((entry, idx) => (
                <div key={entry.timestamp + idx} className="log-entry">
                    <span className="log-action">
                        <strong>{entry.guesser}</strong> ➔ {entry.target}: 
                    </span>
                    <span className="log-guess">{entry.guess}</span>
                    <span className="log-result">
                        {entry.bulls}B {entry.cows}C
                    </span>
                </div>
            ))}
            {gameState.history.length === 0 && <p className="empty-state">Game started. Make the first guess!</p>}
        </div>
      </div>
    </div>
  );
}
