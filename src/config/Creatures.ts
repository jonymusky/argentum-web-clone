/**
 * Criaturas/NPCs de Argentum Online Web Clone
 *
 * Base de datos completa de criaturas del juego con sus estadísticas:
 * - Nivel, HP, XP, Oro
 * - Poder de evasión, ataque, defensa
 * - Golpe mínimo/máximo
 * - Botín (loot)
 * - Tiempo de reaparición
 */

// =============================================================================
// INTERFACES
// =============================================================================

export interface CreatureLoot {
  /** ID o nombre del item */
  item: string;
  /** Probabilidad de drop (0-1) */
  chance?: number;
}

export interface Creature {
  id: number;
  name: string;
  /** Nivel requerido para atacar (- = sin restricción) */
  requiredLevel: number | null;
  /** Poder de evasión */
  evasion: number;
  /** Poder de ataque */
  attack: number;
  /** Defensa */
  defense: number;
  /** Golpe mínimo */
  minDamage: number;
  /** Golpe máximo */
  maxDamage: number;
  /** HP máximo */
  maxHp: number;
  /** Experiencia otorgada */
  xp: number;
  /** Experiencia de clan otorgada */
  clanXp: number;
  /** Oro que suelta */
  gold: number;
  /** Botín posible */
  loot: CreatureLoot[];
  /** Tiempo de reaparición en minutos (null = respawn normal) */
  respawnTime: { min: number; max: number } | null;
  /** Tipo de criatura para agrupación */
  type: CreatureType;
  /** Es hostil */
  hostile: boolean;
  /** Es criatura marina (nivel 28+) */
  isMarine: boolean;
  /** Sprite ID (para renderizado) */
  spriteId?: number;
  /** Tipo de sonido (para SoundDefinitions) */
  soundType?: string;
}

export type CreatureType =
  | 'animal'      // Animales comunes
  | 'insect'      // Insectos y arácnidos
  | 'undead'      // No-muertos
  | 'humanoid'    // Orcos, goblins, bandidos
  | 'demon'       // Demonios
  | 'elemental'   // Elementales
  | 'dragon'      // Dragones
  | 'boss'        // Jefes especiales
  | 'marine'      // Criaturas marinas
  | 'mythical';   // Criaturas míticas

// =============================================================================
// BASE DE DATOS DE CRIATURAS
// =============================================================================

