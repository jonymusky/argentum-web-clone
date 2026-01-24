import { io, Socket } from 'socket.io-client';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  Direction,
  PlayerData,
  ChatMessageData,
  JoinResponse,
  PlayerMovedData,
  ItemPickedUpData,
  SpellCastData,
  SpellCastedData,
  EnemyDamageData,
  EnemyDeathData,
  MeleeAttackData,
  MeleeAttackedData,
  PlayerHpUpdateData,
  ItemRespawnData
} from './types';

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

interface SocketCallbacks {
  onPlayerJoined?: (player: PlayerData) => void;
  onPlayerLeft?: (playerId: string) => void;
  onPlayerMoved?: (data: PlayerMovedData) => void;
  onChatMessage?: (message: ChatMessageData) => void;
  onChatHistory?: (messages: ChatMessageData[]) => void;
  onItemPickedUp?: (data: ItemPickedUpData) => void;
  onSpellCasted?: (data: SpellCastedData) => void;
  onEnemyDamaged?: (data: EnemyDamageData) => void;
  onEnemyDied?: (data: EnemyDeathData) => void;
  onMeleeAttacked?: (data: MeleeAttackedData) => void;
  onPlayerHpUpdated?: (data: PlayerHpUpdateData) => void;
  onItemRespawned?: (data: ItemRespawnData) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
}

class SocketManager {
  private socket: TypedSocket | null = null;
  private playerId: string | null = null;
  private playerName: string | null = null;
  private connected = false;
  private callbacks: SocketCallbacks = {};

  // Throttle para movimiento
  private lastMoveTime = 0;
  private readonly MOVE_THROTTLE = 50; // ms

