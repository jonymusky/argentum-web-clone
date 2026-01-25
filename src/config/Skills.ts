/**
 * Sistema de Habilidades (Skills) - Argentum Online Web Clone
 *
 * Implementa el sistema de habilidades EXACTO de Argentum Online:
 * - 23 habilidades oficiales
 * - Sistema de puntos naturales (3-5-7-10 por nivel)
 * - 5 puntos asignables por nivel (6 para trabajador)
 * - Requisitos especiales para ciertas habilidades
 */

// ============================================================================
// CONSTANTES DEL SISTEMA DE ARGENTUM ONLINE
// ============================================================================

/** Nivel máximo de cualquier habilidad */
export const MAX_SKILL_LEVEL = 100;

/** Puntos asignables por nivel para clases normales */
export const SKILL_POINTS_PER_LEVEL = 5;

/** Puntos asignables por nivel para clase Trabajador */
export const WORKER_SKILL_POINTS_PER_LEVEL = 6;

/** Puntos requeridos para desbloquear Navegación */
export const NAVIGATION_UNLOCK_POINTS = 70;

/** Puntos requeridos para crear clan (Liderazgo) */
export const LEADERSHIP_CLAN_REQUIREMENT = 50;

/** Puntos requeridos en Apuñalar para clases no-asesinas */
export const BACKSTAB_NON_ASSASSIN_REQUIREMENT = 10;

// ============================================================================
// TABLA DE PUNTOS NATURALES DE HABILIDAD POR NIVEL
// ============================================================================

/**
 * Puntos naturales de habilidad ganados por nivel
 * Ciclo: 3-5-7-10 cada 4 niveles (1-4, 5-8, 9-12, etc.)
 * Esto es lo que el personaje gana automáticamente al subir de nivel
 */
export const NATURAL_SKILL_POINTS_TABLE: Record<number, number> = {};

// Generar la tabla automáticamente siguiendo el ciclo 3-5-7-10
const NATURAL_POINTS_CYCLE = [3, 5, 7, 10];
for (let level = 1; level <= 46; level++) {
  const cycleIndex = (level - 1) % 4;
  NATURAL_SKILL_POINTS_TABLE[level] = NATURAL_POINTS_CYCLE[cycleIndex];
}

/**
 * Obtiene los puntos naturales de habilidad para un nivel específico
 */
export function getNaturalSkillPoints(level: number): number {
  if (level <= 0 || level > 46) return 0;
  return NATURAL_SKILL_POINTS_TABLE[level];
}

/**
 * Calcula el total de puntos naturales acumulados hasta un nivel
 */
export function getTotalNaturalSkillPoints(level: number): number {
  let total = 0;
  for (let i = 1; i <= Math.min(level, 46); i++) {
    total += NATURAL_SKILL_POINTS_TABLE[i];
  }
  return total;
}

// ============================================================================
// TIPOS Y ENUMS
// ============================================================================

/**
 * Identificadores únicos para las 23 habilidades de Argentum Online
 */
export type SkillId =
  // Habilidades Mágicas
  | 'magic'              // Magia
  | 'meditation'         // Meditar
  | 'magic_resistance'   // Resistencia Mágica
  // Habilidades de Combate
  | 'combat_dexterity'   // Destreza en combate
  | 'unarmed_combat'     // Combate sin armas
  | 'armed_combat'       // Combate con armas
  | 'shield_defense'     // Defensa con escudo
  | 'ranged_weapons'     // Armas de distancia
  | 'backstab'           // Apuñalar
  | 'stealing'           // Robar
  // Habilidades de Oficios
  | 'alchemy'            // Alquimia
  | 'woodcutting'        // Talar
  | 'fishing'            // Pescar
  | 'mining'             // Minería
  | 'carpentry'          // Carpintería
  | 'blacksmithing'      // Herrería
  | 'tailoring'          // Sastrería
  // Habilidades de Supervivencia
  | 'hiding'             // Ocultarse
  | 'survival'           // Supervivencia
  // Habilidades Sociales
  | 'commerce'           // Comercio
  | 'leadership'         // Liderazgo
  | 'taming'             // Domar animales
  | 'navigation';        // Navegación

