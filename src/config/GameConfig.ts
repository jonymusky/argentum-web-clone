// Configuración global del juego
export const GAME_CONFIG = {
  // Dimensiones
  WIDTH: 1024,
  HEIGHT: 768,
  TILE_SIZE: 32,

  // Colores del juego (estilo Argentum)
  COLORS: {
    BACKGROUND: 0x000000,
    PANEL_BG: 0x1a1a1a,
    PANEL_BORDER: 0x4a3728,
    GOLD: 0xffd700,
    SILVER: 0xc0c0c0,

    // Barras de stats
    HP_BAR: 0xff0000,
    MANA_BAR: 0x0066ff,
    ENERGY_BAR: 0xffff00,
    HUNGER_BAR: 0x00ff00,
    THIRST_BAR: 0x00bfff,
    EXP_BAR: 0x9932cc,

    // Texto
    TEXT_WHITE: '#ffffff',
    TEXT_GOLD: '#ffd700',
    TEXT_RED: '#ff0000',
    TEXT_GREEN: '#00ff00',
    TEXT_CYAN: '#00ffff',
    TEXT_YELLOW: '#ffff00',
  },

  // UI Layout
  UI: {
    SIDEBAR_WIDTH: 220,
    CHAT_HEIGHT: 150,
    INVENTORY_SLOTS: 20,
    INVENTORY_COLS: 5,
    SLOT_SIZE: 36,
  },

  // Player defaults
  PLAYER: {
    SPEED: 150,
    MAX_HP: 100,
    MAX_MANA: 50,
    MAX_ENERGY: 100,
    MAX_HUNGER: 100,
    MAX_THIRST: 100,
  }
};

// Interfaz del estado del jugador
export interface PlayerStats {
  name: string;
  level: number;
  exp: number;
  expToLevel: number;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  energy: number;
  maxEnergy: number;
  hunger: number;
  maxHunger: number;
  thirst: number;
  maxThirst: number;
  gold: number;
  silver: number;
  position: { x: number; y: number; map: number };
}

// Interfaz de item de inventario
export interface InventoryItem {
  id: number;
  name: string;
  quantity: number;
  equipped?: boolean;
  slot?: number;
}

// Estado inicial del jugador
export const DEFAULT_PLAYER_STATS: PlayerStats = {
  name: 'Aventurero',
  level: 1,
  exp: 0,
  expToLevel: 300,
  hp: 100,
  maxHp: 100,
  mana: 50,
  maxMana: 50,
  energy: 100,
  maxEnergy: 100,
  hunger: 100,
  maxHunger: 100,
  thirst: 100,
  maxThirst: 100,
  gold: 0,
  silver: 0,
  position: { x: 155, y: 145, map: 1 }
};
