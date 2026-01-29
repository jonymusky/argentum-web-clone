// Definiciones de mapas y conexiones para el sistema de cambio de mapas

import { ItemSpawn } from './ItemDefinitions';

export type Direction = 'north' | 'south' | 'east' | 'west';

export interface MapExit {
  direction: Direction;
  destinationMapId: number;
  tileRange: { start: number; end: number };
  spawnPosition: { x: number; y: number };
}

export interface NPCData {
  x: number;
  y: number;
  name: string;
  sprite: string;
  dialog: string;
}

export interface EnemyData {
  x: number;
  y: number;
  name: string;
  hp: number;
  exp: number;
  gold: number;
  /** Daño mínimo del ataque */
  minDamage?: number;
  /** Daño máximo del ataque */
  maxDamage?: number;
  /** Cooldown de ataque en ms (default: 1500) */
  attackCooldown?: number;
  /** Rango de detección en píxeles (default: 150) */
  aggroRange?: number;
  /** Rango de ataque en píxeles (default: 40) */
  attackRange?: number;
  drops?: { itemId: number; chance: number; minQty: number; maxQty: number }[];
}

/** Datos de guardia de ciudad - solo ataca criminales */
export interface GuardData {
  x: number;
  y: number;
  name: string;
  hp: number;
  minDamage: number;
  maxDamage: number;
  attackCooldown?: number;
  aggroRange?: number;
  attackRange?: number;
  dialog: string;
}

export interface DecorationData {
  type: 'tree' | 'fountain' | 'building' | 'rock' | 'chest' | 'sign';
  x: number;
  y: number;
  name?: string;
  color?: number;
}

export interface PathRange {
  orientation: 'horizontal' | 'vertical';
  fixed: number;
  start: number;
  end: number;
  width: number;
}

export interface MapDefinition {
  id: number;
  name: string;
  displayName: string;
  width: number;
  height: number;
  exits: MapExit[];
  paths: PathRange[];
  npcs: NPCData[];
  enemies: EnemyData[];
  guards?: GuardData[];  // Guardias que atacan criminales
  decorations: DecorationData[];
  items: ItemSpawn[];
  waterBorderWidth: number;
  defaultSpawn: { x: number; y: number };
  ambientColor?: number; // Color de ambiente del mapa
  dangerLevel?: number;  // 1-5, para indicar dificultad
  floorType?: 'grass' | 'dungeon' | 'snow' | 'sand' | 'swamp'; // Tipo de suelo del mapa
  isSafeZone?: boolean;  // Zona segura donde no se permite PvP (ciudades)
}

// ============ DEFINICIONES DE MAPAS ============

