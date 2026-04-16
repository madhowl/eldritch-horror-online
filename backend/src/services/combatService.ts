import type { GameState, ActiveInvestigator, SkillType, RollResult, Monster, CombatState, CombatRound } from '../../../shared/types';
import { getInvestigatorByPlayerId } from './gameInitService';

// Бросок кубов с учётом модификаторов
export function rollDice(
  gameState: GameState,
  playerId: string,
  diceCount: number,
  skill?: SkillType,
  difficulty: number = 4,
  modifier: number = 0,
  blessings: number = 0,
  curses: number = 0
): RollResult {
  const investigator = getInvestigatorByPlayerId(gameState, playerId);
  if (!investigator) {
    throw new Error('Investigator not found');
  }

  // Базовое значение навыка
  let baseValue = 0;
  if (skill) {
    baseValue = investigator.investigator.stats[skill];
  }

  // Применение благословений и проклятий
  let finalDiceCount = diceCount;
  finalDiceCount += blessings;
  finalDiceCount -= curses;
  finalDiceCount = Math.max(1, finalDiceCount); // Минимум 1 кубик

  // Бросок кубиков
  const dice = Array.from({ length: finalDiceCount }, () => Math.floor(Math.random() * 6) + 1);
  
  // Сумма бросков
  let total = dice.reduce((a, b) => a + b, 0);
  
  // Добавляем модификаторы от навыка и предметов
  total += baseValue;
  total += modifier;

  // Добавляем бонусы от карт
  for (const possession of investigator.possessions) {
    if (possession.bonuses && skill && possession.bonuses[skill]) {
      total += possession.bonuses[skill];
    }
  }

  for (const spell of investigator.spells) {
    if (spell.bonuses && skill && spell.bonuses[skill]) {
      total += spell.bonuses[skill];
    }
  }

  // Проверка условий
  const passed = total >= difficulty;

  return {
    dice,
    modifier: baseValue + modifier,
    total,
    passed,
    skill: skill || 'luck',
    difficulty,
    investigatorId: playerId,
    blessings,
    curses,
  };
}

// Проверка навыка для исследователя
export function performSkillCheck(
  gameState: GameState,
  playerId: string,
  skill: SkillType,
  difficulty: number,
  modifier?: number
): RollResult {
  return rollDice(gameState, playerId, 3, skill, difficulty, modifier || 0);
}

// Боевая система
export function startCombat(
  gameState: GameState,
  playerId: string,
  monsterId: string
): { combatState: CombatState; gameState: GameState } {
  const investigator = getInvestigatorByPlayerId(gameState, playerId);
  if (!investigator) {
    throw new Error('Investigator not found');
  }

  const monster = gameState.monsters.find(m => m.id === monsterId);
  if (!monster) {
    throw new Error('Monster not found');
  }

  const combatState: CombatState = {
    isActive: true,
    monster,
    investigatorId: playerId,
    rounds: [],
    won: false,
    fled: false,
  };

  return { combatState, gameState };
}

// Раунд боя
export function combatRound(
  combatState: CombatState,
  gameState: GameState,
  playerId: string,
  action: 'attack' | 'flee' | 'use-item',
  itemId?: string
): { combatState: CombatState; gameState: GameState; damageDealt: number; horrorDealt: number } {
  const investigator = getInvestigatorByPlayerId(gameState, playerId);
  if (!investigator) {
    throw new Error('Investigator not found');
  }

  const monster = combatState.monster;
  const round: CombatRound = {
    investigatorAttack: 0,
    monsterAttack: 0,
    damageDealt: 0,
    horrorDealt: 0,
    round: combatState.rounds.length + 1,
  };

  if (action === 'attack') {
    // Атака исследователя
    const attackRoll = rollDice(gameState, playerId, 3, 'strength', 4);
    round.investigatorAttack = attackRoll.total;

    if (attackRoll.passed) {
      // Успешная атака - наносим урон монстру
      round.damageDealt = 1;
      
      // Бонусы от оружия
      for (const possession of investigator.possessions) {
        if (possession.bonuses?.strength) {
          round.damageDealt += Math.floor(possession.bonuses.strength / 2);
        }
      }
    }

    // Атака монстра
    const monsterRoll = Math.floor(Math.random() * 6) + 1 + Math.floor(Math.random() * 6) + 1;
    round.monsterAttack = monsterRoll;

    // Проверка защиты исследователя
    const defenseRoll = rollDice(gameState, playerId, 3, 'sneak', monster.combatRating);
    
    if (!defenseRoll.passed) {
      // Исследователь получает урон/ужас
      round.horrorDealt = monster.horror;
      round.damageDealt = -monster.damage; // Отрицательное значение означает получение урона
    }
  } else if (action === 'flee') {
    // Попытка побега
    const fleeRoll = rollDice(gameState, playerId, 3, 'sneak', 4);
    
    if (fleeRoll.passed) {
      combatState.fled = true;
      combatState.isActive = false;
      return { combatState, gameState, damageDealt: 0, horrorDealt: 0 };
    } else {
      // Неудачный побег - монстр атакует
      round.monsterAttack = monster.combatRating;
      round.horrorDealt = monster.horror;
      round.damageDealt = -monster.damage;
    }
  } else if (action === 'use-item' && itemId) {
    // Использование предмета
    const item = investigator.possessions.find(p => p.id === itemId);
    if (item) {
      // Предмет даёт бонус к атаке
      round.investigatorAttack = item.bonuses?.strength || 0;
      round.damageDealt = 1;
    }
  }

  combatState.rounds.push(round);

  // Проверка победы/поражения
  if (round.damageDealt > 0 && monster.damage <= round.damageDealt) {
    combatState.won = true;
    combatState.isActive = false;
  }

  // Применение урона и ужаса к исследователю
  if (round.horrorDealt > 0 || round.damageDealt < 0) {
    const updatedInvestigators = gameState.investigators.map(inv => {
      if (inv.playerId === playerId) {
        return {
          ...inv,
          sanity: Math.max(0, inv.sanity - round.horrorDealt),
          stamina: Math.max(0, inv.stamina + round.damageDealt), // damageDealt отрицательный
        };
      }
      return inv;
    });

    gameState = {
      ...gameState,
      investigators: updatedInvestigators,
    };
  }

  // Удаление монстра при победе
  if (combatState.won) {
    gameState = {
      ...gameState,
      monsters: gameState.monsters.filter(m => m.id !== monster.id),
    };
  }

  return { combatState, gameState, damageDealt: round.damageDealt, horrorDealt: round.horrorDealt };
}

// Получение общего модификатора для навыка
export function getSkillModifier(
  investigator: ActiveInvestigator,
  skill: SkillType
): number {
  let modifier = 0;

  // Базовое значение навыка
  modifier += investigator.investigator.stats[skill];

  // Бонусы от предметов
  for (const possession of investigator.possessions) {
    if (possession.bonuses?.[skill]) {
      modifier += possession.bonuses[skill];
    }
  }

  // Бонусы от заклинаний
  for (const spell of investigator.spells) {
    if (spell.bonuses?.[skill]) {
      modifier += spell.bonuses[skill];
    }
  }

  // Штрафы от условий
  for (const condition of investigator.conditions) {
    if (condition.penalty?.[skill]) {
      modifier += condition.penalty[skill];
    }
  }

  return modifier;
}
