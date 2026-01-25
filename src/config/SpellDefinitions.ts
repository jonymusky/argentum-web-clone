// Definiciones de hechizos del juego - Adaptado de Argentum Online

export type SpellType = 'damage' | 'heal' | 'buff' | 'debuff' | 'summon' | 'utility';
export type SpellElement = 'fire' | 'ice' | 'lightning' | 'earth' | 'holy' | 'dark' | 'arcane' | 'nature';
export type TargetType = 'enemy' | 'self' | 'ally' | 'ground' | 'all_enemies';

export interface SpellDefinition {
  id: number;
  name: string;
  description: string;
  type: SpellType;
  element: SpellElement;
  targetType: TargetType;
  manaCost: number;
  damage: number;          // Daño base (o curación si es heal)
  radius: number;          // Radio de área de efecto en píxeles (0 = single target)
  range: number;           // Alcance máximo en píxeles
  cooldown: number;        // Cooldown en ms
  requiredLevel: number;   // Nivel mínimo para aprender
  magicSkillRequired?: number; // Habilidad mágica requerida
  projectileSpeed?: number; // Velocidad del proyectil (0 = instantáneo)
  effectColor: number;     // Color del efecto visual
  // Efectos adicionales
  effects?: {
    slow?: number;         // Porcentaje de ralentización
    burn?: number;         // Daño por segundo
    stun?: number;         // Duración del stun en ms
    freeze?: number;       // Duración del freeze en ms
    healOverTime?: number; // Curación por segundo
    poison?: number;       // Daño de veneno por segundo
    invisible?: boolean;   // Otorga invisibilidad
    paralysis?: number;    // Duración de parálisis en ms
  };
}

