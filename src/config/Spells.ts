/**
 * Sistema de Hechizos del Argentum Online
 * Definiciones completas de todos los hechizos disponibles en el juego
 */

// Tipos de hechizos
export enum SpellType {
  DAMAGE = 'damage',
  HEALING = 'healing',
  BUFF = 'buff',
  DEBUFF = 'debuff',
  UTILITY = 'utility',
  SUMMON = 'summon'
}

// Elementos mágicos
export enum SpellElement {
  FIRE = 'fire',
  ICE = 'ice',
  LIGHTNING = 'lightning',
  NATURE = 'nature',
  HOLY = 'holy',
  DARK = 'dark',
  ARCANE = 'arcane'
}

// Efecto especial del hechizo
export interface SpellEffect {
  // Tipo de efecto
  effectType: 'dot' | 'stun' | 'slow' | 'invisibility' | 'summon' | 'resurrect' | 'cleanse' | 'none';
  // Duración del efecto en ms
  duration?: number;
  // Daño/curación por tick (para DoT/HoT)
  tickDamage?: number;
  // Intervalo entre ticks en ms
  tickInterval?: number;
  // Porcentaje de reducción de velocidad (para slow)
  slowPercent?: number;
  // ID del elemental a invocar (para summon)
  summonId?: number;
  // Datos adicionales específicos del efecto
  customData?: Record<string, unknown>;
}

// Interface principal de Hechizo
export interface Spell {
  // Identificador único del hechizo
  id: number;
  // Nombre del hechizo
  name: string;
  // Descripción del hechizo
  description: string;
  // Tipo de hechizo
  type: SpellType;
  // Elemento mágico
  element: SpellElement;
  // Costo de maná
  manaCost: number;
  // Costo de energía (0 si no consume)
  energyCost: number;
  // Tiempo de enfriamiento en milisegundos
  cooldown: number;
  // Nivel mínimo requerido para aprender
  levelRequired: number;
  // Habilidad de magia mínima requerida
  magicSkillRequired: number;
  // Daño base (para hechizos de daño)
  baseDamage?: number;
  // Curación base (para hechizos de curación)
  baseHealing?: number;
  // Alcance en tiles
  range: number;
  // Área de efecto en tiles (0 = objetivo único)
  areaOfEffect: number;
  // IDs de clases que pueden usar este hechizo
  // 1: Mago, 2: Clérigo, 3: Druida, 4: Bardo, 5: Nigromante, 6: Paladin
  allowedClasses: number[];
  // Efecto especial del hechizo
  effect?: SpellEffect;
  // Icono del hechizo (referencia al asset)
  icon?: string;
  // Sonido al lanzar
  castSound?: string;
  // Animación del proyectil/efecto
  animation?: string;
}

