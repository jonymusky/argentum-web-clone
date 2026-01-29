import Phaser from 'phaser';

export interface StatBarConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  fillColor: number;
  backgroundColor?: number;
  borderColor?: number;
  showText?: boolean;
  label?: string;
  icon?: string; // Símbolo decorativo para la barra
}

export class StatBar {
  private scene: Phaser.Scene;
  private background: Phaser.GameObjects.Rectangle;
  private fill: Phaser.GameObjects.Rectangle;
  private fillHighlight: Phaser.GameObjects.Rectangle;
  private border: Phaser.GameObjects.Rectangle;
  private innerBorder: Phaser.GameObjects.Rectangle;
  private text?: Phaser.GameObjects.Text;
  private label?: Phaser.GameObjects.Text;
  private icon?: Phaser.GameObjects.Text;

  private config: StatBarConfig;
  private currentValue: number = 100;
  private maxValue: number = 100;

  constructor(scene: Phaser.Scene, config: StatBarConfig) {
    this.scene = scene;
    this.config = config;

    // Fondo oscuro medieval
    this.background = scene.add.rectangle(
      config.x,
      config.y,
      config.width,
      config.height,
      config.backgroundColor || 0x1a1510
    );
    this.background.setOrigin(0);

    // Relleno con gradiente simulado (más oscuro en los bordes)
    this.fill = scene.add.rectangle(
      config.x + 2,
      config.y + 2,
      config.width - 4,
      config.height - 4,
      config.fillColor
    );
    this.fill.setOrigin(0);

    // Highlight superior para efecto 3D
    this.fillHighlight = scene.add.rectangle(
      config.x + 2,
      config.y + 2,
      config.width - 4,
      Math.floor((config.height - 4) / 3),
      0xffffff
    );
    this.fillHighlight.setOrigin(0);
    this.fillHighlight.setAlpha(0.2);

    // Borde exterior medieval (color bronce/dorado)
    this.border = scene.add.rectangle(
      config.x,
      config.y,
      config.width,
      config.height
    );
    this.border.setOrigin(0);
    this.border.setStrokeStyle(2, config.borderColor || 0x5a4a38);
    this.border.setFillStyle(0x000000, 0);

    // Borde interior para efecto biselado
    this.innerBorder = scene.add.rectangle(
      config.x + 1,
      config.y + 1,
      config.width - 2,
      config.height - 2
    );
    this.innerBorder.setOrigin(0);
    this.innerBorder.setStrokeStyle(1, 0x3a2a18);
    this.innerBorder.setFillStyle(0x000000, 0);

    // Icono decorativo (símbolo del stat)
    if (config.icon) {
      this.icon = scene.add.text(
        config.x - 12,
        config.y + config.height / 2,
        config.icon,
        {
          fontFamily: 'Georgia, serif',
          fontSize: '11px',
          color: '#8a6a3a'
        }
      );
      this.icon.setOrigin(0.5);
    }

    // Label (nombre de la barra) - estilo medieval
    if (config.label) {
      const labelX = config.icon ? config.x - 20 : config.x - 5;
      this.label = scene.add.text(
        labelX,
        config.y + config.height / 2,
        config.label,
        {
          fontFamily: 'Georgia, serif',
          fontSize: '10px',
          color: '#c0a080'
        }
      );
      this.label.setOrigin(1, 0.5);
    }

    // Texto de valor - estilo medieval
    if (config.showText) {
      this.text = scene.add.text(
        config.x + config.width / 2,
        config.y + config.height / 2,
        '',
        {
          fontFamily: 'Georgia, serif',
          fontSize: '10px',
          color: '#ffffff',
          fontStyle: 'bold',
          stroke: '#000000',
          strokeThickness: 2
        }
      );
      this.text.setOrigin(0.5);
    }
  }

  setValue(current: number, max: number): void {
    this.currentValue = current;
    this.maxValue = max;

    const percentage = Math.max(0, Math.min(1, current / max));
    const fillWidth = (this.config.width - 4) * percentage;

    this.fill.setSize(fillWidth, this.config.height - 4);
    this.fillHighlight.setSize(fillWidth, Math.floor((this.config.height - 4) / 3));

    if (this.text) {
      this.text.setText(`${Math.floor(current)}/${Math.floor(max)}`);
    }

    // Efecto de parpadeo cuando está bajo (menos del 20%)
    if (percentage < 0.2 && percentage > 0) {
      this.fill.setAlpha(0.7 + Math.sin(Date.now() / 200) * 0.3);
    } else {
      this.fill.setAlpha(1);
    }
  }

  setPosition(x: number, y: number): void {
    this.background.setPosition(x, y);
    this.fill.setPosition(x + 2, y + 2);
    this.fillHighlight.setPosition(x + 2, y + 2);
    this.border.setPosition(x, y);
    this.innerBorder.setPosition(x + 1, y + 1);

    if (this.text) {
      this.text.setPosition(x + this.config.width / 2, y + this.config.height / 2);
    }
    if (this.label) {
      const labelX = this.icon ? x - 20 : x - 5;
      this.label.setPosition(labelX, y + this.config.height / 2);
    }
    if (this.icon) {
      this.icon.setPosition(x - 12, y + this.config.height / 2);
    }

    this.config.x = x;
    this.config.y = y;
  }

  setDepth(depth: number): void {
    this.background.setDepth(depth);
    this.fill.setDepth(depth + 1);
    this.fillHighlight.setDepth(depth + 2);
    this.border.setDepth(depth + 3);
    this.innerBorder.setDepth(depth + 3);
    if (this.text) this.text.setDepth(depth + 4);
    if (this.label) this.label.setDepth(depth + 4);
    if (this.icon) this.icon.setDepth(depth + 4);
  }

  setVisible(visible: boolean): void {
    this.background.setVisible(visible);
    this.fill.setVisible(visible);
    this.fillHighlight.setVisible(visible);
    this.border.setVisible(visible);
    this.innerBorder.setVisible(visible);
    if (this.text) this.text.setVisible(visible);
    if (this.label) this.label.setVisible(visible);
    if (this.icon) this.icon.setVisible(visible);
  }

  destroy(): void {
    this.background.destroy();
    this.fill.destroy();
    this.fillHighlight.destroy();
    this.border.destroy();
    this.innerBorder.destroy();
    if (this.text) this.text.destroy();
    if (this.label) this.label.destroy();
    if (this.icon) this.icon.destroy();
  }
}
