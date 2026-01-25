/**
 * Sistema de Experiencia y Niveles - Argentum Online Web Clone
 *
 * Implementa el sistema de progresión de personajes EXACTO de Argentum Online:
 * - Tabla de XP por nivel oficial
 * - Recompensas por subir de nivel según clase
 * - Sistema de XP por enemigos con bonificaciones y penalizaciones
 */

// =============================================================================
// CONSTANTES
// =============================================================================

/** Nivel máximo alcanzable (nivel 46 en AO) */
export const MAX_LEVEL = 46;

/** Diferencia de nivel máxima para recibir XP de enemigos */
export const MAX_LEVEL_DIFFERENCE = 10;

/** Bonus de XP por primera muerte del día (porcentaje) */
export const FIRST_KILL_BONUS = 0.25;

/** Penalización máxima por matar enemigos de bajo nivel */
export const LOW_LEVEL_PENALTY = 0.9;

/** Nivel de newbie (estado newbie hasta este nivel) */
export const NEWBIE_LEVEL = 12;

// =============================================================================
// TABLA DE EXPERIENCIA OFICIAL DE ARGENTUM ONLINE
// =============================================================================

/**
 * Tabla de experiencia requerida por nivel (valores EXACTOS de AO)
 * Índice = nivel, valor = XP requerida para ese nivel
 */
export const XP_TABLE: Record<number, number> = {
  1: 500,
  2: 750,
  3: 1125,
  4: 1687,
  5: 2531,
  6: 3796,
  7: 5695,
  8: 8542,
  9: 12814,
  10: 19221,
  11: 28832,
  12: 43248,
  13: 71360,      // +65%
  14: 99904,      // +40%
  15: 139866,
  16: 195813,
  17: 274138,
  18: 383793,
  19: 537311,
  20: 752235,
  21: 1053130,
  22: 1474382,
  23: 2064135,
  24: 2889789,
  25: 4450275,    // +54%
  26: 5562844,    // +25%
  27: 6953555,
  28: 8691944,
  29: 10864930,
  30: 13581163,
  31: 16976454,
  32: 21220567,
  33: 29178280,   // +37.5%
  34: 35743394,   // +22.5%
  35: 43785657,
  36: 53637430,
  37: 65705852,
  38: 80489669,
  39: 98599845,
  40: 132863291,  // +34.7%
  41: 159435949,  // +20%
  42: 191323139,
  43: 229587767,
  44: 275505320,
  45: 330606385,
  46: 396727662,
};

// =============================================================================
// INTERFACES
// =============================================================================

/**
 * Recompensas otorgadas al subir de nivel
 */
export interface LevelUpRewards {
  /** Bonus de puntos de vida máximos */
  hpBonus: number;
  /** Bonus de puntos de maná máximos */
  manaBonus: number;
  /** Puntos de habilidad para distribuir (5 por nivel, 6 para trabajador) */
  skillPoints: number;
  /** Puntos de atributo para distribuir */
  attributePoints: number;
}

/**
 * Progreso de experiencia del jugador
 */
export interface XpProgress {
  /** Nivel actual */
  level: number;
  /** XP actual en el nivel (desde 0) */
  currentXp: number;
  /** XP necesaria para el siguiente nivel */
  xpToNext: number;
  /** Porcentaje de progreso hacia el siguiente nivel (0-100) */
  percentage: number;
  /** Si el jugador tiene estado newbie */
  isNewbie: boolean;
}

/**
 * Resultado del cálculo de XP ganada
 */
export interface XpGainResult {
  /** XP base antes de modificadores */
  baseXp: number;
  /** XP final después de modificadores */
  finalXp: number;
  /** Multiplicador aplicado */
  multiplier: number;
  /** Si se aplicó bonus de primera muerte */
  firstKillBonus: boolean;
  /** Si hubo penalización por nivel bajo */
  lowLevelPenalty: boolean;
}

/**
 * Bonificaciones de clase para recompensas de nivel
 */
interface ClassBonuses {
  hpMultiplier: number;
  manaMultiplier: number;
  skillPointsBase: number;  // 5 para clases normales, 6 para trabajador
  attributePointsBonus: number;
}

// =============================================================================
// CONFIGURACIÓN DE CLASES (según Argentum Online)
// =============================================================================

