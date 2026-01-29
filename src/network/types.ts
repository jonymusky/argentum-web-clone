// Tipos compartidos para comunicación cliente-servidor

export type Direction = 'north' | 'south' | 'east' | 'west';
export type ChatMessageType = 'normal' | 'system' | 'whisper' | 'global';

export interface PlayerData {
  id: string;
  name: string;
  x: number;
  y: number;
  direction: Direction;
  mapId: number;
  level?: number;
  hp?: number;
  maxHp?: number;
  isCriminal?: boolean;
}

export interface ChatMessageData {
  playerId: string;
  playerName: string;
  text: string;
  timestamp: number;
  type: ChatMessageType;
}

// ==================== AUTH TYPES ====================

export interface AuthRegisterData {
  email: string;
  password: string;
}

export interface AuthLoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  error?: string;
  accessToken?: string;
  userId?: string;
}

export interface CharacterSelectData {
  characterId: string;
  accessToken: string;
}

export type RaceType = 'human' | 'elf' | 'dark_elf' | 'dwarf' | 'gnome';

export type ClassType = 'warrior' | 'mage' | 'paladin' | 'cleric' | 'assassin' | 'bard' | 'druid' | 'archer';

export interface CharacterStats {
  race: RaceType;
  class: ClassType;
  strength: number;
  agility: number;
  intelligence: number;
  charisma: number;
  constitution: number;
  maxHp: number;
  maxMana: number;
}

export interface CharacterCreateData {
  name: string;
  accessToken: string;
  stats?: CharacterStats;
}

export interface CharacterDeleteData {
  characterId: string;
  accessToken: string;
}

export interface CharacterListItem {
  id: string;
  name: string;
  level: number;
  class: string;
  race: RaceType;
  mapId: number;
  lastLogin: string;
}

export interface CharacterCreateResponse {
  success: boolean;
  character?: CharacterListItem;
  error?: string;
}

export interface CharacterDeleteResponse {
  success: boolean;
  error?: string;
}

// ==================== PvP Types ====================

export interface PvPAttackData {
  targetId: string;
  damage: number;
  mapId: number;
}

export interface PvPAttackedData {
  attackerId: string;
  attackerName: string;
  targetId: string;
  damage: number;
  newHp: number;
  mapId: number;
}

export interface CriminalStatusData {
  playerId: string;
  isCriminal: boolean;
}

export interface PvPDeathData {
  victimId: string;
  victimName: string;
  killerId: string;
  killerName: string;
  mapId: number;
}

// ==================== GAME EVENTS ====================

// Eventos cliente -> servidor
export interface ClientToServerEvents {
  // Auth
  'auth:register': (data: AuthRegisterData, callback: (response: AuthResponse) => void) => void;
  'auth:login': (data: AuthLoginData, callback: (response: AuthResponse) => void) => void;
  'auth:logout': () => void;

  // Characters
  'character:list': (accessToken: string, callback: (characters: CharacterListItem[]) => void) => void;
  'character:create': (data: CharacterCreateData, callback: (response: CharacterCreateResponse) => void) => void;
  'character:select': (data: CharacterSelectData, callback: (response: JoinResponse) => void) => void;
  'character:delete': (data: CharacterDeleteData, callback: (response: CharacterDeleteResponse) => void) => void;

  // Game (legacy guest mode)
  'player:join': (name: string, callback: (response: JoinResponse) => void) => void;
  'player:move': (data: MoveData) => void;
  'chat:send': (text: string) => void;
  'item:pickup': (data: ItemPickupData) => void;
  'spell:cast': (data: SpellCastData) => void;
  'enemy:damage': (data: EnemyDamageData) => void;
  'enemy:death': (data: EnemyDeathData) => void;
  'attack:melee': (data: MeleeAttackData) => void;
  'player:hpUpdate': (data: PlayerHpUpdateData) => void;
  'item:respawn': (data: ItemRespawnData) => void;
  // PvP
  'pvp:attack': (data: PvPAttackData) => void;
}

