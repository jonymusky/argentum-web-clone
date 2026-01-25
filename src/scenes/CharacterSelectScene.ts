import Phaser from 'phaser';
import { socketManager } from '../network/SocketManager';
import { CharacterListItem } from '../network/types';

export class CharacterSelectScene extends Phaser.Scene {
  private characters: CharacterListItem[] = [];
  private characterCards: Phaser.GameObjects.Container[] = [];
  private selectedCharacterId: string | null = null;
  private statusText!: Phaser.GameObjects.Text;
  private createCharacterModal: Phaser.GameObjects.Container | null = null;
  private nameInput: HTMLInputElement | null = null;
  private isLoading = false;

  constructor() {
    super({ key: 'CharacterSelectScene' });
  }

  async create(): Promise<void> {
    const { width, height } = this.scale;

    // Fondo
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a0a);

    // Título
    this.add.text(width / 2, 60, 'SELECCIONAR PERSONAJE', {
      fontSize: '36px',
      fontFamily: 'Georgia, serif',
      color: '#ffd700',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Status text
    this.statusText = this.add.text(width / 2, height - 50, '', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#ffcc00'
    }).setOrigin(0.5);

    // Botón de logout
    this.createLogoutButton(width);

    // Cargar personajes
    await this.loadCharacters();

    // Renderizar personajes
    this.renderCharacters();
  }

  private createLogoutButton(width: number): void {
    const btn = this.add.container(width - 80, 30);

    const bg = this.add.rectangle(0, 0, 100, 30, 0x2a2a2a)
      .setStrokeStyle(1, 0x444444);

    const text = this.add.text(0, 0, 'Cerrar sesión', {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#888888'
    }).setOrigin(0.5);

    btn.add([bg, text]);
    btn.setSize(100, 30);
    btn.setInteractive();

    btn.on('pointerover', () => {
      bg.setStrokeStyle(1, 0xffd700);
      text.setColor('#ffd700');
    });

    btn.on('pointerout', () => {
      bg.setStrokeStyle(1, 0x444444);
      text.setColor('#888888');
    });

    btn.on('pointerdown', () => {
      socketManager.logout();
      this.scene.start('AuthScene');
    });
  }

  private async loadCharacters(): Promise<void> {
    this.showStatus('Cargando personajes...', '#ffcc00');

    try {
      this.characters = await socketManager.getCharacterList();
      this.clearStatus();
    } catch (error) {
      console.error('Error loading characters:', error);
      this.showStatus('Error al cargar personajes', '#ff4444');
    }
  }

  private renderCharacters(): void {
    const { width, height } = this.scale;

    // Limpiar cards anteriores
    this.characterCards.forEach(card => card.destroy());
    this.characterCards = [];

    const startY = 150;
    const cardHeight = 100;
    const cardWidth = 400;
    const gap = 15;
    const maxCharacters = 5;

    // Mostrar personajes existentes
    this.characters.forEach((character, index) => {
      const y = startY + index * (cardHeight + gap);
      const card = this.createCharacterCard(width / 2, y, cardWidth, cardHeight, character);
      this.characterCards.push(card);
    });

    // Botón para crear nuevo personaje (si hay espacio)
    if (this.characters.length < maxCharacters) {
      const createY = startY + this.characters.length * (cardHeight + gap);
      this.createNewCharacterButton(width / 2, createY, cardWidth, cardHeight);
    }

    // Botón de jugar (si hay personaje seleccionado o solo uno)
    if (this.characters.length === 1) {
      this.selectedCharacterId = this.characters[0].id;
      this.highlightSelectedCard(0);
    }

    this.createPlayButton(width, height);
  }

  private createCharacterCard(x: number, y: number, width: number, height: number, character: CharacterListItem): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const isSelected = this.selectedCharacterId === character.id;

    // Fondo
    const bg = this.add.rectangle(0, 0, width, height, isSelected ? 0x3a3020 : 0x1a1a1a)
      .setStrokeStyle(2, isSelected ? 0xffd700 : 0x333333);

    // Avatar placeholder
    const avatar = this.add.rectangle(-width / 2 + 50, 0, 70, 70, 0x2a2a2a)
      .setStrokeStyle(1, 0x444444);

