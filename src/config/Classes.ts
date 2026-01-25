// Sistema de Clases de Argentum Online
// Cada clase define las características base y modificadores del personaje

/**
 * Tipos de armas disponibles en el juego
 */
export type WeaponType =
  | 'sword'      // Espada
  | 'axe'        // Hacha
  | 'mace'       // Maza
  | 'dagger'     // Daga
  | 'staff'      // Bastón
  | 'bow'        // Arco
  | 'crossbow'   // Ballesta
  | 'throwing'   // Armas arrojadizas
  | 'polearm'    // Lanza/Alabarda
  | 'unarmed';   // Sin arma

/**
 * Estadísticas principales del personaje
 */
export type PrimaryStat =
  | 'strength'     // Fuerza - daño físico, capacidad de carga
  | 'agility'      // Agilidad - evasión, velocidad de ataque
  | 'intelligence' // Inteligencia - poder mágico, mana
  | 'charisma'     // Carisma - comercio, habilidades sociales
  | 'constitution'; // Constitución - HP, resistencia

/**
 * Modificadores de clase para cada estadística
 * Valor 1.0 es normal, >1.0 es bonus, <1.0 es penalización
 */
export interface ClassModifiers {
  strength: number;
  agility: number;
  intelligence: number;
  charisma: number;
  constitution: number;
}

/**
 * Definición completa de una clase de personaje
 */
export interface CharacterClass {
  /** ID único de la clase */
  id: number;
  /** Nombre interno de la clase (en español) */
  name: string;
  /** Descripción de la clase */
  description: string;

  /** Multiplicador de HP base (1.0 = 100 HP base) */
  baseHp: number;
  /** Multiplicador de Mana base (1.0 = 100 Mana base) */
  baseMana: number;

  /** Si la clase puede usar magia */
  canUseMagic: boolean;

  /** Tipos de armas que la clase puede usar */
  allowedWeapons: WeaponType[];

  /** HP ganado por nivel */
  hpPerLevel: number;
  /** Mana ganado por nivel */
  manaPerLevel: number;

  /** Estadísticas principales de la clase (ordenadas por importancia) */
  primaryStats: PrimaryStat[];

  /** Modificadores de la clase para cada stat */
  classModifiers: ClassModifiers;

  /** Bonificación al daño crítico (porcentaje) */
  criticalBonus: number;

  /** Habilidades especiales desbloqueadas */
  specialAbilities: string[];
}

/**
 * IDs de las clases para referencia rápida
 */
export enum ClassId {
  GUERRERO = 1,
  MAGO = 2,
  PALADIN = 3,
  CLERIGO = 4,
  ASESINO = 5,
  BARDO = 6,
  DRUIDA = 7,
  ARQUERO = 8,
}

/**
 * Definiciones de todas las clases del Argentum Online
 */
