import type { GameState, Room, Player, ActiveInvestigator, Location, ValidationResult, SkillType } from 'shared/types';
import { LOCATIONS, INVESTIGATORS, ANCIENT_ONES } from 'shared/types';

const MAX_PLAYERS = 8;
const MIN_PLAYERS_TO_START = 1;

// Валидация создания комнаты
export function validateCreateRoom(playerName: string, ancientId: string): ValidationResult {
  if (!playerName || playerName.trim().length === 0) {
    return { valid: false, error: 'Имя игрока не может быть пустым' };
  }
  if (playerName.length > 30) {
    return { valid: false, error: 'Имя игрока слишком длинное (макс. 30 символов)' };
  }
  if (!ANCIENT_ONES.find((a) => a.id === ancientId)) {
    return { valid: false, error: 'Неизвестный Древний' };
  }
  return { valid: true };
}

// Валидация присоединения к комнате
export function validateJoinRoom(room: Room | undefined, playerName: string): ValidationResult {
  if (!room) {
    return { valid: false, error: 'Комната не найдена' };
  }
  if (room.players.size >= MAX_PLAYERS) {
    return { valid: false, error: 'Комната полна (макс. 8 игроков)' };
  }
  if (room.gameState?.status === 'playing') {
    return { valid: false, error: 'Игра уже началась' };
  }
  if (!playerName || playerName.trim().length === 0) {
    return { valid: false, error: 'Имя игрока не может быть пустым' };
  }
  // Проверка на дубликат имени
  const existingPlayer = Array.from(room.players.values()).find(
    (p) => p.name.toLowerCase() === playerName.toLowerCase()
  );
  if (existingPlayer) {
    return { valid: false, error: 'Игрок с таким именем уже в комнате' };
  }
  return { valid: true };
}

// Валидация начала игры
export function validateStartGame(room: Room, requestingPlayerId: string): ValidationResult {
  const player = room.players.get(requestingPlayerId);
  if (!player) {
    return { valid: false, error: 'Игрок не найден в комнате' };
  }
  if (!player.isHost) {
    return { valid: false, error: 'Только хост может начать игру' };
  }
  if (room.players.size < MIN_PLAYERS_TO_START) {
    return { valid: false, error: 'Недостаточно игроков для начала игры' };
  }
  // Проверка, что все игроки выбрали исследователя
  if (room.gameState) {
    const investigatorsCount = room.gameState.investigators.length;
    const playersCount = room.players.size;
    if (investigatorsCount < playersCount) {
      return { valid: false, error: 'Не все игроки выбрали исследователя' };
    }
  }
  return { valid: true };
}

// Валидация выбора исследователя
export function validateInvestigatorSelection(
  gameState: GameState,
  playerId: string,
  investigatorId: string
): ValidationResult {
  // Проверка, что игрок в игре
  const player = gameState.players.find((p) => p.id === playerId);
  if (!player) {
    return { valid: false, error: 'Игрок не найден' };
  }
  // Проверка, что исследователь существует
  const investigator = INVESTIGATORS.find((i) => i.id === investigatorId);
  if (!investigator) {
    return { valid: false, error: 'Неизвестный исследователь' };
  }
  // Проверка, что исследователь ещё не выбран
  const alreadySelected = gameState.investigators.find(
    (inv) => inv.investigator.id === investigatorId
  );
  if (alreadySelected) {
    return { valid: false, error: 'Этот исследователь уже выбран' };
  }
  // Проверка уникальности
  if (investigator.uniqueCard) {
    const uniqueInvestigators = gameState.investigators.filter(
      (inv) => inv.investigator.uniqueCard
    ).length;
    if (uniqueInvestigators >= 1) {
      return { valid: false, error: 'Уникальный исследователь уже выбран' };
    }
  }
  return { valid: true };
}

// Валидация перемещения
export function validateMove(
  gameState: GameState,
  playerId: string,
  targetLocationId: string
): ValidationResult {
  const investigator = gameState.investigators.find((inv) => inv.playerId === playerId);
  if (!investigator) {
    return { valid: false, error: 'Исследователь не найден' };
  }
  if (investigator.disabled || investigator.resigned) {
    return { valid: false, error: 'Исследователь не может двигаться' };
  }
  // Проверка, что локация существует
  const targetLocation = LOCATIONS.find((l) => l.id === targetLocationId);
  if (!targetLocation) {
    return { valid: false, error: 'Локация не найдена' };
  }
  // Проверка, что локация соединена с текущей
  const currentLocation = LOCATIONS.find((l) => l.id === investigator.location);
  if (!currentLocation) {
    return { valid: false, error: 'Текущая локация не найдена' };
  }
  if (!currentLocation.connections.includes(targetLocationId)) {
    return { valid: false, error: 'Локация не соединена с текущей' };
  }
  return { valid: true };
}

// Валидация броска кубов
export function validateRoll(
  gameState: GameState,
  playerId: string,
  skill?: SkillType,
  difficulty?: number
): ValidationResult {
  const investigator = gameState.investigators.find((inv) => inv.playerId === playerId);
  if (!investigator) {
    return { valid: false, error: 'Исследователь не найден' };
  }
  if (skill) {
    const validSkills: SkillType[] = ['willpower', 'influence', 'observation', 'strength', 'sneak', 'luck'];
    if (!validSkills.includes(skill)) {
      return { valid: false, error: 'Неизвестный навык' };
    }
  }
  if (difficulty !== undefined && difficulty < 1) {
    return { valid: false, error: 'Сложность должна быть больше 0' };
  }
  return { valid: true };
}

// Валидация хода (чей ли сейчас ход)
export function validateCurrentTurn(gameState: GameState, playerId: string): ValidationResult {
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  if (!currentPlayer) {
    return { valid: false, error: 'Не определён текущий игрок' };
  }
  if (currentPlayer.id !== playerId) {
    return { valid: false, error: 'Сейчас не ваш ход' };
  }
  return { valid: true };
}

// Валидация фазы игры
export function validatePhaseChange(gameState: GameState, requestingPlayerId: string): ValidationResult {
  const player = gameState.players.find((p) => p.id === requestingPlayerId);
  if (!player) {
    return { valid: false, error: 'Игрок не найден' };
  }
  if (gameState.status !== 'playing') {
    return { valid: false, error: 'Игра не начата' };
  }
  return { valid: true };
}

// Получить соединённые локации
export function getConnectedLocations(locationId: string): Location[] {
  const location = LOCATIONS.find((l) => l.id === locationId);
  if (!location) return [];
  return location.connections
    .map((id) => LOCATIONS.find((l) => l.id === id))
    .filter((l): l is Location => l !== undefined);
}

// Получить доступных исследователей для выбора
export function getAvailableInvestigators(gameState: GameState): typeof INVESTIGATORS {
  const selectedIds = new Set(gameState.investigators.map((inv) => inv.investigator.id));
  return INVESTIGATORS.filter((inv) => !selectedIds.has(inv.id));
}