const CLASS_BONUSES: Record<string, ClassBonuses> = {
  // Guerrero: más HP, menos mana
  warrior: {
    hpMultiplier: 1.5,
    manaMultiplier: 0.5,
    skillPointsBase: 5,
    attributePointsBonus: 0,
  },
  // Mago: menos HP, más mana
  mage: {
    hpMultiplier: 0.7,
    manaMultiplier: 2.0,
    skillPointsBase: 5,
    attributePointsBonus: 0,
  },
  // Paladín: HP y mana balanceados
  paladin: {
    hpMultiplier: 1.2,
    manaMultiplier: 1.0,
    skillPointsBase: 5,
    attributePointsBonus: 0,
  },
  // Asesino: HP bajo, muchos puntos de habilidad
  assassin: {
    hpMultiplier: 0.9,
    manaMultiplier: 0.6,
    skillPointsBase: 5,
    attributePointsBonus: 0,
  },
  // Clérigo: HP medio, buen mana
  cleric: {
    hpMultiplier: 1.0,
    manaMultiplier: 1.3,
    skillPointsBase: 5,
    attributePointsBonus: 0,
  },
  // Druida: balanceado
  druid: {
    hpMultiplier: 1.1,
    manaMultiplier: 1.2,
    skillPointsBase: 5,
    attributePointsBonus: 0,
  },
  // Bardo: versátil
  bard: {
    hpMultiplier: 0.9,
    manaMultiplier: 1.0,
    skillPointsBase: 5,
    attributePointsBonus: 0,
  },
  // Trabajador: resistente, 6 puntos de skill por nivel
  worker: {
    hpMultiplier: 1.3,
    manaMultiplier: 0.3,
    skillPointsBase: 6,  // Trabajador obtiene 6 puntos por nivel
    attributePointsBonus: 0,
  },
  // Arquero
  archer: {
    hpMultiplier: 1.0,
    manaMultiplier: 0.8,
    skillPointsBase: 5,
    attributePointsBonus: 0,
  },
};

const DEFAULT_CLASS = 'warrior';

// =============================================================================
// FUNCIONES DE CÁLCULO DE XP
// =============================================================================

/**
 * Obtiene la XP necesaria para alcanzar un nivel específico
 *
 * @param level - Nivel objetivo (1-46)
 * @returns XP necesaria para ese nivel
 */
export function getXpForLevel(level: number): number {
  if (level <= 0) return 0;
  if (level > MAX_LEVEL) return XP_TABLE[MAX_LEVEL];
  return XP_TABLE[level] || 0;
}

/**
 * Calcula la XP total acumulada necesaria para alcanzar un nivel
 *
 * @param level - Nivel objetivo (1-46)
 * @returns XP total acumulada necesaria
 */
export function getTotalXpForLevel(level: number): number {
  if (level <= 0) return 0;
  if (level > MAX_LEVEL) return getTotalXpForLevel(MAX_LEVEL);

  let total = 0;
  for (let i = 1; i <= level; i++) {
    total += XP_TABLE[i] || 0;
  }
  return total;
}

/**
 * Determina el nivel actual basado en la XP total acumulada
 *
 * @param totalXp - XP total del jugador
 * @returns Nivel actual (1-46)
 */
export function getLevelFromXp(totalXp: number): number {
  if (totalXp < XP_TABLE[1]) return 0;

  let level = 0;
  let accumulatedXp = 0;

  while (level < MAX_LEVEL) {
    const xpForNextLevel = XP_TABLE[level + 1] || 0;
    if (accumulatedXp + xpForNextLevel > totalXp) {
      break;
    }
    accumulatedXp += xpForNextLevel;
    level++;
  }

  return level;
}

/**
 * Obtiene el progreso detallado de XP del jugador
 *
 * @param totalXp - XP total del jugador
 * @returns Objeto con nivel, XP actual, XP necesaria y porcentaje
 */
export function getXpProgress(totalXp: number): XpProgress {
  const level = getLevelFromXp(totalXp);

  if (level >= MAX_LEVEL) {
    return {
      level: MAX_LEVEL,
      currentXp: 0,
      xpToNext: 0,
      percentage: 100,
      isNewbie: false,
    };
  }

  const xpAtCurrentLevel = level > 0 ? getTotalXpForLevel(level) : 0;
  const currentXp = totalXp - xpAtCurrentLevel;
  const xpToNext = XP_TABLE[level + 1] || 0;
  const percentage = xpToNext > 0 ? Math.min(100, Math.floor((currentXp / xpToNext) * 10000) / 100) : 0;

  return {
    level,
    currentXp,
    xpToNext,
    percentage,
    isNewbie: level <= NEWBIE_LEVEL,
  };
}

/**
 * Verifica si un jugador es newbie (nivel 12 o menor)
 */
export function isNewbie(level: number): boolean {
  return level <= NEWBIE_LEVEL;
}

// =============================================================================
// FUNCIONES DE RECOMPENSAS
// =============================================================================

/**
 * Calcula las recompensas por subir a un nivel específico
 *
 * @param level - Nivel alcanzado
 * @param classId - ID de la clase del personaje
 * @returns Objeto con las recompensas del nivel
 */
export function getLevelUpRewards(level: number, classId: string): LevelUpRewards {
  const bonuses = CLASS_BONUSES[classId] || CLASS_BONUSES[DEFAULT_CLASS];

  // HP y Mana base según nivel
  const baseHp = 5 + Math.floor(level / 5) * 2;
  const baseMana = 3 + Math.floor(level / 10) * 2;

  // Puntos de atributo cada 5 niveles
  const baseAttributePoints = level % 5 === 0 ? 1 : 0;

  // Bonus en niveles milestone (10, 20, 30, etc)
  const milestoneBonus = level % 10 === 0 ? 2 : 0;

  return {
    hpBonus: Math.floor(baseHp * bonuses.hpMultiplier) + milestoneBonus,
    manaBonus: Math.floor(baseMana * bonuses.manaMultiplier) + milestoneBonus,
    skillPoints: bonuses.skillPointsBase,
    attributePoints: baseAttributePoints + bonuses.attributePointsBonus,
  };
}