export const CREATURES: Record<number, Creature> = {
  // === NIVEL 1-5: CRIATURAS BÁSICAS (NEWBIE) ===
  1: {
    id: 1,
    name: 'Rata',
    requiredLevel: null,
    evasion: 2,
    attack: 5,
    defense: 0,
    minDamage: 2,
    maxDamage: 3,
    maxHp: 6,
    xp: 3,
    clanXp: 0,
    gold: 1,
    loot: [],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },
  2: {
    id: 2,
    name: 'Gallina',
    requiredLevel: null,
    evasion: 5,
    attack: 7,
    defense: 0,
    minDamage: 3,
    maxDamage: 4,
    maxHp: 10,
    xp: 5,
    clanXp: 0,
    gold: 0,
    loot: [{ item: 'Pollo', chance: 0.5 }],
    respawnTime: null,
    type: 'animal',
    hostile: false,
    isMarine: false
  },
  3: {
    id: 3,
    name: 'Murciélago',
    requiredLevel: null,
    evasion: 8,
    attack: 9,
    defense: 0,
    minDamage: 3,
    maxDamage: 5,
    maxHp: 20,
    xp: 10,
    clanXp: 0,
    gold: 1,
    loot: [{ item: 'Alas de Murciélago', chance: 0.3 }],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },
  4: {
    id: 4,
    name: 'Serpiente',
    requiredLevel: null,
    evasion: 10,
    attack: 12,
    defense: 0,
    minDamage: 3,
    maxDamage: 7,
    maxHp: 30,
    xp: 15,
    clanXp: 0,
    gold: 1,
    loot: [{ item: 'Colmillo de Serpiente', chance: 0.25 }],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },
  5: {
    id: 5,
    name: 'Serpiente Collet',
    requiredLevel: null,
    evasion: 12,
    attack: 15,
    defense: 0,
    minDamage: 4,
    maxDamage: 8,
    maxHp: 40,
    xp: 20,
    clanXp: 0,
    gold: 4,
    loot: [{ item: 'Antídoto', chance: 0.2 }],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },
  6: {
    id: 6,
    name: 'Cuervo',
    requiredLevel: null,
    evasion: 15,
    attack: 18,
    defense: 0,
    minDamage: 5,
    maxDamage: 10,
    maxHp: 50,
    xp: 25,
    clanXp: 0,
    gold: 5,
    loot: [],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },
  7: {
    id: 7,
    name: 'Escorpión',
    requiredLevel: null,
    evasion: 15,
    attack: 18,
    defense: 0,
    minDamage: 5,
    maxDamage: 8,
    maxHp: 50,
    xp: 25,
    clanXp: 0,
    gold: 2,
    loot: [{ item: 'Fluido de Escorpión', chance: 0.3 }],
    respawnTime: null,
    type: 'insect',
    hostile: true,
    isMarine: false
  },
  8: {
    id: 8,
    name: 'Lobo',
    requiredLevel: null,
    evasion: 17,
    attack: 20,
    defense: 0,
    minDamage: 6,
    maxDamage: 12,
    maxHp: 60,
    xp: 30,
    clanXp: 0,
    gold: 3,
    loot: [{ item: 'Cola de Lobo', chance: 0.25 }],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false,
    soundType: 'wolf'
  },
  9: {
    id: 9,
    name: 'Wolfang',
    requiredLevel: null,
    evasion: 20,
    attack: 30,
    defense: 0,
    minDamage: 7,
    maxDamage: 15,
    maxHp: 80,
    xp: 40,
    clanXp: 0,
    gold: 8,
    loot: [],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false,
    soundType: 'wolf'
  },
  10: {
    id: 10,
    name: 'Avestruz',
    requiredLevel: null,
    evasion: 22,
    attack: 33,
    defense: 0,
    minDamage: 8,
    maxDamage: 18,
    maxHp: 100,
    xp: 50,
    clanXp: 0,
    gold: 9,
    loot: [],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },
  11: {
    id: 11,
    name: 'Lobo Salvaje',
    requiredLevel: null,
    evasion: 21,
    attack: 32,
    defense: 0,
    minDamage: 8,
    maxDamage: 16,
    maxHp: 100,
    xp: 50,
    clanXp: 0,
    gold: 0,
    loot: [{ item: 'Piel de Lobo Salvaje', chance: 0.2 }],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },

  // === NIVEL 5-8: CRIATURAS INTERMEDIAS ===
  20: {
    id: 20,
    name: 'Goblin',
    requiredLevel: 8,
    evasion: 25,
    attack: 38,
    defense: 0,
    minDamage: 12,
    maxDamage: 22,
    maxHp: 150,
    xp: 75,
    clanXp: 0,
    gold: 9,
    loot: [{ item: 'Casco de Hierro', chance: 0.15 }],
    respawnTime: null,
    type: 'humanoid',
    hostile: true,
    isMarine: false
  },
  21: {
    id: 21,
    name: 'Bandido',
    requiredLevel: 8,
    evasion: 40,
    attack: 90,
    defense: 0,
    minDamage: 19,
    maxDamage: 27,
    maxHp: 200,
    xp: 100,
    clanXp: 0,
    gold: 9,
    loot: [{ item: 'Nudillo de Hierro', chance: 0.1 }],
    respawnTime: null,
    type: 'humanoid',
    hostile: true,
    isMarine: false
  },
  22: {
    id: 22,
    name: 'Murciélago Gigante',
    requiredLevel: 8,
    evasion: 40,
    attack: 65,
    defense: 0,
    minDamage: 15,
    maxDamage: 28,
    maxHp: 300,
    xp: 150,
    clanXp: 0,
    gold: 6,
    loot: [{ item: 'Fluido de Murciélago', chance: 0.2 }],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },
  23: {
    id: 23,
    name: 'Esqueleto',
    requiredLevel: null,
    evasion: 30,
    attack: 48,
    defense: 0,
    minDamage: 19,
    maxDamage: 25,
    maxHp: 300,
    xp: 150,
    clanXp: 0,
    gold: 9,
    loot: [],
    respawnTime: null,
    type: 'undead',
    hostile: true,
    isMarine: false
  },
  24: {
    id: 24,
    name: 'Zombie',
    requiredLevel: null,
    evasion: 30,
    attack: 45,
    defense: 0,
    minDamage: 8,
    maxDamage: 15,
    maxHp: 300,
    xp: 150,
    clanXp: 0,
    gold: 12,
    loot: [],
    respawnTime: null,
    type: 'undead',
    hostile: true,
    isMarine: false
  },

  // === NIVEL 10-15: CRIATURAS AVANZADAS ===
  30: {
    id: 30,
    name: 'Oso',
    requiredLevel: null,
    evasion: 50,
    attack: 180,
    defense: 0,
    minDamage: 25,
    maxDamage: 45,
    maxHp: 300,
    xp: 150,
    clanXp: 0,
    gold: 7,
    loot: [],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },
  31: {
    id: 31,
    name: 'Orco',
    requiredLevel: null,
    evasion: 55,
    attack: 105,
    defense: 0,
    minDamage: 30,
    maxDamage: 45,
    maxHp: 500,
    xp: 250,
    clanXp: 0,
    gold: 16,
    loot: [],
    respawnTime: null,
    type: 'humanoid',
    hostile: true,
    isMarine: false
  },
  32: {
    id: 32,
    name: 'Tigre',
    requiredLevel: null,
    evasion: 65,
    attack: 170,
    defense: 0,
    minDamage: 45,
    maxDamage: 55,
    maxHp: 700,
    xp: 350,
    clanXp: 0,
    gold: 0,
    loot: [{ item: 'Piel de Tigre', chance: 0.15 }],
    respawnTime: null,
    type: 'animal',
    hostile: true,
    isMarine: false
  },

  // === NIVEL 20+: CRIATURAS PODEROSAS ===
  50: {
    id: 50,
    name: 'Minotauro',
    requiredLevel: null,
    evasion: 120,
    attack: 175,
    defense: 0,
    minDamage: 115,
    maxDamage: 140,
    maxHp: 3000,
    xp: 2175,
    clanXp: 0,
    gold: 150,
    loot: [],
    respawnTime: null,
    type: 'mythical',
    hostile: true,
    isMarine: false
  },
  51: {
    id: 51,
    name: 'Liche',
    requiredLevel: 23,
    evasion: 110,
    attack: 145,
    defense: 0,
    minDamage: 70,
    maxDamage: 120,
    maxHp: 2000,
    xp: 1400,
    clanXp: 0,
    gold: 100,
    loot: [{ item: 'Cofre de Armas', chance: 0.1 }],
    respawnTime: null,
    type: 'undead',
    hostile: true,
    isMarine: false
  },
  52: {
    id: 52,
    name: 'Beholder',
    requiredLevel: 20,
    evasion: 110,
    attack: 140,
    defense: 0,
    minDamage: 75,
    maxDamage: 105,
    maxHp: 2000,
    xp: 1400,
    clanXp: 0,
    gold: 90,
    loot: [{ item: 'Cofre de Armas', chance: 0.1 }],
    respawnTime: null,
    type: 'demon',
    hostile: true,
    isMarine: false
  },

  // === NIVEL 28+: CRIATURAS MARINAS ===
  70: {
    id: 70,
    name: 'Tiburón',
    requiredLevel: 28,
    evasion: 145,
    attack: 240,
    defense: 5,
    minDamage: 105,
    maxDamage: 165,
    maxHp: 4500,
    xp: 3375,
    clanXp: 2,
    gold: 260,
    loot: [],
    respawnTime: null,
    type: 'marine',
    hostile: true,
    isMarine: true
  },
  71: {
    id: 71,
    name: 'Leviatán',
    requiredLevel: 28,
    evasion: 155,
    attack: 230,
    defense: 10,
    minDamage: 120,
    maxDamage: 170,
    maxHp: 5000,
    xp: 4500,
    clanXp: 2,
    gold: 275,
    loot: [
      { item: 'Cota de Escama Roja', chance: 0.05 },
      { item: 'Manto de Escama Roja', chance: 0.05 }
    ],
    respawnTime: null,
    type: 'marine',
    hostile: true,
    isMarine: true
  },

  // === JEFES ===
  100: {
    id: 100,
    name: 'Dragón Rojo',
    requiredLevel: null,
    evasion: 180,
    attack: 240,
    defense: 5,
    minDamage: 170,
    maxDamage: 220,
    maxHp: 6700,
    xp: 7035,
    clanXp: 2,
    gold: 300,
    loot: [],
    respawnTime: null,
    type: 'dragon',
    hostile: true,
    isMarine: false
  },
  101: {
    id: 101,
    name: 'Dragón Dorado',
    requiredLevel: null,
    evasion: 180,
    attack: 230,
    defense: 5,
    minDamage: 180,
    maxDamage: 235,
    maxHp: 7000,
    xp: 7350,
    clanXp: 3,
    gold: 270,
    loot: [],
    respawnTime: null,
    type: 'dragon',
    hostile: true,
    isMarine: false
  },
  102: {
    id: 102,
    name: 'Medusa',
    requiredLevel: null,
    evasion: 190,
    attack: 245,
    defense: 10,
    minDamage: 115,
    maxDamage: 160,
    maxHp: 8000,
    xp: 10000,
    clanXp: 3,
    gold: 230,
    loot: [{ item: 'Medallón de la Medusa Eterna', chance: 0.02 }],
    respawnTime: null,
    type: 'mythical',
    hostile: true,
    isMarine: false
  },
  103: {
    id: 103,
    name: 'Golem de Piedra',
    requiredLevel: null,
    evasion: 190,
    attack: 260,
    defense: 15,
    minDamage: 215,
    maxDamage: 270,
    maxHp: 15000,
    xp: 15000,
    clanXp: 5,
    gold: 750,
    loot: [],
    respawnTime: null,
    type: 'elemental',
    hostile: true,
    isMarine: false
  },
  104: {
    id: 104,
    name: 'Gigante de Hielo',
    requiredLevel: null,
    evasion: 165,
    attack: 225,
    defense: 20,
    minDamage: 180,
    maxDamage: 235,
    maxHp: 25000,
    xp: 6250,
    clanXp: 10,
    gold: 1250,
    loot: [{ item: 'Orbe Congelado', chance: 0.05 }],
    respawnTime: null,
    type: 'elemental',
    hostile: true,
    isMarine: false
  },

  // === WORLD BOSSES (Respawn largo) ===
  200: {
    id: 200,
    name: 'Ent Élfico',
    requiredLevel: null,
    evasion: 150,
    attack: 230,
    defense: 30,
    minDamage: 160,
    maxDamage: 225,
    maxHp: 30000,
    xp: 33000,
    clanXp: 30,
    gold: 2750,
    loot: [],
    respawnTime: { min: 120, max: 360 },
    type: 'boss',
    hostile: true,
    isMarine: false
  },
  201: {
    id: 201,
    name: 'Kraken',
    requiredLevel: null,
    evasion: 155,
    attack: 260,
    defense: 30,
    minDamage: 160,
    maxDamage: 225,
    maxHp: 30000,
    xp: 33000,
    clanXp: 30,
    gold: 2750,
    loot: [],
    respawnTime: { min: 120, max: 360 },
    type: 'boss',
    hostile: true,
    isMarine: true
  },
  202: {
    id: 202,
    name: 'Gigantor',
    requiredLevel: null,
    evasion: 150,
    attack: 230,
    defense: 30,
    minDamage: 160,
    maxDamage: 225,
    maxHp: 30000,
    xp: 33000,
    clanXp: 30,
    gold: 2750,
    loot: [],
    respawnTime: { min: 120, max: 360 },
    type: 'boss',
    hostile: true,
    isMarine: false
  },
  203: {
    id: 203,
    name: 'Golem de Hielo',
    requiredLevel: null,
    evasion: 165,
    attack: 245,
    defense: 40,
    minDamage: 175,
    maxDamage: 230,
    maxHp: 40000,
    xp: 44000,
    clanXp: 40,
    gold: 3500,
    loot: [],
    respawnTime: { min: 180, max: 420 },
    type: 'boss',
    hostile: true,
    isMarine: false
  },
};

