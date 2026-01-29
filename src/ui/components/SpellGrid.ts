import Phaser from 'phaser';
import { SpellDefinition, getSpellDefinition, getElementColor } from '../../config/SpellDefinitions';
import { getSpellIconType } from '../../config/SpellIcons';

export interface SpellGridConfig {
  x: number;
  y: number;
  cols: number;
  rows: number;
  slotSize: number;
  slotPadding?: number;
  initialSpells?: number[]; // Hechizos iniciales (vacío para clases sin magia)
}

export class SpellGrid {
  private scene: Phaser.Scene;
  private config: SpellGridConfig;
  private slots: Phaser.GameObjects.Rectangle[] = [];
  private spellIcons: (Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle | null)[] = [];
  private spellTexts: Phaser.GameObjects.Text[] = [];
  private learnedSpells: number[] = []; // IDs de hechizos aprendidos
  private selectedSpellIndex: number = -1;
  private container: Phaser.GameObjects.Container;
  private selectionBorder: Phaser.GameObjects.Rectangle | null = null;

  constructor(scene: Phaser.Scene, config: SpellGridConfig) {
    this.scene = scene;
    this.config = {
      ...config,
      slotPadding: config.slotPadding || 2
    };

    this.container = scene.add.container(config.x, config.y);
    this.createSlots();

    // Inicializar con hechizos según la clase (vacío si no puede usar magia)
    this.learnedSpells = config.initialSpells ? [...config.initialSpells] : [];
    this.refreshDisplay();
  }

  private createSlots(): void {
    const { cols, rows, slotSize, slotPadding } = this.config;
    const totalSlots = cols * rows;

    for (let i = 0; i < totalSlots; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = col * (slotSize + slotPadding!);
      const y = row * (slotSize + slotPadding!);

      // Slot background - estilo medieval mágico
      const slot = this.scene.add.rectangle(
        x + slotSize / 2,
        y + slotSize / 2,
        slotSize,
        slotSize,
        0x1a1520
      );
      slot.setStrokeStyle(2, 0x4a3a58);
      slot.setInteractive();

      // Hover effects - estilo mágico púrpura
      slot.on('pointerover', () => {
        if (i !== this.selectedSpellIndex) {
          slot.setStrokeStyle(2, 0x9966ff);
        }
        // Mostrar tooltip
        this.showSpellTooltip(i);
      });
      slot.on('pointerout', () => {
        if (i !== this.selectedSpellIndex) {
          slot.setStrokeStyle(2, 0x4a3a58);
        }
        this.hideSpellTooltip();
      });

      // Click para seleccionar
      slot.on('pointerdown', () => {
        this.selectSpell(i);
      });

      this.container.add(slot);
      this.slots.push(slot);
      this.spellIcons.push(null);

      // Texto de costo de maná (pequeño en esquina) - estilo medieval
      const manaText = this.scene.add.text(
        x + slotSize - 3,
        y + slotSize - 3,
        '',
        {
          fontFamily: 'Georgia, serif',
          fontSize: '8px',
          color: '#66aaff',
          stroke: '#000000',
          strokeThickness: 2
        }
      );
      manaText.setOrigin(1, 1);
      this.container.add(manaText);
      this.spellTexts.push(manaText);
    }

    // Crear borde de selección
    this.selectionBorder = this.scene.add.rectangle(0, 0, slotSize + 4, slotSize + 4);
    this.selectionBorder.setStrokeStyle(2, 0xffff00);
    this.selectionBorder.setFillStyle();
    this.selectionBorder.setVisible(false);
    this.container.add(this.selectionBorder);
  }

  private refreshDisplay(): void {
    const { slotSize, slotPadding } = this.config;

    // Limpiar iconos anteriores
    this.spellIcons.forEach(icon => {
      if (icon) icon.destroy();
    });
    this.spellIcons = this.spellIcons.map(() => null);

    // Mostrar hechizos aprendidos
    this.learnedSpells.forEach((spellId, index) => {
      if (index >= this.slots.length) return;

      const spell = getSpellDefinition(spellId);
      if (!spell) return;

      const col = index % this.config.cols;
      const row = Math.floor(index / this.config.cols);
      const x = col * (slotSize + slotPadding!) + slotSize / 2;
      const y = row * (slotSize + slotPadding!) + slotSize / 2;

      // Fondo del slot
      this.slots[index].setFillStyle(0x3a3a4a);

      // Obtener el tipo de ícono para este hechizo
      const iconType = getSpellIconType(spellId);
      const textureKey = `spell-${iconType}`;

      // Crear icono del hechizo con imagen SVG si existe, o fallback a rectángulo
      let icon: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;

      if (this.scene.textures.exists(textureKey)) {
        // Usar imagen SVG
        icon = this.scene.add.image(x, y, textureKey);
        icon.setDisplaySize(slotSize - 8, slotSize - 8);
      } else {
        // Fallback: rectángulo con color del elemento
        icon = this.scene.add.rectangle(x, y, slotSize - 8, slotSize - 8, spell.effectColor);
        (icon as Phaser.GameObjects.Rectangle).setStrokeStyle(1, 0x000000);
      }

      this.container.add(icon);
      this.spellIcons[index] = icon;

      // Texto de costo de maná
      this.spellTexts[index].setText(spell.manaCost.toString());

      // Asegurar que el texto esté encima
      this.container.bringToTop(this.spellTexts[index]);
    });
  }