/**
 * Categorías de habilidades en Argentum Online
 */
export enum SkillCategory {
  MAGIC = 'magic',           // Habilidades mágicas
  COMBAT = 'combat',         // Habilidades de combate
  CRAFTING = 'crafting',     // Oficios y profesiones
  SURVIVAL = 'survival',     // Supervivencia
  SOCIAL = 'social'          // Habilidades sociales
}

/**
 * Tipo de entrenamiento de la habilidad
 */
export enum TrainingType {
  NATURAL = 'natural',       // Sube con el uso
  ASSIGNABLE = 'assignable', // Solo con puntos asignados
  BOTH = 'both'              // Puede subir de ambas formas
}

/**
 * Stats que pueden afectar las habilidades
 */
export type StatType =
  | 'strength'      // Fuerza
  | 'agility'       // Agilidad
  | 'intelligence'  // Inteligencia
  | 'charisma'      // Carisma
  | 'constitution'; // Constitución

// ============================================================================
// INTERFACES
// ============================================================================

/**
 * Definición completa de una habilidad
 */
export interface Skill {
  /** Identificador único */
  id: SkillId;

  /** Nombre en español (como en AO) */
  name: string;

  /** Descripción de la habilidad */
  description: string;

  /** Categoría de la habilidad */
  category: SkillCategory;

  /** Nivel máximo alcanzable (100) */
  maxLevel: number;

  /** Tipo de entrenamiento */
  trainingType: TrainingType;

  /** Experiencia base ganada por cada uso exitoso (si es natural) */
  baseXpPerUse: number;

  /** Nivel mínimo del personaje para usar esta habilidad */
  levelRequirement: number;

  /** Stats que modifican la efectividad */
  affectedByStats: StatType[];

  /** Clases que pueden usar esta habilidad (vacío = todas) */
  allowedClasses?: string[];

  /** Puntos de asignación requeridos para desbloquear (si aplica) */
  unlockPointsRequired?: number;

  /** Notas especiales sobre la habilidad */
  notes?: string;
}

/**
 * Estado de una habilidad para un jugador específico
 */
export interface PlayerSkill {
  skillId: SkillId;
  /** Nivel actual (0-100) */
  currentLevel: number;
  /** XP actual dentro del nivel */
  currentXp: number;
  /** XP necesaria para el siguiente nivel */
  xpToNextLevel: number;
  /** Puntos asignados manualmente */
  assignedPoints: number;
}

// ============================================================================
// DEFINICIONES DE LAS 23 HABILIDADES DE ARGENTUM ONLINE
// ============================================================================

