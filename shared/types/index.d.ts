export interface Player {
    id: string;
    name: string;
    investigatorId: string;
    isHost: boolean;
}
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
export declare const INVESTIGATORS: Investigator[];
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
export declare const ANCIENT_ONES: AncientOne[];
export interface Card {
    id: string;
    type: CardType;
    name: string;
    description: string;
}
export type CardType = 'encounter' | 'mythos' | 'ancient' | 'asset' | 'spell' | 'condition' | 'unique-asset' | 'character' | 'contact' | 'event' | 'rumor' | 'research';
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
export declare const LOCATIONS: Location[];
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
export interface Test {
    skill: SkillType;
    difficulty: number;
}
export type SkillType = 'willpower' | 'influence' | 'observation' | 'strength' | 'sneak' | 'luck';
export declare const SKILL_NAMES: Record<SkillType, string>;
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
export interface ValidationResult {
    valid: boolean;
    error?: string;
}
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
//# sourceMappingURL=index.d.ts.map