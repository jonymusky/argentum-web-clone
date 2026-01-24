// Tipos compartidos para el servidor

export interface PlayerData {
  id: string;
  name: string;
  x: number;
  y: number;
  direction: Direction;
  mapId: number;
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
}

export interface ItemPickupData {
  mapId: number;
  x: number;
  y: number;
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
}