export const SKILLS: Record<SkillId, Skill> = {
  // ==================== HABILIDADES MÁGICAS ====================

  magic: {
    id: 'magic',
    name: 'Magia',
    description: 'Dominio de las artes arcanas. Determina el poder y éxito de los hechizos. A mayor nivel, más hechizos disponibles y mayor daño/curación.',
    category: SkillCategory.MAGIC,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 15,
    levelRequirement: 1,
    affectedByStats: ['intelligence'],
    notes: 'Habilidad principal para magos, clérigos, druidas y bardos'
  },

  meditation: {
    id: 'meditation',
    name: 'Meditar',
    description: 'Concentración mental para recuperar maná. A mayor nivel, más rápida la regeneración de puntos de maná.',
    category: SkillCategory.MAGIC,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 5,
    levelRequirement: 1,
    affectedByStats: ['intelligence'],
    notes: 'Esencial para cualquier clase que use magia'
  },

  magic_resistance: {
    id: 'magic_resistance',
    name: 'Resistencia Mágica',
    description: 'Capacidad de resistir efectos mágicos hostiles. Reduce el daño mágico recibido y la probabilidad de ser afectado por hechizos de control.',
    category: SkillCategory.MAGIC,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.NATURAL,
    baseXpPerUse: 8,
    levelRequirement: 1,
    affectedByStats: ['intelligence', 'constitution'],
    notes: 'Sube al recibir ataques mágicos'
  },

  // ==================== HABILIDADES DE COMBATE ====================

  combat_dexterity: {
    id: 'combat_dexterity',
    name: 'Destreza en Combate',
    description: 'Agilidad y reflejos en batalla. Aumenta la probabilidad de esquivar ataques y mejora la velocidad de ataque.',
    category: SkillCategory.COMBAT,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.NATURAL,
    baseXpPerUse: 10,
    levelRequirement: 1,
    affectedByStats: ['agility'],
    notes: 'Sube al esquivar ataques exitosamente'
  },

  unarmed_combat: {
    id: 'unarmed_combat',
    name: 'Combate sin Armas',
    description: 'Técnicas de lucha cuerpo a cuerpo sin armas. Permite atacar eficientemente usando solo los puños.',
    category: SkillCategory.COMBAT,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.NATURAL,
    baseXpPerUse: 12,
    levelRequirement: 1,
    affectedByStats: ['strength', 'agility'],
    notes: 'Útil cuando no se tiene arma equipada'
  },

  armed_combat: {
    id: 'armed_combat',
    name: 'Combate con Armas',
    description: 'Maestría en el uso de armas cuerpo a cuerpo. Aumenta el daño, precisión y capacidad de usar armas más poderosas.',
    category: SkillCategory.COMBAT,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 15,
    levelRequirement: 1,
    affectedByStats: ['strength', 'agility'],
    notes: 'Habilidad principal de guerreros y paladines'
  },

  shield_defense: {
    id: 'shield_defense',
    name: 'Defensa con Escudo',
    description: 'Técnicas de bloqueo con escudo. Aumenta la probabilidad de bloquear ataques y reduce el daño recibido al bloquear.',
    category: SkillCategory.COMBAT,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.NATURAL,
    baseXpPerUse: 10,
    levelRequirement: 1,
    affectedByStats: ['strength', 'constitution'],
    notes: 'Requiere tener un escudo equipado'
  },

  ranged_weapons: {
    id: 'ranged_weapons',
    name: 'Armas a Distancia',
    description: 'Habilidad con arcos, ballestas y armas arrojadizas. Mejora la puntería y el daño de ataques a distancia.',
    category: SkillCategory.COMBAT,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 12,
    levelRequirement: 1,
    affectedByStats: ['agility'],
    notes: 'Habilidad principal de arqueros y cazadores'
  },

  backstab: {
    id: 'backstab',
    name: 'Apuñalar',
    description: 'Técnica de ataque por la espalda. Permite realizar ataques sorpresa causando daño crítico masivo.',
    category: SkillCategory.COMBAT,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 25,
    levelRequirement: 1,
    affectedByStats: ['agility'],
    allowedClasses: ['assassin'],
    unlockPointsRequired: BACKSTAB_NON_ASSASSIN_REQUIREMENT,
    notes: 'Gratis para asesinos. Otras clases requieren asignar 10 puntos para usarla.'
  },

  stealing: {
    id: 'stealing',
    name: 'Robar',
    description: 'Arte del hurto. Permite sustraer objetos del inventario de otros jugadores sin ser detectado.',
    category: SkillCategory.COMBAT,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 20,
    levelRequirement: 1,
    affectedByStats: ['agility', 'charisma'],
    allowedClasses: ['assassin'],
    notes: 'Exclusiva de asesinos. Éxito depende del nivel de habilidad vs. el del objetivo.'
  },

  // ==================== HABILIDADES DE OFICIOS ====================

  alchemy: {
    id: 'alchemy',
    name: 'Alquimia',
    description: 'Arte de crear pociones y elixires. Permite fabricar pociones de curación, maná, venenos y otros brebajes.',
    category: SkillCategory.CRAFTING,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 15,
    levelRequirement: 1,
    affectedByStats: ['intelligence'],
    notes: 'Requiere ingredientes y equipamiento de alquimia'
  },

  woodcutting: {
    id: 'woodcutting',
    name: 'Talar',
    description: 'Habilidad para cortar árboles y obtener madera. A mayor nivel, más madera por árbol y acceso a maderas especiales.',
    category: SkillCategory.CRAFTING,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.NATURAL,
    baseXpPerUse: 10,
    levelRequirement: 1,
    affectedByStats: ['strength'],
    notes: 'Requiere hacha. Base de la carpintería.'
  },

  fishing: {
    id: 'fishing',
    name: 'Pescar',
    description: 'Arte de la pesca. Permite obtener peces para alimento y recursos. A mayor nivel, mejores capturas.',
    category: SkillCategory.CRAFTING,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.NATURAL,
    baseXpPerUse: 8,
    levelRequirement: 1,
    affectedByStats: ['agility', 'intelligence'],
    notes: 'Requiere caña de pescar y estar cerca del agua'
  },

  mining: {
    id: 'mining',
    name: 'Minería',
    description: 'Extracción de minerales de las minas. Permite obtener oro, plata, hierro y minerales raros.',
    category: SkillCategory.CRAFTING,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.NATURAL,
    baseXpPerUse: 12,
    levelRequirement: 1,
    affectedByStats: ['strength', 'constitution'],
    notes: 'Requiere pico. Base de la herrería.'
  },

  carpentry: {
    id: 'carpentry',
    name: 'Carpintería',
    description: 'Arte de trabajar la madera. Permite crear arcos, flechas, botes, muebles y construcciones de madera.',
    category: SkillCategory.CRAFTING,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 15,
    levelRequirement: 1,
    affectedByStats: ['agility', 'intelligence'],
    notes: 'Requiere madera y herramientas de carpintería'
  },

  blacksmithing: {
    id: 'blacksmithing',
    name: 'Herrería',
    description: 'Forja de armas y armaduras metálicas. Permite crear equipamiento de combate de alta calidad.',
    category: SkillCategory.CRAFTING,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 18,
    levelRequirement: 1,
    affectedByStats: ['strength', 'intelligence'],
    notes: 'Requiere lingotes y acceso a una fragua'
  },

  tailoring: {
    id: 'tailoring',
    name: 'Sastrería',
    description: 'Confección de ropas y armaduras de tela/cuero. Permite crear túnicas, capas y armaduras ligeras.',
    category: SkillCategory.CRAFTING,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 12,
    levelRequirement: 1,
    affectedByStats: ['agility', 'intelligence'],
    notes: 'Requiere telas, pieles y herramientas de costura'
  },

  // ==================== HABILIDADES DE SUPERVIVENCIA ====================

  hiding: {
    id: 'hiding',
    name: 'Ocultarse',
    description: 'Capacidad de esconderse en las sombras. Permite moverse sin ser detectado por enemigos y jugadores.',
    category: SkillCategory.SURVIVAL,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 15,
    levelRequirement: 1,
    affectedByStats: ['agility'],
    notes: 'Más efectivo en zonas oscuras. Se revela al atacar o usar habilidades.'
  },

  survival: {
    id: 'survival',
    name: 'Supervivencia',
    description: 'Conocimientos de supervivencia en la naturaleza. Reduce el consumo de hambre y sed, y mejora la recuperación de vida fuera de combate.',
    category: SkillCategory.SURVIVAL,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.NATURAL,
    baseXpPerUse: 3,
    levelRequirement: 1,
    affectedByStats: ['constitution', 'intelligence'],
    notes: 'Sube automáticamente al pasar tiempo en zonas salvajes'
  },

  // ==================== HABILIDADES SOCIALES ====================

  commerce: {
    id: 'commerce',
    name: 'Comercio',
    description: 'Arte del regateo y los negocios. Mejora los precios de compra y venta con NPCs comerciantes.',
    category: SkillCategory.SOCIAL,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.NATURAL,
    baseXpPerUse: 5,
    levelRequirement: 1,
    affectedByStats: ['charisma', 'intelligence'],
    notes: 'A nivel 100, se obtienen los mejores precios posibles'
  },

  leadership: {
    id: 'leadership',
    name: 'Liderazgo',
    description: 'Capacidad de liderar grupos y clanes. Otorga bonificaciones a los miembros del party y permite crear clanes.',
    category: SkillCategory.SOCIAL,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 8,
    levelRequirement: 1,
    affectedByStats: ['charisma', 'intelligence'],
    notes: `Se requieren ${LEADERSHIP_CLAN_REQUIREMENT} puntos para crear un clan`
  },

  taming: {
    id: 'taming',
    name: 'Domar Animales',
    description: 'Habilidad para domesticar criaturas salvajes. Permite tener mascotas que luchan junto al jugador.',
    category: SkillCategory.SOCIAL,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.BOTH,
    baseXpPerUse: 30,
    levelRequirement: 1,
    affectedByStats: ['charisma', 'intelligence'],
    notes: 'Druidas tienen bonificación natural. Criaturas más fuertes requieren más nivel.'
  },

  navigation: {
    id: 'navigation',
    name: 'Navegación',
    description: 'Habilidad para navegar embarcaciones. Requerida para usar barcos y explorar el océano.',
    category: SkillCategory.SOCIAL,
    maxLevel: MAX_SKILL_LEVEL,
    trainingType: TrainingType.ASSIGNABLE,
    baseXpPerUse: 0,
    levelRequirement: 1,
    affectedByStats: ['intelligence', 'agility'],
    unlockPointsRequired: NAVIGATION_UNLOCK_POINTS,
    notes: `Solo entrena con NPC. Requiere asignar ${NAVIGATION_UNLOCK_POINTS} puntos para poder navegar.`
  }
};

