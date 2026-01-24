import Phaser from 'phaser';

export interface ActionButtonConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  onClick?: () => void;
}

export class ActionButton {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private background: Phaser.GameObjects.Rectangle;
  private text: Phaser.GameObjects.Text;
  private config: ActionButtonConfig;
  private isHovered: boolean = false;
  private isPressed: boolean = false;

  constructor(scene: Phaser.Scene, config: ActionButtonConfig) {
    this.scene = scene;
    this.config = config;

    this.container = scene.add.container(config.x, config.y);

    // Fondo del botón
    this.background = scene.add.rectangle(
      config.width / 2,
      config.height / 2,
      config.width,
      config.height,
      0x3a3a3a
    );
    this.background.setStrokeStyle(1, 0x5a5a5a);
    this.background.setInteractive({ useHandCursor: true });
    this.container.add(this.background);

    // Texto del botón
    this.text = scene.add.text(
      config.width / 2,
      config.height / 2,
      config.text,
      {
        fontFamily: 'Arial',
        fontSize: '11px',
        color: '#cccccc'
      }
    );
    this.text.setOrigin(0.5);
    this.container.add(this.text);

    // Event listeners
    this.background.on('pointerover', () => this.onHover());
    this.background.on('pointerout', () => this.onOut());
    this.background.on('pointerdown', () => this.onDown());
    this.background.on('pointerup', () => this.onUp());
  }

  private onHover(): void {
    this.isHovered = true;
    this.background.setFillStyle(0x4a4a4a);
    this.background.setStrokeStyle(1, 0x7a7a7a);
    this.text.setColor('#ffffff');
  }

  private onOut(): void {
    this.isHovered = false;
    this.isPressed = false;
    this.background.setFillStyle(0x3a3a3a);
    this.background.setStrokeStyle(1, 0x5a5a5a);
    this.text.setColor('#cccccc');
  }

  private onDown(): void {
    this.isPressed = true;
    this.background.setFillStyle(0x2a2a2a);
    this.text.setPosition(this.config.width / 2 + 1, this.config.height / 2 + 1);
  }

  private onUp(): void {
    if (this.isPressed && this.isHovered) {
      // Click completo
      if (this.config.onClick) {
        this.config.onClick();
      }
    }
    this.isPressed = false;
    this.text.setPosition(this.config.width / 2, this.config.height / 2);
    if (this.isHovered) {
      this.background.setFillStyle(0x4a4a4a);
    }
  }

  setDepth(depth: number): void {
    this.container.setDepth(depth);
  }

  setEnabled(enabled: boolean): void {
    this.background.setInteractive(enabled ? { useHandCursor: true } : false);
    this.text.setColor(enabled ? '#cccccc' : '#666666');
    this.background.setFillStyle(enabled ? 0x3a3a3a : 0x2a2a2a);
  }

  destroy(): void {
    this.container.destroy();
  }
}