  private selectSpell(index: number): void {
    if (index >= this.learnedSpells.length) return;

    const previousIndex = this.selectedSpellIndex;
    this.selectedSpellIndex = index;

    const { slotSize, slotPadding } = this.config;

    // Actualizar borde de selección anterior
    if (previousIndex >= 0 && previousIndex < this.slots.length) {
      this.slots[previousIndex].setStrokeStyle(1, 0x4a4a4a);
    }

    // Mostrar borde de selección en el nuevo
    this.slots[index].setStrokeStyle(2, 0xffff00);

    // Posicionar borde de selección
    const col = index % this.config.cols;
    const row = Math.floor(index / this.config.cols);
    const x = col * (slotSize + slotPadding!) + slotSize / 2;
    const y = row * (slotSize + slotPadding!) + slotSize / 2;

    if (this.selectionBorder) {
      this.selectionBorder.setPosition(x, y);
      this.selectionBorder.setVisible(true);
    }

    // Emitir evento de selección
    const spellId = this.learnedSpells[index];
    const spell = getSpellDefinition(spellId);
    if (spell) {
      this.scene.events.emit('spell:selected', { spellId, spell });
    }
  }

  private tooltipContainer: Phaser.GameObjects.Container | null = null;

  private showSpellTooltip(index: number): void {
    if (index >= this.learnedSpells.length) return;

    const spellId = this.learnedSpells[index];
    const spell = getSpellDefinition(spellId);
    if (!spell) return;

    // Crear tooltip - estilo medieval mágico
    const tooltipBg = this.scene.add.rectangle(0, 0, 160, 70, 0x15101a, 0.95);
    tooltipBg.setStrokeStyle(2, 0x6a4a8a);

    // Borde interior mágico
    const innerBorder = this.scene.add.rectangle(0, 0, 156, 66);
    innerBorder.setStrokeStyle(1, 0x4a3a5a);
    innerBorder.setFillStyle(0x000000, 0);

    // Nombre del hechizo - estilo mágico púrpura
    const nameText = this.scene.add.text(0, -25, `✦ ${spell.name} ✦`, {
      fontFamily: 'Georgia, serif',
      fontSize: '11px',
      color: '#cc99ff',
      fontStyle: 'bold'
    });
    nameText.setOrigin(0.5);

    const statsText = this.scene.add.text(0, -5, `Daño: ${spell.damage} | Maná: ${spell.manaCost}`, {
      fontFamily: 'Georgia, serif',
      fontSize: '9px',
      color: '#9988cc'
    });
    statsText.setOrigin(0.5);

    const descText = this.scene.add.text(0, 15, spell.description, {
      fontFamily: 'Georgia, serif',
      fontSize: '8px',
      color: '#7766aa'
    });
    descText.setOrigin(0.5);

    this.tooltipContainer = this.scene.add.container(
      this.config.x - 85,
      this.config.y - 40
    );
    this.tooltipContainer.add([tooltipBg, innerBorder, nameText, statsText, descText]);
    this.tooltipContainer.setDepth(1000);
  }

  private hideSpellTooltip(): void {
    if (this.tooltipContainer) {
      this.tooltipContainer.destroy();
      this.tooltipContainer = null;
    }
  }

  getSelectedSpell(): SpellDefinition | null {
    if (this.selectedSpellIndex < 0 || this.selectedSpellIndex >= this.learnedSpells.length) {
      return null;
    }
    return getSpellDefinition(this.learnedSpells[this.selectedSpellIndex]) || null;
  }

  getSelectedSpellId(): number | null {
    if (this.selectedSpellIndex < 0 || this.selectedSpellIndex >= this.learnedSpells.length) {
      return null;
    }
    return this.learnedSpells[this.selectedSpellIndex];
  }

  learnSpell(spellId: number): boolean {
    if (this.learnedSpells.includes(spellId)) {
      return false; // Ya lo tiene
    }
    if (this.learnedSpells.length >= this.slots.length) {
      return false; // No hay espacio
    }
    this.learnedSpells.push(spellId);
    this.refreshDisplay();
    return true;
  }

  hasSpell(spellId: number): boolean {
    return this.learnedSpells.includes(spellId);
  }

  setVisible(visible: boolean): void {
    this.container.setVisible(visible);
    if (!visible) {
      this.hideSpellTooltip();
    }
  }

  isVisible(): boolean {
    return this.container.visible;
  }

  destroy(): void {
    this.hideSpellTooltip();
    this.container.destroy();
  }
}