export const CLASS_DEFINITIONS: Record<ClassId, CharacterClass> = {
  [ClassId.GUERRERO]: {
    id: ClassId.GUERRERO,
    name: 'Guerrero',
    description: 'Maestro del combate cuerpo a cuerpo. Posee la mayor resistencia física y domina todas las armas de combate cercano. Ideal para quienes prefieren la fuerza bruta.',

    baseHp: 1.5,      // HP muy alto
    baseMana: 0,      // Sin mana

    canUseMagic: false,

    allowedWeapons: ['sword', 'axe', 'mace', 'dagger', 'polearm', 'unarmed'],

    hpPerLevel: 12,
    manaPerLevel: 0,

    primaryStats: ['strength', 'constitution', 'agility'],

    classModifiers: {
      strength: 1.3,
      agility: 1.0,
      intelligence: 0.6,
      charisma: 0.8,
      constitution: 1.3,
    },

    criticalBonus: 10,

    specialAbilities: [
      'golpe_feroz',       // Golpe con daño aumentado
      'grito_guerra',      // Buff de ataque a aliados cercanos
      'resistencia',       // Reducción de daño temporal
      'furia',             // Aumenta daño pero reduce defensa
    ],
  },

  [ClassId.MAGO]: {
    id: ClassId.MAGO,
    name: 'Mago',
    description: 'Dominador de las artes arcanas. Posee el mayor poder mágico pero es frágil físicamente. Sus hechizos pueden devastar a múltiples enemigos.',

    baseHp: 0.6,      // HP muy bajo
    baseMana: 2.0,    // Mana muy alto

    canUseMagic: true,

    allowedWeapons: ['staff', 'dagger'],

    hpPerLevel: 4,
    manaPerLevel: 18,

    primaryStats: ['intelligence', 'charisma', 'constitution'],

    classModifiers: {
      strength: 0.5,
      agility: 0.7,
      intelligence: 1.5,
      charisma: 1.1,
      constitution: 0.6,
    },

    criticalBonus: 5,

    specialAbilities: [
      'bola_fuego',        // Daño de área
      'rayo',              // Daño single target alto
      'escudo_magico',     // Absorbe daño
      'teletransporte',    // Movimiento instantáneo
      'invocar_elemental', // Invoca criatura temporal
    ],
  },

  [ClassId.PALADIN]: {
    id: ClassId.PALADIN,
    name: 'Paladín',
    description: 'Guerrero sagrado que combina fuerza física con magia divina. Equilibrio entre combate y curación, ideal para proteger aliados.',

    baseHp: 1.3,      // HP alto
    baseMana: 0.5,    // Mana bajo

    canUseMagic: true,

    allowedWeapons: ['sword', 'mace', 'polearm', 'unarmed'],

    hpPerLevel: 10,
    manaPerLevel: 6,

    primaryStats: ['strength', 'constitution', 'intelligence'],

    classModifiers: {
      strength: 1.2,
      agility: 0.8,
      intelligence: 1.0,
      charisma: 1.1,
      constitution: 1.2,
    },

    criticalBonus: 8,

    specialAbilities: [
      'curar_heridas',     // Curación básica
      'golpe_sagrado',     // Daño extra vs no-muertos
      'escudo_divino',     // Inmunidad temporal
      'aura_proteccion',   // Buff defensivo a aliados
    ],
  },

  [ClassId.CLERIGO]: {
    id: ClassId.CLERIGO,
    name: 'Clérigo',
    description: 'Sanador devoto especializado en mantener vivos a sus aliados. Domina magia de curación y puede resucitar caídos.',

    baseHp: 1.0,      // HP medio
    baseMana: 1.2,    // Mana medio-alto

    canUseMagic: true,

    allowedWeapons: ['mace', 'staff'],

    hpPerLevel: 7,
    manaPerLevel: 12,

    primaryStats: ['intelligence', 'constitution', 'charisma'],

    classModifiers: {
      strength: 0.7,
      agility: 0.7,
      intelligence: 1.3,
      charisma: 1.2,
      constitution: 1.0,
    },

    criticalBonus: 5,

    specialAbilities: [
      'curar',             // Curación potente
      'resucitar',         // Revivir aliados
      'bendicion',         // Buff múltiple a aliados
      'purificar',         // Remover estados negativos
      'castigo_divino',    // Daño sagrado
    ],
  },

  [ClassId.ASESINO]: {
    id: ClassId.ASESINO,
    name: 'Asesino',
    description: 'Especialista en ataques furtivos y daño crítico. Domina las dagas y los venenos. Letal en combate uno contra uno.',

    baseHp: 0.9,      // HP medio-bajo
    baseMana: 0.4,    // Mana bajo

    canUseMagic: true, // Magia limitada (venenos, sigilo)

    allowedWeapons: ['dagger', 'sword', 'throwing'],

    hpPerLevel: 6,
    manaPerLevel: 4,

    primaryStats: ['agility', 'strength', 'intelligence'],

    classModifiers: {
      strength: 1.0,
      agility: 1.4,
      intelligence: 0.9,
      charisma: 0.7,
      constitution: 0.8,
    },

    criticalBonus: 30, // Muy alto crítico

    specialAbilities: [
      'ataque_furtivo',    // Daño masivo desde sigilo
      'envenenar',         // Daño over time
      'sigilo',            // Invisibilidad temporal
      'evasion',           // Esquivar siguiente ataque
      'apunalar_espalda',  // Daño crítico garantizado
    ],
  },

  [ClassId.BARDO]: {
    id: ClassId.BARDO,
    name: 'Bardo',
    description: 'Músico versátil que usa canciones para potenciar aliados y debilitar enemigos. Jack of all trades, master of support.',

    baseHp: 0.9,      // HP medio
    baseMana: 1.0,    // Mana medio

    canUseMagic: true,

    allowedWeapons: ['dagger', 'sword', 'bow'],

    hpPerLevel: 6,
    manaPerLevel: 10,

    primaryStats: ['charisma', 'intelligence', 'agility'],

    classModifiers: {
      strength: 0.8,
      agility: 1.1,
      intelligence: 1.1,
      charisma: 1.4,
      constitution: 0.9,
    },

    criticalBonus: 10,

    specialAbilities: [
      'cancion_valor',     // Buff de ataque a aliados
      'cancion_paz',       // Reduce agresión de enemigos
      'melodia_curativa',  // Curación lenta grupal
      'nota_discordante',  // Confusión a enemigos
      'inspiracion',       // Buff de experiencia
    ],
  },

  [ClassId.DRUIDA]: {
    id: ClassId.DRUIDA,
    name: 'Druida',
    description: 'Guardián de la naturaleza con poder para invocar criaturas y controlar los elementos. Versátil en magia ofensiva y de apoyo.',

    baseHp: 0.85,     // HP medio
    baseMana: 1.5,    // Mana alto

    canUseMagic: true,

    allowedWeapons: ['staff', 'dagger', 'mace'],

    hpPerLevel: 6,
    manaPerLevel: 14,

    primaryStats: ['intelligence', 'constitution', 'charisma'],

    classModifiers: {
      strength: 0.7,
      agility: 0.9,
      intelligence: 1.3,
      charisma: 1.0,
      constitution: 1.0,
    },

    criticalBonus: 8,

    specialAbilities: [
      'invocar_lobo',      // Invoca aliado animal
      'enredar',           // Inmoviliza enemigos
      'tormenta',          // Daño de área natural
      'regeneracion',      // Curación over time
      'forma_animal',      // Transformación temporal
    ],
  },

  [ClassId.ARQUERO]: {
    id: ClassId.ARQUERO,
    name: 'Arquero',
    description: 'Experto en combate a distancia. Domina arcos y ballestas con precisión mortal. Efectivo contra enemigos antes de que se acerquen.',

    baseHp: 0.85,     // HP medio
    baseMana: 0.3,    // Mana muy bajo

    canUseMagic: false,

    allowedWeapons: ['bow', 'crossbow', 'throwing', 'dagger'],

    hpPerLevel: 7,
    manaPerLevel: 2,

    primaryStats: ['agility', 'strength', 'constitution'],

    classModifiers: {
      strength: 1.0,
      agility: 1.4,
      intelligence: 0.7,
      charisma: 0.8,
      constitution: 0.9,
    },

    criticalBonus: 20, // Crítico alto

    specialAbilities: [
      'disparo_preciso',   // Daño aumentado, ignora armadura
      'lluvia_flechas',    // Daño de área
      'flecha_envenenada', // Daño + veneno
      'disparo_rapido',    // Múltiples disparos
      'ojo_aguila',        // Aumenta rango y crítico
    ],
  },
};

