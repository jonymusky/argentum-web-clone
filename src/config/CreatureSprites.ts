/**
 * Configuración de sprites de criaturas del Argentum Online
 * Define cómo extraer frames de los spritesheets originales
 *
 * NOTA: Los spritesheets originales del AO no tienen grillas uniformes,
 * las dimensiones aquí son aproximaciones que funcionan razonablemente.
 */

export interface CreatureSpriteConfig {
  /** Archivo de sprite (en public/assets/creatures/) */
  file: string;
  /** Archivo JSON del atlas (si usa atlas en lugar de spritesheet) */
  atlasJson?: string;
  /** Ancho de cada frame (solo para spritesheet, no atlas) */
  frameWidth?: number;
  /** Alto de cada frame (solo para spritesheet, no atlas) */
  frameHeight?: number;
  /** Frames por fila en el spritesheet (solo para spritesheet) */
  framesPerRow?: number;
  /** Margen desde el borde de la imagen (default 0) */
  margin?: number;
  /** Espaciado entre frames (default 0) */
  spacing?: number;
  /** Configuración de animaciones por dirección */
  animations: {
    /** Frames para caminar hacia el sur - índices (spritesheet) o nombres (atlas) */
    walkSouth: (number | string)[];
    /** Frames para caminar hacia el este */
    walkEast: (number | string)[];
    /** Frames para caminar hacia el norte */
    walkNorth: (number | string)[];
    /** Frames para caminar hacia el oeste */
    walkWest: (number | string)[];
    /** Frame idle (estático) */
    idle: number | string;
  };
  /** Escala del sprite (default 1) */
  scale?: number;
  /** Offset Y para el nombre (default -40) */
  nameOffsetY?: number;
}

/**
 * Configuración de sprites para cada tipo de criatura
 * Los nombres deben coincidir con los usados en MapDefinitions
 *
 * Dimensiones calculadas analizando los spritesheets originales:
 * - wolf.png: 1024x1024, 6 columnas x 10 filas
 * - bear.png: 1024x1024, 8 columnas x 8 filas
 * - spider.png: 512x512, 5 columnas x 4 filas
 * - skeleton.png: 512x512, 7 columnas x 5 filas
 * - zombie.png: 512x512, 7 columnas x 4 filas
 * - goblin.png: 512x512, 7 columnas x 5 filas
 * - troll.png: 1024x1024, 10 columnas x 16 filas (múltiples criaturas)
 */