// =============================================================================
// FUNCIONES AUXILIARES
// =============================================================================

/**
 * Obtener criatura por ID
 */
export function getCreature(id: number): Creature | undefined {
  return CREATURES[id];
}

/**
 * Obtener todas las criaturas
 */
export function getAllCreatures(): Creature[] {
  return Object.values(CREATURES);
}

/**
 * Obtener criaturas por tipo
 */
export function getCreaturesByType(type: CreatureType): Creature[] {
  return Object.values(CREATURES).filter(c => c.type === type);
}

/**
 * Obtener criaturas para un nivel de jugador específico
 * Retorna criaturas apropiadas (±5 niveles de XP escalada)
 */
export function getCreaturesForPlayerLevel(playerLevel: number): Creature[] {
  // Escala aproximada de XP a nivel de criatura
  const minXp = Math.max(0, (playerLevel - 5) * 50);
  const maxXp = (playerLevel + 5) * 100;

  return Object.values(CREATURES).filter(c =>
    c.xp >= minXp && c.xp <= maxXp &&
    (c.requiredLevel === null || c.requiredLevel <= playerLevel)
  );
}

/**
 * Obtener criaturas marinas (nivel 28+)
 */
export function getMarineCreatures(): Creature[] {
  return Object.values(CREATURES).filter(c => c.isMarine);
}

