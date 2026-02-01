import { Server, Socket } from 'socket.io';
import { createServer, Server as HttpServer } from 'http';
import { Player } from './Player.js';
import { authService } from './services/AuthService.js';
import { characterService } from './services/CharacterService.js';
import { serverLogger, gameLogger, chatLogger, pvpLogger } from './utils/Logger.js';
import { rateLimiter } from './utils/RateLimiter.js';
import {
  calculateDamage,
  calculateDodge,
  calculateMagicDamage,
  calculateHpRegen,
  calculateManaRegen,
  validateMovement,
  validatePlayerName,
  validateChatMessage,
  isInRange,
  sanitizeText,
  GAME_CONSTANTS
} from './utils/GameValidation.js';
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
  private readonly SAVE_INTERVAL = 15000; // 15 segundos (reducido para menor pérdida de datos)
  private readonly SAVE_RETRY_ATTEMPTS = 3;
  private readonly SAVE_RETRY_DELAY = 1000; // 1 segundo entre reintentos
  private saveTimer: NodeJS.Timeout | null = null;
  private isSupabaseEnabled: boolean = false;
  private pendingSaves: Map<string, { attempts: number; data: ReturnType<Player['toSaveData']> }> = new Map();
  private readonly MAX_CONNECTIONS = 500; // Límite de conexiones simultáneas
  private lastMoveTime: Map<string, number> = new Map(); // Para validar velocidad de movimiento
  private lastAttackTime: Map<string, number> = new Map(); // Para cooldown de ataques
  private lastCombatTime: Map<string, number> = new Map(); // Para saber si está en combate
  private meditatingPlayers: Map<string, number> = new Map(); // Jugadores meditando (socketId -> timestamp inicio)
  private readonly MEDITATION_MANA_MULTIPLIER = 5; // Multiplicador de regeneración de maná al meditar (x5)

  // Game loop timers
  private regenTimer: NodeJS.Timeout | null = null;
  private hungerTimer: NodeJS.Timeout | null = null;
  private thirstTimer: NodeJS.Timeout | null = null;

  constructor(port: number = 3000) {
    this.PORT = port;

    // HTTP server con health check endpoint para Railway/Docker
    this.httpServer = createServer(async (req, res) => {
      // CORS headers for API endpoints
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }

      if (req.url === '/health' || req.url === '/') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          status: 'ok',
          players: this.players.size,
          uptime: process.uptime()
        }));
      } else if (req.url === '/api/leaderboard') {
        // Leaderboard API endpoint
        await this.handleLeaderboardRequest(res);
      } else if (req.url === '/api/online') {
        // Online players API endpoint
        this.handleOnlinePlayersRequest(res);
      } else {
        res.writeHead(404);
        res.end();
      }
    });

    // CORS: En producción DEBE configurarse explícitamente
    const corsOrigin = process.env.CORS_ORIGIN;
    const isProduction = process.env.NODE_ENV === 'production';

    if (isProduction && !corsOrigin) {
      serverLogger.warn('⚠️  CORS_ORIGIN no configurado en producción - usando restricción por defecto');
    }

    this.io = new Server(this.httpServer, {
      cors: {
        origin: corsOrigin || (isProduction ? false : '*'),
        methods: ['GET', 'POST'],
        credentials: true
      },
      // En producción, preferir solo websocket (más seguro y eficiente)
      transports: isProduction ? ['websocket'] : ['websocket', 'polling'],
      // Limitar tamaño de paquetes
      maxHttpBufferSize: 1e6, // 1MB máximo
      // Timeout de conexión
      pingTimeout: 30000,
      pingInterval: 25000
    });

    // Verificar si Supabase está configurado
    this.isSupabaseEnabled = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY);

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    // Middleware para limitar conexiones
    this.io.use((socket, next) => {
      if (this.players.size >= this.MAX_CONNECTIONS) {
        serverLogger.warn(`Conexión rechazada: límite de ${this.MAX_CONNECTIONS} alcanzado`);
        return next(new Error('Servidor lleno'));
      }
      next();
    });

    this.io.on('connection', (socket: TypedSocket) => {
      serverLogger.debug(`Socket conectado: ${socket.id}`);

      // Inicializar tracking de tiempo
      this.lastMoveTime.set(socket.id, Date.now());
      this.lastAttackTime.set(socket.id, 0);

      // Auth handlers (solo si Supabase está habilitado)
      if (this.isSupabaseEnabled) {
        socket.on('auth:register', (data, callback) => {
          if (!rateLimiter.isAllowed(socket.id, 'auth:register')) {
            callback({ success: false, error: 'Demasiados intentos. Espera un momento.' });
            return;
          }
          this.handleRegister(socket, data, callback);
        });

        socket.on('auth:login', (data, callback) => {
          if (!rateLimiter.isAllowed(socket.id, 'auth:login')) {
            callback({ success: false, error: 'Demasiados intentos. Espera un momento.' });
            return;
          }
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
        if (!rateLimiter.isAllowed(socket.id, 'player:move')) return;
        this.handlePlayerMove(socket, data);
      });

      socket.on('chat:send', (text: string) => {
        if (!rateLimiter.isAllowed(socket.id, 'chat:send')) {
          socket.emit('chat:message', {
            playerId: 'system',
            playerName: 'Sistema',
            text: 'Estás enviando mensajes muy rápido. Espera un momento.',
            timestamp: Date.now(),
            type: 'system'
          });
          return;
        }
        this.handleChatMessage(socket, text);
      });

      socket.on('item:pickup', (data: ItemPickupData) => {
        this.handleItemPickup(socket, data);
      });

      socket.on('spell:cast', (data: SpellCastData) => {
        if (!rateLimiter.isAllowed(socket.id, 'spell:cast')) return;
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

      // PvP handler con rate limiting
      socket.on('pvp:attack', (data: PvPAttackData) => {
        if (!rateLimiter.isAllowed(socket.id, 'pvp:attack')) return;
        this.handlePvPAttack(socket, data);
      });

      socket.on('disconnect', () => {
        // Limpiar datos de tracking
        this.lastMoveTime.delete(socket.id);
        this.lastAttackTime.delete(socket.id);
        this.meditatingPlayers.delete(socket.id);
        rateLimiter.removeClient(socket.id);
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

    // Validación de contraseña más estricta
    if (password.length < 8) {
      callback({ success: false, error: 'La contraseña debe tener al menos 8 caracteres' });
      return;
    }

    // Requerir al menos una letra y un número
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      callback({ success: false, error: 'La contraseña debe contener letras y números' });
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
    callback: (response: {
      success: boolean; id: string; players: PlayerData[]; error?: string;
      x?: number; y?: number; mapId?: number;
      level?: number; experience?: number; gold?: number;
      hp?: number; maxHp?: number; mana?: number; maxMana?: number;
      energy?: number; maxEnergy?: number; hunger?: number; thirst?: number;
      kills?: number; deaths?: number;
    }) => void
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

      gameLogger.info(`${character.name} se unió al juego [Auth]`);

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
        mapId: player.mapId,
        // Send all player stats
        level: player.level,
        experience: player.experience,
        gold: player.gold,
        hp: player.hp,
        maxHp: player.maxHp,
        mana: player.mana,
        maxMana: player.maxMana,
        energy: player.energy,
        maxEnergy: player.maxEnergy,
        hunger: player.hunger,
        thirst: player.thirst,
        kills: player.kills,
        deaths: player.deaths
      });
    } catch (error) {
      serverLogger.error('CharacterSelect error:', error);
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

    gameLogger.info(`${trimmedName} se unió al juego [Guest]`);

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

    // Validar tipos de datos
    if (typeof data.x !== 'number' || typeof data.y !== 'number') return;
    if (!Number.isFinite(data.x) || !Number.isFinite(data.y)) return;

    // Detectar cambio de mapa antes de actualizar
    const previousMapId = player.mapId;
    const isMapChange = data.mapId !== undefined && data.mapId !== previousMapId;

    // Calcular tiempo desde último movimiento
    const now = Date.now();
    const lastMove = this.lastMoveTime.get(socket.id) || now;
    const deltaTime = now - lastMove;
    this.lastMoveTime.set(socket.id, now);

    // Validar movimiento (anti-teleport hack)
    const validated = validateMovement(player, data.x, data.y, deltaTime);

    if (!validated.valid) {
      // Movimiento sospechoso - usar posición corregida
      serverLogger.warn(`Movimiento sospechoso de ${player.name}: intentó moverse de (${player.x},${player.y}) a (${data.x},${data.y})`);
    }

    // Actualizar posición (validada o corregida)
    player.updatePosition(validated.x, validated.y, data.direction, data.mapId);

    // Detener meditación si se mueve
    if (this.meditatingPlayers.has(socket.id)) {
      this.stopMeditation(socket.id, player, 'move');
    }

    // Broadcast a otros jugadores (con posición validada)
    socket.broadcast.emit('player:moved', {
      id: socket.id,
      x: validated.x,
      y: validated.y,
      direction: data.direction,
      mapId: data.mapId
    });

    // IMPORTANTE: Guardar inmediatamente en cambio de mapa
    if (isMapChange) {
      gameLogger.debug(`${player.name} cambió de mapa ${previousMapId} -> ${data.mapId}`);
      this.savePlayerImmediately(player, 'map_change');
    }
  }

  private handleChatMessage(socket: TypedSocket, text: string): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Validar y sanitizar mensaje
    const validation = validateChatMessage(text);
    if (!validation.valid) return;

    // Procesar comandos (empiezan con /)
    if (validation.sanitized.startsWith('/')) {
      this.handleChatCommand(socket, player, validation.sanitized);
      return;
    }

    const message: ChatMessageData = {
      playerId: socket.id,
      playerName: sanitizeText(player.name), // Sanitizar nombre también
      text: validation.sanitized,
      timestamp: Date.now(),
      type: 'normal'
    };

    this.addChatMessage(message);

    // Broadcast a todos (incluyendo el emisor)
    this.io.emit('chat:message', message);

    // Log sin datos sensibles
    chatLogger.debug(`[Chat] Mensaje de jugador ${socket.id.slice(0, 8)}...`);
  }

  private handleChatCommand(socket: TypedSocket, player: Player, command: string): void {
    const cmd = command.toLowerCase().trim();

    if (cmd === '/meditar') {
      this.handleMeditateCommand(socket, player);
    } else if (cmd === '/online') {
      this.handleOnlineCommand(socket);
    } else if (cmd === '/help' || cmd === '/ayuda') {
      this.handleHelpCommand(socket);
    } else {
      // Comando desconocido
      socket.emit('chat:message', {
        playerId: 'system',
        playerName: 'Sistema',
        text: `Comando desconocido. Escribe /ayuda para ver los comandos disponibles.`,
        timestamp: Date.now(),
        type: 'system'
      });
    }
  }

  private handleOnlineCommand(socket: TypedSocket): void {
    const playerCount = this.players.size;
    const playerNames = Array.from(this.players.values()).map(p => p.name);

    socket.emit('chat:message', {
      playerId: 'system',
      playerName: 'Sistema',
      text: `Jugadores online (${playerCount}): ${playerNames.join(', ')}`,
      timestamp: Date.now(),
      type: 'system'
    });
  }

  private handleHelpCommand(socket: TypedSocket): void {
    const commands = [
      '/meditar - Meditar para recuperar maná más rápido',
      '/online - Ver jugadores conectados',
      '/ayuda - Mostrar esta ayuda'
    ];

    socket.emit('chat:message', {
      playerId: 'system',
      playerName: 'Sistema',
      text: `Comandos disponibles:\n${commands.join('\n')}`,
      timestamp: Date.now(),
      type: 'system'
    });
  }

  private handleMeditateCommand(socket: TypedSocket, player: Player): void {
    // Verificar si ya está meditando
    if (this.meditatingPlayers.has(socket.id)) {
      // Dejar de meditar
      this.stopMeditation(socket.id, player, 'manual');
      return;
    }

    // Verificar que no esté en combate reciente
    const lastCombat = this.lastCombatTime.get(socket.id) || 0;
    if (Date.now() - lastCombat < GAME_CONSTANTS.COMBAT_REGEN_DELAY) {
      socket.emit('chat:message', {
        playerId: 'system',
        playerName: 'Sistema',
        text: 'No puedes meditar en combate.',
        timestamp: Date.now(),
        type: 'system'
      });
      return;
    }

    // Verificar que tenga maná que recuperar
    if (player.mana >= player.maxMana) {
      socket.emit('chat:message', {
        playerId: 'system',
        playerName: 'Sistema',
        text: 'Tu maná ya está al máximo.',
        timestamp: Date.now(),
        type: 'system'
      });
      return;
    }

    // Comenzar meditación
    this.meditatingPlayers.set(socket.id, Date.now());
    gameLogger.debug(`${player.name} comenzó a meditar`);

    // Notificar al jugador
    socket.emit('chat:message', {
      playerId: 'system',
      playerName: 'Sistema',
      text: 'Comienzas a meditar... (regeneración de maná x2)',
      timestamp: Date.now(),
      type: 'system'
    });

    // Notificar a otros jugadores (para mostrar efecto visual)
    this.io.emit('player:meditating', {
      playerId: socket.id,
      isMeditating: true
    });
  }

  private stopMeditation(socketId: string, player: Player, reason: string): void {
    if (!this.meditatingPlayers.has(socketId)) return;

    this.meditatingPlayers.delete(socketId);
    gameLogger.debug(`${player.name} dejó de meditar (${reason})`);

    const socket = this.io.sockets.sockets.get(socketId);
    if (socket) {
      const messages: Record<string, string> = {
        'manual': 'Dejas de meditar.',
        'move': 'Tu movimiento interrumpe la meditación.',
        'combat': 'El combate interrumpe tu meditación.',
        'full': '¡Tu maná está completo!'
      };

      socket.emit('chat:message', {
        playerId: 'system',
        playerName: 'Sistema',
        text: messages[reason] || 'Dejaste de meditar.',
        timestamp: Date.now(),
        type: 'system'
      });
    }

    // Notificar a otros jugadores
    this.io.emit('player:meditating', {
      playerId: socketId,
      isMeditating: false
    });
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

    // Update player state based on item type
    if (data.itemType === 'gold' && data.goldValue) {
      player.gold += data.goldValue;
      gameLogger.info(`${player.name} recogió ${data.goldValue} oro (total: ${player.gold})`);
      // Guardar inmediatamente el oro para evitar pérdidas
      this.savePlayerImmediately(player, 'gold_pickup');
    } else if (data.itemId && data.quantity) {
      // Add to inventory
      const existingSlot = player.inventory.findIndex(item => item.itemId === data.itemId);
      if (existingSlot >= 0) {
        player.inventory[existingSlot].quantity += data.quantity;
      } else {
        // Find first empty slot
        const emptySlot = player.inventory.length;
        if (emptySlot < 20) { // Max 20 inventory slots
          player.inventory.push({
            itemId: data.itemId,
            quantity: data.quantity,
            slot: emptySlot
          });
        }
      }
      gameLogger.info(`${player.name} recogió item ${data.itemId} x${data.quantity}`);
    }

    // Mark player as dirty for auto-save
    player.updatePosition(player.x, player.y, player.direction); // This sets _dirty = true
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

    gameLogger.debug(`${player.name} lanzó hechizo ${data.spellId}`);
  }

  private handleEnemyDamage(socket: TypedSocket, data: EnemyDamageData): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Broadcast a otros jugadores en el mismo mapa
    socket.broadcast.emit('enemy:damaged', data);

    gameLogger.debug(`${player.name} dañó enemigo por ${data.damage}`);
  }

  private handleEnemyDeath(socket: TypedSocket, data: EnemyDeathData): void {
    const player = this.players.get(socket.id);
    if (!player) return;

    // Broadcast a otros jugadores en el mismo mapa
    socket.broadcast.emit('enemy:died', data);

    // Award experience to the player
    const xpReward = data.experienceReward || 25; // Default 25 XP per kill
    const leveledUp = player.addExperience(xpReward);

    gameLogger.info(`${player.name} mató enemigo ${data.enemyIndex}, +${xpReward} XP (total: ${player.experience}, nivel: ${player.level})`);

    // Notify player of XP gain
    socket.emit('player:xpGained', {
      amount: xpReward,
      totalExperience: player.experience,
      level: player.level,
      leveledUp
    });

    // If leveled up, broadcast to all and save immediately
    if (leveledUp) {
      gameLogger.info(`¡${player.name} subió a nivel ${player.level}!`);

      // Notify all players
      this.io.emit('player:levelUp', {
        playerId: socket.id,
        playerName: player.name,
        newLevel: player.level
      });

      // Save immediately on level up
      this.savePlayerImmediately(player, 'level_up');
    }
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

    // SEGURIDAD: El cliente NO puede aumentar su HP
    // Solo permitir reducción de HP (por daño de PvE)
    // El servidor es la autoridad para HP
    if (typeof data.hp !== 'number' || !Number.isFinite(data.hp)) return;

    // Si el cliente intenta aumentar su HP, ignorar
    // Esto puede pasar legítimamente cuando:
    // - El servidor regeneró HP y el cliente está desincronizado
    // - El jugador respawneó y el cliente envía su estado
    // No es un hack, solo desincronización - usar debug en lugar de warn
    if (data.hp > player.hp) {
      gameLogger.debug(`[HP Sync] ${player.name}: cliente envió HP ${data.hp}, servidor tiene ${player.hp} (ignorado)`);
      return;
    }

    // Solo permitir que el HP baje, nunca que suba por request del cliente
    const newHp = Math.min(data.hp, player.hp);

    // No permitir HP negativo ni mayor que maxHp
    const validatedHp = Math.max(0, Math.min(newHp, player.maxHp));

    // Actualizar stats del jugador con valor validado
    player.updateStats(validatedHp);

    // Broadcast a otros jugadores con datos del servidor
    socket.broadcast.emit('player:hpUpdated', {
      playerId: socket.id,
      hp: player.hp,       // Usar valor del servidor
      maxHp: player.maxHp, // Usar valor del servidor
      mapId: player.mapId  // Usar valor del servidor
    });
  }

  private handleItemRespawn(socket: TypedSocket, data: ItemRespawnData): void {
    // Broadcast a otros jugadores en el mismo mapa
    socket.broadcast.emit('item:respawned', data);

    gameLogger.debug(`Item respawn en mapa ${data.mapId}`);
  }

  // ==================== PVP HANDLERS ====================

  // Safe zones: cities where PvP is not allowed
  private readonly SAFE_ZONES = [1, 14, 19, 22]; // Ullathorpe, Puerto Norte, Aldea Pescadores, Templo de los Antiguos

  private handlePvPAttack(socket: TypedSocket, data: PvPAttackData): void {
    const attacker = this.players.get(socket.id);
    const target = this.players.get(data.targetId);

    if (!attacker || !target) return;

    // Verificar cooldown de ataque (mínimo 500ms entre ataques)
    const now = Date.now();
    const lastAttack = this.lastAttackTime.get(socket.id) || 0;
    if (now - lastAttack < 500) return;
    this.lastAttackTime.set(socket.id, now);

    // Verificar que ambos jugadores están en el mismo mapa (usar dato del servidor, NO del cliente)
    if (attacker.mapId !== target.mapId) return;

    // Verificar zona segura (usar mapId del servidor)
    if (this.SAFE_ZONES.includes(attacker.mapId)) {
      pvpLogger.debug(`Ataque bloqueado en zona segura: ${attacker.name} -> ${target.name}`);
      return;
    }

    // Verificar distancia (anti-hack de rango)
    if (!isInRange(attacker, target, 3)) {
      pvpLogger.debug(`Ataque fuera de rango: ${attacker.name} -> ${target.name}`);
      return;
    }

    // Verificar si el objetivo esquiva
    if (calculateDodge(target)) {
      this.io.emit('pvp:dodged', {
        attackerId: socket.id,
        targetId: data.targetId,
        mapId: attacker.mapId
      });
      return;
    }

    // SERVIDOR CALCULA EL DAÑO - NO confiar en data.damage del cliente
    const serverCalculatedDamage = calculateDamage(attacker, target);
    const actualDamage = Math.min(serverCalculatedDamage, target.hp);
    target.hp = Math.max(0, target.hp - serverCalculatedDamage);

    // Marcar tiempo de combate para ambos (afecta regeneración)
    this.lastCombatTime.set(socket.id, now);
    this.lastCombatTime.set(data.targetId, now);

    // Detener meditación si alguno estaba meditando
    if (this.meditatingPlayers.has(socket.id)) {
      this.stopMeditation(socket.id, attacker, 'combat');
    }
    if (this.meditatingPlayers.has(data.targetId)) {
      this.stopMeditation(data.targetId, target, 'combat');
    }

    // If attacker hit an innocent player, attacker becomes criminal
    if (!target.isCriminal && !attacker.isCriminal) {
      attacker.setCriminal(true);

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
    pvpLogger.info(`${killer.name} mató a ${victim.name}`);

    // Update PvP stats
    killer.addKill();
    victim.addDeath();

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

    // IMPORTANTE: Guardar inmediatamente en eventos críticos (muerte)
    this.savePlayerImmediately(victim, 'death');
    this.savePlayerImmediately(killer, 'kill');
  }

  private async handleDisconnect(socket: TypedSocket): Promise<void> {
    const player = this.players.get(socket.id);
    if (!player) {
      serverLogger.debug(`Socket desconocido desconectado: ${socket.id}`);
      return;
    }

    gameLogger.info(`${player.name} se desconectó`);

    // IMPORTANTE: Guardar personaje con reintentos al desconectar
    if (player.isPersistent() && player.characterId) {
      gameLogger.info(`[Disconnect] Guardando ${player.name} antes de desconectar...`);
      const success = await this.saveWithRetry(
        player.characterId,
        player.toSaveData(),
        player.name
      );
      if (success) {
        gameLogger.info(`[Disconnect] ${player.name} guardado correctamente`);
      } else {
        serverLogger.error(`[Disconnect] FALLO guardando ${player.name} - datos pueden haberse perdido`);
      }
    } else if (!player.isPersistent()) {
      gameLogger.debug(`[Disconnect] ${player.name} es guest, no se guarda`);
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

  /**
   * Guardar un jugador inmediatamente (para eventos críticos)
   * Con lógica de reintentos en caso de fallo
   */
  private async savePlayerImmediately(player: Player, reason: string): Promise<void> {
    if (!this.isSupabaseEnabled) {
      gameLogger.debug(`[SaveImmediate] Saltado (Supabase deshabilitado): ${player.name} - ${reason}`);
      return;
    }

    if (!player.isPersistent() || !player.characterId) {
      gameLogger.debug(`[SaveImmediate] Saltado (guest): ${player.name} - ${reason}`);
      return;
    }

    const saveData = player.toSaveData();
    gameLogger.info(`[SaveImmediate] Guardando ${player.name} (razón: ${reason})`);

    // Intentar guardar con reintentos
    const success = await this.saveWithRetry(player.characterId, saveData, player.name);

    if (success) {
      player.markSaved();
      gameLogger.debug(`[SaveImmediate] OK: ${player.name}`);
    } else {
      // Agregar a pendientes para reintentar en el próximo ciclo de auto-save
      this.pendingSaves.set(player.characterId, { attempts: 0, data: saveData });
      serverLogger.warn(`[SaveImmediate] Falló, agregado a pendientes: ${player.name}`);
    }
  }

  /**
   * Guardar con reintentos
   */
  private async saveWithRetry(
    characterId: string,
    data: ReturnType<Player['toSaveData']>,
    playerName: string
  ): Promise<boolean> {
    for (let attempt = 1; attempt <= this.SAVE_RETRY_ATTEMPTS; attempt++) {
      const success = await characterService.saveCharacter(characterId, data);

      if (success) {
        return true;
      }

      if (attempt < this.SAVE_RETRY_ATTEMPTS) {
        serverLogger.warn(`[Save] Intento ${attempt}/${this.SAVE_RETRY_ATTEMPTS} falló para ${playerName}, reintentando...`);
        await new Promise(resolve => setTimeout(resolve, this.SAVE_RETRY_DELAY));
      }
    }

    serverLogger.error(`[Save] Todos los intentos fallaron para ${playerName}`);
    return false;
  }

  private startAutoSave(): void {
    if (!this.isSupabaseEnabled) {
      serverLogger.warn('[AutoSave] DESHABILITADO - Supabase no configurado');
      return;
    }

    this.saveTimer = setInterval(async () => {
      await this.saveAllPlayers();
      await this.retryPendingSaves();
    }, this.SAVE_INTERVAL);

    serverLogger.info(`[AutoSave] Iniciado (cada ${this.SAVE_INTERVAL / 1000}s)`);
  }

  private async saveAllPlayers(): Promise<void> {
    const persistentPlayers = Array.from(this.players.values())
      .filter(p => p.isPersistent() && p.isDirty());

    if (persistentPlayers.length === 0) return;

    serverLogger.debug(`[AutoSave] Guardando ${persistentPlayers.length} jugadores con cambios`);

    let successCount = 0;
    let failCount = 0;

    for (const player of persistentPlayers) {
      if (player.characterId) {
        const success = await this.saveWithRetry(
          player.characterId,
          player.toSaveData(),
          player.name
        );

        if (success) {
          player.markSaved();
          successCount++;
        } else {
          failCount++;
          // Agregar a pendientes
          this.pendingSaves.set(player.characterId, {
            attempts: 0,
            data: player.toSaveData()
          });
        }
      }
    }

    if (failCount > 0) {
      serverLogger.warn(`[AutoSave] Completado: ${successCount} OK, ${failCount} fallidos (en cola de reintentos)`);
    } else {
      serverLogger.debug(`[AutoSave] Completado: ${successCount} jugadores guardados`);
    }
  }

  /**
   * Reintentar saves pendientes que fallaron anteriormente
   */
  private async retryPendingSaves(): Promise<void> {
    if (this.pendingSaves.size === 0) return;

    serverLogger.debug(`[AutoSave] Reintentando ${this.pendingSaves.size} saves pendientes`);

    const toRemove: string[] = [];

    for (const [characterId, pending] of this.pendingSaves) {
      pending.attempts++;

      const success = await characterService.saveCharacter(characterId, pending.data);

      if (success) {
        toRemove.push(characterId);
        serverLogger.info(`[AutoSave] Save pendiente exitoso para characterId: ${characterId}`);
      } else if (pending.attempts >= this.SAVE_RETRY_ATTEMPTS * 2) {
        // Después de muchos intentos, descartar para evitar acumulación infinita
        toRemove.push(characterId);
        serverLogger.error(`[AutoSave] Descartando save pendiente tras ${pending.attempts} intentos: ${characterId}`);
      }
    }

    for (const id of toRemove) {
      this.pendingSaves.delete(id);
    }
  }

  private stopAutoSave(): void {
    if (this.saveTimer) {
      clearInterval(this.saveTimer);
      this.saveTimer = null;
    }
  }

  // ==================== GAME LOOPS ====================

  private startGameLoops(): void {
    // Regeneración de HP y Mana cada 5 segundos
    this.regenTimer = setInterval(() => {
      this.processRegeneration();
    }, GAME_CONSTANTS.HP_REGEN_INTERVAL);

    // Hambre cada 60 segundos
    this.hungerTimer = setInterval(() => {
      this.processHunger();
    }, GAME_CONSTANTS.HUNGER_DECAY_INTERVAL);

    // Sed cada 45 segundos
    this.thirstTimer = setInterval(() => {
      this.processThirst();
    }, GAME_CONSTANTS.THIRST_DECAY_INTERVAL);

    gameLogger.info('Game loops iniciados (regen, hambre, sed)');
  }

  private stopGameLoops(): void {
    if (this.regenTimer) {
      clearInterval(this.regenTimer);
      this.regenTimer = null;
    }
    if (this.hungerTimer) {
      clearInterval(this.hungerTimer);
      this.hungerTimer = null;
    }
    if (this.thirstTimer) {
      clearInterval(this.thirstTimer);
      this.thirstTimer = null;
    }
  }

  private processRegeneration(): void {
    const now = Date.now();

    for (const [socketId, player] of this.players) {
      // No regenerar si está en combate reciente
      const lastCombat = this.lastCombatTime.get(socketId) || 0;
      if (now - lastCombat < GAME_CONSTANTS.COMBAT_REGEN_DELAY) {
        continue;
      }

      let hpChanged = false;
      let manaChanged = false;

      // Regenerar HP si no está al máximo
      if (player.hp < player.maxHp) {
        const hpRegen = calculateHpRegen(player);
        player.hp = Math.min(player.maxHp, player.hp + hpRegen);
        hpChanged = true;
      }

      // Regenerar Mana si no está al máximo
      if (player.mana < player.maxMana) {
        let manaRegen = calculateManaRegen(player);

        // Bonus de meditación
        if (this.meditatingPlayers.has(socketId)) {
          manaRegen *= this.MEDITATION_MANA_MULTIPLIER;
        }

        player.mana = Math.min(player.maxMana, player.mana + manaRegen);
        manaChanged = true;

        // Si el maná está lleno y estaba meditando, detener meditación
        if (player.mana >= player.maxMana && this.meditatingPlayers.has(socketId)) {
          this.stopMeditation(socketId, player, 'full');
        }
      }

      // Notificar al cliente si hubo cambios
      if (hpChanged || manaChanged) {
        const socket = this.io.sockets.sockets.get(socketId);
        if (socket) {
          socket.emit('player:statsUpdated', {
            playerId: socketId,
            hp: player.hp,
            maxHp: player.maxHp,
            mana: player.mana,
            maxMana: player.maxMana,
            hunger: player.hunger,
            thirst: player.thirst
          });
        }
      }
    }
  }

  private processHunger(): void {
    for (const [socketId, player] of this.players) {
      // Reducir hambre
      player.hunger = Math.max(0, player.hunger - GAME_CONSTANTS.HUNGER_DECAY_AMOUNT);

      // Si hambre llega a 0, hacer daño
      if (player.hunger === 0) {
        player.hp = Math.max(1, player.hp - GAME_CONSTANTS.STARVATION_DAMAGE);
        gameLogger.debug(`${player.name} está muriendo de hambre`);
      }

      // Notificar al cliente
      const socket = this.io.sockets.sockets.get(socketId);
      if (socket) {
        socket.emit('player:statsUpdated', {
          playerId: socketId,
          hp: player.hp,
          maxHp: player.maxHp,
          mana: player.mana,
          maxMana: player.maxMana,
          hunger: player.hunger,
          thirst: player.thirst
        });

        // Advertencia si hambre está baja
        if (player.hunger === GAME_CONSTANTS.LOW_HUNGER_THRESHOLD) {
          socket.emit('chat:message', {
            playerId: 'system',
            playerName: 'Sistema',
            text: '¡Tienes hambre! Come algo pronto.',
            timestamp: Date.now(),
            type: 'system'
          });
        }
      }
    }
  }

  private processThirst(): void {
    for (const [socketId, player] of this.players) {
      // Reducir sed
      player.thirst = Math.max(0, player.thirst - GAME_CONSTANTS.THIRST_DECAY_AMOUNT);

      // Si sed llega a 0, hacer daño
      if (player.thirst === 0) {
        player.hp = Math.max(1, player.hp - GAME_CONSTANTS.STARVATION_DAMAGE);
        gameLogger.debug(`${player.name} está muriendo de sed`);
      }

      // Notificar al cliente
      const socket = this.io.sockets.sockets.get(socketId);
      if (socket) {
        socket.emit('player:statsUpdated', {
          playerId: socketId,
          hp: player.hp,
          maxHp: player.maxHp,
          mana: player.mana,
          maxMana: player.maxMana,
          hunger: player.hunger,
          thirst: player.thirst
        });

        // Advertencia si sed está baja
        if (player.thirst === GAME_CONSTANTS.LOW_THIRST_THRESHOLD) {
          socket.emit('chat:message', {
            playerId: 'system',
            playerName: 'Sistema',
            text: '¡Tienes sed! Bebe algo pronto.',
            timestamp: Date.now(),
            type: 'system'
          });
        }
      }
    }
  }

  // ==================== API ENDPOINTS ====================

  private async handleLeaderboardRequest(res: import('http').ServerResponse): Promise<void> {
    try {
      const { getSupabase, isSupabaseConfigured } = await import('./config/supabase.js');

      if (!isSupabaseConfigured()) {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Database not configured' }));
        return;
      }

      const supabase = getSupabase();

      // Get top players by level and kills
      const { data: characters, error } = await supabase
        .from('characters')
        .select('name, level, experience, class, race, kills, deaths, gold, last_login')
        .order('level', { ascending: false })
        .order('kills', { ascending: false })
        .limit(50);

      if (error) {
        serverLogger.error('Leaderboard query error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Database error' }));
        return;
      }

      // Calculate K/D ratio for each player
      const leaderboard = (characters || []).map(c => ({
        name: c.name,
        level: c.level,
        experience: c.experience,
        class: c.class,
        race: c.race,
        kills: c.kills || 0,
        deaths: c.deaths || 0,
        kd: c.deaths > 0 ? ((c.kills || 0) / c.deaths).toFixed(2) : (c.kills || 0).toString(),
        gold: c.gold,
        lastLogin: c.last_login
      }));

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        timestamp: new Date().toISOString(),
        totalPlayers: leaderboard.length,
        onlinePlayers: this.players.size,
        leaderboard
      }));
    } catch (error) {
      serverLogger.error('Leaderboard error:', error);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal server error' }));
    }
  }

  private handleOnlinePlayersRequest(res: import('http').ServerResponse): void {
    const onlinePlayers = Array.from(this.players.values()).map(p => ({
      name: p.name,
      level: p.level,
      class: p.class,
      mapId: p.mapId,
      isCriminal: p.isCriminal,
      kills: p.kills,
      deaths: p.deaths
    }));

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      timestamp: new Date().toISOString(),
      count: onlinePlayers.length,
      players: onlinePlayers
    }));
  }

  // ==================== SERVER ====================

  start(): void {
    // Escuchar en 0.0.0.0 para que Railway/Docker pueda acceder
    this.httpServer.listen(this.PORT, '0.0.0.0', () => {
      serverLogger.info('╔════════════════════════════════════════════╗');
      serverLogger.info('║     ARGENTUM ONLINE - SERVIDOR WEBSOCKET   ║');
      serverLogger.info('╠════════════════════════════════════════════╣');
      serverLogger.info(`║  Puerto: ${this.PORT}                              ║`);
      serverLogger.info(`║  URL: http://localhost:${this.PORT}                ║`);
      serverLogger.info(`║  Auth: ${this.isSupabaseEnabled ? 'HABILITADO' : 'DESHABILITADO (modo guest)'}          ║`);
      serverLogger.info('╚════════════════════════════════════════════╝');

      // Advertencias críticas sobre persistencia
      if (!this.isSupabaseEnabled) {
        serverLogger.warn('');
        serverLogger.warn('⚠️  ═══════════════════════════════════════════════════════════════');
        serverLogger.warn('⚠️  PERSISTENCIA DESHABILITADA - Los datos NO se guardarán');
        serverLogger.warn('⚠️  Para habilitar: configurar SUPABASE_URL y SUPABASE_SERVICE_KEY');
        serverLogger.warn('⚠️  ═══════════════════════════════════════════════════════════════');
        serverLogger.warn('');
      } else {
        serverLogger.info('✓ Persistencia habilitada - datos se guardarán en Supabase');
      }

      this.startAutoSave();
      this.startGameLoops();
    });
  }

  async stop(): Promise<void> {
    serverLogger.info('Deteniendo servidor...');

    this.stopAutoSave();
    this.stopGameLoops();

    // Guardar todos los jugadores antes de cerrar
    await this.saveAllPlayers();

    this.io.close();
    this.httpServer.close();
  }

  getPlayerCount(): number {
    return this.players.size;
  }
}
