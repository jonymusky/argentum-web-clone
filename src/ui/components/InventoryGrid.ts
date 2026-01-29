import Phaser from 'phaser';
import { GAME_CONFIG, InventoryItem } from '../../config/GameConfig';
import { getItemDefinition, getItemColor } from '../../config/ItemDefinitions';
import { getItemIconType } from '../../config/ItemIcons';
import { uiLogger } from '../../utils/Logger';

export interface InventoryGridConfig {
  x: number;
  y: number;
  cols: number;
  rows: number;
  slotSize: number;
  slotPadding?: number;
}

export class InventoryGrid {
  private scene: Phaser.Scene;
  private config: InventoryGridConfig;
  private slots: Phaser.GameObjects.Rectangle[] = [];
  private itemIcons: (Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle | null)[] = [];
  private itemBorders: (Phaser.GameObjects.Rectangle | null)[] = [];
  private itemTexts: Phaser.GameObjects.Text[] = [];
  private items: (InventoryItem | null)[] = [];
  private container: Phaser.GameObjects.Container;
  private tooltipContainer: Phaser.GameObjects.Container | null = null;

  // Para detectar doble-click
  private lastClickTime: number = 0;
  private lastClickIndex: number = -1;
  private static readonly DOUBLE_CLICK_DELAY = 300; // ms

  constructor(scene: Phaser.Scene, config: InventoryGridConfig) {
    this.scene = scene;
    this.config = {
      ...config,
      slotPadding: config.slotPadding || 2
    };

    this.container = scene.add.container(config.x, config.y);
    this.createSlots();
  }

  private createSlots(): void {
    const { cols, rows, slotSize, slotPadding } = this.config;
    const totalSlots = cols * rows;

    for (let i = 0; i < totalSlots; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = col * (slotSize + slotPadding!);
      const y = row * (slotSize + slotPadding!);

      // Slot background - estilo medieval oscuro
      const slot = this.scene.add.rectangle(
        x + slotSize / 2,
        y + slotSize / 2,
        slotSize,
        slotSize,
        0x1a1510
      );
      slot.setStrokeStyle(2, 0x5a4a38);
      slot.setInteractive();

      // Hover effects - estilo dorado medieval
      slot.on('pointerover', () => {
        slot.setStrokeStyle(2, 0xffd700);
        this.showItemTooltip(i);
      });
      slot.on('pointerout', () => {
        slot.setStrokeStyle(2, 0x5a4a38);
        this.hideItemTooltip();
      });

      // Click handler
      slot.on('pointerdown', () => {
        this.onSlotClick(i);
      });

      this.container.add(slot);
      this.slots.push(slot);
      this.itemIcons.push(null);
      this.itemBorders.push(null);

      // Item quantity text - estilo medieval
      const text = this.scene.add.text(
        x + slotSize - 4,
        y + slotSize - 4,
        '',
        {
          fontFamily: 'Georgia, serif',
          fontSize: '10px',
          color: '#ffd700',
          stroke: '#000000',
          strokeThickness: 2
        }
      );
      text.setOrigin(1, 1);
      this.container.add(text);
      this.itemTexts.push(text);

      this.items.push(null);
    }
  }

  private onSlotClick(index: number): void {
    const item = this.items[index];
    if (!item) return;

    const currentTime = Date.now();
    const isDoubleClick =
      this.lastClickIndex === index &&
      (currentTime - this.lastClickTime) < InventoryGrid.DOUBLE_CLICK_DELAY;

    this.lastClickTime = currentTime;
    this.lastClickIndex = index;

    if (isDoubleClick) {
      // Doble click: usar o equipar el item
      uiLogger.debug(`Double-clicked on item: ${item.name} (x${item.quantity})`);
      this.scene.events.emit('inventory:use-item', { index, item });
    } else {
      // Click simple: solo seleccionar
      uiLogger.debug(`Clicked on item: ${item.name} (x${item.quantity})`);
      this.scene.events.emit('inventory:slot-click', { index, item });
    }
  }

  private getItemTypeName(type: string): string {
    const typeNames: Record<string, string> = {
      'potion': 'Poción',
      'weapon': 'Arma',
      'armor': 'Armadura',
      'food': 'Comida',
      'material': 'Material',
      'gold': 'Oro',
      'key': 'Llave',
      'quest': 'Misión'
    };
    return typeNames[type] || type;
  }

