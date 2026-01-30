import Phaser from 'phaser';
import { getAudioManager } from '../../audio';

export interface OptionsPanelConfig {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class OptionsPanel {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private visible: boolean = false;
  private config: OptionsPanelConfig;

  // UI Elements
  private background!: Phaser.GameObjects.Rectangle;
  private title!: Phaser.GameObjects.Text;
  private closeBtn!: Phaser.GameObjects.Container;

  // Sliders
  private musicSlider!: { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Rectangle };
  private sfxSlider!: { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Rectangle };
  private musicValue: number = 0.5;
  private sfxValue: number = 0.7;

  // Mute buttons
  private musicMuteBtn!: Phaser.GameObjects.Container;
  private sfxMuteBtn!: Phaser.GameObjects.Container;
  private musicMuted: boolean = false;
  private sfxMuted: boolean = false;

  // Track if dragging
  private draggingSlider: 'music' | 'sfx' | null = null;

  constructor(scene: Phaser.Scene, config: OptionsPanelConfig) {
    this.scene = scene;
    this.config = config;
    this.container = scene.add.container(config.x, config.y);
    this.container.setDepth(1000);

    this.createPanel(config.width, config.height);
    this.loadSavedSettings();
    this.hide();
  }

  private createPanel(width: number, height: number): void {
    // Semi-transparent overlay
    const overlay = this.scene.add.rectangle(
      -this.container.x + this.scene.scale.width / 2,
      -this.container.y + this.scene.scale.height / 2,
      this.scene.scale.width,
      this.scene.scale.height,
      0x000000, 0.5
    );
    overlay.setInteractive();
    // Solo cerrar si no estamos arrastrando un slider
    overlay.on('pointerdown', () => {
      if (this.draggingSlider === null) {
        this.hide();
      }
    });
    this.container.add(overlay);

    // Panel background - estilo medieval
    this.background = this.scene.add.rectangle(0, 0, width, height, 0x1a1510);
    this.background.setStrokeStyle(3, 0x8a6a3a);
    this.container.add(this.background);

    // Borde interior decorativo
    const innerBorder = this.scene.add.rectangle(0, 0, width - 6, height - 6);
    innerBorder.setStrokeStyle(1, 0x5a4a38);
    innerBorder.setFillStyle(0x000000, 0);
    this.container.add(innerBorder);

    // Esquinas decorativas
    const cornerSize = 12;
    const corners = [
      { x: -width / 2 + 5, y: -height / 2 + 5 },
      { x: width / 2 - 5, y: -height / 2 + 5 },
      { x: -width / 2 + 5, y: height / 2 - 5 },
      { x: width / 2 - 5, y: height / 2 - 5 }
    ];
    corners.forEach(corner => {
      const dec = this.scene.add.rectangle(corner.x, corner.y, cornerSize, cornerSize, 0x8a6a3a);
      dec.setStrokeStyle(1, 0x5a4a2a);
      this.container.add(dec);
    });

    // Title - estilo medieval
    this.title = this.scene.add.text(0, -height / 2 + 28, '⚙ OPCIONES ⚙', {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '18px',
      color: '#ffd700',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 2
    });
    this.title.setOrigin(0.5);
    this.container.add(this.title);

    // Línea decorativa bajo el título
    const titleLine = this.scene.add.rectangle(0, -height / 2 + 48, width - 40, 2, 0x5a4a38);
    this.container.add(titleLine);

    // Close button
    this.closeBtn = this.createCloseButton(width / 2 - 20, -height / 2 + 20);
    this.container.add(this.closeBtn);

    // === MUSIC SECTION ===
    let yOffset = -60;

    const musicLabel = this.scene.add.text(-width / 2 + 20, yOffset, 'Musica', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff'
    });
    this.container.add(musicLabel);

    this.musicSlider = this.createSlider(-width / 2 + 80, yOffset + 20, width - 120);
    this.musicMuteBtn = this.createMuteButton(width / 2 - 35, yOffset + 10, false, () => {
      this.musicMuted = !this.musicMuted;
      this.updateMuteButton(this.musicMuteBtn, this.musicMuted);
      this.applySettings();
    });
    this.container.add(this.musicMuteBtn);

    // === SFX SECTION ===
    yOffset += 60;

    const sfxLabel = this.scene.add.text(-width / 2 + 20, yOffset, 'Efectos', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff'
    });
    this.container.add(sfxLabel);

    this.sfxSlider = this.createSlider(-width / 2 + 80, yOffset + 20, width - 120);
    this.sfxMuteBtn = this.createMuteButton(width / 2 - 35, yOffset + 10, false, () => {
      this.sfxMuted = !this.sfxMuted;
      this.updateMuteButton(this.sfxMuteBtn, this.sfxMuted);
      this.applySettings();
    });
    this.container.add(this.sfxMuteBtn);

