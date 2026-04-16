// Типы игроков и обследователей
export interface Player {
  id: string;
  name: string;
  investigatorId: string;
  isHost: boolean;
}

// Комната (серверная структура)
export interface RoomPlayer {
  id: string;
  name: string;
  isHost: boolean;
}

export interface Room {
  id: string;
  hostId: string;
  players: Map<string, RoomPlayer>;
  gameState: GameState | null;
  ancientId: string;
}

export interface Investigator {
  id: string;
  name: string;
  uniqueCard: boolean;
  stats: {
    willpower: number;
    influence: number;
    observation: number;
    strength: number;
    sneak: number;
    luck: number;
  };
  maxSanity: number;
  maxStamina: number;
  startingLocation: string;
  abilities: string[];
}

// Доступные исследователи
export const INVESTIGATORS: Investigator[] = [
  { id: 'agatha', name: 'Агата Крэнстон', uniqueCard: true, stats: { willpower: 3, influence: 3, observation: 2, strength: 1, sneak: 2, luck: 2 }, maxSanity: 8, maxStamina: 5, startingLocation: 'arkham', abilities: ['elder_sign_bonus'] },
  { id: 'ashcan', name: 'Эшкан Пит', uniqueCard: true, stats: { willpower: 2, influence: 1, observation: 2, strength: 2, sneak: 3, luck: 3 }, maxSanity: 7, maxStamina: 6, startingLocation: 'arkham', abilities: ['dog_companion'] },
  { id: 'daisy', name: 'Дейзи Уокер', uniqueCard: true, stats: { willpower: 4, influence: 2, observation: 3, strength: 1, sneak: 1, luck: 2 }, maxSanity: 9, maxStamina: 4, startingLocation: 'arkham', abilities: ['library_access'] },
  { id: 'gloria', name: 'Глория Голдберг', uniqueCard: true, stats: { willpower: 2, influence: 3, observation: 2, strength: 2, sneak: 2, luck: 2 }, maxSanity: 7, maxStamina: 6, startingLocation: 'arkham', abilities: ['author_bonus'] },
  { id: 'jim', name: 'Дим Кули', uniqueCard: true, stats: { willpower: 2, influence: 1, observation: 2, strength: 3, sneak: 2, luck: 3 }, maxSanity: 7, maxStamina: 7, startingLocation: 'arkham', abilities: ['detective_bonus'] },
  { id: 'mohammed', name: 'Мохаммед Эбед', uniqueCard: true, stats: { willpower: 2, influence: 2, observation: 3, strength: 2, sneak: 2, luck: 2 }, maxSanity: 7, maxStamina: 6, startingLocation: 'cairo', abilities: ['desert_survival'] },
  { id: 'sister_mary', name: 'Сестра Мэри', uniqueCard: true, stats: { willpower: 4, influence: 3, observation: 1, strength: 1, sneak: 1, luck: 3 }, maxSanity: 8, maxStamina: 5, startingLocation: 'arkham', abilities: ['faith'] },
  { id: 'vincent', name: 'Винсин Ли', uniqueCard: true, stats: { willpower: 3, influence: 1, observation: 2, strength: 3, sneak: 2, luck: 2 }, maxSanity: 6, maxStamina: 8, startingLocation: 'shanghai', abilities: ['martial_arts'] },
];

// Древние
export interface AncientOne {
  id: string;
  name: string;
  doomTrack: number;
  awakenRating: number;
  combatRating: number;
  horrorRating: number;
  abilities: string[];
  description: string;
}

export const ANCIENT_ONES: AncientOne[] = [
  { id: 'azathoth', name: 'Азатот', doomTrack: 13, awakenRating: 30, combatRating: -3, horrorRating: 5, abilities: ['sleeping'], description: 'Слепой безумный бог' },
  { id: 'cthulhu', name: 'Ктулху', doomTrack: 10, awakenRating: 26, combatRating: -4, horrorRating: 6, abilities: ['rising', 'dreams'], description: 'Великий спящий' },
  { id: 'hastur', name: 'Хастур', doomTrack: 10, awakenRating: 28, combatRating: -4, horrorRating: 5, abilities: ['rising', 'madness'], description: 'Неименуемый' },
  { id: 'nyarlathotep', name: 'Ньярлатотеп', doomTrack: 12, awakenRating: 28, combatRating: -3, horrorRating: 4, abilities: ['chaos', 'masks'], description: 'Ползучий хаос' },
  { id: 'shub', name: 'Шуб-Ниггурат', doomTrack: 14, awakenRating: 30, combatRating: -3, horrorRating: 4, abilities: ['fertility', 'offspring'], description: 'Чёрный козёл лесов' },
  { id: 'yig', name: 'Йиг', doomTrack: 10, awakenRating: 20, combatRating: -2, horrorRating: 4, abilities: ['curse'], description: 'Отец змей' },
  { id: 'yog', name: 'Йог-Сотот', doomTrack: 12, awakenRating: 30, combatRating: -5, horrorRating: 5, abilities: ['gate_key'], description: 'Врата и ключ' },
];