  private showItemTooltip(index: number): void {
    const item = this.items[index];
    if (!item) return;

    const itemDef = getItemDefinition(item.id);
    if (!itemDef) return;

    this.hideItemTooltip();

    // Calcular posición del slot actual
    const { slotSize, slotPadding, cols } = this.config;
    const row = Math.floor(index / cols);
    const slotY = row * (slotSize + slotPadding!);

    // Posicionar tooltip a la izquierda del sidebar, centrado verticalmente con el slot
    const tooltipX = this.config.x - 90;
    const tooltipY = this.config.y + slotY + slotSize / 2;

    this.tooltipContainer = this.scene.add.container(tooltipX, tooltipY);

    // Construir texto de stats
    let statsText = `Tipo: ${this.getItemTypeName(itemDef.type)} | Valor: ${itemDef.value} oro`;

    // Agregar efectos si existen
    const effectLines: string[] = [];
    if (itemDef.effects) {
      if (itemDef.effects.hp) effectLines.push(`HP: +${itemDef.effects.hp}`);
      if (itemDef.effects.mana) effectLines.push(`Maná: +${itemDef.effects.mana}`);
      if (itemDef.effects.energy) effectLines.push(`Energía: ${itemDef.effects.energy > 0 ? '+' : ''}${itemDef.effects.energy}`);
      if (itemDef.effects.hunger) effectLines.push(`Hambre: +${itemDef.effects.hunger}`);
      if (itemDef.effects.thirst) effectLines.push(`Sed: +${itemDef.effects.thirst}`);
    }

    // Agregar stats de equipo si existen
    if (itemDef.equipment) {
      if (itemDef.equipment.attack) effectLines.push(`Ataque: +${itemDef.equipment.attack}`);
      if (itemDef.equipment.defense) effectLines.push(`Defensa: +${itemDef.equipment.defense}`);
      if (itemDef.equipment.magicPower) effectLines.push(`Poder Mágico: +${itemDef.equipment.magicPower}`);
    }

    const tooltipHeight = 65 + (effectLines.length > 0 ? 18 : 0);

    // Fondo del tooltip - estilo medieval
    const tooltipBg = this.scene.add.rectangle(0, 0, 170, tooltipHeight, 0x1a1510, 0.95);
    tooltipBg.setStrokeStyle(2, 0x8a6a3a);

    // Borde interior
    const innerBorder = this.scene.add.rectangle(0, 0, 166, tooltipHeight - 4);
    innerBorder.setStrokeStyle(1, 0x5a4a38);
    innerBorder.setFillStyle(0x000000, 0);

    // Nombre del item - estilo medieval dorado
    const nameText = this.scene.add.text(0, -tooltipHeight/2 + 14, item.name, {
      fontFamily: 'Georgia, serif',
      fontSize: '11px',
      color: '#ffd700',
      fontStyle: 'bold'
    });
    nameText.setOrigin(0.5);

    // Stats del item - estilo medieval
    const statsLabel = this.scene.add.text(0, -tooltipHeight/2 + 30, statsText, {
      fontFamily: 'Georgia, serif',
      fontSize: '8px',
      color: '#c0a080'
    });
    statsLabel.setOrigin(0.5);

    // Descripción - estilo medieval
    const descText = this.scene.add.text(0, -tooltipHeight/2 + 45, itemDef.description, {
      fontFamily: 'Georgia, serif',
      fontSize: '8px',
      color: '#8a7a5a'
    });
    descText.setOrigin(0.5);

    this.tooltipContainer.add([tooltipBg, innerBorder, nameText, statsLabel, descText]);

    // Agregar efectos si hay - estilo medieval verde
    if (effectLines.length > 0) {
      const effectsText = this.scene.add.text(0, -tooltipHeight/2 + 58, effectLines.join(' | '), {
        fontFamily: 'Georgia, serif',
        fontSize: '8px',
        color: '#66cc66'
      });
      effectsText.setOrigin(0.5);
      this.tooltipContainer.add(effectsText);
    }

    this.tooltipContainer.setDepth(1000);
  }

  private hideItemTooltip(): void {
    if (this.tooltipContainer) {
      this.tooltipContainer.destroy();
      this.tooltipContainer = null;
    }
  }