// ============================================================================
// CONSTANTES DE CÁLCULO
// ============================================================================

/** Experiencia base requerida para subir de nivel 0 a 1 */
const BASE_SKILL_XP = 100;

/** Factor de crecimiento exponencial de XP por nivel */
const SKILL_XP_GROWTH_FACTOR = 1.12;

/** Bonus máximo que puede otorgar un stat a una habilidad (%) */
const MAX_STAT_BONUS_PERCENT = 50;

/** Valor de stat considerado "promedio" (sin bonus ni penalización) */
const AVERAGE_STAT_VALUE = 18;

// ============================================================================
// FUNCIONES DE CÁLCULO DE XP
// ============================================================================

/**
 * Calcula la experiencia necesaria para el siguiente nivel de skill
 */
export function getXpToNextSkillLevel(currentLevel: number): number {
  if (currentLevel >= MAX_SKILL_LEVEL) return Infinity;
  if (currentLevel <= 0) return BASE_SKILL_XP;

  return Math.floor(BASE_SKILL_XP * Math.pow(SKILL_XP_GROWTH_FACTOR, currentLevel));
}

/**
 * Calcula el bonus que otorga un stat a una habilidad
 */
export function calculateSkillBonus(skillLevel: number, affectedStat: number): number {
  const clampedSkillLevel = Math.max(1, Math.min(100, skillLevel));
  const clampedStat = Math.max(1, Math.min(25, affectedStat));

  const statDifference = clampedStat - AVERAGE_STAT_VALUE;
  const skillMultiplier = clampedSkillLevel / 100;
  const bonusPercent = (statDifference / AVERAGE_STAT_VALUE) * MAX_STAT_BONUS_PERCENT * skillMultiplier;

  return 1 + (bonusPercent / 100);
}

