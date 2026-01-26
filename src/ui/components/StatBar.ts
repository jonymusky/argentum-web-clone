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

    // Fondo
    this.background = scene.add.rectangle(
      config.x,
      config.y,
      config.width,
      config.height,
      config.backgroundColor || 0x333333
    );
    this.background.setOrigin(0);

    // Relleno
    this.fill = scene.add.rectangle(
      config.x + 1,
      config.y + 1,
      config.width - 2,
      config.height - 2,
      config.fillColor
    );
    this.fill.setOrigin(0);

    // Borde
    this.border = scene.add.rectangle(
      config.x,
      config.y,
      config.width,
      config.height
    );
    this.border.setOrigin(0);
    this.border.setStrokeStyle(1, config.borderColor || 0x666666);
    this.border.setFillStyle();

    // Label (nombre de la barra)
    if (config.label) {
      this.label = scene.add.text(
        config.x - 5,
        config.y + config.height / 2,
        config.label,
        {
          fontFamily: 'Arial',
          fontSize: '10px',
          color: '#aaaaaa'
        }
      );
      this.label.setOrigin(1, 0.5);
    }

    // Texto de valor
    if (config.showText) {
      this.text = scene.add.text(
        config.x + config.width / 2,
        config.y + config.height / 2,
        '',
        {
          fontFamily: 'Arial',
          fontSize: '10px',
          color: '#ffffff',
          fontStyle: 'bold'
        }
      );
      this.text.setOrigin(0.5);
    }
  }

  setValue(current: number, max: number): void {
    this.currentValue = current;
    this.maxValue = max;

    const percentage = Math.max(0, Math.min(1, current / max));
    const fillWidth = (this.config.width - 2) * percentage;

    this.fill.setSize(fillWidth, this.config.height - 2);

    if (this.text) {
      this.text.setText(`${Math.floor(current)}/${Math.floor(max)}`);
    }
  }

  setPosition(x: number, y: number): void {
    const dx = x - this.config.x;
    const dy = y - this.config.y;

    this.background.setPosition(x, y);
    this.fill.setPosition(x + 1, y + 1);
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
