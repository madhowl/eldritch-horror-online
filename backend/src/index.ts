import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

interface Room {
  id: string;
  hostId: string;
  players: Map<string, { id: string; name: string; isHost: boolean }>;
  gameState: GameState | null;
  ancientId: string;
}

interface GameState {
  id: string;
  status: 'waiting' | 'starting' | 'playing' | 'finished';
  players: Array<{ id: string; name: string; isHost: boolean }>;
  currentPlayerIndex: number;
  currentPhase: string;
  round: number;
  ancientId: string;
}

const rooms = new Map<string, Room>();

function generateRoomId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('create-room', ({ playerName, ancientId = 'azathoth' }) => {
    const roomId = generateRoomId();
    const playerId = socket.id;
    
    const room: Room = {
      id: roomId,
      hostId: playerId,
      players: new Map([[playerId, { id: playerId, name: playerName, isHost: true }]]),
      gameState: null,
      ancientId,
    };

    rooms.set(roomId, room);
    socket.join(roomId);

    const gameState: GameState = {
      id: roomId,
      status: 'waiting',
      players: [{ id: playerId, name: playerName, isHost: true }],
      currentPlayerIndex: 0,
      currentPhase: 'mythos',
      round: 1,
      ancientId,
    };

    room.gameState = gameState;
    socket.emit('room-state', gameState);
    console.log(`Room created: ${roomId} by ${playerName}`);
  });

  socket.on('join-room', ({ roomId, playerName }) => {
    const room = rooms.get(roomId);
    if (!room) {
      socket.emit('error', 'Комната не найдена');
      return;
    }

    if (room.players.size >= 8) {
      socket.emit('error', 'Комната полна');
      return;
    }

    const playerId = socket.id;
    room.players.set(playerId, { id: playerId, name: playerName, isHost: false });
    socket.join(roomId);

    const playersArray = Array.from(room.players.values());
    const gameState: GameState = {
      id: roomId,
      status: room.gameState?.status || 'waiting',
      players: playersArray,
      currentPlayerIndex: 0,
      currentPhase: 'mythos',
      round: 1,
      ancientId: room.ancientId,
    };

    room.gameState = gameState;
    socket.emit('room-state', gameState);
    socket.to(roomId).emit('player-joined', { id: playerId, name: playerName, isHost: false });
    console.log(`Player ${playerName} joined room ${roomId}`);
  });

  socket.on('leave-room', () => {
    const roomId = Array.from(rooms.keys()).find((id) => {
      const room = rooms.get(id);
      return room?.players.has(socket.id);
    });

    if (roomId) {
      const room = rooms.get(roomId);
      if (room) {
        room.players.delete(socket.id);
        socket.to(roomId).emit('player-left', socket.id);

        if (room.players.size === 0) {
          rooms.delete(roomId);
        } else if (room.hostId === socket.id) {
          const newHost = room.players.keys().next().value;
          if (newHost) {
            room.hostId = newHost;
            const host = room.players.get(newHost);
            if (host) host.isHost = true;
          }
        }
        socket.leave(roomId);
      }
    }
  });

  socket.on('start-game', () => {
    const roomId = Array.from(rooms.keys()).find((id) => {
      const room = rooms.get(id);
      return room?.players.has(socket.id);
    });

    if (roomId) {
      const room = rooms.get(roomId);
      if (room && room.gameState) {
        room.gameState.status = 'playing';
        io.to(roomId).emit('game-state-update', { status: 'playing' });
        console.log(`Game started in room ${roomId}`);
      }
    }
  });

  socket.on('roll-dice', ({ playerId, diceCount, skill }) => {
    const dice = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1);
    const total = dice.reduce((a, b) => a + b, 0);
    
    socket.emit('dice-result', {
      dice,
      modifier: 0,
      total,
      passed: true,
    });
  });

  socket.on('next-phase', () => {
    const roomId = Array.from(rooms.keys()).find((id) => {
      const room = rooms.get(id);
      return room?.players.has(socket.id);
    });

    if (roomId) {
      const room = rooms.get(roomId);
      if (room && room.gameState) {
        const phases = ['mythos', 'encounter', 'upkeep', 'travel', 'action', 'ancient'];
        const currentIndex = phases.indexOf(room.gameState.currentPhase);
        const nextPhase = phases[(currentIndex + 1) % phases.length];
        
        if (nextPhase === 'mythos') {
          room.gameState.round++;
        }
        
        room.gameState.currentPhase = nextPhase;
        io.to(roomId).emit('game-state-update', { currentPhase: nextPhase, round: room.gameState.round });
      }
    }
  });

  socket.on('draw-encounter', ({ playerId }) => {
    console.log(`Player ${playerId} drew an encounter card`);
    // TODO: Draw from encounter deck and send to player
  });

  socket.on('move-investigator', ({ playerId, location }) => {
    console.log(`Player ${playerId} moved to ${location}`);
    // Broadcast move to all players in room
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    
    // Clean up player from rooms
    const roomId = Array.from(rooms.keys()).find((id) => {
      const room = rooms.get(id);
      return room?.players.has(socket.id);
    });

    if (roomId) {
      const room = rooms.get(roomId);
      if (room) {
        room.players.delete(socket.id);
        io.to(roomId).emit('player-left', socket.id);
        
        if (room.players.size === 0) {
          rooms.delete(roomId);
        }
      }
    }
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});