// Tipos compartidos para el servidor

export interface PlayerData {
  id: string;
  name: string;
  x: number;
  y: number;
  direction: Direction;
  mapId: number;
  // Stats opcionales para mostrar a otros jugadores
  level?: number;
  hp?: number;
  maxHp?: number;
  // PvP status
  isCriminal?: boolean;
}

// Auth types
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

export interface CharacterListItem {
  id: string;
  name: string;
  level: number;
  class: string;
  race: RaceType;
  mapId: number;
  lastLogin: string;
}

export type Direction = 'north' | 'south' | 'east' | 'west';

export interface ChatMessageData {
  playerId: string;
  playerName: string;
  text: string;
  timestamp: number;
  type: ChatMessageType;
}

export type ChatMessageType = 'normal' | 'system' | 'whisper' | 'global';

// Eventos cliente -> servidor
export interface ClientToServerEvents {
  // Auth
  'auth:register': (data: AuthRegisterData, callback: (response: AuthResponse) => void) => void;
  'auth:login': (data: AuthLoginData, callback: (response: AuthResponse) => void) => void;
  'auth:logout': () => void;

  // Characters
  'character:list': (accessToken: string, callback: (characters: CharacterListItem[]) => void) => void;
  'character:create': (data: CharacterCreateData, callback: (response: { success: boolean; character?: CharacterListItem; error?: string }) => void) => void;
  'character:select': (data: CharacterSelectData, callback: (response: JoinResponse) => void) => void;
  'character:delete': (data: { characterId: string; accessToken: string }, callback: (response: { success: boolean; error?: string }) => void) => void;

  // Game (legacy support para modo sin auth)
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
  'pvp:dodged': (data: PvPDodgedData) => void;
  // Stats update (regeneration, hunger, thirst)
  'player:statsUpdated': (data: PlayerStatsUpdateData) => void;
  // Meditation
  'player:meditating': (data: PlayerMeditatingData) => void;
  // Experience & Level
  'player:xpGained': (data: XPGainedData) => void;
  'player:levelUp': (data: LevelUpData) => void;
}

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
  experienceReward?: number; // XP to award (optional, defaults to 25)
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

// Tipos para Socket.io tipado
export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  playerId: string;
  playerName: string;
  // Auth data
  userId?: string;
  characterId?: string;
  accessToken?: string;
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

export interface PvPDodgedData {
  attackerId: string;
  targetId: string;
  mapId: number;
}

// Stats update for regeneration, hunger, thirst
export interface PlayerStatsUpdateData {
  playerId: string;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  hunger: number;
  thirst: number;
}

export interface PlayerMeditatingData {
  playerId: string;
  isMeditating: boolean;
}
