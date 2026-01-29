import Phaser from 'phaser';
import { GAME_CONFIG, PlayerStats, DEFAULT_PLAYER_STATS, InventoryItem } from '../config/GameConfig';
import { StatBar } from '../ui/components/StatBar';
import { InventoryGrid } from '../ui/components/InventoryGrid';
import { SpellGrid } from '../ui/components/SpellGrid';
import { MiniMap } from '../ui/components/MiniMap';
import { ChatBox } from '../ui/components/ChatBox';
import { ActionButton } from '../ui/components/ActionButton';
import { OptionsPanel } from '../ui/components/OptionsPanel';
import { StatsPanel } from '../ui/components/StatsPanel';
import { getItemDefinition, ItemDefinition } from '../config/ItemDefinitions';
import { getStartingSpellsForClass } from '../config/SpellDefinitions';
import { uiLogger } from '../utils/Logger';

export class UIScene extends Phaser.Scene {
  // Componentes de UI
  private sidebarBg!: Phaser.GameObjects.Rectangle;
  private playerStats: PlayerStats = { ...DEFAULT_PLAYER_STATS };

  // Barras de estado
  private hpBar!: StatBar;
  private manaBar!: StatBar;
  private energyBar!: StatBar;
  private hungerBar!: StatBar;
  private thirstBar!: StatBar;
  private expBar!: StatBar;

  // Otros componentes
  private inventory!: InventoryGrid;
  private spellGrid!: SpellGrid;
  private miniMap!: MiniMap;
  private chatBox!: ChatBox;

  // Textos
  private nameText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private goldText!: Phaser.GameObjects.Text;
  private positionText!: Phaser.GameObjects.Text;
  private locationText!: Phaser.GameObjects.Text;

  // Tabs
  private activeTab: 'inventory' | 'spells' = 'inventory';

  // Clases sin magia
  private canUseMagic: boolean = true;
  private manaLabel!: Phaser.GameObjects.Text;
  private spellsTab!: Phaser.GameObjects.Container;

  // Modals/Panels
  private optionsPanel!: OptionsPanel;
  private statsPanel!: StatsPanel;

  constructor() {
    super({ key: 'UIScene' });
  }

  create(): void {
    const { WIDTH, HEIGHT, UI, COLORS } = GAME_CONFIG;

    // Obtener nombre del jugador del registry
    const playerName = this.registry.get('playerName');
    if (playerName) {
      this.playerStats.name = playerName;
    }

    // Área de juego (izquierda)
    const gameAreaWidth = WIDTH - UI.SIDEBAR_WIDTH;

    // ============ SIDEBAR DERECHO ============
    this.createSidebar(gameAreaWidth, HEIGHT);

    // ============ CHAT BOX (ABAJO IZQUIERDA) ============
    this.chatBox = new ChatBox(this, {
      x: 5,
      y: HEIGHT - UI.CHAT_HEIGHT - 5,
      width: gameAreaWidth - 10,
      height: UI.CHAT_HEIGHT
    });

    // ============ LOCATION TEXT (ARRIBA DEL ÁREA DE JUEGO) - estilo medieval ============
    this.locationText = this.add.text(
      gameAreaWidth - 10,
      5,
      '⚜ Ciudad de Ullathorpe ⚜',
      {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: '14px',
        color: '#ffd700',
        backgroundColor: '#1a1510dd',
        padding: { x: 12, y: 6 },
        stroke: '#000000',
        strokeThickness: 1
      }
    );
    this.locationText.setOrigin(1, 0);

    // ============ FPS COUNTER (discreto) ============
    const fpsText = this.add.text(5, 5, 'FPS: 0', {
      fontFamily: 'Georgia, serif',
      fontSize: '10px',
      color: '#6a5a4a'
    });

    // Actualizar FPS
    this.time.addEvent({
      delay: 500,
      callback: () => {
        fpsText.setText(`FPS: ${Math.round(this.game.loop.actualFps)}`);
      },
      loop: true
    });

    // ============ ESCUCHAR EVENTOS DEL JUEGO ============
    this.setupEventListeners();

    // ============ INICIALIZAR CON ITEMS DE EJEMPLO ============
    this.addSampleItems();

    // Inicializar registry con bonificadores de equipo
    this.updateEquipmentRegistry();

    // Asegurar que UIScene puede recibir input incluso cuando GameScene está activa
    this.input.setTopOnly(false);
  }