    // === MUTE/UNMUTE ALL BUTTONS ===
    yOffset += 70;
    const muteAllBtn = this.createButton(-85, yOffset, 140, 35, 'Silenciar Todo', () => {
      this.musicMuted = true;
      this.sfxMuted = true;
      this.updateMuteButton(this.musicMuteBtn, true);
      this.updateMuteButton(this.sfxMuteBtn, true);
      this.applySettings();
    });
    this.container.add(muteAllBtn);

    const unmuteAllBtn = this.createButton(85, yOffset, 140, 35, 'Activar Todo', () => {
      this.musicMuted = false;
      this.sfxMuted = false;
      this.updateMuteButton(this.musicMuteBtn, false);
      this.updateMuteButton(this.sfxMuteBtn, false);
      this.applySettings();
    });
    this.container.add(unmuteAllBtn);

    // Setup slider interactions using scene-level pointer events
    this.setupSliderInteraction(this.musicSlider, 'music');
    this.setupSliderInteraction(this.sfxSlider, 'sfx');
  }

  private createCloseButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 24, 24, 0x3a2a18);
    bg.setStrokeStyle(2, 0x5a4a38);

    const text = this.scene.add.text(0, 0, '✕', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#aa6644',
      fontStyle: 'bold'
    });
    text.setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(24, 24);
    container.setInteractive(new Phaser.Geom.Rectangle(-12, -12, 24, 24), Phaser.Geom.Rectangle.Contains);

    container.on('pointerover', () => {
      bg.setFillStyle(0x4a3a28);
      text.setColor('#ff8866');
    });
    container.on('pointerout', () => {
      bg.setFillStyle(0x3a2a18);
      text.setColor('#aa6644');
    });
    container.on('pointerdown', () => this.hide());

    return container;
  }

  private createSlider(x: number, y: number, width: number): { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Rectangle } {
    const bg = this.scene.add.rectangle(x + width / 2, y, width, 10, 0x333333);
    bg.setStrokeStyle(1, 0x555555);
    this.container.add(bg);

    const fill = this.scene.add.rectangle(x, y, 0, 8, 0xffd700);
    fill.setOrigin(0, 0.5);
    this.container.add(fill);

    // Use rectangle instead of circle for better hit area
    const handle = this.scene.add.rectangle(x, y, 16, 20, 0xffd700);
    handle.setStrokeStyle(2, 0xaa8800);
    this.container.add(handle);

    return { bg, fill, handle };
  }

  private setupSliderInteraction(slider: { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Rectangle }, sliderType: 'music' | 'sfx'): void {
    const bg = slider.bg;
    const fill = slider.fill;
    const handle = slider.handle;

    const updateSliderVisual = (value: number) => {
      const minX = bg.x - bg.width / 2;
      const newX = minX + bg.width * value;
      handle.x = newX;
      fill.x = minX;
      fill.width = bg.width * value;
    };

    const getValueFromPointer = (pointer: Phaser.Input.Pointer): number => {
      const localX = pointer.x - this.config.x;
      const minX = bg.x - bg.width / 2;
      const maxX = bg.x + bg.width / 2;
      const clampedX = Phaser.Math.Clamp(localX, minX, maxX);
      return (clampedX - minX) / bg.width;
    };

    const applyValue = (value: number) => {
      if (sliderType === 'music') {
        this.musicValue = value;
      } else {
        this.sfxValue = value;
      }
      updateSliderVisual(value);
      this.applySettings();
    };

    // Make background and handle clickable
    bg.setInteractive({ useHandCursor: true });
    handle.setInteractive({ useHandCursor: true });

    // Click on background to set position
    bg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.draggingSlider = sliderType;
      const value = getValueFromPointer(pointer);
      applyValue(value);
    });

    // Click on handle starts drag
    handle.on('pointerdown', () => {
      this.draggingSlider = sliderType;
    });

    // Scene-level pointer events for dragging
    this.scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.draggingSlider === sliderType && this.visible) {
        const value = getValueFromPointer(pointer);
        applyValue(value);
      }
    });

    this.scene.input.on('pointerup', () => {
      if (this.draggingSlider === sliderType) {
        this.draggingSlider = null;
      }
    });
  }

  private setSliderValue(slider: { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Rectangle }, value: number): void {
    const minX = slider.bg.x - slider.bg.width / 2;
    const newX = minX + slider.bg.width * value;
    slider.handle.x = newX;
    slider.fill.x = minX;
    slider.fill.width = slider.bg.width * value;
  }

  private createMuteButton(x: number, y: number, muted: boolean, onClick: () => void): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 30, 30, muted ? 0x882222 : 0x228822);
    bg.setStrokeStyle(1, 0x666666);

    const icon = this.scene.add.text(0, 0, muted ? '🔇' : '🔊', {
      fontSize: '16px'
    });
    icon.setOrigin(0.5);

    container.add([bg, icon]);
    container.setSize(30, 30);
    container.setInteractive(new Phaser.Geom.Rectangle(-15, -15, 30, 30), Phaser.Geom.Rectangle.Contains);
    container.on('pointerdown', onClick);

    container.setData('bg', bg);
    container.setData('icon', icon);

    return container;
  }

  private updateMuteButton(btn: Phaser.GameObjects.Container, muted: boolean): void {
    const bg = btn.getData('bg') as Phaser.GameObjects.Rectangle;
    const icon = btn.getData('icon') as Phaser.GameObjects.Text;
    bg.setFillStyle(muted ? 0x882222 : 0x228822);
    icon.setText(muted ? '🔇' : '🔊');
  }

  private createButton(x: number, y: number, width: number, height: number, label: string, onClick: () => void): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, width, height, 0x333344);
    bg.setStrokeStyle(1, 0xffd700);

    const text = this.scene.add.text(0, 0, label, {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffd700'
    });
    text.setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(width, height);
    container.setInteractive(new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height), Phaser.Geom.Rectangle.Contains);

    container.on('pointerover', () => bg.setFillStyle(0x444455));
    container.on('pointerout', () => bg.setFillStyle(0x333344));
    container.on('pointerdown', onClick);

    return container;
  }

  private loadSavedSettings(): void {
    // Cargar desde localStorage primero (tiene prioridad sobre AudioManager)
    const savedMusicVolume = localStorage.getItem('argentum_music_volume');
    const savedSfxVolume = localStorage.getItem('argentum_sfx_volume');
    const savedMusicMuted = localStorage.getItem('argentum_music_muted');
    const savedSfxMuted = localStorage.getItem('argentum_sfx_muted');

    if (savedMusicVolume !== null) {
      this.musicValue = parseFloat(savedMusicVolume);
    } else {
      const audioManager = getAudioManager();
      this.musicValue = audioManager?.getMusicVolume() ?? 0.5;
    }

    if (savedSfxVolume !== null) {
      this.sfxValue = parseFloat(savedSfxVolume);
    } else {
      const audioManager = getAudioManager();
      this.sfxValue = audioManager?.getSFXVolume() ?? 0.7;
    }

    this.musicMuted = savedMusicMuted === 'true';
    this.sfxMuted = savedSfxMuted === 'true';

    // Update UI
    this.setSliderValue(this.musicSlider, this.musicValue);
    this.setSliderValue(this.sfxSlider, this.sfxValue);
    this.updateMuteButton(this.musicMuteBtn, this.musicMuted);
    this.updateMuteButton(this.sfxMuteBtn, this.sfxMuted);

    // Aplicar configuración al audio manager
    this.applySettings();
  }

  private applySettings(): void {
    const audioManager = getAudioManager();
    if (audioManager) {
      // Asegurarse de que el mute global del AudioManager esté desactivado
      // ya que manejamos el mute por separado con volumen = 0
      if (audioManager.isMusicMuted()) {
        audioManager.setMuted(false);
      }

      // Aplicar volumen (0 si está muteado)
      const effectiveMusicVolume = this.musicMuted ? 0 : this.musicValue;
      const effectiveSfxVolume = this.sfxMuted ? 0 : this.sfxValue;

      audioManager.setMusicVolume(effectiveMusicVolume);
      audioManager.setSFXVolume(effectiveSfxVolume);
    }

    // Save to localStorage
    localStorage.setItem('argentum_music_volume', String(this.musicValue));
    localStorage.setItem('argentum_sfx_volume', String(this.sfxValue));
    localStorage.setItem('argentum_music_muted', String(this.musicMuted));
    localStorage.setItem('argentum_sfx_muted', String(this.sfxMuted));
  }

  show(): void {
    this.visible = true;
    this.container.setVisible(true);
    this.loadSavedSettings();
  }

  hide(): void {
    this.visible = false;
    this.container.setVisible(false);
    this.draggingSlider = null;
  }

  toggle(): void {
    if (this.visible) {
      this.hide();
    } else {
      this.show();
    }
  }

  isVisible(): boolean {
    return this.visible;
  }

  destroy(): void {
    this.container.destroy();
  }
}
