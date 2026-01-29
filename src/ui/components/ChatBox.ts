import Phaser from 'phaser';
import { socketManager } from '../../network/SocketManager';
import { ChatMessageData } from '../../network/types';

export interface ChatMessage {
  text: string;
  color: string;
  timestamp: number;
}

export interface ChatBoxConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  maxMessages?: number;
}

export class ChatBox {
  private scene: Phaser.Scene;
  private config: ChatBoxConfig;
  private container: Phaser.GameObjects.Container;
  private background: Phaser.GameObjects.Rectangle;
  private messages: ChatMessage[] = [];
  private messageTexts: Phaser.GameObjects.Text[] = [];
  private maxMessages: number;
  private lineHeight: number = 14;
  private inputElement: HTMLInputElement | null = null;
  private inputActive = false;
  private readonly INPUT_HEIGHT = 24;

  constructor(scene: Phaser.Scene, config: ChatBoxConfig) {
    this.scene = scene;
    this.config = config;
    this.maxMessages = config.maxMessages || 10;

    this.container = scene.add.container(config.x, config.y);

    // Fondo semi-transparente estilo medieval (área de mensajes)
    const messagesHeight = config.height - this.INPUT_HEIGHT - 5;
    this.background = scene.add.rectangle(
      config.width / 2,
      messagesHeight / 2,
      config.width,
      messagesHeight,
      0x0a0805,
      0.85
    );
    this.container.add(this.background);

    // Borde medieval del área de mensajes (doble línea)
    const outerBorder = scene.add.rectangle(
      config.width / 2,
      messagesHeight / 2,
      config.width,
      messagesHeight
    );
    outerBorder.setStrokeStyle(2, 0x5a4a38);
    outerBorder.setFillStyle(0x000000, 0);
    this.container.add(outerBorder);

    const innerBorder = scene.add.rectangle(
      config.width / 2,
      messagesHeight / 2,
      config.width - 4,
      messagesHeight - 4
    );
    innerBorder.setStrokeStyle(1, 0x3a2a18);
    innerBorder.setFillStyle(0x000000, 0);
    this.container.add(innerBorder);

    // Crear input HTML
    this.createInputElement();

    // Configurar eventos de socket para chat
    this.setupSocketEvents();

    // Escuchar tecla Enter globalmente
    this.setupKeyboardListener();

    // Limpiar al destruir la escena
    scene.events.on('shutdown', () => this.destroy());
  }

