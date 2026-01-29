import Phaser from 'phaser';
import { socketManager } from '../network/SocketManager';
import { CharacterListItem, ClassType } from '../network/types';
import {
  RaceId,
  RACES,
  RACE_LIST,
  StatRolls,
  FinalStats,
  rollStats,
  calculateFinalStats,
  calculateDerivedStats
} from '../config/Races';
import {
  ClassId,
  CLASS_DEFINITIONS,
  getAllClasses,
  calculateMaxHp,
  calculateMaxMana
} from '../config/Classes';
import { authLogger } from '../utils/Logger';
import { AudioManager, getAudioManager, initAudioManager } from '../audio';

export class CharacterSelectScene extends Phaser.Scene {
  private characters: CharacterListItem[] = [];
  private characterCards: Phaser.GameObjects.Container[] = [];
  private createCharacterButton: Phaser.GameObjects.Container | null = null;
  private selectedCharacterId: string | null = null;
  private statusText!: Phaser.GameObjects.Text;
  private createCharacterModal: Phaser.GameObjects.Container | null = null;
  private nameInput: HTMLInputElement | null = null;
  private isLoading = false;

  // Character creation state
  private selectedRace: RaceId = 'human';
  private selectedClass: ClassId = ClassId.GUERRERO;
  private currentRolls: StatRolls | null = null;
  private finalStats: FinalStats | null = null;
  private raceButtons: Map<RaceId, Phaser.GameObjects.Container> = new Map();
  private classButtons: Map<ClassId, Phaser.GameObjects.Container> = new Map();
  private statTexts: Map<string, Phaser.GameObjects.Text> = new Map();
  private diceTexts: Map<string, Phaser.GameObjects.Text> = new Map();
  private audioManager: AudioManager | null = null;

  constructor() {
    super({ key: 'CharacterSelectScene' });
  }

  async create(): Promise<void> {
    const { width, height } = this.scale;

    // Inicializar audio
    this.audioManager = getAudioManager() || initAudioManager(this);

    // Fondo
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a0a);

    // Título
    this.add.text(width / 2, 60, 'SELECCIONAR PERSONAJE', {
      fontSize: '36px',
      fontFamily: 'Georgia, serif',
      color: '#ffd700',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Status text
    this.statusText = this.add.text(width / 2, height - 50, '', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#ffcc00'
    }).setOrigin(0.5);

    // Botón de logout
    this.createLogoutButton(width);

    // Cargar personajes
    await this.loadCharacters();

    // Renderizar personajes
    this.renderCharacters();
  }

  private createLogoutButton(width: number): void {
    const btn = this.add.container(width - 80, 30);

    const bg = this.add.rectangle(0, 0, 100, 30, 0x2a2a2a)
      .setStrokeStyle(1, 0x444444);

    const text = this.add.text(0, 0, 'Cerrar sesión', {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#888888'
    }).setOrigin(0.5);

    btn.add([bg, text]);
    btn.setSize(100, 30);
    btn.setInteractive();

    btn.on('pointerover', () => {
      bg.setStrokeStyle(1, 0xffd700);
      text.setColor('#ffd700');
    });

    btn.on('pointerout', () => {
      bg.setStrokeStyle(1, 0x444444);
      text.setColor('#888888');
    });

    btn.on('pointerdown', () => {
      socketManager.logout();
      this.scene.start('AuthScene');
    });
  }

  private async loadCharacters(): Promise<void> {
    // Primero verificar si los personajes ya están en el registry (de session restore)
    const cachedCharacters = this.registry.get('characters') as CharacterListItem[] | undefined;
    if (cachedCharacters && cachedCharacters.length >= 0) {
      this.characters = cachedCharacters;
      this.registry.remove('characters'); // Limpiar cache
      this.clearStatus();
      return;
    }

    this.showStatus('Cargando personajes...', '#ffcc00');

    try {
      // Asegurar conexión antes de cargar
      if (!socketManager.isConnected()) {
        await socketManager.connect();
      }
      this.characters = await socketManager.getCharacterList();
      this.clearStatus();
    } catch (error) {
      authLogger.error('Error loading characters:', error);
      this.showStatus('Error al cargar personajes', '#ff4444');
    }
  }

  private renderCharacters(): void {
    const { width, height } = this.scale;

    // Limpiar cards anteriores
    this.characterCards.forEach(card => card.destroy());
    this.characterCards = [];

    // Limpiar botón de crear personaje anterior
    if (this.createCharacterButton) {
      this.createCharacterButton.destroy();
      this.createCharacterButton = null;
    }

    const startY = 150;
    const cardHeight = 100;
    const cardWidth = 400;
    const gap = 15;
    const maxCharacters = 5;

    // Mostrar personajes existentes
    this.characters.forEach((character, index) => {
      const y = startY + index * (cardHeight + gap);
      const card = this.createCharacterCard(width / 2, y, cardWidth, cardHeight, character);
      this.characterCards.push(card);
    });

    // Botón para crear nuevo personaje (si hay espacio)
    if (this.characters.length < maxCharacters) {
      const createY = startY + this.characters.length * (cardHeight + gap);
      this.createNewCharacterButton(width / 2, createY, cardWidth, cardHeight);
    }

    // Botón de jugar (si hay personaje seleccionado o solo uno)
    if (this.characters.length === 1) {
      this.selectedCharacterId = this.characters[0].id;
      this.highlightSelectedCard(0);
    }

    this.createPlayButton(width, height);
  }