// Типы карт
export interface Card {
  id: string;
  type: CardType;
  name: string;
  description: string;
}

export type CardType =
  | 'encounter'
  | 'mythos'
  | 'ancient'
  | 'asset'
  | 'spell'
  | 'condition'
  | 'unique-asset'
  | 'character'
  | 'contact'
  | 'event'
  | 'rumor'
  | 'research';

export interface EncounterCard extends Card {
  type: 'encounter';
  location: string;
  tests: Test[];
  flavorText: string;
}

export interface MythosCard extends Card {
  type: 'mythos';
  mythosEffect: string;
  resolved?: boolean;
  doom?: number;
  spawnLocation?: string;
}

export interface AssetCard extends Card {
  type: 'asset';
  cost?: number;
  bonuses: Partial<Record<SkillType, number>>;
  hands: 0 | 1 | 2;
  assetStats?: {
    skill?: string;
    modifier?: number;
    price?: number;
  };
}

export interface SpellCard extends Card {
  type: 'spell';
  sanityCost: number;
  staminaCost: number;
  bonuses: Partial<Record<SkillType, number>>;
  spellStats?: {
    skill?: number;
    combat?: number;
  };
}

export interface ConditionCard extends Card {
  type: 'condition';
  penalty: Partial<Record<SkillType, number>>;
  isNegative: boolean;
  conditionStats?: {
    sanity?: number;
    stamina?: number;
  };
}

export interface ContactCard extends Card {
  type: 'contact';
  location: string;
  provideBonus: string;
}

export interface EventCard extends Card {
  type: 'event';
  trigger: string;
  effect: string;
}

export interface RumorCard extends Card {
  type: 'rumor';
  doomPerTurn: number;
  resolution: string;
  location: string;
}

// Колода карт
export interface Deck<T extends Card = Card> {
  cards: T[];
  discard: T[];
}

export interface DeckConfig {
  encounter: Deck<EncounterCard>;
  mythos: Deck<MythosCard>;
  asset: Deck<AssetCard>;
  spell: Deck<SpellCard>;
  condition: Deck<ConditionCard>;
  contact: Deck<ContactCard>;
  event: Deck<EventCard>;
  rumor: Deck<RumorCard>;
}

// Игровое состояние
export interface GameState {
  id: string;
  status: GameStatus;
  players: Player[];
  currentPlayerIndex: number;
  currentPhase: GamePhase;
  round: number;
  ancientId: string;
  ancient: AncientOne;
  decks: DeckConfig;
  currentMythosCard?: MythosCard;
  currentEncounterCard?: EncounterCard;
  currentRumor?: RumorCard;
  board: BoardState;
  investigators: ActiveInvestigator[];
  portals: Portal[];
  monsters: Monster[];
  clues: number;
  doom: number;
  doomTrack: number;
  won: boolean;
  lost: boolean;
  combatState?: CombatState;
}

export type GameStatus = 'waiting' | 'starting' | 'playing' | 'finished';
export type GamePhase = 'mythos' | 'encounter' | 'upkeep' | 'travel' | 'action' | 'ancient';

export interface BoardState {
  locations: Location[];
  activeLocation?: string;
}

export interface Location {
  id: string;
  name: string;
  region: string;
  connections: string[];
  encounterDeck: EncounterCard[];
}