/**
 * Verifica si un jugador puede usar una habilidad
 */
export function canUseSkill(
  playerLevel: number,
  playerClass: string,
  skill: Skill,
  playerSkillPoints?: number
): { canUse: boolean; reason?: string } {
  // Verificar nivel del personaje
  if (playerLevel < skill.levelRequirement) {
    return { canUse: false, reason: `Requiere nivel ${skill.levelRequirement}` };
  }

  // Verificar restricción de clase
  if (skill.allowedClasses && !skill.allowedClasses.includes(playerClass)) {
    // Si requiere puntos para desbloquear
    if (skill.unlockPointsRequired !== undefined) {
      if (!playerSkillPoints || playerSkillPoints < skill.unlockPointsRequired) {
        return {
          canUse: false,
          reason: `Requiere ${skill.unlockPointsRequired} puntos asignados (tienes ${playerSkillPoints || 0})`
        };
      }
    } else {
      return { canUse: false, reason: `Solo disponible para: ${skill.allowedClasses.join(', ')}` };
    }
  }

  // Verificar habilidades que requieren puntos para desbloquear (como Navegación)
  if (skill.unlockPointsRequired !== undefined && !skill.allowedClasses) {
    if (!playerSkillPoints || playerSkillPoints < skill.unlockPointsRequired) {
      return {
        canUse: false,
        reason: `Requiere ${skill.unlockPointsRequired} puntos asignados`
      };
    }
  }

  return { canUse: true };
}

