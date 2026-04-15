import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import type { GameState, Player, RollResult, SkillType, Card, CardType } from 'shared/types';
import { INVESTIGATORS, ANCIENT_ONES } from 'shared/types';

interface GameStore {
  socket: Socket | null;
  gameState: GameState | null;
  playerId: string | null;
  isConnecting: boolean;
  error: string | null;
  selectedInvestigator: string | null;
  investigators: typeof INVESTIGATORS;
  ancientOnes: typeof ANCIENT_ONES;
  availableInvestigators: typeof INVESTIGATORS;

  connect: () => void;
  disconnect: () => void;
  createRoom: (playerName: string, ancientId?: string) => void;
  joinRoom: (roomId: string, playerName: string) => void;
  leaveRoom: () => void;
  selectInvestigator: (investigatorId: string) => void;
  startGame: () => void;
  rollDice: (diceCount: number, skill?: SkillType, difficulty?: number) => void;
  playCard: (cardId: string) => void;
  moveInvestigator: (location: string) => void;
  drawEncounter: () => void;
  drawCard: (cardType: CardType) => void;
  nextPhase: () => void;
  clearError: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  socket: null,
  gameState: null,
  playerId: null,
  isConnecting: false,
  error: null,
  selectedInvestigator: null,
  investigators: INVESTIGATORS,
  ancientOnes: ANCIENT_ONES,
  availableInvestigators: INVESTIGATORS,

  connect: () => {
    const state = get();
    if (state.socket?.connected) return;

    const socket = io(import.meta.env.VITE_BACKEND_URL || '/', {
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('Connected to server');
      set({ socket, isConnecting: false, playerId: socket.id });
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
      set({ socket: null, gameState: null });
    });

    socket.on('room-state', (gameState: GameState) => {
      const selectedIds = new Set(gameState.investigators.map((inv) => inv.investigator.id));
      set({
        gameState,
        availableInvestigators: INVESTIGATORS.filter((inv) => !selectedIds.has(inv.id)),
      });
    });

    socket.on('game-state-update', (update: Partial<GameState>) => {
      const current = get().gameState;
      if (current) {
        const newGs = { ...current, ...update } as GameState;
        const selectedIds = new Set(newGs.investigators.map((inv) => inv.investigator.id));
        set({
          gameState: newGs,
          availableInvestigators: INVESTIGATORS.filter((inv) => !selectedIds.has(inv.id)),
        });
      }
    });

    socket.on('player-joined', (player: Player) => {
      const current = get().gameState;
      if (current) {
        set({
          gameState: {
            ...current,
            players: [...current.players, player],
          } as GameState,
        });
      }
    });

    socket.on('player-left', (playerId: string) => {
      const current = get().gameState;
      if (current) {
        set({
          gameState: {
            ...current,
            players: current.players.filter((p: Player) => p.id !== playerId),
          } as GameState,
        });
      }
    });

    socket.on('dice-result', (result: RollResult) => {
      console.log('Dice result:', result);
    });

    socket.on('error', (error: string) => {
      set({ error });
    });

    socket.on('validation-error', ({ error }: { error: string }) => {
      set({ error });
    });

    socket.on('card-drawn', (card: Card) => {
      console.log('Card drawn:', card);
    });

    socket.on('game-over', ({ won, reason }: { won: boolean; reason: string }) => {
      set({ error: won ? `Победа! ${reason}` : `Поражение: ${reason}` });
    });

    set({ isConnecting: true });
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, gameState: null, playerId: null });
    }
  },

  createRoom: (playerName: string, ancientId = 'azathoth') => {
    const { socket } = get();
    if (socket) {
      socket.emit('create-room', { playerName, ancientId });
    }
  },

  joinRoom: (roomId: string, playerName: string) => {
    const { socket } = get();
    if (socket) {
      socket.emit('join-room', { roomId, playerName });
    }
  },

  leaveRoom: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('leave-room');
      set({ gameState: null, selectedInvestigator: null });
    }
  },

  selectInvestigator: (investigatorId: string) => {
    const { socket, playerId, gameState } = get();
    if (!socket || !playerId || !gameState) return;

    socket.emit('game-init', { investigatorId, playerName: '' });
    set({ selectedInvestigator: investigatorId });
  },

  startGame: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('start-game');
    }
  },

  rollDice: (diceCount: number, skill?: SkillType) => {
    const { socket, playerId } = get();
    if (socket && playerId) {
      socket.emit('roll-dice', { playerId, diceCount, skill });
    }
  },

  playCard: (cardId: string) => {
    const { socket, playerId } = get();
    if (socket && playerId) {
      socket.emit('play-card', { playerId, cardId });
    }
  },

  moveInvestigator: (location: string) => {
    const { socket, playerId } = get();
    if (socket && playerId) {
      socket.emit('move-investigator', { playerId, location });
    }
  },

  drawEncounter: () => {
    const { socket, playerId } = get();
    if (socket && playerId) {
      socket.emit('draw-encounter', { playerId });
    }
  },

  nextPhase: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('next-phase');
    }
  },

  drawCard: (cardType: CardType) => {
    const { socket, playerId } = get();
    if (socket && playerId) {
      socket.emit('draw-card', { playerId, cardType });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));