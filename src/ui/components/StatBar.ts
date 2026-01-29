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
}

export class StatBar {
  private scene: Phaser.Scene;
  private background: Phaser.GameObjects.Rectangle;
  private fill: Phaser.GameObjects.Rectangle;
  private border: Phaser.GameObjects.Rectangle;
  private text?: Phaser.GameObjects.Text;
  private label?: Phaser.GameObjects.Text;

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
    const innerBorder = scene.add.rectangle(
      config.x + 1,
      config.y + 1,
      config.width - 2,
      config.height - 2
    );
    innerBorder.setOrigin(0);
    innerBorder.setStrokeStyle(1, 0x3a2a18);
    innerBorder.setFillStyle(0x000000, 0);

    // Label (nombre de la barra) - estilo medieval
    if (config.label) {
      this.label = scene.add.text(
        config.x - 5,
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

    if (this.text) {
      this.text.setText(`${Math.floor(current)}/${Math.floor(max)}`);
    }
  }

  setPosition(x: number, y: number): void {
    this.background.setPosition(x, y);
    this.fill.setPosition(x + 2, y + 2);
    this.border.setPosition(x, y);

    if (this.text) {
      this.text.setPosition(x + this.config.width / 2, y + this.config.height / 2);
    }
    if (this.label) {
      this.label.setPosition(x - 5, y + this.config.height / 2);
    }

    this.config.x = x;
    this.config.y = y;
  }

  setDepth(depth: number): void {
    this.background.setDepth(depth);
    this.fill.setDepth(depth + 1);
    this.border.setDepth(depth + 2);
    if (this.text) this.text.setDepth(depth + 3);
    if (this.label) this.label.setDepth(depth + 3);
  }

  setVisible(visible: boolean): void {
    this.background.setVisible(visible);
    this.fill.setVisible(visible);
    this.border.setVisible(visible);
    if (this.text) this.text.setVisible(visible);
    if (this.label) this.label.setVisible(visible);
  }

  destroy(): void {
    this.background.destroy();
    this.fill.destroy();
    this.border.destroy();
    if (this.text) this.text.destroy();
    if (this.label) this.label.destroy();
  }
}
