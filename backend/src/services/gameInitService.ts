import type {
  GameState,
  Player,
  ActiveInvestigator,
  DeckConfig,
  Investigator,
  AncientOne,
  Card,
  Location,
  MythosCard,
  SpellCard,
  ContactCard,
  AssetCard,
} from '../../../shared/types';
import { INVESTIGATORS, ANCIENT_ONES, LOCATIONS } from '../../../shared/types';
import { createInitialDecks, drawCard } from './deckService';

// Инициализация игрового состояния
export function initializeGameState(
  roomId: string,
  ancientId: string,
  players: Player[]
): GameState {
  const ancient = ANCIENT_ONES.find((a) => a.id === ancientId) ?? ANCIENT_ONES[0];
  const decks = createInitialDecks(ancientId);

  return {
    id: roomId,
    status: 'starting',
    players,
    currentPlayerIndex: 0,
    currentPhase: 'mythos',
    round: 1,
    ancientId,
    ancient,
    decks,
    board: {
      locations: LOCATIONS,
    },
    investigators: [],
    portals: [],
    monsters: [],
    clues: 0,
    doom: 0,
    doomTrack: ancient.doomTrack,
    won: false,
    lost: false,
  };
}

// Инициализация исследователя для игрока
export function initializeInvestigator(
  gameState: GameState,
  playerId: string,
  investigatorId: string
): GameState {
  const investigator = INVESTIGATORS.find((i) => i.id === investigatorId);
  if (!investigator) {
    throw new Error(`Investigator ${investigatorId} not found`);
  }

  // Удаляем предыдущего исследователя этого игрока
  const filteredInvestigators = gameState.investigators.filter(
    (inv) => inv.playerId !== playerId
  );

  // Стартовая рука: 2 ассета + 1 условие
  const hand: Card[] = [];
  const startingAssets = drawStartingAssets(gameState.decks);
  hand.push(...startingAssets);

  const investigatorObj: ActiveInvestigator = {
    playerId,
    investigator,
    location: investigator.startingLocation,
    sanity: investigator.maxSanity,
    stamina: investigator.maxStamina,
    hand,
    possessions: [],
    spells: [],
    conditions: [],
    clues: 0,
    money: 1,
    disabled: false,
    resigned: false,
    exhausted: false,
  };

  return {
    ...gameState,
    investigators: [...filteredInvestigators, investigatorObj],
  };
}

// Раздача стартовых ассетов
function drawStartingAssets(decks: DeckConfig): Card[] {
  const cards: Card[] = [];
  for (let i = 0; i < 2; i++) {
    const card = drawCard(decks.asset) as AssetCard | null;
    if (card) cards.push(card);
  }
  return cards;
}

// Раздача стартовой руки при начале игры
export function dealStartingCards(gameState: GameState): GameState {
  const updatedInvestigators = gameState.investigators.map((investigator) => {
    const additionalCards: Card[] = [];
    const spell = drawCard(gameState.decks.spell) as SpellCard | null;
    if (spell) additionalCards.push(spell);
    const contact = drawCard(gameState.decks.contact) as ContactCard | null;
    if (contact) additionalCards.push(contact);
    return {
      ...investigator,
      hand: [...investigator.hand, ...additionalCards],
    };
  });

  // Разыгрываем первую карту мифоса
  const mythosCard = drawCard(gameState.decks.mythos) as MythosCard | null;
  let doom = gameState.doom;
  if (mythosCard?.doom) doom += mythosCard.doom;

  return {
    ...gameState,
    investigators: updatedInvestigators,
    status: 'playing',
    currentPhase: 'mythos',
    round: 1,
    currentMythosCard: mythosCard || undefined,
    doom,
  };
}

// Начало фазы мифоса
export function startMythosPhase(gameState: GameState): GameState {
  // Розыгрыш карты мифоса
  const mythosCard = drawCard(gameState.decks.mythos) as MythosCard | null;

  if (!mythosCard) {
    // Колода пуста - перемешиваем сброс
    return {
      ...gameState,
      currentMythosCard: undefined,
    };
  }

  // Применение эффектов карты мифоса
  let updatedDoom = gameState.doom;
  if (mythosCard.doom) {
    updatedDoom += mythosCard.doom;
  }

  return {
    ...gameState,
    currentMythosCard: mythosCard,
    doom: updatedDoom,
  };
}

// Проверка условий победы/поражения
export function checkWinConditions(gameState: GameState): GameState {
  const { doom, doomTrack, clues } = gameState;

  // Поражение: Doom достиг дорожки Doom
  if (doom >= doomTrack) {
    return {
      ...gameState,
      lost: true,
      status: 'finished',
    };
  }

  // Проверка, все ли исследователи погибли
  const activeInvestigators = gameState.investigators.filter(
    (inv) => !inv.resigned && !inv.disabled
  );
  if (activeInvestigators.length === 0 && gameState.investigators.length > 0) {
    return {
      ...gameState,
      lost: true,
      status: 'finished',
    };
  }

  // Победа: все мифосы разыграны и нет слухов
  if (gameState.decks.mythos.cards.length === 0 &&
      gameState.decks.mythos.discard.length === 0 &&
      !gameState.currentRumor) {
    return {
      ...gameState,
      won: true,
      status: 'finished',
    };
  }

  return gameState;
}

// Переход к следующему игроку
export function nextPlayerTurn(gameState: GameState): GameState {
  const nextIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
  return {
    ...gameState,
    currentPlayerIndex: nextIndex,
  };
}

// Переход к следующей фазе
export function nextPhase(gameState: GameState): GameState {
  const phases = ['mythos', 'encounter', 'upkeep', 'travel', 'action', 'ancient'] as const;
  const currentIndex = phases.indexOf(gameState.currentPhase as typeof phases[number]);
  const nextPhaseIndex = (currentIndex + 1) % phases.length;
  const nextPhase = phases[nextPhaseIndex];

  let updated = {
    ...gameState,
    currentPhase: nextPhase,
  };

  // Если новая фаза - мифос, увеличиваем раунд
  if (nextPhase === 'mythos') {
    updated = {
      ...updated,
      round: gameState.round + 1,
    };
    updated = startMythosPhase(updated);
  }

  // Проверка условий победы/поражения после смены фазы
  updated = checkWinConditions(updated);

  return updated;
}

// Получение исследователя по ID игрока
export function getInvestigatorByPlayerId(
  gameState: GameState,
  playerId: string
): ActiveInvestigator | undefined {
  return gameState.investigators.find((inv) => inv.playerId === playerId);
}

// Получение локации по ID
export function getLocationById(locationId: string): Location | undefined {
  return LOCATIONS.find((l) => l.id === locationId);
}

// Получение Древнего по ID
export function getAncientById(ancientId: string): AncientOne | undefined {
  return ANCIENT_ONES.find((a) => a.id === ancientId);
}

// Получение исследователя по ID
export function getInvestigatorById(investigatorId: string): Investigator | undefined {
  return INVESTIGATORS.find((i) => i.id === investigatorId);
}