  connect(serverUrl: string = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000'): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      this.socket = io(serverUrl, {
        transports: ['websocket'],
        autoConnect: true
      }) as TypedSocket;

      this.socket.on('connect', () => {
        console.log('Conectado al servidor');
        this.connected = true;
        this.callbacks.onConnected?.();
        resolve();
      });

      this.socket.on('disconnect', () => {
        console.log('Desconectado del servidor');
        this.connected = false;
        this.playerId = null;
        this.callbacks.onDisconnected?.();
      });

      this.socket.on('connect_error', (error) => {
        console.error('Error de conexión:', error);
        reject(error);
      });

      // Registrar handlers de eventos
      this.setupEventHandlers();

      // Timeout de conexión
      setTimeout(() => {
        if (!this.connected) {
          reject(new Error('Timeout de conexión'));
        }
      }, 5000);
    });
  }

  private setupEventHandlers(): void {
    if (!this.socket) return;

    this.socket.on('player:joined', (player: PlayerData) => {
      console.log('[Socket] Received player:joined event:', player);
      this.callbacks.onPlayerJoined?.(player);
    });

    this.socket.on('player:left', (playerId: string) => {
      this.callbacks.onPlayerLeft?.(playerId);
    });

    this.socket.on('player:moved', (data: PlayerMovedData) => {
      this.callbacks.onPlayerMoved?.(data);
    });

    this.socket.on('chat:message', (message: ChatMessageData) => {
      this.callbacks.onChatMessage?.(message);
    });

    this.socket.on('chat:history', (messages: ChatMessageData[]) => {
      this.callbacks.onChatHistory?.(messages);
    });

    this.socket.on('item:pickedUp', (data: ItemPickedUpData) => {
      this.callbacks.onItemPickedUp?.(data);
    });

    this.socket.on('spell:casted', (data: SpellCastedData) => {
      this.callbacks.onSpellCasted?.(data);
    });

    this.socket.on('enemy:damaged', (data: EnemyDamageData) => {
      this.callbacks.onEnemyDamaged?.(data);
    });

    this.socket.on('enemy:died', (data: EnemyDeathData) => {
      this.callbacks.onEnemyDied?.(data);
    });

    this.socket.on('attack:meleed', (data: MeleeAttackedData) => {
      this.callbacks.onMeleeAttacked?.(data);
    });

    this.socket.on('player:hpUpdated', (data: PlayerHpUpdateData) => {
      this.callbacks.onPlayerHpUpdated?.(data);
    });

    this.socket.on('item:respawned', (data: ItemRespawnData) => {
      this.callbacks.onItemRespawned?.(data);
    });
  }

  join(name: string): Promise<JoinResponse> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.connected) {
        reject(new Error('No conectado al servidor'));
        return;
      }

      this.socket.emit('player:join', name, (response: JoinResponse) => {
        if (response.success) {
          this.playerId = response.id;
          this.playerName = name;
          resolve(response);
        } else {
          reject(new Error(response.error || 'Error al unirse'));
        }
      });
    });
  }

  private canSend(): boolean {
    return this.socket !== null && this.connected;
  }

  sendMove(x: number, y: number, direction: Direction, mapId: number): void {
    const now = Date.now();
    if (now - this.lastMoveTime < this.MOVE_THROTTLE) return;
    this.lastMoveTime = now;

    if (!this.canSend()) return;
    this.socket!.emit('player:move', { x, y, direction, mapId });
  }

  sendChatMessage(text: string): void {
    const trimmed = text.trim();
    if (!this.canSend() || !trimmed) return;
    this.socket!.emit('chat:send', trimmed);
  }

  sendItemPickup(mapId: number, x: number, y: number): void {
    if (!this.canSend()) return;
    this.socket!.emit('item:pickup', { mapId, x, y });
  }

  sendSpellCast(data: SpellCastData): void {
    if (!this.canSend()) return;
    this.socket!.emit('spell:cast', data);
  }

  sendEnemyDamage(data: EnemyDamageData): void {
    if (!this.canSend()) return;
    this.socket!.emit('enemy:damage', data);
  }

  sendEnemyDeath(data: EnemyDeathData): void {
    if (!this.canSend()) return;
    this.socket!.emit('enemy:death', data);
  }

  sendMeleeAttack(data: MeleeAttackData): void {
    if (!this.canSend()) return;
    this.socket!.emit('attack:melee', data);
  }

  sendPlayerHpUpdate(data: PlayerHpUpdateData): void {
    if (!this.canSend()) return;
    this.socket!.emit('player:hpUpdate', data);
  }

  sendItemRespawn(data: ItemRespawnData): void {
    if (!this.canSend()) return;
    this.socket!.emit('item:respawn', data);
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.connected = false;
    this.playerId = null;
    this.playerName = null;
  }

  // Getters
  isConnected(): boolean {
    return this.connected;
  }

  getPlayerId(): string | null {
    return this.playerId;
  }

  getPlayerName(): string | null {
    return this.playerName;
  }

  // Callback setters
  onPlayerJoined(callback: SocketCallbacks['onPlayerJoined']): void {
    this.callbacks.onPlayerJoined = callback;
  }

  onPlayerLeft(callback: SocketCallbacks['onPlayerLeft']): void {
    this.callbacks.onPlayerLeft = callback;
  }

  onPlayerMoved(callback: SocketCallbacks['onPlayerMoved']): void {
    this.callbacks.onPlayerMoved = callback;
  }

  onChatMessage(callback: SocketCallbacks['onChatMessage']): void {
    this.callbacks.onChatMessage = callback;
  }

  onChatHistory(callback: SocketCallbacks['onChatHistory']): void {
    this.callbacks.onChatHistory = callback;
  }

  onItemPickedUp(callback: SocketCallbacks['onItemPickedUp']): void {
    this.callbacks.onItemPickedUp = callback;
  }

  onSpellCasted(callback: SocketCallbacks['onSpellCasted']): void {
    this.callbacks.onSpellCasted = callback;
  }

  onEnemyDamaged(callback: SocketCallbacks['onEnemyDamaged']): void {
    this.callbacks.onEnemyDamaged = callback;
  }

  onEnemyDied(callback: SocketCallbacks['onEnemyDied']): void {
    this.callbacks.onEnemyDied = callback;
  }

  onMeleeAttacked(callback: SocketCallbacks['onMeleeAttacked']): void {
    this.callbacks.onMeleeAttacked = callback;
  }

  onPlayerHpUpdated(callback: SocketCallbacks['onPlayerHpUpdated']): void {
    this.callbacks.onPlayerHpUpdated = callback;
  }

  onItemRespawned(callback: SocketCallbacks['onItemRespawned']): void {
    this.callbacks.onItemRespawned = callback;
  }

  onConnected(callback: SocketCallbacks['onConnected']): void {
    this.callbacks.onConnected = callback;
  }

  onDisconnected(callback: SocketCallbacks['onDisconnected']): void {
    this.callbacks.onDisconnected = callback;
  }
}

// Singleton
export const socketManager = new SocketManager();
