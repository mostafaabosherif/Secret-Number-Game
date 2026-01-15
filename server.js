import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, 'dist')));

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

// Game State Storage
const games = {};

// Helper to calculate Bulls and Cows
function calculateFeedback(secret, guess) {
    let bulls = 0;
    let cows = 0;
    const secretArr = secret.split('');
    const guessArr = guess.split('');
    
    const secretFreq = {};
    const guessFreq = {};
  
    // Bulls
    for (let i = 0; i < secretArr.length; i++) {
      if (secretArr[i] === guessArr[i]) {
        bulls++;
      } else {
        secretFreq[secretArr[i]] = (secretFreq[secretArr[i]] || 0) + 1;
        guessFreq[guessArr[i]] = (guessFreq[guessArr[i]] || 0) + 1;
      }
    }
  
    // Cows
    for (const digit in guessFreq) {
      if (secretFreq[digit]) {
        cows += Math.min(guessFreq[digit], secretFreq[digit]);
      }
    }
    return { bulls, cows };
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // --- LOBBY EVENTS ---

  socket.on('create_room', ({ playerName }) => {
    const roomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    games[roomCode] = {
      players: [{ id: socket.id, name: playerName, isHost: true }],
      config: { difficulty: 4 }, // Default
      status: 'LOBBY',
      turnIndex: 0,
      history: []
    };
    
    socket.join(roomCode);
    socket.emit('room_joined', { roomCode, isHost: true, playerId: socket.id });
    io.to(roomCode).emit('update_game_state', games[roomCode]);
    console.log(`Room ${roomCode} created by ${playerName}`);
  });

  socket.on('join_room', ({ roomCode, playerName }) => {
    const room = games[roomCode];
    if (!room) {
      socket.emit('error_message', 'Room not found.');
      return;
    }
    if (room.status !== 'LOBBY') {
      socket.emit('error_message', 'Game already started.');
      return;
    }
    if (room.players.length >= 4) {
        socket.emit('error_message', 'Room is full.');
        return;
    }

    room.players.push({ id: socket.id, name: playerName, isHost: false });
    socket.join(roomCode);
    
    socket.emit('room_joined', { roomCode, isHost: false, playerId: socket.id });
    io.to(roomCode).emit('update_game_state', room);
    console.log(`${playerName} joined ${roomCode}`);
  });

  socket.on('update_config', ({ roomCode, difficulty }) => {
    const room = games[roomCode];
    if (room) {
        room.config.difficulty = difficulty;
        io.to(roomCode).emit('update_game_state', room);
    }
  });

  socket.on('start_game', ({ roomCode }) => {
    const room = games[roomCode];
    if (room && room.players.length >= 2) {
      room.status = 'SECRET_ENTRY';
      io.to(roomCode).emit('update_game_state', room);
    }
  });

  // --- GAMEPLAY EVENTS ---

  socket.on('submit_secret', ({ roomCode, secret }) => {
    const room = games[roomCode];
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (player) {
        player.secret = secret;
        
        // Check if all players have secrets
        const allReady = room.players.every(p => p.secret);
        if (allReady) {
            room.status = 'PLAY';
        }
        
        io.to(roomCode).emit('update_game_state', room);
    }
  });

  socket.on('submit_guess', ({ roomCode, guess, targetPlayerId }) => {
    const room = games[roomCode];
    if (!room) return;

    // Validate Turn
    const currentPlayer = room.players[room.turnIndex];
    if (currentPlayer.id !== socket.id) return;

    const targetPlayer = room.players.find(p => p.id === targetPlayerId);
    if (!targetPlayer) return;

    const feedback = calculateFeedback(targetPlayer.secret, guess);

    // Add to history
    room.history.unshift({
        guesser: currentPlayer.name,
        target: targetPlayer.name,
        guess: guess,
        bulls: feedback.bulls,
        cows: feedback.cows,
        timestamp: Date.now()
    });

    // Win Check
    if (feedback.bulls === Number(room.config.difficulty)) {
        room.status = 'GAME_OVER';
        room.winner = currentPlayer.name;
    } else {
        // Next Turn
        room.turnIndex = (room.turnIndex + 1) % room.players.length;
    }

    io.to(roomCode).emit('update_game_state', room);
  });

  socket.on('play_again', ({ roomCode }) => {
      const room = games[roomCode];
      if (room) {
          // Reset game state but keep players
          room.status = 'LOBBY';
          room.turnIndex = 0;
          room.history = [];
          room.winner = null;
          room.players.forEach(p => delete p.secret);
          io.to(roomCode).emit('update_game_state', room);
      }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    for (const code in games) {
        const room = games[code];
        const playerIndex = room.players.findIndex(p => p.id === socket.id);
        if (playerIndex !== -1) {
            room.players.splice(playerIndex, 1);
            if (room.players.length === 0) {
                delete games[code];
            } else {
                io.to(code).emit('update_game_state', room);
            }
            break;
        }
    }
  });
});

// Handle React routing, return all requests to React app
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
