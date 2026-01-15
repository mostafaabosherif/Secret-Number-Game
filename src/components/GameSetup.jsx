import React, { useState } from 'react';

export default function GameSetup({ onStartGame }) {
  const [playerCount, setPlayerCount] = useState(2);
  const [difficulty, setDifficulty] = useState(4);
  const [playerNames, setPlayerNames] = useState(['Player 1', 'Player 2']);

  const handlePlayerCountChange = (count) => {
    setPlayerCount(count);
    // Adjust names array size
    setPlayerNames((prev) => {
      const newNames = [...prev];
      if (count > prev.length) {
        for (let i = prev.length + 1; i <= count; i++) {
          newNames.push(`Player ${i}`);
        }
      } else {
        newNames.splice(count);
      }
      return newNames;
    });
  };

  const handleNameChange = (index, value) => {
    const newNames = [...playerNames];
    newNames[index] = value;
    setPlayerNames(newNames);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onStartGame({
      playerCount,
      difficulty,
      playerNames,
    });
  };

  return (
    <div className="setup-container fade-in">
      <h2>Game Setup</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Difficulty (Digits):</label>
          <div className="difficulty-selector">
            {[4, 5, 6, 7].map((num) => (
              <button
                key={num}
                type="button"
                className={`btn-choice ${difficulty === num ? 'active' : ''}`}
                onClick={() => setDifficulty(num)}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Number of Players:</label>
           <div className="player-selector">
            {[2, 3, 4].map((count) => (
              <button
                key={count}
                type="button"
                className={`btn-choice ${playerCount === count ? 'active' : ''}`}
                onClick={() => handlePlayerCountChange(count)}
              >
                {count} Names
              </button>
            ))}
          </div>
        </div>

        <div className="names-input-group">
          {playerNames.map((name, index) => (
            <div key={index} className="input-wrapper">
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(index, e.target.value)}
                placeholder={`Player ${index + 1} Name`}
                required
              />
            </div>
          ))}
        </div>

        <button type="submit" className="btn-primary">Start Game</button>
      </form>
    </div>
  );
}
