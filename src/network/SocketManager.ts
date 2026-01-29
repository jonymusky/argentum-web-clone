import { io, Socket } from 'socket.io-client';
import { networkLogger } from '../utils/Logger';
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
  PlayerStatsUpdateData,
  ItemRespawnData,
  AuthResponse,
  CharacterListItem,
  CharacterCreateResponse,
  CharacterDeleteResponse,
  CharacterStats,
  PvPAttackData,
  PvPAttackedData,
  CriminalStatusData,
  PvPDeathData,
  PlayerMeditatingData
} from './types';
import { authStorage } from './AuthStorage';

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
  onPlayerStatsUpdated?: (data: PlayerStatsUpdateData) => void;
  onItemRespawned?: (data: ItemRespawnData) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
  // PvP
  onPvPAttacked?: (data: PvPAttackedData) => void;
  onPvPCriminalStatus?: (data: CriminalStatusData) => void;
  onPvPDeath?: (data: PvPDeathData) => void;
  // Meditation
  onPlayerMeditating?: (data: PlayerMeditatingData) => void;
  // Experience & Level
  onXPGained?: (data: { amount: number; totalExperience: number; level: number; leveledUp: boolean }) => void;
  onLevelUp?: (data: { playerId: string; playerName: string; newLevel: number }) => void;
  // Reconnection
  onReconnecting?: (attempt: number, maxAttempts: number) => void;
  onReconnected?: () => void;
  onReconnectFailed?: () => void;
}

class SocketManager {
  private socket: TypedSocket | null = null;
  private playerId: string | null = null;
  private playerName: string | null = null;
  private connected = false;
  private callbacks: SocketCallbacks = {};

  // Auth state
  private accessToken: string | null = null;
  private userId: string | null = null;

  // Throttle para movimiento
  private lastMoveTime = 0;
  private readonly MOVE_THROTTLE = 50; // ms

  // Reconnection settings
  private serverUrl: string = '';
  private isReconnecting = false;
  private reconnectAttempt = 0;
  private readonly MAX_RECONNECT_ATTEMPTS = 5;
  private readonly RECONNECT_DELAY = 3000; // 3 seconds between attempts
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

  connect(serverUrl: string = import.meta.env.VITE_SERVER_URL || 'http://localhost:5722'): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      this.serverUrl = serverUrl;

      this.socket = io(serverUrl, {
        transports: ['websocket'],
        autoConnect: true,
        reconnection: false // We handle reconnection ourselves
      }) as TypedSocket;

      this.socket.on('connect', () => {
        networkLogger.info('Conectado al servidor');
        this.connected = true;

        // If this was a reconnection, notify
        if (this.isReconnecting) {
          this.isReconnecting = false;
          this.reconnectAttempt = 0;
          networkLogger.info('Reconexión exitosa');
          this.callbacks.onReconnected?.();
        } else {
          this.callbacks.onConnected?.();
        }

        resolve();
      });

      this.socket.on('disconnect', () => {
        networkLogger.warn('Desconectado del servidor');
        this.connected = false;
        this.playerId = null;
        this.callbacks.onDisconnected?.();

        // Start auto-reconnection
        this.startReconnection();
      });

      this.socket.on('connect_error', (error) => {
        networkLogger.error('Error de conexión:', error);
        if (!this.isReconnecting) {
          reject(error);
        }
      });

      // Registrar handlers de eventos
      this.setupEventHandlers();

