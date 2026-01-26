// SoundDefinitions - Mapeo de sonidos del Argentum Online
// Basado en los archivos WAV originales

// ==================== SONIDOS DE CRIATURAS ====================

export interface CreatureSounds {
  idle?: number[];      // Sonidos cuando está quieto
  attack?: number[];    // Sonidos al atacar
  hurt?: number[];      // Sonidos al recibir daño
  death?: number[];     // Sonidos al morir
}

// Mapeo de criaturas a sus sonidos
export const CREATURE_SOUNDS: Record<string, CreatureSounds> = {
  // Lobo
  wolf: {
    idle: [9, 81],        // Aullido
    attack: [35],         // Lobo atacando
    death: [124],         // Aullido de muerte
  },

  // Oso
  bear: {
    idle: [78],           // Sonido de oso
    attack: [89, 138, 139], // Oso atacando
    death: [140],         // Bestia muriendo
  },

  // Cerdo
  pig: {
    idle: [4, 98],        // Cerdo
    attack: [59],         // Cerdo enojado
  },

  // Vaca
  cow: {
    idle: [8],            // Mugido
  },

  // Caballo
  horse: {
    idle: [56, 57],       // Relincho
    attack: [70, 71],     // Cabalgata
  },

  // Perro
  dog: {
    idle: [97],           // Ladrido
    attack: [73],         // Perro poseído
  },

  // Gallina/Gallo
  chicken: {
    idle: [67, 137],      // Gallo cantando
    death: [142],         // Gallo muriendo
  },

  // Oveja
  sheep: {
    idle: [90, 130],      // Oveja
  },

  // Cabra
  goat: {
    idle: [91],           // Cabra
  },

  // Mono
  monkey: {
    idle: [83, 84, 85, 92], // Monos
  },

  // Rana
  frog: {
    idle: [101, 102],     // Rana
  },

  // Serpiente
  snake: {
    idle: [103, 127, 128], // Cascabel/siseo
    attack: [127],
  },

  // Pato
  duck: {
    idle: [95, 96],       // Pato
  },

  // Paloma
  dove: {
    idle: [93],           // Paloma
  },

  // Cuervo
  crow: {
    idle: [60, 61, 62],   // Cuervos
  },

  // Águila
  eagle: {
    idle: [53],           // Águila
  },

  // Murcielago
  bat: {
    idle: [125],          // Murciélagos
  },

  // Zombie
  zombie: {
    idle: [33],           // Zombie
    attack: [168],        // No muerto
  },

  // Esqueleto
  skeleton: {
    attack: [133, 136],   // Golpe con eco
  },

  // Dragón
  dragon: {
    idle: [30, 31, 32],   // Gran dragón
    attack: [231],        // Aliento de dragón
  },

  // Leviatán
  leviathan: {
    idle: [54],           // Leviatán
    attack: [143],        // Monstruo marino
  },

  // Hiena
  hyena: {
    idle: [2626],         // Hiena (si existe)
  },

  // Pulga/Insecto
  insect: {
    idle: [26, 47, 52, 86], // Mosquito, pulga, moscas
  },

  // Goblin (sonidos genéricos de monstruo)
  goblin: {
    attack: [2],          // Golpe
    death: [11],          // Muerte hombre
  },

  // Bruja
  witch: {
    idle: [118],          // Grito de bruja
    attack: [144, 145],   // Risa malvada mujer
  },

  // Bandido
  bandit: {
    attack: [2, 12],      // Golpe con arma
    death: [11, 119],     // Muerte hombre
    hurt: [10],           // Golpe recibido
  },

  // León
  lion: {
    idle: [79],           // Sonido de león
    attack: [79],
  },
};

// ==================== SONIDOS DE HECHIZOS ====================

// Mapeo de ID de hechizo a número de WAV
export const SPELL_SOUNDS: Record<number, number> = {
  // Curación
  1: 17,    // Curar heridas menores
  2: 17,    // Curar heridas
  3: 17,    // Curar heridas graves
  4: 18,    // Curar heridas críticas

  // Daño mágico
  5: 19,    // Flecha mágica
  6: 27,    // Tormenta de fuego
  7: 16,    // Rayo
  8: 520,   // Descarga eléctrica
  9: 162,   // Apocalipsis

  // Estados
  10: 16,   // Inmovilizar
  11: 16,   // Paralizar
  12: 123,  // Invisibilidad
  13: 20,   // Resucitar
  14: 117,  // Resucitar con sacerdote

  // Invocaciones
  15: 3,    // Invocar criatura

  // Otros
  16: 109,  // Efecto divino
  17: 110,  // Apertura mágica
  18: 111,  // Lanzar hechizo genérico
  19: 112,  // Fuerza/Agilidad
  20: 146,  // Curación divina
  21: 147,  // Portal mágico
  22: 231,  // Aliento de dragón
  23: 127,  // Veneno
  24: 251,  // Grito de guerra
  25: 253,  // Muro de espinas
};

