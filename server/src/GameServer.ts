import { Server, Socket } from 'socket.io';
import { createServer, Server as HttpServer } from 'http';
import { Player } from './Player.js';
import { authService } from './services/AuthService.js';
import { characterService } from './services/CharacterService.js';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData,
  ChatMessageData,
  PlayerData,
  MoveData,
  ItemPickupData,
  SpellCastData,
  EnemyDamageData,
  EnemyDeathData,
  MeleeAttackData,
  PlayerHpUpdateData,
  ItemRespawnData,
  AuthRegisterData,
  AuthLoginData,
  CharacterSelectData,
  CharacterCreateData,
  CharacterListItem,
  PvPAttackData
} from './types.js';

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

export class GameServer {
  private httpServer: HttpServer;
  private io: TypedServer;
  private players: Map<string, Player> = new Map();
  private chatHistory: ChatMessageData[] = [];
  private readonly MAX_CHAT_HISTORY = 50;
  private readonly PORT: number;
  private readonly SAVE_INTERVAL = 30000; // 30 segundos
  private saveTimer: NodeJS.Timeout | null = null;
  private isSupabaseEnabled: boolean = false;

  constructor(port: number = 3000) {
    this.PORT = port;
    this.httpServer = createServer();
    // CORS: usar variable de entorno en producción, * solo para desarrollo
    const corsOrigin = process.env.CORS_ORIGIN || '*';
    this.io = new Server(this.httpServer, {
      cors: {
        origin: corsOrigin,
        methods: ['GET', 'POST']
      },
      transports: ['websocket', 'polling']
    });

    // Verificar si Supabase está configurado
    this.isSupabaseEnabled = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY);

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket: TypedSocket) => {
      console.log(`[Conexión] Socket conectado: ${socket.id}`);

      // Auth handlers (solo si Supabase está habilitado)
      if (this.isSupabaseEnabled) {
        socket.on('auth:register', (data, callback) => {
          this.handleRegister(socket, data, callback);
        });

        socket.on('auth:login', (data, callback) => {
          this.handleLogin(socket, data, callback);
        });

        socket.on('auth:logout', () => {
          this.handleLogout(socket);
        });

        socket.on('character:list', (accessToken, callback) => {
          this.handleCharacterList(socket, accessToken, callback);
        });

        socket.on('character:create', (data, callback) => {
          this.handleCharacterCreate(socket, data, callback);
        });

        socket.on('character:select', (data, callback) => {
          this.handleCharacterSelect(socket, data, callback);
        });

        socket.on('character:delete', (data, callback) => {
          this.handleCharacterDelete(socket, data, callback);
        });
      }

      // Game handlers (siempre disponibles)
      socket.on('player:join', (name: string, callback) => {
        this.handlePlayerJoin(socket, name, callback);
      });

      socket.on('player:move', (data: MoveData) => {
        this.handlePlayerMove(socket, data);
      });

      socket.on('chat:send', (text: string) => {
        this.handleChatMessage(socket, text);
      });

      socket.on('item:pickup', (data: ItemPickupData) => {
        this.handleItemPickup(socket, data);
      });

      socket.on('spell:cast', (data: SpellCastData) => {
        this.handleSpellCast(socket, data);
      });

      socket.on('enemy:damage', (data: EnemyDamageData) => {
        this.handleEnemyDamage(socket, data);
      });

      socket.on('enemy:death', (data: EnemyDeathData) => {
        this.handleEnemyDeath(socket, data);
      });

      socket.on('attack:melee', (data: MeleeAttackData) => {
        this.handleMeleeAttack(socket, data);
      });

      socket.on('player:hpUpdate', (data: PlayerHpUpdateData) => {
        this.handlePlayerHpUpdate(socket, data);
      });

      socket.on('item:respawn', (data: ItemRespawnData) => {
        this.handleItemRespawn(socket, data);
      });

      // PvP handler
      socket.on('pvp:attack', (data: PvPAttackData) => {
        this.handlePvPAttack(socket, data);
      });

      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  // ==================== AUTH HANDLERS ====================

  private async handleRegister(
    socket: TypedSocket,
    data: AuthRegisterData,
    callback: (response: { success: boolean; error?: string; accessToken?: string; userId?: string }) => void
  ): Promise<void> {
    const { email, password } = data;

    // Validaciones básicas
    if (!email || !password) {
      callback({ success: false, error: 'Email y contraseña son requeridos' });
      return;
    }

    if (password.length < 6) {
      callback({ success: false, error: 'La contraseña debe tener al menos 6 caracteres' });
      return;
    }

    const result = await authService.register(email, password);

    if (result.success && result.user) {
      // Auto-login después del registro
      const loginResult = await authService.login(email, password);
      if (loginResult.success) {
        callback({
          success: true,
          accessToken: loginResult.accessToken,
          userId: loginResult.user?.id
        });
        return;
      }
    }

    callback({
      success: result.success,
      error: result.error
    });
  }

  private async handleLogin(
    socket: TypedSocket,
    data: AuthLoginData,
    callback: (response: { success: boolean; error?: string; accessToken?: string; userId?: string }) => void
  ): Promise<void> {
    const { email, password } = data;

    if (!email || !password) {
      callback({ success: false, error: 'Email y contraseña son requeridos' });
      return;
    }

    const result = await authService.login(email, password);

    if (result.success && result.user) {
      socket.data.userId = result.user.id;
      socket.data.accessToken = result.accessToken;

      callback({
        success: true,
        accessToken: result.accessToken,
        userId: result.user.id
      });
    } else {
      callback({
        success: false,
        error: result.error
      });
    }
  }

  private handleLogout(socket: TypedSocket): void {
    if (socket.data.accessToken) {
      authService.logout(socket.data.accessToken);
    }
    socket.data.userId = undefined;
    socket.data.accessToken = undefined;
    socket.data.characterId = undefined;
  }

  private async handleCharacterList(
    socket: TypedSocket,
    accessToken: string,
    callback: (characters: CharacterListItem[]) => void
  ): Promise<void> {
    const user = await authService.verifyToken(accessToken);

    if (!user) {
      callback([]);
      return;
    }

    const characters = await characterService.getCharactersByUser(user.id);

    callback(characters.map(c => ({
      id: c.id,
      name: c.name,
      level: c.level,
      class: c.class,
      race: (c.race || 'human') as 'human' | 'elf' | 'dark_elf' | 'dwarf' | 'gnome',
      mapId: c.map_id,
      lastLogin: c.last_login
    })));
  }

  private async handleCharacterCreate(
    socket: TypedSocket,
    data: CharacterCreateData,
    callback: (response: { success: boolean; character?: CharacterListItem; error?: string }) => void
  ): Promise<void> {
    const user = await authService.verifyToken(data.accessToken);

    if (!user) {
      callback({ success: false, error: 'Sesión inválida' });
      return;
    }

    // Validar nombre
    const name = data.name.trim();
    if (name.length < 3 || name.length > 15) {
      callback({ success: false, error: 'El nombre debe tener entre 3 y 15 caracteres' });
      return;
    }

    if (!/^[a-zA-Z0-9]+$/.test(name)) {
      callback({ success: false, error: 'El nombre solo puede contener letras y números' });
      return;
    }

    const result = await characterService.createCharacter(user.id, name, data.stats);

    if (result.success && result.character) {
      callback({
        success: true,
        character: {
          id: result.character.id,
          name: result.character.name,
          level: result.character.level,
          class: result.character.class,
          race: (result.character.race || 'human') as 'human' | 'elf' | 'dark_elf' | 'dwarf' | 'gnome',
          mapId: result.character.map_id,
          lastLogin: result.character.last_login
        }
      });
    } else {
      callback({
        success: false,
        error: result.error
      });
    }
  }

  private async handleCharacterSelect(
    socket: TypedSocket,
    data: CharacterSelectData,
    callback: (response: { success: boolean; id: string; players: PlayerData[]; error?: string; x?: number; y?: number; mapId?: number }) => void
  ): Promise<void> {
    try {
      const user = await authService.verifyToken(data.accessToken);

      if (!user) {
        callback({ success: false, id: '', players: [], error: 'Sesión inválida' });
        return;
      }

      const character = await characterService.getCharacterById(data.characterId, user.id);

      if (!character) {
        callback({ success: false, id: '', players: [], error: 'Personaje no encontrado' });
        return;
      }

      // Verificar si ya hay un jugador con este personaje
      for (const player of this.players.values()) {
        if (player.characterId === data.characterId) {
          callback({ success: false, id: '', players: [], error: 'Este personaje ya está en uso' });
          return;
        }
      }

      // Crear jugador desde personaje
      const player = Player.fromCharacter(socket.id, character);
      this.players.set(socket.id, player);

      // Guardar datos en el socket
      socket.data.playerId = socket.id;
      socket.data.playerName = character.name;
      socket.data.userId = user.id;
      socket.data.characterId = character.id;
      socket.data.accessToken = data.accessToken;

      console.log(`[Jugador] ${character.name} (${socket.id}) se unió al juego [Auth]`);

      // Notificar a otros jugadores
      socket.broadcast.emit('player:joined', player.toData());

      // Mensaje de sistema
      const systemMessage: ChatMessageData = {
        playerId: 'system',
        playerName: 'Sistema',
        text: `${character.name} se ha conectado`,
        timestamp: Date.now(),
        type: 'system'
      };
      this.addChatMessage(systemMessage);
      this.io.emit('chat:message', systemMessage);

      // Enviar lista de jugadores actuales
      const otherPlayers = Array.from(this.players.values())
        .filter(p => p.id !== socket.id)
        .map(p => p.toData());

      // Enviar historial de chat
      socket.emit('chat:history', this.chatHistory);

      callback({
        success: true,
        id: socket.id,
        players: otherPlayers,
        // Send player's saved position for persistence
        x: player.x,
        y: player.y,
        mapId: player.mapId
      });
    } catch (error) {
      console.error('[CharacterSelect] Error:', error);
      callback({ success: false, id: '', players: [], error: 'Error interno del servidor' });
    }
  }

  private async handleCharacterDelete(
    socket: TypedSocket,
    data: { characterId: string; accessToken: string },
    callback: (response: { success: boolean; error?: string }) => void
  ): Promise<void> {
    const user = await authService.verifyToken(data.accessToken);

    if (!user) {
      callback({ success: false, error: 'Sesión inválida' });
      return;
    }

    const success = await characterService.deleteCharacter(data.characterId, user.id);

    callback({
      success,
      error: success ? undefined : 'No se pudo eliminar el personaje'
    });
  }

  // ==================== GAME HANDLERS ====================

  private handlePlayerJoin(
    socket: TypedSocket,
    name: string,
    callback: (response: { success: boolean; id: string; players: PlayerData[]; error?: string }) => void
  ): void {
    // Validar nombre
    const trimmedName = name.trim();
    if (trimmedName.length < 3 || trimmedName.length > 15) {
      callback({ success: false, id: '', players: [], error: 'Nombre inválido (3-15 caracteres)' });
      return;
    }

    // Verificar nombre duplicado
    for (const player of this.players.values()) {
      if (player.name.toLowerCase() === trimmedName.toLowerCase()) {
        callback({ success: false, id: '', players: [], error: 'Nombre ya en uso' });
        return;
      }
    }

    // Crear jugador (modo guest)
    const player = new Player(socket.id, trimmedName);
    this.players.set(socket.id, player);

    // Guardar datos en el socket
    socket.data.playerId = socket.id;
    socket.data.playerName = trimmedName;

    console.log(`[Jugador] ${trimmedName} (${socket.id}) se unió al juego [Guest]`);

    // Notificar a otros jugadores
    socket.broadcast.emit('player:joined', player.toData());

    // Mensaje de sistema
    const systemMessage: ChatMessageData = {
      playerId: 'system',
      playerName: 'Sistema',
      text: `${trimmedName} se ha conectado`,
      timestamp: Date.now(),
      type: 'system'
    };
    this.addChatMessage(systemMessage);
    this.io.emit('chat:message', systemMessage);

    // Enviar lista de jugadores actuales
    const otherPlayers = Array.from(this.players.values())
      .filter(p => p.id !== socket.id)
      .map(p => p.toData());

    // Enviar historial de chat
    socket.emit('chat:history', this.chatHistory);

    callback({
      success: true,
      id: socket.id,
      players: otherPlayers
    });
  }

  private handlePlayerMove(socket: TypedSocket, data: MoveData): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Validar datos
    if (typeof data.x !== 'number' || typeof data.y !== 'number') return;

    // Actualizar posición y mapa
    player.updatePosition(data.x, data.y, data.direction, data.mapId);

    // Broadcast a otros jugadores
    socket.broadcast.emit('player:moved', {
      id: socket.id,
      x: data.x,
      y: data.y,
      direction: data.direction,
      mapId: data.mapId
    });
  }

  private handleChatMessage(socket: TypedSocket, text: string): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Validar mensaje
    const trimmedText = text.trim();
    if (!trimmedText || trimmedText.length > 200) return;

    const message: ChatMessageData = {
      playerId: socket.id,
      playerName: player.name,
      text: trimmedText,
      timestamp: Date.now(),
      type: 'normal'
    };

    this.addChatMessage(message);

    // Broadcast a todos (incluyendo el emisor)
    this.io.emit('chat:message', message);

    console.log(`[Chat] ${player.name}: ${trimmedText}`);
  }

  private handleItemPickup(socket: TypedSocket, data: ItemPickupData): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Broadcast a otros jugadores en el mismo mapa
    socket.broadcast.emit('item:pickedUp', {
      mapId: data.mapId,
      x: data.x,
      y: data.y,
      playerId: socket.id
    });

    console.log(`[Item] ${player.name} recogió item en mapa ${data.mapId} (${data.x}, ${data.y})`);
  }

  private handleSpellCast(socket: TypedSocket, data: SpellCastData): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Broadcast a otros jugadores
    socket.broadcast.emit('spell:casted', {
      playerId: socket.id,
      playerName: player.name,
      spellId: data.spellId,
      fromX: data.fromX,
      fromY: data.fromY,
      targetX: data.targetX,
      targetY: data.targetY,
      mapId: data.mapId
    });

    console.log(`[Spell] ${player.name} lanzó hechizo ${data.spellId} en mapa ${data.mapId}`);
  }

  private handleEnemyDamage(socket: TypedSocket, data: EnemyDamageData): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Broadcast a otros jugadores en el mismo mapa
    socket.broadcast.emit('enemy:damaged', data);

    console.log(`[Combat] ${player.name} dañó enemigo ${data.enemyIndex} por ${data.damage} en mapa ${data.mapId}`);
  }

  private handleEnemyDeath(socket: TypedSocket, data: EnemyDeathData): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Broadcast a otros jugadores en el mismo mapa
    socket.broadcast.emit('enemy:died', data);

    console.log(`[Combat] ${player.name} mató enemigo ${data.enemyIndex} en mapa ${data.mapId}`);
  }

  private handleMeleeAttack(socket: TypedSocket, data: MeleeAttackData): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Broadcast a otros jugadores
    socket.broadcast.emit('attack:meleed', {
      playerId: socket.id,
      playerName: player.name,
      x: data.x,
      y: data.y,
      direction: data.direction,
      mapId: data.mapId
    });
  }

  private handlePlayerHpUpdate(socket: TypedSocket, data: PlayerHpUpdateData): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Actualizar stats del jugador
    player.updateStats(data.hp);

    // Broadcast a otros jugadores
    socket.broadcast.emit('player:hpUpdated', {
      playerId: socket.id,
      hp: data.hp,
      maxHp: data.maxHp,
      mapId: data.mapId
    });
  }

  private handleItemRespawn(socket: TypedSocket, data: ItemRespawnData): void {
    // Broadcast a otros jugadores en el mismo mapa
    socket.broadcast.emit('item:respawned', data);

    console.log(`[Item] Respawn en mapa ${data.mapId} (${data.x}, ${data.y})`);
  }

  // ==================== PVP HANDLERS ====================

  // Safe zones: cities where PvP is not allowed
  private readonly SAFE_ZONES = [1, 14, 19]; // Ullathorpe, Puerto Norte, Aldea Pescadores

  private handlePvPAttack(socket: TypedSocket, data: PvPAttackData): void {
    const attacker = this.players.get(socket.id);
    const target = this.players.get(data.targetId);

    if (!attacker || !target) {
      console.log('[PvP] Invalid attacker or target');
      return;
    }

    // Verify both players are on the same map
    if (attacker.mapId !== target.mapId) {
      console.log('[PvP] Players not on same map');
      return;
    }

    // Check if in safe zone
    if (this.SAFE_ZONES.includes(attacker.mapId)) {
      console.log(`[PvP] Attack blocked in safe zone (map ${attacker.mapId})`);
      return;
    }

    // Apply damage
    const actualDamage = Math.min(data.damage, target.hp);
    target.hp = Math.max(0, target.hp - data.damage);

    console.log(`[PvP] ${attacker.name} attacked ${target.name} for ${actualDamage} damage (HP: ${target.hp}/${target.maxHp})`);

    // If attacker hit an innocent player, attacker becomes criminal
    if (!target.isCriminal && !attacker.isCriminal) {
      attacker.setCriminal(true);
      console.log(`[PvP] ${attacker.name} is now a criminal for attacking ${target.name}`);

      // Broadcast criminal status change
      this.io.emit('pvp:criminalStatus', {
        playerId: socket.id,
        isCriminal: true
      });

      // System message
      const systemMessage: ChatMessageData = {
        playerId: 'system',
        playerName: 'Sistema',
        text: `¡${attacker.name} es ahora un criminal!`,
        timestamp: Date.now(),
        type: 'system'
      };
      this.addChatMessage(systemMessage);
      this.io.emit('chat:message', systemMessage);
    }

    // Notify all players of the attack
    this.io.emit('pvp:attacked', {
      attackerId: socket.id,
      attackerName: attacker.name,
      targetId: data.targetId,
      damage: actualDamage,
      newHp: target.hp,
      mapId: data.mapId
    });

    // Handle player death
    if (target.hp <= 0) {
      this.handlePvPDeath(target, attacker, data.mapId);
    }
  }

  private handlePvPDeath(victim: Player, killer: Player, mapId: number): void {
    console.log(`[PvP] ${killer.name} killed ${victim.name}`);

    // Notify all players of the death
    this.io.emit('pvp:death', {
      victimId: victim.id,
      victimName: victim.name,
      killerId: killer.id,
      killerName: killer.name,
      mapId
    });

    // System message
    const systemMessage: ChatMessageData = {
      playerId: 'system',
      playerName: 'Sistema',
      text: `¡${killer.name} ha matado a ${victim.name}!`,
      timestamp: Date.now(),
      type: 'system'
    };
    this.addChatMessage(systemMessage);
    this.io.emit('chat:message', systemMessage);

    // Respawn victim with full health at safe position
    victim.hp = victim.maxHp;
    // Reset position to city spawn
    victim.x = 480; // Ullathorpe center
    victim.y = 480;
    victim.mapId = 1; // Respawn in Ullathorpe (safe zone)
  }

  private async handleDisconnect(socket: TypedSocket): Promise<void> {
    const player = this.players.get(socket.id);
    if (!player) {
      console.log(`[Desconexión] Socket desconocido: ${socket.id}`);
      return;
    }

    console.log(`[Desconexión] ${player.name} (${socket.id}) se desconectó`);

    // Guardar personaje si es persistente
    if (player.isPersistent() && player.characterId) {
      await characterService.saveCharacter(player.characterId, player.toSaveData());
    }

    // Mensaje de sistema
    const systemMessage: ChatMessageData = {
      playerId: 'system',
      playerName: 'Sistema',
      text: `${player.name} se ha desconectado`,
      timestamp: Date.now(),
      type: 'system'
    };
    this.addChatMessage(systemMessage);
    this.io.emit('chat:message', systemMessage);

    // Notificar a otros jugadores
    socket.broadcast.emit('player:left', socket.id);

    // Eliminar jugador
    this.players.delete(socket.id);
  }

  private addChatMessage(message: ChatMessageData): void {
    this.chatHistory.push(message);
    if (this.chatHistory.length > this.MAX_CHAT_HISTORY) {
      this.chatHistory.shift();
    }
  }

  // ==================== PERSISTENCE ====================

  private startAutoSave(): void {
    if (!this.isSupabaseEnabled) return;

    this.saveTimer = setInterval(async () => {
      await this.saveAllPlayers();
    }, this.SAVE_INTERVAL);

    console.log(`[AutoSave] Iniciado (cada ${this.SAVE_INTERVAL / 1000}s)`);
  }

  private async saveAllPlayers(): Promise<void> {
    const persistentPlayers = Array.from(this.players.values())
      .filter(p => p.isPersistent() && p.isDirty());

    if (persistentPlayers.length === 0) return;

    console.log(`[AutoSave] Guardando ${persistentPlayers.length} jugadores...`);

    for (const player of persistentPlayers) {
      if (player.characterId) {
        const success = await characterService.saveCharacter(
          player.characterId,
          player.toSaveData()
        );

        if (success) {
          player.markSaved();
        }
      }
    }
  }

  private stopAutoSave(): void {
    if (this.saveTimer) {
      clearInterval(this.saveTimer);
      this.saveTimer = null;
    }
  }

  // ==================== SERVER ====================

  start(): void {
    this.httpServer.listen(this.PORT, () => {
      console.log('╔════════════════════════════════════════════╗');
      console.log('║     ARGENTUM ONLINE - SERVIDOR WEBSOCKET   ║');
      console.log('╠════════════════════════════════════════════╣');
      console.log(`║  Puerto: ${this.PORT}                              ║`);
      console.log(`║  URL: http://localhost:${this.PORT}                ║`);
      console.log(`║  Auth: ${this.isSupabaseEnabled ? 'HABILITADO' : 'DESHABILITADO (modo guest)'}          ║`);
      console.log('╚════════════════════════════════════════════╝');

      this.startAutoSave();
    });
  }

  async stop(): Promise<void> {
    console.log('[Server] Deteniendo servidor...');

    this.stopAutoSave();

    // Guardar todos los jugadores antes de cerrar
    await this.saveAllPlayers();

    this.io.close();
    this.httpServer.close();
  }

  getPlayerCount(): number {
    return this.players.size;
  }
}
