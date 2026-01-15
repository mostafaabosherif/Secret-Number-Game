import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Lobby from './components/Lobby';
import SecretEntry from './components/SecretEntry';
import GameBoard from './components/GameBoard';
import GameOver from './components/GameOver';
import './index.css';

// Initialize socket connection
// Automatically connects to the same origin in production, or localhost:3001 in dev
const socketUrl = import.meta.env.PROD ? undefined : 'http://localhost:3001';
const socket = io(socketUrl);

function App() {
  const [gameState, setGameState] = useState(null); // The full game object from server
  const [playerId, setPlayerId] = useState(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    socket.on('connect', () => {
        console.log('Connected to server', socket.id);
        setPlayerId(socket.id);
    });

    socket.on('update_game_state', (state) => {
        console.log('Game state updated:', state);
        setGameState(state);
        setError('');
        setInfo('');
    });

    socket.on('error_message', (msg) => {
        setError(msg);
        setTimeout(() => setError(''), 3000);
    });

    socket.on('room_joined', ({ playerId: joinedId }) => {
       if (joinedId === socket.id) {
           // We successfully joined
       }
    });

    return () => {
        socket.off('connect');
        socket.off('update_game_state');
        socket.off('error_message');
        socket.off('room_joined');
    };
  }, []);

  const handleStartGame = () => {
      if (gameState && gameState.status === 'LOBBY') {
          socket.emit('start_game', { roomCode: getRoomCode() });
      }
  };

  const handleUpdateDifficulty = (diff) => {
       if (gameState) {
           socket.emit('update_config', { roomCode: getRoomCode(), difficulty: diff });
       }
  };

  const handeSecretConfirm = (secret) => {
      socket.emit('submit_secret', { roomCode: getRoomCode(), secret });
      setInfo('Waiting for other players...');
  };

  const handlePlayAgain = () => {
      socket.emit('play_again', { roomCode: getRoomCode() });
  };

  // Helper to find the room code (since we don't store "myRoomCode" directly, we infer from game state)
  // Actually, we should store roomCode if we want to be safe, but since client receives the whole state, we can scan `games`? 
  // Wait, the client only receives ONE game object in `update_game_state`.
  // Wait, the server sends `games[roomCode]`. So `gameState` IS the room object.
  // We need the room code. It wasn't in the update payload in `server.js`. Let's fix that wrapper or just assume we know it?
  // Let's rely on finding our player in the state or just storing it in a ref/state.
  
  // Actually, in `server.js`: `io.to(roomCode).emit('update_game_state', games[roomCode]);`
  // The state object doesn't strictly contain the roomCode.
  // Use a heuristic or store it.
  const [joinedRoomCode, setJoinedRoomCode] = useState(null);
  
  useEffect(() => {
     socket.on('room_joined', ({ roomCode }) => {
         setJoinedRoomCode(roomCode);
     });
     return () => socket.off('room_joined');
  }, []);

  const getRoomCode = () => joinedRoomCode;

  if (!gameState) {
      return (
        <div className="app-container">
            <header><h1>Secret Code</h1></header>
            <main>
                <Lobby socket={socket} onInfo={setInfo} />
                {info && <p className="info-msg">{info}</p>}
                {error && <div className="error-msg">{error}</div>}
            </main>
        </div>
      );
  }

  // --- RENDER BASED ON STATUS ---

  const me = gameState.players.find(p => p.id === playerId) || {};
  const isHost = me.isHost;

  return (
    <div className="app-container">
      <header>
        <h1>Secret Code</h1>
        <div className="room-badge">Room: {getRoomCode()}</div>
      </header>
      
      <main>
        {gameState.status === 'LOBBY' && (
            <div className="lobby-container fade-in">
                <div className="room-info">
                    <p>Share this code with friends:</p>
                    <div className="room-code-display">{getRoomCode()}</div>
                </div>

                <h3>Players ({gameState.players.length}/4)</h3>
                <ul className="player-list">
                    {gameState.players.map(p => (
                        <li key={p.id}>
                            {p.name} {p.isHost && '👑'} {p.id === playerId && '(You)'}
                        </li>
                    ))}
                </ul>

                {isHost && (
                    <div className="host-controls">
                        <div className="form-group">
                           <label>Difficulty: </label>
                           <div className="difficulty-selector">
                                {[4, 5, 6, 7].map(num => (
                                    <button 
                                        key={num}
                                        className={`btn-choice ${gameState.config.difficulty === num ? 'active' : ''}`}
                                        onClick={() => handleUpdateDifficulty(num)}
                                    >{num}</button>
                                ))}
                           </div>
                        </div>
                        <button 
                            className="btn-primary" 
                            onClick={handleStartGame}
                            disabled={gameState.players.length < 2}
                        >
                            Start Game
                        </button>
                    </div>
                )}
                {!isHost && <p className="subtitle">Waiting for host to start...</p>}
            </div>
        )}

        {gameState.status === 'SECRET_ENTRY' && (
           <>
             {!me.secret ? (
                 <SecretEntry 
                    playerName={me.name}
                    difficulty={gameState.config.difficulty}
                    onConfirm={handeSecretConfirm}
                 />
             ) : (
                 <div className="waiting-screen fade-in">
                     <h2>Secret Set! 🔒</h2>
                     <p>Waiting for other players...</p>
                 </div>
             )}
           </>
        )}

        {gameState.status === 'PLAY' && (
            <GameBoard 
                socket={socket}
                roomCode={getRoomCode()}
                gameState={gameState}
                myPlayerId={socket.id}
            />
        )}

        {gameState.status === 'GAME_OVER' && (
            <GameOver 
                winner={gameState.winner}
                players={gameState.players}
                onPlayAgain={isHost ? handlePlayAgain : undefined}
            />
        )}
      </main>
    </div>
  );
}

export default App;