// Base de datos de hechizos - Argentum Online
export const SPELL_DATABASE: Record<number, SpellDefinition> = {
  // === HECHIZOS DE CURACIÓN ===
  1: {
    id: 1,
    name: 'Curar Heridas Leves',
    description: 'Restaura una pequeña cantidad de vida',
    type: 'heal',
    element: 'holy',
    targetType: 'self',
    manaCost: 10,
    damage: 25, // Curación
    radius: 0,
    range: 0,
    cooldown: 1500,
    requiredLevel: 1,
    magicSkillRequired: 1,
    projectileSpeed: 0,
    effectColor: 0x88ff88
  },
  2: {
    id: 2,
    name: 'Curar Heridas Graves',
    description: 'Restaura una cantidad moderada de vida',
    type: 'heal',
    element: 'holy',
    targetType: 'self',
    manaCost: 25,
    damage: 80, // Curación
    radius: 0,
    range: 0,
    cooldown: 3000,
    requiredLevel: 5,
    magicSkillRequired: 20,
    projectileSpeed: 0,
    effectColor: 0x44ff44
  },
  3: {
    id: 3,
    name: 'Curar Veneno',
    description: 'Elimina el veneno del cuerpo',
    type: 'utility',
    element: 'nature',
    targetType: 'self',
    manaCost: 15,
    damage: 0,
    radius: 0,
    range: 0,
    cooldown: 2000,
    requiredLevel: 1,
    magicSkillRequired: 1,
    projectileSpeed: 0,
    effectColor: 0x00ff00
  },

  // === HECHIZOS DE DAÑO ARCANO ===
  4: {
    id: 4,
    name: 'Dardo Mágico',
    description: 'Dispara un proyectil de energía mágica',
    type: 'damage',
    element: 'arcane',
    targetType: 'enemy',
    manaCost: 8,
    damage: 18,
    radius: 0,
    range: 200,
    cooldown: 500,
    requiredLevel: 1,
    magicSkillRequired: 5,
    projectileSpeed: 450,
    effectColor: 0xaa44ff
  },

  // === HECHIZOS ELÉCTRICOS ===
  5: {
    id: 5,
    name: 'Flecha Eléctrica',
    description: 'Dispara una flecha de energía eléctrica',
    type: 'damage',
    element: 'lightning',
    targetType: 'enemy',
    manaCost: 20,
    damage: 35,
    radius: 0,
    range: 250,
    cooldown: 1000,
    requiredLevel: 8,
    magicSkillRequired: 25,
    projectileSpeed: 600,
    effectColor: 0xffff00
  },
  7: {
    id: 7,
    name: 'Descarga Eléctrica',
    description: 'Libera una poderosa descarga eléctrica',
    type: 'damage',
    element: 'lightning',
    targetType: 'enemy',
    manaCost: 60,
    damage: 80,
    radius: 40,
    range: 200,
    cooldown: 3000,
    requiredLevel: 20,
    magicSkillRequired: 60,
    projectileSpeed: 0,
    effectColor: 0xffffaa,
    effects: { stun: 500 }
  },

  // === HECHIZOS DE FUEGO ===
  6: {
    id: 6,
    name: 'Tormenta de Fuego',
    description: 'Invoca una lluvia de fuego devastadora',
    type: 'damage',
    element: 'fire',
    targetType: 'ground',
    manaCost: 80,
    damage: 100,
    radius: 100,
    range: 300,
    cooldown: 5000,
    requiredLevel: 15,
    magicSkillRequired: 45,
    projectileSpeed: 0,
    effectColor: 0xff4400,
    effects: { burn: 10 }
  },

  // === HECHIZOS DE CONTROL ===
  8: {
    id: 8,
    name: 'Paralizar',
    description: 'Paraliza al objetivo temporalmente',
    type: 'debuff',
    element: 'arcane',
    targetType: 'enemy',
    manaCost: 35,
    damage: 0,
    radius: 0,
    range: 150,
    cooldown: 4000,
    requiredLevel: 12,
    magicSkillRequired: 35,
    projectileSpeed: 0,
    effectColor: 0x8888ff,
    effects: { paralysis: 3000 }
  },
  9: {
    id: 9,
    name: 'Inmovilizar',
    description: 'Congela al objetivo en su lugar',
    type: 'debuff',
    element: 'ice',
    targetType: 'enemy',
    manaCost: 55,
    damage: 15,
    radius: 0,
    range: 180,
    cooldown: 5000,
    requiredLevel: 18,
    magicSkillRequired: 55,
    projectileSpeed: 0,
    effectColor: 0x88ccff,
    effects: { freeze: 5000 }
  },

  // === HECHIZOS DE UTILIDAD ===
  10: {
    id: 10,
    name: 'Invisibilidad',
    description: 'Te vuelve invisible por un tiempo',
    type: 'utility',
    element: 'arcane',
    targetType: 'self',
    manaCost: 87,
    damage: 0,
    radius: 0,
    range: 0,
    cooldown: 30000,
    requiredLevel: 25,
    magicSkillRequired: 87,
    projectileSpeed: 0,
    effectColor: 0xaaaaff,
    effects: { invisible: true }
  },

  // === HECHIZOS DE INVOCACIÓN ===
  11: {
    id: 11,
    name: 'Invocar Elemental',
    description: 'Invoca un elemental para que luche a tu lado',
    type: 'summon',
    element: 'arcane',
    targetType: 'ground',
    manaCost: 100,
    damage: 0,
    radius: 0,
    range: 100,
    cooldown: 60000,
    requiredLevel: 28,
    magicSkillRequired: 90,
    projectileSpeed: 0,
    effectColor: 0x00ffff
  },

  // === HECHIZOS DE ALTO NIVEL ===
  12: {
    id: 12,
    name: 'Apocalipsis',
    description: 'El hechizo más devastador, daña a todos los enemigos',
    type: 'damage',
    element: 'arcane',
    targetType: 'all_enemies',
    manaCost: 1200,
    damage: 500,
    radius: 500,
    range: 0,
    cooldown: 120000,
    requiredLevel: 35,
    magicSkillRequired: 100,
    projectileSpeed: 0,
    effectColor: 0xff00ff
  },
  13: {
    id: 13,
    name: 'Resucitar',
    description: 'Devuelve la vida a un aliado caído',
    type: 'heal',
    element: 'holy',
    targetType: 'ally',
    manaCost: 300,
    damage: 999, // Curación completa
    radius: 0,
    range: 100,
    cooldown: 60000,
    requiredLevel: 30,
    magicSkillRequired: 85,
    projectileSpeed: 0,
    effectColor: 0xffffaa
  },

  // === HECHIZOS ADICIONALES (compatibilidad) ===
  20: {
    id: 20,
    name: 'Chispa',
    description: 'Descarga eléctrica básica',
    type: 'damage',
    element: 'lightning',
    targetType: 'enemy',
    manaCost: 8,
    damage: 15,
    radius: 0,
    range: 180,
    cooldown: 400,
    requiredLevel: 1,
    projectileSpeed: 800,
    effectColor: 0xffff00
  },
  30: {
    id: 30,
    name: 'Bola de Fuego',
    description: 'Lanza una bola de fuego explosiva',
    type: 'damage',
    element: 'fire',
    targetType: 'ground',
    manaCost: 25,
    damage: 35,
    radius: 60,
    range: 250,
    cooldown: 1500,
    requiredLevel: 5,
    projectileSpeed: 300,
    effectColor: 0xff6600,
    effects: { burn: 5 }
  },
  40: {
    id: 40,
    name: 'Rayo de Escarcha',
    description: 'Dispara un rayo helado',
    type: 'damage',
    element: 'ice',
    targetType: 'enemy',
    manaCost: 12,
    damage: 18,
    radius: 0,
    range: 200,
    cooldown: 600,
    requiredLevel: 1,
    projectileSpeed: 450,
    effectColor: 0x44aaff,
    effects: { slow: 30 }
  }
};