// Definición de todos los hechizos del Argentum Online
export const SPELLS: Record<number, Spell> = {
  // =====================
  // HECHIZOS DE CURACIÓN
  // =====================

  1: {
    id: 1,
    name: 'Curar Heridas Leves',
    description: 'Restaura una pequeña cantidad de vida al objetivo.',
    type: SpellType.HEALING,
    element: SpellElement.HOLY,
    manaCost: 15,
    energyCost: 0,
    cooldown: 1000,
    levelRequired: 1,
    magicSkillRequired: 1,
    baseHealing: 25,
    range: 1,
    areaOfEffect: 0,
    allowedClasses: [1, 2, 3, 4, 6], // Mago, Clérigo, Druida, Bardo, Paladin
    icon: 'spell_heal_minor',
    castSound: 'heal',
    animation: 'heal_sparkle'
  },

  2: {
    id: 2,
    name: 'Curar Heridas Graves',
    description: 'Restaura una cantidad considerable de vida al objetivo.',
    type: SpellType.HEALING,
    element: SpellElement.HOLY,
    manaCost: 45,
    energyCost: 0,
    cooldown: 2000,
    levelRequired: 5,
    magicSkillRequired: 20,
    baseHealing: 80,
    range: 1,
    areaOfEffect: 0,
    allowedClasses: [1, 2, 3, 6], // Mago, Clérigo, Druida, Paladin
    icon: 'spell_heal_major',
    castSound: 'heal',
    animation: 'heal_glow'
  },

  // =====================
  // HECHIZOS DE UTILIDAD
  // =====================

  3: {
    id: 3,
    name: 'Curar Veneno',
    description: 'Elimina el veneno del cuerpo del objetivo.',
    type: SpellType.UTILITY,
    element: SpellElement.NATURE,
    manaCost: 20,
    energyCost: 0,
    cooldown: 1500,
    levelRequired: 1,
    magicSkillRequired: 1,
    range: 1,
    areaOfEffect: 0,
    allowedClasses: [1, 2, 3, 4, 6], // Mago, Clérigo, Druida, Bardo, Paladin
    effect: {
      effectType: 'cleanse',
      customData: { removesPoison: true }
    },
    icon: 'spell_cure_poison',
    castSound: 'cleanse',
    animation: 'cleanse_green'
  },

  // =====================
  // HECHIZOS DE DAÑO
  // =====================

  4: {
    id: 4,
    name: 'Dardo Mágico',
    description: 'Lanza un proyectil de energía arcana contra el enemigo.',
    type: SpellType.DAMAGE,
    element: SpellElement.ARCANE,
    manaCost: 10,
    energyCost: 0,
    cooldown: 800,
    levelRequired: 1,
    magicSkillRequired: 5,
    baseDamage: 15,
    range: 8,
    areaOfEffect: 0,
    allowedClasses: [1, 2, 3, 4, 5], // Mago, Clérigo, Druida, Bardo, Nigromante
    icon: 'spell_magic_dart',
    castSound: 'magic_missile',
    animation: 'arcane_bolt'
  },

  5: {
    id: 5,
    name: 'Flecha Eléctrica',
    description: 'Dispara una flecha cargada de electricidad que electrocuta al objetivo.',
    type: SpellType.DAMAGE,
    element: SpellElement.LIGHTNING,
    manaCost: 35,
    energyCost: 0,
    cooldown: 1500,
    levelRequired: 8,
    magicSkillRequired: 25,
    baseDamage: 45,
    range: 10,
    areaOfEffect: 0,
    allowedClasses: [1, 3, 5], // Mago, Druida, Nigromante
    icon: 'spell_lightning_arrow',
    castSound: 'lightning',
    animation: 'lightning_bolt'
  },

  6: {
    id: 6,
    name: 'Tormenta de Fuego',
    description: 'Invoca una lluvia de fuego que daña a todos los enemigos en el área.',
    type: SpellType.DAMAGE,
    element: SpellElement.FIRE,
    manaCost: 80,
    energyCost: 0,
    cooldown: 5000,
    levelRequired: 15,
    magicSkillRequired: 45,
    baseDamage: 70,
    range: 8,
    areaOfEffect: 3,
    allowedClasses: [1, 5], // Mago, Nigromante
    effect: {
      effectType: 'dot',
      duration: 3000,
      tickDamage: 10,
      tickInterval: 1000
    },
    icon: 'spell_firestorm',
    castSound: 'fire_explosion',
    animation: 'fire_rain'
  },

  7: {
    id: 7,
    name: 'Descarga Eléctrica',
    description: 'Libera una poderosa descarga eléctrica que puede paralizar temporalmente.',
    type: SpellType.DAMAGE,
    element: SpellElement.LIGHTNING,
    manaCost: 100,
    energyCost: 0,
    cooldown: 4000,
    levelRequired: 20,
    magicSkillRequired: 60,
    baseDamage: 95,
    range: 6,
    areaOfEffect: 2,
    allowedClasses: [1, 5], // Mago, Nigromante
    effect: {
      effectType: 'stun',
      duration: 1500
    },
    icon: 'spell_shock',
    castSound: 'thunder',
    animation: 'chain_lightning'
  },

  // =====================
  // HECHIZOS DE DEBUFF
  // =====================

  8: {
    id: 8,
    name: 'Paralizar',
    description: 'Paraliza al objetivo impidiéndole moverse o atacar.',
    type: SpellType.DEBUFF,
    element: SpellElement.ARCANE,
    manaCost: 55,
    energyCost: 0,
    cooldown: 8000,
    levelRequired: 12,
    magicSkillRequired: 35,
    range: 6,
    areaOfEffect: 0,
    allowedClasses: [1, 2, 5], // Mago, Clérigo, Nigromante
    effect: {
      effectType: 'stun',
      duration: 3000
    },
    icon: 'spell_paralyze',
    castSound: 'paralyze',
    animation: 'purple_chains'
  },

  9: {
    id: 9,
    name: 'Inmovilizar',
    description: 'Atrapa al objetivo impidiendo cualquier movimiento por un tiempo prolongado.',
    type: SpellType.DEBUFF,
    element: SpellElement.ICE,
    manaCost: 90,
    energyCost: 0,
    cooldown: 12000,
    levelRequired: 18,
    magicSkillRequired: 55,
    range: 7,
    areaOfEffect: 0,
    allowedClasses: [1, 5], // Mago, Nigromante
    effect: {
      effectType: 'stun',
      duration: 6000
    },
    icon: 'spell_immobilize',
    castSound: 'freeze',
    animation: 'ice_prison'
  },

  // =====================
  // HECHIZOS DE UTILIDAD AVANZADA
  // =====================

  10: {
    id: 10,
    name: 'Invisibilidad',
    description: 'Vuelve invisible al lanzador, permitiéndole pasar desapercibido.',
    type: SpellType.UTILITY,
    element: SpellElement.ARCANE,
    manaCost: 120,
    energyCost: 0,
    cooldown: 30000,
    levelRequired: 25,
    magicSkillRequired: 87,
    range: 0, // Self-cast
    areaOfEffect: 0,
    allowedClasses: [1, 5], // Mago, Nigromante
    effect: {
      effectType: 'invisibility',
      duration: 15000
    },
    icon: 'spell_invisibility',
    castSound: 'vanish',
    animation: 'fade_out'
  },

  // =====================
  // HECHIZOS DE INVOCACIÓN
  // =====================

  11: {
    id: 11,
    name: 'Invocar Elemental',
    description: 'Invoca un poderoso elemental que lucha junto al lanzador.',
    type: SpellType.SUMMON,
    element: SpellElement.ARCANE,
    manaCost: 150,
    energyCost: 20,
    cooldown: 60000,
    levelRequired: 28,
    magicSkillRequired: 90,
    range: 3,
    areaOfEffect: 0,
    allowedClasses: [1, 3, 5], // Mago, Druida, Nigromante
    effect: {
      effectType: 'summon',
      duration: 120000, // 2 minutos
      summonId: 101 // ID del elemental en la tabla de NPCs
    },
    icon: 'spell_summon_elemental',
    castSound: 'summon',
    animation: 'portal_open'
  },

  // =====================
  // HECHIZOS SUPREMOS
  // =====================

  12: {
    id: 12,
    name: 'Apocalipsis',
    description: 'Desata el poder arcano más destructivo, aniquilando a todos los enemigos cercanos.',
    type: SpellType.DAMAGE,
    element: SpellElement.ARCANE,
    manaCost: 200,
    energyCost: 50,
    cooldown: 120000, // 2 minutos
    levelRequired: 35,
    magicSkillRequired: 100,
    baseDamage: 250,
    range: 0, // Centrado en el lanzador
    areaOfEffect: 5,
    allowedClasses: [1], // Solo Mago
    effect: {
      effectType: 'dot',
      duration: 5000,
      tickDamage: 25,
      tickInterval: 500
    },
    icon: 'spell_apocalypse',
    castSound: 'apocalypse',
    animation: 'massive_explosion'
  },

  13: {
    id: 13,
    name: 'Resucitar',
    description: 'Devuelve la vida a un personaje caído, restaurando parte de su vitalidad.',
    type: SpellType.UTILITY,
    element: SpellElement.HOLY,
    manaCost: 180,
    energyCost: 30,
    cooldown: 300000, // 5 minutos
    levelRequired: 30,
    magicSkillRequired: 85,
    baseHealing: 50, // Porcentaje de vida con el que resucita
    range: 2,
    areaOfEffect: 0,
    allowedClasses: [2, 6], // Clérigo, Paladin
    effect: {
      effectType: 'resurrect',
      customData: { healthPercent: 50, manaPercent: 25 }
    },
    icon: 'spell_resurrect',
    castSound: 'divine_light',
    animation: 'holy_ascend'
  }
};