// =============================================================================
// FUNCIONES DE XP POR COMBATE
// =============================================================================

/**
 * Calcula la XP ganada por derrotar a un enemigo
 *
 * @param playerLevel - Nivel del jugador
 * @param enemyLevel - Nivel del enemigo
 * @param baseXp - XP base del enemigo
 * @param isFirstKillOfDay - Si es la primera muerte de este enemigo hoy
 * @returns XP final a otorgar
 */
export function calculateXpGain(
  playerLevel: number,
  enemyLevel: number,
  baseXp: number,
  isFirstKillOfDay: boolean = false
): number {
  const result = calculateXpGainDetailed(playerLevel, enemyLevel, baseXp, isFirstKillOfDay);
  return result.finalXp;
}

/**
 * Versión detallada del cálculo de XP
 */
export function calculateXpGainDetailed(
  playerLevel: number,
  enemyLevel: number,
  baseXp: number,
  isFirstKillOfDay: boolean = false
): XpGainResult {
  const levelDifference = enemyLevel - playerLevel;
  let multiplier = 1.0;
  let lowLevelPenalty = false;

  // Penalización por nivel 28+ atacando criaturas de tierra (nivel bajo)
  if (playerLevel >= 28 && enemyLevel < 28) {
    multiplier = 0.5; // 50% penalización
    lowLevelPenalty = true;
  } else if (levelDifference > 0) {
    // Bonus por enemigo de mayor nivel (5% por nivel)
    multiplier = 1 + Math.min(0.5, levelDifference * 0.05);
  } else if (levelDifference < -5) {
    // Penalización por enemigo de mucho menor nivel
    const penaltyLevels = Math.abs(levelDifference) - 5;
    multiplier = Math.max(1 - LOW_LEVEL_PENALTY, 1 - penaltyLevels * 0.15);
    lowLevelPenalty = true;

    if (Math.abs(levelDifference) > MAX_LEVEL_DIFFERENCE) {
      return {
        baseXp,
        finalXp: 0,
        multiplier: 0,
        firstKillBonus: false,
        lowLevelPenalty: true,
      };
    }
  }

  if (isFirstKillOfDay) {
    multiplier += FIRST_KILL_BONUS;
  }

  const finalXp = Math.floor(baseXp * multiplier);

  return {
    baseXp,
    finalXp,
    multiplier,
    firstKillBonus: isFirstKillOfDay,
    lowLevelPenalty,
  };
}

/**
 * Calcula la XP base que otorga un enemigo según su nivel
 */
export function getEnemyBaseXp(enemyLevel: number): number {
  return Math.floor(10 + enemyLevel * 5 + Math.pow(enemyLevel, 1.5));
}

// =============================================================================
// UTILIDADES
// =============================================================================

/**
 * Verifica si un jugador puede subir de nivel
 */
export function canLevelUp(currentLevel: number, totalXp: number): boolean {
  if (currentLevel >= MAX_LEVEL) return false;
  return totalXp >= getTotalXpForLevel(currentLevel + 1);
}

/**
 * Calcula cuántos niveles puede subir un jugador con su XP actual
 */
export function getLevelsToGain(currentLevel: number, totalXp: number): number {
  let levels = 0;
  let level = currentLevel;

  while (level < MAX_LEVEL && totalXp >= getTotalXpForLevel(level + 1)) {
    level++;
    levels++;
  }

  return levels;
}

/**
 * Obtiene las clases disponibles
 */
export function getAvailableClasses(): string[] {
  return Object.keys(CLASS_BONUSES);
}

/**
 * Verifica si una clase existe
 */
export function isValidClass(classId: string): boolean {
  return classId in CLASS_BONUSES;
}

/**
 * Genera una tabla completa de XP para debugging
 */
export function generateLevelTable(): Array<{
  level: number;
  xpRequired: number;
  totalXp: number;
  growthRate: string;
}> {
  const table: Array<{
    level: number;
    xpRequired: number;
    totalXp: number;
    growthRate: string;
  }> = [];

  let previousXp = 0;
  let totalXp = 0;

  for (let level = 1; level <= MAX_LEVEL; level++) {
    const xpRequired = XP_TABLE[level];
    totalXp += xpRequired;
    const growthRate = previousXp > 0 ? `+${((xpRequired / previousXp - 1) * 100).toFixed(1)}%` : '-';

    table.push({
      level,
      xpRequired,
      totalXp,
      growthRate,
    });

    previousXp = xpRequired;
  }

  return table;
}
