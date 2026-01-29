import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameConfig';
import {
  MapDefinition,
  MapExit,
  getMapDefinition,
  findExitAtPosition,
  NPCData,
  EnemyData,
  GuardData,
  DecorationData
} from '../config/MapDefinitions';
import { ItemSpawn, getItemDefinition, getItemColor, ItemDefinition } from '../config/ItemDefinitions';
import { SpellDefinition, getSpellDefinition } from '../config/SpellDefinitions';
import { getCreatureSoundType } from '../config/Creatures';
import { CREATURE_SPRITES, getCreatureSpriteConfig } from '../config/CreatureSprites';
import { getXpForLevel, getLevelUpRewards, MAX_LEVEL } from '../config/Experience';
import { socketManager } from '../network/SocketManager';
import { PlayerData, PlayerMovedData, ItemPickedUpData, SpellCastedData, EnemyDamageData, EnemyDeathData, MeleeAttackedData, PlayerHpUpdateData, PlayerStatsUpdateData, ItemRespawnData, PvPAttackedData, CriminalStatusData, PvPDeathData } from '../network/types';
import { AudioManager, initAudioManager, getAudioManager, MAP_MUSIC } from '../audio';
import { gameLogger } from '../utils/Logger';

type Direction = 'north' | 'south' | 'east' | 'west';

interface WorldItem {
  spawn: ItemSpawn;
  sprite: Phaser.GameObjects.Container;
  pickedUp: boolean;
  respawnTimer?: Phaser.Time.TimerEvent;
}

interface RemotePlayer {
  id: string;
  name: string;
  sprite: Phaser.GameObjects.Sprite;
  nameText: Phaser.GameObjects.Text;
  hpBar?: Phaser.GameObjects.Graphics;
  targetX: number;
  targetY: number;
  direction: Direction;
  mapId: number;
  hp: number;
  maxHp: number;
  isCriminal: boolean;
}

interface Entity {
  sprite: Phaser.GameObjects.Sprite;
  nameText: Phaser.GameObjects.Text;
  name: string;
  hp: number;
  maxHp: number;
  isEnemy: boolean;
  isGuard?: boolean;  // Guardia que solo ataca criminales
  dialog?: string;    // Diálogo del guardia
  direction: Direction;
  hpBar?: Phaser.GameObjects.Graphics;
  // Enemy AI properties
  attackDamage?: number;
  minDamage?: number;
  maxDamage?: number;
  attackRange?: number;
  aggroRange?: number;
  speed?: number;
  attackCooldown?: number;
  lastAttackTime?: number;
  originalX?: number;
  originalY?: number;
  // Aggro state - cuando recibe daño persigue sin importar distancia
  isAggro?: boolean;
  aggroTimeout?: number;  // Tiempo hasta que pierde aggro si no ve al jugador
  // Sound
  soundType?: string;
}

interface PlayerState {
  x: number;
  y: number;
  direction: Direction;
  isMoving: boolean;
  currentFrame: number;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  exp: number;
  level: number;
  gold: number;
}