// =====================
// FUNCIONES AUXILIARES
// =====================

/**
 * Obtiene un hechizo por su ID
 */
export function getSpellById(id: number): Spell | undefined {
  return SPELLS[id];
}

/**
 * Obtiene todos los hechizos de un tipo específico
 */
export function getSpellsByType(type: SpellType): Spell[] {
  return Object.values(SPELLS).filter(spell => spell.type === type);
}

/**
 * Obtiene todos los hechizos de un elemento específico
 */
export function getSpellsByElement(element: SpellElement): Spell[] {
  return Object.values(SPELLS).filter(spell => spell.element === element);
}

/**
 * Obtiene los hechizos disponibles para una clase específica
 */
export function getSpellsForClass(classId: number): Spell[] {
  return Object.values(SPELLS).filter(spell =>
    spell.allowedClasses.includes(classId)
  );
}

/**
 * Obtiene los hechizos que un jugador puede aprender según su nivel y magia
 */
export function getLearnableSpells(
  classId: number,
  level: number,
  magicSkill: number
): Spell[] {
  return Object.values(SPELLS).filter(spell =>
    spell.allowedClasses.includes(classId) &&
    spell.levelRequired <= level &&
    spell.magicSkillRequired <= magicSkill
  );
}

/**
 * Verifica si un jugador puede lanzar un hechizo
 */