export const CREATURE_SPRITES: Record<string, CreatureSpriteConfig> = {
  // === LOBOS ===
  // wolf.png + wolf.json (Texture Atlas con coordenadas exactas)
  'Lobo': {
    file: 'wolf.png',
    atlasJson: 'wolf.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 1.0,
    nameOffsetY: -35
  },
  'Lobo Alfa': {
    file: 'wolf.png',
    atlasJson: 'wolf.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 1.3,
    nameOffsetY: -45
  },
  'Lobo de las Nieves': {
    file: 'wolf.png',
    atlasJson: 'wolf.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 1.2,
    nameOffsetY: -40
  },

  // === OSOS ===
  // bear-uniform.png + bear-auto.json (generado con grid uniforme)
  'Oso': {
    file: 'bear-uniform.png',
    atlasJson: 'bear-auto.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 1.0,
    nameOffsetY: -45
  },

  // === ARAÑAS ===
  // spider-uniform.png + spider-auto.json (generado con grid uniforme)
  'Araña Gigante': {
    file: 'spider-uniform.png',
    atlasJson: 'spider-auto.json',
    animations: {
      walkSouth: ['south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_1'
    },
    scale: 1.5,
    nameOffsetY: -25
  },
  'Araña del Bosque': {
    file: 'spider-uniform.png',
    atlasJson: 'spider-auto.json',
    animations: {
      walkSouth: ['south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_1'
    },
    scale: 1.3,
    nameOffsetY: -22
  },
  'Araña Venenosa': {
    file: 'spider-black-uniform.png',
    atlasJson: 'spider-black-auto.json',
    animations: {
      walkSouth: ['south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_1'
    },
    scale: 1.5,
    nameOffsetY: -25
  },

  // === ESQUELETOS ===
  // skeleton-uniform.png + skeleton-auto.json (generado con grid uniforme)
  'Esqueleto': {
    file: 'skeleton-uniform.png',
    atlasJson: 'skeleton-auto.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 1.5,
    nameOffsetY: -30
  },
  'Esqueleto Guerrero': {
    file: 'skeleton-uniform.png',
    atlasJson: 'skeleton-auto.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 1.7,
    nameOffsetY: -35
  },
  'Esqueleto Antiguo': {
    file: 'skeleton-uniform.png',
    atlasJson: 'skeleton-auto.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 1.5,
    nameOffsetY: -30
  },

  // === ZOMBIES ===
  // zombie-uniform.png + zombie-auto.json (generado con grid uniforme)
  'Zombie': {
    file: 'zombie-uniform.png',
    atlasJson: 'zombie-auto.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 1.5,
    nameOffsetY: -35
  },

  // === GOBLINS ===
  // goblin-uniform.png + goblin-auto.json (generado con grid uniforme)
  'Goblin': {
    file: 'goblin-uniform.png',
    atlasJson: 'goblin-auto.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 1.0,
    nameOffsetY: -30
  },
  'Duende Maligno': {
    file: 'goblin-uniform.png',
    atlasJson: 'goblin-auto.json',
    animations: {
      walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
      walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
      walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
      walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
      idle: 'south_0'
    },
    scale: 0.85,
    nameOffsetY: -26
  },

  // === TROLLS ===
  // troll.png: 1024x1024, 10 cols x 16 rows = frameWidth: 102, frameHeight: 64
  // Contiene 3 tipos de trolls: azul (filas 0-5), marrón (filas 6-11), verde (filas 12-15)
  'Troll': {
    file: 'troll.png',
    frameWidth: 102,
    frameHeight: 64,
    framesPerRow: 10,
    animations: {
      // Troll azul - filas 0-5
      // Fila 0-1: sur
      walkSouth: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      // Fila 2-3: este
      walkEast: [20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
      // Fila 4: norte (menos frames)
      walkNorth: [40, 41, 42, 43, 44, 45, 46, 47],
      // Fila 5: oeste
      walkWest: [50, 51, 52, 53, 54, 55, 56, 57, 58, 59],
      idle: 0
    },
    scale: 0.8,
    nameOffsetY: -25
  },

  // === ZORROS ===
  // fox.png: 1024x1024 - Misma estructura que wolf.png
  'Zorro': {
    file: 'fox.png',
    frameWidth: 170,
    frameHeight: 102,
    framesPerRow: 6,
    animations: {
      // Usar solo frames de las primeras 2 filas (alineados)
      walkSouth: [0, 1, 2, 3, 4, 5],
      walkEast: [6, 7, 8, 9, 10, 11],
      walkNorth: [0, 1, 2, 3, 4, 5],
      walkWest: [6, 7, 8, 9, 10, 11],
      idle: 0
    },
    scale: 0.55,
    nameOffsetY: -28
  },

  // === TIBURONES ===
  // shark.png: 1024x1024, 5 cols x 4 rows = frameWidth: 204, frameHeight: 256
  'Tiburón': {
    file: 'shark.png',
    frameWidth: 204,
    frameHeight: 256,
    framesPerRow: 5,
    animations: {
      // Fila 0: sur (hacia abajo)
      walkSouth: [0, 1, 2, 3, 4],
      // Fila 2: este (de lado)
      walkEast: [10, 11, 12, 13, 14],
      // Fila 1: norte (hacia arriba)
      walkNorth: [5, 6, 7, 8, 9],
      // Fila 3: oeste (de lado, espejado)
      walkWest: [15, 16, 17, 18, 19],
      idle: 0
    },
    scale: 0.3,
    nameOffsetY: -40
  },

  // === CIERVOS ===
  // deer.png: 1024x1024, 8 cols x 4 rows = frameWidth: 128, frameHeight: 256
  'Ciervo': {
    file: 'deer.png',
    frameWidth: 128,
    frameHeight: 256,
    framesPerRow: 8,
    animations: {
      // Fila 0: sur
      walkSouth: [0, 1, 2, 3, 4, 5, 6, 7],
      // Fila 2: este
      walkEast: [16, 17, 18, 19, 20, 21, 22, 23],
      // Fila 1: norte
      walkNorth: [8, 9, 10, 11, 12, 13, 14, 15],
      // Fila 3: oeste
      walkWest: [24, 25, 26, 27, 28, 29, 30, 31],
      idle: 0
    },
    scale: 0.35,
    nameOffsetY: -45
  }
};

/**
 * Obtener configuración de sprite para una criatura
 */
export function getCreatureSpriteConfig(name: string): CreatureSpriteConfig | null {
  return CREATURE_SPRITES[name] || null;
}

/**
 * Obtener lista de archivos de sprite únicos para precargar
 */
export function getUniqueSpriteFiles(): string[] {
  const files = new Set<string>();
  Object.values(CREATURE_SPRITES).forEach(config => files.add(config.file));
  return Array.from(files);
}