export class GameScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private playerNameText!: Phaser.GameObjects.Text;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private attackKey!: Phaser.Input.Keyboard.Key;
  private spellKey!: Phaser.Input.Keyboard.Key;

  private playerState: PlayerState = {
    x: 400,
    y: 300,
    direction: 'south',
    isMoving: false,
    currentFrame: 0,
    hp: 100,
    maxHp: 100,
    mana: 50,
    maxMana: 50,
    exp: 0,
    level: 1,
    gold: 0
  };

  private readonly PLAYER_SPEED = GAME_CONFIG.PLAYER.SPEED;
  private readonly TILE_SIZE = GAME_CONFIG.TILE_SIZE;
  private readonly MAP_WIDTH = 50;
  private readonly MAP_HEIGHT = 38;

  // Entidades (NPCs y enemigos)
  private entities: Entity[] = [];
  private animationTimer = 0;
  private readonly ANIMATION_SPEED = 150; // ms entre frames

  // Combate
  private isAttacking = false;
  private attackCooldown = 0;
  private readonly ATTACK_COOLDOWN_TIME = 500;
  private damageTexts: Phaser.GameObjects.Text[] = [];

  // Sistema de mapas
  private currentMapId = 1;
  private currentMapDef!: MapDefinition;
  private isTransitioning = false;
  private mapObjects: Phaser.GameObjects.GameObject[] = []; // Objetos del mapa actual
  private inputEnabled = true;
  private enemyTimers: Phaser.Time.TimerEvent[] = []; // Timers de movimiento de enemigos

  // Sistema de items
  private worldItems: WorldItem[] = [];
  private pickupKey!: Phaser.Input.Keyboard.Key;
  private talkKey!: Phaser.Input.Keyboard.Key;

  // Sistema de cofres
  private worldChests: {
    sprite: Phaser.GameObjects.Container;
    x: number;
    y: number;
    isOpen: boolean;
    respawnTime: number;
    respawnTimer?: Phaser.Time.TimerEvent;
  }[] = [];

  // Sistema de colisiones
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;
  private enemyGroup!: Phaser.Physics.Arcade.Group;
  private remotePlayersGroup!: Phaser.Physics.Arcade.Group;

  // Sistema de hechizos
  private selectedSpellId: number | null = null;
  private spellCooldowns: Map<number, number> = new Map();

  // Jugadores remotos (multijugador)
  private remotePlayers: Map<string, RemotePlayer> = new Map();
  private playerName = 'Aventurero';
  private isPlayerCriminal = false;  // Estado criminal del jugador local

  // Sistema de audio
  private audioManager: AudioManager | null = null;

  // Reconnection overlay
  private reconnectOverlay: Phaser.GameObjects.Container | null = null;

  // Sistema de meditación
  private meditateKey!: Phaser.Input.Keyboard.Key;
  private isMeditating = false;
  private meditationAura: Phaser.GameObjects.Graphics | null = null;
  private meditationTimer = 0;
  private readonly MEDITATION_MANA_REGEN = 2; // Mana por segundo mientras medita

  // Sistema de clima
  private weatherParticles: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private currentWeather: 'none' | 'rain' | 'snow' = 'none';
  private weatherOverlay: Phaser.GameObjects.Rectangle | null = null;

  // Sistema de día/noche
  private dayNightOverlay: Phaser.GameObjects.Rectangle | null = null;
  private gameTime = 12; // Hora del juego (0-24)
  private readonly DAY_CYCLE_SPEED = 0.001; // Velocidad del ciclo (1 = 1 hora por segundo real)

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    // Cargar posición inicial del personaje (si viene de persistencia)
    const initialPosition = this.registry.get('initialPosition') as { x: number; y: number; mapId: number } | undefined;
    if (initialPosition) {
      this.playerState.x = initialPosition.x;
      this.playerState.y = initialPosition.y;
      this.currentMapId = initialPosition.mapId;
      // Clear the registry to avoid using it again on scene restart
      this.registry.remove('initialPosition');
    }

    // Cargar stats del servidor (si viene de persistencia)
    const initialStats = this.registry.get('initialStats') as {
      level: number; experience: number; gold: number;
      hp: number; maxHp: number; mana: number; maxMana: number;
      energy: number; maxEnergy: number; hunger: number; thirst: number;
      kills: number; deaths: number;
    } | undefined;
    if (initialStats) {
      this.playerState.level = initialStats.level;
      this.playerState.exp = initialStats.experience;
      this.playerState.gold = initialStats.gold;
      this.playerState.hp = initialStats.hp;
      this.playerState.maxHp = initialStats.maxHp;
      this.playerState.mana = initialStats.mana;
      this.playerState.maxMana = initialStats.maxMana;
      // Store energy, hunger, thirst for UI
      this.registry.set('playerEnergy', initialStats.energy);
      this.registry.set('playerMaxEnergy', initialStats.maxEnergy);
      this.registry.set('playerHunger', initialStats.hunger);
      this.registry.set('playerThirst', initialStats.thirst);
      this.registry.set('playerKills', initialStats.kills);
      this.registry.set('playerDeaths', initialStats.deaths);
      // Clear the registry to avoid using it again on scene restart
      this.registry.remove('initialStats');
    }

    // Cargar definición del mapa inicial
    const mapDef = getMapDefinition(this.currentMapId);
    if (!mapDef) {
      gameLogger.error(`Map ${this.currentMapId} not found!`);
      return;
    }
    this.currentMapDef = mapDef;

    // Inicializar grupos de colisión
    this.obstacles = this.physics.add.staticGroup();
    this.enemyGroup = this.physics.add.group();
    this.remotePlayersGroup = this.physics.add.group();

    // Cargar el mapa
    this.loadMap(this.currentMapId);

    // Crear jugador
    this.createPlayer();

    // Configurar colisiones
    this.setupCollisions();

    // Configurar input
    this.setupInput();

    // Configurar cámara
    this.setupCamera();

    // Lanzar UIScene en paralelo
    this.scene.launch('UIScene');

    // Escuchar cambios de stats desde UIScene (pociones, etc.)
    this.events.on('player:statsFromUI', (data: { hp: number; maxHp: number; mana: number; maxMana: number }) => {
      this.playerState.hp = data.hp;
      this.playerState.maxHp = data.maxHp;
      this.playerState.mana = data.mana;
      this.playerState.maxMana = data.maxMana;
      // Re-emitir para sincronizar con el servidor
      this.emitStats();
    });

    // Configurar multiplayer
    this.setupMultiplayer();

    // Inicializar sistema de audio
    this.audioManager = initAudioManager(this);
    // Intentar reproducir música del mapa inicial (si existe)
    this.audioManager.playMapMusic(this.currentMapId);
    // Iniciar sonidos ambientales del mapa
    this.audioManager.startAmbientSound(this.currentMapId);

    // Exponer test seam
    this.setupTestSeam();

    // Inicializar ciclo día/noche
    this.initDayNightCycle();

    // Emitir posición y stats iniciales
    this.events.emit('player:position', { x: this.player.x, y: this.player.y });
    this.emitStats();
    this.events.emit('map:changed', {
      mapId: this.currentMapId,
      mapName: this.currentMapDef.displayName
    });

    // Re-emitir stats después de que UIScene esté lista (fix timing issue)
    this.time.delayedCall(100, () => {
      this.emitStats();
    });

    // Mensaje de bienvenida
    this.time.delayedCall(500, () => {
      this.events.emit('chat:message', {
        text: `¡Bienvenido ${this.playerName}!`,
        color: '#ffd700'
      });
      this.events.emit('chat:message', {
        text: 'Usa WASD o flechas para moverte.',
        color: '#00ff00'
      });
      this.events.emit('chat:message', {
        text: 'G recoger, T hablar, SPACE atacar, E hechizo, M meditar.',
        color: '#00ff00'
      });
      this.events.emit('chat:message', {
        text: 'ENTER para chatear.',
        color: '#00ff00'
      });
    });
  }

  private setupMultiplayer(): void {
    gameLogger.debug('Setting up multiplayer...');

    // Obtener nombre del jugador del registry
    const registryName = this.registry.get('playerName');
    if (registryName) {
      this.playerName = registryName;
      this.playerNameText.setText(this.playerName);
    }

    // Cargar jugadores iniciales que ya estaban conectados
    const initialPlayers = this.registry.get('initialPlayers') as PlayerData[] | undefined;
    gameLogger.debug('Initial players:', initialPlayers?.length || 0);

    if (initialPlayers && initialPlayers.length > 0) {
      initialPlayers.forEach(player => {
        this.spawnRemotePlayer(player);
      });
    }

    // Configurar eventos del socket
    socketManager.onPlayerJoined((player: PlayerData) => {
      gameLogger.debug('Player joined:', player.name);
      this.spawnRemotePlayer(player);
      this.events.emit('chat:message', {
        text: `${player.name} se ha conectado`,
        color: '#00ffff'
      });
    });

    socketManager.onPlayerLeft((playerId: string) => {
      this.removeRemotePlayer(playerId);
    });

    socketManager.onPlayerMoved((data: PlayerMovedData) => {
      this.updateRemotePlayerPosition(data);
    });

    // Manejar items recogidos por otros jugadores
    socketManager.onItemPickedUp((data: ItemPickedUpData) => {
      // Solo procesar si estamos en el mismo mapa
      if (data.mapId !== this.currentMapId) return;

      // Buscar y eliminar el item en esa posición
      const worldItem = this.worldItems.find(item =>
        !item.pickedUp &&
        item.spawn.x === data.x &&
        item.spawn.y === data.y
      );

      if (worldItem) {
        worldItem.pickedUp = true;
        // Animación de recogida
        this.tweens.add({
          targets: worldItem.sprite,
          y: worldItem.sprite.y - 30,
          alpha: 0,
          scaleX: 0.5,
          scaleY: 0.5,
          duration: 200,
          ease: 'Power2',
          onComplete: () => {
            worldItem.sprite.destroy();
          }
        });
      }
    });

    // Manejar hechizos de otros jugadores
    socketManager.onSpellCasted((data: SpellCastedData) => {
      if (data.mapId !== this.currentMapId) return;
      this.renderRemoteSpell(data);
    });

    // Manejar daño a enemigos por otros jugadores
    socketManager.onEnemyDamaged((data: EnemyDamageData) => {
      if (data.mapId !== this.currentMapId) return;
      this.applyRemoteEnemyDamage(data);
    });

    // Manejar muerte de enemigos por otros jugadores
    socketManager.onEnemyDied((data: EnemyDeathData) => {
      if (data.mapId !== this.currentMapId) return;
      this.applyRemoteEnemyDeath(data);
    });

    // Manejar ataques melee de otros jugadores
    socketManager.onMeleeAttacked((data: MeleeAttackedData) => {
      if (data.mapId !== this.currentMapId) return;
      this.renderRemoteMeleeAttack(data);
    });

    // Manejar actualización de HP de otros jugadores
    socketManager.onPlayerHpUpdated((data: PlayerHpUpdateData) => {
      if (data.mapId !== this.currentMapId) return;
      this.updateRemotePlayerHp(data);
    });

    // Manejar actualización de stats del jugador local (regeneración, hambre, sed)
    socketManager.onPlayerStatsUpdated((data: PlayerStatsUpdateData) => {
      this.handleStatsUpdate(data);
    });

    // Manejar respawn de items
    socketManager.onItemRespawned((data: ItemRespawnData) => {
      if (data.mapId !== this.currentMapId) return;
      this.spawnRemoteItem(data);
    });

    // ==================== PvP HANDLERS ====================

    // Manejar ataque PvP recibido
    socketManager.onPvPAttacked((data: PvPAttackedData) => {
      if (data.mapId !== this.currentMapId) return;
      this.handlePvPAttacked(data);
    });

    // Manejar cambio de estado criminal
    socketManager.onPvPCriminalStatus((data: CriminalStatusData) => {
      this.handleCriminalStatusChange(data);
    });

    // Manejar muerte PvP
    socketManager.onPvPDeath((data: PvPDeathData) => {
      if (data.mapId !== this.currentMapId) return;
      this.handlePvPDeath(data);
    });

    // Manejar meditación (audio)
    socketManager.onPlayerMeditating((data) => {
      // Solo procesar si es nuestro jugador
      if (data.playerId === socketManager.getPlayerId()) {
        if (data.isMeditating) {
          this.audioManager?.startMeditationSound();
        } else {
          this.audioManager?.stopMeditationSound();
        }
      }
    });

    // Manejar ganancia de XP
    socketManager.onXPGained((data) => {
      // Update local player state
      this.playerState.exp = data.totalExperience;
      this.playerState.level = data.level;

      // Show XP gain message
      this.events.emit('chat:message', {
        text: `+${data.amount} XP`,
        color: '#44ff44'
      });

      // If leveled up, play sound and show message
      if (data.leveledUp) {
        this.audioManager?.playActionSound('levelUp');
        this.events.emit('chat:message', {
          text: `¡Subiste al nivel ${data.level}!`,
          color: '#ffd700'
        });
      }
    });

    // Manejar level up de otros jugadores
    socketManager.onLevelUp((data) => {
      // Don't show for self (already handled in onXPGained)
      if (data.playerId !== socketManager.getPlayerId()) {
        this.events.emit('chat:message', {
          text: `¡${data.playerName} subió al nivel ${data.newLevel}!`,
          color: '#ffd700'
        });
      }
    });

    // Manejar desconexión
    socketManager.onDisconnected(() => {
      this.events.emit('chat:message', {
        text: 'Desconectado del servidor',
        color: '#ff4444'
      });
      this.showReconnectOverlay('Desconectado del servidor...');
    });

    // Manejar reconexión en progreso
    socketManager.onReconnecting((attempt, maxAttempts) => {
      this.updateReconnectOverlay(`Reconectando... (${attempt}/${maxAttempts})`);
    });

    // Manejar reconexión exitosa
    socketManager.onReconnected(() => {
      this.hideReconnectOverlay();
      this.events.emit('chat:message', {
        text: 'Reconectado al servidor',
        color: '#00ff00'
      });
    });

    // Manejar fallo de reconexión
    socketManager.onReconnectFailed(() => {
      this.updateReconnectOverlay('No se pudo reconectar.\nRecarga la página para reintentar.', true);
    });
  }

  private showReconnectOverlay(message: string): void {
    if (this.reconnectOverlay) {
      this.reconnectOverlay.destroy();
    }

    const { width, height } = this.cameras.main;
    this.reconnectOverlay = this.add.container(0, 0);
    this.reconnectOverlay.setScrollFactor(0);
    this.reconnectOverlay.setDepth(1000);

    // Semi-transparent background
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
    this.reconnectOverlay.add(bg);

    // Box background
    const box = this.add.rectangle(width / 2, height / 2, 400, 150, 0x1a1a2e, 1);
    box.setStrokeStyle(2, 0xffd700);
    this.reconnectOverlay.add(box);

    // Message text
    const text = this.add.text(width / 2, height / 2 - 20, message, {
      fontSize: '18px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);
    text.setName('reconnect-text');
    this.reconnectOverlay.add(text);

    // Spinner animation (simple dots)
    const spinner = this.add.text(width / 2, height / 2 + 30, '...', {
      fontSize: '24px',
      color: '#ffd700'
    }).setOrigin(0.5);
    spinner.setName('reconnect-spinner');
    this.reconnectOverlay.add(spinner);

    // Animate spinner
    this.tweens.add({
      targets: spinner,
      alpha: { from: 1, to: 0.3 },
      duration: 500,
      yoyo: true,
      repeat: -1
    });
  }

  private updateReconnectOverlay(message: string, isFinal: boolean = false): void {
    if (!this.reconnectOverlay) {
      this.showReconnectOverlay(message);
      return;
    }

    const text = this.reconnectOverlay.getByName('reconnect-text') as Phaser.GameObjects.Text;
    if (text) {
      text.setText(message);
    }

    if (isFinal) {
      const spinner = this.reconnectOverlay.getByName('reconnect-spinner') as Phaser.GameObjects.Text;
      if (spinner) {
        spinner.setVisible(false);
      }
    }
  }

  private hideReconnectOverlay(): void {
    if (this.reconnectOverlay) {
      this.reconnectOverlay.destroy();
      this.reconnectOverlay = null;
    }
  }

  private spawnRemotePlayer(playerData: PlayerData): void {
    gameLogger.debug('Spawning remote player:', playerData.name);

    if (this.remotePlayers.has(playerData.id)) {
      gameLogger.debug('Player already exists, skipping');
      return;
    }

    const textureKey = this.textures.exists('player') ? 'player' : 'player-south-0';
    const sprite = this.add.sprite(playerData.x, playerData.y, textureKey);
    sprite.setScale(1.5);
    sprite.setDepth(14);
    sprite.setTint(0xaaaaff); // Tinte azulado para distinguir

    // Agregar física para colisión
    this.physics.add.existing(sprite);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(20, 35);
    body.setImmovable(true); // Los jugadores remotos no se mueven por colisión local
    this.remotePlayersGroup.add(sprite);

    // Color based on criminal status: red for criminals, cyan for innocents
    const nameColor = playerData.isCriminal ? '#ff4444' : '#66ddff';
    const nameText = this.add.text(playerData.x, playerData.y - 40, playerData.name, {
      fontFamily: 'Georgia, serif',
      fontSize: '11px',
      color: nameColor,
      stroke: '#000000',
      strokeThickness: 3
    });
    nameText.setOrigin(0.5);
    nameText.setDepth(15);

    // Barra de HP del jugador remoto
    const hpBar = this.add.graphics();
    this.updateRemotePlayerHpBar(hpBar, playerData.x, playerData.y, 100, 100);
    hpBar.setDepth(16);

    // Determinar si el jugador está en el mismo mapa
    const isOnSameMap = playerData.mapId === this.currentMapId;
    sprite.setVisible(isOnSameMap);
    nameText.setVisible(isOnSameMap);
    hpBar.setVisible(isOnSameMap);

    const remotePlayer: RemotePlayer = {
      id: playerData.id,
      name: playerData.name,
      sprite,
      nameText,
      hpBar,
      targetX: playerData.x,
      targetY: playerData.y,
      direction: playerData.direction,
      mapId: playerData.mapId,
      hp: playerData.hp || 100,
      maxHp: playerData.maxHp || 100,
      isCriminal: playerData.isCriminal || false
    };

    this.remotePlayers.set(playerData.id, remotePlayer);
  }

  private removeRemotePlayer(playerId: string): void {
    const remotePlayer = this.remotePlayers.get(playerId);
    if (!remotePlayer) return;

    this.events.emit('chat:message', {
      text: `${remotePlayer.name} se ha desconectado`,
      color: '#ff8800'
    });

    remotePlayer.sprite.destroy();
    remotePlayer.nameText.destroy();
    remotePlayer.hpBar?.destroy();
    this.remotePlayers.delete(playerId);
  }

  private updateRemotePlayersVisibility(): void {
    // Actualizar visibilidad de todos los jugadores remotos basado en el mapa actual
    this.remotePlayers.forEach(rp => {
      const isOnSameMap = rp.mapId === this.currentMapId;
      rp.sprite.setVisible(isOnSameMap);
      rp.nameText.setVisible(isOnSameMap);
      rp.hpBar?.setVisible(isOnSameMap);
    });
  }

  private updateRemotePlayerHpBar(graphics: Phaser.GameObjects.Graphics, x: number, y: number, hp: number, maxHp: number): void {
    this.drawHpBar(graphics, x, y, hp, maxHp);
  }

  private drawHpBar(graphics: Phaser.GameObjects.Graphics, x: number, y: number, hp: number, maxHp: number): void {
    graphics.clear();
    const barWidth = 44;
    const barHeight = 8;
    const barY = y - 52;
    const barX = x - barWidth / 2;

    // Borde exterior medieval - bronce oscuro
    graphics.lineStyle(2, 0x5a4a38);
    graphics.strokeRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);

    // Fondo interior oscuro
    graphics.fillStyle(0x1a1510, 0.95);
    graphics.fillRect(barX, barY, barWidth, barHeight);

    // Vida con gradiente según porcentaje
    const hpPercent = hp / maxHp;
    let hpColor: number;
    let hpColorDark: number;
    if (hpPercent > 0.5) {
      hpColor = 0x44cc44;
      hpColorDark = 0x228822;
    } else if (hpPercent > 0.25) {
      hpColor = 0xddcc44;
      hpColorDark = 0xaa8822;
    } else {
      hpColor = 0xcc4444;
      hpColorDark = 0x882222;
    }

    const fillWidth = barWidth * hpPercent;
    if (fillWidth > 0) {
      // Parte superior más clara
      graphics.fillStyle(hpColor, 1);
      graphics.fillRect(barX, barY, fillWidth, barHeight / 2);
      // Parte inferior más oscura (efecto bisel)
      graphics.fillStyle(hpColorDark, 1);
      graphics.fillRect(barX, barY + barHeight / 2, fillWidth, barHeight / 2);

      // Brillo superior sutil
      graphics.fillStyle(0xffffff, 0.2);
      graphics.fillRect(barX + 1, barY + 1, fillWidth - 2, 2);
    }

    // Borde interior decorativo
    graphics.lineStyle(1, 0x8a6a3a);
    graphics.strokeRect(barX, barY, barWidth, barHeight);

    // Esquinas decorativas pequeñas
    const cornerSize = 3;
    graphics.fillStyle(0x8a6a3a, 1);
    graphics.fillRect(barX - 2, barY - 2, cornerSize, cornerSize);
    graphics.fillRect(barX + barWidth - 1, barY - 2, cornerSize, cornerSize);
    graphics.fillRect(barX - 2, barY + barHeight - 1, cornerSize, cornerSize);
    graphics.fillRect(barX + barWidth - 1, barY + barHeight - 1, cornerSize, cornerSize);
  }

  private renderRemoteMeleeAttack(data: MeleeAttackedData): void {
    const remotePlayer = this.remotePlayers.get(data.playerId);
    if (!remotePlayer) return;

    // Efecto visual de ataque (tinte rojo momentáneo)
    remotePlayer.sprite.setTint(0xffaaaa);
    this.time.delayedCall(100, () => {
      if (remotePlayer.sprite.active) {
        remotePlayer.sprite.setTint(0xaaaaff); // Volver al tinte azulado
      }
    });

    // Efecto de slash en la dirección del ataque
    const attackRange = 50;
    let effectX = data.x;
    let effectY = data.y;

    switch (data.direction) {
      case 'north': effectY -= attackRange; break;
      case 'south': effectY += attackRange; break;
      case 'east': effectX += attackRange; break;
      case 'west': effectX -= attackRange; break;
    }

    // Crear efecto visual de ataque
    const slash = this.add.circle(effectX, effectY, 20, 0xffffff, 0.6);
    slash.setDepth(20);
    this.tweens.add({
      targets: slash,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 150,
      onComplete: () => slash.destroy()
    });
  }

  private updateRemotePlayerHp(data: PlayerHpUpdateData): void {
    const remotePlayer = this.remotePlayers.get(data.playerId);
    if (!remotePlayer) return;

    remotePlayer.hp = data.hp;
    remotePlayer.maxHp = data.maxHp;

    if (remotePlayer.hpBar) {
      this.updateRemotePlayerHpBar(remotePlayer.hpBar, remotePlayer.sprite.x, remotePlayer.sprite.y, data.hp, data.maxHp);
    }
  }

  private spawnRemoteItem(data: ItemRespawnData): void {
    // Verificar si el item ya existe
    const existingItem = this.worldItems.find(item =>
      item.spawn.x === data.x && item.spawn.y === data.y && !item.pickedUp
    );
    if (existingItem) return;

    // Crear el item
    const spawn = {
      itemId: data.itemId,
      x: data.x,
      y: data.y,
      quantity: data.quantity,
      respawnTime: 30000
    };

    this.spawnWorldItem(spawn);
  }

  private renderRemoteSpell(data: SpellCastedData): void {
    const spell = getSpellDefinition(data.spellId);
    if (!spell) return;

    // Si es hechizo de curación propio, solo mostrar efecto visual
    if (spell.type === 'heal' && spell.targetType === 'self') {
      const healEffect = this.add.circle(data.fromX, data.fromY, 30, spell.effectColor, 0.5);
      healEffect.setDepth(20);
      this.tweens.add({
        targets: healEffect,
        scaleX: 2,
        scaleY: 2,
        alpha: 0,
        duration: 500,
        onComplete: () => healEffect.destroy()
      });
      return;
    }

    // Si es instantáneo (sin proyectil)
    if (!spell.projectileSpeed || spell.projectileSpeed === 0) {
      const impactEffect = this.add.circle(data.targetX, data.targetY, spell.radius || 30, spell.effectColor, 0.6);
      impactEffect.setDepth(20);
      this.tweens.add({
        targets: impactEffect,
        scaleX: 1.5,
        scaleY: 1.5,
        alpha: 0,
        duration: 400,
        onComplete: () => impactEffect.destroy()
      });
      return;
    }

    // Crear proyectil
    const projectile = this.add.circle(data.fromX, data.fromY, 10, spell.effectColor);
    projectile.setDepth(20);
    const glow = this.add.circle(data.fromX, data.fromY, 15, spell.effectColor, 0.4);
    glow.setDepth(19);

    const distance = Phaser.Math.Distance.Between(data.fromX, data.fromY, data.targetX, data.targetY);
    const duration = (distance / (spell.projectileSpeed || 300)) * 1000;

    this.tweens.add({
      targets: [projectile, glow],
      x: data.targetX,
      y: data.targetY,
      duration,
      ease: 'Linear',
      onComplete: () => {
        const impact = this.add.circle(data.targetX, data.targetY, spell.radius || 20, spell.effectColor, 0.7);
        impact.setDepth(20);
        this.tweens.add({
          targets: impact,
          scaleX: 2,
          scaleY: 2,
          alpha: 0,
          duration: 300,
          onComplete: () => impact.destroy()
        });
        projectile.destroy();
        glow.destroy();
      }
    });
  }

  private applyRemoteEnemyDamage(data: EnemyDamageData): void {
    const entity = this.entities[data.enemyIndex];
    if (!entity || !entity.isEnemy || entity.hp <= 0) return;

    // Actualizar HP del enemigo
    entity.hp = data.newHp;

    // Mostrar daño flotante
    this.showDamageText(entity.sprite.x, entity.sprite.y, data.damage);

    // Efecto visual de daño
    entity.sprite.setTint(0xff0000);
    this.time.delayedCall(100, () => {
      if (entity.sprite.active) {
        entity.sprite.clearTint();
      }
    });

    // Actualizar barra de vida
    if (entity.hpBar) {
      this.updateEnemyHpBar(entity.hpBar, entity.sprite.x, entity.sprite.y, Math.max(0, entity.hp), entity.maxHp);
    }
  }

  private applyRemoteEnemyDeath(data: EnemyDeathData): void {
    const entity = this.entities[data.enemyIndex];
    if (!entity || !entity.isEnemy) return;

    // Marcar como muerto
    entity.hp = 0;

    // Mensaje en chat
    this.events.emit('chat:message', {
      text: `${data.killerName} derrotó a ${entity.name}`,
      color: '#ffff00'
    });

    // Animación de muerte
    entity.sprite.setTint(0x888888);
    entity.nameText.destroy();
    entity.hpBar?.destroy();

    this.tweens.add({
      targets: entity.sprite,
      alpha: 0,
      y: entity.sprite.y + 20,
      duration: 500,
      onComplete: () => {
        entity.sprite.destroy();
      }
    });

    // Respawn después de un tiempo
    this.time.delayedCall(10000, () => {
      this.respawnEnemy(entity);
    });
  }

  private updateRemotePlayerPosition(data: PlayerMovedData): void {
    const remotePlayer = this.remotePlayers.get(data.id);
    if (!remotePlayer) return;

    remotePlayer.targetX = data.x;
    remotePlayer.targetY = data.y;
    remotePlayer.direction = data.direction;

    // Actualizar mapId y visibilidad si cambió de mapa
    if (data.mapId !== remotePlayer.mapId) {
      remotePlayer.mapId = data.mapId;
      const isOnSameMap = data.mapId === this.currentMapId;
      remotePlayer.sprite.setVisible(isOnSameMap);
      remotePlayer.nameText.setVisible(isOnSameMap);
    }

    // Actualizar textura según dirección
    const textureKey = `player-${data.direction}-0`;
    if (this.textures.exists(textureKey)) {
      remotePlayer.sprite.setTexture(textureKey);
    }
  }

  private loadMap(mapId: number): void {
    const mapDef = getMapDefinition(mapId);
    if (!mapDef) {
      gameLogger.error(`Map ${mapId} not found!`);
      return;
    }

    this.currentMapId = mapId;
    this.currentMapDef = mapDef;

    // Actualizar dimensiones del mapa
    (this as any).MAP_WIDTH = mapDef.width;
    (this as any).MAP_HEIGHT = mapDef.height;

    // Crear tiles del mapa
    this.createTileMap();

    // Crear decoraciones
    this.createDecorationsFromDefinition(mapDef.decorations);

    // Crear NPCs
    this.createNPCsFromDefinition(mapDef.npcs);

    // Crear enemigos
    this.createEnemiesFromDefinition(mapDef.enemies);

    // Crear guardias (solo atacan criminales)
    if (mapDef.guards) {
      this.createGuardsFromDefinition(mapDef.guards);
    }

    // Actualizar clima del mapa
    this.updateWeather();

    // Crear items del mapa
    this.createItemsFromDefinition(mapDef.items || []);

    // Actualizar límites del mundo
    this.physics.world.setBounds(
      this.TILE_SIZE * mapDef.waterBorderWidth,
      this.TILE_SIZE * mapDef.waterBorderWidth,
      (mapDef.width - mapDef.waterBorderWidth * 2) * this.TILE_SIZE,
      (mapDef.height - mapDef.waterBorderWidth * 2) * this.TILE_SIZE
    );

    // Actualizar límites de cámara
    this.cameras.main.setBounds(
      0,
      0,
      mapDef.width * this.TILE_SIZE,
      mapDef.height * this.TILE_SIZE
    );
  }

  private cleanupCurrentMap(): void {
    // Destruir todos los objetos del mapa actual
    this.mapObjects.forEach(obj => {
      if (obj && obj.active) {
        obj.destroy();
      }
    });
    this.mapObjects = [];

    // Limpiar entidades (NPCs y enemigos)
    this.entities.forEach(entity => {
      if (entity.sprite && entity.sprite.active) {
        entity.sprite.destroy();
      }
      if (entity.nameText && entity.nameText.active) {
        entity.nameText.destroy();
      }
      if (entity.hpBar) {
        entity.hpBar.destroy();
      }
    });
    this.entities = [];

    // Limpiar timers de enemigos
    this.enemyTimers.forEach(timer => timer.destroy());
    this.enemyTimers = [];

    // Limpiar textos de daño
    this.damageTexts.forEach(text => {
      if (text.active) text.destroy();
    });
    this.damageTexts = [];

    // Limpiar items del mundo
    this.worldItems.forEach(item => {
      if (item.sprite && item.sprite.active) {
        item.sprite.destroy();
      }
      if (item.respawnTimer) {
        item.respawnTimer.destroy();
      }
    });
    this.worldItems = [];

    // Limpiar cofres
    this.worldChests.forEach(chest => {
      if (chest.sprite && chest.sprite.active) {
        chest.sprite.destroy();
      }
      if (chest.respawnTimer) {
        chest.respawnTimer.destroy();
      }
    });
    this.worldChests = [];

    // Limpiar clima
    this.clearWeather();

    // Limpiar grupos de física
    this.obstacles.clear(true, true);
    this.enemyGroup.clear(true, true);
  }

  private changeMap(exit: MapExit): void {
    if (this.isTransitioning) return;

    this.isTransitioning = true;
    this.inputEnabled = false;

    // Detener movimiento del jugador
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0);

    // Fade out
    this.cameras.main.fadeOut(300, 0, 0, 0);

    this.cameras.main.once('camerafadeoutcomplete', () => {
      // Limpiar mapa actual
      this.cleanupCurrentMap();

      // Cargar nuevo mapa
      this.loadMap(exit.destinationMapId);

      // Posicionar jugador en la nueva posición
      const spawnX = exit.spawnPosition.x * this.TILE_SIZE;
      const spawnY = exit.spawnPosition.y * this.TILE_SIZE;
      this.player.setPosition(spawnX, spawnY);
      this.playerState.x = spawnX;
      this.playerState.y = spawnY;

      // Actualizar nombre del jugador posición
      this.playerNameText.setPosition(this.player.x, this.player.y - 40);

      // Emitir evento de cambio de mapa
      this.events.emit('map:changed', {
        mapId: this.currentMapId,
        mapName: this.currentMapDef.displayName
      });

      // Emitir posición actualizada
      this.events.emit('player:position', { x: this.player.x, y: this.player.y });

      // Actualizar visibilidad de jugadores remotos basado en el nuevo mapa
      this.updateRemotePlayersVisibility();

      // Mensaje de llegada
      this.events.emit('chat:message', {
        text: `Has llegado a ${this.currentMapDef.displayName}`,
        color: '#00ffff'
      });

      // Cambiar música y sonidos ambientales
      if (this.audioManager) {
        this.audioManager.playMapMusic(this.currentMapId);
        this.audioManager.startAmbientSound(this.currentMapId);
      }

      // Fade in
      this.cameras.main.fadeIn(300, 0, 0, 0);

      this.cameras.main.once('camerafadeincomplete', () => {
        this.isTransitioning = false;
        this.inputEnabled = true;
      });
    });
  }

  private checkMapExit(): void {
    if (this.isTransitioning || !this.currentMapDef) return;

    const tileX = Math.floor(this.player.x / this.TILE_SIZE);
    const tileY = Math.floor(this.player.y / this.TILE_SIZE);

    const exit = findExitAtPosition(this.currentMapDef, tileX, tileY);
    if (exit) {
      // Verificar que el mapa destino existe
      const destMap = getMapDefinition(exit.destinationMapId);
      if (destMap) {
        this.changeMap(exit);
      } else {
        // Mapa no implementado aún
        this.events.emit('chat:message', {
          text: 'No puedes ir por ahí todavía...',
          color: '#ff8800'
        });
        // Empujar al jugador hacia atrás
        const body = this.player.body as Phaser.Physics.Arcade.Body;
        switch (exit.direction) {
          case 'north': body.setVelocityY(100); break;
          case 'south': body.setVelocityY(-100); break;
          case 'east': body.setVelocityX(-100); break;
          case 'west': body.setVelocityX(100); break;
        }
      }
    }
  }

  private createTileMap(): void {
    const mapDef = this.currentMapDef;
    const mapWidth = mapDef.width;
    const mapHeight = mapDef.height;
    const borderWidth = mapDef.waterBorderWidth;
    const floorType = mapDef.floorType || 'grass';

    // Usar tiles texturizados
    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        const worldX = x * this.TILE_SIZE;
        const worldY = y * this.TILE_SIZE;

        const isEdge = x < borderWidth || x >= mapWidth - borderWidth ||
                       y < borderWidth || y >= mapHeight - borderWidth;
        const isPath = this.isTileOnPath(x, y, mapDef.paths);

        let textureKey: string;

        if (isEdge) {
          // Bordes: agua normal, lava para mazmorras, hielo para nieve
          if (floorType === 'dungeon') {
            textureKey = 'tile-dungeon-0'; // Piedra oscura en los bordes
          } else {
            textureKey = 'tile-water';
          }
        } else if (isPath) {
          // Caminos según tipo de suelo
          if (floorType === 'dungeon') {
            textureKey = 'tile-dungeon-path';
          } else if (floorType === 'snow') {
            textureKey = 'tile-snow-path';
          } else {
            textureKey = 'tile-path';
          }
        } else {
          // Variación aleatoria según tipo de suelo
          const tileVariant = Math.floor(Math.random() * 4);
          if (floorType === 'dungeon') {
            textureKey = `tile-dungeon-${tileVariant}`;
          } else if (floorType === 'snow') {
            textureKey = `tile-snow-${tileVariant}`;
          } else {
            textureKey = `tile-grass-${tileVariant}`;
          }
        }

        let tile: Phaser.GameObjects.GameObject;

        if (this.textures.exists(textureKey)) {
          const sprite = this.add.sprite(worldX, worldY, textureKey);
          sprite.setOrigin(0);
          sprite.setDepth(-1);
          tile = sprite;
        } else {
          // Fallback a rectángulo con colores según tipo de suelo
          let color: number;
          if (isEdge) {
            if (floorType === 'dungeon') color = 0x1a1a22;
            else color = 0x1a4a8a;
          } else if (isPath) {
            if (floorType === 'dungeon') color = 0x3a3a45;
            else if (floorType === 'snow') color = 0xc8c8d8;
            else color = 0x8b7355;
          } else {
            if (floorType === 'dungeon') color = 0x2a2a32;
            else if (floorType === 'snow') color = 0xe8e8f0;
            else color = 0x3d5a3d;
          }

          const rect = this.add.rectangle(worldX, worldY, this.TILE_SIZE, this.TILE_SIZE, color);
          rect.setOrigin(0);
          rect.setDepth(-1);
          tile = rect;
        }

        this.mapObjects.push(tile);
      }
    }
  }

  private isTileOnPath(x: number, y: number, paths: MapDefinition['paths']): boolean {
    for (const path of paths) {
      if (path.orientation === 'horizontal') {
        // Camino horizontal: y fijo
        if (y >= path.fixed && y < path.fixed + path.width &&
            x >= path.start && x <= path.end) {
          return true;
        }
      } else {
        // Camino vertical: x fijo
        if (x >= path.fixed && x < path.fixed + path.width &&
            y >= path.start && y <= path.end) {
          return true;
        }
      }
    }
    return false;
  }

  private createDecorationsFromDefinition(decorations: DecorationData[]): void {
    decorations.forEach(dec => {
      const worldX = dec.x * this.TILE_SIZE;
      const worldY = dec.y * this.TILE_SIZE;

      switch (dec.type) {
        case 'fountain':
          this.createFountain(worldX, worldY);
          break;
        case 'tree':
          this.createTree(worldX, worldY);
          break;
        case 'building':
          if (dec.name && dec.color !== undefined) {
            this.createBuilding(worldX, worldY, dec.name, dec.color);
          }
          break;
        case 'chest':
          this.createChest(worldX, worldY);
          break;
      }
    });
  }

  private createFountain(x: number, y: number): void {
    // Use procedural fountain (working version)
    // TODO: Add Argentum sprite fountain once frame dimensions are properly analyzed

    // Base de piedra
    const base = this.add.ellipse(x, y, 96, 64, 0x5a5a6a);
    base.setStrokeStyle(3, 0x3a3a5a);
    base.setDepth(0);
    this.mapObjects.push(base);

    // Colisión de la fuente
    const collider = this.add.rectangle(x, y, 90, 60);
    this.physics.add.existing(collider, true);
    this.obstacles.add(collider);
    this.mapObjects.push(collider);

    // Agua animada
    const water = this.add.ellipse(x, y - 5, 80, 50, 0x3a7aaa);
    water.setDepth(1);
    this.mapObjects.push(water);

    // Centro de la fuente
    const center = this.add.ellipse(x, y - 10, 24, 16, 0x6a6a7a);
    center.setStrokeStyle(2, 0x4a4a6a);
    center.setDepth(2);
    this.mapObjects.push(center);

    // Animación del agua
    this.tweens.add({
      targets: water,
      scaleX: 1.05,
      scaleY: 1.02,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Gotas de agua animadas
    for (let i = 0; i < 5; i++) {
      const drop = this.add.circle(
        x + (Math.random() - 0.5) * 40,
        y - 20,
        3,
        0x6abaff
      );
      drop.setDepth(3);
      drop.setAlpha(0.7);
      this.mapObjects.push(drop);

      this.tweens.add({
        targets: drop,
        y: y + 10,
        alpha: 0,
        duration: 1000 + Math.random() * 500,
        repeat: -1,
        delay: Math.random() * 500
      });
    }
  }

  private createTree(x: number, y: number): void {
    // Sombra del árbol
    const shadow = this.add.ellipse(x + 16, y + 40, 40, 20, 0x000000, 0.25);
    shadow.setDepth(4);
    this.mapObjects.push(shadow);

    // Tronco con textura
    const trunkDark = this.add.rectangle(x + 14, y + 28, 16, 28, 0x4a2a1a);
    trunkDark.setDepth(5);
    this.mapObjects.push(trunkDark);

    const trunk = this.add.rectangle(x + 16, y + 28, 12, 26, 0x5a3a2a);
    trunk.setDepth(5);
    this.mapObjects.push(trunk);

    // Detalle del tronco (líneas de corteza)
    const trunkDetail = this.add.rectangle(x + 18, y + 28, 2, 24, 0x6a4a3a);
    trunkDetail.setDepth(5);
    this.mapObjects.push(trunkDetail);

    // Copa principal (múltiples círculos con variaciones)
    const foliage1 = this.add.circle(x + 16, y - 4, 24, 0x2a5a2a);
    foliage1.setStrokeStyle(2, 0x1a4a1a);

    const foliage2 = this.add.circle(x + 4, y + 8, 18, 0x3a6a3a);
    foliage2.setStrokeStyle(1, 0x2a5a2a);

    const foliage3 = this.add.circle(x + 28, y + 8, 18, 0x3a6a3a);
    foliage3.setStrokeStyle(1, 0x2a5a2a);

    const foliage4 = this.add.circle(x + 16, y + 6, 16, 0x4a7a4a);

    // Highlights en el follaje
    const highlight1 = this.add.circle(x + 12, y - 8, 8, 0x5a8a5a);
    highlight1.setAlpha(0.6);

    const highlight2 = this.add.circle(x + 24, y + 2, 6, 0x5a8a5a);
    highlight2.setAlpha(0.5);

    const allFoliage = [foliage1, foliage2, foliage3, foliage4, highlight1, highlight2];
    allFoliage.forEach(f => {
      f.setDepth(6);
      this.mapObjects.push(f);
    });

    // Colisión del árbol (zona del tronco)
    const collider = this.add.rectangle(x + 16, y + 20, 24, 40);
    this.physics.add.existing(collider, true); // true = static
    this.obstacles.add(collider);
    this.mapObjects.push(collider);

    // Animación de balanceo suave
    const baseDelay = Math.random() * 1000;
    this.tweens.add({
      targets: allFoliage,
      x: '+=4',
      duration: 2500 + Math.random() * 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: baseDelay
    });

    // Animación de sombra sincronizada
    this.tweens.add({
      targets: shadow,
      x: '+=2',
      scaleX: 1.05,
      duration: 2500 + Math.random() * 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: baseDelay
    });
  }

  private createBuilding(x: number, y: number, name: string, color: number): void {
    // Create a more medieval-style building with stone texture
    const graphics = this.add.graphics();

    // Shadow
    graphics.fillStyle(0x000000, 0.3);
    graphics.fillEllipse(x, y + 50, 120, 40);

    // Stone wall base colors
    const stoneColor = 0x8a8a8a;
    const stoneDark = 0x6a6a6a;

    // Main building structure (stone walls)
    graphics.fillStyle(stoneColor);
    graphics.fillRect(x - 50, y - 40, 100, 90);

    // Stone pattern (horizontal lines)
    graphics.lineStyle(1, stoneDark);
    for (let i = 0; i < 6; i++) {
      graphics.lineBetween(x - 50, y - 35 + i * 15, x + 50, y - 35 + i * 15);
    }
    // Vertical stone lines (staggered)
    for (let row = 0; row < 6; row++) {
      const offset = row % 2 === 0 ? 0 : 15;
      for (let col = 0; col < 4; col++) {
        graphics.lineBetween(x - 35 + col * 25 + offset, y - 35 + row * 15, x - 35 + col * 25 + offset, y - 35 + (row + 1) * 15);
      }
    }

    // Border
    graphics.lineStyle(2, 0x4a4a4a);
    graphics.strokeRect(x - 50, y - 40, 100, 90);

    // Roof (red tiles)
    const roofColor = 0x8a3a2a;
    graphics.fillStyle(roofColor);
    graphics.fillTriangle(x - 60, y - 40, x, y - 85, x + 60, y - 40);

    // Roof tile pattern
    graphics.lineStyle(1, 0x6a2a1a);
    for (let i = 0; i < 4; i++) {
      const ty = y - 40 - i * 12;
      const width = 60 - i * 15;
      graphics.lineBetween(x - width, ty, x + width, ty);
    }

    // Roof border
    graphics.lineStyle(2, 0x5a2a1a);
    graphics.strokeTriangle(x - 60, y - 40, x, y - 85, x + 60, y - 40);

    // Door (wooden with arch)
    graphics.fillStyle(0x4a2a1a);
    graphics.fillRect(x - 15, y + 10, 30, 40);
    graphics.fillStyle(0x4a2a1a);
    graphics.fillCircle(x, y + 10, 15);

    // Door details
    graphics.lineStyle(2, 0x3a1a0a);
    graphics.strokeRect(x - 15, y + 10, 30, 40);
    graphics.strokeCircle(x, y + 10, 15);
    graphics.fillStyle(0xaa8800);
    graphics.fillCircle(x + 8, y + 30, 3); // Door handle

    // Windows with arches (medieval style)
    const windowColor = 0x2a4a6a;
    [-25, 25].forEach(wx => {
      graphics.fillStyle(windowColor);
      graphics.fillRect(x + wx - 10, y - 20, 20, 25);
      graphics.fillCircle(x + wx, y - 20, 10);
      // Window frame
      graphics.lineStyle(2, 0x3a3a3a);
      graphics.strokeRect(x + wx - 10, y - 20, 20, 25);
      graphics.strokeCircle(x + wx, y - 20, 10);
      // Window panes
      graphics.lineStyle(1, 0x3a3a3a);
      graphics.lineBetween(x + wx, y - 30, x + wx, y + 5);
      graphics.lineBetween(x + wx - 10, y - 7, x + wx + 10, y - 7);
    });

    graphics.setDepth(5);
    this.mapObjects.push(graphics);

    // Colisión del edificio
    const collider = this.add.rectangle(x, y + 10, 110, 80);
    this.physics.add.existing(collider, true);
    this.obstacles.add(collider);
    this.mapObjects.push(collider);

    // Cartel con estilo medieval
    const signBg = this.add.rectangle(x, y - 100, name.length * 9 + 20, 24, 0x3a2a1a);
    signBg.setStrokeStyle(2, 0x2a1a0a);
    signBg.setDepth(10);
    this.mapObjects.push(signBg);

    const sign = this.add.text(x, y - 100, name, {
      fontFamily: 'Georgia, serif',
      fontSize: '13px',
      color: '#ffd700',
      fontStyle: 'bold'
    });
    sign.setOrigin(0.5);
    sign.setDepth(11);
    this.mapObjects.push(sign);
  }

  private createChest(x: number, y: number): void {
    const container = this.add.container(x, y);

    // Base del cofre (cuerpo)
    const body = this.add.rectangle(0, 0, 28, 20, 0x6a4a2a);
    body.setStrokeStyle(2, 0x3a2a1a);

    // Tapa del cofre
    const lid = this.add.rectangle(0, -12, 30, 10, 0x8a5a3a);
    lid.setStrokeStyle(2, 0x4a3a2a);

    // Cerradura dorada
    const lock = this.add.rectangle(0, -2, 6, 8, 0xffd700);
    lock.setStrokeStyle(1, 0xaa8800);

    // Bandas metálicas
    const band1 = this.add.rectangle(-8, 0, 4, 20, 0x555555);
    const band2 = this.add.rectangle(8, 0, 4, 20, 0x555555);

    container.add([body, lid, lock, band1, band2]);
    container.setDepth(5);

    // Hacer interactivo
    const hitArea = this.add.rectangle(0, 0, 32, 28);
    hitArea.setAlpha(0.001);
    container.add(hitArea);

    hitArea.setInteractive({ useHandCursor: true });

    // Añadir a physics para colisión
    this.physics.add.existing(container, true);
    const physBody = container.body as Phaser.Physics.Arcade.StaticBody;
    physBody.setSize(28, 24);
    physBody.setOffset(-14, -12);

    // Guardar en lista de cofres
    const chestData = {
      sprite: container,
      x,
      y,
      isOpen: false,
      respawnTime: 120000 // 2 minutos
    };
    this.worldChests.push(chestData);

    // Interacción al hacer click
    hitArea.on('pointerdown', () => {
      this.interactWithChest(chestData);
    });

    this.mapObjects.push(container);
  }

  private interactWithChest(chest: typeof this.worldChests[0]): void {
    const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, chest.x, chest.y);

    if (dist > 60) {
      this.events.emit('chat:message', {
        text: 'Estás muy lejos del cofre.',
        color: '#ff8800'
      });
      return;
    }

    if (chest.isOpen) {
      this.events.emit('chat:message', {
        text: 'El cofre está vacío.',
        color: '#888888'
      });
      return;
    }

    // Abrir el cofre
    chest.isOpen = true;

    // Animación de apertura - rotar tapa
    const lid = chest.sprite.list[1] as Phaser.GameObjects.Rectangle;
    this.tweens.add({
      targets: lid,
      y: -18,
      angle: -45,
      duration: 300,
      ease: 'Power2'
    });

    // Cambiar color para mostrar que está abierto
    const body = chest.sprite.list[0] as Phaser.GameObjects.Rectangle;
    body.setFillStyle(0x4a3a2a);

    // Generar loot aleatorio
    const goldAmount = Math.floor(Math.random() * 30) + 10;
    const expAmount = Math.floor(Math.random() * 20) + 5;

    this.playerState.gold += goldAmount;
    this.playerState.exp += expAmount;

    // Sonido de cofre
    this.audioManager?.playSFX('hit');

    // Mensaje de loot
    this.events.emit('chat:message', {
      text: `¡Encontraste ${goldAmount} oro y ${expAmount} experiencia!`,
      color: '#ffd700'
    });

    // Verificar level up
    if (this.playerState.level < MAX_LEVEL) {
      const expToLevel = getXpForLevel(this.playerState.level + 1);
      if (this.playerState.exp >= expToLevel) {
        this.playerState.exp -= expToLevel;
        this.playerState.level++;

        const playerClass = this.registry.get('playerClass') || 'warrior';
        const rewards = getLevelUpRewards(this.playerState.level, playerClass);

        this.playerState.maxHp += rewards.hpBonus;
        this.playerState.hp = this.playerState.maxHp;
        this.playerState.maxMana += rewards.manaBonus;
        this.playerState.mana = this.playerState.maxMana;

        this.audioManager?.playActionSound('levelUp');
        this.showLevelUpNotification(this.playerState.level, rewards.hpBonus, rewards.manaBonus);

        this.events.emit('chat:message', {
          text: `¡Subiste al nivel ${this.playerState.level}!`,
          color: '#ffd700'
        });
      }
    }

    this.emitStats();

    // Timer para respawn
    chest.respawnTimer = this.time.delayedCall(chest.respawnTime, () => {
      this.respawnChest(chest);
    });
  }

  private respawnChest(chest: typeof this.worldChests[0]): void {
    chest.isOpen = false;

    // Restaurar apariencia
    const lid = chest.sprite.list[1] as Phaser.GameObjects.Rectangle;
    const body = chest.sprite.list[0] as Phaser.GameObjects.Rectangle;

    this.tweens.add({
      targets: lid,
      y: -12,
      angle: 0,
      duration: 200,
      ease: 'Power2'
    });

    body.setFillStyle(0x6a4a2a);
  }

  private createNPCsFromDefinition(npcDataList: NPCData[]): void {
    npcDataList.forEach(data => {
      const npcX = data.x * this.TILE_SIZE;
      const npcY = data.y * this.TILE_SIZE;

      let sprite: Phaser.GameObjects.Sprite;

      if (this.textures.exists(data.sprite)) {
        sprite = this.add.sprite(npcX, npcY, data.sprite);
        sprite.setScale(1.5);
      } else {
        // Fallback - crear un sprite con un rectángulo
        const graphics = this.add.graphics();
        graphics.fillStyle(0x8a6a4a, 1);
        graphics.fillRect(0, 0, 25, 45);
        graphics.generateTexture('npc-fallback-' + data.x + '-' + data.y, 25, 45);
        graphics.destroy();
        sprite = this.add.sprite(npcX, npcY, 'npc-fallback-' + data.x + '-' + data.y);
      }

      sprite.setDepth(10);
      sprite.setInteractive({ useHandCursor: true, pixelPerfect: false });

      // Añadir física para colisión
      this.physics.add.existing(sprite, true); // true = static body
      const body = sprite.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(30, 40);
      this.obstacles.add(sprite);

      // Guardar el diálogo en el sprite
      sprite.setData('dialog', data.dialog);
      sprite.setData('npcName', data.name);

      // Nombre del NPC - estilo medieval verde
      const nameText = this.add.text(npcX, npcY - 35, data.name, {
        fontFamily: 'Georgia, serif',
        fontSize: '11px',
        color: '#44dd44',
        stroke: '#000000',
        strokeThickness: 3
      });
      nameText.setOrigin(0.5);
      nameText.setDepth(11);

      // Click para interactuar
      sprite.on('pointerdown', () => {
        const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, sprite.x, sprite.y);
        if (dist < 80) {
          this.events.emit('chat:message', {
            text: `${data.name}: "${data.dialog}"`,
            color: '#00ffff'
          });
        } else {
          this.events.emit('chat:message', {
            text: 'Estás muy lejos para hablar.',
            color: '#ff8800'
          });
        }
      });

      this.entities.push({
        sprite,
        nameText,
        name: data.name,
        hp: 100,
        maxHp: 100,
        isEnemy: false,
        direction: 'south'
      });
    });
  }

  private createEnemiesFromDefinition(enemyDataList: EnemyData[]): void {
    enemyDataList.forEach((data, index) => {
      const enemyX = data.x * this.TILE_SIZE;
      const enemyY = data.y * this.TILE_SIZE;

      // Intentar obtener configuración de sprite de criatura real
      const creatureConfig = getCreatureSpriteConfig(data.name);
      let sprite: Phaser.GameObjects.Sprite;
      let nameOffsetY = -40;
      let spriteScale = 1.5;

      if (creatureConfig) {
        // Usar sprite real del Argentum
        const textureKey = `creature-${creatureConfig.file.replace('.png', '')}`;

        if (this.textures.exists(textureKey)) {
          sprite = this.add.sprite(enemyX, enemyY, textureKey, creatureConfig.animations.idle);
          spriteScale = creatureConfig.scale ?? 0.5;
          nameOffsetY = creatureConfig.nameOffsetY ?? -40;

          // Iniciar animación idle
          const idleAnim = `${data.name}-idle`;
          if (this.anims.exists(idleAnim)) {
            sprite.play(idleAnim);
          }
        } else {
          // Fallback a sprite procedural
          const spriteKey = this.getEnemySpriteKey(data.name);
          sprite = this.add.sprite(enemyX, enemyY, spriteKey);
        }
      } else {
        // Usar sprite procedural (fallback)
        const spriteKey = this.getEnemySpriteKey(data.name);
        sprite = this.add.sprite(enemyX, enemyY, spriteKey);
      }

      sprite.setScale(spriteScale);
      sprite.setDepth(10);

      // Añadir física al enemigo
      this.physics.add.existing(sprite);
      const body = sprite.body as Phaser.Physics.Arcade.Body;
      const bodySize = creatureConfig ? Math.floor((creatureConfig.frameWidth ?? 50) * spriteScale * 0.6) : 24;
      body.setSize(bodySize, bodySize);
      body.setCollideWorldBounds(true);
      body.setImmovable(false);
      this.enemyGroup.add(sprite);

      // Nombre del enemigo (rojo) - estilo medieval
      const nameText = this.add.text(enemyX, enemyY + nameOffsetY, data.name, {
        fontFamily: 'Georgia, serif',
        fontSize: '10px',
        color: '#ff5555',
        stroke: '#000000',
        strokeThickness: 3
      });
      nameText.setOrigin(0.5);
      nameText.setDepth(11);

      // Barra de vida
      const hpBar = this.add.graphics();
      this.updateEnemyHpBar(hpBar, enemyX, enemyY, data.hp, data.hp);
      hpBar.setDepth(12);

      // Datos adicionales en el sprite
      sprite.setData('exp', data.exp);
      sprite.setData('gold', data.gold);
      sprite.setData('index', index);
      sprite.setData('originalX', enemyX);
      sprite.setData('originalY', enemyY);
      sprite.setData('creatureConfig', creatureConfig);
      sprite.setData('nameOffsetY', nameOffsetY);

      // Usar daño del EnemyData o calcular basado en HP
      const minDamage = data.minDamage ?? Math.max(3, Math.floor(data.hp / 15));
      const maxDamage = data.maxDamage ?? Math.max(5, Math.floor(data.hp / 8));

      // Determinar tipo de sonido basado en el nombre del enemigo
      const soundType = this.getEnemySoundType(data.name);

      this.entities.push({
        sprite,
        nameText,
        name: data.name,
        hp: data.hp,
        maxHp: data.hp,
        isEnemy: true,
        direction: 'south',
        hpBar,
        minDamage,
        maxDamage,
        attackRange: data.attackRange ?? 40,
        aggroRange: data.aggroRange ?? 150,
        speed: 60 + Math.random() * 30,
        attackCooldown: data.attackCooldown ?? 1500,
        lastAttackTime: 0,
        originalX: enemyX,
        originalY: enemyY,
        soundType
      });
    });
  }

  private createGuardsFromDefinition(guardDataList: GuardData[]): void {
    guardDataList.forEach((data) => {
      const guardX = data.x * this.TILE_SIZE;
      const guardY = data.y * this.TILE_SIZE;

      // Crear sprite de guardia (usar un placeholder por ahora)
      const sprite = this.add.sprite(guardX, guardY, 'player-sprite');
      sprite.setScale(1.5);
      sprite.setDepth(10);
      sprite.setTint(0x4444ff); // Tinte azul para identificar guardias

      // Añadir física al guardia
      this.physics.add.existing(sprite);
      const body = sprite.body as Phaser.Physics.Arcade.Body;
      body.setSize(24, 24);
      body.setCollideWorldBounds(true);
      body.setImmovable(true); // Los guardias no se mueven al ser empujados

      // Nombre del guardia (azul) - estilo medieval
      const nameText = this.add.text(guardX, guardY - 40, data.name, {
        fontFamily: 'Georgia, serif',
        fontSize: '10px',
        color: '#4488ff',
        stroke: '#000000',
        strokeThickness: 3
      });
      nameText.setOrigin(0.5);
      nameText.setDepth(11);

      // Barra de vida del guardia
      const hpBar = this.add.graphics();
      this.updateEnemyHpBar(hpBar, guardX, guardY, data.hp, data.hp);
      hpBar.setDepth(12);

      this.entities.push({
        sprite,
        nameText,
        name: data.name,
        hp: data.hp,
        maxHp: data.hp,
        isEnemy: false,  // No es un enemigo normal
        isGuard: true,   // Es un guardia
        dialog: data.dialog,
        direction: 'south',
        hpBar,
        minDamage: data.minDamage,
        maxDamage: data.maxDamage,
        attackRange: data.attackRange ?? 45,
        aggroRange: data.aggroRange ?? 150,
        speed: 100,
        attackCooldown: data.attackCooldown ?? 1000,
        lastAttackTime: 0,
        originalX: guardX,
        originalY: guardY
      });
    });
  }

  private getEnemySpriteKey(name: string): string {
    switch (name) {
      // Lobos
      case 'Lobo':
      case 'Lobo Alfa':
        return 'enemy-wolf';
      // Lobo de hielo
      case 'Lobo de las Nieves':
        return 'enemy-snow-wolf';
      // Arañas
      case 'Araña Gigante':
      case 'Araña del Bosque':
      case 'Araña Venenosa':
      case 'Araña de Cueva':
        return 'enemy-spider';
      // Esqueletos
      case 'Esqueleto':
      case 'Esqueleto Antiguo':
      case 'Esqueleto Guerrero':
      case 'Esqueleto Mago':
      case 'Espantapájaros Maldito':
        return 'enemy-skeleton';
      // Bandidos
      case 'Bandido':
      case 'Bandido del Desierto':
      case 'Pirata':
      case 'Pirata Capitán':
        return 'enemy-bandit';
      // Goblins y pequeños
      case 'Goblin':
      case 'Duende Maligno':
        return 'enemy-goblin';
      // Ratas
      case 'Rata Gigante':
        return 'enemy-rat';
      // Osos
      case 'Oso':
        return 'enemy-bear';
      // Serpientes
      case 'Serpiente':
      case 'Serpiente Venenosa':
      case 'Serpiente Marina':
      case 'Serpiente del Desierto':
        return 'enemy-snake';
      // Jabalíes/Cerdos
      case 'Cerdo Salvaje':
      case 'Jabalí':
        return 'enemy-boar';
      // Zombies
      case 'Zombie':
        return 'enemy-zombie';
      // Fantasmas/Espíritus
      case 'Fantasma':
      case 'Fantasma Antiguo':
      case 'Espíritu del Pantano':
      case 'Caballero Fantasma':
      case 'Espectro':
      case 'Lobo Espectral':
        return 'enemy-ghost';
      // Slimes
      case 'Slime':
      case 'Slime Gigante':
      case 'Slime de Cueva':
        return 'enemy-slime';
      // Golems
      case 'Golem de Piedra':
      case 'Golem de Lava':
        return 'enemy-golem';
      // Golem de hielo
      case 'Golem de Hielo':
        return 'enemy-ice-golem';
      // Murciélagos
      case 'Murciélago Gigante':
      case 'Cuervo Gigante':
      case 'Águila Gigante':
      case 'Buitre':
        return 'enemy-bat';
      // Águila de hielo
      case 'Águila de Hielo':
        return 'enemy-ice-eagle';
      // Dragones (bosses)
      case 'Fénix':
        return 'enemy-dragon';
      // Dragón de hielo
      case 'Dragón de Escarcha':
        return 'enemy-frost-dragon';
      // Otros monstruos con sprites aproximados
      case 'Cocodrilo':
        return 'enemy-snake';
      case 'Cabra Salvaje':
        return 'enemy-boar';
      case 'Troll de Montaña':
      case 'Yeti':
        return 'enemy-golem';
      case 'Sirena':
        return 'enemy-ghost';
      case 'Cangrejo Gigante':
        return 'enemy-spider';
      case 'Momia':
        return 'enemy-zombie';
      case 'Hidra':
        return 'enemy-dragon';
      case 'Brujo del Pantano':
      case 'Nigromante':
      case 'Mago Oscuro':
      case 'Vampiro':
      case 'Liche':
        return 'enemy-skeleton';
      case 'Guardián de la Cripta':
      case 'Guardian de las Ruinas':
      case 'Gárgola':
        return 'enemy-golem';
      case 'Escorpión':
        return 'enemy-spider';
      case 'Hombre Topo':
        return 'enemy-goblin';
      case 'Planta Carnívora':
      case 'Treant':
        return 'enemy-slime';
      case 'Elemental de Fuego':
      case 'Salamandra':
      case 'Demonio Menor':
        return 'enemy-dragon';
      default:
        return 'enemy-bandit';
    }
  }

  private getEnemySoundType(name: string): string {
    const nameLower = name.toLowerCase();

    // Lobos
    if (nameLower.includes('lobo') || nameLower.includes('wolf')) return 'wolf';

    // Osos
    if (nameLower.includes('oso') || nameLower.includes('bear') || nameLower.includes('yeti')) return 'bear';

    // Cerdos/Jabalíes
    if (nameLower.includes('cerdo') || nameLower.includes('jabalí') || nameLower.includes('cabra')) return 'pig';

    // Serpientes
    if (nameLower.includes('serpiente') || nameLower.includes('víbora') || nameLower.includes('cobra') || nameLower.includes('hidra')) return 'snake';

    // Insectos/Arañas
    if (nameLower.includes('araña') || nameLower.includes('escorpión') || nameLower.includes('tarántula') || nameLower.includes('rata')) return 'insect';

    // No-muertos
    if (nameLower.includes('zombie') || nameLower.includes('momia')) return 'zombie';
    if (nameLower.includes('esqueleto') || nameLower.includes('liche') || nameLower.includes('nigromante')) return 'skeleton';
    if (nameLower.includes('fantasma') || nameLower.includes('espíritu') || nameLower.includes('espectro')) return 'zombie';

    // Dragones
    if (nameLower.includes('dragón') || nameLower.includes('dragon') || nameLower.includes('fénix') || nameLower.includes('elemental')) return 'dragon';

    // Murciélagos/Aves
    if (nameLower.includes('murciélago') || nameLower.includes('cuervo') || nameLower.includes('águila') || nameLower.includes('buitre')) return 'bat';

    // Humanoides
    if (nameLower.includes('bandido') || nameLower.includes('pirata') || nameLower.includes('brujo') || nameLower.includes('mago') || nameLower.includes('vampiro')) return 'bandit';
    if (nameLower.includes('goblin') || nameLower.includes('duende') || nameLower.includes('troll') || nameLower.includes('topo')) return 'goblin';

    // León
    if (nameLower.includes('león')) return 'lion';

    // Default
    return 'goblin';
  }

  private createItemsFromDefinition(itemSpawns: ItemSpawn[]): void {
    itemSpawns.forEach(spawn => {
      this.spawnWorldItem(spawn);
    });
  }

  private spawnWorldItem(spawn: ItemSpawn): void {
    const itemDef = getItemDefinition(spawn.itemId);
    if (!itemDef) return;

    const worldX = spawn.x * this.TILE_SIZE + this.TILE_SIZE / 2;
    const worldY = spawn.y * this.TILE_SIZE + this.TILE_SIZE / 2;

    // Crear contenedor para el item
    const container = this.add.container(worldX, worldY);

    // Efecto de brillo debajo del item
    const glow = this.add.circle(0, 4, 12, getItemColor(itemDef.type), 0.3);
    container.add(glow);

    // Icono del item (rectángulo coloreado por ahora)
    const itemIcon = this.add.rectangle(0, 0, 16, 16, getItemColor(itemDef.type));
    itemIcon.setStrokeStyle(1, 0x000000);
    container.add(itemIcon);

    // Cantidad si es mayor a 1
    if (spawn.quantity > 1) {
      const qtyText = this.add.text(8, 8, `${spawn.quantity}`, {
        fontFamily: 'Arial',
        fontSize: '9px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2
      });
      qtyText.setOrigin(1, 1);
      container.add(qtyText);
    }

    container.setDepth(5);

    // Animación de flotación
    this.tweens.add({
      targets: container,
      y: worldY - 3,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Animación de brillo
    this.tweens.add({
      targets: glow,
      alpha: 0.6,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const worldItem: WorldItem = {
      spawn,
      sprite: container,
      pickedUp: false
    };

    this.worldItems.push(worldItem);
    this.mapObjects.push(container);
  }

  private checkItemPickup(): void {
    if (!this.inputEnabled) return;

    // Verificar si se presionó la tecla de recoger
    if (!Phaser.Input.Keyboard.JustDown(this.pickupKey)) return;

    const pickupRange = 40; // Rango de recogida en pixeles

    for (const worldItem of this.worldItems) {
      if (worldItem.pickedUp) continue;

      const dist = Phaser.Math.Distance.Between(
        this.player.x, this.player.y,
        worldItem.sprite.x, worldItem.sprite.y
      );

      if (dist <= pickupRange) {
        this.pickupItem(worldItem);
        break; // Solo recoger un item por vez
      }
    }
  }

  private checkNPCInteraction(): void {
    if (!this.inputEnabled) return;

    // Verificar si se presionó la tecla de hablar
    if (!Phaser.Input.Keyboard.JustDown(this.talkKey)) return;

    const talkRange = 60; // Rango para hablar en pixeles

    for (const entity of this.entities) {
      if (entity.isEnemy) continue; // Solo NPCs amigables

      const dist = Phaser.Math.Distance.Between(
        this.player.x, this.player.y,
        entity.sprite.x, entity.sprite.y
      );

      if (dist <= talkRange) {
        const dialog = entity.sprite.getData('dialog');
        const npcName = entity.sprite.getData('npcName') || entity.name;
        if (dialog) {
          this.events.emit('chat:message', {
            text: `${npcName}: "${dialog}"`,
            color: '#00ffff'
          });
        }
        break; // Solo hablar con un NPC por vez
      }
    }
  }

  private pickupItem(worldItem: WorldItem): void {
    const itemDef = getItemDefinition(worldItem.spawn.itemId);
    if (!itemDef) return;

    worldItem.pickedUp = true;
    const pickupX = worldItem.sprite.x;
    const pickupY = worldItem.sprite.y;

    // Calculate gold value if it's a gold item
    const goldValue = itemDef.type === 'gold' ? worldItem.spawn.quantity * itemDef.value : undefined;

    // Notificar al servidor que recogimos el item (con toda la info)
    socketManager.sendItemPickup(this.currentMapId, worldItem.spawn.x, worldItem.spawn.y, {
      itemId: worldItem.spawn.itemId,
      quantity: worldItem.spawn.quantity,
      itemType: itemDef.type,
      goldValue
    });

    // Animación de recogida
    this.tweens.add({
      targets: worldItem.sprite,
      y: worldItem.sprite.y - 30,
      alpha: 0,
      scaleX: 0.5,
      scaleY: 0.5,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        worldItem.sprite.destroy();
      }
    });

    // Texto flotante de item recogido - estilo medieval
    const isGold = itemDef.type === 'gold';
    const pickupText = this.add.text(
      pickupX,
      pickupY - 20,
      isGold ? `+${worldItem.spawn.quantity * itemDef.value} ✦` : `+${worldItem.spawn.quantity} ${itemDef.name}`,
      {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: isGold ? '14px' : '11px',
        color: isGold ? '#ffd700' : '#88ff88',
        stroke: '#000000',
        strokeThickness: 2,
        fontStyle: 'bold'
      }
    );
    pickupText.setOrigin(0.5);
    pickupText.setDepth(100);
    pickupText.setScale(0.5);

    this.tweens.add({
      targets: pickupText,
      scale: 1.1,
      duration: 100,
      ease: 'Back.out',
      onComplete: () => {
        this.tweens.add({
          targets: pickupText,
          y: pickupY - 60,
          alpha: 0,
          scale: 0.8,
          duration: 800,
          ease: 'Power2',
          onComplete: () => pickupText.destroy()
        });
      }
    });

    // Partículas de brillo al recoger
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const particle = this.add.text(pickupX, pickupY, '✧', {
        fontFamily: 'Georgia, serif',
        fontSize: '10px',
        color: isGold ? '#ffd700' : '#88ff88'
      });
      particle.setOrigin(0.5);
      particle.setDepth(99);

      this.tweens.add({
        targets: particle,
        x: pickupX + Math.cos(angle) * 25,
        y: pickupY + Math.sin(angle) * 20 - 10,
        alpha: 0,
        scale: 0.3,
        duration: 400,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      });
    }

    // Emitir evento para añadir al inventario
    this.events.emit('item:pickup', {
      itemId: worldItem.spawn.itemId,
      quantity: worldItem.spawn.quantity,
      name: itemDef.name,
      type: itemDef.type
    });

    // Mensaje en chat
    this.events.emit('chat:message', {
      text: `Recogiste ${worldItem.spawn.quantity}x ${itemDef.name}`,
      color: '#88ff88'
    });

    // Si es oro, añadirlo directamente
    if (itemDef.type === 'gold') {
      this.playerState.gold += worldItem.spawn.quantity * itemDef.value;
      this.emitStats();
    }

    // Respawn del item si tiene tiempo de respawn
    if (worldItem.spawn.respawnTime && worldItem.spawn.respawnTime > 0) {
      worldItem.respawnTimer = this.time.delayedCall(worldItem.spawn.respawnTime, () => {
        this.respawnItem(worldItem);
      });
    }
  }

  private respawnItem(worldItem: WorldItem): void {
    // Marcar como no recogido
    worldItem.pickedUp = false;

    // Recrear el sprite
    const itemDef = getItemDefinition(worldItem.spawn.itemId);
    if (!itemDef) return;

    const worldX = worldItem.spawn.x * this.TILE_SIZE + this.TILE_SIZE / 2;
    const worldY = worldItem.spawn.y * this.TILE_SIZE + this.TILE_SIZE / 2;

    const container = this.add.container(worldX, worldY);

    // Efecto de brillo
    const glow = this.add.circle(0, 4, 12, getItemColor(itemDef.type), 0.3);
    container.add(glow);

    // Icono del item
    const itemIcon = this.add.rectangle(0, 0, 16, 16, getItemColor(itemDef.type));
    itemIcon.setStrokeStyle(1, 0x000000);
    container.add(itemIcon);

    // Cantidad
    if (worldItem.spawn.quantity > 1) {
      const qtyText = this.add.text(8, 8, `${worldItem.spawn.quantity}`, {
        fontFamily: 'Arial',
        fontSize: '9px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2
      });
      qtyText.setOrigin(1, 1);
      container.add(qtyText);
    }

    container.setDepth(5);
    container.setAlpha(0);
    container.setScale(0.5);

    // Animación de aparición
    this.tweens.add({
      targets: container,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 300,
      ease: 'Back.easeOut'
    });

    // Animación de flotación
    this.tweens.add({
      targets: container,
      y: worldY - 3,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 300
    });

    // Animación de brillo
    this.tweens.add({
      targets: glow,
      alpha: 0.6,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 300
    });

    worldItem.sprite = container;
    this.mapObjects.push(container);

    // Notificar respawn a otros jugadores
    socketManager.sendItemRespawn({
      mapId: this.currentMapId,
      x: worldItem.spawn.x,
      y: worldItem.spawn.y,
      itemId: worldItem.spawn.itemId,
      quantity: worldItem.spawn.quantity
    });
  }

  private updateEnemyHpBar(graphics: Phaser.GameObjects.Graphics, x: number, y: number, hp: number, maxHp: number): void {
    this.drawHpBar(graphics, x, y, hp, maxHp);
  }

  private moveEnemyRandomly(sprite: Phaser.GameObjects.Sprite, originalX: number, originalY: number): void {
    if (!sprite.active) return;

    const range = 64;
    const newX = originalX + (Math.random() - 0.5) * range;
    const newY = originalY + (Math.random() - 0.5) * range;

    this.tweens.add({
      targets: sprite,
      x: newX,
      y: newY,
      duration: 1000,
      ease: 'Linear'
    });

    // Actualizar posición del nombre y barra de vida
    const entity = this.entities.find(e => e.sprite === sprite);
    if (entity) {
      this.tweens.add({
        targets: [entity.nameText],
        x: newX,
        y: newY - 40,
        duration: 1000
      });

      if (entity.hpBar) {
        this.time.delayedCall(1000, () => {
          if (entity.hpBar && sprite.active) {
            this.updateEnemyHpBar(entity.hpBar, sprite.x, sprite.y, entity.hp, entity.maxHp);
          }
        });
      }
    }
  }

  private createPlayer(): void {
    // Obtener nombre del registry (guardado en LoginScene)
    const registryName = this.registry.get('playerName');
    if (registryName) {
      this.playerName = registryName;
    }

    // Usar textura real si existe
    const textureKey = this.textures.exists('player') ? 'player' : 'player-south-0';

    this.player = this.add.sprite(
      this.playerState.x,
      this.playerState.y,
      textureKey
    );

    this.player.setScale(1.5);
    this.player.setDepth(15);

    // Nombre del jugador
    this.playerNameText = this.add.text(
      this.player.x,
      this.player.y - 40,
      this.playerName,
      {
        fontFamily: 'Arial',
        fontSize: '11px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2
      }
    );
    this.playerNameText.setOrigin(0.5);
    this.playerNameText.setDepth(16);

    // Física
    this.physics.add.existing(this.player);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);
    body.setSize(20, 35);

    // Límites del mundo
    this.physics.world.setBounds(
      this.TILE_SIZE * 2,
      this.TILE_SIZE * 2,
      (this.MAP_WIDTH - 4) * this.TILE_SIZE,
      (this.MAP_HEIGHT - 4) * this.TILE_SIZE
    );
  }

  private setupInput(): void {
    if (!this.input.keyboard) return;

    // Deshabilitar menú contextual del navegador para click derecho
    this.input.mouse?.disableContextMenu();

    this.cursors = this.input.keyboard.createCursorKeys();

    this.wasd = {
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
    };

    // Tecla de ataque
    this.attackKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.spellKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    // Tecla para recoger items
    this.pickupKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.G);

    // Tecla para hablar con NPCs
    this.talkKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.T);

    // Tecla para meditar
    this.meditateKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);

    // Click para atacar o lanzar hechizo
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.leftButtonDown()) {
        if (this.selectedSpellId !== null) {
          this.castSpellAtPosition(pointer);
        } else {
          this.performAttack();
        }
      } else if (pointer.rightButtonDown()) {
        if (this.selectedSpellId !== null) {
          this.selectedSpellId = null;
          this.events.emit('chat:message', {
            text: 'Hechizo deseleccionado',
            color: '#888888'
          });
        }
      }
    });

    // Escuchar selección de hechizo
    const uiScene = this.scene.get('UIScene');
    uiScene.events.on('spell:selected', (data: { spellId: number; spell: SpellDefinition }) => {
      this.selectedSpellId = data.spellId;
      this.events.emit('chat:message', {
        text: `${data.spell.name} seleccionado. Click para lanzar.`,
        color: '#aa44ff'
      });
    });
  }

  private setupCamera(): void {
    const { WIDTH, HEIGHT, UI } = GAME_CONFIG;
    const gameAreaWidth = WIDTH - UI.SIDEBAR_WIDTH;

    this.cameras.main.setViewport(0, 0, gameAreaWidth, HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setBounds(
      0,
      0,
      this.MAP_WIDTH * this.TILE_SIZE,
      this.MAP_HEIGHT * this.TILE_SIZE
    );
    this.cameras.main.setZoom(1.5);
  }

  private setupCollisions(): void {
    // Colisión jugador con obstáculos
    this.physics.add.collider(this.player, this.obstacles);

    // Colisión jugador con enemigos
    this.physics.add.collider(this.player, this.enemyGroup);

    // Colisión jugador con otros jugadores remotos
    this.physics.add.collider(this.player, this.remotePlayersGroup);
  }

  private setupTestSeam(): void {
    if (typeof window !== 'undefined') {
      window.__TEST__ = {
        ready: true,
        seed: null,
        state: () => ({
          player: {
            x: this.player.x,
            y: this.player.y,
            direction: this.playerState.direction,
            isMoving: this.playerState.isMoving,
            hp: this.playerState.hp,
            mana: this.playerState.mana,
            exp: this.playerState.exp,
            level: this.playerState.level
          },
          scene: this.scene.key,
          enemies: this.entities.filter(e => e.isEnemy).length
        }),
        commands: {
          movePlayer: (x: number, y: number) => {
            this.player.setPosition(x, y);
            this.playerState.x = x;
            this.playerState.y = y;
          },
          attack: () => this.performAttack(),
          castSpell: () => this.castSpell()
        }
      };
    }
  }

  update(time: number, delta: number): void {
    this.handleMeditation(delta);
    this.handleMovement(delta);
    this.updateAnimation(delta);
    this.updatePlayerNamePosition();
    this.handleCombatInput();
    this.updateCooldowns(delta);
    this.cleanupDamageTexts();
    this.checkMapExit();
    this.checkItemPickup();
    this.checkNPCInteraction();
    this.updateEnemyAI(time);
    this.updateRemotePlayers();
    this.updateDayNightCycle(delta);
  }

  private handleMeditation(delta: number): void {
    // Toggle meditación con tecla M
    if (Phaser.Input.Keyboard.JustDown(this.meditateKey)) {
      if (this.isMeditating) {
        this.stopMeditation();
      } else {
        this.startMeditation();
      }
    }

    // Si está meditando, regenerar maná
    if (this.isMeditating) {
      this.meditationTimer += delta;

      // Regenerar maná cada segundo
      if (this.meditationTimer >= 1000) {
        this.meditationTimer -= 1000;
        const newMana = Math.min(this.playerState.mana + this.MEDITATION_MANA_REGEN, this.playerState.maxMana);
        if (newMana > this.playerState.mana) {
          this.playerState.mana = newMana;
          this.emitStats();
        }
      }

      // Actualizar posición del aura
      if (this.meditationAura) {
        this.meditationAura.setPosition(this.player.x, this.player.y);
        this.updateMeditationAura();
      }
    }
  }

  private startMeditation(): void {
    if (this.playerState.mana >= this.playerState.maxMana) {
      this.events.emit('chat:message', {
        text: 'Ya tienes el maná al máximo',
        color: '#888888'
      });
      return;
    }

    this.isMeditating = true;
    this.meditationTimer = 0;

    // Crear aura de meditación
    this.meditationAura = this.add.graphics();
    this.meditationAura.setDepth(50); // Debajo de UI pero visible
    this.updateMeditationAura();

    this.events.emit('chat:message', {
      text: 'Comenzaste a meditar... (+2 maná/seg)',
      color: '#aa44ff'
    });

    // Reproducir sonido de meditación
    this.audioManager?.playSFX('spell');
  }

  private stopMeditation(): void {
    this.isMeditating = false;
    this.meditationTimer = 0;

    // Destruir aura
    if (this.meditationAura) {
      this.meditationAura.destroy();
      this.meditationAura = null;
    }

    this.events.emit('chat:message', {
      text: 'Dejaste de meditar',
      color: '#888888'
    });
  }

  private updateMeditationAura(): void {
    if (!this.meditationAura) return;

    this.meditationAura.clear();

    // Efecto pulsante basado en el tiempo
    const pulse = Math.sin(Date.now() / 300) * 0.3 + 0.7;
    const baseRadius = 40;
    const outerRadius = baseRadius + Math.sin(Date.now() / 500) * 8;

    // Círculo exterior brillante (más visible)
    this.meditationAura.fillStyle(0x6622ff, 0.25 * pulse);
    this.meditationAura.fillCircle(0, 0, outerRadius);

    // Círculo medio
    this.meditationAura.fillStyle(0x8844ff, 0.35 * pulse);
    this.meditationAura.fillCircle(0, 0, baseRadius * 0.7);

    // Círculo interior más brillante
    this.meditationAura.fillStyle(0xaa66ff, 0.45 * pulse);
    this.meditationAura.fillCircle(0, 0, baseRadius * 0.4);

    // Anillo exterior (más grueso y visible)
    this.meditationAura.lineStyle(3, 0xaa44ff, 0.7 * pulse);
    this.meditationAura.strokeCircle(0, 0, outerRadius);

    // Partículas de energía (puntos brillantes)
    const numParticles = 6;
    for (let i = 0; i < numParticles; i++) {
      const angle = (Date.now() / 1000 + i * (Math.PI * 2 / numParticles)) % (Math.PI * 2);
      const particleX = Math.cos(angle) * (baseRadius * 0.85);
      const particleY = Math.sin(angle) * (baseRadius * 0.85);
      this.meditationAura.fillStyle(0xffffff, 0.6 * pulse);
      this.meditationAura.fillCircle(particleX, particleY, 3);
    }
  }

  // ============= SISTEMA DE CLIMA =============

  private updateWeather(): void {
    // Determinar clima basado en el mapa
    const mapWeather = this.getMapWeather(this.currentMapId);

    if (mapWeather !== this.currentWeather) {
      this.setWeather(mapWeather);
    }
  }

  private getMapWeather(mapId: number): 'none' | 'rain' | 'snow' {
    // Mapas con nieve
    if ([12].includes(mapId)) return 'snow'; // Pico Nevado

    // Mapas con lluvia (bosques, pantanos)
    if ([5, 11].includes(mapId)) return 'rain'; // Pantano, Ciénaga

    // El resto sin clima especial
    return 'none';
  }

  private setWeather(weather: 'none' | 'rain' | 'snow'): void {
    // Limpiar clima anterior
    this.clearWeather();
    this.currentWeather = weather;

    if (weather === 'none') return;

    // Crear overlay de oscurecimiento para lluvia/nieve
    this.weatherOverlay = this.add.rectangle(
      this.cameras.main.scrollX + this.cameras.main.width / 2,
      this.cameras.main.scrollY + this.cameras.main.height / 2,
      this.cameras.main.width * 2,
      this.cameras.main.height * 2,
      weather === 'rain' ? 0x334455 : 0xccccff,
      weather === 'rain' ? 0.15 : 0.1
    );
    this.weatherOverlay.setScrollFactor(0);
    this.weatherOverlay.setDepth(900);

    // Crear partículas
    if (weather === 'rain') {
      this.createRainParticles();
    } else if (weather === 'snow') {
      this.createSnowParticles();
    }

    // Mensaje de clima
    const weatherMsg = weather === 'rain' ? 'Comienza a llover...' : 'Comienza a nevar...';
    this.events.emit('chat:message', {
      text: weatherMsg,
      color: '#aaaaaa'
    });
  }

  private createRainParticles(): void {
    // Crear una textura de línea para la lluvia
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.lineStyle(1, 0x6688bb);
    graphics.lineBetween(0, 0, 0, 8);
    graphics.generateTexture('rain-drop', 2, 10);
    graphics.destroy();

    this.weatherParticles = this.add.particles(0, 0, 'rain-drop', {
      x: { min: -100, max: this.cameras.main.width + 100 },
      y: -20,
      lifespan: 1000,
      speedY: { min: 400, max: 600 },
      speedX: { min: -50, max: -100 },
      scale: { start: 1, end: 0.5 },
      alpha: { start: 0.6, end: 0.2 },
      frequency: 5,
      quantity: 3
    });
    this.weatherParticles.setScrollFactor(0);
    this.weatherParticles.setDepth(901);
  }

  private createSnowParticles(): void {
    // Crear una textura circular para la nieve
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0xffffff);
    graphics.fillCircle(2, 2, 2);
    graphics.generateTexture('snow-flake', 4, 4);
    graphics.destroy();

    this.weatherParticles = this.add.particles(0, 0, 'snow-flake', {
      x: { min: -100, max: this.cameras.main.width + 100 },
      y: -20,
      lifespan: 4000,
      speedY: { min: 50, max: 100 },
      speedX: { min: -20, max: 20 },
      scale: { start: 1, end: 0.3 },
      alpha: { start: 0.8, end: 0.3 },
      frequency: 30,
      quantity: 2,
      rotate: { min: 0, max: 360 }
    });
    this.weatherParticles.setScrollFactor(0);
    this.weatherParticles.setDepth(901);
  }

  private clearWeather(): void {
    if (this.weatherParticles) {
      this.weatherParticles.destroy();
      this.weatherParticles = null;
    }
    if (this.weatherOverlay) {
      this.weatherOverlay.destroy();
      this.weatherOverlay = null;
    }
    this.currentWeather = 'none';
  }

  // ============= SISTEMA DE DÍA/NOCHE =============

  private initDayNightCycle(): void {
    // Crear overlay para día/noche
    this.dayNightOverlay = this.add.rectangle(
      0, 0,
      this.cameras.main.width * 3,
      this.cameras.main.height * 3,
      0x000022,
      0
    );
    this.dayNightOverlay.setScrollFactor(0);
    this.dayNightOverlay.setDepth(850); // Debajo de UI pero encima del mundo
    this.dayNightOverlay.setOrigin(0.5);
    this.dayNightOverlay.setPosition(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2
    );
  }

  private updateDayNightCycle(delta: number): void {
    if (!this.dayNightOverlay) return;

    // No aplicar ciclo día/noche en mazmorras (siempre oscuras)
    if (this.currentMapDef?.floorType === 'dungeon') {
      this.dayNightOverlay.setFillStyle(0x000022, 0.3);
      return;
    }

    // Avanzar el tiempo
    this.gameTime += (delta / 1000) * this.DAY_CYCLE_SPEED;
    if (this.gameTime >= 24) {
      this.gameTime -= 24;
    }

    // Calcular color y opacidad basado en la hora
    const { color, alpha } = this.getDayNightSettings(this.gameTime);

    this.dayNightOverlay.setFillStyle(color, alpha);
  }

  private getDayNightSettings(hour: number): { color: number; alpha: number } {
    // 6-8: Amanecer (gradiente naranja a claro)
    // 8-18: Día (claro)
    // 18-20: Atardecer (gradiente naranja a oscuro)
    // 20-6: Noche (azul oscuro)

    if (hour >= 6 && hour < 8) {
      // Amanecer
      const progress = (hour - 6) / 2;
      return {
        color: this.lerpColor(0xff6622, 0xffffee, progress),
        alpha: 0.25 * (1 - progress)
      };
    } else if (hour >= 8 && hour < 18) {
      // Día
      return { color: 0xffffee, alpha: 0 };
    } else if (hour >= 18 && hour < 20) {
      // Atardecer
      const progress = (hour - 18) / 2;
      return {
        color: this.lerpColor(0xff8833, 0x000033, progress),
        alpha: 0.1 + progress * 0.3
      };
    } else {
      // Noche (20-24 y 0-6)
      const nightHour = hour >= 20 ? hour - 20 : hour + 4;
      const midnightProgress = nightHour < 4 ? nightHour / 4 : (8 - nightHour) / 4;

      return {
        color: 0x000033,
        alpha: 0.35 + midnightProgress * 0.1
      };
    }
  }

  private lerpColor(color1: number, color2: number, t: number): number {
    const r1 = (color1 >> 16) & 0xff;
    const g1 = (color1 >> 8) & 0xff;
    const b1 = color1 & 0xff;

    const r2 = (color2 >> 16) & 0xff;
    const g2 = (color2 >> 8) & 0xff;
    const b2 = color2 & 0xff;

    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);

    return (r << 16) | (g << 8) | b;
  }

  public getGameTimeString(): string {
    const hours = Math.floor(this.gameTime);
    const minutes = Math.floor((this.gameTime - hours) * 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  private updateRemotePlayers(): void {
    // Lerp factor más alto para movimiento más suave y responsivo
    // 0.25 = alcanza el 95% de la distancia en ~12 frames (~200ms a 60fps)
    const lerpFactor = 0.25;
    const snapThreshold = 2; // Snap cuando está muy cerca para evitar temblor

    this.remotePlayers.forEach(rp => {
      const dx = rp.targetX - rp.sprite.x;
      const dy = rp.targetY - rp.sprite.y;
      const distSq = dx * dx + dy * dy;

      if (distSq > snapThreshold * snapThreshold) {
        // Interpolación suave
        rp.sprite.x += dx * lerpFactor;
        rp.sprite.y += dy * lerpFactor;
      } else if (distSq > 0.01) {
        // Snap final para evitar temblor infinito
        rp.sprite.x = rp.targetX;
        rp.sprite.y = rp.targetY;
      }

      // Actualizar nombre y HP bar
      rp.nameText.x = rp.sprite.x;
      rp.nameText.y = rp.sprite.y - 40;
      if (rp.hpBar) {
        this.updateRemotePlayerHpBar(rp.hpBar, rp.sprite.x, rp.sprite.y, rp.hp, rp.maxHp);
      }
    });
  }

  private updateEnemyAI(time: number): void {
    if (this.isTransitioning) return;

    const delta = 16; // Aproximadamente 60fps

    // Actualizar guardias primero
    this.updateGuardAI(time, delta);

    this.entities.forEach(entity => {
      if (!entity.isEnemy || entity.hp <= 0 || !entity.sprite.active) return;
      // Skip guards - they have their own AI
      if (entity.isGuard) return;

      const body = entity.sprite.body as Phaser.Physics.Arcade.Body;
      if (!body) return;

      const distToPlayer = Phaser.Math.Distance.Between(
        entity.sprite.x, entity.sprite.y,
        this.player.x, this.player.y
      );

      const aggroRange = entity.aggroRange || 200;  // Rango base aumentado
      const attackRange = entity.attackRange || 45;
      const baseSpeed = entity.speed || 70;
      const chaseSpeed = baseSpeed * 1.5;  // 50% más rápido cuando persigue

      let isMoving = false;
      let newDirection: Direction = entity.direction;

      // Determinar si debe perseguir
      // - Si está en aggro (fue atacado), persigue sin importar distancia
      // - Si está en rango de aggro, también persigue
      const shouldChase = entity.isAggro || distToPlayer <= aggroRange;

      if (shouldChase) {
        // Reducir timeout de aggro si está activo
        if (entity.isAggro && entity.aggroTimeout !== undefined) {
          entity.aggroTimeout -= delta;
          if (entity.aggroTimeout <= 0) {
            entity.isAggro = false;
            entity.aggroTimeout = undefined;
          }
        }

        // Renovar aggro si el jugador está cerca
        if (distToPlayer <= aggroRange) {
          entity.isAggro = true;
          entity.aggroTimeout = 8000; // Renovar 8 segundos
        }

        const currentSpeed = entity.isAggro ? chaseSpeed : baseSpeed;

        if (distToPlayer > attackRange) {
          // Moverse hacia el jugador
          const angle = Phaser.Math.Angle.Between(
            entity.sprite.x, entity.sprite.y,
            this.player.x, this.player.y
          );
          body.setVelocity(
            Math.cos(angle) * currentSpeed,
            Math.sin(angle) * currentSpeed
          );

          // Actualizar dirección visual
          if (Math.abs(body.velocity.x) > Math.abs(body.velocity.y)) {
            newDirection = body.velocity.x > 0 ? 'east' : 'west';
          } else {
            newDirection = body.velocity.y > 0 ? 'south' : 'north';
          }
          isMoving = true;
        } else {
          // En rango de ataque - detenerse y atacar
          body.setVelocity(0);
          this.enemyAttack(entity, time);
        }
      } else {
        // No hay aggro - volver a posición original
        const originalX = entity.originalX || entity.sprite.x;
        const originalY = entity.originalY || entity.sprite.y;
        const distToOrigin = Phaser.Math.Distance.Between(
          entity.sprite.x, entity.sprite.y,
          originalX, originalY
        );

        if (distToOrigin > 20) {
          // Volver a posición original
          const angle = Phaser.Math.Angle.Between(
            entity.sprite.x, entity.sprite.y,
            originalX, originalY
          );
          body.setVelocity(
            Math.cos(angle) * baseSpeed * 0.5,
            Math.sin(angle) * baseSpeed * 0.5
          );
          isMoving = true;

          // Determinar dirección
          if (Math.abs(body.velocity.x) > Math.abs(body.velocity.y)) {
            newDirection = body.velocity.x > 0 ? 'east' : 'west';
          } else {
            newDirection = body.velocity.y > 0 ? 'south' : 'north';
          }
        } else {
          // En posición - idle
          body.setVelocity(0);
        }
      }

      // Actualizar dirección y animación
      entity.direction = newDirection;
      this.updateCreatureAnimation(entity, isMoving);

      // Actualizar posición del nombre y barra de HP
      const nameOffsetY = entity.sprite.getData('nameOffsetY') ?? -40;
      entity.nameText.setPosition(entity.sprite.x, entity.sprite.y + nameOffsetY);
      if (entity.hpBar) {
        this.updateEnemyHpBar(entity.hpBar, entity.sprite.x, entity.sprite.y, entity.hp, entity.maxHp);
      }
    });
  }

  private updateGuardAI(time: number, delta: number): void {
    // Los guardias solo atacan a jugadores criminales
    if (!this.isPlayerCriminal) return;

    this.entities.forEach(entity => {
      if (!entity.isGuard || entity.hp <= 0 || !entity.sprite.active) return;

      const body = entity.sprite.body as Phaser.Physics.Arcade.Body;
      if (!body) return;

      const distToPlayer = Phaser.Math.Distance.Between(
        entity.sprite.x, entity.sprite.y,
        this.player.x, this.player.y
      );

      const aggroRange = entity.aggroRange || 150;
      const attackRange = entity.attackRange || 45;
      const speed = entity.speed || 100;

      // Solo perseguir si el jugador es criminal y está en rango
      if (distToPlayer <= aggroRange) {
        // Perseguir al jugador criminal
        if (distToPlayer > attackRange) {
          const angle = Phaser.Math.Angle.Between(
            entity.sprite.x, entity.sprite.y,
            this.player.x, this.player.y
          );

          const velocityX = Math.cos(angle) * speed;
          const velocityY = Math.sin(angle) * speed;
          body.setVelocity(velocityX, velocityY);

          // Actualizar dirección
          if (Math.abs(velocityX) > Math.abs(velocityY)) {
            entity.direction = velocityX > 0 ? 'east' : 'west';
          } else {
            entity.direction = velocityY > 0 ? 'south' : 'north';
          }
        } else {
          // Dentro del rango de ataque
          body.setVelocity(0, 0);
          this.guardAttack(entity, time);
        }

        // Actualizar posición del nombre y barra de HP
        entity.nameText.setPosition(entity.sprite.x, entity.sprite.y - 40);
        if (entity.hpBar) {
          this.updateEnemyHpBar(entity.hpBar, entity.sprite.x, entity.sprite.y, entity.hp, entity.maxHp);
        }
      } else {
        // Fuera de rango - quedarse quieto
        body.setVelocity(0, 0);
      }
    });
  }

  private guardAttack(entity: Entity, time: number): void {
    const cooldown = entity.attackCooldown || 1000;
    const lastAttack = entity.lastAttackTime || 0;

    if (time - lastAttack < cooldown) return;

    entity.lastAttackTime = time;

    // Calcular daño del guardia (muy alto para disuadir criminales)
    const minDmg = entity.minDamage ?? 30;
    const maxDmg = entity.maxDamage ?? 50;
    const damage = Math.floor(Math.random() * (maxDmg - minDmg + 1)) + minDmg;

    // Efecto visual de ataque
    entity.sprite.setTint(0x6666ff);
    this.time.delayedCall(100, () => {
      if (entity.sprite.active) {
        entity.sprite.setTint(0x4444ff); // Volver al tinte azul de guardia
      }
    });

    // Aplicar daño al jugador
    this.playerState.hp -= damage;
    if (this.playerState.hp < 0) this.playerState.hp = 0;

    // Cancelar meditación
    if (this.isMeditating) {
      this.stopMeditation();
    }

    // Mostrar daño flotante
    this.showPlayerDamageText(damage);

    // Efecto de daño
    this.player.setTint(0xff0000);
    this.audioManager?.playCombatSound('playerHurt');
    this.time.delayedCall(100, () => {
      this.player.clearTint();
    });

    // Mensaje del guardia
    if (entity.dialog) {
      this.events.emit('chat:message', {
        text: `${entity.name}: "${entity.dialog}"`,
        color: '#4488ff'
      });
    }

    // Emitir stats actualizados
    this.emitStats();

    // Verificar muerte del jugador
    if (this.playerState.hp <= 0) {
      this.events.emit('chat:message', {
        text: 'Has sido ejecutado por los guardias',
        color: '#ff4444'
      });
      this.playerDeath();
    }
  }

  private updateCreatureAnimation(entity: Entity, isMoving: boolean): void {
    // Verificar si la criatura tiene configuración de sprite real
    const creatureConfig = entity.sprite.getData('creatureConfig');
    if (!creatureConfig) return; // Sprite procedural, no tiene animaciones

    const animKey = isMoving
      ? `${entity.name}-walk-${entity.direction}`
      : `${entity.name}-idle`;

    // Solo cambiar animación si es diferente a la actual
    if (this.anims.exists(animKey)) {
      const currentAnim = entity.sprite.anims.currentAnim;
      if (!currentAnim || currentAnim.key !== animKey) {
        entity.sprite.play(animKey);
      }
    }

    // Flip horizontal para oeste (algunos sprites solo tienen este/oeste)
    if (entity.direction === 'west') {
      entity.sprite.setFlipX(true);
    } else if (entity.direction === 'east') {
      entity.sprite.setFlipX(false);
    }
  }

  private enemyAttack(entity: Entity, time: number): void {
    const cooldown = entity.attackCooldown || 1500;
    const lastAttack = entity.lastAttackTime || 0;

    if (time - lastAttack < cooldown) return;

    entity.lastAttackTime = time;

    // Calcular daño variable entre minDamage y maxDamage
    const minDmg = entity.minDamage ?? 3;
    const maxDmg = entity.maxDamage ?? 8;
    const baseDamage = Math.floor(Math.random() * (maxDmg - minDmg + 1)) + minDmg;

    // Aplicar reducción por defensa del jugador
    const equipBonuses = this.getEquipmentBonuses();
    const damageReduction = Math.min(equipBonuses.defense * 0.5, baseDamage * 0.7); // Max 70% reducción
    const damage = Math.max(1, Math.floor(baseDamage - damageReduction)); // Mínimo 1 de daño

    // Efecto visual de ataque
    entity.sprite.setTint(0xff6666);
    this.time.delayedCall(100, () => {
      if (entity.sprite.active) {
        entity.sprite.clearTint();
      }
    });

    // Aplicar daño al jugador
    this.playerState.hp -= damage;
    if (this.playerState.hp < 0) this.playerState.hp = 0;

    // Cancelar meditación al recibir daño
    if (this.isMeditating) {
      this.stopMeditation();
    }

    // Mostrar daño flotante en el jugador
    this.showPlayerDamageText(damage);

    // Sonido de ataque de la criatura
    if (entity.soundType && this.audioManager) {
      this.audioManager.playCreatureSound(entity.soundType, 'attack');
    }

    // Sonido de daño al jugador
    this.audioManager?.playCombatSound('playerHurt');

    // Efecto de daño en el jugador
    this.player.setTint(0xff0000);
    this.time.delayedCall(100, () => {
      this.player.clearTint();
    });

    // Emitir stats actualizados
    this.emitStats();

    // Verificar muerte del jugador
    if (this.playerState.hp <= 0) {
      this.playerDeath();
    }
  }

  private showPlayerDamageText(damage: number): void {
    // Estilo medieval para daño al jugador
    const text = this.add.text(this.player.x, this.player.y - 30, `-${damage}`, {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '18px',
      color: '#ff4444',
      stroke: '#220000',
      strokeThickness: 4,
      fontStyle: 'bold'
    });
    text.setOrigin(0.5);
    text.setDepth(100);

    // Efecto de escala inicial
    text.setScale(0.3);
    this.tweens.add({
      targets: text,
      scale: 1.3,
      duration: 120,
      ease: 'Back.out',
      onComplete: () => {
        this.tweens.add({
          targets: text,
          y: this.player.y - 80,
          alpha: 0,
          scale: 0.9,
          duration: 900,
          ease: 'Power2',
          onComplete: () => text.destroy()
        });
      }
    });

    // Efecto de pantalla roja (flash)
    this.cameras.main.flash(150, 100, 0, 0, true);

    // Screen shake proporcional al daño
    const shakeIntensity = Math.min(0.01 + damage * 0.0005, 0.03);
    this.cameras.main.shake(150, shakeIntensity);
  }

  private playerDeath(): void {
    this.events.emit('chat:message', {
      text: '¡Has muerto! Reapareciendo...',
      color: '#ff0000'
    });

    // Sonido de muerte
    this.audioManager?.playSFX('player_death');

    // Desactivar input
    this.inputEnabled = false;

    // Efecto de muerte - flash blanco seguido de fade
    this.cameras.main.flash(300, 255, 255, 255);

    // Efecto de muerte
    this.player.setTint(0x444444);

    // Screen shake fuerte
    this.cameras.main.shake(500, 0.02);

    // Fade después del flash
    this.time.delayedCall(300, () => {
      this.cameras.main.fadeOut(1000, 0, 0, 0);
    });

    this.cameras.main.once('camerafadeoutcomplete', () => {
      // Restaurar HP y posición
      this.playerState.hp = this.playerState.maxHp;
      this.playerState.mana = this.playerState.maxMana;

      // Volver al spawn del mapa actual
      const spawnX = this.currentMapDef.defaultSpawn.x * this.TILE_SIZE;
      const spawnY = this.currentMapDef.defaultSpawn.y * this.TILE_SIZE;
      this.player.setPosition(spawnX, spawnY);
      this.playerState.x = spawnX;
      this.playerState.y = spawnY;

      this.player.clearTint();
      this.emitStats();

      this.cameras.main.fadeIn(500, 0, 0, 0);
      this.cameras.main.once('camerafadeincomplete', () => {
        this.inputEnabled = true;
      });
    });
  }

  private handleMovement(delta: number): void {
    if (!this.cursors || !this.wasd || !this.inputEnabled) return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const speed = this.PLAYER_SPEED;

    body.setVelocity(0);

    let isMoving = false;
    let direction = this.playerState.direction;

    // Movimiento
    if (this.cursors.left.isDown || this.wasd.A.isDown) {
      body.setVelocityX(-speed);
      direction = 'west';
      isMoving = true;
    } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
      body.setVelocityX(speed);
      direction = 'east';
      isMoving = true;
    }

    if (this.cursors.up.isDown || this.wasd.W.isDown) {
      body.setVelocityY(-speed);
      direction = 'north';
      isMoving = true;
    } else if (this.cursors.down.isDown || this.wasd.S.isDown) {
      body.setVelocityY(speed);
      direction = 'south';
      isMoving = true;
    }

    // Normalizar diagonal
    if (body.velocity.x !== 0 && body.velocity.y !== 0) {
      body.velocity.normalize().scale(speed);
    }

    // Cancelar meditación al moverse
    if (isMoving && this.isMeditating) {
      this.stopMeditation();
    }

    // Actualizar estado
    const positionChanged = this.playerState.x !== this.player.x || this.playerState.y !== this.player.y;

    this.playerState.isMoving = isMoving;
    this.playerState.direction = direction;
    this.playerState.x = this.player.x;
    this.playerState.y = this.player.y;

    if (positionChanged) {
      this.events.emit('player:position', { x: this.player.x, y: this.player.y });
      // Enviar posición al servidor
      socketManager.sendMove(this.player.x, this.player.y, direction, this.currentMapId);
    }
  }

  private updateAnimation(delta: number): void {
    this.animationTimer += delta;

    if (this.animationTimer >= this.ANIMATION_SPEED) {
      this.animationTimer = 0;

      if (this.playerState.isMoving) {
        this.playerState.currentFrame = (this.playerState.currentFrame + 1) % 6;
      } else {
        this.playerState.currentFrame = 0;
      }

      // Actualizar textura del player
      const textureKey = `player-${this.playerState.direction}-${this.playerState.currentFrame}`;
      if (this.textures.exists(textureKey)) {
        this.player.setTexture(textureKey);
      }
    }
  }

  private updatePlayerNamePosition(): void {
    this.playerNameText.setPosition(this.player.x, this.player.y - 40);
  }

  private handleCombatInput(): void {
    if (Phaser.Input.Keyboard.JustDown(this.attackKey)) {
      this.performAttack();
    }

    if (Phaser.Input.Keyboard.JustDown(this.spellKey)) {
      this.castSpell();
    }
  }

  private performAttack(): void {
    if (this.attackCooldown > 0) return;

    this.isAttacking = true;
    this.attackCooldown = this.ATTACK_COOLDOWN_TIME;

    // Notificar ataque al servidor
    socketManager.sendMeleeAttack({
      x: this.player.x,
      y: this.player.y,
      direction: this.playerState.direction,
      mapId: this.currentMapId
    });

    // Efecto visual y sonido de ataque
    this.player.setTint(0xffaaaa);
    this.audioManager?.playSFX('attack');
    this.time.delayedCall(100, () => {
      this.player.clearTint();
      this.isAttacking = false;
    });

    // Calcular rango de ataque basado en dirección
    const attackRange = 50;
    let attackX = this.player.x;
    let attackY = this.player.y;

    switch (this.playerState.direction) {
      case 'north': attackY -= attackRange; break;
      case 'south': attackY += attackRange; break;
      case 'east': attackX += attackRange; break;
      case 'west': attackX -= attackRange; break;
    }

    // Verificar colisión con enemigos
    this.entities.forEach(entity => {
      if (!entity.isEnemy || entity.hp <= 0) return;

      const dist = Phaser.Math.Distance.Between(
        attackX, attackY,
        entity.sprite.x, entity.sprite.y
      );

      if (dist < 60) {
        // Daño base + bonificador de equipo
        const equipBonuses = this.getEquipmentBonuses();
        const baseDamage = 10 + Math.floor(Math.random() * 10);
        const totalDamage = baseDamage + equipBonuses.attack;
        this.damageEnemy(entity, totalDamage);
      }
    });

    // Verificar colisión con jugadores (PvP)
    this.tryPvPAttack(attackX, attackY);
  }

  // Obtener bonificadores de equipamiento desde el registry
  private getEquipmentBonuses(): { attack: number; defense: number; magicPower: number } {
    return this.registry.get('equipmentBonuses') || { attack: 0, defense: 0, magicPower: 0 };
  }

  private castSpell(): void {
    if (this.playerState.mana < 10) {
      this.events.emit('chat:message', {
        text: 'No tienes suficiente maná',
        color: '#ff4444'
      });
      return;
    }

    this.playerState.mana -= 10;
    this.emitStats();

    // Efecto visual y sonido de hechizo
    this.player.setTint(0x4444ff);
    this.audioManager?.playSFX('spell');
    this.time.delayedCall(200, () => this.player.clearTint());

    // Crear proyectil mágico
    const spellRange = 150;
    let targetX = this.player.x;
    let targetY = this.player.y;

    switch (this.playerState.direction) {
      case 'north': targetY -= spellRange; break;
      case 'south': targetY += spellRange; break;
      case 'east': targetX += spellRange; break;
      case 'west': targetX -= spellRange; break;
    }

    const spell = this.add.circle(this.player.x, this.player.y, 8, 0x4488ff);
    spell.setDepth(20);

    this.tweens.add({
      targets: spell,
      x: targetX,
      y: targetY,
      duration: 300,
      ease: 'Linear',
      onUpdate: () => {
        // Verificar colisión durante el vuelo
        this.entities.forEach(entity => {
          if (!entity.isEnemy || entity.hp <= 0) return;

          const dist = Phaser.Math.Distance.Between(
            spell.x, spell.y,
            entity.sprite.x, entity.sprite.y
          );

          if (dist < 30) {
            // Daño base de hechizo + bonificador de poder mágico
            const equipBonuses = this.getEquipmentBonuses();
            const baseDamage = 15 + Math.floor(Math.random() * 15);
            const totalDamage = baseDamage + Math.floor(equipBonuses.magicPower * 1.5);
            this.damageEnemy(entity, totalDamage);
            spell.destroy();
          }
        });
      },
      onComplete: () => spell.destroy()
    });

    this.events.emit('chat:message', {
      text: '¡Lanzaste un hechizo!',
      color: '#4488ff'
    });
  }

  private castSpellAtPosition(pointer: Phaser.Input.Pointer): void {
    if (this.selectedSpellId === null) return;

    const spell = getSpellDefinition(this.selectedSpellId);
    if (!spell) return;

    // Verificar cooldown
    const lastCast = this.spellCooldowns.get(this.selectedSpellId) || 0;
    const now = this.time.now;
    if (now - lastCast < spell.cooldown) {
      const remaining = Math.ceil((spell.cooldown - (now - lastCast)) / 1000);
      this.events.emit('chat:message', {
        text: `Cooldown: ${remaining}s`,
        color: '#ff8800'
      });
      return;
    }

    // Verificar maná
    if (this.playerState.mana < spell.manaCost) {
      this.events.emit('chat:message', {
        text: 'No tienes suficiente maná',
        color: '#ff4444'
      });
      return;
    }

    // Si el hechizo es de auto-objetivo (self), lanzar inmediatamente
    if (spell.targetType === 'self') {
      // Verificar maná
      if (this.playerState.mana < spell.manaCost) {
        this.events.emit('chat:message', {
          text: 'No tienes suficiente maná',
          color: '#ff4444'
        });
        return;
      }

      // Gastar maná y establecer cooldown
      this.playerState.mana -= spell.manaCost;
      this.spellCooldowns.set(this.selectedSpellId, now);
      this.emitStats();

      // Efecto visual
      this.player.setTint(spell.effectColor);
      this.time.delayedCall(150, () => this.player.clearTint());

      if (spell.type === 'heal') {
        this.castHealSpell(spell);
      }
      return;
    }

    // Convertir posición del click a coordenadas del mundo
    const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const targetX = worldPoint.x;
    const targetY = worldPoint.y;

    // Verificar rango (solo para hechizos con objetivo)
    const distToTarget = Phaser.Math.Distance.Between(
      this.player.x, this.player.y,
      targetX, targetY
    );

    if (spell.range > 0 && distToTarget > spell.range) {
      this.events.emit('chat:message', {
        text: 'Fuera de rango',
        color: '#ff8800'
      });
      return;
    }

    // Gastar maná y establecer cooldown
    this.playerState.mana -= spell.manaCost;
    this.spellCooldowns.set(this.selectedSpellId, now);
    this.emitStats();

    // Notificar al servidor del hechizo
    socketManager.sendSpellCast({
      spellId: this.selectedSpellId,
      fromX: this.player.x,
      fromY: this.player.y,
      targetX,
      targetY,
      mapId: this.currentMapId
    });

    // Efecto visual en el jugador
    this.player.setTint(spell.effectColor);
    this.time.delayedCall(150, () => this.player.clearTint());

    // Si es instantáneo (sin proyectil)
    if (!spell.projectileSpeed || spell.projectileSpeed === 0) {
      this.castInstantSpell(spell, targetX, targetY);
      return;
    }

    // Crear proyectil
    this.castProjectileSpell(spell, targetX, targetY);
  }

  private castHealSpell(spell: SpellDefinition): void {
    const healAmount = Math.min(spell.damage, this.playerState.maxHp - this.playerState.hp);
    this.playerState.hp += healAmount;
    this.emitStats();

    // Efecto visual de curación
    const healEffect = this.add.circle(this.player.x, this.player.y, 30, spell.effectColor, 0.5);
    healEffect.setDepth(20);

    this.tweens.add({
      targets: healEffect,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: 500,
      onComplete: () => healEffect.destroy()
    });

    // Texto de curación - estilo medieval
    this.showHealText(this.player.x, this.player.y, healAmount);

    this.events.emit('chat:message', {
      text: `${spell.name}: +${healAmount} HP`,
      color: '#44ff44'
    });
  }

  private castInstantSpell(spell: SpellDefinition, targetX: number, targetY: number): void {
    // Efecto visual en el punto de impacto
    const impactEffect = this.add.circle(targetX, targetY, spell.radius || 30, spell.effectColor, 0.6);
    impactEffect.setDepth(20);

    this.tweens.add({
      targets: impactEffect,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 400,
      onComplete: () => impactEffect.destroy()
    });

    // Aplicar daño en área
    this.applySpellDamage(spell, targetX, targetY);

    this.events.emit('chat:message', {
      text: `¡${spell.name}!`,
      color: '#' + spell.effectColor.toString(16).padStart(6, '0')
    });
  }

  private castProjectileSpell(spell: SpellDefinition, targetX: number, targetY: number): void {
    const startX = this.player.x;
    const startY = this.player.y;

    // Efecto de lanzamiento en el jugador
    const castEffect = this.add.circle(startX, startY, 20, spell.effectColor, 0.6);
    castEffect.setDepth(20);
    this.tweens.add({
      targets: castEffect,
      scale: 1.5,
      alpha: 0,
      duration: 200,
      onComplete: () => castEffect.destroy()
    });

    const projectile = this.add.circle(startX, startY, 12, spell.effectColor);
    projectile.setDepth(20);
    projectile.setStrokeStyle(2, 0xffffff, 0.5);

    // Efecto de brillo más grande
    const glow = this.add.circle(startX, startY, 18, spell.effectColor, 0.3);
    glow.setDepth(19);

    const distance = Phaser.Math.Distance.Between(startX, startY, targetX, targetY);
    const duration = (distance / (spell.projectileSpeed || 300)) * 1000;

    // Trail de partículas
    const trailInterval = this.time.addEvent({
      delay: 50,
      callback: () => {
        if (!projectile.active) return;
        const trail = this.add.circle(projectile.x, projectile.y, 6, spell.effectColor, 0.6);
        trail.setDepth(18);
        this.tweens.add({
          targets: trail,
          scale: 0.2,
          alpha: 0,
          duration: 200,
          onComplete: () => trail.destroy()
        });
      },
      repeat: Math.floor(duration / 50)
    });

    this.tweens.add({
      targets: [projectile, glow],
      x: targetX,
      y: targetY,
      duration,
      ease: 'Linear',
      onComplete: () => {
        trailInterval.destroy();

        // Efecto de impacto mejorado
        const impact = this.add.circle(targetX, targetY, spell.radius || 20, spell.effectColor, 0.8);
        impact.setDepth(20);
        impact.setStrokeStyle(3, 0xffffff, 0.6);

        // Onda de choque
        const shockwave = this.add.circle(targetX, targetY, 5);
        shockwave.setStrokeStyle(3, spell.effectColor);
        shockwave.setFillStyle(0x000000, 0);
        shockwave.setDepth(19);

        this.tweens.add({
          targets: shockwave,
          scale: 3,
          alpha: 0,
          duration: 400,
          onComplete: () => shockwave.destroy()
        });

        // Partículas de impacto
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const particle = this.add.circle(targetX, targetY, 4, spell.effectColor);
          particle.setDepth(20);

          this.tweens.add({
            targets: particle,
            x: targetX + Math.cos(angle) * 40,
            y: targetY + Math.sin(angle) * 40,
            alpha: 0,
            scale: 0.3,
            duration: 300,
            onComplete: () => particle.destroy()
          });
        }

        this.tweens.add({
          targets: impact,
          scaleX: 2.5,
          scaleY: 2.5,
          alpha: 0,
          duration: 400,
          onComplete: () => impact.destroy()
        });

        // Aplicar daño
        this.applySpellDamage(spell, targetX, targetY);

        projectile.destroy();
        glow.destroy();
      }
    });

    this.events.emit('chat:message', {
      text: `¡${spell.name}!`,
      color: '#' + spell.effectColor.toString(16).padStart(6, '0')
    });
  }

  private applySpellDamage(spell: SpellDefinition, x: number, y: number): void {
    const radius = spell.radius || 30;
    const baseDamage = spell.damage;

    this.entities.forEach(entity => {
      if (!entity.isEnemy || entity.hp <= 0) return;

      const dist = Phaser.Math.Distance.Between(x, y, entity.sprite.x, entity.sprite.y);

      if (dist <= radius) {
        // Daño disminuye con la distancia si hay radio
        const damageMultiplier = radius > 0 ? 1 - (dist / radius) * 0.5 : 1;
        const damage = Math.floor(baseDamage * damageMultiplier);

        this.damageEnemy(entity, damage);
      }
    });
  }

  private damageEnemy(entity: Entity, damage: number): void {
    entity.hp -= damage;

    // AGGRO: El enemigo ahora persigue al jugador sin importar distancia
    entity.isAggro = true;
    entity.aggroTimeout = 10000; // 10 segundos de aggro

    // Obtener índice del enemigo para sincronización
    const enemyIndex = this.entities.indexOf(entity);

    // Mostrar daño flotante y sonido
    this.showDamageText(entity.sprite.x, entity.sprite.y, damage);
    this.audioManager?.playSFX('hit');

    // Efecto de daño
    entity.sprite.setTint(0xff0000);
    this.time.delayedCall(100, () => {
      if (entity.sprite.active) {
        entity.sprite.clearTint();
      }
    });

    // Actualizar barra de vida
    if (entity.hpBar) {
      this.updateEnemyHpBar(entity.hpBar, entity.sprite.x, entity.sprite.y, Math.max(0, entity.hp), entity.maxHp);
    }

    // Notificar daño al servidor
    if (enemyIndex >= 0) {
      socketManager.sendEnemyDamage({
        mapId: this.currentMapId,
        enemyIndex,
        damage,
        newHp: Math.max(0, entity.hp),
        attackerId: socketManager.getPlayerId() || ''
      });
    }

    // Verificar muerte
    if (entity.hp <= 0) {
      this.killEnemy(entity);
    }
  }

  private showDamageText(x: number, y: number, damage: number, isCritical: boolean = false): void {
    // Estilo medieval para daño - crítico es más grande y dorado
    const text = this.add.text(x, y - 20, isCritical ? `⚔ ${damage} ⚔` : `-${damage}`, {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: isCritical ? '20px' : '16px',
      color: isCritical ? '#ffd700' : '#ff3333',
      stroke: '#000000',
      strokeThickness: isCritical ? 4 : 3,
      fontStyle: 'bold'
    });
    text.setOrigin(0.5);
    text.setDepth(100);

    // Efecto de escala inicial - crítico tiene más impacto
    text.setScale(isCritical ? 0.3 : 0.5);
    this.tweens.add({
      targets: text,
      scale: isCritical ? 1.5 : 1.2,
      duration: isCritical ? 150 : 100,
      ease: 'Back.out',
      onComplete: () => {
        this.tweens.add({
          targets: text,
          y: y - 70,
          alpha: 0,
          scale: isCritical ? 1.0 : 0.8,
          duration: isCritical ? 1100 : 900,
          ease: 'Power2',
          onComplete: () => text.destroy()
        });
      }
    });

    this.damageTexts.push(text);
  }

  private showHealText(x: number, y: number, amount: number): void {
    // Estilo medieval para curación - verde con símbolo
    const text = this.add.text(x, y - 20, `✦ +${amount} ✦`, {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '16px',
      color: '#44ff88',
      stroke: '#003311',
      strokeThickness: 3,
      fontStyle: 'bold'
    });
    text.setOrigin(0.5);
    text.setDepth(100);

    // Efecto de escala inicial
    text.setScale(0.5);
    this.tweens.add({
      targets: text,
      scale: 1.3,
      duration: 120,
      ease: 'Back.out',
      onComplete: () => {
        this.tweens.add({
          targets: text,
          y: y - 70,
          alpha: 0,
          scale: 0.9,
          duration: 1000,
          ease: 'Power2',
          onComplete: () => text.destroy()
        });
      }
    });
  }

  private showLevelUpNotification(level: number, hpBonus: number, manaBonus: number): void {
    const centerX = this.cameras.main.scrollX + this.cameras.main.width / 2;
    const centerY = this.cameras.main.scrollY + this.cameras.main.height / 2 - 50;

    // Contenedor para la notificación
    const container = this.add.container(centerX, centerY);
    container.setDepth(200);

    // Fondo semi-transparente con borde medieval
    const bg = this.add.rectangle(0, 0, 280, 120, 0x1a1510, 0.95);
    bg.setStrokeStyle(3, 0x8a6a3a);

    // Borde interior decorativo
    const innerBorder = this.add.rectangle(0, 0, 274, 114);
    innerBorder.setStrokeStyle(1, 0x5a4a38);
    innerBorder.setFillStyle(0x000000, 0);

    // Esquinas decorativas
    const cornerSize = 12;
    const corners = [
      { x: -137, y: -57 }, { x: 137, y: -57 },
      { x: -137, y: 57 }, { x: 137, y: 57 }
    ];
    const cornerRects: Phaser.GameObjects.Rectangle[] = [];
    corners.forEach(corner => {
      const c = this.add.rectangle(corner.x, corner.y, cornerSize, cornerSize, 0x8a6a3a);
      c.setStrokeStyle(1, 0xffd700);
      cornerRects.push(c);
    });

    // Título con efecto dorado
    const title = this.add.text(0, -38, '⚜ NIVEL ALCANZADO ⚜', {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '18px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 3,
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);

    // Número de nivel grande
    const levelText = this.add.text(0, 0, `${level}`, {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '36px',
      color: '#ffffff',
      stroke: '#8a6a3a',
      strokeThickness: 4,
      fontStyle: 'bold'
    });
    levelText.setOrigin(0.5);

    // Bonificaciones
    const bonusText = this.add.text(0, 38, `+${hpBonus} HP  •  +${manaBonus} Maná`, {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '14px',
      color: '#aaffaa',
      stroke: '#000000',
      strokeThickness: 2
    });
    bonusText.setOrigin(0.5);

    // Agregar todo al contenedor
    container.add([bg, innerBorder, ...cornerRects, title, levelText, bonusText]);

    // Animación de entrada
    container.setScale(0.3);
    container.setAlpha(0);

    this.tweens.add({
      targets: container,
      scale: 1,
      alpha: 1,
      duration: 300,
      ease: 'Back.out',
      onComplete: () => {
        // Efecto de brillo en el número de nivel
        this.tweens.add({
          targets: levelText,
          scale: 1.1,
          duration: 200,
          yoyo: true,
          repeat: 2
        });

        // Desvanecer después de 2.5 segundos
        this.time.delayedCall(2500, () => {
          this.tweens.add({
            targets: container,
            scale: 1.2,
            alpha: 0,
            duration: 400,
            ease: 'Power2',
            onComplete: () => container.destroy()
          });
        });
      }
    });

    // Partículas doradas alrededor
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const particle = this.add.text(
        centerX + Math.cos(angle) * 60,
        centerY + Math.sin(angle) * 40,
        '✦',
        {
          fontFamily: 'Georgia, serif',
          fontSize: '16px',
          color: '#ffd700'
        }
      );
      particle.setOrigin(0.5);
      particle.setDepth(199);
      particle.setAlpha(0);

      this.tweens.add({
        targets: particle,
        x: centerX + Math.cos(angle) * 120,
        y: centerY + Math.sin(angle) * 80,
        alpha: { from: 1, to: 0 },
        scale: { from: 1.5, to: 0.3 },
        duration: 1500,
        delay: i * 50,
        onComplete: () => particle.destroy()
      });
    }
  }

  private showRewardText(x: number, y: number, exp: number, gold: number): void {
    // Texto de experiencia - azul/púrpura
    const expText = this.add.text(x - 20, y - 30, `+${exp} XP`, {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '12px',
      color: '#aaaaff',
      stroke: '#000033',
      strokeThickness: 2,
      fontStyle: 'bold'
    });
    expText.setOrigin(0.5);
    expText.setDepth(100);

    this.tweens.add({
      targets: expText,
      y: y - 70,
      x: x - 30,
      alpha: 0,
      scale: 0.8,
      duration: 1200,
      ease: 'Power2',
      onComplete: () => expText.destroy()
    });

    // Texto de oro - dorado
    const goldText = this.add.text(x + 20, y - 30, `+${gold} ✦`, {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '12px',
      color: '#ffd700',
      stroke: '#332200',
      strokeThickness: 2,
      fontStyle: 'bold'
    });
    goldText.setOrigin(0.5);
    goldText.setDepth(100);

    this.tweens.add({
      targets: goldText,
      y: y - 70,
      x: x + 30,
      alpha: 0,
      scale: 0.8,
      duration: 1200,
      ease: 'Power2',
      onComplete: () => goldText.destroy()
    });
  }

  private showDeathParticles(x: number, y: number): void {
    // Partículas de muerte - estrellas dispersándose
    const particleChars = ['✦', '✧', '•'];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const char = particleChars[i % particleChars.length];
      const particle = this.add.text(x, y, char, {
        fontFamily: 'Georgia, serif',
        fontSize: '14px',
        color: '#cc8844'
      });
      particle.setOrigin(0.5);
      particle.setDepth(50);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 40,
        y: y + Math.sin(angle) * 30 + 10,
        alpha: 0,
        scale: 0.3,
        rotation: Math.random() * Math.PI,
        duration: 600,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      });
    }
  }

  private killEnemy(entity: Entity): void {
    const exp = entity.sprite.getData('exp') || 15;
    const gold = entity.sprite.getData('gold') || 5;
    const enemyIndex = this.entities.indexOf(entity);
    const deathX = entity.sprite.x;
    const deathY = entity.sprite.y;

    // Dar recompensas
    this.playerState.exp += exp;
    this.playerState.gold += gold;

    // Mostrar recompensas visualmente
    this.showRewardText(deathX, deathY, exp, gold);

    // Partículas de muerte
    this.showDeathParticles(deathX, deathY);

    // Sonido de muerte del enemigo
    if (entity.soundType && this.audioManager) {
      this.audioManager.playCreatureSound(entity.soundType, 'death');
    } else {
      this.audioManager?.playSFX('enemy_death');
    }

    // Verificar level up usando tabla oficial de Argentum Online
    if (this.playerState.level < MAX_LEVEL) {
      const expToLevel = getXpForLevel(this.playerState.level + 1);
      if (this.playerState.exp >= expToLevel) {
        this.playerState.exp -= expToLevel;
        this.playerState.level++;

        // Obtener recompensas según clase (por defecto warrior)
        const playerClass = this.registry.get('playerClass') || 'warrior';
        const rewards = getLevelUpRewards(this.playerState.level, playerClass);

        // Aplicar recompensas de HP y Mana
        this.playerState.maxHp += rewards.hpBonus;
        this.playerState.hp = this.playerState.maxHp;
        this.playerState.maxMana += rewards.manaBonus;
        this.playerState.mana = this.playerState.maxMana;

        this.audioManager?.playActionSound('levelUp');

        // Mostrar notificación visual de level up
        this.showLevelUpNotification(this.playerState.level, rewards.hpBonus, rewards.manaBonus);

        this.events.emit('chat:message', {
          text: `¡Subiste al nivel ${this.playerState.level}! (+${rewards.hpBonus} HP, +${rewards.manaBonus} Mana)`,
          color: '#ffd700'
        });
      }
    }

    this.emitStats();

    this.events.emit('chat:message', {
      text: `Derrotaste a ${entity.name} (+${exp} exp, +${gold} oro)`,
      color: '#ffff00'
    });

    // Notificar muerte al servidor
    if (enemyIndex >= 0) {
      socketManager.sendEnemyDeath({
        mapId: this.currentMapId,
        enemyIndex,
        killerId: socketManager.getPlayerId() || '',
        killerName: this.playerName
      });
    }

    // Animación de muerte
    entity.sprite.setTint(0x888888);
    entity.nameText.destroy();
    entity.hpBar?.destroy();

    this.tweens.add({
      targets: entity.sprite,
      alpha: 0,
      y: entity.sprite.y + 20,
      duration: 500,
      onComplete: () => {
        entity.sprite.destroy();
      }
    });

    // Respawn después de un tiempo
    this.time.delayedCall(10000, () => {
      this.respawnEnemy(entity);
    });
  }

  private respawnEnemy(oldEntity: Entity): void {
    const x = (30 + Math.random() * 15) * this.TILE_SIZE;
    const y = (5 + Math.random() * 30) * this.TILE_SIZE;

    const spriteKey = this.getEnemySpriteKey(oldEntity.name);
    const sprite = this.add.sprite(x, y, spriteKey);
    sprite.setScale(1.5);
    sprite.setDepth(10);

    const nameText = this.add.text(x, y - 40, oldEntity.name, {
      fontFamily: 'Arial',
      fontSize: '10px',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 2
    });
    nameText.setOrigin(0.5);
    nameText.setDepth(11);

    const hpBar = this.add.graphics();
    this.updateEnemyHpBar(hpBar, x, y, oldEntity.maxHp, oldEntity.maxHp);
    hpBar.setDepth(12);

    sprite.setData('exp', oldEntity.sprite.getData('exp'));
    sprite.setData('gold', oldEntity.sprite.getData('gold'));

    const newEntity: Entity = {
      sprite,
      nameText,
      name: oldEntity.name,
      hp: oldEntity.maxHp,
      maxHp: oldEntity.maxHp,
      isEnemy: true,
      direction: 'south',
      hpBar
    };

    // Reemplazar en el array
    const index = this.entities.indexOf(oldEntity);
    if (index >= 0) {
      this.entities[index] = newEntity;
    } else {
      this.entities.push(newEntity);
    }

    // Movimiento aleatorio
    this.time.addEvent({
      delay: 2000 + Math.random() * 2000,
      callback: () => this.moveEnemyRandomly(sprite, x, y),
      loop: true
    });
  }

  private updateCooldowns(delta: number): void {
    if (this.attackCooldown > 0) {
      this.attackCooldown -= delta;
    }
  }

  private cleanupDamageTexts(): void {
    this.damageTexts = this.damageTexts.filter(t => t.active);
  }

  private emitStats(): void {
    // Usar tabla oficial de XP de Argentum Online
    const expToLevel = this.playerState.level < MAX_LEVEL
      ? getXpForLevel(this.playerState.level + 1)
      : 0;

    this.events.emit('player:stats', {
      name: this.playerName,
      hp: this.playerState.hp,
      maxHp: this.playerState.maxHp,
      mana: this.playerState.mana,
      maxMana: this.playerState.maxMana,
      exp: this.playerState.exp,
      expToLevel,
      level: this.playerState.level,
      gold: this.playerState.gold
    });

    // Sincronizar HP con otros jugadores
    socketManager.sendPlayerHpUpdate({
      playerId: socketManager.getPlayerId() || '',
      hp: this.playerState.hp,
      maxHp: this.playerState.maxHp,
      mapId: this.currentMapId
    });
  }

  // ==================== PvP METHODS ====================

  /**
   * Check if current map is a safe zone (no PvP allowed)
   */
  private isInSafeZone(): boolean {
    return this.currentMapDef?.isSafeZone || false;
  }

  /**
   * Try to attack a remote player (PvP)
   * Returns true if an attack was attempted
   */
  private tryPvPAttack(attackX: number, attackY: number): boolean {
    // Don't allow PvP in safe zones
    if (this.isInSafeZone()) {
      return false;
    }

    let attackedPlayer = false;

    this.remotePlayers.forEach((rp, playerId) => {
      // Only attack players on the same map and visible
      if (rp.mapId !== this.currentMapId) return;
      if (attackedPlayer) return; // Only attack one player per swing

      const dist = Phaser.Math.Distance.Between(
        attackX, attackY,
        rp.sprite.x, rp.sprite.y
      );

      if (dist < 60) {
        // Calculate damage (base damage + equipment bonus)
        const equipBonuses = this.getEquipmentBonuses();
        const baseDamage = 10 + Math.floor(Math.random() * 10);
        const damage = baseDamage + equipBonuses.attack;

        // Send attack to server
        socketManager.sendPvPAttack({
          targetId: playerId,
          damage,
          mapId: this.currentMapId
        });

        attackedPlayer = true;
      }
    });

    return attackedPlayer;
  }

  /**
   * Handle stats update from server (regeneration, hunger, thirst)
   */
  private handleStatsUpdate(data: PlayerStatsUpdateData): void {
    const myId = socketManager.getPlayerId();

    // Only update if this is for us
    if (data.playerId !== myId) return;

    // Update local player state with server values
    this.playerState.hp = data.hp;
    this.playerState.maxHp = data.maxHp;
    this.playerState.mana = data.mana;
    this.playerState.maxMana = data.maxMana;

    // Emit stats to UI to update bars
    this.events.emit('player:stats', {
      hp: data.hp,
      maxHp: data.maxHp,
      mana: data.mana,
      maxMana: data.maxMana,
      hunger: data.hunger,
      thirst: data.thirst
    });

    gameLogger.debug(`Stats updated: HP=${data.hp}/${data.maxHp}, Mana=${data.mana}/${data.maxMana}, Hunger=${data.hunger}, Thirst=${data.thirst}`);
  }

  /**
   * Handle receiving a PvP attack event
   */
  private handlePvPAttacked(data: PvPAttackedData): void {
    const myId = socketManager.getPlayerId();

    // Check if we're the target
    if (data.targetId === myId) {
      // We were hit!
      this.playerState.hp = data.newHp;
      this.emitStats();

      // Cancelar meditación al recibir daño PvP
      if (this.isMeditating) {
        this.stopMeditation();
      }

      // Visual and sound feedback
      this.player.setTint(0xff0000);
      this.audioManager?.playSFX('player_hit');
      this.time.delayedCall(100, () => {
        this.player.clearTint();
      });

      // Show damage text
      this.showDamageText(this.player.x, this.player.y, data.damage);

      // Chat message
      this.events.emit('chat:message', {
        text: `¡${data.attackerName} te atacó por ${data.damage} de daño!`,
        color: '#ff4444'
      });
    }

    // Update attacker's visual (show attack effect)
    const attacker = this.remotePlayers.get(data.attackerId);
    if (attacker && attacker.mapId === this.currentMapId) {
      attacker.sprite.setTint(0xffaaaa);
      this.time.delayedCall(100, () => {
        if (attacker.sprite.active) {
          attacker.sprite.setTint(0xaaaaff);
        }
      });
    }

    // Update target's HP if it's a remote player
    const target = this.remotePlayers.get(data.targetId);
    if (target) {
      target.hp = data.newHp;
      if (target.hpBar) {
        this.updateRemotePlayerHpBar(target.hpBar, target.sprite.x, target.sprite.y, target.hp, target.maxHp);
      }
      // Show damage on remote player
      this.showDamageText(target.sprite.x, target.sprite.y, data.damage);
    }
  }

  /**
   * Handle criminal status change
   */
  private handleCriminalStatusChange(data: CriminalStatusData): void {
    const myId = socketManager.getPlayerId();

    // Check if it's us becoming criminal
    if (data.playerId === myId) {
      this.isPlayerCriminal = data.isCriminal;
      // Update our own name color
      this.playerNameText.setColor(data.isCriminal ? '#ff4444' : '#00ffff');

      // Warn player if they became criminal in a city
      if (data.isCriminal && this.currentMapDef.isSafeZone) {
        this.events.emit('chat:message', {
          text: '¡Los guardias te perseguirán!',
          color: '#ff4444'
        });
      }
      return;
    }

    // Update remote player
    const remotePlayer = this.remotePlayers.get(data.playerId);
    if (remotePlayer) {
      remotePlayer.isCriminal = data.isCriminal;
      // Update name color: red for criminals, cyan for innocents
      remotePlayer.nameText.setColor(data.isCriminal ? '#ff4444' : '#00ffff');
    }
  }

  /**
   * Handle PvP death
   */
  private handlePvPDeath(data: PvPDeathData): void {
    const myId = socketManager.getPlayerId();

    // Check if we died
    if (data.victimId === myId) {
      // We died!
      this.audioManager?.playSFX('player_death');

      this.events.emit('chat:message', {
        text: `¡Has sido asesinado por ${data.killerName}!`,
        color: '#ff0000'
      });

      // Respawn at safe zone (Ullathorpe)
      this.time.delayedCall(2000, () => {
        // Reset HP
        this.playerState.hp = this.playerState.maxHp;
        this.emitStats();

        // Teleport to Ullathorpe
        if (this.currentMapId !== 1) {
          // Create a fake exit to trigger map change
          const fakeExit = {
            direction: 'north' as const,
            destinationMapId: 1,
            tileRange: { start: 0, end: 0 },
            spawnPosition: { x: 15, y: 15 }
          };
          this.changeMapForced(fakeExit);
        } else {
          // Already in Ullathorpe, just move to spawn
          const spawnX = 15 * this.TILE_SIZE;
          const spawnY = 15 * this.TILE_SIZE;
          this.player.setPosition(spawnX, spawnY);
          this.playerState.x = spawnX;
          this.playerState.y = spawnY;
        }

        this.events.emit('chat:message', {
          text: 'Has resucitado en la ciudad.',
          color: '#00ffff'
        });
      });
    }

    // Remove killed remote player from view temporarily
    const victim = this.remotePlayers.get(data.victimId);
    if (victim) {
      // Death animation
      victim.sprite.setTint(0x888888);
      this.tweens.add({
        targets: victim.sprite,
        alpha: 0,
        duration: 500
      });
      victim.nameText.setVisible(false);
      victim.hpBar?.setVisible(false);
    }
  }

  /**
   * Force map change (used for death respawn)
   */
  private changeMapForced(exit: { direction: Direction; destinationMapId: number; tileRange: { start: number; end: number }; spawnPosition: { x: number; y: number } }): void {
    if (this.isTransitioning) return;

    this.isTransitioning = true;
    this.inputEnabled = false;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0);

    this.cameras.main.fadeOut(300, 0, 0, 0);

    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.cleanupCurrentMap();
      this.loadMap(exit.destinationMapId);

      const spawnX = exit.spawnPosition.x * this.TILE_SIZE;
      const spawnY = exit.spawnPosition.y * this.TILE_SIZE;
      this.player.setPosition(spawnX, spawnY);
      this.playerState.x = spawnX;
      this.playerState.y = spawnY;

      this.playerNameText.setPosition(this.player.x, this.player.y - 40);

      this.events.emit('map:changed', {
        mapId: this.currentMapId,
        mapName: this.currentMapDef.displayName
      });

      this.events.emit('player:position', { x: this.player.x, y: this.player.y });
      this.updateRemotePlayersVisibility();

      if (this.audioManager) {
        this.audioManager.playMapMusic(this.currentMapId);
        this.audioManager.startAmbientSound(this.currentMapId);
      }

      this.cameras.main.fadeIn(300, 0, 0, 0);

      this.cameras.main.once('camerafadeincomplete', () => {
        this.isTransitioning = false;
        this.inputEnabled = true;
      });
    });
  }
}
