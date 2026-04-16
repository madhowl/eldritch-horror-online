import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import {
  validateCreateRoom,
  validateJoinRoom,
  validateStartGame,
  validateInvestigatorSelection,
  validateMove,
  validateRoll,
  validatePhaseChange,
} from './services/validationService';
import {
  initializeGameState,
  initializeInvestigator,
  dealStartingCards,
  nextPhase as advancePhase,
} from './services/gameInitService';
import { drawCard } from './services/deckService';
import { startCombat, combatRound } from './services/combatService';
import type { Room, RoomPlayer, GameState, SkillType, CardType, Player } from '../../shared/types';
import { ANCIENT_ONES, INVESTIGATORS, LOCATIONS } from '../../shared/types';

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

const rooms = new Map<string, Room>();

function generateRoomId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Привязка socket.id к данным игрока
const playerSessions = new Map<string, { roomId: string; playerId: string }>();

// Helper для безопасного доступа к gameState
function getGameState(room: Room): GameState {
  if (!room.gameState) throw new Error('Game state not initialized');
  return room.gameState;
}

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('create-room', ({ playerName, ancientId = 'azathoth' }) => {
    const validation = validateCreateRoom(playerName, ancientId);
    if (!validation.valid) {
      socket.emit('validation-error', { error: validation.error });
      return;
    }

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
    playerSessions.set(socket.id, { roomId, playerId });

    // Инициализация игрового состояния (статус waiting)
    const gameState: GameState = initializeGameState(roomId, ancientId, [
      { id: playerId, name: playerName, investigatorId: '', isHost: true },
    ]);
    gameState.status = 'waiting';
    room.gameState = gameState;

    socket.emit('room-state', gameState);
    console.log(`Room created: ${roomId} by ${playerName}`);
  });

  socket.on('join-room', ({ roomId, playerName }) => {
    const room = rooms.get(roomId);
    const validation = validateJoinRoom(room, playerName);
    if (!validation.valid) {
      socket.emit('validation-error', { error: validation.error });
      return;
    }

    if (!room) return; // уже проверено, но TypeScript не знает

    const playerId = socket.id;
    room.players.set(playerId, { id: playerId, name: playerName, isHost: false });
    socket.join(roomId);
    playerSessions.set(socket.id, { roomId, playerId });

    const playersArray = Array.from(room.players.values());
    const newPlayer: Player = { id: playerId, name: playerName, investigatorId: '', isHost: false };
    const gameState: GameState = {
      ...room.gameState!,
      players: [...room.gameState!.players, newPlayer],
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
    const session = playerSessions.get(socket.id);
    if (!session) return;

    const room = rooms.get(session.roomId);
    if (!room || !room.gameState) return;

    const validation = validateStartGame(room, socket.id);
    if (!validation.valid) {
      socket.emit('validation-error', { error: validation.error });
      return;
    }

    // Раздача стартовых карт и запуск
    room.gameState = dealStartingCards(room.gameState);
    io.to(session.roomId).emit('game-state-update', { status: 'playing' });
    io.to(session.roomId).emit('room-state', room.gameState);
    console.log(`Game started in room ${session.roomId}`);
  });

  socket.on('roll-dice', ({ playerId, diceCount, skill, difficulty = 4 }) => {
    const session = playerSessions.get(socket.id);
    if (!session) return;
    const room = rooms.get(session.roomId);
    if (!room) return;

    const validation = validateRoll(getGameState(room), playerId, skill, difficulty);
    if (!validation.valid) {
      socket.emit('validation-error', { error: validation.error });
      return;
    }

    const gs = getGameState(room);
    const dice = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1);
    const total = dice.reduce((a, b) => a + b, 0);
    const passed = total >= difficulty;

    const result = {
      dice,
      modifier: 0,
      total,
      passed,
      skill: skill as SkillType,
      difficulty,
    };

    socket.emit('dice-result', result);
    io.to(session.roomId).emit('game-state-update', { lastDiceResult: result });
  });

  socket.on('next-phase', () => {
    const session = playerSessions.get(socket.id);
    if (!session) return;
    const room = rooms.get(session.roomId);
    if (!room) return;

    const gs = getGameState(room);
    const validation = validatePhaseChange(gs, socket.id);
    if (!validation.valid) {
      socket.emit('validation-error', { error: validation.error });
      return;
    }

    room.gameState = advancePhase(gs);
    const newGs = getGameState(room);
    io.to(session.roomId).emit('game-state-update', {
      currentPhase: newGs.currentPhase,
      round: newGs.round,
      currentMythosCard: newGs.currentMythosCard,
      doom: newGs.doom,
      won: newGs.won,
      lost: newGs.lost,
      status: newGs.status,
    });

    if (newGs.won || newGs.lost) {
      io.to(session.roomId).emit('game-over', {
        won: newGs.won,
        reason: newGs.lost ? 'Doom достиг предела' : 'Все мифосы разыграны',
      });
    }
  });

  socket.on('draw-encounter', ({ playerId }) => {
    const session = playerSessions.get(socket.id);
    if (!session) return;
    const room = rooms.get(session.roomId);
    if (!room) return;

    const gs = getGameState(room);
    const investigator = gs.investigators.find((inv: { playerId: string }) => inv.playerId === playerId);
    if (!investigator) {
      socket.emit('validation-error', { error: 'Исследователь не найден' });
      return;
    }

    const card = drawCard(gs.decks.encounter);
    if (card) {
      investigator.hand.push(card);
      socket.emit('card-drawn', card);
      io.to(session.roomId).emit('game-state-update', { investigators: gs.investigators });
    }
  });

  socket.on('move-investigator', ({ playerId, location }) => {
    const session = playerSessions.get(socket.id);
    if (!session) return;
    const room = rooms.get(session.roomId);
    if (!room) return;

    const gs = getGameState(room);
    const validation = validateMove(gs, playerId, location);
    if (!validation.valid) {
      socket.emit('validation-error', { error: validation.error });
      return;
    }

    const investigator = gs.investigators.find((inv: { playerId: string }) => inv.playerId === playerId);
    if (investigator) {
      investigator.location = location;
      io.to(session.roomId).emit('game-state-update', { investigators: gs.investigators });
      console.log(`Player ${playerId} moved to ${location}`);
    }
  });

  socket.on('game-init', ({ investigatorId, playerName }) => {
    const session = playerSessions.get(socket.id);
    if (!session) return;
    const room = rooms.get(session.roomId);
    if (!room) return;

    const gs = getGameState(room);
    const validation = validateInvestigatorSelection(gs, socket.id, investigatorId);
    if (!validation.valid) {
      socket.emit('validation-error', { error: validation.error });
      return;
    }

    room.gameState = initializeInvestigator(gs, socket.id, investigatorId);
    io.to(session.roomId).emit('game-state-update', { investigators: getGameState(room).investigators });
    console.log(`Player ${playerName} selected investigator ${investigatorId}`);
  });

  // Боевая система
  socket.on('start-combat', ({ playerId, monsterId }) => {
    const session = playerSessions.get(socket.id);
    if (!session) return;
    const room = rooms.get(session.roomId);
    if (!room) return;

    try {
      const gs = getGameState(room);
      const { combatState } = startCombat(gs, playerId, monsterId);
      
      socket.emit('combat-result', combatState);
      io.to(session.roomId).emit('game-state-update', { combatState });
      console.log(`Combat started: ${playerId} vs ${monsterId}`);
    } catch (error) {
      socket.emit('validation-error', { error: error instanceof Error ? error.message : 'Combat start failed' });
    }
  });

  socket.on('combat-action', ({ playerId, action, itemId }) => {
    const session = playerSessions.get(socket.id);
    if (!session) return;
    const room = rooms.get(session.roomId);
    if (!room || !room.gameState?.combatState) return;

    try {
      const gs = getGameState(room);
      const combatState = gs.combatState;
      if (!combatState) throw new Error('Combat state not found');
      
      const result = combatRound(combatState, gs, playerId, action, itemId);
      
      room.gameState = result.gameState;
      room.gameState.combatState = result.combatState;
      
      socket.emit('combat-result', result.combatState);
      io.to(session.roomId).emit('game-state-update', { 
        combatState: result.combatState,
        investigators: result.gameState.investigators,
        monsters: result.gameState.monsters,
      });
      
      console.log(`Combat action: ${playerId} performed ${action}, damage: ${result.damageDealt}, horror: ${result.horrorDealt}`);
    } catch (error) {
      socket.emit('validation-error', { error: error instanceof Error ? error.message : 'Combat action failed' });
    }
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