  private createSidebar(startX: number, height: number): void {
    const { UI, COLORS } = GAME_CONFIG;
    const sidebarX = startX;

    // ============ FONDO MEDIEVAL DEL SIDEBAR ============
    // Fondo principal oscuro
    this.sidebarBg = this.add.rectangle(
      sidebarX + UI.SIDEBAR_WIDTH / 2,
      height / 2,
      UI.SIDEBAR_WIDTH,
      height,
      0x1a1510
    );

    // Borde decorativo medieval (doble línea)
    const outerBorder = this.add.rectangle(
      sidebarX + UI.SIDEBAR_WIDTH / 2,
      height / 2,
      UI.SIDEBAR_WIDTH - 2,
      height - 2
    );
    outerBorder.setStrokeStyle(3, 0x5a4a38);
    outerBorder.setFillStyle(0x000000, 0);

    const innerBorder = this.add.rectangle(
      sidebarX + UI.SIDEBAR_WIDTH / 2,
      height / 2,
      UI.SIDEBAR_WIDTH - 8,
      height - 8
    );
    innerBorder.setStrokeStyle(1, 0x3a2a18);
    innerBorder.setFillStyle(0x000000, 0);

    // Esquinas decorativas
    const cornerSize = 12;
    const corners = [
      { x: sidebarX + 6, y: 6 },
      { x: sidebarX + UI.SIDEBAR_WIDTH - 6, y: 6 },
      { x: sidebarX + 6, y: height - 6 },
      { x: sidebarX + UI.SIDEBAR_WIDTH - 6, y: height - 6 }
    ];
    corners.forEach(corner => {
      const dec = this.add.rectangle(corner.x, corner.y, cornerSize, cornerSize, 0x8a6a3a);
      dec.setStrokeStyle(1, 0x5a4a2a);
    });

    let currentY = 15;

    // ============ NOMBRE Y NIVEL (estilo medieval) ============
    this.nameText = this.add.text(
      sidebarX + UI.SIDEBAR_WIDTH / 2,
      currentY,
      this.playerStats.name,
      {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: '18px',
        color: '#ffd700',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 2
      }
    );
    this.nameText.setOrigin(0.5, 0);
    currentY += 28;

    this.levelText = this.add.text(
      sidebarX + UI.SIDEBAR_WIDTH / 2,
      currentY,
      `— Nivel ${this.playerStats.level} —`,
      {
        fontFamily: 'Georgia, serif',
        fontSize: '13px',
        color: '#c0a080'
      }
    );
    this.levelText.setOrigin(0.5, 0);
    currentY += 25;

    // ============ BARRA DE EXPERIENCIA ============
    this.expBar = new StatBar(this, {
      x: sidebarX + 15,
      y: currentY,
      width: UI.SIDEBAR_WIDTH - 30,
      height: 12,
      fillColor: COLORS.EXP_BAR,
      showText: true
    });
    this.expBar.setValue(this.playerStats.exp, this.playerStats.expToLevel);
    currentY += 25;

    // ============ MINIMAPA ============
    this.miniMap = new MiniMap(this, {
      x: sidebarX + 15,
      y: currentY,
      width: UI.SIDEBAR_WIDTH - 30,
      height: 90,
      mapWidth: 50,
      mapHeight: 38
    });
    currentY += 100;

    // ============ TABS (INVENTORY / SPELLS) ============
    this.createTabs(sidebarX, currentY);
    currentY += 30;

    // ============ INVENTARIO ============
    const invX = sidebarX + (UI.SIDEBAR_WIDTH - (5 * 38)) / 2;
    this.inventory = new InventoryGrid(this, {
      x: invX,
      y: currentY,
      cols: 5,
      rows: 4,
      slotSize: 36,
      slotPadding: 2
    });

    // ============ SPELL GRID (misma posición, oculto inicialmente) ============
    // Obtener hechizos iniciales según la clase del personaje
    const playerClass = this.registry.get('playerClass') || 'warrior';
    const initialSpells = getStartingSpellsForClass(playerClass);

    // Determinar si la clase puede usar magia
    const NON_MAGIC_CLASSES = ['warrior', 'archer'];
    this.canUseMagic = !NON_MAGIC_CLASSES.includes(playerClass.toLowerCase());

    this.spellGrid = new SpellGrid(this, {
      x: invX,
      y: currentY,
      cols: 5,
      rows: 4,
      slotSize: 36,
      slotPadding: 2,
      initialSpells
    });
    this.spellGrid.setVisible(false);

    currentY += 160;

    // ============ ORO Y PLATA ============
    const goldIcon = this.add.circle(sidebarX + 30, currentY + 10, 8, 0xffd700);
    this.goldText = this.add.text(
      sidebarX + 45,
      currentY + 3,
      `${this.playerStats.gold}`,
      { fontFamily: 'Arial', fontSize: '14px', color: COLORS.TEXT_GOLD }
    );

    const silverIcon = this.add.circle(sidebarX + 120, currentY + 10, 8, 0xc0c0c0);
    const silverText = this.add.text(
      sidebarX + 135,
      currentY + 3,
      `${this.playerStats.silver}`,
      { fontFamily: 'Arial', fontSize: '14px', color: '#c0c0c0' }
    );
    currentY += 30;

    // ============ BARRAS DE ESTADO (estilo medieval vertical) ============
    const barWidth = UI.SIDEBAR_WIDTH - 70;
    const barHeight = 12;
    const labelWidth = 50;
    const barX = sidebarX + labelWidth + 10;
    const barSpacing = 18;

    // HP (Salud) - Rojo
    this.add.text(sidebarX + 8, currentY + 1, 'Salud', {
      fontFamily: 'Georgia', fontSize: '11px', color: '#cc9966'
    });
    this.hpBar = new StatBar(this, {
      x: barX, y: currentY, width: barWidth, height: barHeight,
      fillColor: 0xaa0000, showText: true
    });
    currentY += barSpacing;

    // Mana - Azul
    this.manaLabel = this.add.text(sidebarX + 8, currentY + 1, 'Maná', {
      fontFamily: 'Georgia', fontSize: '11px', color: '#cc9966'
    });
    this.manaBar = new StatBar(this, {
      x: barX, y: currentY, width: barWidth, height: barHeight,
      fillColor: 0x0044aa, showText: true
    });
    if (!this.canUseMagic) {
      this.manaLabel.setVisible(false);
      this.manaBar.setVisible(false);
    } else {
      currentY += barSpacing;
    }

    // Energía - Amarillo
    this.add.text(sidebarX + 8, currentY + 1, 'Energía', {
      fontFamily: 'Georgia', fontSize: '11px', color: '#cc9966'
    });
    this.energyBar = new StatBar(this, {
      x: barX, y: currentY, width: barWidth, height: barHeight,
      fillColor: 0xccaa00, showText: true
    });
    currentY += barSpacing;

    // Hambre - Verde
    this.add.text(sidebarX + 8, currentY + 1, 'Hambre', {
      fontFamily: 'Georgia', fontSize: '11px', color: '#cc9966'
    });
    this.hungerBar = new StatBar(this, {
      x: barX, y: currentY, width: barWidth, height: barHeight,
      fillColor: 0x228822, showText: true
    });
    currentY += barSpacing;

    // Sed - Celeste
    this.add.text(sidebarX + 8, currentY + 1, 'Sed', {
      fontFamily: 'Georgia', fontSize: '11px', color: '#cc9966'
    });
    this.thirstBar = new StatBar(this, {
      x: barX, y: currentY, width: barWidth, height: barHeight,
      fillColor: 0x0088aa, showText: true
    });
    currentY += 25;

    // ============ BOTONES DE ACCIÓN ============
    this.createActionButtons(sidebarX, currentY);
    currentY += 90;

    // ============ COORDENADAS (estilo medieval) ============
    this.positionText = this.add.text(
      sidebarX + UI.SIDEBAR_WIDTH / 2,
      height - 25,
      `⚔ Map:1 X:${this.playerStats.position.x} Y:${this.playerStats.position.y} ⚔`,
      {
        fontFamily: 'Georgia, serif',
        fontSize: '10px',
        color: '#8a7a5a'
      }
    );
    this.positionText.setOrigin(0.5, 0);

    // Actualizar barras con valores iniciales
    this.updateStats(this.playerStats);

    // ============ MODALS/PANELS ============
    this.optionsPanel = new OptionsPanel(this, {
      x: GAME_CONFIG.WIDTH / 2,
      y: GAME_CONFIG.HEIGHT / 2,
      width: 320,
      height: 280
    });

    this.statsPanel = new StatsPanel(this, {
      x: GAME_CONFIG.WIDTH / 2,
      y: GAME_CONFIG.HEIGHT / 2,
      width: 350,
      height: 400
    });
  }