// Eventos servidor -> cliente
export interface ServerToClientEvents {
  'player:joined': (player: PlayerData) => void;
  'player:left': (playerId: string) => void;
  'player:moved': (data: PlayerMovedData) => void;
  'chat:message': (message: ChatMessageData) => void;
  'chat:history': (messages: ChatMessageData[]) => void;
  'item:pickedUp': (data: ItemPickedUpData) => void;
  'spell:casted': (data: SpellCastedData) => void;
  'enemy:damaged': (data: EnemyDamageData) => void;
  'enemy:died': (data: EnemyDeathData) => void;
  'attack:meleed': (data: MeleeAttackedData) => void;
  'player:hpUpdated': (data: PlayerHpUpdateData) => void;
  'item:respawned': (data: ItemRespawnData) => void;
  // PvP
  'pvp:attacked': (data: PvPAttackedData) => void;
  'pvp:criminalStatus': (data: CriminalStatusData) => void;
  'pvp:death': (data: PvPDeathData) => void;
  // Stats update (regeneration, hunger, thirst)
  'player:statsUpdated': (data: PlayerStatsUpdateData) => void;
  // Meditation
  'player:meditating': (data: PlayerMeditatingData) => void;
  // Experience & Level
  'player:xpGained': (data: XPGainedData) => void;
  'player:levelUp': (data: LevelUpData) => void;
}

// ==================== XP & LEVEL DATA ====================

export interface XPGainedData {
  amount: number;
  totalExperience: number;
  level: number;
  leveledUp: boolean;
}

export interface LevelUpData {
  playerId: string;
  playerName: string;
  newLevel: number;
}

// ==================== DATA TYPES ====================

export interface ItemPickupData {
  mapId: number;
  x: number;
  y: number;
  // Item info for server-side tracking
  itemId?: number;
  quantity?: number;
  itemType?: string; // 'gold', 'potion', 'weapon', etc.
  goldValue?: number; // For gold items, the total value
}

export interface SpellCastData {
  spellId: number;
  fromX: number;
  fromY: number;
  targetX: number;
  targetY: number;
  mapId: number;
}

export interface SpellCastedData {
  playerId: string;
  playerName: string;
  spellId: number;
  fromX: number;
  fromY: number;
  targetX: number;
  targetY: number;
  mapId: number;
}

export interface EnemyDamageData {
  mapId: number;
  enemyIndex: number;
  damage: number;
  newHp: number;
  attackerId: string;
}

export interface EnemyDeathData {
  mapId: number;
  enemyIndex: number;
  killerId: string;
  killerName: string;
}

export interface MeleeAttackData {
  x: number;
  y: number;
  direction: Direction;
  mapId: number;
}

export interface MeleeAttackedData {
  playerId: string;
  playerName: string;
  x: number;
  y: number;
  direction: Direction;
  mapId: number;
}

export interface PlayerHpUpdateData {
  playerId: string;
  hp: number;
  maxHp: number;
  mapId: number;
}

export interface PlayerStatsUpdateData {
  playerId: string;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  hunger: number;
  thirst: number;
}

export interface ItemRespawnData {
  mapId: number;
  x: number;
  y: number;
  itemId: number;
  quantity: number;
}

export interface ItemPickedUpData {
  mapId: number;
  x: number;
  y: number;
  playerId: string;
}

export interface JoinResponse {
  success: boolean;
  id: string;
  players: PlayerData[];
  error?: string;
  // Player's own initial position (for character persistence)
  x?: number;
  y?: number;
  mapId?: number;
  // Player stats from database
  level?: number;
  experience?: number;
  gold?: number;
  hp?: number;
  maxHp?: number;
  mana?: number;
  maxMana?: number;
  energy?: number;
  maxEnergy?: number;
  hunger?: number;
  thirst?: number;
  // PvP stats
  kills?: number;
  deaths?: number;
}

export interface MoveData {
  x: number;
  y: number;
  direction: Direction;
  mapId: number;
}

export interface PlayerMovedData {
  id: string;
  x: number;
  y: number;
  direction: Direction;
  mapId: number;
}

export interface PlayerMeditatingData {
  playerId: string;
  isMeditating: boolean;
}
