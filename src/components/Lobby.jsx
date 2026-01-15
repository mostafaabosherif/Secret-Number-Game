import React, { useState } from 'react';

export default function Lobby({ socket, onInfo }) {
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');

  const handleCreateRoom = () => {
    if (!playerName) return setError('Enter your name first.');
    socket.emit('create_room', { playerName });
    onInfo('Creating room...');
  };

  const handleJoinRoom = () => {
    if (!playerName) return setError('Enter your name first.');
    if (!roomCode) return setError('Enter a room code.');
    socket.emit('join_room', { roomCode: roomCode.toUpperCase(), playerName });
    onInfo('Joining room...');
  };

  return (
    <div className="lobby-container fade-in">
      <h2>Multiplayer Lobby</h2>
      <div className="form-group">
        <label>Your Name:</label>
        <input 
          value={playerName} 
          onChange={(e) => setPlayerName(e.target.value)} 
          placeholder="e.g. Alice"
        />
      </div>

      <div className="actions">
        <div className="action-card">
          <h3>Start New Game</h3>
          <button className="btn-primary" onClick={handleCreateRoom}>
            Create Room
          </button>
        </div>

        <div className="divider">OR</div>

        <div className="action-card">
          <h3>Join Friend</h3>
          <input 
            value={roomCode} 
            onChange={(e) => setRoomCode(e.target.value)} 
            placeholder="Room Code"
            maxLength={4}
            className="code-input"
          />
          <button className="btn-border" onClick={handleJoinRoom}>
            Join Room
          </button>
        </div>
      </div>
      
      {error && <div className="error-msg">{error}</div>}
    </div>
  );
}
