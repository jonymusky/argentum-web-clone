import Phaser from 'phaser';
import { PlayerStats } from '../../config/GameConfig';

export interface StatsPanelConfig {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class StatsPanel {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private visible: boolean = false;

  // UI Elements
  private background!: Phaser.GameObjects.Rectangle;
  private title!: Phaser.GameObjects.Text;
  private closeBtn!: Phaser.GameObjects.Container;

  // Stat texts (for updating)
  private statTexts: Map<string, Phaser.GameObjects.Text> = new Map();

  constructor(scene: Phaser.Scene, config: StatsPanelConfig) {
    this.scene = scene;
    this.container = scene.add.container(config.x, config.y);
    this.container.setDepth(1000);

    this.createPanel(config.width, config.height);
    this.hide();
  }

  private createPanel(width: number, height: number): void {
    // Semi-transparent overlay
    const overlay = this.scene.add.rectangle(
      -this.container.x + this.scene.scale.width / 2,
      -this.container.y + this.scene.scale.height / 2,
      this.scene.scale.width,
      this.scene.scale.height,
      0x000000, 0.6
    );
    overlay.setInteractive();
    overlay.on('pointerdown', () => this.hide());
    this.container.add(overlay);

    // Panel background - estilo medieval oscuro
    this.background = this.scene.add.rectangle(0, 0, width, height, 0x1a1510);
    this.background.setStrokeStyle(3, 0x8a6a3a);
    this.container.add(this.background);

    // Borde interior decorativo
    const innerBorder = this.scene.add.rectangle(0, 0, width - 6, height - 6);
    innerBorder.setStrokeStyle(1, 0x5a4a38);
    innerBorder.setFillStyle(0x000000, 0);
    this.container.add(innerBorder);

    // Esquinas decorativas
    const cornerSize = 14;
    const corners = [
      { x: -width / 2 + 5, y: -height / 2 + 5 },
      { x: width / 2 - 5, y: -height / 2 + 5 },
      { x: -width / 2 + 5, y: height / 2 - 5 },
      { x: width / 2 - 5, y: height / 2 - 5 }
    ];
    corners.forEach(corner => {
      const dec = this.scene.add.rectangle(corner.x, corner.y, cornerSize, cornerSize, 0x8a6a3a);
      dec.setStrokeStyle(1, 0x5a4a2a);
      this.container.add(dec);
    });

    // Title - estilo medieval
    this.title = this.scene.add.text(0, -height / 2 + 28, '⚜ ESTADÍSTICAS ⚜', {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '18px',
      color: '#ffd700',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 2
    });
    this.title.setOrigin(0.5);
    this.container.add(this.title);

    // Línea decorativa bajo el título
    const titleLine = this.scene.add.rectangle(0, -height / 2 + 48, width - 40, 2, 0x5a4a38);
    this.container.add(titleLine);

    // Close button
    this.closeBtn = this.createCloseButton(width / 2 - 20, -height / 2 + 20);
    this.container.add(this.closeBtn);

    // Create stat rows
    this.createStatRows(width, height);
  }

  private createCloseButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 24, 24, 0x3a2a18);
    bg.setStrokeStyle(2, 0x5a4a38);