  private createCharacterCard(x: number, y: number, width: number, height: number, character: CharacterListItem): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const isSelected = this.selectedCharacterId === character.id;

    // Fondo
    const bg = this.add.rectangle(0, 0, width, height, isSelected ? 0x3a3020 : 0x1a1a1a)
      .setStrokeStyle(2, isSelected ? 0xffd700 : 0x333333);

    // Avatar placeholder
    const avatar = this.add.rectangle(-width / 2 + 50, 0, 70, 70, 0x2a2a2a)
      .setStrokeStyle(1, 0x444444);

    // Icono de clase
    const classIcon = this.add.text(-width / 2 + 50, 0, this.getClassEmoji(character.class), {
      fontSize: '32px'
    }).setOrigin(0.5);

    // Nombre
    const name = this.add.text(-width / 2 + 100, -20, character.name, {
      fontSize: '20px',
      fontFamily: 'Georgia, serif',
      color: '#ffd700',
      fontStyle: 'bold'
    });

    // Info
    const info = this.add.text(-width / 2 + 100, 10, `Nivel ${character.level} - ${this.translateClass(character.class)}`, {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#aaaaaa'
    });

    // Última conexión
    const lastLogin = this.add.text(-width / 2 + 100, 32, `Última vez: ${this.formatDate(character.lastLogin)}`, {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#666666'
    });

    // Botón eliminar
    const deleteBtn = this.add.text(width / 2 - 30, 0, '🗑️', {
      fontSize: '20px'
    }).setOrigin(0.5).setInteractive();

    deleteBtn.on('pointerover', () => {
      deleteBtn.setScale(1.2);
    });

    deleteBtn.on('pointerout', () => {
      deleteBtn.setScale(1);
    });

    deleteBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      this.confirmDeleteCharacter(character);
    });

    container.add([bg, avatar, classIcon, name, info, lastLogin, deleteBtn]);
    container.setSize(width, height);
    container.setInteractive();
    container.setData('characterId', character.id);
    container.setData('bg', bg);

    container.on('pointerover', () => {
      if (this.selectedCharacterId !== character.id) {
        bg.setStrokeStyle(2, 0x666666);
      }
    });

    container.on('pointerout', () => {
      if (this.selectedCharacterId !== character.id) {
        bg.setStrokeStyle(2, 0x333333);
      }
    });

    container.on('pointerdown', () => {
      this.selectCharacter(character.id);
    });

    return container;
  }

  private selectCharacter(characterId: string): void {
    // Sonido de selección
    this.playClickSound();

    this.selectedCharacterId = characterId;

    // Actualizar visual de todas las cards
    this.characterCards.forEach((card, index) => {
      const cardId = card.getData('characterId');
      const bg = card.getData('bg') as Phaser.GameObjects.Rectangle;
      const isSelected = cardId === characterId;

      bg.setFillStyle(isSelected ? 0x3a3020 : 0x1a1a1a);
      bg.setStrokeStyle(2, isSelected ? 0xffd700 : 0x333333);
    });
  }

  private highlightSelectedCard(index: number): void {
    if (this.characterCards[index]) {
      const bg = this.characterCards[index].getData('bg') as Phaser.GameObjects.Rectangle;
      bg.setFillStyle(0x3a3020);
      bg.setStrokeStyle(2, 0xffd700);
    }
  }

  private createNewCharacterButton(x: number, y: number, width: number, height: number): void {
    const container = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, width, height, 0x1a1a1a)
      .setStrokeStyle(2, 0x333333, 0.5);

    const plus = this.add.text(0, -10, '+', {
      fontSize: '40px',
      fontFamily: 'Arial',
      color: '#555555'
    }).setOrigin(0.5);

    const text = this.add.text(0, 25, 'Crear nuevo personaje', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#555555'
    }).setOrigin(0.5);

    container.add([bg, plus, text]);
    container.setSize(width, height);
    container.setInteractive();

    container.on('pointerover', () => {
      bg.setStrokeStyle(2, 0xffd700);
      plus.setColor('#ffd700');
      text.setColor('#ffd700');
    });

    container.on('pointerout', () => {
      bg.setStrokeStyle(2, 0x333333, 0.5);
      plus.setColor('#555555');
      text.setColor('#555555');
    });

    container.on('pointerdown', () => {
      this.showCreateCharacterModal();
    });

    // Guardar referencia para poder destruirlo después
    this.createCharacterButton = container;
  }

  private createPlayButton(width: number, height: number): void {
    const btn = this.add.container(width / 2, height - 100);

    const bg = this.add.rectangle(0, 0, 200, 50, 0x4a3520)
      .setStrokeStyle(2, 0xffd700);

    const text = this.add.text(0, 0, 'JUGAR', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#ffd700',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    btn.add([bg, text]);
    btn.setSize(200, 50);
    btn.setInteractive();

    btn.on('pointerover', () => {
      bg.setFillStyle(0x5a4530);
    });

    btn.on('pointerout', () => {
      bg.setFillStyle(0x4a3520);
    });

    btn.on('pointerdown', () => {
      this.playWithSelectedCharacter();
    });
  }

  private async playWithSelectedCharacter(): Promise<void> {
    if (!this.selectedCharacterId) {
      this.showStatus('Selecciona un personaje primero', '#ff4444');
      return;
    }

    if (this.isLoading) return;
    this.isLoading = true;

    this.showStatus('Entrando al mundo...', '#ffcc00');

    try {
      const response = await socketManager.selectCharacter(this.selectedCharacterId);

      if (response.success) {
        // Obtener el nombre del personaje seleccionado
        const character = this.characters.find(c => c.id === this.selectedCharacterId);

        // Guardar datos en registry
        this.registry.set('playerName', character?.name || 'Unknown');
        this.registry.set('playerClass', character?.class || 'warrior');
        this.registry.set('playerId', response.id);
        this.registry.set('initialPlayers', response.players);

        // Guardar posición inicial del personaje (para persistencia)
        if (response.x !== undefined && response.y !== undefined) {
          this.registry.set('initialPosition', {
            x: response.x,
            y: response.y,
            mapId: response.mapId || 1
          });
        }

        // Guardar stats del servidor
        this.registry.set('initialStats', {
          level: response.level ?? 1,
          experience: response.experience ?? 0,
          gold: response.gold ?? 0,
          hp: response.hp ?? 100,
          maxHp: response.maxHp ?? 100,
          mana: response.mana ?? 50,
          maxMana: response.maxMana ?? 50,
          energy: response.energy ?? 100,
          maxEnergy: response.maxEnergy ?? 100,
          hunger: response.hunger ?? 100,
          thirst: response.thirst ?? 100,
          kills: response.kills ?? 0,
          deaths: response.deaths ?? 0
        });

        // Sonido de éxito
        this.playSuccessSound();

        // Ir al juego
        this.scene.start('GameScene');
      } else {
        this.playErrorSound();
        this.showStatus(response.error || 'Error al entrar', '#ff4444');
      }
    } catch (error) {
      authLogger.error('Error selecting character:', error);
      this.playErrorSound();
      const errorMessage = error instanceof Error ? error.message : 'Error de conexión';
      this.showStatus(errorMessage, '#ff4444');
    } finally {
      this.isLoading = false;
    }
  }

  private showCreateCharacterModal(): void {
    const { width, height } = this.scale;

    // Reset state
    this.selectedRace = 'human';
    this.selectedClass = ClassId.GUERRERO;
    this.currentRolls = null;
    this.finalStats = null;
    this.raceButtons.clear();
    this.classButtons.clear();
    this.statTexts.clear();
    this.diceTexts.clear();

    // Overlay
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.85);

    // Modal container
    this.createCharacterModal = this.add.container(width / 2, height / 2);

    // Modal dimensions - wider to accommodate class selection
    const modalWidth = 900;
    const modalHeight = 580;

    // Outer border glow effect
    const outerGlow = this.add.rectangle(0, 0, modalWidth + 4, modalHeight + 4, 0x000000, 0)
      .setStrokeStyle(4, 0x8B6914, 0.5);

    // Modal background with gradient effect
    const modalBg = this.add.rectangle(0, 0, modalWidth, modalHeight, 0x12100D)
      .setStrokeStyle(2, 0xffd700);

    // Inner panel effect
    const innerPanel = this.add.rectangle(0, 0, modalWidth - 20, modalHeight - 20, 0x1a1714)
      .setStrokeStyle(1, 0x3a3530);

    // Title bar
    const titleBar = this.add.rectangle(0, -modalHeight / 2 + 35, modalWidth - 40, 50, 0x2a2520)
      .setStrokeStyle(1, 0x4a4540);

    const title = this.add.text(0, -modalHeight / 2 + 35, '⚔ CREAR PERSONAJE ⚔', {
      fontSize: '24px',
      fontFamily: 'Georgia, serif',
      color: '#ffd700',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.createCharacterModal.add([overlay, outerGlow, modalBg, innerPanel, titleBar, title]);

    // === SECCIÓN SUPERIOR: Nombre ===
    const nameY = -modalHeight / 2 + 95;

    const nameLabel = this.add.text(-modalWidth / 2 + 40, nameY, 'NOMBRE:', {
      fontSize: '13px',
      fontFamily: 'Arial',
      color: '#c0a060',
      fontStyle: 'bold'
    });

    // Name input background (visual)
    const nameInputBg = this.add.rectangle(80, nameY + 2, 220, 32, 0x0a0a0a)
      .setStrokeStyle(1, 0x4a4540)
      .setOrigin(0, 0.5);

    this.createCharacterModal.add([nameLabel, nameInputBg]);

    // HTML Input - posicionado sobre el fondo visual
    this.nameInput = document.createElement('input');
    this.nameInput.type = 'text';
    this.nameInput.placeholder = 'Ingresa un nombre...';
    this.nameInput.maxLength = 15;

    // Calcular posición absoluta basada en el canvas
    const canvas = this.game.canvas;
    const canvasRect = canvas.getBoundingClientRect();
    const scaleX = canvasRect.width / this.scale.width;
    const scaleY = canvasRect.height / this.scale.height;

    // Posición del input relativa al modal (80, nameY) con el modal centrado
    const inputX = canvasRect.left + (width / 2 + 80) * scaleX;
    const inputY = canvasRect.top + (height / 2 + nameY) * scaleY;

    this.nameInput.style.cssText = `
      position: fixed;
      left: ${inputX}px;
      top: ${inputY}px;
      transform: translateY(-50%);
      width: ${210 * scaleX}px;
      padding: 8px 10px;
      background: transparent;
      border: none;
      color: #fff;
      font-size: ${14 * scaleY}px;
      font-family: Arial, sans-serif;
      outline: none;
      box-sizing: border-box;
    `;
    this.nameInput.onkeydown = (e) => {
      if (e.key === 'Escape') this.hideCreateCharacterModal();
    };
    document.body.appendChild(this.nameInput);
    setTimeout(() => this.nameInput?.focus(), 100);

    // === TRES PANELES: Raza | Clase | Stats ===
    const panelY = 40;
    const leftPanelX = -300;
    const centerPanelX = 0;
    const rightPanelX = 300;

    // Panel izquierdo - Razas
    const leftPanel = this.add.rectangle(leftPanelX, panelY, 240, 300, 0x0f0d0a)
      .setStrokeStyle(1, 0x3a3530);

    const raceTitle = this.add.text(leftPanelX, panelY - 135, '📜 RAZA', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#c0a060',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.createCharacterModal.add([leftPanel, raceTitle]);

    // Race buttons
    RACE_LIST.forEach((race, index) => {
      const raceBtn = this.createRaceButton(leftPanelX, panelY - 95 + index * 42, race.id);
      this.createCharacterModal!.add(raceBtn);
      this.raceButtons.set(race.id, raceBtn);
    });

    // Panel central - Clases
    const centerPanel = this.add.rectangle(centerPanelX, panelY, 240, 300, 0x0f0d0a)
      .setStrokeStyle(1, 0x3a3530);

    const classTitle = this.add.text(centerPanelX, panelY - 135, '⚔️ CLASE', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#c0a060',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.createCharacterModal.add([centerPanel, classTitle]);

    // Class buttons - 2 columns, 4 rows
    const allClasses = getAllClasses();
    allClasses.forEach((charClass, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = centerPanelX - 55 + col * 110;
      const y = panelY - 100 + row * 50;
      const classBtn = this.createClassButton(x, y, charClass.id);
      this.createCharacterModal!.add(classBtn);
      this.classButtons.set(charClass.id, classBtn);
    });

    // Panel derecho - Stats
    const rightPanel = this.add.rectangle(rightPanelX, panelY, 240, 300, 0x0f0d0a)
      .setStrokeStyle(1, 0x3a3530);

    const statsTitle = this.add.text(rightPanelX, panelY - 135, '🎲 ATRIBUTOS', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#c0a060',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.createCharacterModal.add([rightPanel, statsTitle]);

    // Roll dice button
    const rollBtn = this.createDiceRollButton(rightPanelX, panelY - 100);
    this.createCharacterModal.add(rollBtn);

    // Stats table header
    const headerY = panelY - 65;
    const statHeaderLabel = this.add.text(rightPanelX - 95, headerY, 'Stat', { fontSize: '10px', color: '#666' });
    const diceHeaderLabel = this.add.text(rightPanelX - 15, headerY, 'Dados', { fontSize: '10px', color: '#666' }).setOrigin(0.5);
    const modHeaderLabel = this.add.text(rightPanelX + 40, headerY, 'Mod', { fontSize: '10px', color: '#666' }).setOrigin(0.5);
    const totalHeaderLabel = this.add.text(rightPanelX + 85, headerY, 'Total', { fontSize: '10px', color: '#666' }).setOrigin(0.5);
    this.createCharacterModal.add([statHeaderLabel, diceHeaderLabel, modHeaderLabel, totalHeaderLabel]);

    // Stats display
    const statNames = ['strength', 'agility', 'intelligence', 'charisma', 'constitution'];
    const statLabels = ['FUE', 'AGI', 'INT', 'CAR', 'CON'];
    const statFullNames = ['Fuerza', 'Agilidad', 'Inteligencia', 'Carisma', 'Constitución'];

    statNames.forEach((stat, index) => {
      const y = panelY - 45 + index * 26;
      this.createStatRow(rightPanelX, y, stat, statLabels[index], statFullNames[index]);
    });

    // Derived stats (HP, Mana)
    const derivedY = panelY + 95;
    const derivedBg = this.add.rectangle(rightPanelX, derivedY, 200, 30, 0x1a1510)
      .setStrokeStyle(1, 0x3a3530);

    const hpIcon = this.add.text(rightPanelX - 80, derivedY, '❤️', { fontSize: '14px' }).setOrigin(0.5);
    const hpValue = this.add.text(rightPanelX - 50, derivedY, '--', {
      fontSize: '16px', fontFamily: 'Arial', color: '#ff6666', fontStyle: 'bold'
    }).setOrigin(0.5);
    this.statTexts.set('hp', hpValue);

    const manaIcon = this.add.text(rightPanelX + 25, derivedY, '💧', { fontSize: '14px' }).setOrigin(0.5);
    const manaValue = this.add.text(rightPanelX + 55, derivedY, '--', {
      fontSize: '16px', fontFamily: 'Arial', color: '#6699ff', fontStyle: 'bold'
    }).setOrigin(0.5);
    this.statTexts.set('mana', manaValue);

    this.createCharacterModal.add([derivedBg, hpIcon, hpValue, manaIcon, manaValue]);

    // === DESCRIPCIÓN DE CLASE (abajo) ===
    const descY = modalHeight / 2 - 90;
    const descBg = this.add.rectangle(0, descY, modalWidth - 60, 50, 0x1a1510)
      .setStrokeStyle(1, 0x3a3530);
    const classDesc = this.add.text(0, descY, CLASS_DEFINITIONS[this.selectedClass].description, {
      fontSize: '11px',
      fontFamily: 'Arial',
      color: '#999',
      wordWrap: { width: modalWidth - 80 },
      align: 'center'
    }).setOrigin(0.5);
    this.createCharacterModal.add([descBg, classDesc]);
    this.createCharacterModal.setData('classDesc', classDesc);

    // === BOTONES ===
    const btnY = modalHeight / 2 - 30;
    const createBtn = this.createModalButton(-90, btnY, '✓ CREAR', 0x2a4a2a, () => this.submitCreateCharacter(), 0x44aa44);
    const cancelBtn = this.createModalButton(90, btnY, '✗ CANCELAR', 0x4a2a2a, () => this.hideCreateCharacterModal(), 0xaa4444);
    this.createCharacterModal.add([createBtn, cancelBtn]);

    this.createCharacterModal.setData('overlay', overlay);

    // Update race selection visual
    this.updateRaceSelection();
  }

  private createRaceButton(x: number, y: number, raceId: RaceId): Phaser.GameObjects.Container {
    const race = RACES[raceId];
    const container = this.add.container(x, y);
    const isSelected = this.selectedRace === raceId;

    // Race icons
    const raceIcons: Record<RaceId, string> = {
      human: '👤',
      elf: '🧝',
      dark_elf: '🧛',
      dwarf: '🧔',
      gnome: '🎩'
    };

    const bg = this.add.rectangle(0, 0, 230, 36, isSelected ? 0x3a3020 : 0x15130f)
      .setStrokeStyle(isSelected ? 2 : 1, isSelected ? 0xffd700 : 0x3a3530);

    const icon = this.add.text(-100, 0, raceIcons[raceId], {
      fontSize: '18px'
    }).setOrigin(0.5);

    const name = this.add.text(-70, 0, race.name, {
      fontSize: '13px',
      fontFamily: 'Arial',
      color: isSelected ? '#ffd700' : '#aaa',
      fontStyle: 'bold'
    }).setOrigin(0, 0.5);

    // Mostrar modificadores con colores
    const mods = race.modifiers;
    const modParts: string[] = [];
    if (mods.strength !== 0) modParts.push(`F${mods.strength > 0 ? '+' : ''}${mods.strength}`);
    if (mods.agility !== 0) modParts.push(`A${mods.agility > 0 ? '+' : ''}${mods.agility}`);
    if (mods.intelligence !== 0) modParts.push(`I${mods.intelligence > 0 ? '+' : ''}${mods.intelligence}`);

    const modText = this.add.text(100, 0, modParts.slice(0, 3).join(' '), {
      fontSize: '10px',
      fontFamily: 'monospace',
      color: '#666'
    }).setOrigin(1, 0.5);

    container.add([bg, icon, name, modText]);
    container.setSize(230, 36);
    container.setInteractive();
    container.setData('bg', bg);
    container.setData('name', name);
    container.setData('raceId', raceId);

    container.on('pointerover', () => {
      if (this.selectedRace !== raceId) {
        bg.setStrokeStyle(1, 0x5a5550);
        bg.setFillStyle(0x1f1d18);
      }
    });

    container.on('pointerout', () => {
      if (this.selectedRace !== raceId) {
        bg.setStrokeStyle(1, 0x3a3530);
        bg.setFillStyle(0x15130f);
      }
    });

    container.on('pointerdown', () => {
      this.selectedRace = raceId;
      this.updateRaceSelection();
      this.updateStatsDisplay();
    });

    return container;
  }

  private createClassButton(x: number, y: number, classId: ClassId): Phaser.GameObjects.Container {
    const charClass = CLASS_DEFINITIONS[classId];
    const container = this.add.container(x, y);
    const isSelected = this.selectedClass === classId;

    // Class icons
    const classIcons: Record<ClassId, string> = {
      [ClassId.GUERRERO]: '⚔️',
      [ClassId.MAGO]: '🔮',
      [ClassId.PALADIN]: '🛡️',
      [ClassId.CLERIGO]: '✝️',
      [ClassId.ASESINO]: '🗡️',
      [ClassId.BARDO]: '🎵',
      [ClassId.DRUIDA]: '🌿',
      [ClassId.ARQUERO]: '🏹'
    };

    const bg = this.add.rectangle(0, 0, 100, 42, isSelected ? 0x3a3020 : 0x15130f)
      .setStrokeStyle(isSelected ? 2 : 1, isSelected ? 0xffd700 : 0x3a3530);

    const icon = this.add.text(0, -8, classIcons[classId], {
      fontSize: '16px'
    }).setOrigin(0.5);

    const name = this.add.text(0, 12, charClass.name, {
      fontSize: '10px',
      fontFamily: 'Arial',
      color: isSelected ? '#ffd700' : '#aaa',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    container.add([bg, icon, name]);
    container.setSize(100, 42);
    container.setInteractive();
    container.setData('bg', bg);
    container.setData('name', name);
    container.setData('classId', classId);

    container.on('pointerover', () => {
      if (this.selectedClass !== classId) {
        bg.setStrokeStyle(1, 0x5a5550);
        bg.setFillStyle(0x1f1d18);
      }
    });

    container.on('pointerout', () => {
      if (this.selectedClass !== classId) {
        bg.setStrokeStyle(1, 0x3a3530);
        bg.setFillStyle(0x15130f);
      }
    });

    container.on('pointerdown', () => {
      this.selectedClass = classId;
      this.updateClassSelection();
      this.updateStatsDisplay();
    });

    return container;
  }

  private updateClassSelection(): void {
    this.classButtons.forEach((btn, classId) => {
      const isSelected = this.selectedClass === classId;
      const bg = btn.getData('bg') as Phaser.GameObjects.Rectangle;
      const name = btn.getData('name') as Phaser.GameObjects.Text;

      bg.setFillStyle(isSelected ? 0x3a3020 : 0x15130f);
      bg.setStrokeStyle(isSelected ? 2 : 1, isSelected ? 0xffd700 : 0x3a3530);
      name.setColor(isSelected ? '#ffd700' : '#aaa');
    });

    // Update description
    const classDesc = this.createCharacterModal?.getData('classDesc') as Phaser.GameObjects.Text;
    if (classDesc) {
      classDesc.setText(CLASS_DEFINITIONS[this.selectedClass].description);
    }
  }

  private updateRaceSelection(): void {
    this.raceButtons.forEach((btn, raceId) => {
      const isSelected = this.selectedRace === raceId;
      const bg = btn.getData('bg') as Phaser.GameObjects.Rectangle;
      const name = btn.getData('name') as Phaser.GameObjects.Text;

      bg.setFillStyle(isSelected ? 0x3a3020 : 0x15130f);
      bg.setStrokeStyle(isSelected ? 2 : 1, isSelected ? 0xffd700 : 0x3a3530);
      name.setColor(isSelected ? '#ffd700' : '#aaa');
    });
  }

  private createDiceRollButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, 180, 28, 0x2a4a2a)
      .setStrokeStyle(1, 0x44aa44);

    const text = this.add.text(0, 0, '🎲  TIRAR DADOS', {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#44ff44',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(180, 28);
    container.setInteractive();

    container.on('pointerover', () => {
      bg.setFillStyle(0x3a6a3a);
      text.setColor('#66ff66');
    });

    container.on('pointerout', () => {
      bg.setFillStyle(0x2a4a2a);
      text.setColor('#44ff44');
    });

    container.on('pointerdown', () => {
      this.rollDiceAnimation();
    });

    return container;
  }

  private createStatRow(x: number, y: number, statKey: string, label: string, _fullName: string): void {
    // Row background for alternating colors
    const rowBg = this.add.rectangle(x, y, 220, 24, 0x12100d, 0.5);

    // Label (short)
    const statLabel = this.add.text(x - 100, y, label, {
      fontSize: '11px',
      fontFamily: 'Arial',
      color: '#c0a060',
      fontStyle: 'bold'
    }).setOrigin(0, 0.5);

    // Dice roll display [d1,d2,d3]
    const diceText = this.add.text(x - 15, y, '[?,?,?]', {
      fontSize: '11px',
      fontFamily: 'monospace',
      color: '#555'
    }).setOrigin(0.5);
    this.diceTexts.set(statKey, diceText);

    // Modifier display
    const modText = this.add.text(x + 45, y, '', {
      fontSize: '11px',
      fontFamily: 'Arial',
      color: '#888'
    }).setOrigin(0.5);
    this.statTexts.set(statKey + '_mod', modText);

    // Final value
    const finalText = this.add.text(x + 95, y, '--', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#fff',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.statTexts.set(statKey, finalText);

    this.createCharacterModal!.add([rowBg, statLabel, diceText, modText, finalText]);
  }

  private rollDiceAnimation(): void {
    // Reproducir sonido de dados
    this.playDiceSound();

    // Animación de tirada de dados
    let rollCount = 0;
    const maxRolls = 10;

    const rollInterval = this.time.addEvent({
      delay: 50,
      callback: () => {
        rollCount++;

        // Mostrar valores aleatorios durante la animación
        const tempRolls = rollStats();
        this.updateDiceDisplay(tempRolls, rollCount < maxRolls);

        if (rollCount >= maxRolls) {
          rollInterval.remove();
          // Tirada final
          this.currentRolls = rollStats();
          this.updateDiceDisplay(this.currentRolls, false);
          this.updateStatsDisplay();

          // Sonido de resultado
          this.playDiceResultSound();
        }
      },
      repeat: maxRolls - 1
    });
  }

  private updateDiceDisplay(rolls: StatRolls, isAnimating: boolean): void {
    const statKeys = ['strength', 'agility', 'intelligence', 'charisma', 'constitution'] as const;

    statKeys.forEach(stat => {
      const diceText = this.diceTexts.get(stat);
      if (diceText) {
        const roll = rolls[stat];
        const diceStr = `[${roll.dice.join(',')}]`;
        diceText.setText(diceStr);
        diceText.setColor(isAnimating ? '#ffff00' : '#88ff88');
      }
    });
  }

  private updateStatsDisplay(): void {
    if (!this.currentRolls) return;

    this.finalStats = calculateFinalStats(this.currentRolls, this.selectedRace);
    const modifiers = RACES[this.selectedRace].modifiers;

    const statKeys = ['strength', 'agility', 'intelligence', 'charisma', 'constitution'] as const;

    statKeys.forEach(stat => {
      // Modifier text
      const modText = this.statTexts.get(stat + '_mod');
      const mod = modifiers[stat];
      if (modText) {
        if (mod !== 0) {
          modText.setText(mod > 0 ? `+${mod}` : `${mod}`);
          modText.setColor(mod > 0 ? '#44ff44' : '#ff4444');
        } else {
          modText.setText('');
        }
      }

      // Final value
      const finalText = this.statTexts.get(stat);
      if (finalText) {
        finalText.setText(this.finalStats![stat].toString());
      }
    });

    // HP and Mana based on class
    const baseHp = 50 + this.finalStats.constitution * 3;
    const baseMana = 20 + this.finalStats.intelligence * 2;
    const maxHp = calculateMaxHp(this.selectedClass, 1, baseHp);
    const maxMana = calculateMaxMana(this.selectedClass, 1, baseMana);

    const hpText = this.statTexts.get('hp');
    const manaText = this.statTexts.get('mana');
    if (hpText) hpText.setText(maxHp.toString());
    if (manaText) manaText.setText(maxMana.toString());
  }

  private createModalButton(x: number, y: number, label: string, color: number, onClick: () => void, borderColor: number = 0xffd700): Phaser.GameObjects.Container {
    const btn = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, 120, 32, color)
      .setStrokeStyle(2, borderColor);

    const text = this.add.text(0, 0, label, {
      fontSize: '13px',
      fontFamily: 'Arial',
      color: '#fff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    btn.add([bg, text]);
    btn.setSize(120, 32);
    btn.setInteractive();

    btn.on('pointerover', () => {
      bg.setFillStyle(color + 0x151515);
      text.setColor('#ffd700');
    });
    btn.on('pointerout', () => {
      bg.setFillStyle(color);
      text.setColor('#fff');
    });
    btn.on('pointerdown', onClick);

    return btn;
  }

  private async submitCreateCharacter(): Promise<void> {
    if (!this.nameInput || this.isLoading) return;

    const name = this.nameInput.value.trim();

    // Validaciones
    if (name.length < 3 || name.length > 15) {
      this.showStatus('El nombre debe tener entre 3 y 15 caracteres', '#ff4444');
      return;
    }

    if (!/^[a-zA-Z0-9]+$/.test(name)) {
      this.showStatus('Solo letras y números permitidos', '#ff4444');
      return;
    }

    // Verificar que se hayan tirado los dados
    if (!this.finalStats) {
      this.showStatus('¡Debes tirar los dados primero!', '#ff4444');
      return;
    }

    this.isLoading = true;
    this.showStatus('Creando personaje...', '#ffcc00');

    // Calculate HP/Mana based on class
    const baseHp = 50 + this.finalStats.constitution * 3;
    const baseMana = 20 + this.finalStats.intelligence * 2;
    const maxHp = calculateMaxHp(this.selectedClass, 1, baseHp);
    const maxMana = calculateMaxMana(this.selectedClass, 1, baseMana);

    // Map ClassId to class name string
    const classNames: Record<ClassId, ClassType> = {
      [ClassId.GUERRERO]: 'warrior',
      [ClassId.MAGO]: 'mage',
      [ClassId.PALADIN]: 'paladin',
      [ClassId.CLERIGO]: 'cleric',
      [ClassId.ASESINO]: 'assassin',
      [ClassId.BARDO]: 'bard',
      [ClassId.DRUIDA]: 'druid',
      [ClassId.ARQUERO]: 'archer'
    };

    try {
      const response = await socketManager.createCharacter(name, {
        race: this.selectedRace,
        class: classNames[this.selectedClass],
        strength: this.finalStats.strength,
        agility: this.finalStats.agility,
        intelligence: this.finalStats.intelligence,
        charisma: this.finalStats.charisma,
        constitution: this.finalStats.constitution,
        maxHp,
        maxMana
      });

      if (response.success && response.character) {
        this.characters.push(response.character);
        this.hideCreateCharacterModal();
        this.renderCharacters();
        this.selectCharacter(response.character.id);
        this.playSuccessSound();
        this.showStatus('¡Personaje creado!', '#44ff44');

        // Limpiar mensaje después de 2 segundos
        this.time.delayedCall(2000, () => this.clearStatus());
      } else {
        this.playErrorSound();
        this.showStatus(response.error || 'Error al crear personaje', '#ff4444');
      }
    } catch (error) {
      authLogger.error('Error creating character:', error);
      this.playErrorSound();
      this.showStatus('Error de conexión', '#ff4444');
    } finally {
      this.isLoading = false;
    }
  }

  private hideCreateCharacterModal(): void {
    if (this.nameInput && this.nameInput.parentNode) {
      this.nameInput.parentNode.removeChild(this.nameInput);
      this.nameInput = null;
    }

    if (this.createCharacterModal) {
      const overlay = this.createCharacterModal.getData('overlay') as Phaser.GameObjects.Rectangle;
      if (overlay) overlay.destroy();
      this.createCharacterModal.destroy();
      this.createCharacterModal = null;
    }
  }

  private confirmDeleteCharacter(character: CharacterListItem): void {
    // Simple confirm usando el navegador
    if (confirm(`¿Eliminar el personaje "${character.name}"?\nEsta acción no se puede deshacer.`)) {
      this.deleteCharacter(character.id);
    }
  }

  private async deleteCharacter(characterId: string): Promise<void> {
    if (this.isLoading) return;

    this.isLoading = true;
    this.showStatus('Eliminando personaje...', '#ffcc00');

    try {
      const response = await socketManager.deleteCharacter(characterId);

      if (response.success) {
        this.characters = this.characters.filter(c => c.id !== characterId);
        if (this.selectedCharacterId === characterId) {
          this.selectedCharacterId = null;
        }
        this.renderCharacters();
        this.playSuccessSound();
        this.showStatus('Personaje eliminado', '#44ff44');
        this.time.delayedCall(2000, () => this.clearStatus());
      } else {
        this.playErrorSound();
        this.showStatus(response.error || 'Error al eliminar', '#ff4444');
      }
    } catch (error) {
      authLogger.error('Error deleting character:', error);
      this.playErrorSound();
      this.showStatus('Error de conexión', '#ff4444');
    } finally {
      this.isLoading = false;
    }
  }

  private getClassEmoji(className: string): string {
    const emojis: Record<string, string> = {
      warrior: '⚔️',
      mage: '🔮',
      archer: '🏹',
      cleric: '✝️',
      assassin: '🗡️',
      paladin: '🛡️',
      druid: '🌿',
      bard: '🎵'
    };
    return emojis[className] || '👤';
  }

  private translateClass(className: string): string {
    const translations: Record<string, string> = {
      warrior: 'Guerrero',
      mage: 'Mago',
      archer: 'Arquero',
      cleric: 'Clérigo',
      assassin: 'Asesino',
      paladin: 'Paladín',
      druid: 'Druida',
      bard: 'Bardo'
    };
    return translations[className] || className;
  }

  private formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));

      if (days === 0) return 'Hoy';
      if (days === 1) return 'Ayer';
      if (days < 7) return `Hace ${days} días`;

      return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit' });
    } catch {
      return 'Desconocido';
    }
  }

  private showStatus(message: string, color: string): void {
    this.statusText.setText(message);
    this.statusText.setColor(color);
  }

  private clearStatus(): void {
    this.statusText.setText('');
  }

  shutdown(): void {
    this.hideCreateCharacterModal();
  }

  // === SOUND EFFECTS ===

  private playDiceSound(): void {
    // Usar sonido real de dados del Argentum
    this.audioManager?.playSFX('sfx_cupdice');
  }

  private playDiceResultSound(): void {
    // Sonido de resultado (campanitas)
    this.audioManager?.playSoundById(106);
  }

  private playClickSound(): void {
    this.audioManager?.playSoundById(210);
  }

  private playSuccessSound(): void {
    this.audioManager?.playSoundById(554); // Level up
  }

  private playErrorSound(): void {
    this.audioManager?.playSoundById(10); // Golpe recibido
  }
}