/**
 * Obtener jefes mundiales
 */
export function getWorldBosses(): Creature[] {
  return Object.values(CREATURES).filter(c => c.type === 'boss');
}

/**
 * Calcular daño de una criatura
 */
export function calculateCreatureDamage(creature: Creature): number {
  return Math.floor(
    Math.random() * (creature.maxDamage - creature.minDamage + 1) + creature.minDamage
  );
}

/**
 * Calcular si la criatura evade un ataque
 * @param creatureEvasion - Evasión de la criatura
 * @param playerAttack - Ataque del jugador
 */
export function doesCreatureEvade(creatureEvasion: number, playerAttack: number): boolean {
  const hitChance = Math.min(0.95, Math.max(0.05, playerAttack / (playerAttack + creatureEvasion)));
  return Math.random() > hitChance;
}

/**
 * Obtener loot de una criatura (con probabilidad)
 */
export function rollCreatureLoot(creature: Creature): string[] {
  const drops: string[] = [];

  for (const loot of creature.loot) {
    const chance = loot.chance ?? 0.1;
    if (Math.random() < chance) {
      drops.push(loot.item);
    }
  }

  return drops;
}

/**
 * Obtener el tipo de sonido de una criatura
 * Intenta usar soundType si existe, o infiere basándose en el nombre/tipo
 */
