// Definiciones de items del juego

export type ItemType = 'potion' | 'weapon' | 'armor' | 'food' | 'material' | 'gold' | 'key' | 'quest';

export interface ItemDefinition {
  id: number;
  name: string;
  type: ItemType;
  description: string;
  stackable: boolean;
  maxStack: number;
  value: number; // Valor en oro
  // Efectos al usar
  effects?: {
    hp?: number;
    mana?: number;
    energy?: number;
    hunger?: number;
    thirst?: number;
  };
  // Para equipamiento
  equipment?: {
    slot: 'weapon' | 'shield' | 'helmet' | 'armor' | 'boots' | 'ring' | 'amulet';
    attack?: number;
    defense?: number;
    magicPower?: number;
  };
}

export interface ItemSpawn {
  itemId: number;
  x: number; // Coordenada de tile
  y: number;
  quantity: number;
  respawnTime?: number; // Tiempo en ms para reaparecer (0 = no reaparece)
}

// Base de datos de items
export const ITEM_DATABASE: Record<number, ItemDefinition> = {
  // === POCIONES (1-50) ===
  1: {
    id: 1,
    name: 'Poción de Vida',
    type: 'potion',
    description: 'Restaura 50 puntos de vida',
    stackable: true,
    maxStack: 200,
    value: 25,
    effects: { hp: 50 }
  },
  2: {
    id: 2,
    name: 'Poción de Vida Mayor',
    type: 'potion',
    description: 'Restaura 150 puntos de vida',
    stackable: true,
    maxStack: 200,
    value: 75,
    effects: { hp: 150 }
  },
  3: {
    id: 3,
    name: 'Poción de Maná',
    type: 'potion',
    description: 'Restaura 30 puntos de maná',
    stackable: true,
    maxStack: 200,
    value: 30,
    effects: { mana: 30 }
  },
  4: {
    id: 4,
    name: 'Poción de Maná Mayor',
    type: 'potion',
    description: 'Restaura 100 puntos de maná',
    stackable: true,
    maxStack: 200,
    value: 100,
    effects: { mana: 100 }
  },
  5: {
    id: 5,
    name: 'Poción de Energía',
    type: 'potion',
    description: 'Restaura 50 puntos de energía',
    stackable: true,
    maxStack: 200,
    value: 20,
    effects: { energy: 50 }
  },

  // === COMIDA (51-100) ===
  51: {
    id: 51,
    name: 'Manzana',
    type: 'food',
    description: 'Una manzana fresca',
    stackable: true,
    maxStack: 100,
    value: 5,
    effects: { hunger: 10, hp: 5 }
  },
  52: {
    id: 52,
    name: 'Pan',
    type: 'food',
    description: 'Pan recién horneado',
    stackable: true,
    maxStack: 100,
    value: 8,
    effects: { hunger: 25 }
  },
  53: {
    id: 53,
    name: 'Queso',
    type: 'food',
    description: 'Queso curado',
    stackable: true,
    maxStack: 50,
    value: 15,
    effects: { hunger: 35, energy: 10 }
  },
  54: {
    id: 54,
    name: 'Carne Asada',
    type: 'food',
    description: 'Carne asada jugosa',
    stackable: true,
    maxStack: 50,
    value: 30,
    effects: { hunger: 60, hp: 20, energy: 20 }
  },
  55: {
    id: 55,
    name: 'Agua',
    type: 'food',
    description: 'Botella de agua fresca',
    stackable: true,
    maxStack: 100,
    value: 3,
    effects: { thirst: 50 }
  },
  56: {
    id: 56,
    name: 'Cerveza',
    type: 'food',
    description: 'Cerveza de la taberna',
    stackable: true,
    maxStack: 50,
    value: 10,
    effects: { thirst: 30, energy: -10 }
  },
  57: {
    id: 57,
    name: 'Pescado',
    type: 'food',
    description: 'Pescado fresco',
    stackable: true,
    maxStack: 50,
    value: 20,
    effects: { hunger: 40, hp: 10 }
  },

  // === ARMAS (101-200) ===
  101: {
    id: 101,
    name: 'Daga',
    type: 'weapon',
    description: 'Una daga simple',
    stackable: false,
    maxStack: 1,
    value: 50,
    equipment: { slot: 'weapon', attack: 5 }
  },
  102: {
    id: 102,
    name: 'Espada Corta',
    type: 'weapon',
    description: 'Espada corta de hierro',
    stackable: false,
    maxStack: 1,
    value: 150,
    equipment: { slot: 'weapon', attack: 12 }
  },
  103: {
    id: 103,
    name: 'Espada Larga',
    type: 'weapon',
    description: 'Espada larga de acero',
    stackable: false,
    maxStack: 1,
    value: 400,
    equipment: { slot: 'weapon', attack: 25 }
  },
  104: {
    id: 104,
    name: 'Hacha de Guerra',
    type: 'weapon',
    description: 'Hacha pesada de combate',
    stackable: false,
    maxStack: 1,
    value: 350,
    equipment: { slot: 'weapon', attack: 30 }
  },
  105: {
    id: 105,
    name: 'Bastón Mágico',
    type: 'weapon',
    description: 'Bastón con poder arcano',
    stackable: false,
    maxStack: 1,
    value: 500,
    equipment: { slot: 'weapon', attack: 8, magicPower: 20 }
  },
  106: {
    id: 106,
    name: 'Arco Corto',
    type: 'weapon',
    description: 'Arco de madera simple',
    stackable: false,
    maxStack: 1,
    value: 200,
    equipment: { slot: 'weapon', attack: 15 }
  },

  // === ARMADURAS (201-300) ===
  201: {
    id: 201,
    name: 'Escudo de Madera',
    type: 'armor',
    description: 'Escudo básico de madera',
    stackable: false,
    maxStack: 1,
    value: 75,
    equipment: { slot: 'shield', defense: 5 }
  },
  202: {
    id: 202,
    name: 'Escudo de Hierro',
    type: 'armor',
    description: 'Escudo sólido de hierro',
    stackable: false,
    maxStack: 1,
    value: 250,
    equipment: { slot: 'shield', defense: 15 }
  },
  203: {
    id: 203,
    name: 'Casco de Cuero',
    type: 'armor',
    description: 'Casco de cuero endurecido',
    stackable: false,
    maxStack: 1,
    value: 60,
    equipment: { slot: 'helmet', defense: 3 }
  },
  204: {
    id: 204,
    name: 'Casco de Hierro',
    type: 'armor',
    description: 'Casco de hierro forjado',
    stackable: false,
    maxStack: 1,
    value: 200,
    equipment: { slot: 'helmet', defense: 10 }
  },
  205: {
    id: 205,
    name: 'Armadura de Cuero',
    type: 'armor',
    description: 'Armadura ligera de cuero',
    stackable: false,
    maxStack: 1,
    value: 150,
    equipment: { slot: 'armor', defense: 8 }
  },
  206: {
    id: 206,
    name: 'Cota de Malla',
    type: 'armor',
    description: 'Cota de malla de hierro',
    stackable: false,
    maxStack: 1,
    value: 450,
    equipment: { slot: 'armor', defense: 20 }
  },
  207: {
    id: 207,
    name: 'Botas de Cuero',
    type: 'armor',
    description: 'Botas resistentes',
    stackable: false,
    maxStack: 1,
    value: 80,
    equipment: { slot: 'boots', defense: 3 }
  },

  // === MATERIALES (301-400) ===
  301: {
    id: 301,
    name: 'Hierro',
    type: 'material',
    description: 'Mineral de hierro',
    stackable: true,
    maxStack: 100,
    value: 20
  },
  302: {
    id: 302,
    name: 'Oro',
    type: 'material',
    description: 'Pepita de oro',
    stackable: true,
    maxStack: 100,
    value: 100
  },
  303: {
    id: 303,
    name: 'Madera',
    type: 'material',
    description: 'Tronco de madera',
    stackable: true,
    maxStack: 100,
    value: 5
  },
  304: {
    id: 304,
    name: 'Cuero',
    type: 'material',
    description: 'Cuero de animal',
    stackable: true,
    maxStack: 100,
    value: 15
  },
  305: {
    id: 305,
    name: 'Tela',
    type: 'material',
    description: 'Rollo de tela',
    stackable: true,
    maxStack: 100,
    value: 10
  },
  306: {
    id: 306,
    name: 'Gema Roja',
    type: 'material',
    description: 'Gema mágica roja',
    stackable: true,
    maxStack: 50,
    value: 200
  },
  307: {
    id: 307,
    name: 'Gema Azul',
    type: 'material',
    description: 'Gema mágica azul',
    stackable: true,
    maxStack: 50,
    value: 200
  },
  308: {
    id: 308,
    name: 'Pluma de Cuervo',
    type: 'material',
    description: 'Pluma negra brillante',
    stackable: true,
    maxStack: 100,
    value: 8
  },
  309: {
    id: 309,
    name: 'Colmillo de Lobo',
    type: 'material',
    description: 'Colmillo afilado',
    stackable: true,
    maxStack: 100,
    value: 12
  },
  310: {
    id: 310,
    name: 'Veneno de Araña',
    type: 'material',
    description: 'Veneno concentrado',
    stackable: true,
    maxStack: 50,
    value: 35
  },
  311: {
    id: 311,
    name: 'Hueso',
    type: 'material',
    description: 'Hueso antiguo',
    stackable: true,
    maxStack: 100,
    value: 5
  },
  312: {
    id: 312,
    name: 'Perla',
    type: 'material',
    description: 'Perla del mar',
    stackable: true,
    maxStack: 50,
    value: 150
  },

  // === ORO (moneda) ===
  400: {
    id: 400,
    name: 'Monedas de Oro',
    type: 'gold',
    description: 'Monedas de oro brillante',
    stackable: true,
    maxStack: 10000,
    value: 1
  },

  // === LLAVES Y QUEST (401-500) ===
  401: {
    id: 401,
    name: 'Llave Oxidada',
    type: 'key',
    description: 'Una llave vieja y oxidada',
    stackable: false,
    maxStack: 1,
    value: 0
  },
  402: {
    id: 402,
    name: 'Llave de la Mazmorra',
    type: 'key',
    description: 'Abre la puerta de la mazmorra',
    stackable: false,
    maxStack: 1,
    value: 0
  },
  403: {
    id: 403,
    name: 'Llave del Cofre',
    type: 'key',
    description: 'Abre cofres del tesoro',
    stackable: true,
    maxStack: 10,
    value: 50
  },
  450: {
    id: 450,
    name: 'Carta del Rey',
    type: 'quest',
    description: 'Carta sellada del rey',
    stackable: false,
    maxStack: 1,
    value: 0
  },
  451: {
    id: 451,
    name: 'Amuleto Misterioso',
    type: 'quest',
    description: 'Un amuleto con runas antiguas',
    stackable: false,
    maxStack: 1,
    value: 0
  },

  // === ITEMS DEL DESIERTO (501-503) ===
  501: {
    id: 501,
    name: 'Jugo de Cactus',
    type: 'food',
    description: 'Bebida refrescante del desierto',
    stackable: true,
    maxStack: 50,
    value: 25,
    effects: { thirst: 80, hp: 15 }
  },
  502: {
    id: 502,
    name: 'Rosa del Desierto',
    type: 'material',
    description: 'Cristal formado en las arenas',
    stackable: true,
    maxStack: 50,
    value: 120
  },
  503: {
    id: 503,
    name: 'Rubí de Arena',
    type: 'material',
    description: 'Gema preciosa del desierto',
    stackable: true,
    maxStack: 20,
    value: 300
  },

  // === ITEMS DE LAS CUEVAS (504-506) ===
  504: {
    id: 504,
    name: 'Fragmento de Cristal',
    type: 'material',
    description: 'Cristal brillante de las cuevas',
    stackable: true,
    maxStack: 100,
    value: 45
  },
  505: {
    id: 505,
    name: 'Hongo de Cueva',
    type: 'food',
    description: 'Hongo luminiscente comestible',
    stackable: true,
    maxStack: 50,
    value: 20,
    effects: { hunger: 30, mana: 20 }
  },
  506: {
    id: 506,
    name: 'Reliquia Antigua',
    type: 'quest',
    description: 'Artefacto de una civilización perdida',
    stackable: false,
    maxStack: 1,
    value: 500
  },

  // === ITEMS DEL BOSQUE ENCANTADO (507-509) ===
  507: {
    id: 507,
    name: 'Polvo de Hada',
    type: 'material',
    description: 'Polvo mágico resplandeciente',
    stackable: true,
    maxStack: 50,
    value: 80
  },
  508: {
    id: 508,
    name: 'Bayas Encantadas',
    type: 'food',
    description: 'Bayas con propiedades mágicas',
    stackable: true,
    maxStack: 50,
    value: 35,
    effects: { hp: 30, mana: 40, hunger: 20 }
  },
  509: {
    id: 509,
    name: 'Corteza de Árbol Antiguo',
    type: 'material',
    description: 'Corteza de un árbol milenario',
    stackable: true,
    maxStack: 50,
    value: 150
  },

  // === ITEMS DEL CASTILLO (510-512) ===
  510: {
    id: 510,
    name: 'Colmillo de Vampiro',
    type: 'material',
    description: 'Colmillo afilado de vampiro',
    stackable: true,
    maxStack: 50,
    value: 200
  },
  511: {
    id: 511,
    name: 'Sello Real',
    type: 'quest',
    description: 'Sello del antiguo rey',
    stackable: false,
    maxStack: 1,
    value: 0
  },
  512: {
    id: 512,
    name: 'Oro Maldito',
    type: 'gold',
    description: 'Monedas con una maldición',
    stackable: true,
    maxStack: 10000,
    value: 1
  },

  // === ITEMS DE LA ALDEA DE PESCADORES (513-515) ===
  513: {
    id: 513,
    name: 'Pescado Fresco',
    type: 'food',
    description: 'Pescado recién capturado',
    stackable: true,
    maxStack: 50,
    value: 15,
    effects: { hunger: 50, hp: 15 }
  },
  514: {
    id: 514,
    name: 'Caña de Pescar',
    type: 'weapon',
    description: 'Herramienta para pescar',
    stackable: false,
    maxStack: 1,
    value: 100,
    equipment: { slot: 'weapon', attack: 2 }
  },
  515: {
    id: 515,
    name: 'Sal Marina',
    type: 'material',
    description: 'Sal extraída del mar',
    stackable: true,
    maxStack: 100,
    value: 8
  },

  // === ITEMS DEL VOLCÁN (516-519) ===
  516: {
    id: 516,
    name: 'Obsidiana',
    type: 'material',
    description: 'Vidrio volcánico negro',
    stackable: true,
    maxStack: 100,
    value: 60
  },
  517: {
    id: 517,
    name: 'Rubí de Fuego',
    type: 'material',
    description: 'Gema ígnea brillante',
    stackable: true,
    maxStack: 20,
    value: 400
  },
  518: {
    id: 518,
    name: 'Núcleo de Lava',
    type: 'material',
    description: 'Núcleo ardiente solidificado',
    stackable: true,
    maxStack: 20,
    value: 350
  },
  519: {
    id: 519,
    name: 'Escama de Dragón',
    type: 'material',
    description: 'Escama resistente al fuego',
    stackable: true,
    maxStack: 20,
    value: 500
  }
};

// Helper para obtener definición de item
export function getItemDefinition(itemId: number): ItemDefinition | undefined {
  return ITEM_DATABASE[itemId];
}

// Helper para obtener color según tipo de item
export function getItemColor(type: ItemType): number {
  switch (type) {
    case 'potion': return 0xff4444;
    case 'weapon': return 0xcccccc;
    case 'armor': return 0x8888ff;
    case 'food': return 0x88ff88;
    case 'material': return 0xffcc44;
    case 'gold': return 0xffd700;
    case 'key': return 0xff88ff;
    case 'quest': return 0x00ffff;
    default: return 0xffffff;
  }
}
