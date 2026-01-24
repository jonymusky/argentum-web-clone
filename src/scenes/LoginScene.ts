import Phaser from 'phaser';
import { socketManager } from '../network/SocketManager';

export class LoginScene extends Phaser.Scene {
  private inputElement: HTMLInputElement | null = null;
  private errorText!: Phaser.GameObjects.Text;
  private connectingText!: Phaser.GameObjects.Text;
  private isConnecting = false;

  constructor() {
    super({ key: 'LoginScene' });
  }

  create(): void {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    // Fondo
    this.add.rectangle(centerX, centerY, 1024, 768, 0x0a0a0a);

    // Logo/título
    const titleText = this.add.text(centerX, centerY - 150, 'ARGENTUM ONLINE', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '42px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 4
    });
    titleText.setOrigin(0.5);

    const subtitleText = this.add.text(centerX, centerY - 100, 'Web Clone - Multijugador', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#c0c0c0'
    });
    subtitleText.setOrigin(0.5);

    // Etiqueta del input
    const labelText = this.add.text(centerX, centerY - 30, 'Ingresa tu nombre:', {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#ffffff'
    });
    labelText.setOrigin(0.5);

    // Crear input HTML
    this.createInputElement(centerX, centerY + 10);

    // Texto de error
    this.errorText = this.add.text(centerX, centerY + 60, '', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ff4444'
    });
    this.errorText.setOrigin(0.5);

    // Texto de conexión
    this.connectingText = this.add.text(centerX, centerY + 60, 'Conectando...', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffff00'
    });
    this.connectingText.setOrigin(0.5);
    this.connectingText.setVisible(false);

    // Botón de entrar
    const buttonBg = this.add.rectangle(centerX, centerY + 100, 160, 40, 0x4a3728);
    buttonBg.setStrokeStyle(2, 0x6a5748);
    buttonBg.setInteractive({ useHandCursor: true });

    const buttonText = this.add.text(centerX, centerY + 100, 'ENTRAR', {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#ffd700',
      fontStyle: 'bold'
    });
    buttonText.setOrigin(0.5);

    // Hover effects
    buttonBg.on('pointerover', () => {
      buttonBg.setFillStyle(0x5a4738);
    });
    buttonBg.on('pointerout', () => {
      buttonBg.setFillStyle(0x4a3728);
    });
    buttonBg.on('pointerdown', () => {
      this.attemptLogin();
    });

    // Instrucciones
    const instructionsText = this.add.text(centerX, centerY + 180,
      'Nombre: 3-15 caracteres\nUsa WASD o flechas para moverte\nENTER para chatear', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#888888',
      align: 'center'
    });
    instructionsText.setOrigin(0.5);

    // Focus automático en el input
    this.time.delayedCall(100, () => {
      this.inputElement?.focus();
    });
  }

  private createInputElement(centerX: number, centerY: number): void {
    // Calcular posición en la pantalla
    const canvas = this.game.canvas;
    const canvasRect = canvas.getBoundingClientRect();

    // Calcular escala del canvas
    const scaleX = canvasRect.width / canvas.width;
    const scaleY = canvasRect.height / canvas.height;

    // Crear input HTML
    this.inputElement = document.createElement('input');
    this.inputElement.type = 'text';
    this.inputElement.placeholder = 'Tu nombre...';
    this.inputElement.maxLength = 15;
    this.inputElement.style.cssText = `
      position: absolute;
      width: 200px;
      height: 36px;
      font-size: 16px;
      text-align: center;
      background: #2a2a2a;
      color: #ffffff;
      border: 2px solid #4a3728;
      border-radius: 4px;
      outline: none;
      font-family: Arial, sans-serif;
    `;

    // Posicionar el input
    const inputX = canvasRect.left + (centerX - 100) * scaleX;
    const inputY = canvasRect.top + centerY * scaleY;
    this.inputElement.style.left = `${inputX}px`;
    this.inputElement.style.top = `${inputY}px`;
    this.inputElement.style.transform = `scale(${scaleX}, ${scaleY})`;
    this.inputElement.style.transformOrigin = 'top left';

    document.body.appendChild(this.inputElement);

    // Enter para enviar
    this.inputElement.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.attemptLogin();
      }
    });

    // Focus style
    this.inputElement.addEventListener('focus', () => {
      if (this.inputElement) {
        this.inputElement.style.borderColor = '#6a5748';
      }
    });
    this.inputElement.addEventListener('blur', () => {
      if (this.inputElement) {
        this.inputElement.style.borderColor = '#4a3728';
      }
    });
  }

  private async attemptLogin(): Promise<void> {
    if (this.isConnecting) return;

    const name = this.inputElement?.value.trim() || '';

    // Validación
    if (name.length < 3) {
      this.showError('El nombre debe tener al menos 3 caracteres');
      return;
    }
    if (name.length > 15) {
      this.showError('El nombre no puede tener más de 15 caracteres');
      return;
    }
    if (!/^[a-zA-Z0-9áéíóúüñÁÉÍÓÚÜÑ\s]+$/.test(name)) {
      this.showError('Solo letras, números y espacios');
      return;
    }

    this.isConnecting = true;
    this.errorText.setVisible(false);
    this.connectingText.setVisible(true);

    try {
      // Conectar al servidor
      await socketManager.connect();

      // Unirse al juego
      const response = await socketManager.join(name);

      // Guardar datos en registry
      this.registry.set('playerName', name);
      this.registry.set('playerId', response.id);
      this.registry.set('initialPlayers', response.players);

      // Limpiar input HTML
      this.removeInputElement();

      // Ir a GameScene
      this.scene.start('GameScene');

    } catch (error) {
      this.isConnecting = false;
      this.connectingText.setVisible(false);

      if (error instanceof Error) {
        if (error.message.includes('Timeout') || error.message.includes('connect')) {
          this.showError('No se pudo conectar al servidor');
        } else {
          this.showError(error.message);
        }
      } else {
        this.showError('Error de conexión');
      }
    }
  }

  private showError(message: string): void {
    this.errorText.setText(message);
    this.errorText.setVisible(true);

    // Shake animation en el input
    if (this.inputElement) {
      this.inputElement.style.animation = 'shake 0.3s';
      setTimeout(() => {
        if (this.inputElement) {
          this.inputElement.style.animation = '';
        }
      }, 300);
    }
  }

  private removeInputElement(): void {
    if (this.inputElement && this.inputElement.parentNode) {
      this.inputElement.parentNode.removeChild(this.inputElement);
      this.inputElement = null;
    }
  }

  shutdown(): void {
    this.removeInputElement();
  }
}