// ============================================================================
// FUNCIONES AUXILIARES
// ============================================================================

/**
 * Obtiene una habilidad por su ID
 */
export function getSkillById(skillId: SkillId): Skill | undefined {
  return SKILLS[skillId];
}

/**
 * Obtiene todas las habilidades de una categoría
 */
export function getSkillsByCategory(category: SkillCategory): Skill[] {
  return Object.values(SKILLS).filter(skill => skill.category === category);
}

/**
 * Obtiene las habilidades que pueden entrenarse naturalmente
 */
export function getNaturallyTrainableSkills(): Skill[] {
  return Object.values(SKILLS).filter(
    skill => skill.trainingType === TrainingType.NATURAL || skill.trainingType === TrainingType.BOTH
  );
}

/**
 * Obtiene las habilidades que requieren asignación de puntos
 */
export function getAssignableSkills(): Skill[] {
  return Object.values(SKILLS).filter(
    skill => skill.trainingType === TrainingType.ASSIGNABLE || skill.trainingType === TrainingType.BOTH
  );
}

/**
 * Calcula el XP total acumulado necesario para alcanzar un nivel
 */
export function getTotalXpForSkillLevel(targetLevel: number): number {
  if (targetLevel <= 0) return 0;
  if (targetLevel > MAX_SKILL_LEVEL) targetLevel = MAX_SKILL_LEVEL;

  let totalXp = 0;
  for (let level = 0; level < targetLevel; level++) {
    totalXp += getXpToNextSkillLevel(level);
  }
  return totalXp;
}

/**
 * Calcula el nivel de skill basado en XP total
 */
export function getSkillLevelFromTotalXp(totalXp: number): number {
  let level = 0;
  let xpRemaining = totalXp;

  while (level < MAX_SKILL_LEVEL && xpRemaining >= getXpToNextSkillLevel(level)) {
    xpRemaining -= getXpToNextSkillLevel(level);
    level++;
  }

  return level;
}

/**
 * Calcula los puntos asignables disponibles por nivel
 */
export function getAssignablePointsForLevel(level: number, isWorker: boolean): number {
  if (level <= 0) return 0;
  return isWorker ? WORKER_SKILL_POINTS_PER_LEVEL : SKILL_POINTS_PER_LEVEL;
}

/**
 * Calcula el total de puntos asignables acumulados hasta un nivel
 */
export function getTotalAssignablePoints(level: number, isWorker: boolean): number {
  if (level <= 0) return 0;
  const pointsPerLevel = isWorker ? WORKER_SKILL_POINTS_PER_LEVEL : SKILL_POINTS_PER_LEVEL;
  return level * pointsPerLevel;
}

/**
 * Crea el estado inicial de skills para un nuevo jugador
 */
export function createInitialPlayerSkills(): Record<SkillId, PlayerSkill> {
  const skills: Partial<Record<SkillId, PlayerSkill>> = {};

  for (const skillId of Object.keys(SKILLS) as SkillId[]) {
    skills[skillId] = {
      skillId,
      currentLevel: 0,
      currentXp: 0,
      xpToNextLevel: getXpToNextSkillLevel(0),
      assignedPoints: 0
    };
  }

  return skills as Record<SkillId, PlayerSkill>;
}

/**
 * Añade experiencia a una habilidad y sube de nivel si corresponde
 */
