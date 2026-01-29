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

  // UI Elements
  private background!: Phaser.GameObjects.Rectangle;
  private title!: Phaser.GameObjects.Text;
  private closeBtn!: Phaser.GameObjects.Container;

  // Sliders
  private musicSlider!: { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Arc };
  private sfxSlider!: { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Arc };
  private musicValue: number = 0.5;
  private sfxValue: number = 0.7;

  // Mute buttons
  private musicMuteBtn!: Phaser.GameObjects.Container;
  private sfxMuteBtn!: Phaser.GameObjects.Container;
  private musicMuted: boolean = false;
  private sfxMuted: boolean = false;

  constructor(scene: Phaser.Scene, config: OptionsPanelConfig) {
    this.scene = scene;
    this.container = scene.add.container(config.x, config.y);
    this.container.setDepth(1000);

    // Enable drag input for sliders
    scene.input.setDraggable([]);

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
    overlay.on('pointerdown', () => this.hide());
    this.container.add(overlay);

    // Panel background
    this.background = this.scene.add.rectangle(0, 0, width, height, 0x1a1a2e);
    this.background.setStrokeStyle(2, 0xffd700);
    this.container.add(this.background);

    // Title
    this.title = this.scene.add.text(0, -height / 2 + 25, 'OPCIONES', {
      fontFamily: 'Georgia, serif',
      fontSize: '20px',
      color: '#ffd700',
      fontStyle: 'bold'
    });
    this.title.setOrigin(0.5);
    this.container.add(this.title);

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

    // === MUTE ALL BUTTON ===
    yOffset += 70;
    const muteAllBtn = this.createButton(0, yOffset, 150, 35, 'Silenciar Todo', () => {
      this.musicMuted = true;
      this.sfxMuted = true;
      this.updateMuteButton(this.musicMuteBtn, true);
      this.updateMuteButton(this.sfxMuteBtn, true);
      this.applySettings();
    });
    this.container.add(muteAllBtn);

    // Setup slider interactions
    this.setupSliderInteraction(this.musicSlider, (value) => {
      this.musicValue = value;
      this.applySettings();
    });
    this.setupSliderInteraction(this.sfxSlider, (value) => {
      this.sfxValue = value;
      this.applySettings();
    });
  }

  private createCloseButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.circle(0, 0, 12, 0x333333);
    bg.setStrokeStyle(1, 0x666666);

    const text = this.scene.add.text(0, 0, 'X', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ff4444',
      fontStyle: 'bold'
    });
    text.setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(24, 24);
    container.setInteractive(new Phaser.Geom.Circle(0, 0, 12), Phaser.Geom.Circle.Contains);

    container.on('pointerover', () => bg.setFillStyle(0x444444));
    container.on('pointerout', () => bg.setFillStyle(0x333333));
    container.on('pointerdown', () => this.hide());

    return container;
  }

  private createSlider(x: number, y: number, width: number): { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Arc } {
    const bg = this.scene.add.rectangle(x + width / 2, y, width, 8, 0x333333);
    bg.setStrokeStyle(1, 0x555555);
    this.container.add(bg);

    const fill = this.scene.add.rectangle(x, y, 0, 6, 0xffd700);
    fill.setOrigin(0, 0.5);
    this.container.add(fill);

    const handle = this.scene.add.circle(x, y, 10, 0xffd700);
    handle.setStrokeStyle(2, 0xaa8800);
    this.container.add(handle);

    return { bg, fill, handle };
  }

  private setupSliderInteraction(slider: { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Arc }, onChange: (value: number) => void): void {
    const bg = slider.bg;
    const fill = slider.fill;
    const handle = slider.handle;

    // Make background clickable
    bg.setInteractive({ useHandCursor: true });

    // Make handle draggable
    handle.setInteractive({ useHandCursor: true, draggable: true });
    this.scene.input.setDraggable(handle);

    const updateSlider = (localX: number) => {
      const minX = bg.x - bg.width / 2;
      const maxX = bg.x + bg.width / 2;
      const clampedX = Phaser.Math.Clamp(localX, minX, maxX);
      const value = (clampedX - minX) / bg.width;

      handle.x = clampedX;
      fill.x = minX;
      fill.width = clampedX - minX;

      onChange(value);
    };

    // Click on background to set position
    bg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const localX = pointer.x - this.container.x;
      updateSlider(localX);
    });

    // Drag handle
    handle.on('drag', (pointer: Phaser.Input.Pointer, dragX: number) => {
      // dragX is already in local coordinates relative to parent
      updateSlider(dragX);
    });
  }

  private setSliderValue(slider: { bg: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle; handle: Phaser.GameObjects.Arc }, value: number): void {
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
    const audioManager = getAudioManager();
    if (audioManager) {
      this.musicValue = audioManager.getMusicVolume();
      this.sfxValue = audioManager.getSFXVolume();
      this.musicMuted = audioManager.isMusicMuted();
      this.sfxMuted = audioManager.isSFXMuted();
    }

    // Update UI
    this.setSliderValue(this.musicSlider, this.musicValue);
    this.setSliderValue(this.sfxSlider, this.sfxValue);
    this.updateMuteButton(this.musicMuteBtn, this.musicMuted);
    this.updateMuteButton(this.sfxMuteBtn, this.sfxMuted);
  }

  private applySettings(): void {
    const audioManager = getAudioManager();
    if (audioManager) {
      audioManager.setMusicVolume(this.musicMuted ? 0 : this.musicValue);
      audioManager.setSFXVolume(this.sfxMuted ? 0 : this.sfxValue);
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
