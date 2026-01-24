// Definiciones de hechizos del juego

export type SpellType = 'damage' | 'heal' | 'buff' | 'debuff' | 'summon';
export type SpellElement = 'fire' | 'ice' | 'lightning' | 'earth' | 'holy' | 'dark' | 'arcane';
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
  projectileSpeed?: number; // Velocidad del proyectil (0 = instantáneo)
  effectColor: number;     // Color del efecto visual
  // Efectos adicionales
  effects?: {
    slow?: number;         // Porcentaje de ralentización
    burn?: number;         // Daño por segundo
    stun?: number;         // Duración del stun en ms
    freeze?: number;       // Duración del freeze en ms
    healOverTime?: number; // Curación por segundo
  };
}

// Base de datos de hechizos
export const SPELL_DATABASE: Record<number, SpellDefinition> = {
  // === HECHIZOS DE FUEGO ===
  1: {
    id: 1,
    name: 'Descarga Ígnea',
    description: 'Lanza una pequeña bola de fuego',
    type: 'damage',
    element: 'fire',
    targetType: 'enemy',
    manaCost: 10,
    damage: 20,
    radius: 0,
    range: 200,
    cooldown: 500,
    requiredLevel: 1,
    projectileSpeed: 400,
    effectColor: 0xff4400
  },
  2: {
    id: 2,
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
  3: {
    id: 3,
    name: 'Infierno',
    description: 'Invoca una lluvia de fuego en un área',
    type: 'damage',
    element: 'fire',
    targetType: 'ground',
    manaCost: 50,
    damage: 60,
    radius: 100,
    range: 300,
    cooldown: 5000,
    requiredLevel: 15,
    projectileSpeed: 0,
    effectColor: 0xff2200,
    effects: { burn: 10 }
  },

  // === HECHIZOS DE HIELO ===
  10: {
    id: 10,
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
  },
  11: {
    id: 11,
    name: 'Cono de Frío',
    description: 'Lanza un cono de aire helado',
    type: 'damage',
    element: 'ice',
    targetType: 'ground',
    manaCost: 20,
    damage: 25,
    radius: 50,
    range: 150,
    cooldown: 1200,
    requiredLevel: 4,
    projectileSpeed: 0,
    effectColor: 0x88ccff,
    effects: { slow: 50 }
  },
  12: {
    id: 12,
    name: 'Ventisca',
    description: 'Invoca una tormenta de nieve',
    type: 'damage',
    element: 'ice',
    targetType: 'ground',
    manaCost: 45,
    damage: 40,
    radius: 120,
    range: 250,
    cooldown: 4000,
    requiredLevel: 12,
    projectileSpeed: 0,
    effectColor: 0xaaddff,
    effects: { slow: 70, freeze: 1000 }
  },

  // === HECHIZOS DE RAYO ===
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
  21: {
    id: 21,
    name: 'Rayo',
    description: 'Invoca un poderoso rayo',
    type: 'damage',
    element: 'lightning',
    targetType: 'enemy',
    manaCost: 30,
    damage: 50,
    radius: 30,
    range: 300,
    cooldown: 2000,
    requiredLevel: 8,
    projectileSpeed: 0,
    effectColor: 0xffffaa,
    effects: { stun: 500 }
  },
  22: {
    id: 22,
    name: 'Tormenta Eléctrica',
    description: 'Invoca múltiples rayos en un área',
    type: 'damage',
    element: 'lightning',
    targetType: 'ground',
    manaCost: 60,
    damage: 70,
    radius: 100,
    range: 280,
    cooldown: 6000,
    requiredLevel: 18,
    projectileSpeed: 0,
    effectColor: 0xeeff44,
    effects: { stun: 800 }
  },

  // === HECHIZOS DE TIERRA ===
  30: {
    id: 30,
    name: 'Piedra Mágica',
    description: 'Lanza una roca encantada',
    type: 'damage',
    element: 'earth',
    targetType: 'enemy',
    manaCost: 10,
    damage: 22,
    radius: 0,
    range: 180,
    cooldown: 700,
    requiredLevel: 2,
    projectileSpeed: 350,
    effectColor: 0x886644
  },
  31: {
    id: 31,
    name: 'Temblor',
    description: 'Sacude la tierra dañando enemigos cercanos',
    type: 'damage',
    element: 'earth',
    targetType: 'ground',
    manaCost: 35,
    damage: 40,
    radius: 80,
    range: 100,
    cooldown: 2500,
    requiredLevel: 10,
    projectileSpeed: 0,
    effectColor: 0x664422,
    effects: { stun: 300 }
  },

  // === HECHIZOS DE CURACIÓN ===
  40: {
    id: 40,
    name: 'Curar Heridas Leves',
    description: 'Cura heridas menores',
    type: 'heal',
    element: 'holy',
    targetType: 'self',
    manaCost: 15,
    damage: 30, // Curación
    radius: 0,
    range: 0,
    cooldown: 2000,
    requiredLevel: 1,
    projectileSpeed: 0,
    effectColor: 0x88ff88
  },
  41: {
    id: 41,
    name: 'Curar Heridas Graves',
    description: 'Cura heridas importantes',
    type: 'heal',
    element: 'holy',
    targetType: 'self',
    manaCost: 35,
    damage: 80, // Curación
    radius: 0,
    range: 0,
    cooldown: 4000,
    requiredLevel: 8,
    projectileSpeed: 0,
    effectColor: 0x44ff44
  },
  42: {
    id: 42,
    name: 'Resurrección',
    description: 'Restaura completamente la salud',
    type: 'heal',
    element: 'holy',
    targetType: 'self',
    manaCost: 80,
    damage: 999, // Curación completa
    radius: 0,
    range: 0,
    cooldown: 30000,
    requiredLevel: 20,
    projectileSpeed: 0,
    effectColor: 0xffffaa
  },

  // === HECHIZOS OSCUROS ===
  50: {
    id: 50,
    name: 'Toque Vampírico',
    description: 'Drena vida del enemigo',
    type: 'damage',
    element: 'dark',
    targetType: 'enemy',
    manaCost: 20,
    damage: 25,
    radius: 0,
    range: 100,
    cooldown: 1500,
    requiredLevel: 6,
    projectileSpeed: 0,
    effectColor: 0x880088
  },
  51: {
    id: 51,
    name: 'Maldición',
    description: 'Debilita a los enemigos en un área',
    type: 'debuff',
    element: 'dark',
    targetType: 'ground',
    manaCost: 30,
    damage: 10,
    radius: 70,
    range: 200,
    cooldown: 5000,
    requiredLevel: 10,
    projectileSpeed: 0,
    effectColor: 0x440066
  },

  // === HECHIZOS ARCANOS ===
  60: {
    id: 60,
    name: 'Misil Mágico',
    description: 'Dispara un proyectil de energía pura',
    type: 'damage',
    element: 'arcane',
    targetType: 'enemy',
    manaCost: 8,
    damage: 18,
    radius: 0,
    range: 220,
    cooldown: 450,
    requiredLevel: 1,
    projectileSpeed: 500,
    effectColor: 0xaa44ff
  },
  61: {
    id: 61,
    name: 'Explosión Arcana',
    description: 'Libera energía arcana explosiva',
    type: 'damage',
    element: 'arcane',
    targetType: 'ground',
    manaCost: 40,
    damage: 55,
    radius: 80,
    range: 200,
    cooldown: 3000,
    requiredLevel: 12,
    projectileSpeed: 0,
    effectColor: 0xcc66ff
  }
};

// Hechizos iniciales por defecto (nivel 1)
export const STARTING_SPELLS = [1, 10, 20, 40, 60]; // Fuego, Hielo, Rayo, Curación, Arcano básicos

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
    default: return 0xffffff;
  }
}