export function canCastSpell(
  spell: Spell,
  classId: number,
  level: number,
  magicSkill: number,
  currentMana: number,
  currentEnergy: number
): { canCast: boolean; reason?: string } {
  if (!spell.allowedClasses.includes(classId)) {
    return { canCast: false, reason: 'Tu clase no puede usar este hechizo.' };
  }

  if (level < spell.levelRequired) {
    return { canCast: false, reason: `Necesitas nivel ${spell.levelRequired}.` };
  }

  if (magicSkill < spell.magicSkillRequired) {
    return { canCast: false, reason: `Necesitas ${spell.magicSkillRequired} de magia.` };
  }

  if (currentMana < spell.manaCost) {
    return { canCast: false, reason: 'No tienes suficiente maná.' };
  }

  if (currentEnergy < spell.energyCost) {
    return { canCast: false, reason: 'No tienes suficiente energía.' };
  }

  return { canCast: true };
}

/**
 * Calcula el daño real de un hechizo basado en la habilidad de magia del lanzador
 */
export function calculateSpellDamage(
  spell: Spell,
  magicSkill: number,
  targetResistance: number = 0
): number {
  if (!spell.baseDamage) return 0;

  // Fórmula: daño base * (1 + magia/100) * (1 - resistencia/100)
  const skillModifier = 1 + (magicSkill / 100);
  const resistanceModifier = 1 - (targetResistance / 100);

  // Añadir variación aleatoria del 10%
  const variance = 0.9 + Math.random() * 0.2;

  return Math.floor(spell.baseDamage * skillModifier * resistanceModifier * variance);
}

/**
 * Calcula la curación real de un hechizo basado en la habilidad de magia del lanzador
 */
export function calculateSpellHealing(spell: Spell, magicSkill: number): number {
  if (!spell.baseHealing) return 0;

  // Fórmula: curación base * (1 + magia/100)
  const skillModifier = 1 + (magicSkill / 100);

  // Añadir variación aleatoria del 10%
  const variance = 0.9 + Math.random() * 0.2;

  return Math.floor(spell.baseHealing * skillModifier * variance);
}

// IDs de clases para referencia
export const CLASS_IDS = {
  MAGO: 1,
  CLERIGO: 2,
  DRUIDA: 3,
  BARDO: 4,
  NIGROMANTE: 5,
  PALADIN: 6
} as const;

// Nombres de clases en español
export const CLASS_NAMES: Record<number, string> = {
  1: 'Mago',
  2: 'Clérigo',
  3: 'Druida',
  4: 'Bardo',
  5: 'Nigromante',
  6: 'Paladín'
};