// ==================== SONIDOS DE COMBATE ====================

export const COMBAT_SOUNDS = {
  // Ataques
  meleeHit: [2, 12],          // Golpe con arma
  meleeSwing: [2],            // Swing de arma
  arrowShoot: [249],          // Disparo de flecha
  arrowHit: [19],             // Flecha impactando

  // Daño recibido
  playerHurt: [10],           // Golpe recibido
  playerHurtFemale: [72, 75], // Grito corto mujer

  // Muerte
  deathMale: [11, 119],       // Muerte hombre
  deathFemale: [74],          // Muerte mujer

  // Escudo
  shieldBlock: [37],          // Rechazo con escudo

  // Críticos
  criticalHit: [133, 136],    // Golpe con eco
};

// ==================== SONIDOS DE ACCIONES ====================

export const ACTION_SOUNDS = {
  // Habilidades
  mining: [15],               // Minar
  woodcutting: [13, 42, 64],  // Talar
  fishing: [14, 55, 202],     // Pescar
  smithing: [41, 2117],       // Martillazos/yunque

  // Consumibles
  eating: [7, 82],            // Comer
  drinking: [46, 135],        // Tomar poción

  // Equipamiento
  equipWeapon: [25],          // Equipar arma
  equipArmor: [25],           // Equipar armadura

  // Interacción
  doorOpen: [5],              // Puerta abriéndose
  itemPickup: [453],          // Monedas/pickup
  itemDrop: [453],            // Drop item

  // UI
  click: [210],               // Click
  levelUp: [554],             // Subir de nivel
  diceRoll: [106],            // Dados (campanitas como placeholder)
  privateMessage: [522],      // Mensaje privado

  // Pasos
  footstepGrass: [23, 24],    // Pasos en pasto
  footstepStone: [94],        // Pasos en piedra
  footstepWood: [69, 197, 198, 199, 200, 201], // Pasos en madera
};

// ==================== SONIDOS AMBIENTALES ====================

export const AMBIENT_SOUNDS = {
  // Naturaleza
  birds: [21, 22, 28, 29, 34], // Pájaros
  crickets: [131],             // Grillos
  wind: [107, 108],            // Viento

  // Agua
  ocean: [50, 87, 88, 193],    // Mar
  rain: [80, 191, 192, 194, 195], // Lluvia
  rainStart: [],               // Lluvia empezando (lluviain.mp3)
  rainEnd: [],                 // Lluvia terminando (lluviainend.mp3)
  bubbles: [115, 1152],        // Burbujas
  waterDrop: [209],            // Gota con eco

  // Clima
  thunder: [105, 400, 401, 402, 403, 404, 405, 406], // Truenos

  // Fuego
  fire: [116],                 // Incendio

  // Dungeon
  chains: [380],               // Cadenas
  echo: [133],                 // Eco
};

// ==================== SONIDOS DE NPCs ====================

export const NPC_SOUNDS = {
  spawn: [3],                  // Spawn NPC
  shopkeeper: [600, 601, 602, 603, 604, 605, 606, 607, 608, 609],
  banker: [610, 611, 612, 613, 614],
  priest: [620, 621, 622, 623],
  questGiver: [700, 701, 702, 703, 704, 705, 706, 707, 708, 709],
};

// ==================== FUNCIONES HELPER ====================

/**
 * Obtener un sonido aleatorio de un array
 */
export function getRandomSound(sounds: number[]): number | undefined {
  if (!sounds || sounds.length === 0) return undefined;
  return sounds[Math.floor(Math.random() * sounds.length)];
}

/**
 * Obtener sonido de criatura por tipo y acción
 */
export function getCreatureSound(creatureType: string, action: keyof CreatureSounds): number | undefined {
  const sounds = CREATURE_SOUNDS[creatureType.toLowerCase()];
  if (!sounds || !sounds[action]) return undefined;
  return getRandomSound(sounds[action]!);
}

/**
 * Obtener sonido de hechizo por ID
 */
export function getSpellSound(spellId: number): number | undefined {
  return SPELL_SOUNDS[spellId];
}

/**
 * Verificar si un archivo de sonido existe (basado en los IDs conocidos)
 */
export function soundFileExists(soundId: number): boolean {
  // IDs conocidos de 1 a 300 aproximadamente
  return soundId >= 1 && soundId <= 300;
}