// Hechizos iniciales por defecto (nivel 1) - Argentum style
export const STARTING_SPELLS = [1, 3, 4, 20, 40]; // Curar leves, Curar veneno, Dardo mágico, Chispa, Rayo escarcha

// Clases que NO pueden usar magia (no reciben hechizos)
const NON_MAGIC_CLASSES = ['warrior', 'archer'];

// Hechizos iniciales según la clase
const CLASS_STARTING_SPELLS: Record<string, number[]> = {
  mage: [1, 3, 4, 20, 40],      // Todos los hechizos básicos
  cleric: [1, 2, 3],             // Solo curación
  paladin: [1, 3],               // Curación básica
  druid: [1, 3, 40],             // Curación y naturaleza (escarcha)
  bard: [1, 3, 4],               // Curación y dardo mágico
  assassin: [3, 10],             // Curar veneno e invisibilidad (si nivel suficiente)
};

/**
 * Obtiene los hechizos iniciales para una clase específica
 * Las clases sin magia (warrior, archer) no reciben hechizos
 */
export function getStartingSpellsForClass(playerClass: string): number[] {
  // Clases sin magia no tienen hechizos
  if (NON_MAGIC_CLASSES.includes(playerClass.toLowerCase())) {
    return [];
  }

  // Buscar hechizos específicos de la clase
  const classSpells = CLASS_STARTING_SPELLS[playerClass.toLowerCase()];
  if (classSpells) {
    // Filtrar solo hechizos que el personaje puede usar a nivel 1
    return classSpells.filter(spellId => {
      const spell = SPELL_DATABASE[spellId];
      return spell && spell.requiredLevel <= 1;
    });
  }

  // Fallback: clases mágicas no definidas reciben hechizos básicos
  return STARTING_SPELLS.filter(spellId => {
    const spell = SPELL_DATABASE[spellId];
    return spell && spell.requiredLevel <= 1;
  });
}

// Helper para obtener definición de hechizo
export function getSpellDefinition(spellId: number): SpellDefinition | undefined {
  return SPELL_DATABASE[spellId];
}

// Helper para obtener hechizos disponibles por nivel
export function getSpellsForLevel(level: number): SpellDefinition[] {
  return Object.values(SPELL_DATABASE).filter(spell => spell.requiredLevel <= level);
}

// Helper para obtener color del elemento
export function getElementColor(element: SpellElement): number {
  switch (element) {
    case 'fire': return 0xff4400;
    case 'ice': return 0x44aaff;
    case 'lightning': return 0xffff00;
    case 'earth': return 0x886644;
    case 'holy': return 0x88ff88;
    case 'dark': return 0x880088;
    case 'arcane': return 0xaa44ff;
    case 'nature': return 0x00ff00;
    default: return 0xffffff;
  }
}