  private createTabs(sidebarX: number, y: number): void {
    const { UI } = GAME_CONFIG;

    // Si la clase no puede usar magia, solo mostrar tab de inventario (ancho completo)
    const tabWidth = this.canUseMagic ? (UI.SIDEBAR_WIDTH - 20) / 2 : (UI.SIDEBAR_WIDTH - 20);

    // Tab Inventory - estilo medieval activo
    const invTab = this.add.rectangle(
      sidebarX + 10 + tabWidth / 2,
      y + 12,
      tabWidth,
      24,
      0x3a2a18
    );
    invTab.setStrokeStyle(2, 0x8a6a3a);
    invTab.setInteractive({ useHandCursor: true });

    const invText = this.add.text(
      sidebarX + 10 + tabWidth / 2,
      y + 12,
      '⚔ Inventario',
      { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#ffd700' }
    );
    invText.setOrigin(0.5);

    // Tab Spells (solo si puede usar magia)
    if (!this.canUseMagic) {
      // No crear tab de hechizos para clases sin magia
      return;
    }

    const spellTabWidth = (UI.SIDEBAR_WIDTH - 20) / 2;
    const spellTab = this.add.rectangle(
      sidebarX + 10 + spellTabWidth + spellTabWidth / 2,
      y + 12,
      spellTabWidth,
      24,
      0x1a1510
    );
    spellTab.setStrokeStyle(2, 0x5a4a38);
    spellTab.setInteractive({ useHandCursor: true });

    const spellText = this.add.text(
      sidebarX + 10 + spellTabWidth + spellTabWidth / 2,
      y + 12,
      '✦ Hechizos',
      { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#8a7a5a' }
    );
    spellText.setOrigin(0.5);

    // Tab click handlers
    invTab.on('pointerdown', () => {
      this.activeTab = 'inventory';
      invTab.setFillStyle(0x3a2a18);
      invTab.setStrokeStyle(2, 0x8a6a3a);
      spellTab.setFillStyle(0x1a1510);
      spellTab.setStrokeStyle(2, 0x5a4a38);
      invText.setColor('#ffd700');
      spellText.setColor('#8a7a5a');
      // Mostrar inventario, ocultar hechizos
      this.inventory.setVisible(true);
      this.spellGrid.setVisible(false);
    });

    spellTab.on('pointerdown', () => {
      this.activeTab = 'spells';
      spellTab.setFillStyle(0x3a2a18);
      spellTab.setStrokeStyle(2, 0x8a6a3a);
      invTab.setFillStyle(0x1a1510);
      invTab.setStrokeStyle(2, 0x5a4a38);
      spellText.setColor('#ffd700');
      invText.setColor('#8a7a5a');
      // Mostrar hechizos, ocultar inventario
      this.inventory.setVisible(false);
      this.spellGrid.setVisible(true);
      this.chatBox.addSystemMessage('Click en un hechizo para seleccionarlo, luego click en el mundo para lanzarlo');
    });
  }

  private createActionButtons(sidebarX: number, y: number): void {
    const { UI } = GAME_CONFIG;
    const btnWidth = (UI.SIDEBAR_WIDTH - 30) / 2;
    const btnHeight = 22;
    const padding = 5;

    const buttonActions: Record<string, () => void> = {
      'Stats': () => {
        this.statsPanel.updateStats(this.playerStats);
        this.statsPanel.toggle();
      },
      'Opciones': () => {
        this.optionsPanel.toggle();
      },
      'Mapa': () => this.chatBox.addSystemMessage('Mapa: No implementado aún'),
      'Amigos': () => this.chatBox.addSystemMessage('Amigos: No implementado aún'),
      'Grupo': () => this.chatBox.addSystemMessage('Grupo: No implementado aún'),
      'Desafíos': () => this.chatBox.addSystemMessage('Desafíos: No implementado aún'),
      'Clanes': () => this.chatBox.addSystemMessage('Clanes: No implementado aún'),
      'Quests': () => this.chatBox.addSystemMessage('Quests: No implementado aún')
    };

    const buttons = [
      ['Mapa', 'Amigos'],
      ['Grupo', 'Desafíos'],
      ['Stats', 'Opciones'],
      ['Clanes', 'Quests']
    ];

    buttons.forEach((row, rowIndex) => {
      row.forEach((label, colIndex) => {
        const btn = new ActionButton(this, {
          x: sidebarX + 10 + colIndex * (btnWidth + padding),
          y: y + rowIndex * (btnHeight + padding),
          width: btnWidth,
          height: btnHeight,
          text: label,
          onClick: buttonActions[label] || (() => {})
        });
      });
    });
  }

  private setupEventListeners(): void {
    // Escuchar actualizaciones de posición desde GameScene
    const gameScene = this.scene.get('GameScene');

    gameScene.events.on('player:position', (data: { x: number; y: number }) => {
      this.playerStats.position.x = Math.floor(data.x / 32);
      this.playerStats.position.y = Math.floor(data.y / 32);
      this.positionText.setText(
        `Map:${this.playerStats.position.map} X:${this.playerStats.position.x} Y:${this.playerStats.position.y}`
      );
      this.miniMap.updatePlayerPosition(data.x, data.y);
    });

    // Escuchar actualizaciones de stats
    gameScene.events.on('player:stats', (stats: Partial<PlayerStats>) => {
      this.updateStats({ ...this.playerStats, ...stats });
    });

    // Escuchar mensajes de chat
    gameScene.events.on('chat:message', (data: { text: string; color?: string }) => {
      this.chatBox.addMessage(data.text, data.color);
    });

    // Escuchar cambios de mapa
    gameScene.events.on('map:changed', (data: { mapId: number; mapName: string }) => {
      this.playerStats.position.map = data.mapId;
      this.locationText.setText(data.mapName);
      this.positionText.setText(
        `Map:${data.mapId} X:${this.playerStats.position.x} Y:${this.playerStats.position.y}`
      );
      // Actualizar minimapa para el nuevo mapa
      this.miniMap.updateMap(data.mapId);
    });

    // Escuchar recogida de items
    gameScene.events.on('item:pickup', (data: { itemId: number; quantity: number; name: string; type: string }) => {
      // Añadir al inventario (gold se maneja directamente en GameScene)
      if (data.type !== 'gold') {
        const maxStack = this.getMaxStackForType(data.type);
        const added = this.inventory.addItem(data.itemId, data.name, data.quantity, maxStack);
        if (!added) {
          this.chatBox.addSystemMessage('¡Inventario lleno!');
        }
      }
    });

    // Escuchar doble-click en items del inventario para usar/equipar
    this.events.on('inventory:use-item', (data: { index: number; item: InventoryItem }) => {
      this.handleItemUse(data.index, data.item);
    });
  }

  private getMaxStackForType(type: string): number {
    switch (type) {
      case 'potion': return 200;
      case 'food': return 100;
      case 'material': return 100;
      case 'weapon':
      case 'armor':
      case 'key':
      case 'quest':
        return 1;
      default:
        return 100;
    }
  }

  private updateStats(stats: PlayerStats): void {
    this.playerStats = stats;

    this.hpBar.setValue(stats.hp, stats.maxHp);
    this.manaBar.setValue(stats.mana, stats.maxMana);
    this.energyBar.setValue(stats.energy, stats.maxEnergy);
    this.hungerBar.setValue(stats.hunger, stats.maxHunger);
    this.thirstBar.setValue(stats.thirst, stats.maxThirst);
    this.expBar.setValue(stats.exp, stats.expToLevel);

    this.nameText.setText(stats.name);
    this.levelText.setText(`Nivel ${stats.level}`);
    this.goldText.setText(`${stats.gold}`);
  }

  private addSampleItems(): void {
    // Añadir algunos items de ejemplo al inventario
    // IDs corresponden a ItemDefinitions.ts
    const sampleItems: InventoryItem[] = [
      { id: 1, name: 'Poción de Vida', quantity: 50, slot: 0 },        // potion (rojo)
      { id: 3, name: 'Poción de Maná', quantity: 30, slot: 1 },        // potion (rojo)
      { id: 102, name: 'Espada Corta', quantity: 1, slot: 2, equipped: true }, // weapon (gris)
      { id: 201, name: 'Escudo de Madera', quantity: 1, slot: 3 },     // armor (azul)
      { id: 51, name: 'Manzana', quantity: 20, slot: 4 },              // food (verde)
    ];

    sampleItems.forEach(item => {
      if (item.slot !== undefined) {
        this.inventory.setItem(item.slot, item);
      }
    });
  }

  // Manejar el uso/equipamiento de un item
  private handleItemUse(index: number, item: InventoryItem): void {
    const itemDef = getItemDefinition(item.id);
    if (!itemDef) {
      uiLogger.warn(`No item definition found for id ${item.id}`);
      return;
    }

    // Decidir acción según el tipo de item
    switch (itemDef.type) {
      case 'potion':
      case 'food':
        this.useConsumable(index, item, itemDef);
        break;
      case 'weapon':
      case 'armor':
        this.toggleEquipment(index, item, itemDef);
        break;
      case 'key':
      case 'quest':
        this.chatBox.addSystemMessage(`${item.name} no se puede usar aquí.`);
        break;
      case 'material':
      case 'gold':
        this.chatBox.addSystemMessage(`${item.name} es un material y no se puede usar directamente.`);
        break;
      default:
        this.chatBox.addSystemMessage(`No puedes usar ${item.name}.`);
    }
  }

  // Usar un item consumible (poción, comida)
  private useConsumable(index: number, item: InventoryItem, itemDef: ItemDefinition): void {
    if (!itemDef.effects) {
      this.chatBox.addSystemMessage(`${item.name} no tiene efectos.`);
      return;
    }

    // Aplicar efectos
    const effects = itemDef.effects;
    const messages: string[] = [];

    if (effects.hp && effects.hp > 0) {
      const oldHp = this.playerStats.hp;
      this.playerStats.hp = Math.min(this.playerStats.maxHp, this.playerStats.hp + effects.hp);
      const recovered = this.playerStats.hp - oldHp;
      if (recovered > 0) {
        messages.push(`+${recovered} HP`);
      }
    }

    if (effects.mana && effects.mana > 0) {
      const oldMana = this.playerStats.mana;
      this.playerStats.mana = Math.min(this.playerStats.maxMana, this.playerStats.mana + effects.mana);
      const recovered = this.playerStats.mana - oldMana;
      if (recovered > 0) {
        messages.push(`+${recovered} Maná`);
      }
    }

    if (effects.energy) {
      const oldEnergy = this.playerStats.energy;
      this.playerStats.energy = Math.max(0, Math.min(this.playerStats.maxEnergy, this.playerStats.energy + effects.energy));
      const change = this.playerStats.energy - oldEnergy;
      if (change !== 0) {
        messages.push(`${change > 0 ? '+' : ''}${change} Energía`);
      }
    }

    if (effects.hunger && effects.hunger > 0) {
      const oldHunger = this.playerStats.hunger;
      this.playerStats.hunger = Math.min(this.playerStats.maxHunger, this.playerStats.hunger + effects.hunger);
      const recovered = this.playerStats.hunger - oldHunger;
      if (recovered > 0) {
        messages.push(`+${recovered} Hambre`);
      }
    }

    if (effects.thirst && effects.thirst > 0) {
      const oldThirst = this.playerStats.thirst;
      this.playerStats.thirst = Math.min(this.playerStats.maxThirst, this.playerStats.thirst + effects.thirst);
      const recovered = this.playerStats.thirst - oldThirst;
      if (recovered > 0) {
        messages.push(`+${recovered} Sed`);
      }
    }

    // Consumir el item
    this.inventory.consumeItem(index);

    // Actualizar UI
    this.updateStats(this.playerStats);

    // Notificar a GameScene sobre los cambios de stats
    const gameScene = this.scene.get('GameScene');
    if (gameScene) {
      gameScene.events.emit('player:statsFromUI', {
        hp: this.playerStats.hp,
        maxHp: this.playerStats.maxHp,
        mana: this.playerStats.mana,
        maxMana: this.playerStats.maxMana
      });
    }

    // Mostrar mensaje
    if (messages.length > 0) {
      this.chatBox.addMessage(`Usaste ${item.name}: ${messages.join(', ')}`, GAME_CONFIG.COLORS.TEXT_GREEN);
    } else {
      this.chatBox.addMessage(`Usaste ${item.name}`, GAME_CONFIG.COLORS.TEXT_GREEN);
    }
  }

  // Equipar/desequipar un item de equipamiento
  private toggleEquipment(index: number, item: InventoryItem, itemDef: ItemDefinition): void {
    if (!itemDef.equipment) {
      this.chatBox.addSystemMessage(`${item.name} no es equipable.`);
      return;
    }

    const equipSlot = itemDef.equipment.slot;
    const wasEquipped = item.equipped;

    if (wasEquipped) {
      // Desequipar
      this.inventory.toggleEquipped(index);
      this.chatBox.addMessage(`Desequipaste ${item.name}`, GAME_CONFIG.COLORS.TEXT_YELLOW);
    } else {
      // Desequipar cualquier item en el mismo slot primero
      this.inventory.unequipSlot(equipSlot);

      // Equipar el nuevo item
      this.inventory.toggleEquipped(index);

      // Mostrar stats del equipo
      const stats: string[] = [];
      if (itemDef.equipment.attack) {
        stats.push(`Ataque +${itemDef.equipment.attack}`);
      }
      if (itemDef.equipment.defense) {
        stats.push(`Defensa +${itemDef.equipment.defense}`);
      }
      if (itemDef.equipment.magicPower) {
        stats.push(`Poder Mágico +${itemDef.equipment.magicPower}`);
      }

      const statsText = stats.length > 0 ? ` (${stats.join(', ')})` : '';
      this.chatBox.addMessage(`Equipaste ${item.name}${statsText}`, GAME_CONFIG.COLORS.TEXT_CYAN);
    }

    // Actualizar registry con nuevos bonificadores
    this.updateEquipmentRegistry();
  }

  // Método público para añadir mensajes al chat
  addChatMessage(text: string, color?: string): void {
    this.chatBox.addMessage(text, color);
  }

  // Obtener bonificadores totales del equipamiento
  getEquipmentBonuses(): { attack: number; defense: number; magicPower: number } {
    let attack = 0;
    let defense = 0;
    let magicPower = 0;

    const items = this.inventory.getItems();
    for (const item of items) {
      if (item && item.equipped) {
        const itemDef = getItemDefinition(item.id);
        if (itemDef?.equipment) {
          attack += itemDef.equipment.attack || 0;
          defense += itemDef.equipment.defense || 0;
          magicPower += itemDef.equipment.magicPower || 0;
        }
      }
    }

    return { attack, defense, magicPower };
  }

  // Actualizar registry con bonificadores de equipo (llamado cuando cambia el equipo)
  private updateEquipmentRegistry(): void {
    const bonuses = this.getEquipmentBonuses();
    this.registry.set('equipmentBonuses', bonuses);
  }
}