    const text = this.scene.add.text(0, 0, '✕', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#aa6644',
      fontStyle: 'bold'
    });
    text.setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(24, 24);
    container.setInteractive(new Phaser.Geom.Rectangle(-12, -12, 24, 24), Phaser.Geom.Rectangle.Contains);

    container.on('pointerover', () => {
      bg.setFillStyle(0x4a3a28);
      text.setColor('#ff8866');
    });
    container.on('pointerout', () => {
      bg.setFillStyle(0x3a2a18);
      text.setColor('#aa6644');
    });
    container.on('pointerdown', () => this.hide());

    return container;
  }

  private createStatRows(width: number, height: number): void {
    const leftX = -width / 2 + 20;
    const rightX = 10;
    const startY = -height / 2 + 60;
    const rowHeight = 24;

    // === CHARACTER INFO ===
    this.createSectionTitle('Personaje', 0, startY);

    const charStats = [
      { key: 'name', label: 'Nombre', x: leftX },
      { key: 'class', label: 'Clase', x: rightX },
      { key: 'race', label: 'Raza', x: leftX },
      { key: 'level', label: 'Nivel', x: rightX },
    ];

    let y = startY + 25;
    for (let i = 0; i < charStats.length; i += 2) {
      if (charStats[i]) this.createStatRow(charStats[i].key, charStats[i].label, charStats[i].x, y);
      if (charStats[i + 1]) this.createStatRow(charStats[i + 1].key, charStats[i + 1].label, charStats[i + 1].x, y);
      y += rowHeight;
    }

    // === ATTRIBUTES ===
    y += 10;
    this.createSectionTitle('Atributos', 0, y);
    y += 25;

    const attributes = [
      { key: 'strength', label: 'Fuerza', x: leftX },
      { key: 'agility', label: 'Agilidad', x: rightX },
      { key: 'intelligence', label: 'Inteligencia', x: leftX },
      { key: 'constitution', label: 'Constitucion', x: rightX },
      { key: 'charisma', label: 'Carisma', x: leftX },
    ];

    for (let i = 0; i < attributes.length; i += 2) {
      if (attributes[i]) this.createStatRow(attributes[i].key, attributes[i].label, attributes[i].x, y);
      if (attributes[i + 1]) this.createStatRow(attributes[i + 1].key, attributes[i + 1].label, attributes[i + 1].x, y);
      y += rowHeight;
    }

    // === COMBAT ===
    y += 10;
    this.createSectionTitle('Combate', 0, y);
    y += 25;

    const combatStats = [
      { key: 'kills', label: 'Kills PvP', x: leftX },
      { key: 'deaths', label: 'Muertes', x: rightX },
      { key: 'kd', label: 'K/D Ratio', x: leftX },
    ];

    for (let i = 0; i < combatStats.length; i += 2) {
      if (combatStats[i]) this.createStatRow(combatStats[i].key, combatStats[i].label, combatStats[i].x, y);
      if (combatStats[i + 1]) this.createStatRow(combatStats[i + 1].key, combatStats[i + 1].label, combatStats[i + 1].x, y);
      y += rowHeight;
    }

    // === RESOURCES ===
    y += 10;
    this.createSectionTitle('Recursos', 0, y);
    y += 25;

    const resources = [
      { key: 'gold', label: 'Oro', x: leftX },
      { key: 'exp', label: 'Experiencia', x: rightX },
    ];

    for (let i = 0; i < resources.length; i += 2) {
      if (resources[i]) this.createStatRow(resources[i].key, resources[i].label, resources[i].x, y);
      if (resources[i + 1]) this.createStatRow(resources[i + 1].key, resources[i + 1].label, resources[i + 1].x, y);
      y += rowHeight;
    }
  }

  private createSectionTitle(text: string, x: number, y: number): void {
    const title = this.scene.add.text(x, y, `— ${text} —`, {
      fontFamily: 'Georgia, serif',
      fontSize: '13px',
      color: '#ffd700',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5, 0);
    this.container.add(title);

    // Línea decorativa doble
    const line1 = this.scene.add.rectangle(x, y + 18, 180, 2, 0x5a4a38);
    const line2 = this.scene.add.rectangle(x, y + 22, 140, 1, 0x3a2a18);
    this.container.add(line1);
    this.container.add(line2);
  }

  private createStatRow(key: string, label: string, x: number, y: number): void {
    // Label - estilo medieval
    const labelText = this.scene.add.text(x, y, `${label}:`, {
      fontFamily: 'Georgia, serif',
      fontSize: '11px',
      color: '#c0a080'
    });
    this.container.add(labelText);

    // Value - estilo medieval resaltado
    const valueText = this.scene.add.text(x + 90, y, '-', {
      fontFamily: 'Georgia, serif',
      fontSize: '11px',
      color: '#ffffff'
    });
    this.container.add(valueText);

    this.statTexts.set(key, valueText);
  }

  updateStats(stats: PlayerStats & { kills?: number; deaths?: number; class?: string; race?: string; strength?: number; agility?: number; intelligence?: number; constitution?: number; charisma?: number }): void {
    // Character info
    this.setStatValue('name', stats.name || '-');
    this.setStatValue('class', this.translateClass(stats.class));
    this.setStatValue('race', this.translateRace(stats.race));
    this.setStatValue('level', String(stats.level || 1));

    // Attributes
    this.setStatValue('strength', String(stats.strength || 10));
    this.setStatValue('agility', String(stats.agility || 10));
    this.setStatValue('intelligence', String(stats.intelligence || 10));
    this.setStatValue('constitution', String(stats.constitution || 10));
    this.setStatValue('charisma', String(stats.charisma || 10));

    // Combat
    const kills = stats.kills || 0;
    const deaths = stats.deaths || 0;
    const kd = deaths > 0 ? (kills / deaths).toFixed(2) : String(kills);
    this.setStatValue('kills', String(kills));
    this.setStatValue('deaths', String(deaths));
    this.setStatValue('kd', kd);

    // Resources
    this.setStatValue('gold', String(stats.gold || 0));
    this.setStatValue('exp', `${stats.exp || 0}/${stats.expToLevel || 100}`);
  }

  private setStatValue(key: string, value: string): void {
    const text = this.statTexts.get(key);
    if (text) {
      text.setText(value);
    }
  }

  private translateClass(cls?: string): string {
    const classes: Record<string, string> = {
      warrior: 'Guerrero',
      mage: 'Mago',
      paladin: 'Paladin',
      cleric: 'Clerigo',
      assassin: 'Asesino',
      bard: 'Bardo',
      druid: 'Druida',
      archer: 'Arquero'
    };
    return classes[cls?.toLowerCase() || 'warrior'] || cls || 'Guerrero';
  }

  private translateRace(race?: string): string {
    const races: Record<string, string> = {
      human: 'Humano',
      elf: 'Elfo',
      dark_elf: 'Elfo Oscuro',
      dwarf: 'Enano',
      gnome: 'Gnomo'
    };
    return races[race?.toLowerCase() || 'human'] || race || 'Humano';
  }

  show(): void {
    this.visible = true;
    this.container.setVisible(true);
  }

  hide(): void {
    this.visible = false;
    this.container.setVisible(false);
  }

  toggle(): void {
    if (this.visible) {
      this.hide();
    } else {
      this.show();
    }
  }

  isVisible(): boolean {
    return this.visible;
  }

  destroy(): void {
    this.container.destroy();
  }
}