  private createInputElement(): void {
    const canvas = this.scene.game.canvas;
    const canvasRect = canvas.getBoundingClientRect();
    const scaleX = canvasRect.width / canvas.width;
    const scaleY = canvasRect.height / canvas.height;

    this.inputElement = document.createElement('input');
    this.inputElement.type = 'text';
    this.inputElement.placeholder = 'Presiona ENTER para chatear...';
    this.inputElement.maxLength = 200;
    this.inputElement.style.cssText = `
      position: absolute;
      width: ${this.config.width - 10}px;
      height: ${this.INPUT_HEIGHT}px;
      font-size: 12px;
      background: #0a0805;
      color: #c0a080;
      border: 2px solid #5a4a38;
      border-radius: 0;
      outline: none;
      font-family: Georgia, serif;
      padding: 0 8px;
      box-sizing: border-box;
    `;

    // Posicionar el input
    const inputX = canvasRect.left + (this.config.x + 5) * scaleX;
    const inputY = canvasRect.top + (this.config.y + this.config.height - this.INPUT_HEIGHT) * scaleY;
    this.inputElement.style.left = `${inputX}px`;
    this.inputElement.style.top = `${inputY}px`;
    this.inputElement.style.transform = `scale(${scaleX}, ${scaleY})`;
    this.inputElement.style.transformOrigin = 'top left';

    document.body.appendChild(this.inputElement);

    // Eventos del input
    this.inputElement.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.sendMessage();
      }
      if (e.key === 'Escape') {
        this.inputElement?.blur();
      }
      e.stopPropagation();
    });

    this.inputElement.addEventListener('focus', () => {
      this.inputActive = true;
      if (this.inputElement) {
        this.inputElement.style.borderColor = '#4a3728';
        this.inputElement.placeholder = 'Escribe tu mensaje...';
      }
    });

    this.inputElement.addEventListener('blur', () => {
      this.inputActive = false;
      if (this.inputElement) {
        this.inputElement.style.borderColor = '#333333';
        this.inputElement.placeholder = 'Presiona ENTER para chatear...';
      }
    });
  }

  private setupKeyboardListener(): void {
    this.scene.input.keyboard?.on('keydown-ENTER', () => {
      if (!this.inputActive && this.inputElement) {
        this.inputElement.focus();
      }
    });
  }

  private setupSocketEvents(): void {
    // Recibir mensajes de chat
    socketManager.onChatMessage((message: ChatMessageData) => {
      this.handleRemoteMessage(message);
    });

    // Recibir historial de chat
    socketManager.onChatHistory((messages: ChatMessageData[]) => {
      messages.forEach(msg => this.handleRemoteMessage(msg));
    });
  }

  private handleRemoteMessage(message: ChatMessageData): void {
    let color = '#ffffff';
    let prefix = '';

    switch (message.type) {
      case 'system':
        color = '#66dddd';
        prefix = '📢 ';
        break;
      case 'whisper':
        color = '#dd88dd';
        prefix = `🔔 [${message.playerName}] susurra: `;
        break;
      case 'global':
        color = '#dddd66';
        prefix = `🌍 [${message.playerName}]: `;
        break;
      default:
        color = '#dddddd';
        prefix = `💬 ${message.playerName}: `;
    }

    // No duplicar el nombre si ya está en el prefijo
    const text = message.type === 'system' ? prefix + message.text : prefix + message.text;
    this.addMessage(text, color);
  }

  private sendMessage(): void {
    if (!this.inputElement) return;

    const text = this.inputElement.value.trim();
    if (!text) {
      this.inputElement.blur();
      return;
    }

    // Enviar al servidor
    socketManager.sendChatMessage(text);

    // Limpiar input
    this.inputElement.value = '';
    this.inputElement.blur();
  }

  addMessage(text: string, color: string = '#ffffff'): void {
    const message: ChatMessage = {
      text,
      color,
      timestamp: Date.now()
    };

    this.messages.push(message);

    if (this.messages.length > this.maxMessages) {
      this.messages.shift();
    }

    this.renderMessages();
  }

  private renderMessages(): void {
    this.messageTexts.forEach(t => t.destroy());
    this.messageTexts = [];

    const messagesHeight = this.config.height - this.INPUT_HEIGHT - 5;
    const visibleMessages = Math.floor((messagesHeight - 10) / this.lineHeight);
    const startIndex = Math.max(0, this.messages.length - visibleMessages);

    for (let i = startIndex; i < this.messages.length; i++) {
      const msg = this.messages[i];
      const displayIndex = i - startIndex;
      const y = 5 + displayIndex * this.lineHeight;

      const text = this.scene.add.text(5, y, msg.text, {
        fontFamily: 'Georgia, serif',
        fontSize: '11px',
        color: msg.color,
        wordWrap: { width: this.config.width - 10 }
      });

      this.container.add(text);
      this.messageTexts.push(text);
    }
  }

  addSystemMessage(text: string): void {
    this.addMessage(`📢 ${text}`, '#66dddd');
  }

  addErrorMessage(text: string): void {
    this.addMessage(`⚠ ${text}`, '#ff6666');
  }

  addPlayerMessage(playerName: string, text: string): void {
    this.addMessage(`💬 ${playerName}: ${text}`, '#dddddd');
  }

  addWhisper(fromPlayer: string, text: string): void {
    this.addMessage(`🔔 [${fromPlayer}] susurra: ${text}`, '#dd88dd');
  }

  addGuildMessage(playerName: string, text: string): void {
    this.addMessage(`👥 [Clan] ${playerName}: ${text}`, '#66dd66');
  }

  addCombatMessage(text: string): void {
    this.addMessage(`⚔ ${text}`, '#ff8844');
  }

  isInputActive(): boolean {
    return this.inputActive;
  }

  setDepth(depth: number): void {
    this.container.setDepth(depth);
  }

  destroy(): void {
    if (this.inputElement && this.inputElement.parentNode) {
      this.inputElement.parentNode.removeChild(this.inputElement);
      this.inputElement = null;
    }
    this.container.destroy();
  }
}