  setItem(slotIndex: number, item: InventoryItem | null): void {
    if (slotIndex < 0 || slotIndex >= this.items.length) return;

    this.items[slotIndex] = item;

    // Actualizar visual
    const slot = this.slots[slotIndex];
    const text = this.itemTexts[slotIndex];
    const { slotSize, slotPadding } = this.config;
    const col = slotIndex % this.config.cols;
    const row = Math.floor(slotIndex / this.config.cols);
    const x = col * (slotSize + slotPadding!) + slotSize / 2;
    const y = row * (slotSize + slotPadding!) + slotSize / 2;

    // Destruir icono anterior si existe
    if (this.itemIcons[slotIndex]) {
      this.itemIcons[slotIndex]!.destroy();
      this.itemIcons[slotIndex] = null;
    }

    // Destruir borde anterior si existe
    if (this.itemBorders[slotIndex]) {
      this.itemBorders[slotIndex]!.destroy();
      this.itemBorders[slotIndex] = null;
    }

    if (item) {
      // Fondo del slot oscurecido
      slot.setFillStyle(item.equipped ? 0x4a3a2a : 0x3a3a4a);

      // Obtener el tipo de ícono para este item
      const iconType = getItemIconType(item.id);
      const textureKey = `item-${iconType}`;

      // Crear icono del item con imagen SVG si existe, o fallback a rectángulo
      let icon: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;

      if (this.scene.textures.exists(textureKey)) {
        // Usar imagen SVG
        icon = this.scene.add.image(x, y, textureKey);
        icon.setDisplaySize(slotSize - 8, slotSize - 8);
      } else {
        // Fallback: rectángulo con color basado en tipo
        const itemDef = getItemDefinition(item.id);
        const itemColor = itemDef ? getItemColor(itemDef.type) : 0xaaaaaa;
        icon = this.scene.add.rectangle(x, y, slotSize - 8, slotSize - 8, itemColor);
        (icon as Phaser.GameObjects.Rectangle).setStrokeStyle(1, 0x000000);
      }

      // Si está equipado, agregar borde dorado
      if (item.equipped) {
        const border = this.scene.add.rectangle(x, y, slotSize - 4, slotSize - 4);
        border.setStrokeStyle(2, 0xffd700);
        border.setFillStyle(0x000000, 0); // Transparente
        this.container.add(border);
        this.itemBorders[slotIndex] = border;
      }

      // Hacer el icono interactivo para los eventos de hover y click
      icon.setInteractive();
      icon.on('pointerover', () => {
        slot.setStrokeStyle(2, 0x888888);
        this.showItemTooltip(slotIndex);
      });
      icon.on('pointerout', () => {
        slot.setStrokeStyle(1, 0x4a4a4a);
        this.hideItemTooltip();
      });
      icon.on('pointerdown', () => {
        this.onSlotClick(slotIndex);
      });

      this.container.add(icon);
      this.itemIcons[slotIndex] = icon;

      // Asegurar que el borde y texto estén encima del icono
      if (this.itemBorders[slotIndex]) {
        this.container.bringToTop(this.itemBorders[slotIndex]!);
      }
      this.container.bringToTop(text);

      // Mostrar cantidad si es mayor a 1
      if (item.quantity > 1) {
        text.setText(item.quantity.toString());
      } else {
        text.setText('');
      }
    } else {
      slot.setFillStyle(0x2a2a2a);
      text.setText('');
    }
  }

  getItems(): (InventoryItem | null)[] {
    return [...this.items];
  }

  // Consumir un item (reducir cantidad, eliminar si llega a 0)
  consumeItem(slotIndex: number, amount: number = 1): boolean {
    if (slotIndex < 0 || slotIndex >= this.items.length) return false;

    const item = this.items[slotIndex];
    if (!item || item.quantity < amount) return false;

    item.quantity -= amount;

    if (item.quantity <= 0) {
      this.setItem(slotIndex, null);
    } else {
      this.setItem(slotIndex, item);
    }

    return true;
  }

  // Alternar estado equipado de un item
  toggleEquipped(slotIndex: number): boolean {
    if (slotIndex < 0 || slotIndex >= this.items.length) return false;

    const item = this.items[slotIndex];
    if (!item) return false;

    item.equipped = !item.equipped;
    this.setItem(slotIndex, item);

    return item.equipped;
  }

  // Desequipar todos los items de un slot específico
  unequipSlot(equipSlot: string): void {
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item && item.equipped) {
        const itemDef = getItemDefinition(item.id);
        if (itemDef?.equipment?.slot === equipSlot) {
          item.equipped = false;
          this.setItem(i, item);
        }
      }
    }
  }

  // Añadir un item al inventario (busca slot vacío o apila si es posible)
  addItem(itemId: number, name: string, quantity: number, maxStack: number = 100): boolean {
    // Primero intentar apilar en items existentes del mismo tipo
    if (maxStack > 1) {
      for (let i = 0; i < this.items.length; i++) {
        const existingItem = this.items[i];
        if (existingItem && existingItem.id === itemId && existingItem.quantity < maxStack) {
          const spaceAvailable = maxStack - existingItem.quantity;
          const toAdd = Math.min(quantity, spaceAvailable);
          existingItem.quantity += toAdd;
          this.setItem(i, existingItem);
          quantity -= toAdd;
          if (quantity <= 0) return true;
        }
      }
    }

    // Si queda cantidad, buscar slots vacíos
    while (quantity > 0) {
      const emptySlot = this.items.findIndex(item => item === null);
      if (emptySlot === -1) {
        // Inventario lleno
        return false;
      }

      const toAdd = Math.min(quantity, maxStack);
      const newItem: InventoryItem = {
        id: itemId,
        name,
        quantity: toAdd,
        slot: emptySlot
      };
      this.setItem(emptySlot, newItem);
      quantity -= toAdd;
    }

    return true;
  }

  // Obtener la cantidad total de un item en el inventario
  getItemCount(itemId: number): number {
    return this.items.reduce((total, item) => {
      if (item && item.id === itemId) {
        return total + item.quantity;
      }
      return total;
    }, 0);
  }

  setDepth(depth: number): void {
    this.container.setDepth(depth);
  }

  setVisible(visible: boolean): void {
    this.container.setVisible(visible);
    if (!visible) {
      this.hideItemTooltip();
    }
  }

  isVisible(): boolean {
    return this.container.visible;
  }

  getWidth(): number {
    const { cols, slotSize, slotPadding } = this.config;
    return cols * (slotSize + slotPadding!) - slotPadding!;
  }

  getHeight(): number {
    const { cols, rows, slotSize, slotPadding } = this.config;
    return rows * (slotSize + slotPadding!) - slotPadding!;
  }

  destroy(): void {
    this.hideItemTooltip();
    this.container.destroy();
  }
}
