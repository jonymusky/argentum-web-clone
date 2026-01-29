import Phaser from 'phaser';
import { socketManager } from '../network/SocketManager';
import { authStorage } from '../network/AuthStorage';
import { GAME_CONFIG } from '../config/GameConfig';
import { authLogger } from '../utils/Logger';
import { AudioManager, initAudioManager, getAudioManager } from '../audio';

type AuthMode = 'login' | 'register';

export class AuthScene extends Phaser.Scene {
  private currentMode: AuthMode = 'login';
  private emailInput!: HTMLInputElement;
  private passwordInput!: HTMLInputElement;
  private confirmPasswordInput!: HTMLInputElement;
  private rememberCheckbox!: HTMLInputElement;
  private statusText!: Phaser.GameObjects.Text;
  private submitButton!: Phaser.GameObjects.Container;
  private tabButtons: { login: Phaser.GameObjects.Container; register: Phaser.GameObjects.Container } | null = null;
  private formContainer!: HTMLDivElement;
  private loadingOverlay: HTMLDivElement | null = null;
  private isSubmitting = false;
  private isRestoringSession = false;
  private audioManager: AudioManager | null = null;

  constructor() {
    super({ key: 'AuthScene' });
  }

  create(): void {
    const { width, height } = this.scale;

    // Inicializar audio
    this.audioManager = getAudioManager() || initAudioManager(this);

    // Fondo
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a0a);

    // Título
    this.add.text(width / 2, 80, 'ARGENTUM ONLINE', {
      fontSize: '48px',
      fontFamily: 'Georgia, serif',
      color: '#ffd700',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(width / 2, 130, 'Web Clone - Multijugador', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#888888'
    }).setOrigin(0.5);

    // Crear tabs
    this.createTabs(width);

    // Crear formulario HTML
    this.createHTMLForm(width, height);

    // Status text
    this.statusText = this.add.text(width / 2, height - 180, '', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#ff4444',
      wordWrap: { width: 300 }
    }).setOrigin(0.5);

    // Modo invitado deshabilitado
    // this.createGuestButton(width, height);

    // Cargar email recordado
    const savedEmail = authStorage.getRememberEmail();
    if (savedEmail) {
      this.emailInput.value = savedEmail;
      this.rememberCheckbox.checked = true;
    }