      // Timeout de conexión
      setTimeout(() => {
        if (!this.connected && !this.isReconnecting) {
          reject(new Error('Timeout de conexión'));
        }
      }, 5000);
    });
  }

  private startReconnection(): void {
    if (this.isReconnecting) return;

    this.isReconnecting = true;
    this.reconnectAttempt = 0;
    this.attemptReconnect();
  }

  private attemptReconnect(): void {
    if (!this.isReconnecting) return;

    this.reconnectAttempt++;

    if (this.reconnectAttempt > this.MAX_RECONNECT_ATTEMPTS) {
      networkLogger.error('Reconexión fallida después de ' + this.MAX_RECONNECT_ATTEMPTS + ' intentos');
      this.isReconnecting = false;
      this.callbacks.onReconnectFailed?.();
      return;
    }

    networkLogger.info(`Intentando reconectar (${this.reconnectAttempt}/${this.MAX_RECONNECT_ATTEMPTS})...`);
    this.callbacks.onReconnecting?.(this.reconnectAttempt, this.MAX_RECONNECT_ATTEMPTS);

    // Clean up old socket
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }

    // Try to reconnect
    this.socket = io(this.serverUrl, {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: false
    }) as TypedSocket;

    this.socket.on('connect', () => {
      this.connected = true;
      this.isReconnecting = false;
      this.reconnectAttempt = 0;
      networkLogger.info('Reconexión exitosa');
      this.callbacks.onReconnected?.();
      this.setupEventHandlers();
    });

    this.socket.on('disconnect', () => {
      this.connected = false;
      this.playerId = null;
      this.callbacks.onDisconnected?.();
      this.startReconnection();
    });

    this.socket.on('connect_error', () => {
      // Schedule next attempt
      this.reconnectTimeout = setTimeout(() => {
        this.attemptReconnect();
      }, this.RECONNECT_DELAY);
    });

    // Timeout for this attempt
    setTimeout(() => {
      if (!this.connected && this.isReconnecting) {
        this.reconnectTimeout = setTimeout(() => {
          this.attemptReconnect();
        }, this.RECONNECT_DELAY);
      }
    }, 5000);
  }

  stopReconnection(): void {
    this.isReconnecting = false;
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  private setupEventHandlers(): void {
    if (!this.socket) return;

    this.socket.on('player:joined', (player: PlayerData) => {
      networkLogger.debug('Player joined:', player.name);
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

    this.socket.on('player:statsUpdated', (data: PlayerStatsUpdateData) => {
      this.callbacks.onPlayerStatsUpdated?.(data);
    });

    this.socket.on('item:respawned', (data: ItemRespawnData) => {
      this.callbacks.onItemRespawned?.(data);
    });

    // PvP events
    this.socket.on('pvp:attacked', (data: PvPAttackedData) => {
      this.callbacks.onPvPAttacked?.(data);
    });

    this.socket.on('pvp:criminalStatus', (data: CriminalStatusData) => {
      this.callbacks.onPvPCriminalStatus?.(data);
    });

    this.socket.on('pvp:death', (data: PvPDeathData) => {
      this.callbacks.onPvPDeath?.(data);
    });

    // Meditation event
    this.socket.on('player:meditating', (data: PlayerMeditatingData) => {
      this.callbacks.onPlayerMeditating?.(data);
    });

    // Experience & Level events
    this.socket.on('player:xpGained', (data: { amount: number; totalExperience: number; level: number; leveledUp: boolean }) => {
      this.callbacks.onXPGained?.(data);
    });

    this.socket.on('player:levelUp', (data: { playerId: string; playerName: string; newLevel: number }) => {
      this.callbacks.onLevelUp?.(data);
    });
  }

  // ==================== AUTH METHODS ====================

  /**
   * Registrar nuevo usuario
   */
  register(email: string, password: string): Promise<AuthResponse> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.connected) {
        reject(new Error('No conectado al servidor'));
        return;
      }

      this.socket.emit('auth:register', { email, password }, (response: AuthResponse) => {
        if (response.success && response.accessToken && response.userId) {
          this.accessToken = response.accessToken;
          this.userId = response.userId;
          authStorage.saveAuth(response.accessToken, response.userId);
        }
        resolve(response);
      });
    });
  }

  /**
   * Iniciar sesión
   */
  login(email: string, password: string): Promise<AuthResponse> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.connected) {
        reject(new Error('No conectado al servidor'));
        return;
      }

      this.socket.emit('auth:login', { email, password }, (response: AuthResponse) => {
        if (response.success && response.accessToken && response.userId) {
          this.accessToken = response.accessToken;
          this.userId = response.userId;
          authStorage.saveAuth(response.accessToken, response.userId);
        }
        resolve(response);
      });
    });
  }

  /**
   * Cerrar sesión
   */
  logout(): void {
    if (this.socket && this.connected) {
      this.socket.emit('auth:logout');
    }
    this.accessToken = null;
    this.userId = null;
    authStorage.clearAuth();
  }

  /**
   * Obtener lista de personajes
   */
  getCharacterList(): Promise<CharacterListItem[]> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.connected) {
        reject(new Error('No conectado al servidor'));
        return;
      }

      const token = this.accessToken || authStorage.getAccessToken();
      if (!token) {
        resolve([]);
        return;
      }

      this.socket.emit('character:list', token, (characters: CharacterListItem[]) => {
        resolve(characters);
      });
    });
  }

  /**
   * Crear nuevo personaje
   */
  createCharacter(name: string, stats?: CharacterStats): Promise<CharacterCreateResponse> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.connected) {
        reject(new Error('No conectado al servidor'));
        return;
      }

      const token = this.accessToken || authStorage.getAccessToken();
      if (!token) {
        resolve({ success: false, error: 'No autenticado' });
        return;
      }

      this.socket.emit('character:create', { name, accessToken: token, stats }, (response: CharacterCreateResponse) => {
        resolve(response);
      });
    });
  }

  /**
   * Seleccionar personaje y entrar al juego
   */
  selectCharacter(characterId: string): Promise<JoinResponse> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.connected) {
        reject(new Error('No conectado al servidor'));
        return;
      }

      const token = this.accessToken || authStorage.getAccessToken();
      if (!token) {
        reject(new Error('No autenticado'));
        return;
      }

      // Timeout de 10 segundos para evitar que la promesa quede colgada
      const timeout = setTimeout(() => {
        reject(new Error('Timeout: el servidor no respondió'));
      }, 10000);

      this.socket.emit('character:select', { characterId, accessToken: token }, (response: JoinResponse) => {
        clearTimeout(timeout);
        if (response.success) {
          this.playerId = response.id;
          // El nombre viene del personaje, lo obtendremos del registry
        }
        resolve(response);
      });
    });
  }

  /**
   * Eliminar personaje
   */
  deleteCharacter(characterId: string): Promise<CharacterDeleteResponse> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.connected) {
        reject(new Error('No conectado al servidor'));
        return;
      }

      const token = this.accessToken || authStorage.getAccessToken();
      if (!token) {
        resolve({ success: false, error: 'No autenticado' });
        return;
      }

      this.socket.emit('character:delete', { characterId, accessToken: token }, (response: CharacterDeleteResponse) => {
        resolve(response);
      });
    });
  }

  /**
   * Restaurar sesión desde localStorage
   */
  restoreSession(): boolean {
    const stored = authStorage.getAuth();
    if (stored) {
      this.accessToken = stored.accessToken;
      this.userId = stored.userId;
      return true;
    }
    return false;
  }

  // ==================== GAME METHODS ====================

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

  sendItemPickup(mapId: number, x: number, y: number, itemInfo?: { itemId: number; quantity: number; itemType: string; goldValue?: number }): void {
    if (!this.canSend()) return;
    this.socket!.emit('item:pickup', {
      mapId,
      x,
      y,
      ...(itemInfo && {
        itemId: itemInfo.itemId,
        quantity: itemInfo.quantity,
        itemType: itemInfo.itemType,
        goldValue: itemInfo.goldValue
      })
    });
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

  sendPvPAttack(data: PvPAttackData): void {
    if (!this.canSend()) return;
    this.socket!.emit('pvp:attack', data);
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
    // Verificar tanto el flag como el estado real del socket
    const socketConnected = this.socket?.connected ?? false;
    const result = this.connected && this.socket !== null && socketConnected;

    // Log para debugging
    if (!result) {
      networkLogger.debug(`isConnected check: flag=${this.connected}, socket=${this.socket !== null}, socketConnected=${socketConnected}`);
    }

    return result;
  }

  getPlayerId(): string | null {
    return this.playerId;
  }

  getPlayerName(): string | null {
    return this.playerName;
  }

  isAuthenticated(): boolean {
    return !!(this.accessToken || authStorage.getAccessToken());
  }

  getUserId(): string | null {
    return this.userId;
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

  onPlayerStatsUpdated(callback: SocketCallbacks['onPlayerStatsUpdated']): void {
    this.callbacks.onPlayerStatsUpdated = callback;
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

  // PvP callback setters
  onPvPAttacked(callback: SocketCallbacks['onPvPAttacked']): void {
    this.callbacks.onPvPAttacked = callback;
  }

  onPvPCriminalStatus(callback: SocketCallbacks['onPvPCriminalStatus']): void {
    this.callbacks.onPvPCriminalStatus = callback;
  }

  onPvPDeath(callback: SocketCallbacks['onPvPDeath']): void {
    this.callbacks.onPvPDeath = callback;
  }

  onPlayerMeditating(callback: SocketCallbacks['onPlayerMeditating']): void {
    this.callbacks.onPlayerMeditating = callback;
  }

  onXPGained(callback: SocketCallbacks['onXPGained']): void {
    this.callbacks.onXPGained = callback;
  }

  onLevelUp(callback: SocketCallbacks['onLevelUp']): void {
    this.callbacks.onLevelUp = callback;
  }

  onReconnecting(callback: SocketCallbacks['onReconnecting']): void {
    this.callbacks.onReconnecting = callback;
  }

  onReconnected(callback: SocketCallbacks['onReconnected']): void {
    this.callbacks.onReconnected = callback;
  }

  onReconnectFailed(callback: SocketCallbacks['onReconnectFailed']): void {
    this.callbacks.onReconnectFailed = callback;
  }
}

// Singleton
export const socketManager = new SocketManager();