    // Icono de clase
    const classIcon = this.add.text(-width / 2 + 50, 0, this.getClassEmoji(character.class), {
      fontSize: '32px'
    }).setOrigin(0.5);

    // Nombre
    const name = this.add.text(-width / 2 + 100, -20, character.name, {
      fontSize: '20px',
      fontFamily: 'Georgia, serif',
      color: '#ffd700',
      fontStyle: 'bold'
    });

    // Info
    const info = this.add.text(-width / 2 + 100, 10, `Nivel ${character.level} - ${this.translateClass(character.class)}`, {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#aaaaaa'
    });

    // Última conexión
    const lastLogin = this.add.text(-width / 2 + 100, 32, `Última vez: ${this.formatDate(character.lastLogin)}`, {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#666666'
    });

    // Botón eliminar
    const deleteBtn = this.add.text(width / 2 - 30, 0, '🗑️', {
      fontSize: '20px'
    }).setOrigin(0.5).setInteractive();

    deleteBtn.on('pointerover', () => {
      deleteBtn.setScale(1.2);
    });

    deleteBtn.on('pointerout', () => {
      deleteBtn.setScale(1);
    });

    deleteBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      this.confirmDeleteCharacter(character);
    });

    container.add([bg, avatar, classIcon, name, info, lastLogin, deleteBtn]);
    container.setSize(width, height);
    container.setInteractive();
    container.setData('characterId', character.id);
    container.setData('bg', bg);

    container.on('pointerover', () => {
      if (this.selectedCharacterId !== character.id) {
        bg.setStrokeStyle(2, 0x666666);
      }
    });

    container.on('pointerout', () => {
      if (this.selectedCharacterId !== character.id) {
        bg.setStrokeStyle(2, 0x333333);
      }
    });

    container.on('pointerdown', () => {
      this.selectCharacter(character.id);
    });

    return container;
  }

  private selectCharacter(characterId: string): void {
    this.selectedCharacterId = characterId;

    // Actualizar visual de todas las cards
    this.characterCards.forEach((card, index) => {
      const cardId = card.getData('characterId');
      const bg = card.getData('bg') as Phaser.GameObjects.Rectangle;
      const isSelected = cardId === characterId;

      bg.setFillStyle(isSelected ? 0x3a3020 : 0x1a1a1a);
      bg.setStrokeStyle(2, isSelected ? 0xffd700 : 0x333333);
    });
  }

  private highlightSelectedCard(index: number): void {
    if (this.characterCards[index]) {
      const bg = this.characterCards[index].getData('bg') as Phaser.GameObjects.Rectangle;
      bg.setFillStyle(0x3a3020);
      bg.setStrokeStyle(2, 0xffd700);
    }
  }

  private createNewCharacterButton(x: number, y: number, width: number, height: number): void {
    const container = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, width, height, 0x1a1a1a)
      .setStrokeStyle(2, 0x333333, 0.5);

    const plus = this.add.text(0, -10, '+', {
      fontSize: '40px',
      fontFamily: 'Arial',
      color: '#555555'
    }).setOrigin(0.5);

    const text = this.add.text(0, 25, 'Crear nuevo personaje', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#555555'
    }).setOrigin(0.5);

    container.add([bg, plus, text]);
    container.setSize(width, height);
    container.setInteractive();

    container.on('pointerover', () => {
      bg.setStrokeStyle(2, 0xffd700);
      plus.setColor('#ffd700');
      text.setColor('#ffd700');
    });

    container.on('pointerout', () => {
      bg.setStrokeStyle(2, 0x333333, 0.5);
      plus.setColor('#555555');
      text.setColor('#555555');
    });

    container.on('pointerdown', () => {
      this.showCreateCharacterModal();
    });

    this.characterCards.push(container);
  }

  private createPlayButton(width: number, height: number): void {
    const btn = this.add.container(width / 2, height - 100);

    const bg = this.add.rectangle(0, 0, 200, 50, 0x4a3520)
      .setStrokeStyle(2, 0xffd700);

    const text = this.add.text(0, 0, 'JUGAR', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#ffd700',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    btn.add([bg, text]);
    btn.setSize(200, 50);
    btn.setInteractive();

    btn.on('pointerover', () => {
      bg.setFillStyle(0x5a4530);
    });

    btn.on('pointerout', () => {
      bg.setFillStyle(0x4a3520);
    });

    btn.on('pointerdown', () => {
      this.playWithSelectedCharacter();
    });
  }

  private async playWithSelectedCharacter(): Promise<void> {
    if (!this.selectedCharacterId) {
      this.showStatus('Selecciona un personaje primero', '#ff4444');
      return;
    }

    if (this.isLoading) return;
    this.isLoading = true;

    this.showStatus('Entrando al mundo...', '#ffcc00');

    try {
      const response = await socketManager.selectCharacter(this.selectedCharacterId);

      if (response.success) {
        // Obtener el nombre del personaje seleccionado
        const character = this.characters.find(c => c.id === this.selectedCharacterId);

        // Guardar datos en registry
        this.registry.set('playerName', character?.name || 'Unknown');
        this.registry.set('playerId', response.id);
        this.registry.set('initialPlayers', response.players);

        // Ir al juego
        this.scene.start('GameScene');
      } else {
        this.showStatus(response.error || 'Error al entrar', '#ff4444');
      }
    } catch (error) {
      console.error('Error selecting character:', error);
      this.showStatus('Error de conexión', '#ff4444');
    } finally {
      this.isLoading = false;
    }
  }

  private showCreateCharacterModal(): void {
    const { width, height } = this.scale;

    // Overlay
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);

    // Modal container
    this.createCharacterModal = this.add.container(width / 2, height / 2);

    // Modal background
    const modalBg = this.add.rectangle(0, 0, 350, 250, 0x1a1a1a)
      .setStrokeStyle(2, 0xffd700);

    // Title
    const title = this.add.text(0, -90, 'Crear Personaje', {
      fontSize: '24px',
      fontFamily: 'Georgia, serif',
      color: '#ffd700'
    }).setOrigin(0.5);

    // Label
    const label = this.add.text(-140, -40, 'Nombre:', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#aaaaaa'
    });

    this.createCharacterModal.add([overlay, modalBg, title, label]);

    // HTML Input
    this.nameInput = document.createElement('input');
    this.nameInput.type = 'text';
    this.nameInput.placeholder = 'Nombre del personaje';
    this.nameInput.maxLength = 15;
    this.nameInput.style.cssText = `
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -20px);
      width: 260px;
      padding: 12px 15px;
      background: rgba(20, 20, 20, 0.95);
      border: 2px solid #444;
      border-radius: 5px;
      color: #fff;
      font-size: 15px;
      font-family: Arial, sans-serif;
      outline: none;
      text-align: center;
    `;
    this.nameInput.onfocus = () => {
      this.nameInput!.style.borderColor = '#ffd700';
    };
    this.nameInput.onblur = () => {
      this.nameInput!.style.borderColor = '#444';
    };
    this.nameInput.onkeydown = (e) => {
      if (e.key === 'Enter') {
        this.submitCreateCharacter();
      } else if (e.key === 'Escape') {
        this.hideCreateCharacterModal();
      }
    };
    document.body.appendChild(this.nameInput);
    setTimeout(() => this.nameInput?.focus(), 100);

    // Info text
    const info = this.add.text(0, 30, '3-15 caracteres, solo letras y números', {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#666666'
    }).setOrigin(0.5);

    // Buttons
    const createBtn = this.createModalButton(-60, 80, 'CREAR', 0x4a3520, () => this.submitCreateCharacter());
    const cancelBtn = this.createModalButton(60, 80, 'CANCELAR', 0x2a2a2a, () => this.hideCreateCharacterModal());

    this.createCharacterModal.add([info, createBtn, cancelBtn]);
    this.createCharacterModal.setData('overlay', overlay);
  }

  private createModalButton(x: number, y: number, label: string, color: number, onClick: () => void): Phaser.GameObjects.Container {
    const btn = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, 100, 35, color)
      .setStrokeStyle(1, 0xffd700);

    const text = this.add.text(0, 0, label, {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#ffd700',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    btn.add([bg, text]);
    btn.setSize(100, 35);
    btn.setInteractive();

    btn.on('pointerover', () => bg.setFillStyle(color + 0x101010));
    btn.on('pointerout', () => bg.setFillStyle(color));
    btn.on('pointerdown', onClick);

    return btn;
  }

  private async submitCreateCharacter(): Promise<void> {
    if (!this.nameInput || this.isLoading) return;

    const name = this.nameInput.value.trim();

    // Validaciones
    if (name.length < 3 || name.length > 15) {
      this.showStatus('El nombre debe tener entre 3 y 15 caracteres', '#ff4444');
      return;
    }

    if (!/^[a-zA-Z0-9]+$/.test(name)) {
      this.showStatus('Solo letras y números permitidos', '#ff4444');
      return;
    }

    this.isLoading = true;
    this.showStatus('Creando personaje...', '#ffcc00');

    try {
      const response = await socketManager.createCharacter(name);

      if (response.success && response.character) {
        this.characters.push(response.character);
        this.hideCreateCharacterModal();
        this.renderCharacters();
        this.selectCharacter(response.character.id);
        this.showStatus('¡Personaje creado!', '#44ff44');

        // Limpiar mensaje después de 2 segundos
        this.time.delayedCall(2000, () => this.clearStatus());
      } else {
        this.showStatus(response.error || 'Error al crear personaje', '#ff4444');
      }
    } catch (error) {
      console.error('Error creating character:', error);
      this.showStatus('Error de conexión', '#ff4444');
    } finally {
      this.isLoading = false;
    }
  }

  private hideCreateCharacterModal(): void {
    if (this.nameInput && this.nameInput.parentNode) {
      this.nameInput.parentNode.removeChild(this.nameInput);
      this.nameInput = null;
    }

    if (this.createCharacterModal) {
      const overlay = this.createCharacterModal.getData('overlay') as Phaser.GameObjects.Rectangle;
      if (overlay) overlay.destroy();
      this.createCharacterModal.destroy();
      this.createCharacterModal = null;
    }
  }

  private confirmDeleteCharacter(character: CharacterListItem): void {
    // Simple confirm usando el navegador
    if (confirm(`¿Eliminar el personaje "${character.name}"?\nEsta acción no se puede deshacer.`)) {
      this.deleteCharacter(character.id);
    }
  }

  private async deleteCharacter(characterId: string): Promise<void> {
    if (this.isLoading) return;

    this.isLoading = true;
    this.showStatus('Eliminando personaje...', '#ffcc00');

    try {
      const response = await socketManager.deleteCharacter(characterId);

      if (response.success) {
        this.characters = this.characters.filter(c => c.id !== characterId);
        if (this.selectedCharacterId === characterId) {
          this.selectedCharacterId = null;
        }
        this.renderCharacters();
        this.showStatus('Personaje eliminado', '#44ff44');
        this.time.delayedCall(2000, () => this.clearStatus());
      } else {
        this.showStatus(response.error || 'Error al eliminar', '#ff4444');
      }
    } catch (error) {
      console.error('Error deleting character:', error);
      this.showStatus('Error de conexión', '#ff4444');
    } finally {
      this.isLoading = false;
    }
  }

  private getClassEmoji(className: string): string {
    const emojis: Record<string, string> = {
      warrior: '⚔️',
      mage: '🔮',
      archer: '🏹',
      cleric: '✝️',
      assassin: '🗡️',
      paladin: '🛡️',
      druid: '🌿',
      bard: '🎵'
    };
    return emojis[className] || '👤';
  }

  private translateClass(className: string): string {
    const translations: Record<string, string> = {
      warrior: 'Guerrero',
      mage: 'Mago',
      archer: 'Arquero',
      cleric: 'Clérigo',
      assassin: 'Asesino',
      paladin: 'Paladín',
      druid: 'Druida',
      bard: 'Bardo'
    };
    return translations[className] || className;
  }

  private formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));

      if (days === 0) return 'Hoy';
      if (days === 1) return 'Ayer';
      if (days < 7) return `Hace ${days} días`;

      return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit' });
    } catch {
      return 'Desconocido';
    }
  }

  private showStatus(message: string, color: string): void {
    this.statusText.setText(message);
    this.statusText.setColor(color);
  }

  private clearStatus(): void {
    this.statusText.setText('');
  }

  shutdown(): void {
    this.hideCreateCharacterModal();
  }
}