export const MAP_DEFINITIONS: Record<number, MapDefinition> = {
  // ============================================
  // MAPA 1: Ciudad de Ullathorpe (Centro)
  // ============================================
  1: {
    id: 1,
    name: 'ullathorpe',
    displayName: 'Ciudad de Ullathorpe',
    width: 50,
    height: 38,
    waterBorderWidth: 2,
    defaultSpawn: { x: 15, y: 15 },
    dangerLevel: 1,
    isSafeZone: true, // Ciudad - zona segura, no se permite PvP
    exits: [
      { direction: 'east', destinationMapId: 2, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 7, y: 15 } },
      { direction: 'south', destinationMapId: 3, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 15, y: 7 } },
      { direction: 'north', destinationMapId: 6, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 15, y: 34 } },
      { direction: 'west', destinationMapId: 8, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 38, y: 15 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 15, start: 2, end: 35, width: 4 },
      { orientation: 'horizontal', fixed: 15, start: 2, end: 47, width: 4 }
    ],
    npcs: [
      { x: 10, y: 10, name: 'Herrero', sprite: 'npc-blacksmith', dialog: '¿Necesitas reparar tu equipo?' },
      { x: 26, y: 10, name: 'Comerciante', sprite: 'npc-merchant', dialog: '¡Tengo las mejores ofertas!' },
      { x: 10, y: 26, name: 'Tabernero', sprite: 'npc-innkeeper', dialog: '¿Una cerveza, aventurero?' },
      { x: 26, y: 26, name: 'Sacerdote', sprite: 'npc-priest', dialog: 'Que los dioses te protejan.' },
      { x: 16, y: 10, name: 'Guardia', sprite: 'npc-guard', dialog: 'Mantén la paz en la ciudad.' }
    ],
    enemies: [
      { x: 35, y: 8, name: 'Lobo', hp: 30, exp: 15, gold: 5, minDamage: 6, maxDamage: 12, drops: [{ itemId: 309, chance: 0.3, minQty: 1, maxQty: 2 }] },
      { x: 38, y: 12, name: 'Lobo', hp: 30, exp: 15, gold: 5, minDamage: 6, maxDamage: 12, drops: [{ itemId: 309, chance: 0.3, minQty: 1, maxQty: 2 }] },
      { x: 40, y: 28, name: 'Araña Gigante', hp: 25, exp: 10, gold: 3, minDamage: 5, maxDamage: 10, drops: [{ itemId: 310, chance: 0.25, minQty: 1, maxQty: 1 }] },
      { x: 42, y: 30, name: 'Araña Gigante', hp: 25, exp: 10, gold: 3, minDamage: 5, maxDamage: 10 },
      { x: 32, y: 32, name: 'Esqueleto', hp: 50, exp: 25, gold: 10, minDamage: 8, maxDamage: 15, drops: [{ itemId: 311, chance: 0.4, minQty: 1, maxQty: 3 }] },
      { x: 36, y: 34, name: 'Esqueleto', hp: 50, exp: 25, gold: 10, minDamage: 8, maxDamage: 15 },
      { x: 44, y: 6, name: 'Bandido', hp: 40, exp: 20, gold: 15, minDamage: 7, maxDamage: 14, drops: [{ itemId: 101, chance: 0.1, minQty: 1, maxQty: 1 }] },
      { x: 45, y: 20, name: 'Goblin', hp: 35, exp: 18, gold: 8, minDamage: 6, maxDamage: 12 }
    ],
    guards: [
      { x: 14, y: 5, name: 'Guardia Real', hp: 500, minDamage: 30, maxDamage: 50, aggroRange: 150, dialog: '¡Alto, criminal!' },
      { x: 18, y: 5, name: 'Guardia Real', hp: 500, minDamage: 30, maxDamage: 50, aggroRange: 150, dialog: '¡Alto, criminal!' },
      { x: 5, y: 15, name: 'Guardia Real', hp: 500, minDamage: 30, maxDamage: 50, aggroRange: 150, dialog: '¡Alto, criminal!' },
      { x: 30, y: 15, name: 'Guardia Real', hp: 500, minDamage: 30, maxDamage: 50, aggroRange: 150, dialog: '¡Alto, criminal!' }
    ],
    items: [
      { itemId: 1, x: 12, y: 12, quantity: 3, respawnTime: 60000 },
      { itemId: 51, x: 22, y: 12, quantity: 5, respawnTime: 45000 },
      { itemId: 52, x: 12, y: 22, quantity: 2, respawnTime: 60000 },
      { itemId: 400, x: 30, y: 20, quantity: 25, respawnTime: 120000 }
    ],
    decorations: [
      { type: 'fountain', x: 16, y: 16 },
      { type: 'tree', x: 5, y: 5 }, { type: 'tree', x: 8, y: 7 },
      { type: 'tree', x: 25, y: 5 }, { type: 'tree', x: 30, y: 8 },
      { type: 'tree', x: 6, y: 20 }, { type: 'tree', x: 10, y: 25 },
      { type: 'tree', x: 35, y: 22 }, { type: 'tree', x: 40, y: 18 },
      { type: 'tree', x: 22, y: 28 }, { type: 'tree', x: 38, y: 10 },
      { type: 'tree', x: 28, y: 32 }, { type: 'tree', x: 42, y: 25 },
      { type: 'building', x: 8, y: 8, name: 'Herrería', color: 0x6a5a4a },
      { type: 'building', x: 24, y: 8, name: 'Tienda', color: 0x5a6a5a },
      { type: 'building', x: 8, y: 24, name: 'Taberna', color: 0x6a4a4a },
      { type: 'building', x: 24, y: 24, name: 'Templo', color: 0x7a7a8a }
    ]
  },

  // ============================================
  // MAPA 2: Bosque Este
  // ============================================
  2: {
    id: 2,
    name: 'bosque_este',
    displayName: 'Bosque Este',
    width: 50,
    height: 38,
    waterBorderWidth: 2,
    defaultSpawn: { x: 3, y: 15 },
    dangerLevel: 2,
    ambientColor: 0x2a4a2a,
    exits: [
      { direction: 'west', destinationMapId: 1, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 46, y: 15 } },
      { direction: 'east', destinationMapId: 4, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 7, y: 15 } },
      { direction: 'south', destinationMapId: 9, tileRange: { start: 22, end: 27 }, spawnPosition: { x: 25, y: 7 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 15, start: 2, end: 47, width: 4 },
      { orientation: 'vertical', fixed: 25, start: 15, end: 35, width: 3 }
    ],
    npcs: [
      { x: 15, y: 15, name: 'Guardabosques', sprite: 'npc-warrior', dialog: 'Cuidado con los lobos del bosque.' },
      { x: 30, y: 20, name: 'Cazador', sprite: 'npc-warrior', dialog: 'Puedo enseñarte a rastrear presas.' }
    ],
    enemies: [
      { x: 10, y: 8, name: 'Lobo', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 12, drops: [{ itemId: 309, chance: 0.35, minQty: 1, maxQty: 2 }, { itemId: 304, chance: 0.2, minQty: 1, maxQty: 1 }] },
      { x: 15, y: 6, name: 'Lobo', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 12 },
      { x: 20, y: 10, name: 'Lobo', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 12 },
      { x: 35, y: 8, name: 'Lobo Alfa', hp: 60, exp: 35, gold: 15, minDamage: 12, maxDamage: 20, drops: [{ itemId: 309, chance: 0.6, minQty: 2, maxQty: 4 }, { itemId: 304, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 8, y: 28, name: 'Lobo', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 12 },
      { x: 25, y: 25, name: 'Oso', hp: 80, exp: 50, gold: 20, minDamage: 16, maxDamage: 27, drops: [{ itemId: 304, chance: 0.5, minQty: 2, maxQty: 4 }] },
      { x: 40, y: 12, name: 'Araña del Bosque', hp: 30, exp: 15, gold: 5, minDamage: 6, maxDamage: 10, drops: [{ itemId: 310, chance: 0.3, minQty: 1, maxQty: 1 }] },
      { x: 42, y: 28, name: 'Araña del Bosque', hp: 30, exp: 15, gold: 5, minDamage: 6, maxDamage: 10 },
      { x: 38, y: 30, name: 'Araña Venenosa', hp: 40, exp: 25, gold: 10, minDamage: 8, maxDamage: 14, drops: [{ itemId: 310, chance: 0.5, minQty: 1, maxQty: 2 }] },
      { x: 12, y: 32, name: 'Goblin', hp: 35, exp: 18, gold: 8, minDamage: 7, maxDamage: 12 },
      { x: 45, y: 6, name: 'Goblin', hp: 35, exp: 18, gold: 8, minDamage: 7, maxDamage: 12 }
    ],
    items: [
      { itemId: 303, x: 8, y: 8, quantity: 3, respawnTime: 90000 },
      { itemId: 303, x: 40, y: 10, quantity: 2, respawnTime: 90000 },
      { itemId: 51, x: 20, y: 25, quantity: 3, respawnTime: 60000 },
      { itemId: 1, x: 35, y: 30, quantity: 2, respawnTime: 120000 },
      { itemId: 106, x: 45, y: 15, quantity: 1, respawnTime: 0 } // Arco - no reaparece
    ],
    decorations: [
      { type: 'tree', x: 5, y: 5 }, { type: 'tree', x: 8, y: 4 }, { type: 'tree', x: 12, y: 6 },
      { type: 'tree', x: 6, y: 10 }, { type: 'tree', x: 10, y: 8 }, { type: 'tree', x: 3, y: 8 },
      { type: 'tree', x: 20, y: 5 }, { type: 'tree', x: 25, y: 7 }, { type: 'tree', x: 30, y: 5 },
      { type: 'tree', x: 35, y: 6 }, { type: 'tree', x: 40, y: 8 }, { type: 'tree', x: 44, y: 5 },
      { type: 'tree', x: 5, y: 22 }, { type: 'tree', x: 8, y: 25 }, { type: 'tree', x: 12, y: 28 },
      { type: 'tree', x: 6, y: 30 }, { type: 'tree', x: 10, y: 32 }, { type: 'tree', x: 15, y: 25 },
      { type: 'tree', x: 35, y: 22 }, { type: 'tree', x: 38, y: 25 }, { type: 'tree', x: 42, y: 22 },
      { type: 'tree', x: 44, y: 28 }, { type: 'tree', x: 40, y: 32 }, { type: 'tree', x: 36, y: 30 },
      { type: 'tree', x: 18, y: 8 }, { type: 'tree', x: 22, y: 10 }, { type: 'tree', x: 28, y: 8 },
      { type: 'tree', x: 32, y: 10 }, { type: 'tree', x: 45, y: 18 }, { type: 'tree', x: 46, y: 25 },
      { type: 'tree', x: 3, y: 25 }, { type: 'tree', x: 18, y: 30 }, { type: 'tree', x: 33, y: 28 }
    ]
  },

  // ============================================
  // MAPA 3: Campos del Sur
  // ============================================
  3: {
    id: 3,
    name: 'campos_sur',
    displayName: 'Campos del Sur',
    width: 50,
    height: 38,
    waterBorderWidth: 2,
    defaultSpawn: { x: 15, y: 3 },
    dangerLevel: 1,
    exits: [
      { direction: 'north', destinationMapId: 1, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 15, y: 34 } },
      { direction: 'south', destinationMapId: 5, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 15, y: 7 } },
      { direction: 'east', destinationMapId: 9, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 7, y: 15 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 15, start: 2, end: 35, width: 4 },
      { orientation: 'horizontal', fixed: 20, start: 15, end: 40, width: 3 }
    ],
    npcs: [
      { x: 25, y: 20, name: 'Granjero', sprite: 'npc-peasant', dialog: 'Las ratas están arruinando mis cosechas.' },
      { x: 35, y: 22, name: 'Esposa del Granjero', sprite: 'npc-healer', dialog: '¿Quieres comprar verduras frescas?' },
      { x: 40, y: 15, name: 'Pescador', sprite: 'npc-fisherman', dialog: 'El río está lleno de peces hoy.' }
    ],
    enemies: [
      { x: 8, y: 10, name: 'Rata Gigante', hp: 20, exp: 8, gold: 2, minDamage: 4, maxDamage: 7 },
      { x: 12, y: 12, name: 'Rata Gigante', hp: 20, exp: 8, gold: 2, minDamage: 4, maxDamage: 7 },
      { x: 6, y: 15, name: 'Rata Gigante', hp: 20, exp: 8, gold: 2, minDamage: 4, maxDamage: 7 },
      { x: 10, y: 28, name: 'Rata Gigante', hp: 20, exp: 8, gold: 2, minDamage: 4, maxDamage: 7 },
      { x: 40, y: 8, name: 'Espantapájaros Maldito', hp: 45, exp: 30, gold: 12, minDamage: 9, maxDamage: 15, drops: [{ itemId: 305, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 38, y: 28, name: 'Cuervo Gigante', hp: 25, exp: 12, gold: 4, minDamage: 5, maxDamage: 9, drops: [{ itemId: 308, chance: 0.5, minQty: 1, maxQty: 3 }] },
      { x: 42, y: 30, name: 'Cuervo Gigante', hp: 25, exp: 12, gold: 4, minDamage: 5, maxDamage: 9, drops: [{ itemId: 308, chance: 0.5, minQty: 1, maxQty: 3 }] },
      { x: 30, y: 32, name: 'Cerdo Salvaje', hp: 50, exp: 28, gold: 8, minDamage: 10, maxDamage: 17 },
      { x: 25, y: 30, name: 'Cerdo Salvaje', hp: 50, exp: 28, gold: 8, minDamage: 10, maxDamage: 17 }
    ],
    items: [
      { itemId: 51, x: 28, y: 18, quantity: 5, respawnTime: 30000 },
      { itemId: 52, x: 30, y: 22, quantity: 3, respawnTime: 45000 },
      { itemId: 57, x: 42, y: 12, quantity: 2, respawnTime: 60000 },
      { itemId: 55, x: 38, y: 10, quantity: 3, respawnTime: 30000 },
      { itemId: 400, x: 8, y: 25, quantity: 15, respawnTime: 90000 }
    ],
    decorations: [
      { type: 'tree', x: 5, y: 5 }, { type: 'tree', x: 40, y: 6 },
      { type: 'tree', x: 45, y: 15 }, { type: 'tree', x: 8, y: 30 },
      { type: 'tree', x: 44, y: 32 }, { type: 'tree', x: 3, y: 20 },
      { type: 'building', x: 30, y: 18, name: 'Granja', color: 0x8a6a4a },
      { type: 'building', x: 38, y: 18, name: 'Establo', color: 0x6a4a3a }
    ]
  },

  // ============================================
  // MAPA 4: Bosque Profundo
  // ============================================
  4: {
    id: 4,
    name: 'bosque_profundo',
    displayName: 'Bosque Profundo',
    width: 60,
    height: 45,
    waterBorderWidth: 2,
    defaultSpawn: { x: 3, y: 15 },
    dangerLevel: 3,
    ambientColor: 0x1a3a1a,
    exits: [
      { direction: 'west', destinationMapId: 2, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 46, y: 15 } },
      { direction: 'north', destinationMapId: 7, tileRange: { start: 28, end: 32 }, spawnPosition: { x: 30, y: 30 } },
      { direction: 'east', destinationMapId: 10, tileRange: { start: 20, end: 25 }, spawnPosition: { x: 7, y: 22 } },
      { direction: 'north', destinationMapId: 17, tileRange: { start: 28, end: 32 }, spawnPosition: { x: 30, y: 46 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 15, start: 2, end: 35, width: 3 },
      { orientation: 'vertical', fixed: 30, start: 2, end: 42, width: 3 },
      { orientation: 'horizontal', fixed: 35, start: 30, end: 57, width: 2 }
    ],
    npcs: [
      { x: 20, y: 15, name: 'Ermitaño', sprite: 'npc-priest', dialog: 'El bosque guarda secretos antiguos...' },
      { x: 45, y: 35, name: 'Druida', sprite: 'npc-merchant', dialog: 'La naturaleza provee todo lo necesario.' }
    ],
    enemies: [
      { x: 10, y: 8, name: 'Lobo Alfa', hp: 60, exp: 35, gold: 15, minDamage: 12, maxDamage: 20, drops: [{ itemId: 309, chance: 0.5, minQty: 2, maxQty: 4 }] },
      { x: 15, y: 10, name: 'Lobo Alfa', hp: 60, exp: 35, gold: 15, minDamage: 12, maxDamage: 20 },
      { x: 8, y: 25, name: 'Oso', hp: 80, exp: 50, gold: 20, minDamage: 16, maxDamage: 27, drops: [{ itemId: 304, chance: 0.5, minQty: 2, maxQty: 4 }] },
      { x: 45, y: 10, name: 'Oso', hp: 80, exp: 50, gold: 20, minDamage: 16, maxDamage: 27 },
      { x: 50, y: 20, name: 'Araña Venenosa', hp: 40, exp: 25, gold: 10, minDamage: 8, maxDamage: 14, drops: [{ itemId: 310, chance: 0.5, minQty: 1, maxQty: 2 }] },
      { x: 52, y: 25, name: 'Araña Venenosa', hp: 40, exp: 25, gold: 10, minDamage: 8, maxDamage: 14 },
      { x: 25, y: 30, name: 'Bandido', hp: 55, exp: 30, gold: 20, minDamage: 11, maxDamage: 18, drops: [{ itemId: 102, chance: 0.15, minQty: 1, maxQty: 1 }] },
      { x: 28, y: 35, name: 'Bandido', hp: 55, exp: 30, gold: 20, minDamage: 11, maxDamage: 18 },
      { x: 40, y: 38, name: 'Lobo Alfa', hp: 60, exp: 35, gold: 15, minDamage: 12, maxDamage: 20 },
      { x: 55, y: 40, name: 'Oso', hp: 80, exp: 50, gold: 20, minDamage: 16, maxDamage: 27 },
      { x: 12, y: 40, name: 'Goblin', hp: 45, exp: 22, gold: 12, minDamage: 9, maxDamage: 15 },
      { x: 35, y: 8, name: 'Goblin', hp: 45, exp: 22, gold: 12, minDamage: 9, maxDamage: 15 }
    ],
    items: [
      { itemId: 303, x: 8, y: 12, quantity: 5, respawnTime: 120000 },
      { itemId: 303, x: 50, y: 8, quantity: 4, respawnTime: 120000 },
      { itemId: 1, x: 25, y: 20, quantity: 3, respawnTime: 90000 },
      { itemId: 2, x: 40, y: 30, quantity: 1, respawnTime: 180000 },
      { itemId: 306, x: 55, y: 38, quantity: 1, respawnTime: 300000 },
      { itemId: 105, x: 12, y: 35, quantity: 1, respawnTime: 0 }
    ],
    decorations: [
      // Muchos árboles para bosque denso
      { type: 'tree', x: 5, y: 5 }, { type: 'tree', x: 8, y: 3 }, { type: 'tree', x: 12, y: 5 }, { type: 'tree', x: 18, y: 4 },
      { type: 'tree', x: 22, y: 6 }, { type: 'tree', x: 28, y: 5 }, { type: 'tree', x: 35, y: 4 }, { type: 'tree', x: 42, y: 6 },
      { type: 'tree', x: 48, y: 5 }, { type: 'tree', x: 55, y: 4 }, { type: 'tree', x: 4, y: 12 }, { type: 'tree', x: 6, y: 18 },
      { type: 'tree', x: 3, y: 25 }, { type: 'tree', x: 5, y: 32 }, { type: 'tree', x: 8, y: 38 }, { type: 'tree', x: 15, y: 42 },
      { type: 'tree', x: 22, y: 40 }, { type: 'tree', x: 35, y: 42 }, { type: 'tree', x: 45, y: 40 }, { type: 'tree', x: 52, y: 42 },
      { type: 'tree', x: 55, y: 35 }, { type: 'tree', x: 56, y: 25 }, { type: 'tree', x: 55, y: 15 }, { type: 'tree', x: 48, y: 28 },
      { type: 'tree', x: 38, y: 25 }, { type: 'tree', x: 18, y: 28 }, { type: 'tree', x: 10, y: 35 }, { type: 'tree', x: 42, y: 18 },
      { type: 'rock', x: 25, y: 25 }, { type: 'rock', x: 40, y: 12 }
    ]
  },

  // ============================================
  // MAPA 5: Pantano del Sur
  // ============================================
  5: {
    id: 5,
    name: 'pantano_sur',
    displayName: 'Pantano del Sur',
    width: 55,
    height: 40,
    waterBorderWidth: 3,
    defaultSpawn: { x: 15, y: 5 },
    dangerLevel: 3,
    ambientColor: 0x3a4a3a,
    exits: [
      { direction: 'north', destinationMapId: 3, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 15, y: 34 } },
      { direction: 'south', destinationMapId: 11, tileRange: { start: 25, end: 30 }, spawnPosition: { x: 28, y: 7 } },
      { direction: 'east', destinationMapId: 21, tileRange: { start: 18, end: 22 }, spawnPosition: { x: 7, y: 20 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 15, start: 3, end: 36, width: 3 },
      { orientation: 'horizontal', fixed: 20, start: 15, end: 50, width: 2 },
      { orientation: 'vertical', fixed: 28, start: 20, end: 36, width: 3 }
    ],
    npcs: [
      { x: 20, y: 10, name: 'Bruja del Pantano', sprite: 'npc-priest', dialog: 'Tengo pociones especiales...' }
    ],
    enemies: [
      { x: 8, y: 10, name: 'Serpiente', hp: 25, exp: 12, gold: 4, minDamage: 5, maxDamage: 9, drops: [{ itemId: 310, chance: 0.3, minQty: 1, maxQty: 1 }] },
      { x: 10, y: 15, name: 'Serpiente', hp: 25, exp: 12, gold: 4, minDamage: 5, maxDamage: 9 },
      { x: 25, y: 8, name: 'Serpiente', hp: 25, exp: 12, gold: 4, minDamage: 5, maxDamage: 9 },
      { x: 40, y: 12, name: 'Cocodrilo', hp: 70, exp: 40, gold: 15, minDamage: 14, maxDamage: 24, drops: [{ itemId: 304, chance: 0.4, minQty: 2, maxQty: 3 }] },
      { x: 45, y: 18, name: 'Cocodrilo', hp: 70, exp: 40, gold: 15, minDamage: 14, maxDamage: 24 },
      { x: 35, y: 28, name: 'Esqueleto', hp: 50, exp: 25, gold: 10, minDamage: 10, maxDamage: 17, drops: [{ itemId: 311, chance: 0.4, minQty: 1, maxQty: 3 }] },
      { x: 40, y: 32, name: 'Esqueleto', hp: 50, exp: 25, gold: 10, minDamage: 10, maxDamage: 17 },
      { x: 12, y: 30, name: 'Slime', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 14 },
      { x: 8, y: 35, name: 'Slime', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 14 },
      { x: 50, y: 25, name: 'Espíritu del Pantano', hp: 60, exp: 35, gold: 18, minDamage: 12, maxDamage: 20, drops: [{ itemId: 307, chance: 0.2, minQty: 1, maxQty: 1 }] }
    ],
    items: [
      { itemId: 1, x: 18, y: 12, quantity: 2, respawnTime: 60000 },
      { itemId: 3, x: 22, y: 8, quantity: 2, respawnTime: 60000 },
      { itemId: 310, x: 35, y: 15, quantity: 1, respawnTime: 120000 },
      { itemId: 400, x: 45, y: 30, quantity: 40, respawnTime: 180000 }
    ],
    decorations: [
      { type: 'tree', x: 5, y: 8 }, { type: 'tree', x: 8, y: 5 }, { type: 'tree', x: 30, y: 5 },
      { type: 'tree', x: 48, y: 8 }, { type: 'tree', x: 50, y: 15 }, { type: 'tree', x: 5, y: 25 },
      { type: 'tree', x: 48, y: 35 }, { type: 'rock', x: 20, y: 25 }, { type: 'rock', x: 38, y: 20 }
    ]
  },

  // ============================================
  // MAPA 6: Montañas del Norte
  // ============================================
  6: {
    id: 6,
    name: 'montanas_norte',
    displayName: 'Montañas del Norte',
    width: 55,
    height: 42,
    waterBorderWidth: 2,
    defaultSpawn: { x: 15, y: 38 },
    dangerLevel: 4,
    ambientColor: 0x5a5a6a,
    exits: [
      { direction: 'south', destinationMapId: 1, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 15, y: 7 } },
      { direction: 'north', destinationMapId: 12, tileRange: { start: 25, end: 30 }, spawnPosition: { x: 28, y: 35 } },
      { direction: 'east', destinationMapId: 7, tileRange: { start: 18, end: 22 }, spawnPosition: { x: 7, y: 20 } },
      { direction: 'east', destinationMapId: 20, tileRange: { start: 20, end: 28 }, spawnPosition: { x: 7, y: 25 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 15, start: 2, end: 39, width: 3 },
      { orientation: 'horizontal', fixed: 20, start: 15, end: 52, width: 3 },
      { orientation: 'vertical', fixed: 28, start: 2, end: 20, width: 3 }
    ],
    npcs: [
      { x: 20, y: 35, name: 'Minero', sprite: 'npc-peasant', dialog: 'Hay buenos minerales en las cuevas.' },
      { x: 40, y: 20, name: 'Montañés', sprite: 'npc-warrior', dialog: 'El frío es mortal en la cima.' }
    ],
    enemies: [
      { x: 10, y: 10, name: 'Cabra Salvaje', hp: 35, exp: 15, gold: 5, minDamage: 7, maxDamage: 12 },
      { x: 15, y: 8, name: 'Cabra Salvaje', hp: 35, exp: 15, gold: 5, minDamage: 7, maxDamage: 12 },
      { x: 35, y: 12, name: 'Golem de Piedra', hp: 100, exp: 60, gold: 30, minDamage: 20, maxDamage: 34, drops: [{ itemId: 301, chance: 0.6, minQty: 2, maxQty: 5 }] },
      { x: 45, y: 15, name: 'Golem de Piedra', hp: 100, exp: 60, gold: 30, minDamage: 20, maxDamage: 34 },
      { x: 25, y: 25, name: 'Troll de Montaña', hp: 120, exp: 70, gold: 40, minDamage: 24, maxDamage: 40, drops: [{ itemId: 104, chance: 0.1, minQty: 1, maxQty: 1 }] },
      { x: 50, y: 30, name: 'Águila Gigante', hp: 45, exp: 25, gold: 12, minDamage: 9, maxDamage: 15, drops: [{ itemId: 308, chance: 0.4, minQty: 2, maxQty: 4 }] },
      { x: 8, y: 30, name: 'Lobo de las Nieves', hp: 50, exp: 28, gold: 10, minDamage: 10, maxDamage: 17, drops: [{ itemId: 309, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 12, y: 25, name: 'Lobo de las Nieves', hp: 50, exp: 28, gold: 10, minDamage: 10, maxDamage: 17 },
      { x: 40, y: 35, name: 'Bandido', hp: 55, exp: 30, gold: 20, minDamage: 11, maxDamage: 18 }
    ],
    items: [
      { itemId: 301, x: 35, y: 8, quantity: 3, respawnTime: 180000 },
      { itemId: 301, x: 48, y: 12, quantity: 2, respawnTime: 180000 },
      { itemId: 302, x: 50, y: 8, quantity: 1, respawnTime: 300000 },
      { itemId: 2, x: 25, y: 30, quantity: 2, respawnTime: 120000 },
      { itemId: 204, x: 42, y: 25, quantity: 1, respawnTime: 0 }
    ],
    decorations: [
      { type: 'rock', x: 8, y: 8 }, { type: 'rock', x: 20, y: 5 }, { type: 'rock', x: 35, y: 6 },
      { type: 'rock', x: 45, y: 10 }, { type: 'rock', x: 50, y: 20 }, { type: 'rock', x: 10, y: 18 },
      { type: 'rock', x: 30, y: 30 }, { type: 'rock', x: 48, y: 35 },
      { type: 'building', x: 22, y: 32, name: 'Cabaña del Minero', color: 0x5a4a3a }
    ]
  },

  // ============================================
  // MAPA 7: Entrada a la Mazmorra
  // ============================================
  7: {
    id: 7,
    name: 'entrada_mazmorra',
    displayName: 'Entrada a la Mazmorra',
    width: 45,
    height: 35,
    waterBorderWidth: 2,
    defaultSpawn: { x: 22, y: 32 },
    dangerLevel: 4,
    ambientColor: 0x3a3a4a,
    exits: [
      { direction: 'south', destinationMapId: 4, tileRange: { start: 20, end: 24 }, spawnPosition: { x: 30, y: 7 } },
      { direction: 'west', destinationMapId: 6, tileRange: { start: 18, end: 22 }, spawnPosition: { x: 50, y: 20 } },
      { direction: 'north', destinationMapId: 13, tileRange: { start: 20, end: 24 }, spawnPosition: { x: 22, y: 32 } },
      { direction: 'north', destinationMapId: 18, tileRange: { start: 22, end: 28 }, spawnPosition: { x: 25, y: 38 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 22, start: 2, end: 32, width: 4 }
    ],
    npcs: [
      { x: 15, y: 25, name: 'Guardia Veterano', sprite: 'npc-guard', dialog: 'Muchos han entrado, pocos han vuelto...' }
    ],
    enemies: [
      { x: 10, y: 10, name: 'Esqueleto Guerrero', hp: 70, exp: 40, gold: 15, minDamage: 14, maxDamage: 24, drops: [{ itemId: 311, chance: 0.5, minQty: 2, maxQty: 4 }, { itemId: 102, chance: 0.1, minQty: 1, maxQty: 1 }] },
      { x: 35, y: 12, name: 'Esqueleto Guerrero', hp: 70, exp: 40, gold: 15, minDamage: 14, maxDamage: 24 },
      { x: 8, y: 20, name: 'Zombie', hp: 60, exp: 35, gold: 12, minDamage: 12, maxDamage: 20, drops: [{ itemId: 311, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 38, y: 22, name: 'Zombie', hp: 60, exp: 35, gold: 12, minDamage: 12, maxDamage: 20 },
      { x: 15, y: 15, name: 'Fantasma', hp: 45, exp: 30, gold: 10, minDamage: 9, maxDamage: 15, drops: [{ itemId: 307, chance: 0.15, minQty: 1, maxQty: 1 }] },
      { x: 30, y: 18, name: 'Fantasma', hp: 45, exp: 30, gold: 10, minDamage: 9, maxDamage: 15 },
      { x: 22, y: 8, name: 'Guardián de la Cripta', hp: 150, exp: 100, gold: 50, minDamage: 30, maxDamage: 50, drops: [{ itemId: 402, chance: 0.3, minQty: 1, maxQty: 1 }, { itemId: 103, chance: 0.15, minQty: 1, maxQty: 1 }] }
    ],
    items: [
      { itemId: 2, x: 12, y: 12, quantity: 2, respawnTime: 120000 },
      { itemId: 4, x: 32, y: 15, quantity: 1, respawnTime: 180000 },
      { itemId: 400, x: 22, y: 5, quantity: 100, respawnTime: 300000 },
      { itemId: 206, x: 8, y: 8, quantity: 1, respawnTime: 0 }
    ],
    decorations: [
      { type: 'rock', x: 5, y: 8 }, { type: 'rock', x: 40, y: 10 },
      { type: 'rock', x: 8, y: 28 }, { type: 'rock', x: 38, y: 28 },
      { type: 'building', x: 22, y: 4, name: 'Entrada Mazmorra', color: 0x2a2a3a },
      { type: 'chest', x: 12, y: 20 },
      { type: 'chest', x: 35, y: 18 }
    ]
  },

  // ============================================
  // MAPA 8: Costa Oeste
  // ============================================
  8: {
    id: 8,
    name: 'costa_oeste',
    displayName: 'Costa Oeste',
    width: 50,
    height: 38,
    waterBorderWidth: 8, // Más agua por ser costa
    defaultSpawn: { x: 40, y: 15 },
    dangerLevel: 2,
    ambientColor: 0x4a6a8a,
    exits: [
      { direction: 'east', destinationMapId: 1, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 7, y: 15 } },
      { direction: 'north', destinationMapId: 14, tileRange: { start: 35, end: 40 }, spawnPosition: { x: 38, y: 30 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 15, start: 8, end: 47, width: 4 },
      { orientation: 'vertical', fixed: 38, start: 2, end: 15, width: 3 }
    ],
    npcs: [
      { x: 30, y: 15, name: 'Pescador', sprite: 'npc-fisherman', dialog: 'El mar está bravo hoy.' },
      { x: 35, y: 20, name: 'Mercader de Perlas', sprite: 'npc-merchant', dialog: 'Perlas finas del fondo del mar.' }
    ],
    enemies: [
      { x: 15, y: 10, name: 'Cangrejo Gigante', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 13, drops: [{ itemId: 54, chance: 0.3, minQty: 1, maxQty: 2 }] },
      { x: 18, y: 25, name: 'Cangrejo Gigante', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 13 },
      { x: 25, y: 10, name: 'Sirena', hp: 55, exp: 35, gold: 15, minDamage: 11, maxDamage: 18, drops: [{ itemId: 312, chance: 0.25, minQty: 1, maxQty: 1 }] },
      { x: 12, y: 18, name: 'Pirata', hp: 50, exp: 30, gold: 25, minDamage: 10, maxDamage: 16, drops: [{ itemId: 400, chance: 0.5, minQty: 20, maxQty: 50 }] },
      { x: 20, y: 28, name: 'Pirata', hp: 50, exp: 30, gold: 25, minDamage: 10, maxDamage: 16 },
      { x: 40, y: 28, name: 'Serpiente Marina', hp: 45, exp: 25, gold: 10, minDamage: 9, maxDamage: 15 }
    ],
    items: [
      { itemId: 57, x: 25, y: 12, quantity: 3, respawnTime: 45000 },
      { itemId: 57, x: 18, y: 20, quantity: 2, respawnTime: 45000 },
      { itemId: 312, x: 12, y: 12, quantity: 1, respawnTime: 300000 },
      { itemId: 55, x: 30, y: 25, quantity: 5, respawnTime: 30000 },
      { itemId: 400, x: 15, y: 28, quantity: 30, respawnTime: 120000 }
    ],
    decorations: [
      { type: 'tree', x: 42, y: 8 }, { type: 'tree', x: 45, y: 12 },
      { type: 'tree', x: 40, y: 25 }, { type: 'tree', x: 44, y: 30 },
      { type: 'building', x: 35, y: 12, name: 'Choza del Pescador', color: 0x6a5a4a },
      { type: 'rock', x: 12, y: 8 }, { type: 'rock', x: 20, y: 10 }
    ]
  },

  // ============================================
  // MAPA 9: Pradera Este (conecta bosque y campos)
  // ============================================
  9: {
    id: 9,
    name: 'pradera_este',
    displayName: 'Pradera del Este',
    width: 55,
    height: 40,
    waterBorderWidth: 2,
    defaultSpawn: { x: 3, y: 15 },
    dangerLevel: 2,
    exits: [
      { direction: 'west', destinationMapId: 3, tileRange: { start: 14, end: 17 }, spawnPosition: { x: 46, y: 15 } },
      { direction: 'north', destinationMapId: 2, tileRange: { start: 22, end: 27 }, spawnPosition: { x: 25, y: 34 } },
      { direction: 'east', destinationMapId: 10, tileRange: { start: 18, end: 22 }, spawnPosition: { x: 7, y: 20 } },
      { direction: 'east', destinationMapId: 15, tileRange: { start: 18, end: 25 }, spawnPosition: { x: 7, y: 22 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 15, start: 2, end: 52, width: 4 },
      { orientation: 'vertical', fixed: 25, start: 2, end: 37, width: 3 }
    ],
    npcs: [
      { x: 15, y: 15, name: 'Viajero', sprite: 'npc-bard', dialog: 'El camino al este es peligroso.' },
      { x: 40, y: 20, name: 'Arquero', sprite: 'npc-warrior', dialog: 'Puedo enseñarte a usar el arco.' }
    ],
    enemies: [
      { x: 10, y: 8, name: 'Lobo', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 11 },
      { x: 30, y: 10, name: 'Lobo', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 11 },
      { x: 45, y: 8, name: 'Bandido', hp: 55, exp: 30, gold: 20, minDamage: 11, maxDamage: 18 },
      { x: 50, y: 25, name: 'Bandido', hp: 55, exp: 30, gold: 20, minDamage: 11, maxDamage: 18 },
      { x: 20, y: 30, name: 'Jabalí', hp: 45, exp: 22, gold: 8, minDamage: 9, maxDamage: 15 },
      { x: 35, y: 32, name: 'Jabalí', hp: 45, exp: 22, gold: 8, minDamage: 9, maxDamage: 15 },
      { x: 8, y: 25, name: 'Cuervo Gigante', hp: 25, exp: 12, gold: 4, minDamage: 5, maxDamage: 8 },
      { x: 48, y: 35, name: 'Serpiente', hp: 25, exp: 12, gold: 4, minDamage: 5, maxDamage: 8 }
    ],
    items: [
      { itemId: 51, x: 12, y: 20, quantity: 4, respawnTime: 45000 },
      { itemId: 52, x: 38, y: 25, quantity: 3, respawnTime: 60000 },
      { itemId: 1, x: 25, y: 8, quantity: 2, respawnTime: 90000 },
      { itemId: 303, x: 45, y: 30, quantity: 2, respawnTime: 120000 }
    ],
    decorations: [
      { type: 'tree', x: 5, y: 5 }, { type: 'tree', x: 15, y: 8 }, { type: 'tree', x: 35, y: 5 },
      { type: 'tree', x: 50, y: 8 }, { type: 'tree', x: 8, y: 32 }, { type: 'tree', x: 42, y: 35 },
      { type: 'rock', x: 25, y: 25 }, { type: 'rock', x: 48, y: 18 }
    ]
  },

  // ============================================
  // MAPA 10: Ruinas Antiguas
  // ============================================
  10: {
    id: 10,
    name: 'ruinas_antiguas',
    displayName: 'Ruinas Antiguas',
    width: 50,
    height: 40,
    waterBorderWidth: 2,
    defaultSpawn: { x: 3, y: 20 },
    dangerLevel: 4,
    ambientColor: 0x4a4a5a,
    exits: [
      { direction: 'west', destinationMapId: 4, tileRange: { start: 20, end: 25 }, spawnPosition: { x: 55, y: 22 } },
      { direction: 'west', destinationMapId: 9, tileRange: { start: 18, end: 22 }, spawnPosition: { x: 50, y: 20 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 20, start: 2, end: 47, width: 3 },
      { orientation: 'vertical', fixed: 25, start: 10, end: 35, width: 3 }
    ],
    npcs: [
      { x: 15, y: 20, name: 'Arqueólogo', sprite: 'npc-merchant', dialog: 'Estas ruinas tienen miles de años...' }
    ],
    enemies: [
      { x: 30, y: 10, name: 'Esqueleto Antiguo', hp: 80, exp: 45, gold: 18, minDamage: 16, maxDamage: 26, drops: [{ itemId: 311, chance: 0.5, minQty: 2, maxQty: 4 }] },
      { x: 40, y: 15, name: 'Esqueleto Antiguo', hp: 80, exp: 45, gold: 18, minDamage: 16, maxDamage: 26 },
      { x: 35, y: 25, name: 'Momia', hp: 90, exp: 50, gold: 22, minDamage: 18, maxDamage: 30, drops: [{ itemId: 305, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 42, y: 30, name: 'Momia', hp: 90, exp: 50, gold: 22, minDamage: 18, maxDamage: 30 },
      { x: 20, y: 30, name: 'Fantasma Antiguo', hp: 55, exp: 35, gold: 15, minDamage: 11, maxDamage: 18, drops: [{ itemId: 307, chance: 0.2, minQty: 1, maxQty: 1 }] },
      { x: 10, y: 12, name: 'Golem de Piedra', hp: 100, exp: 60, gold: 30, minDamage: 20, maxDamage: 33 },
      { x: 45, y: 8, name: 'Guardian de las Ruinas', hp: 180, exp: 120, gold: 80, minDamage: 36, maxDamage: 60, drops: [{ itemId: 451, chance: 0.2, minQty: 1, maxQty: 1 }, { itemId: 206, chance: 0.15, minQty: 1, maxQty: 1 }] }
    ],
    items: [
      { itemId: 302, x: 40, y: 12, quantity: 2, respawnTime: 300000 },
      { itemId: 306, x: 35, y: 8, quantity: 1, respawnTime: 300000 },
      { itemId: 307, x: 42, y: 35, quantity: 1, respawnTime: 300000 },
      { itemId: 2, x: 25, y: 15, quantity: 2, respawnTime: 120000 },
      { itemId: 4, x: 30, y: 30, quantity: 1, respawnTime: 180000 }
    ],
    decorations: [
      { type: 'rock', x: 8, y: 8 }, { type: 'rock', x: 20, y: 5 }, { type: 'rock', x: 35, y: 5 },
      { type: 'rock', x: 45, y: 12 }, { type: 'rock', x: 10, y: 30 }, { type: 'rock', x: 40, y: 35 },
      { type: 'building', x: 25, y: 25, name: 'Templo Antiguo', color: 0x5a5a6a },
      { type: 'building', x: 40, y: 20, name: 'Torre en Ruinas', color: 0x4a4a5a }
    ]
  },

  // ============================================
  // MAPA 11: Ciénaga Profunda
  // ============================================
  11: {
    id: 11,
    name: 'cienaga_profunda',
    displayName: 'Ciénaga Profunda',
    width: 55,
    height: 42,
    waterBorderWidth: 4,
    defaultSpawn: { x: 28, y: 6 },
    dangerLevel: 4,
    ambientColor: 0x2a3a2a,
    exits: [
      { direction: 'north', destinationMapId: 5, tileRange: { start: 25, end: 30 }, spawnPosition: { x: 28, y: 35 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 28, start: 4, end: 38, width: 3 },
      { orientation: 'horizontal', fixed: 20, start: 10, end: 45, width: 2 }
    ],
    npcs: [
      { x: 30, y: 15, name: 'Hombre Rana', sprite: 'npc-innkeeper', dialog: 'Croac... no confíes en las aguas.' }
    ],
    enemies: [
      { x: 15, y: 10, name: 'Hidra', hp: 200, exp: 150, gold: 80, minDamage: 40, maxDamage: 66, drops: [{ itemId: 310, chance: 0.6, minQty: 3, maxQty: 6 }, { itemId: 103, chance: 0.1, minQty: 1, maxQty: 1 }] },
      { x: 40, y: 12, name: 'Cocodrilo', hp: 70, exp: 40, gold: 15, minDamage: 14, maxDamage: 23 },
      { x: 12, y: 25, name: 'Cocodrilo', hp: 70, exp: 40, gold: 15, minDamage: 14, maxDamage: 23 },
      { x: 45, y: 28, name: 'Serpiente Venenosa', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 11, drops: [{ itemId: 310, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 20, y: 32, name: 'Serpiente Venenosa', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 11 },
      { x: 35, y: 35, name: 'Slime Gigante', hp: 80, exp: 45, gold: 20, minDamage: 16, maxDamage: 26 },
      { x: 10, y: 35, name: 'Espíritu del Pantano', hp: 60, exp: 35, gold: 18, minDamage: 12, maxDamage: 20 },
      { x: 48, y: 35, name: 'Brujo del Pantano', hp: 100, exp: 70, gold: 40, minDamage: 20, maxDamage: 33, drops: [{ itemId: 105, chance: 0.15, minQty: 1, maxQty: 1 }] }
    ],
    items: [
      { itemId: 310, x: 18, y: 15, quantity: 2, respawnTime: 120000 },
      { itemId: 2, x: 38, y: 20, quantity: 2, respawnTime: 90000 },
      { itemId: 4, x: 25, y: 30, quantity: 2, respawnTime: 120000 },
      { itemId: 307, x: 45, y: 35, quantity: 1, respawnTime: 240000 }
    ],
    decorations: [
      { type: 'tree', x: 8, y: 8 }, { type: 'tree', x: 48, y: 10 },
      { type: 'tree', x: 10, y: 35 }, { type: 'tree', x: 45, y: 38 },
      { type: 'rock', x: 20, y: 18 }, { type: 'rock', x: 38, y: 28 }
    ]
  },

  // ============================================
  // MAPA 12: Pico Nevado
  // ============================================
  12: {
    id: 12,
    name: 'pico_nevado',
    displayName: 'Pico Nevado',
    width: 50,
    height: 40,
    waterBorderWidth: 2,
    defaultSpawn: { x: 28, y: 36 },
    dangerLevel: 5,
    ambientColor: 0x8a8aaa,
    floorType: 'snow',
    exits: [
      { direction: 'south', destinationMapId: 6, tileRange: { start: 25, end: 30 }, spawnPosition: { x: 28, y: 7 } },
      { direction: 'east', destinationMapId: 22, tileRange: { start: 15, end: 20 }, spawnPosition: { x: 7, y: 17 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 28, start: 2, end: 37, width: 3 },
      { orientation: 'horizontal', fixed: 15, start: 10, end: 40, width: 2 }
    ],
    npcs: [
      { x: 25, y: 25, name: 'Ermitaño de la Montaña', sprite: 'npc-priest', dialog: 'El dragón duerme en la cima...' }
    ],
    enemies: [
      { x: 15, y: 10, name: 'Yeti', hp: 150, exp: 90, gold: 45, minDamage: 30, maxDamage: 50, drops: [{ itemId: 304, chance: 0.5, minQty: 3, maxQty: 5 }] },
      { x: 40, y: 8, name: 'Yeti', hp: 150, exp: 90, gold: 45, minDamage: 30, maxDamage: 50 },
      { x: 10, y: 20, name: 'Lobo de las Nieves', hp: 50, exp: 28, gold: 10, minDamage: 10, maxDamage: 16 },
      { x: 42, y: 22, name: 'Lobo de las Nieves', hp: 50, exp: 28, gold: 10, minDamage: 10, maxDamage: 16 },
      { x: 20, y: 30, name: 'Águila de Hielo', hp: 60, exp: 35, gold: 15, minDamage: 12, maxDamage: 20, drops: [{ itemId: 308, chance: 0.5, minQty: 2, maxQty: 4 }] },
      { x: 35, y: 32, name: 'Golem de Hielo', hp: 120, exp: 75, gold: 35, minDamage: 24, maxDamage: 40, drops: [{ itemId: 307, chance: 0.25, minQty: 1, maxQty: 1 }] },
      { x: 28, y: 5, name: 'Dragón de Escarcha', hp: 500, exp: 500, gold: 200, minDamage: 100, maxDamage: 166, drops: [{ itemId: 306, chance: 0.4, minQty: 2, maxQty: 3 }, { itemId: 103, chance: 0.3, minQty: 1, maxQty: 1 }] }
    ],
    items: [
      { itemId: 2, x: 20, y: 15, quantity: 3, respawnTime: 90000 },
      { itemId: 4, x: 35, y: 18, quantity: 2, respawnTime: 120000 },
      { itemId: 301, x: 12, y: 8, quantity: 3, respawnTime: 180000 },
      { itemId: 302, x: 40, y: 12, quantity: 2, respawnTime: 300000 }
    ],
    decorations: [
      { type: 'rock', x: 8, y: 5 }, { type: 'rock', x: 45, y: 8 },
      { type: 'rock', x: 10, y: 25 }, { type: 'rock', x: 42, y: 28 },
      { type: 'rock', x: 25, y: 12 }, { type: 'rock', x: 32, y: 20 }
    ]
  },

  // ============================================
  // MAPA 13: Mazmorra Nivel 1
  // ============================================
  13: {
    id: 13,
    name: 'mazmorra_1',
    displayName: 'Mazmorra - Nivel 1',
    width: 40,
    height: 35,
    waterBorderWidth: 1,
    defaultSpawn: { x: 20, y: 32 },
    dangerLevel: 5,
    ambientColor: 0x2a2a3a,
    floorType: 'dungeon',
    exits: [
      { direction: 'south', destinationMapId: 7, tileRange: { start: 18, end: 22 }, spawnPosition: { x: 22, y: 7 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 20, start: 1, end: 33, width: 4 },
      { orientation: 'horizontal', fixed: 15, start: 5, end: 35, width: 3 }
    ],
    npcs: [],
    enemies: [
      { x: 10, y: 10, name: 'Esqueleto Guerrero', hp: 70, exp: 40, gold: 15, minDamage: 14, maxDamage: 23, drops: [{ itemId: 311, chance: 0.5, minQty: 2, maxQty: 4 }] },
      { x: 30, y: 8, name: 'Esqueleto Guerrero', hp: 70, exp: 40, gold: 15, minDamage: 14, maxDamage: 23 },
      { x: 8, y: 20, name: 'Esqueleto Mago', hp: 50, exp: 45, gold: 20, minDamage: 10, maxDamage: 16, drops: [{ itemId: 3, chance: 0.3, minQty: 1, maxQty: 2 }] },
      { x: 32, y: 22, name: 'Esqueleto Mago', hp: 50, exp: 45, gold: 20, minDamage: 10, maxDamage: 16 },
      { x: 15, y: 25, name: 'Zombie', hp: 60, exp: 35, gold: 12, minDamage: 12, maxDamage: 20 },
      { x: 25, y: 28, name: 'Zombie', hp: 60, exp: 35, gold: 12, minDamage: 12, maxDamage: 20 },
      { x: 20, y: 5, name: 'Nigromante', hp: 120, exp: 100, gold: 60, minDamage: 24, maxDamage: 40, drops: [{ itemId: 105, chance: 0.2, minQty: 1, maxQty: 1 }, { itemId: 306, chance: 0.15, minQty: 1, maxQty: 1 }] }
    ],
    items: [
      { itemId: 2, x: 8, y: 15, quantity: 3, respawnTime: 90000 },
      { itemId: 4, x: 32, y: 15, quantity: 2, respawnTime: 120000 },
      { itemId: 400, x: 20, y: 10, quantity: 150, respawnTime: 300000 },
      { itemId: 403, x: 15, y: 8, quantity: 1, respawnTime: 600000 }
    ],
    decorations: [
      { type: 'rock', x: 5, y: 5 }, { type: 'rock', x: 35, y: 5 },
      { type: 'rock', x: 5, y: 28 }, { type: 'rock', x: 35, y: 28 },
      { type: 'chest', x: 10, y: 10 },
      { type: 'chest', x: 30, y: 25 },
      { type: 'chest', x: 18, y: 18 }
    ]
  },

  // ============================================
  // MAPA 14: Puerto Norte
  // ============================================
  14: {
    id: 14,
    name: 'puerto_norte',
    displayName: 'Puerto Norte',
    width: 55,
    height: 40,
    waterBorderWidth: 6,
    defaultSpawn: { x: 38, y: 30 },
    dangerLevel: 2,
    ambientColor: 0x4a5a6a,
    isSafeZone: true, // Puerto - zona segura, no se permite PvP
    exits: [
      { direction: 'south', destinationMapId: 8, tileRange: { start: 35, end: 40 }, spawnPosition: { x: 38, y: 12 } },
      { direction: 'west', destinationMapId: 19, tileRange: { start: 15, end: 25 }, spawnPosition: { x: 40, y: 20 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 38, start: 6, end: 37, width: 4 },
      { orientation: 'horizontal', fixed: 20, start: 20, end: 50, width: 3 }
    ],
    npcs: [
      { x: 35, y: 15, name: 'Capitán del Puerto', sprite: 'npc-warrior', dialog: 'Los barcos zarpan al amanecer.' },
      { x: 42, y: 25, name: 'Comerciante Marino', sprite: 'npc-merchant', dialog: 'Tengo mercancías de tierras lejanas.' },
      { x: 30, y: 20, name: 'Marinero', sprite: 'npc-fisherman', dialog: 'El mar guarda muchos secretos.' }
    ],
    enemies: [
      { x: 15, y: 12, name: 'Pirata', hp: 50, exp: 30, gold: 25, minDamage: 10, maxDamage: 16, drops: [{ itemId: 400, chance: 0.6, minQty: 15, maxQty: 40 }] },
      { x: 20, y: 18, name: 'Pirata', hp: 50, exp: 30, gold: 25, minDamage: 10, maxDamage: 16 },
      { x: 12, y: 25, name: 'Pirata Capitán', hp: 80, exp: 50, gold: 50, minDamage: 16, maxDamage: 26, drops: [{ itemId: 102, chance: 0.2, minQty: 1, maxQty: 1 }] },
      { x: 48, y: 10, name: 'Cangrejo Gigante', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 13 },
      { x: 45, y: 32, name: 'Sirena', hp: 55, exp: 35, gold: 15, minDamage: 11, maxDamage: 18, drops: [{ itemId: 312, chance: 0.3, minQty: 1, maxQty: 1 }] }
    ],
    items: [
      { itemId: 57, x: 42, y: 12, quantity: 5, respawnTime: 30000 },
      { itemId: 55, x: 35, y: 30, quantity: 5, respawnTime: 30000 },
      { itemId: 312, x: 15, y: 15, quantity: 1, respawnTime: 300000 },
      { itemId: 400, x: 25, y: 22, quantity: 50, respawnTime: 180000 }
    ],
    decorations: [
      { type: 'building', x: 38, y: 12, name: 'Oficina del Puerto', color: 0x5a5a6a },
      { type: 'building', x: 45, y: 20, name: 'Almacén', color: 0x6a5a4a },
      { type: 'building', x: 32, y: 25, name: 'Taberna del Marinero', color: 0x6a4a4a },
      { type: 'rock', x: 12, y: 8 }, { type: 'rock', x: 48, y: 35 }
    ]
  },

  // ============================================
  // MAPA 15: Desierto del Este
  // ============================================
  15: {
    id: 15,
    name: 'desierto_este',
    displayName: 'Desierto del Este',
    width: 55,
    height: 45,
    waterBorderWidth: 2,
    defaultSpawn: { x: 7, y: 22 },
    dangerLevel: 3,
    ambientColor: 0x9a8a6a,
    exits: [
      { direction: 'west', destinationMapId: 9, tileRange: { start: 18, end: 25 }, spawnPosition: { x: 50, y: 20 } },
      { direction: 'south', destinationMapId: 16, tileRange: { start: 25, end: 30 }, spawnPosition: { x: 28, y: 7 } },
      { direction: 'north', destinationMapId: 24, tileRange: { start: 22, end: 28 }, spawnPosition: { x: 25, y: 35 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 22, start: 2, end: 52, width: 4 },
      { orientation: 'vertical', fixed: 28, start: 22, end: 42, width: 3 }
    ],
    npcs: [
      { x: 20, y: 22, name: 'Mercader Nómada', sprite: 'npc-merchant', dialog: 'Tengo agua fresca del oasis... por un precio.' },
      { x: 40, y: 18, name: 'Ermitaño del Desierto', sprite: 'npc-elder', dialog: 'El sol quema, pero el conocimiento perdura.' },
      { x: 35, y: 30, name: 'Guardia de Caravana', sprite: 'npc-guard', dialog: 'Los bandidos atacan de noche.' }
    ],
    enemies: [
      { x: 12, y: 10, name: 'Escorpión', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 11, drops: [{ itemId: 310, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 18, y: 8, name: 'Escorpión', hp: 35, exp: 18, gold: 6, minDamage: 7, maxDamage: 11 },
      { x: 45, y: 12, name: 'Serpiente del Desierto', hp: 40, exp: 22, gold: 8, minDamage: 8, maxDamage: 13, drops: [{ itemId: 310, chance: 0.35, minQty: 1, maxQty: 1 }] },
      { x: 50, y: 18, name: 'Serpiente del Desierto', hp: 40, exp: 22, gold: 8, minDamage: 8, maxDamage: 13 },
      { x: 10, y: 35, name: 'Momia', hp: 90, exp: 50, gold: 22, minDamage: 18, maxDamage: 30, drops: [{ itemId: 305, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 25, y: 38, name: 'Momia', hp: 90, exp: 50, gold: 22, minDamage: 18, maxDamage: 30 },
      { x: 42, y: 35, name: 'Bandido del Desierto', hp: 60, exp: 35, gold: 25, minDamage: 12, maxDamage: 20, drops: [{ itemId: 400, chance: 0.5, minQty: 20, maxQty: 40 }] },
      { x: 48, y: 40, name: 'Bandido del Desierto', hp: 60, exp: 35, gold: 25, minDamage: 12, maxDamage: 20 },
      { x: 30, y: 8, name: 'Buitre', hp: 30, exp: 15, gold: 5, minDamage: 6, maxDamage: 10, drops: [{ itemId: 308, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 38, y: 6, name: 'Buitre', hp: 30, exp: 15, gold: 5, minDamage: 6, maxDamage: 10 }
    ],
    items: [
      { itemId: 501, x: 25, y: 15, quantity: 2, respawnTime: 120000 }, // Jugo de Cactus
      { itemId: 502, x: 45, y: 25, quantity: 1, respawnTime: 300000 }, // Rosa del Desierto
      { itemId: 503, x: 12, y: 38, quantity: 1, respawnTime: 300000 }, // Rubí de Arena
      { itemId: 55, x: 22, y: 20, quantity: 5, respawnTime: 60000 },
      { itemId: 400, x: 40, y: 38, quantity: 50, respawnTime: 180000 }
    ],
    decorations: [
      { type: 'rock', x: 8, y: 8 }, { type: 'rock', x: 15, y: 12 }, { type: 'rock', x: 40, y: 8 },
      { type: 'rock', x: 50, y: 15 }, { type: 'rock', x: 8, y: 32 }, { type: 'rock', x: 48, y: 38 },
      { type: 'building', x: 22, y: 18, name: 'Oasis', color: 0x4a8a8a },
      { type: 'building', x: 38, y: 28, name: 'Campamento', color: 0x8a7a5a }
    ]
  },

  // ============================================
  // MAPA 16: Cuevas Subterráneas
  // ============================================
  16: {
    id: 16,
    name: 'cuevas_subterraneas',
    displayName: 'Cuevas Subterráneas',
    width: 50,
    height: 40,
    waterBorderWidth: 2,
    defaultSpawn: { x: 28, y: 5 },
    dangerLevel: 4,
    ambientColor: 0x2a2a3a,
    exits: [
      { direction: 'north', destinationMapId: 15, tileRange: { start: 25, end: 30 }, spawnPosition: { x: 28, y: 40 } },
      { direction: 'south', destinationMapId: 23, tileRange: { start: 25, end: 30 }, spawnPosition: { x: 28, y: 7 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 28, start: 2, end: 37, width: 4 },
      { orientation: 'horizontal', fixed: 20, start: 8, end: 45, width: 3 }
    ],
    npcs: [
      { x: 15, y: 20, name: 'Minero Perdido', sprite: 'npc-peasant', dialog: '¡Llevo días perdido! Los cristales brillan pero confunden...' },
      { x: 40, y: 30, name: 'Mago Oscuro', sprite: 'npc-mage', dialog: 'Busco conocimiento prohibido en estas profundidades.' }
    ],
    enemies: [
      { x: 10, y: 10, name: 'Murciélago Gigante', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 13, drops: [{ itemId: 308, chance: 0.3, minQty: 1, maxQty: 2 }] },
      { x: 18, y: 8, name: 'Murciélago Gigante', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 13 },
      { x: 45, y: 12, name: 'Murciélago Gigante', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 13 },
      { x: 8, y: 25, name: 'Slime de Cueva', hp: 50, exp: 25, gold: 10, minDamage: 10, maxDamage: 16 },
      { x: 12, y: 32, name: 'Slime de Cueva', hp: 50, exp: 25, gold: 10, minDamage: 10, maxDamage: 16 },
      { x: 35, y: 15, name: 'Hombre Topo', hp: 55, exp: 30, gold: 12, minDamage: 11, maxDamage: 18, drops: [{ itemId: 301, chance: 0.4, minQty: 1, maxQty: 3 }] },
      { x: 42, y: 22, name: 'Hombre Topo', hp: 55, exp: 30, gold: 12, minDamage: 11, maxDamage: 18 },
      { x: 20, y: 35, name: 'Araña de Cueva', hp: 45, exp: 25, gold: 10, minDamage: 9, maxDamage: 15, drops: [{ itemId: 310, chance: 0.35, minQty: 1, maxQty: 2 }] },
      { x: 38, y: 35, name: 'Araña de Cueva', hp: 45, exp: 25, gold: 10, minDamage: 9, maxDamage: 15 }
    ],
    items: [
      { itemId: 504, x: 10, y: 15, quantity: 3, respawnTime: 180000 }, // Fragmentos de Cristal
      { itemId: 505, x: 40, y: 10, quantity: 2, respawnTime: 120000 }, // Hongos de Cueva
      { itemId: 506, x: 25, y: 32, quantity: 1, respawnTime: 600000 }, // Reliquia Antigua
      { itemId: 301, x: 35, y: 25, quantity: 5, respawnTime: 150000 },
      { itemId: 2, x: 15, y: 28, quantity: 3, respawnTime: 90000 }
    ],
    decorations: [
      { type: 'rock', x: 5, y: 8 }, { type: 'rock', x: 45, y: 8 },
      { type: 'rock', x: 8, y: 20 }, { type: 'rock', x: 45, y: 25 },
      { type: 'rock', x: 10, y: 35 }, { type: 'rock', x: 42, y: 35 },
      { type: 'chest', x: 28, y: 35 },
      { type: 'chest', x: 15, y: 12 },
      { type: 'chest', x: 40, y: 30 }
    ]
  },

  // ============================================
  // MAPA 17: Bosque Encantado
  // ============================================
  17: {
    id: 17,
    name: 'bosque_encantado',
    displayName: 'Bosque Encantado',
    width: 60,
    height: 50,
    waterBorderWidth: 2,
    defaultSpawn: { x: 30, y: 46 },
    dangerLevel: 4,
    ambientColor: 0x3a5a4a,
    exits: [
      { direction: 'south', destinationMapId: 4, tileRange: { start: 28, end: 32 }, spawnPosition: { x: 30, y: 7 } },
      { direction: 'north', destinationMapId: 25, tileRange: { start: 28, end: 32 }, spawnPosition: { x: 20, y: 45 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 30, start: 2, end: 47, width: 3 },
      { orientation: 'horizontal', fixed: 25, start: 10, end: 50, width: 3 }
    ],
    npcs: [
      { x: 25, y: 25, name: 'Hada Guía', sprite: 'npc-child', dialog: '¡Bienvenido al bosque de los espíritus!' },
      { x: 45, y: 15, name: 'Druida Anciano', sprite: 'npc-elder', dialog: 'Los árboles me cuentan secretos...' },
      { x: 15, y: 35, name: 'Elfo Cazador', sprite: 'npc-warrior', dialog: 'Cuidado con los treants, protegen el bosque.' }
    ],
    enemies: [
      { x: 12, y: 10, name: 'Duende Maligno', hp: 45, exp: 25, gold: 10, minDamage: 9, maxDamage: 15, drops: [{ itemId: 507, chance: 0.3, minQty: 1, maxQty: 2 }] },
      { x: 20, y: 8, name: 'Duende Maligno', hp: 45, exp: 25, gold: 10, minDamage: 9, maxDamage: 15 },
      { x: 50, y: 12, name: 'Duende Maligno', hp: 45, exp: 25, gold: 10, minDamage: 9, maxDamage: 15 },
      { x: 10, y: 20, name: 'Planta Carnívora', hp: 60, exp: 35, gold: 15, minDamage: 12, maxDamage: 20, drops: [{ itemId: 508, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 48, y: 30, name: 'Planta Carnívora', hp: 60, exp: 35, gold: 15, minDamage: 12, maxDamage: 20 },
      { x: 25, y: 40, name: 'Treant', hp: 150, exp: 80, gold: 40, minDamage: 30, maxDamage: 50, drops: [{ itemId: 509, chance: 0.5, minQty: 1, maxQty: 2 }, { itemId: 303, chance: 0.8, minQty: 3, maxQty: 6 }] },
      { x: 40, y: 42, name: 'Treant', hp: 150, exp: 80, gold: 40, minDamage: 30, maxDamage: 50 },
      { x: 18, y: 45, name: 'Lobo Espectral', hp: 70, exp: 40, gold: 20, minDamage: 14, maxDamage: 23, drops: [{ itemId: 307, chance: 0.2, minQty: 1, maxQty: 1 }] },
      { x: 52, y: 40, name: 'Lobo Espectral', hp: 70, exp: 40, gold: 20, minDamage: 14, maxDamage: 23 }
    ],
    items: [
      { itemId: 507, x: 15, y: 15, quantity: 2, respawnTime: 180000 }, // Polvo de Hada
      { itemId: 508, x: 45, y: 20, quantity: 3, respawnTime: 120000 }, // Bayas Encantadas
      { itemId: 509, x: 30, y: 10, quantity: 1, respawnTime: 300000 }, // Corteza de Árbol Antiguo
      { itemId: 303, x: 20, y: 30, quantity: 5, respawnTime: 90000 },
      { itemId: 1, x: 40, y: 35, quantity: 3, respawnTime: 60000 }
    ],
    decorations: [
      { type: 'tree', x: 5, y: 5 }, { type: 'tree', x: 15, y: 8 }, { type: 'tree', x: 25, y: 5 },
      { type: 'tree', x: 35, y: 8 }, { type: 'tree', x: 45, y: 5 }, { type: 'tree', x: 55, y: 8 },
      { type: 'tree', x: 8, y: 15 }, { type: 'tree', x: 52, y: 18 }, { type: 'tree', x: 5, y: 28 },
      { type: 'tree', x: 55, y: 25 }, { type: 'tree', x: 8, y: 40 }, { type: 'tree', x: 50, y: 45 },
      { type: 'fountain', x: 30, y: 25 },
      { type: 'building', x: 42, y: 12, name: 'Árbol Ancestral', color: 0x4a6a4a }
    ]
  },

  // ============================================
  // MAPA 18: Castillo Abandonado
  // ============================================
  18: {
    id: 18,
    name: 'castillo_abandonado',
    displayName: 'Castillo Abandonado',
    width: 50,
    height: 45,
    waterBorderWidth: 2,
    defaultSpawn: { x: 25, y: 42 },
    dangerLevel: 5,
    ambientColor: 0x3a3a4a,
    exits: [
      { direction: 'south', destinationMapId: 7, tileRange: { start: 22, end: 28 }, spawnPosition: { x: 22, y: 7 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 25, start: 2, end: 42, width: 4 },
      { orientation: 'horizontal', fixed: 20, start: 8, end: 42, width: 3 }
    ],
    npcs: [
      { x: 20, y: 15, name: 'Fantasma del Rey', sprite: 'npc-noble', dialog: 'Mi reino... perdido por la codicia...' },
      { x: 35, y: 25, name: 'Bibliotecario Muerto', sprite: 'npc-elder', dialog: 'Los libros guardan la verdad de nuestra caída.' }
    ],
    enemies: [
      { x: 10, y: 10, name: 'Caballero Fantasma', hp: 100, exp: 60, gold: 30, minDamage: 20, maxDamage: 33, drops: [{ itemId: 103, chance: 0.15, minQty: 1, maxQty: 1 }] },
      { x: 40, y: 8, name: 'Caballero Fantasma', hp: 100, exp: 60, gold: 30, minDamage: 20, maxDamage: 33 },
      { x: 8, y: 25, name: 'Vampiro', hp: 120, exp: 70, gold: 40, minDamage: 24, maxDamage: 40, drops: [{ itemId: 510, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 42, y: 22, name: 'Vampiro', hp: 120, exp: 70, gold: 40, minDamage: 24, maxDamage: 40 },
      { x: 15, y: 35, name: 'Gárgola', hp: 90, exp: 55, gold: 25, minDamage: 18, maxDamage: 30, drops: [{ itemId: 301, chance: 0.5, minQty: 2, maxQty: 4 }] },
      { x: 38, y: 38, name: 'Gárgola', hp: 90, exp: 55, gold: 25, minDamage: 18, maxDamage: 30 },
      { x: 25, y: 30, name: 'Espectro', hp: 75, exp: 45, gold: 20, minDamage: 15, maxDamage: 25, drops: [{ itemId: 307, chance: 0.3, minQty: 1, maxQty: 1 }] },
      { x: 30, y: 15, name: 'Espectro', hp: 75, exp: 45, gold: 20, minDamage: 15, maxDamage: 25 },
      { x: 25, y: 5, name: 'Liche', hp: 300, exp: 200, gold: 100, minDamage: 60, maxDamage: 100, drops: [{ itemId: 511, chance: 0.5, minQty: 1, maxQty: 1 }, { itemId: 105, chance: 0.25, minQty: 1, maxQty: 1 }] }
    ],
    items: [
      { itemId: 510, x: 12, y: 12, quantity: 1, respawnTime: 300000 }, // Colmillo de Vampiro
      { itemId: 511, x: 38, y: 10, quantity: 1, respawnTime: 600000 }, // Sello Real
      { itemId: 512, x: 25, y: 8, quantity: 50, respawnTime: 300000 }, // Oro Maldito
      { itemId: 4, x: 18, y: 30, quantity: 3, respawnTime: 120000 },
      { itemId: 2, x: 35, y: 35, quantity: 3, respawnTime: 90000 }
    ],
    decorations: [
      { type: 'rock', x: 5, y: 8 }, { type: 'rock', x: 45, y: 8 },
      { type: 'rock', x: 8, y: 35 }, { type: 'rock', x: 42, y: 38 },
      { type: 'building', x: 25, y: 10, name: 'Sala del Trono', color: 0x4a4a5a },
      { type: 'building', x: 12, y: 20, name: 'Torre Oeste', color: 0x3a3a4a },
      { type: 'building', x: 38, y: 20, name: 'Torre Este', color: 0x3a3a4a }
    ]
  },

  // ============================================
  // MAPA 19: Aldea de Pescadores
  // ============================================
  19: {
    id: 19,
    name: 'aldea_pescadores',
    displayName: 'Aldea de Pescadores',
    width: 55,
    height: 40,
    waterBorderWidth: 6,
    defaultSpawn: { x: 46, y: 20 },
    dangerLevel: 1,
    ambientColor: 0x5a7a8a,
    isSafeZone: true, // Aldea - zona segura, no se permite PvP
    exits: [
      { direction: 'east', destinationMapId: 14, tileRange: { start: 15, end: 25 }, spawnPosition: { x: 10, y: 20 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 20, start: 6, end: 48, width: 4 },
      { orientation: 'vertical', fixed: 25, start: 10, end: 33, width: 3 }
    ],
    npcs: [
      { x: 20, y: 20, name: 'Capitán de Barco', sprite: 'npc-warrior', dialog: 'El mar es generoso con los valientes.' },
      { x: 30, y: 15, name: 'Vendedor de Pescado', sprite: 'npc-merchant', dialog: '¡Pescado fresco! ¡Recién sacado del mar!' },
      { x: 15, y: 25, name: 'Anciano del Mar', sprite: 'npc-elder', dialog: 'He navegado todos los mares conocidos...' },
      { x: 35, y: 28, name: 'Niño Pescador', sprite: 'npc-child', dialog: '¡Algún día seré el mejor pescador!' }
    ],
    enemies: [
      { x: 12, y: 10, name: 'Cangrejo Pequeño', hp: 15, exp: 5, gold: 2, minDamage: 3, maxDamage: 5 },
      { x: 18, y: 8, name: 'Cangrejo Pequeño', hp: 15, exp: 5, gold: 2, minDamage: 3, maxDamage: 5 },
      { x: 40, y: 30, name: 'Gaviota', hp: 10, exp: 3, gold: 1, minDamage: 3, maxDamage: 5, drops: [{ itemId: 308, chance: 0.3, minQty: 1, maxQty: 1 }] },
      { x: 45, y: 12, name: 'Gaviota', hp: 10, exp: 3, gold: 1, minDamage: 3, maxDamage: 5 }
    ],
    items: [
      { itemId: 513, x: 22, y: 12, quantity: 5, respawnTime: 30000 }, // Pescado Fresco
      { itemId: 514, x: 35, y: 22, quantity: 1, respawnTime: 0 }, // Caña de Pescar
      { itemId: 515, x: 28, y: 30, quantity: 3, respawnTime: 60000 }, // Sal Marina
      { itemId: 55, x: 40, y: 18, quantity: 5, respawnTime: 30000 },
      { itemId: 52, x: 15, y: 32, quantity: 3, respawnTime: 45000 }
    ],
    decorations: [
      { type: 'building', x: 20, y: 16, name: 'Casa del Capitán', color: 0x6a5a4a },
      { type: 'building', x: 32, y: 12, name: 'Mercado de Pesca', color: 0x5a6a5a },
      { type: 'building', x: 18, y: 28, name: 'Taberna del Ancla', color: 0x6a4a4a },
      { type: 'building', x: 38, y: 25, name: 'Muelle', color: 0x5a4a3a },
      { type: 'tree', x: 42, y: 10 }, { type: 'tree', x: 12, y: 32 }
    ]
  },

  // ============================================
  // MAPA 20: Volcán Activo
  // ============================================
  20: {
    id: 20,
    name: 'volcan_activo',
    displayName: 'Volcán Activo',
    width: 50,
    height: 50,
    waterBorderWidth: 2,
    defaultSpawn: { x: 7, y: 25 },
    dangerLevel: 5,
    ambientColor: 0x6a3a2a,
    exits: [
      { direction: 'west', destinationMapId: 6, tileRange: { start: 20, end: 28 }, spawnPosition: { x: 50, y: 25 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 25, start: 2, end: 47, width: 3 },
      { orientation: 'vertical', fixed: 25, start: 15, end: 47, width: 3 }
    ],
    npcs: [
      { x: 15, y: 25, name: 'Herrero de Fuego', sprite: 'npc-blacksmith', dialog: 'La lava forja las mejores armas.' },
      { x: 30, y: 35, name: 'Elemental Amigo', sprite: 'npc-mage', dialog: 'No todos los elementales somos hostiles...' }
    ],
    enemies: [
      { x: 35, y: 10, name: 'Elemental de Fuego', hp: 100, exp: 60, gold: 30, minDamage: 20, maxDamage: 33, drops: [{ itemId: 516, chance: 0.5, minQty: 1, maxQty: 2 }] },
      { x: 42, y: 15, name: 'Elemental de Fuego', hp: 100, exp: 60, gold: 30, minDamage: 20, maxDamage: 33 },
      { x: 20, y: 12, name: 'Salamandra', hp: 80, exp: 45, gold: 22, minDamage: 16, maxDamage: 26, drops: [{ itemId: 517, chance: 0.4, minQty: 1, maxQty: 1 }] },
      { x: 45, y: 30, name: 'Salamandra', hp: 80, exp: 45, gold: 22, minDamage: 16, maxDamage: 26 },
      { x: 12, y: 40, name: 'Demonio Menor', hp: 90, exp: 55, gold: 28, minDamage: 18, maxDamage: 30, drops: [{ itemId: 306, chance: 0.25, minQty: 1, maxQty: 1 }] },
      { x: 40, y: 42, name: 'Demonio Menor', hp: 90, exp: 55, gold: 28, minDamage: 18, maxDamage: 30 },
      { x: 30, y: 45, name: 'Golem de Lava', hp: 150, exp: 85, gold: 45, minDamage: 30, maxDamage: 50, drops: [{ itemId: 516, chance: 0.6, minQty: 2, maxQty: 4 }] },
      { x: 38, y: 38, name: 'Golem de Lava', hp: 150, exp: 85, gold: 45, minDamage: 30, maxDamage: 50 },
      { x: 25, y: 5, name: 'Fénix', hp: 400, exp: 300, gold: 150, minDamage: 80, maxDamage: 133, drops: [{ itemId: 518, chance: 0.6, minQty: 1, maxQty: 2 }, { itemId: 306, chance: 0.4, minQty: 2, maxQty: 3 }] }
    ],
    items: [
      { itemId: 516, x: 40, y: 12, quantity: 2, respawnTime: 180000 }, // Obsidiana
      { itemId: 517, x: 18, y: 8, quantity: 1, respawnTime: 300000 }, // Rubí de Fuego
      { itemId: 518, x: 30, y: 8, quantity: 1, respawnTime: 600000 }, // Núcleo de Lava
      { itemId: 519, x: 25, y: 40, quantity: 1, respawnTime: 300000 }, // Escama de Dragón
      { itemId: 2, x: 20, y: 35, quantity: 5, respawnTime: 60000 },
      { itemId: 4, x: 42, y: 35, quantity: 3, respawnTime: 90000 }
    ],
    decorations: [
      { type: 'rock', x: 8, y: 8 }, { type: 'rock', x: 45, y: 8 },
      { type: 'rock', x: 10, y: 35 }, { type: 'rock', x: 45, y: 40 },
      { type: 'rock', x: 20, y: 20 }, { type: 'rock', x: 35, y: 20 },
      { type: 'building', x: 25, y: 8, name: 'Cráter', color: 0x8a2a1a },
      { type: 'building', x: 18, y: 22, name: 'Forja del Volcán', color: 0x5a3a2a }
    ]
  },

  // ============================================
  // MAPA 21: Cementerio Maldito
  // ============================================
  21: {
    id: 21,
    name: 'cementerio_maldito',
    displayName: 'Cementerio Maldito',
    width: 50,
    height: 40,
    waterBorderWidth: 2,
    defaultSpawn: { x: 7, y: 20 },
    dangerLevel: 4,
    ambientColor: 0x2a2a3a,
    floorType: 'dungeon',
    exits: [
      { direction: 'west', destinationMapId: 5, tileRange: { start: 18, end: 22 }, spawnPosition: { x: 50, y: 20 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 20, start: 2, end: 47, width: 3 },
      { orientation: 'vertical', fixed: 25, start: 8, end: 35, width: 3 }
    ],
    npcs: [
      { x: 12, y: 20, name: 'Sepulturero', sprite: 'npc-warrior', dialog: 'Los muertos no descansan en paz...' },
      { x: 35, y: 10, name: 'Espíritu Errante', sprite: 'npc-mage', dialog: 'Libéranos de esta maldición...' }
    ],
    enemies: [
      { x: 20, y: 8, name: 'Esqueleto', hp: 55, exp: 28, gold: 12, minDamage: 9, maxDamage: 16, drops: [{ itemId: 311, chance: 0.4, minQty: 1, maxQty: 3 }] },
      { x: 35, y: 8, name: 'Esqueleto', hp: 55, exp: 28, gold: 12, minDamage: 9, maxDamage: 16 },
      { x: 42, y: 12, name: 'Esqueleto Guerrero', hp: 70, exp: 35, gold: 18, minDamage: 12, maxDamage: 20, drops: [{ itemId: 102, chance: 0.15, minQty: 1, maxQty: 1 }] },
      { x: 15, y: 30, name: 'Zombi', hp: 80, exp: 40, gold: 15, minDamage: 14, maxDamage: 22 },
      { x: 25, y: 32, name: 'Zombi', hp: 80, exp: 40, gold: 15, minDamage: 14, maxDamage: 22, drops: [{ itemId: 304, chance: 0.3, minQty: 1, maxQty: 2 }] },
      { x: 40, y: 28, name: 'Zombi Putrefacto', hp: 100, exp: 50, gold: 20, minDamage: 18, maxDamage: 28 },
      { x: 30, y: 15, name: 'Espectro', hp: 60, exp: 45, gold: 25, minDamage: 16, maxDamage: 25, drops: [{ itemId: 520, chance: 0.3, minQty: 1, maxQty: 1 }] },
      { x: 45, y: 20, name: 'Espectro', hp: 60, exp: 45, gold: 25, minDamage: 16, maxDamage: 25 },
      { x: 38, y: 35, name: 'Lich', hp: 250, exp: 150, gold: 80, minDamage: 35, maxDamage: 55, drops: [{ itemId: 521, chance: 0.5, minQty: 1, maxQty: 1 }, { itemId: 306, chance: 0.3, minQty: 1, maxQty: 2 }] }
    ],
    items: [
      { itemId: 520, x: 20, y: 12, quantity: 1, respawnTime: 180000 }, // Esencia Oscura
      { itemId: 2, x: 30, y: 25, quantity: 3, respawnTime: 60000 },
      { itemId: 4, x: 42, y: 15, quantity: 2, respawnTime: 90000 },
      { itemId: 400, x: 15, y: 35, quantity: 50, respawnTime: 120000 }
    ],
    decorations: [
      { type: 'rock', x: 10, y: 10 }, { type: 'rock', x: 18, y: 8 },
      { type: 'rock', x: 32, y: 10 }, { type: 'rock', x: 40, y: 8 },
      { type: 'rock', x: 8, y: 30 }, { type: 'rock', x: 45, y: 32 },
      { type: 'building', x: 25, y: 10, name: 'Cripta', color: 0x3a3a4a },
      { type: 'building', x: 38, y: 30, name: 'Mausoleo', color: 0x4a4a5a }
    ]
  },

  // ============================================
  // MAPA 22: Templo de los Antiguos (Santuario - Zona Segura)
  // ============================================
  22: {
    id: 22,
    name: 'templo_antiguos',
    displayName: 'Templo de los Antiguos',
    width: 45,
    height: 35,
    waterBorderWidth: 2,
    defaultSpawn: { x: 7, y: 17 },
    dangerLevel: 1, // Zona segura - nivel de peligro bajo
    ambientColor: 0x6a6a8a,
    floorType: 'dungeon',
    isSafeZone: true,
    exits: [
      { direction: 'west', destinationMapId: 12, tileRange: { start: 15, end: 20 }, spawnPosition: { x: 45, y: 20 } }
    ],
    paths: [
      { orientation: 'horizontal', fixed: 17, start: 2, end: 42, width: 4 },
      { orientation: 'vertical', fixed: 22, start: 8, end: 32, width: 3 }
    ],
    npcs: [
      { x: 12, y: 17, name: 'Sacerdotisa', sprite: 'npc-priest', dialog: 'Este templo guarda secretos ancestrales.' },
      { x: 22, y: 10, name: 'Guardián del Templo', sprite: 'npc-guard', dialog: 'Solo los dignos pueden entrar al santuario.' },
      { x: 32, y: 17, name: 'Oráculo', sprite: 'npc-mage', dialog: 'Veo grandes hazañas en tu futuro...' },
      { x: 22, y: 25, name: 'Monje Anciano', sprite: 'npc-priest', dialog: 'La paz interior es la verdadera fuerza.' }
    ],
    enemies: [
      { x: 38, y: 8, name: 'Gárgola Guardiana', hp: 90, exp: 45, gold: 30, minDamage: 15, maxDamage: 25, drops: [{ itemId: 522, chance: 0.25, minQty: 1, maxQty: 1 }] },
      { x: 40, y: 28, name: 'Gárgola Guardiana', hp: 90, exp: 45, gold: 30, minDamage: 15, maxDamage: 25 }
    ],
    items: [
      { itemId: 2, x: 15, y: 12, quantity: 5, respawnTime: 45000 },
      { itemId: 4, x: 30, y: 12, quantity: 3, respawnTime: 60000 },
      { itemId: 52, x: 22, y: 17, quantity: 2, respawnTime: 120000 }
    ],
    decorations: [
      { type: 'fountain', x: 22, y: 17 },
      { type: 'building', x: 22, y: 8, name: 'Altar', color: 0x8a8aaa },
      { type: 'building', x: 22, y: 28, name: 'Santuario', color: 0x7a7a9a },
      { type: 'rock', x: 8, y: 8 }, { type: 'rock', x: 36, y: 8 },
      { type: 'rock', x: 8, y: 28 }, { type: 'rock', x: 36, y: 28 }
    ]
  },

  // ============================================
  // MAPA 23: Minas Abandonadas
  // ============================================
  23: {
    id: 23,
    name: 'minas_abandonadas',
    displayName: 'Minas Abandonadas',
    width: 55,
    height: 45,
    waterBorderWidth: 2,
    defaultSpawn: { x: 28, y: 7 },
    dangerLevel: 4,
    ambientColor: 0x2a2a2a,
    floorType: 'dungeon',
    exits: [
      { direction: 'north', destinationMapId: 16, tileRange: { start: 25, end: 30 }, spawnPosition: { x: 28, y: 35 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 28, start: 2, end: 42, width: 4 },
      { orientation: 'horizontal', fixed: 22, start: 8, end: 50, width: 3 },
      { orientation: 'horizontal', fixed: 35, start: 12, end: 45, width: 3 }
    ],
    npcs: [
      { x: 20, y: 10, name: 'Minero Fantasma', sprite: 'npc-warrior', dialog: 'Buscábamos oro... encontramos la muerte.' },
      { x: 40, y: 30, name: 'Ingeniero Loco', sprite: 'npc-merchant', dialog: '¡Los golems protegen el tesoro!' }
    ],
    enemies: [
      { x: 12, y: 15, name: 'Murciélago Gigante', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 14 },
      { x: 45, y: 12, name: 'Murciélago Gigante', hp: 40, exp: 20, gold: 8, minDamage: 8, maxDamage: 14, drops: [{ itemId: 523, chance: 0.3, minQty: 1, maxQty: 2 }] },
      { x: 15, y: 25, name: 'Murciélago Vampiro', hp: 55, exp: 30, gold: 12, minDamage: 10, maxDamage: 18, drops: [{ itemId: 523, chance: 0.4, minQty: 1, maxQty: 2 }] },
      { x: 42, y: 22, name: 'Golem de Piedra', hp: 120, exp: 55, gold: 35, minDamage: 20, maxDamage: 32, drops: [{ itemId: 524, chance: 0.35, minQty: 1, maxQty: 2 }] },
      { x: 20, y: 35, name: 'Golem de Piedra', hp: 120, exp: 55, gold: 35, minDamage: 20, maxDamage: 32 },
      { x: 35, y: 38, name: 'Golem de Cristal', hp: 150, exp: 70, gold: 45, minDamage: 25, maxDamage: 40, drops: [{ itemId: 525, chance: 0.4, minQty: 1, maxQty: 1 }] },
      { x: 10, y: 40, name: 'Minero Espectral', hp: 70, exp: 40, gold: 20, minDamage: 14, maxDamage: 22 },
      { x: 48, y: 38, name: 'Minero Espectral', hp: 70, exp: 40, gold: 20, minDamage: 14, maxDamage: 22, drops: [{ itemId: 400, chance: 0.5, minQty: 20, maxQty: 50 }] },
      { x: 28, y: 40, name: 'Golem de Diamante', hp: 300, exp: 180, gold: 100, minDamage: 40, maxDamage: 65, drops: [{ itemId: 526, chance: 0.6, minQty: 1, maxQty: 2 }, { itemId: 525, chance: 0.4, minQty: 1, maxQty: 2 }] }
    ],
    items: [
      { itemId: 524, x: 15, y: 18, quantity: 2, respawnTime: 150000 }, // Mineral de Hierro
      { itemId: 525, x: 40, y: 28, quantity: 1, respawnTime: 240000 }, // Cristal Mágico
      { itemId: 400, x: 25, y: 35, quantity: 75, respawnTime: 90000 },
      { itemId: 2, x: 35, y: 15, quantity: 4, respawnTime: 60000 },
      { itemId: 4, x: 18, y: 30, quantity: 3, respawnTime: 90000 }
    ],
    decorations: [
      { type: 'rock', x: 8, y: 10 }, { type: 'rock', x: 48, y: 10 },
      { type: 'rock', x: 10, y: 30 }, { type: 'rock', x: 45, y: 32 },
      { type: 'rock', x: 22, y: 18 }, { type: 'rock', x: 35, y: 25 },
      { type: 'building', x: 28, y: 25, name: 'Pozo Minero', color: 0x3a3a3a },
      { type: 'chest', x: 28, y: 38 }
    ]
  },

  // ============================================
  // MAPA 24: Colinas del Viento
  // ============================================
  24: {
    id: 24,
    name: 'colinas_viento',
    displayName: 'Colinas del Viento',
    width: 50,
    height: 40,
    waterBorderWidth: 2,
    defaultSpawn: { x: 25, y: 35 },
    dangerLevel: 3,
    ambientColor: 0x7a8a9a,
    floorType: 'grass',
    exits: [
      { direction: 'south', destinationMapId: 15, tileRange: { start: 22, end: 28 }, spawnPosition: { x: 25, y: 7 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 25, start: 2, end: 37, width: 4 },
      { orientation: 'horizontal', fixed: 20, start: 8, end: 42, width: 3 }
    ],
    npcs: [
      { x: 15, y: 20, name: 'Ermitaño', sprite: 'npc-mage', dialog: 'El viento susurra secretos a quien sabe escuchar.' },
      { x: 35, y: 15, name: 'Cazador de Grifos', sprite: 'npc-warrior', dialog: 'Los grifos anidan en las cimas más altas.' }
    ],
    enemies: [
      { x: 10, y: 8, name: 'Harpía', hp: 65, exp: 35, gold: 18, minDamage: 12, maxDamage: 20, drops: [{ itemId: 527, chance: 0.35, minQty: 1, maxQty: 2 }] },
      { x: 40, y: 8, name: 'Harpía', hp: 65, exp: 35, gold: 18, minDamage: 12, maxDamage: 20 },
      { x: 20, y: 12, name: 'Harpía Guerrera', hp: 85, exp: 45, gold: 25, minDamage: 16, maxDamage: 26, drops: [{ itemId: 527, chance: 0.45, minQty: 1, maxQty: 3 }] },
      { x: 35, y: 10, name: 'Elemental de Aire', hp: 70, exp: 40, gold: 22, minDamage: 14, maxDamage: 22, drops: [{ itemId: 528, chance: 0.3, minQty: 1, maxQty: 1 }] },
      { x: 12, y: 25, name: 'Elemental de Aire', hp: 70, exp: 40, gold: 22, minDamage: 14, maxDamage: 22 },
      { x: 42, y: 28, name: 'Grifo Joven', hp: 110, exp: 60, gold: 35, minDamage: 20, maxDamage: 32, drops: [{ itemId: 529, chance: 0.25, minQty: 1, maxQty: 1 }] },
      { x: 8, y: 32, name: 'Águila Gigante', hp: 75, exp: 38, gold: 20, minDamage: 13, maxDamage: 21 },
      { x: 25, y: 8, name: 'Grifo Alfa', hp: 200, exp: 120, gold: 70, minDamage: 30, maxDamage: 48, drops: [{ itemId: 529, chance: 0.5, minQty: 1, maxQty: 2 }, { itemId: 530, chance: 0.3, minQty: 1, maxQty: 1 }] }
    ],
    items: [
      { itemId: 527, x: 18, y: 10, quantity: 2, respawnTime: 120000 }, // Pluma de Harpía
      { itemId: 528, x: 38, y: 18, quantity: 1, respawnTime: 180000 }, // Esencia de Viento
      { itemId: 51, x: 25, y: 25, quantity: 5, respawnTime: 60000 },
      { itemId: 1, x: 12, y: 30, quantity: 3, respawnTime: 90000 }
    ],
    decorations: [
      { type: 'rock', x: 8, y: 12 }, { type: 'rock', x: 42, y: 10 },
      { type: 'rock', x: 15, y: 28 }, { type: 'rock', x: 38, y: 32 },
      { type: 'tree', x: 5, y: 5 }, { type: 'tree', x: 45, y: 6 },
      { type: 'tree', x: 6, y: 35 }, { type: 'tree', x: 44, y: 34 },
      { type: 'building', x: 25, y: 5, name: 'Nido de Grifo', color: 0x6a5a4a }
    ]
  },

  // ============================================
  // MAPA 25: Torre del Archimago
  // ============================================
  25: {
    id: 25,
    name: 'torre_archimago',
    displayName: 'Torre del Archimago',
    width: 40,
    height: 50,
    waterBorderWidth: 2,
    defaultSpawn: { x: 20, y: 45 },
    dangerLevel: 5,
    ambientColor: 0x4a4a6a,
    floorType: 'dungeon',
    exits: [
      { direction: 'south', destinationMapId: 17, tileRange: { start: 28, end: 32 }, spawnPosition: { x: 30, y: 7 } }
    ],
    paths: [
      { orientation: 'vertical', fixed: 20, start: 2, end: 47, width: 4 },
      { orientation: 'horizontal', fixed: 15, start: 5, end: 35, width: 3 },
      { orientation: 'horizontal', fixed: 30, start: 5, end: 35, width: 3 }
    ],
    npcs: [
      { x: 12, y: 40, name: 'Aprendiz', sprite: 'npc-mage', dialog: 'El maestro está arriba... si te atreves.' },
      { x: 28, y: 25, name: 'Bibliotecario', sprite: 'npc-priest', dialog: 'Estos libros contienen conocimiento prohibido.' }
    ],
    enemies: [
      { x: 10, y: 35, name: 'Gárgola', hp: 85, exp: 42, gold: 28, minDamage: 15, maxDamage: 24, drops: [{ itemId: 522, chance: 0.3, minQty: 1, maxQty: 1 }] },
      { x: 30, y: 38, name: 'Gárgola', hp: 85, exp: 42, gold: 28, minDamage: 15, maxDamage: 24 },
      { x: 8, y: 20, name: 'Hechicero Oscuro', hp: 70, exp: 50, gold: 35, minDamage: 18, maxDamage: 28, drops: [{ itemId: 531, chance: 0.35, minQty: 1, maxQty: 1 }] },
      { x: 32, y: 18, name: 'Hechicero Oscuro', hp: 70, exp: 50, gold: 35, minDamage: 18, maxDamage: 28 },
      { x: 15, y: 12, name: 'Demonio Invocado', hp: 100, exp: 60, gold: 40, minDamage: 22, maxDamage: 35, drops: [{ itemId: 306, chance: 0.2, minQty: 1, maxQty: 1 }] },
      { x: 28, y: 10, name: 'Demonio Invocado', hp: 100, exp: 60, gold: 40, minDamage: 22, maxDamage: 35 },
      { x: 10, y: 8, name: 'Golem Arcano', hp: 180, exp: 90, gold: 55, minDamage: 28, maxDamage: 45, drops: [{ itemId: 532, chance: 0.4, minQty: 1, maxQty: 1 }] },
      { x: 30, y: 8, name: 'Golem Arcano', hp: 180, exp: 90, gold: 55, minDamage: 28, maxDamage: 45 },
      { x: 20, y: 5, name: 'Archimago Corrupto', hp: 400, exp: 250, gold: 150, minDamage: 50, maxDamage: 80, drops: [{ itemId: 533, chance: 0.6, minQty: 1, maxQty: 1 }, { itemId: 532, chance: 0.5, minQty: 1, maxQty: 2 }, { itemId: 306, chance: 0.4, minQty: 2, maxQty: 4 }] }
    ],
    items: [
      { itemId: 531, x: 12, y: 15, quantity: 1, respawnTime: 180000 }, // Tomo Mágico
      { itemId: 532, x: 28, y: 15, quantity: 1, respawnTime: 240000 }, // Cristal Arcano
      { itemId: 4, x: 20, y: 20, quantity: 5, respawnTime: 60000 },
      { itemId: 52, x: 20, y: 35, quantity: 3, respawnTime: 90000 },
      { itemId: 400, x: 15, y: 42, quantity: 100, respawnTime: 120000 }
    ],
    decorations: [
      { type: 'building', x: 20, y: 8, name: 'Sala del Trono', color: 0x5a4a6a },
      { type: 'building', x: 12, y: 22, name: 'Biblioteca', color: 0x4a3a5a },
      { type: 'building', x: 28, y: 22, name: 'Laboratorio', color: 0x3a4a5a },
      { type: 'fountain', x: 20, y: 30 },
      { type: 'rock', x: 5, y: 10 }, { type: 'rock', x: 35, y: 10 },
      { type: 'rock', x: 5, y: 40 }, { type: 'rock', x: 35, y: 40 }
    ]
  }
};

// Helper para obtener la definición de un mapa
export function getMapDefinition(mapId: number): MapDefinition | undefined {
  return MAP_DEFINITIONS[mapId];
}

// Helper para encontrar una salida en una posición específica
export function findExitAtPosition(
  mapDef: MapDefinition,
  tileX: number,
  tileY: number
): MapExit | undefined {
  for (const exit of mapDef.exits) {
    const { direction, tileRange } = exit;
    const borderTile = mapDef.waterBorderWidth;
    const maxX = mapDef.width - borderTile - 1;
    const maxY = mapDef.height - borderTile - 1;

    switch (direction) {
      case 'north':
        if (tileY <= borderTile && tileX >= tileRange.start && tileX <= tileRange.end) {
          return exit;
        }
        break;
      case 'south':
        if (tileY >= maxY && tileX >= tileRange.start && tileX <= tileRange.end) {
          return exit;
        }
        break;
      case 'east':
        if (tileX >= maxX && tileY >= tileRange.start && tileY <= tileRange.end) {
          return exit;
        }
        break;
      case 'west':
        if (tileX <= borderTile && tileY >= tileRange.start && tileY <= tileRange.end) {
          return exit;
        }
        break;
    }
  }
  return undefined;
}