    // Verificar sesión existente
    this.checkExistingSession();
  }

  private createTabs(width: number): void {
    const tabY = 200;
    const tabWidth = 150;
    const tabHeight = 40;
    const gap = 10;

    // Login tab
    const loginTab = this.createTab(
      width / 2 - tabWidth / 2 - gap / 2,
      tabY,
      tabWidth,
      tabHeight,
      'INGRESAR',
      this.currentMode === 'login'
    );
    loginTab.setInteractive(new Phaser.Geom.Rectangle(-tabWidth / 2, -tabHeight / 2, tabWidth, tabHeight), Phaser.Geom.Rectangle.Contains);
    loginTab.on('pointerdown', () => this.switchMode('login'));

    // Register tab
    const registerTab = this.createTab(
      width / 2 + tabWidth / 2 + gap / 2,
      tabY,
      tabWidth,
      tabHeight,
      'REGISTRAR',
      this.currentMode === 'register'
    );
    registerTab.setInteractive(new Phaser.Geom.Rectangle(-tabWidth / 2, -tabHeight / 2, tabWidth, tabHeight), Phaser.Geom.Rectangle.Contains);
    registerTab.on('pointerdown', () => this.switchMode('register'));

    this.tabButtons = { login: loginTab, register: registerTab };
  }

  private createTab(x: number, y: number, width: number, height: number, label: string, active: boolean): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, width, height, active ? 0x4a3520 : 0x2a2a2a)
      .setStrokeStyle(2, active ? 0xffd700 : 0x444444);

    const text = this.add.text(0, 0, label, {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: active ? '#ffd700' : '#888888',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.setData('bg', bg);
    container.setData('text', text);

    return container;
  }

  private updateTabs(): void {
    if (!this.tabButtons) return;

    const updateTab = (tab: Phaser.GameObjects.Container, active: boolean) => {
      const bg = tab.getData('bg') as Phaser.GameObjects.Rectangle;
      const text = tab.getData('text') as Phaser.GameObjects.Text;
      bg.setFillStyle(active ? 0x4a3520 : 0x2a2a2a);
      bg.setStrokeStyle(2, active ? 0xffd700 : 0x444444);
      text.setColor(active ? '#ffd700' : '#888888');
    };

    updateTab(this.tabButtons.login, this.currentMode === 'login');
    updateTab(this.tabButtons.register, this.currentMode === 'register');
  }

  private createHTMLForm(width: number, height: number): void {
    // Crear contenedor del formulario
    this.formContainer = document.createElement('div');
    this.formContainer.style.cssText = `
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      flex-direction: column;
      gap: 15px;
      width: 300px;
    `;

    // Email input
    this.emailInput = this.createInput('email', 'Email', 'email');
    this.formContainer.appendChild(this.createInputWrapper('Email', this.emailInput));

    // Password input
    this.passwordInput = this.createInput('password', 'Contraseña', 'password');
    this.formContainer.appendChild(this.createInputWrapper('Contraseña', this.passwordInput));

    // Confirm password (solo para registro)
    this.confirmPasswordInput = this.createInput('confirm-password', 'Confirmar contraseña', 'password');
    const confirmWrapper = this.createInputWrapper('Confirmar Contraseña', this.confirmPasswordInput);
    confirmWrapper.id = 'confirm-password-wrapper';
    confirmWrapper.style.display = 'none';
    this.formContainer.appendChild(confirmWrapper);

    // Remember me checkbox
    const rememberWrapper = document.createElement('div');
    rememberWrapper.style.cssText = 'display: flex; align-items: center; gap: 8px;';
    this.rememberCheckbox = document.createElement('input');
    this.rememberCheckbox.type = 'checkbox';
    this.rememberCheckbox.id = 'remember-me';
    this.rememberCheckbox.style.cssText = 'width: 16px; height: 16px; cursor: pointer;';
    const rememberLabel = document.createElement('label');
    rememberLabel.htmlFor = 'remember-me';
    rememberLabel.textContent = 'Recordar email';
    rememberLabel.style.cssText = 'color: #888; font-size: 13px; cursor: pointer;';
    rememberWrapper.appendChild(this.rememberCheckbox);
    rememberWrapper.appendChild(rememberLabel);
    this.formContainer.appendChild(rememberWrapper);

    // Submit button
    const submitBtn = document.createElement('button');
    submitBtn.id = 'submit-btn';
    submitBtn.textContent = 'INGRESAR';
    submitBtn.style.cssText = `
      margin-top: 10px;
      padding: 12px 24px;
      background: linear-gradient(180deg, #5a4a3a 0%, #3a2a1a 100%);
      border: 2px solid #ffd700;
      color: #ffd700;
      font-size: 16px;
      font-weight: bold;
      font-family: Arial, sans-serif;
      cursor: pointer;
      transition: all 0.2s;
    `;
    submitBtn.onmouseenter = () => {
      submitBtn.style.background = 'linear-gradient(180deg, #6a5a4a 0%, #4a3a2a 100%)';
    };
    submitBtn.onmouseleave = () => {
      submitBtn.style.background = 'linear-gradient(180deg, #5a4a3a 0%, #3a2a1a 100%)';
    };
    submitBtn.onclick = () => this.handleSubmit();
    this.formContainer.appendChild(submitBtn);

    // Enter key handler
    this.formContainer.onkeydown = (e) => {
      if (e.key === 'Enter') {
        this.handleSubmit();
      }
    };

    document.body.appendChild(this.formContainer);

    // Focus email después de un delay
    setTimeout(() => this.emailInput.focus(), 100);
  }

  private createInput(id: string, placeholder: string, type: string): HTMLInputElement {
    const input = document.createElement('input');
    input.id = id;
    input.type = type;
    input.placeholder = placeholder;
    input.style.cssText = `
      width: 100%;
      padding: 12px 15px;
      background: rgba(20, 20, 20, 0.9);
      border: 2px solid #444;
      border-radius: 5px;
      color: #fff;
      font-size: 15px;
      font-family: Arial, sans-serif;
      outline: none;
      box-sizing: border-box;
      transition: border-color 0.2s;
    `;
    input.onfocus = () => {
      input.style.borderColor = '#ffd700';
    };
    input.onblur = () => {
      input.style.borderColor = '#444';
    };
    return input;
  }

  private createInputWrapper(label: string, input: HTMLInputElement): HTMLDivElement {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display: flex; flex-direction: column; gap: 5px;';

    const labelEl = document.createElement('label');
    labelEl.textContent = label;
    labelEl.style.cssText = 'color: #aaa; font-size: 13px; font-family: Arial;';

    wrapper.appendChild(labelEl);
    wrapper.appendChild(input);

    return wrapper;
  }

  private switchMode(mode: AuthMode): void {
    if (this.currentMode === mode || this.isSubmitting) return;

    // Sonido de click
    this.audioManager?.playSoundById(210);

    this.currentMode = mode;
    this.updateTabs();
    this.clearError();

    const confirmWrapper = document.getElementById('confirm-password-wrapper');
    const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;

    if (mode === 'register') {
      if (confirmWrapper) confirmWrapper.style.display = 'flex';
      if (submitBtn) submitBtn.textContent = 'CREAR CUENTA';
    } else {
      if (confirmWrapper) confirmWrapper.style.display = 'none';
      if (submitBtn) submitBtn.textContent = 'INGRESAR';
    }
  }

  private async handleSubmit(): Promise<void> {
    if (this.isSubmitting) return;

    const email = this.emailInput.value.trim();
    const password = this.passwordInput.value;

    // Validaciones
    if (!email || !password) {
      this.showError('Por favor completa todos los campos');
      return;
    }

    if (!this.isValidEmail(email)) {
      this.showError('Por favor ingresa un email válido');
      return;
    }

    if (password.length < 8) {
      this.showError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    if (this.currentMode === 'register') {
      // Validar que tenga letras y números
      if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
        this.showError('La contraseña debe contener letras y números');
        return;
      }
    }

    if (this.currentMode === 'register') {
      const confirmPassword = this.confirmPasswordInput.value;
      if (password !== confirmPassword) {
        this.showError('Las contraseñas no coinciden');
        return;
      }
    }

    this.isSubmitting = true;
    this.showStatus('Conectando...', '#ffcc00');

    try {
      // Conectar al servidor si no está conectado
      if (!socketManager.isConnected()) {
        await socketManager.connect();
      }

      let response;
      if (this.currentMode === 'login') {
        response = await socketManager.login(email, password);
      } else {
        response = await socketManager.register(email, password);
      }

      if (response.success) {
        // Sonido de éxito
        this.audioManager?.playSoundById(554); // Level up sound

        // Guardar email si "recordar" está marcado
        if (this.rememberCheckbox.checked) {
          authStorage.saveRememberEmail(email);
        } else {
          authStorage.clearRememberEmail();
        }

        if (this.currentMode === 'register') {
          // Registro exitoso - mostrar mensaje de verificación
          this.showEmailVerificationMessage(email);
        } else {
          // Login exitoso - ir a selección de personajes
          this.showStatus('¡Bienvenido!', '#44ff44');
          this.cleanup();
          this.scene.start('CharacterSelectScene');
        }
      } else {
        this.showError(response.error || 'Error desconocido');
      }
    } catch (error) {
      authLogger.error('Auth error:', error);
      this.showError('Error de conexión. Verifica que el servidor esté activo.');
    } finally {
      this.isSubmitting = false;
    }
  }

  private createGuestButton(width: number, height: number): void {
    const text = this.add.text(width / 2, height - 100, '¿Sin cuenta? Jugar como invitado', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#666666'
    }).setOrigin(0.5).setInteractive();

    text.on('pointerover', () => {
      text.setColor('#ffd700');
      this.input.setDefaultCursor('pointer');
    });

    text.on('pointerout', () => {
      text.setColor('#666666');
      this.input.setDefaultCursor('default');
    });

    text.on('pointerdown', () => {
      this.cleanup();
      this.scene.start('LoginScene');
    });
  }

  private async checkExistingSession(): Promise<void> {
    if (socketManager.restoreSession()) {
      this.isRestoringSession = true;
      this.showLoadingOverlay('Restaurando sesión...');

      try {
        if (!socketManager.isConnected()) {
          await socketManager.connect();
        }

        // Verificar que la sesión sea válida intentando obtener personajes
        const characters = await socketManager.getCharacterList();

        if (Array.isArray(characters)) {
          // Guardar personajes en registry para CharacterSelectScene
          this.registry.set('characters', characters);

          // Sesión válida, ir a selección de personajes
          this.hideLoadingOverlay();
          this.cleanup();
          this.scene.start('CharacterSelectScene');
          return;
        }
      } catch (error) {
        authLogger.warn('Error restaurando sesión:', error);
        // Sesión inválida, limpiar y continuar
        authStorage.clearAuth();
      }

      this.hideLoadingOverlay();
      this.isRestoringSession = false;
      this.clearError();
    }
  }

  private showLoadingOverlay(message: string): void {
    // Crear overlay que bloquea toda interacción
    this.loadingOverlay = document.createElement('div');
    this.loadingOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      z-index: 9999;
    `;

    // Spinner
    const spinner = document.createElement('div');
    spinner.style.cssText = `
      width: 50px;
      height: 50px;
      border: 4px solid #333;
      border-top: 4px solid #ffd700;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 20px;
    `;

    // Añadir animación CSS si no existe
    if (!document.getElementById('loading-spinner-style')) {
      const style = document.createElement('style');
      style.id = 'loading-spinner-style';
      style.textContent = `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }

    // Mensaje
    const text = document.createElement('div');
    text.textContent = message;
    text.style.cssText = `
      color: #ffd700;
      font-size: 18px;
      font-family: Georgia, serif;
    `;

    this.loadingOverlay.appendChild(spinner);
    this.loadingOverlay.appendChild(text);
    document.body.appendChild(this.loadingOverlay);
  }

  private hideLoadingOverlay(): void {
    if (this.loadingOverlay && this.loadingOverlay.parentNode) {
      this.loadingOverlay.parentNode.removeChild(this.loadingOverlay);
      this.loadingOverlay = null;
    }
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private showError(message: string): void {
    // Sonido de error (golpe recibido)
    this.audioManager?.playSoundById(10);

    this.statusText.setText(message);
    this.statusText.setColor('#ff4444');

    // Shake animation en el formulario
    this.tweens.add({
      targets: this.statusText,
      x: this.statusText.x + 5,
      duration: 50,
      yoyo: true,
      repeat: 3
    });
  }

  private showStatus(message: string, color: string): void {
    this.statusText.setText(message);
    this.statusText.setColor(color);
  }

  private clearError(): void {
    this.statusText.setText('');
  }

  private showEmailVerificationMessage(email: string): void {
    // Ocultar formulario
    if (this.formContainer) {
      this.formContainer.style.display = 'none';
    }

    // Ocultar tabs
    if (this.tabButtons) {
      this.tabButtons.login.setVisible(false);
      this.tabButtons.register.setVisible(false);
    }

    const { width, height } = this.scale;

    // Icono de email (usando texto)
    this.add.text(width / 2, height / 2 - 100, '✉️', {
      fontSize: '64px'
    }).setOrigin(0.5);

    // Título
    this.add.text(width / 2, height / 2 - 20, '¡Revisa tu correo!', {
      fontSize: '28px',
      fontFamily: 'Georgia, serif',
      color: '#ffd700',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Mensaje
    this.add.text(width / 2, height / 2 + 30, `Enviamos un link de verificación a:`, {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#cccccc'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 55, email, {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 100, 'Haz clic en el link del correo para activar tu cuenta.\nLuego podrás ingresar aquí.', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#888888',
      align: 'center',
      lineSpacing: 5
    }).setOrigin(0.5);

    // Botón para volver a login
    const backBtn = this.add.text(width / 2, height / 2 + 180, '← Volver a Ingresar', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffd700'
    }).setOrigin(0.5).setInteractive();

    backBtn.on('pointerover', () => {
      backBtn.setColor('#ffffff');
      this.input.setDefaultCursor('pointer');
    });

    backBtn.on('pointerout', () => {
      backBtn.setColor('#ffd700');
      this.input.setDefaultCursor('default');
    });

    backBtn.on('pointerdown', () => {
      // Recargar la escena
      this.scene.restart();
    });
  }

  private cleanup(): void {
    if (this.formContainer && this.formContainer.parentNode) {
      this.formContainer.parentNode.removeChild(this.formContainer);
    }
    this.hideLoadingOverlay();
  }

  shutdown(): void {
    this.cleanup();
  }
}