export function addSkillXp(
  playerSkill: PlayerSkill,
  xpGained: number
): { newSkill: PlayerSkill; leveledUp: boolean; levelsGained: number } {
  const skill = SKILLS[playerSkill.skillId];

  // No ganar XP si ya está al máximo
  if (playerSkill.currentLevel >= skill.maxLevel) {
    return { newSkill: playerSkill, leveledUp: false, levelsGained: 0 };
  }

  // No ganar XP si la habilidad es solo asignable
  if (skill.trainingType === TrainingType.ASSIGNABLE) {
    return { newSkill: playerSkill, leveledUp: false, levelsGained: 0 };
  }

  let newXp = playerSkill.currentXp + xpGained;
  let newLevel = playerSkill.currentLevel;
  let levelsGained = 0;
  let xpToNext = playerSkill.xpToNextLevel;

  while (newXp >= xpToNext && newLevel < skill.maxLevel) {
    newXp -= xpToNext;
    newLevel++;
    levelsGained++;
    xpToNext = getXpToNextSkillLevel(newLevel);
  }

  if (newLevel >= skill.maxLevel) {
    newXp = 0;
    xpToNext = 0;
  }

  return {
    newSkill: {
      ...playerSkill,
      currentLevel: newLevel,
      currentXp: newXp,
      xpToNextLevel: xpToNext
    },
    leveledUp: levelsGained > 0,
    levelsGained
  };
}

/**
 * Asigna puntos a una habilidad (entrenamiento con NPC)
 */
export function assignSkillPoints(
  playerSkill: PlayerSkill,
  pointsToAssign: number
): { newSkill: PlayerSkill; levelsGained: number } {
  const skill = SKILLS[playerSkill.skillId];

  if (playerSkill.currentLevel >= skill.maxLevel) {
    return { newSkill: playerSkill, levelsGained: 0 };
  }

  // Cada punto asignado equivale a un nivel
  const newLevel = Math.min(playerSkill.currentLevel + pointsToAssign, skill.maxLevel);
  const levelsGained = newLevel - playerSkill.currentLevel;

  return {
    newSkill: {
      ...playerSkill,
      currentLevel: newLevel,
      currentXp: 0,
      xpToNextLevel: newLevel >= skill.maxLevel ? 0 : getXpToNextSkillLevel(newLevel),
      assignedPoints: playerSkill.assignedPoints + pointsToAssign
    },
    levelsGained
  };
}

/**
 * Calcula el bonus combinado de múltiples stats sobre una habilidad
 */
export function calculateCombinedStatBonus(
  skillLevel: number,
  stats: Partial<Record<StatType, number>>,
  affectedStats: StatType[]
): number {
  if (affectedStats.length === 0) return 1.0;

  let totalBonus = 0;
  let validStats = 0;

  for (const statType of affectedStats) {
    const statValue = stats[statType];
    if (statValue !== undefined) {
      totalBonus += calculateSkillBonus(skillLevel, statValue);
      validStats++;
    }
  }

  return validStats > 0 ? totalBonus / validStats : 1.0;
}

/**
 * Lista todas las habilidades como array ordenado por categoría
 */
export function getAllSkillsSorted(): Skill[] {
  const categoryOrder = [
    SkillCategory.MAGIC,
    SkillCategory.COMBAT,
    SkillCategory.CRAFTING,
    SkillCategory.SURVIVAL,
    SkillCategory.SOCIAL
  ];

  return Object.values(SKILLS).sort((a, b) => {
    const categoryDiff = categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
    if (categoryDiff !== 0) return categoryDiff;
    return a.name.localeCompare(b.name, 'es');
  });
}

/**
 * Verifica si una clase puede usar Apuñalar sin puntos extra
 */
export function canBackstabNatively(playerClass: string): boolean {
  return playerClass === 'assassin';
}

/**
 * Verifica si el jugador puede crear un clan
 */
export function canCreateClan(leadershipLevel: number): boolean {
  return leadershipLevel >= LEADERSHIP_CLAN_REQUIREMENT;
}

/**
 * Verifica si el jugador puede navegar
 */
export function canNavigate(navigationPoints: number): boolean {
  return navigationPoints >= NAVIGATION_UNLOCK_POINTS;
}
