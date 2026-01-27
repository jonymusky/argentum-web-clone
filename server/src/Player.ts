import { Direction, PlayerData } from './types.js';
import type { CharacterRow, CharacterUpdate, InventoryItem, EquippedItems } from './types/database.js';

export class Player {
  readonly id: string;          // Socket ID
  readonly name: string;
  x: number;
  y: number;
  direction: Direction;
  mapId: number;
  readonly joinedAt: number;

  // Auth data (opcional para modo guest)
  userId?: string;
  characterId?: string;

  // Stats
  level: number;
  experience: number;
  gold: number;

  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  energy: number;
  maxEnergy: number;
  hunger: number;
  thirst: number;

  // Atributos
  strength: number;
  agility: number;
  intelligence: number;
  constitution: number;

  // Clase y apariencia
  class: string;
  headId: number;
  bodyId: number;

  // Inventario
  inventory: InventoryItem[];
  equipped: EquippedItems;

  // PvP status
  isCriminal: boolean = false;
  kills: number = 0;
  deaths: number = 0;

  // Tracking de cambios para persistencia
  private _dirty: boolean = false;
  private _lastSave: number = Date.now();

  /**
   * Crear jugador desde datos de personaje (modo auth)
   */
  static fromCharacter(socketId: string, character: CharacterRow): Player {
    const player = new Player(socketId, character.name);

    player.userId = character.user_id;
    player.characterId = character.id;

    // Posición
    player.x = character.position_x * 32; // Convertir a pixels
    player.y = character.position_y * 32;
    player.mapId = character.map_id;

    // Stats
    player.level = character.level;
    player.experience = character.experience;
    player.gold = character.gold;

    player.hp = character.hp;
    player.maxHp = character.max_hp;
    player.mana = character.mana;
    player.maxMana = character.max_mana;
    player.energy = character.energy;
    player.maxEnergy = character.max_energy;
    player.hunger = character.hunger;
    player.thirst = character.thirst;

    // Atributos
    player.strength = character.strength;
    player.agility = character.agility;
    player.intelligence = character.intelligence;
    player.constitution = character.constitution;

    // Clase y apariencia
    player.class = character.class;
    player.headId = character.head_id;
    player.bodyId = character.body_id;

    // Inventario
    player.inventory = character.inventory || [];
    player.equipped = character.equipped || {};

    // PvP status
    player.isCriminal = character.is_criminal || false;
    player.kills = character.kills || 0;
    player.deaths = character.deaths || 0;

    return player;
  }

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;

    // Posición inicial en el mapa 1 (Ciudad de Ullathorpe)
    this.x = 400 + Math.floor(Math.random() * 100) - 50;
    this.y = 300 + Math.floor(Math.random() * 100) - 50;
    this.direction = 'south';
    this.mapId = 1;
    this.joinedAt = Date.now();

    // Stats por defecto (modo guest)
    this.level = 1;
    this.experience = 0;
    this.gold = 100;

    this.hp = 100;
    this.maxHp = 100;
    this.mana = 50;
    this.maxMana = 50;
    this.energy = 100;
    this.maxEnergy = 100;
    this.hunger = 100;
    this.thirst = 100;

    this.strength = 10;
    this.agility = 10;
    this.intelligence = 10;
    this.constitution = 10;

    this.class = 'warrior';
    this.headId = 1;
    this.bodyId = 1;

    this.inventory = [];
    this.equipped = {};
  }

  updatePosition(x: number, y: number, direction: Direction, mapId?: number): void {
    this.x = x;
    this.y = y;
    this.direction = direction;
    if (mapId !== undefined && mapId !== this.mapId) {
      this.mapId = mapId;
    }
    this._dirty = true;
  }

  updateStats(hp: number, mana?: number, energy?: number): void {
    this.hp = Math.max(0, Math.min(hp, this.maxHp));
    if (mana !== undefined) {
      this.mana = Math.max(0, Math.min(mana, this.maxMana));
    }
    if (energy !== undefined) {
      this.energy = Math.max(0, Math.min(energy, this.maxEnergy));
    }
    this._dirty = true;
  }

  addExperience(amount: number): boolean {
    this.experience += amount;

    // Simple level up check (100 XP per level)
    const xpNeeded = this.level * 100;
    if (this.experience >= xpNeeded) {
      this.level++;
      this.experience -= xpNeeded;
      this.maxHp += 10;
      this.maxMana += 5;
      this.hp = this.maxHp;
      this.mana = this.maxMana;
      this._dirty = true;
      return true; // Level up!
    }

    this._dirty = true;
    return false;
  }

  /**
   * Verificar si el jugador tiene cambios sin guardar
   */
  isDirty(): boolean {
    return this._dirty;
  }

  /**
   * Marcar como guardado
   */
  markSaved(): void {
    this._dirty = false;
    this._lastSave = Date.now();
  }

  /**
   * Verificar si es un jugador persistente (no guest)
   */
  isPersistent(): boolean {
    return !!this.characterId;
  }

  /**
   * Obtener datos para guardar en base de datos
   */
  toSaveData(): CharacterUpdate {
    return {
      map_id: this.mapId,
      position_x: Math.floor(this.x / 32), // Convertir a tiles
      position_y: Math.floor(this.y / 32),
      level: this.level,
      experience: this.experience,
      gold: this.gold,
      hp: this.hp,
      max_hp: this.maxHp,
      mana: this.mana,
      max_mana: this.maxMana,
      energy: this.energy,
      max_energy: this.maxEnergy,
      hunger: this.hunger,
      thirst: this.thirst,
      strength: this.strength,
      agility: this.agility,
      intelligence: this.intelligence,
      constitution: this.constitution,
      class: this.class,
      head_id: this.headId,
      body_id: this.bodyId,
      is_criminal: this.isCriminal,
      kills: this.kills,
      deaths: this.deaths,
      inventory: this.inventory,
      equipped: this.equipped
    };
  }

  /**
   * Datos para enviar a otros clientes
   */
  toData(): PlayerData {
    return {
      id: this.id,
      name: this.name,
      x: this.x,
      y: this.y,
      direction: this.direction,
      mapId: this.mapId,
      level: this.level,
      hp: this.hp,
      maxHp: this.maxHp,
      isCriminal: this.isCriminal
    };
  }

  /**
   * Mark player as criminal (attacked innocent player)
   */
  setCriminal(isCriminal: boolean): void {
    this.isCriminal = isCriminal;
    this._dirty = true;
  }

  /**
   * Add a kill to this player's stats
   */
  addKill(): void {
    this.kills++;
    this._dirty = true;
  }

  /**
   * Add a death to this player's stats
   */
  addDeath(): void {
    this.deaths++;
    this._dirty = true;
  }
}