/**
 * Obtiene una clase por su ID
 */
export function getClassById(id: ClassId): CharacterClass {
  return CLASS_DEFINITIONS[id];
}

/**
 * Obtiene una clase por su nombre
 */
export function getClassByName(name: string): CharacterClass | undefined {
  return Object.values(CLASS_DEFINITIONS).find(
    (c) => c.name.toLowerCase() === name.toLowerCase()
  );
}

/**
 * Obtiene todas las clases disponibles
 */
export function getAllClasses(): CharacterClass[] {
  return Object.values(CLASS_DEFINITIONS);
}

/**
 * Verifica si una clase puede usar un tipo de arma
 */
export function canClassUseWeapon(classId: ClassId, weaponType: WeaponType): boolean {
  const characterClass = CLASS_DEFINITIONS[classId];
  return characterClass.allowedWeapons.includes(weaponType);
}

/**
 * Calcula el HP máximo para un personaje de cierta clase y nivel
 */
export function calculateMaxHp(classId: ClassId, level: number, baseHp: number = 100): number {
  const characterClass = CLASS_DEFINITIONS[classId];
  const baseClassHp = Math.floor(baseHp * characterClass.baseHp);
  const levelBonus = (level - 1) * characterClass.hpPerLevel;
  return baseClassHp + levelBonus;
}

/**
 * Calcula el Mana máximo para un personaje de cierta clase y nivel
 */
export function calculateMaxMana(classId: ClassId, level: number, baseMana: number = 100): number {
  const characterClass = CLASS_DEFINITIONS[classId];
  const baseClassMana = Math.floor(baseMana * characterClass.baseMana);
  const levelBonus = (level - 1) * characterClass.manaPerLevel;
  return baseClassMana + levelBonus;
}

/**
 * Aplica modificadores de clase a una estadística base
 */
export function applyClassModifier(
  classId: ClassId,
  stat: PrimaryStat,
  baseValue: number
): number {
  const characterClass = CLASS_DEFINITIONS[classId];
  const modifier = characterClass.classModifiers[stat];
  return Math.floor(baseValue * modifier);
}

/**
 * Obtiene el nombre de visualización de una clase
 */
export function getClassDisplayName(classId: ClassId): string {
  return CLASS_DEFINITIONS[classId].name;
}

/**
 * Verifica si una clase puede usar magia
 */
export function canClassUseMagic(classId: ClassId): boolean {
  return CLASS_DEFINITIONS[classId].canUseMagic;
}

/**
 * Obtiene las clases que pueden usar un tipo específico de arma
 */
export function getClassesForWeapon(weaponType: WeaponType): CharacterClass[] {
  return Object.values(CLASS_DEFINITIONS).filter(
    (c) => c.allowedWeapons.includes(weaponType)
  );
}

/**
 * Obtiene las clases que pueden usar magia
 */
export function getMagicClasses(): CharacterClass[] {
  return Object.values(CLASS_DEFINITIONS).filter((c) => c.canUseMagic);
}

/**
 * Obtiene las clases puramente físicas (sin magia)
 */
export function getPhysicalClasses(): CharacterClass[] {
  return Object.values(CLASS_DEFINITIONS).filter((c) => !c.canUseMagic);
}