export function getCreatureSoundType(creature: Creature): string {
  // Si tiene soundType definido, usarlo
  if (creature.soundType) {
    return creature.soundType;
  }

  // Inferir basándose en el nombre
  const nameLower = creature.name.toLowerCase();

  if (nameLower.includes('lobo') || nameLower.includes('wolf')) return 'wolf';
  if (nameLower.includes('oso') || nameLower.includes('bear')) return 'bear';
  if (nameLower.includes('cerdo') || nameLower.includes('jabalí')) return 'pig';
  if (nameLower.includes('serpiente') || nameLower.includes('víbora') || nameLower.includes('cobra')) return 'snake';
  if (nameLower.includes('araña') || nameLower.includes('escorpión') || nameLower.includes('tarántula')) return 'insect';
  if (nameLower.includes('zombie') || nameLower.includes('muerto')) return 'zombie';
  if (nameLower.includes('esqueleto')) return 'skeleton';
  if (nameLower.includes('dragón') || nameLower.includes('dragon')) return 'dragon';
  if (nameLower.includes('goblin') || nameLower.includes('orco')) return 'goblin';
  if (nameLower.includes('bandido') || nameLower.includes('ladrón')) return 'bandit';
  if (nameLower.includes('murciélago') || nameLower.includes('bat')) return 'bat';
  if (nameLower.includes('león')) return 'lion';
  if (nameLower.includes('rata')) return 'insect'; // Pequeños ruidos

  // Por tipo de criatura
  switch (creature.type) {
    case 'undead': return 'zombie';
    case 'demon': return 'zombie';
    case 'dragon': return 'dragon';
    case 'humanoid': return 'bandit';
    case 'insect': return 'insect';
    case 'animal': return 'wolf'; // Default para animales
    default: return 'goblin';
  }
}
