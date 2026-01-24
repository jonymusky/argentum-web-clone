import { Server, Socket } from 'socket.io';
import { createServer, Server as HttpServer } from 'http';
import { Player } from './Player.js';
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
  ItemRespawnData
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

  constructor(port: number = 3000) {
    this.PORT = port;
    this.httpServer = createServer();
    this.io = new Server(this.httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      },
      transports: ['websocket', 'polling']
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket: TypedSocket) => {
      console.log(`[Conexión] Socket conectado: ${socket.id}`);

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

      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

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

    // Crear jugador
    const player = new Player(socket.id, trimmedName);
    this.players.set(socket.id, player);

    // Guardar datos en el socket
    socket.data.playerId = socket.id;
    socket.data.playerName = trimmedName;

    console.log(`[Jugador] ${trimmedName} (${socket.id}) se unió al juego`);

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

  private handleDisconnect(socket: TypedSocket): void {
    const player = this.players.get(socket.id);
    if (!player) {
      console.log(`[Desconexión] Socket desconocido: ${socket.id}`);
      return;
    }

    console.log(`[Desconexión] ${player.name} (${socket.id}) se desconectó`);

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

  start(): void {
    this.httpServer.listen(this.PORT, () => {
      console.log('╔════════════════════════════════════════════╗');
      console.log('║     ARGENTUM ONLINE - SERVIDOR WEBSOCKET   ║');
      console.log('╠════════════════════════════════════════════╣');
      console.log(`║  Puerto: ${this.PORT}                              ║`);
      console.log(`║  URL: http://localhost:${this.PORT}                ║`);
      console.log('╚════════════════════════════════════════════╝');
    });
  }

  getPlayerCount(): number {
    return this.players.size;
  }
}
