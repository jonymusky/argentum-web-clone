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

    // Fondo del botón - estilo medieval
    this.background = scene.add.rectangle(
      config.width / 2,
      config.height / 2,
      config.width,
      config.height,
      0x2a2018
    );
    this.background.setStrokeStyle(2, 0x5a4a38);
    this.background.setInteractive({ useHandCursor: true });
    this.container.add(this.background);

    // Borde interior para efecto biselado
    const innerBorder = scene.add.rectangle(
      config.width / 2,
      config.height / 2,
      config.width - 3,
      config.height - 3
    );
    innerBorder.setStrokeStyle(1, 0x3a2a18);
    innerBorder.setFillStyle(0x000000, 0);
    this.container.add(innerBorder);

    // Texto del botón - estilo medieval
    this.text = scene.add.text(
      config.width / 2,
      config.height / 2,
      config.text,
      {
        fontFamily: 'Georgia, serif',
        fontSize: '10px',
        color: '#c0a080'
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
    this.background.setFillStyle(0x3a3028);
    this.background.setStrokeStyle(2, 0x8a7a58);
    this.text.setColor('#ffd700');
  }

  private onOut(): void {
    this.isHovered = false;
    this.isPressed = false;
    this.background.setFillStyle(0x2a2018);
    this.background.setStrokeStyle(2, 0x5a4a38);
    this.text.setColor('#c0a080');
  }

  private onDown(): void {
    this.isPressed = true;
    this.background.setFillStyle(0x1a1008);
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
      this.background.setFillStyle(0x3a3028);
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