export const LOCATIONS: Location[] = [
  { id: 'london', name: 'Лондон', region: 'europe', connections: ['paris', 'rome', 'istanbul'], encounterDeck: [] },
  { id: 'paris', name: 'Париж', region: 'europe', connections: ['london', 'rome'], encounterDeck: [] },
  { id: 'rome', name: 'Рим', region: 'europe', connections: ['london', 'paris', 'istanbul', 'cairo'], encounterDeck: [] },
  { id: 'istanbul', name: 'Стамбул', region: 'europe', connections: ['london', 'rome', 'cairo', 'moscow'], encounterDeck: [] },
  { id: 'cairo', name: 'Каир', region: 'africa', connections: ['rome', 'istanbul', 'mecca', 'kongo'], encounterDeck: [] },
  { id: 'mecca', name: 'Мекка', region: 'africa', connections: ['cairo'], encounterDeck: [] },
  { id: 'kongo', name: 'Конго', region: 'africa', connections: ['cairo', 'buenosaires'], encounterDeck: [] },
  { id: 'moscow', name: 'Москва', region: 'russia', connections: ['istanbul', 'petrograd'], encounterDeck: [] },
  { id: 'petrograd', name: 'Петроград', region: 'russia', connections: ['moscow'], encounterDeck: [] },
  { id: 'shanghai', name: 'Шанхай', region: 'asia', connections: ['tokyo', 'beijing', 'sydney'], encounterDeck: [] },
  { id: 'beijing', name: 'Пекин', region: 'asia', connections: ['shanghai', 'tokyo'], encounterDeck: [] },
  { id: 'tokyo', name: 'Токио', region: 'asia', connections: ['shanghai', 'beijing', 'sydney'], encounterDeck: [] },
  { id: 'sydney', name: 'Сидней', region: 'australia', connections: ['tokyo', 'shanghai'], encounterDeck: [] },
  { id: 'sanfrancisco', name: 'Сан-Франциско', region: 'usa', connections: ['chicago', 'mexico', 'honolulu'], encounterDeck: [] },
  { id: 'chicago', name: 'Чикаго', region: 'usa', connections: ['sanfrancisco', 'newyork', 'mexico'], encounterDeck: [] },
  { id: 'newyork', name: 'Нью-Йорк', region: 'usa', connections: ['chicago', 'arkham'], encounterDeck: [] },
  { id: 'arkham', name: 'Аркхэм', region: 'usa', connections: ['newyork'], encounterDeck: [] },
  { id: 'mexico', name: 'Мехико', region: 'southamerica', connections: ['sanfrancisco', 'chicago', 'buenosaires'], encounterDeck: [] },
  { id: 'buenosaires', name: 'Буэнос-Айрес', region: 'southamerica', connections: ['mexico', 'kongo'], encounterDeck: [] },
  { id: 'rio', name: 'Рио-де-Жанейро', region: 'southamerica', connections: ['buenosaires'], encounterDeck: [] },
  { id: 'honolulu', name: 'Гонолулу', region: 'pacific', connections: ['sanfrancisco', 'tokyo'], encounterDeck: [] },
];

export interface ActiveInvestigator {
  playerId: string;
  investigator: Investigator;
  location: string;
  sanity: number;
  stamina: number;
  hand: Card[];
  possessions: AssetCard[];
  spells: SpellCard[];
  conditions: ConditionCard[];
  clues: number;
  money: number;
  disabled: boolean;
  resigned: boolean;
  exhausted: boolean;
}

export interface Portal {
  id: string;
  location: string;
  monsterCount: number;
}

export interface Monster {
  id: string;
  name: string;
  damage: number;
  horror: number;
  combatRating: number;
  location: string;
  phase: 'board' | 'rumor';
  isSpawned: boolean;
}

// Тесты и броски кубов
export interface Test {
  skill: SkillType;
  difficulty: number;
}

export type SkillType = 'willpower' | 'influence' | 'observation' | 'strength' | 'sneak' | 'luck';

export const SKILL_NAMES: Record<SkillType, string> = {
  willpower: 'Воля',
  influence: 'Влияние',
  observation: 'Наблюдательность',
  strength: 'Сила',
  sneak: 'Скрытность',
  luck: 'Удача',
};

export interface RollResult {
  dice: number[];
  modifier: number;
  total: number;
  passed: boolean;
  skill: SkillType;
  difficulty: number;
  investigatorId?: string;
  blessings?: number;
  curses?: number;
}

// Боевая система
export interface CombatRound {
  investigatorAttack: number;
  monsterAttack: number;
  damageDealt: number;
  horrorDealt: number;
  round: number;
}

export interface CombatState {
  isActive: boolean;
  monster: Monster;
  investigatorId: string;
  rounds: CombatRound[];
  won: boolean;
  fled: boolean;
}

// Валидация действий
export interface ValidationResult {
  valid: boolean;
  error?: string;
}

// Socket события
export interface RoomEvents {
  'create-room': {
    playerName: string;
    ancientId: string;
  };
  'join-room': {
    roomId: string;
    playerName: string;
  };
  'leave-room': void;
  'room-state': GameState;
  'player-joined': Player;
  'player-left': string;
  'start-game': void;
  'game-init': {
    investigatorId: string;
    playerName: string;
  };
  'game-state-update': Partial<GameState>;
  'roll-dice': {
    playerId: string;
    diceCount: number;
    skill?: SkillType;
    difficulty?: number;
    modifier?: number;
    blessings?: number;
    curses?: number;
  };
  'dice-result': RollResult;
  'play-card': {
    playerId: string;
    cardId: string;
  };
  'move-investigator': {
    playerId: string;
    location: string;
  };
  'draw-encounter': {
    playerId: string;
  };
  'draw-card': {
    playerId: string;
    cardType: CardType;
  };
  'next-phase': void;
  'game-over': {
    won: boolean;
    reason: string;
  };
  'validation-error': {
    error: string;
  };
  'start-combat': {
    playerId: string;
    monsterId: string;
  };
  'combat-action': {
    playerId: string;
    action: 'attack' | 'flee' | 'use-item';
    itemId?: string;
  };
  'combat-result': CombatState;
}