// AudioManager - Sistema de audio para Argentum Online Web Clone
// Soporta archivos de audio estándar (MP3, OGG) y música procedural como fallback

import Phaser from 'phaser';
import { ProceduralMusic, getProceduralMusic, getStyleForTrack } from './ProceduralMusic';
import { audioLogger } from '../utils/Logger';
import {
  getCreatureSound,
  getRandomSound,
  COMBAT_SOUNDS,
  ACTION_SOUNDS,
  AMBIENT_SOUNDS,
  CreatureSounds
} from '../config/SoundDefinitions';

// Mapeo de mapas a sus pistas de música
export const MAP_MUSIC: Record<number, number> = {
  1: 4,   // Ullathorpe (town)
  2: 3,   // Bosque Este (forest)
  3: 3,   // Campos del Sur (forest)
  4: 7,   // Bosque Profundo (newbie dungeon - más oscuro)
  5: 9,   // Pantano del Sur (catacumbas)
  6: 10,  // Montañas del Norte (mountain)
  7: 9,   // Entrada a la Mazmorra (catacumbas)
  8: 17,  // Costa Oeste (ocean)
  9: 3,   // Pradera Este (forest)
  10: 15, // Ruinas Antiguas (dungeon)
  11: 14, // Ciénaga Profunda (prisión - más tétrico)
  12: 18, // Pico Nevado (dungeon veril - épico/helado)
  13: 9,  // Mazmorra Nivel 1 (catacumbas)
  14: 8,  // Puerto Norte (isla pirata)
};

// Nombres de las pistas (para debug/UI)
export const TRACK_NAMES: Record<number, string> = {
  1: 'Cueva Misteriosa',
  2: 'Creación de Personajes',
  3: 'Bosque',
  4: 'Ullathorpe',
  5: 'Nix',
  6: 'Intro',
  7: 'Newbie Dungeon',
  8: 'Isla Pirata',
  9: 'Catacumbas',
  10: 'Desierto',
  11: 'Barrios Bajos',
  12: 'Banderbill Norte',
  13: 'Banderbill Central',
  14: 'Prisión',
  15: 'Dungeon Marabel',
  16: 'Lindos',
  17: 'Mar',
  18: 'Dungeon Veril',
  19: 'Nueva Esperanza',
  20: 'Arghal',
  // Temas especiales
  50: 'Hello (Evanescence)',
  51: 'Magma',
  52: 'Dragonforce',
  53: 'Tema Misterioso',
  54: 'Hunting High and Low',
  55: 'Tema Desconocido',
};

export interface AudioConfig {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
}

// Tipos de ambiente para sonidos procedurales
export type AmbientType = 'none' | 'forest' | 'dungeon' | 'snow' | 'ocean' | 'swamp';

// Mapeo de mapas a tipos de ambiente
export const MAP_AMBIENT: Record<number, AmbientType> = {
  1: 'none',     // Ciudad
  2: 'forest',   // Bosque Este
  3: 'forest',   // Campos
  4: 'forest',   // Bosque Profundo
  5: 'swamp',    // Pantano
  6: 'none',     // Montañas
  7: 'dungeon',  // Entrada Mazmorra
  8: 'ocean',    // Costa
  9: 'forest',   // Pradera
  10: 'dungeon', // Ruinas
  11: 'swamp',   // Ciénaga
  12: 'snow',    // Pico Nevado
  13: 'dungeon', // Mazmorra Nivel 1
  14: 'ocean',   // Puerto Norte
};

export class AudioManager {
  private scene: Phaser.Scene;
  private currentMusic: Phaser.Sound.BaseSound | null = null;
  private currentTrackId: number | null = null;
  private config: AudioConfig = {
    musicVolume: 0.5,
    sfxVolume: 0.7,
    muted: false
  };
  private loadedTracks: Set<number> = new Set();
  private isInitialized = false;
  private proceduralMusic: ProceduralMusic;
  private usingProcedural = false;

  // Sistema de sonidos ambientales
  private ambientContext: AudioContext | null = null;
  private ambientGain: GainNode | null = null;
  private currentAmbient: AmbientType = 'none';
  private ambientIntervals: number[] = [];
  private ambientOscillators: OscillatorNode[] = [];

  // Sistema de meditación
  private meditationContext: AudioContext | null = null;
  private meditationGain: GainNode | null = null;
  private meditationOscillators: OscillatorNode[] = [];
  private isMeditating: boolean = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.loadConfig();
    this.proceduralMusic = getProceduralMusic();
  }

  private loadConfig(): void {
    const saved = localStorage.getItem('ao_audio_config');
    if (saved) {
      try {
        this.config = { ...this.config, ...JSON.parse(saved) };
      } catch (e) {
        audioLogger.warn('Error loading audio config:', e);
      }
    }
  }

  private saveConfig(): void {
    localStorage.setItem('ao_audio_config', JSON.stringify(this.config));
  }

  // Precargar música para un mapa
  public preloadMapMusic(mapId: number): void {
    const trackId = MAP_MUSIC[mapId];
    if (!trackId || this.loadedTracks.has(trackId)) return;

    // Intentar cargar MP3 primero, luego OGG
    const key = `music_${trackId}`;
    const path = `assets/music/${trackId}`;

    // Verificar si ya está cargado
    if (this.scene.cache.audio.exists(key)) {
      this.loadedTracks.add(trackId);
      return;
    }

    // Cargar con fallback
    this.scene.load.audio(key, [`${path}.mp3`, `${path}.ogg`, `${path}.wav`]);
    this.scene.load.once('complete', () => {
      this.loadedTracks.add(trackId);
    });
  }

  // Reproducir música para un mapa
  public playMapMusic(mapId: number, fadeIn = true): void {
    const trackId = MAP_MUSIC[mapId];
    if (!trackId) {
      audioLogger.debug(`No music defined for map ${mapId}`);
      return;
    }

    // Si ya está sonando esta pista, no hacer nada
    if (this.currentTrackId === trackId && this.currentMusic?.isPlaying) {
      return;
    }

    this.playTrack(trackId, fadeIn);
  }

  // Reproducir una pista específica
  public playTrack(trackId: number, fadeIn = true): void {
    const key = `music_${trackId}`;

    // Verificar si está cargada
    if (!this.scene.cache.audio.exists(key)) {
      audioLogger.debug(`Track ${trackId} not available, using procedural music`);
      this.playProceduralFallback(trackId);
      return;
    }

    // Detener música procedural si estaba activa
    if (this.usingProcedural) {
      this.proceduralMusic.stop();
      this.usingProcedural = false;
    }

    // Detener música actual con fade
    if (this.currentMusic) {
      this.fadeOutAndStop(this.currentMusic, 500);
    }

    // Crear y reproducir nueva música
    this.currentTrackId = trackId;
    this.currentMusic = this.scene.sound.add(key, {
      loop: true,
      volume: fadeIn ? 0 : this.getEffectiveMusicVolume()
    });

    this.currentMusic.play();

    if (fadeIn) {
      this.scene.tweens.add({
        targets: this.currentMusic,
        volume: this.getEffectiveMusicVolume(),
        duration: 1000,
        ease: 'Linear'
      });
    }

    audioLogger.info(`Playing: ${TRACK_NAMES[trackId] || `Track ${trackId}`}`);
  }

  private fadeOutAndStop(sound: Phaser.Sound.BaseSound, duration: number): void {
    if (!sound || !sound.isPlaying) return;

    this.scene.tweens.add({
      targets: sound,
      volume: 0,
      duration,
      ease: 'Linear',
      onComplete: () => {
        sound.stop();
        sound.destroy();
      }
    });
  }

  // Reproducir música procedural como fallback
  private playProceduralFallback(trackId: number): void {
    // Detener música actual
    if (this.currentMusic) {
      this.fadeOutAndStop(this.currentMusic, 300);
      this.currentMusic = null;
    }

    // Obtener el estilo musical para este track
    const style = getStyleForTrack(trackId);

    // Si ya está tocando el mismo track, no reiniciar
    if (this.usingProcedural && this.currentTrackId === trackId) {
      return;
    }

    this.currentTrackId = trackId;
    this.usingProcedural = true;
    this.proceduralMusic.setVolume(this.getEffectiveMusicVolume());
    this.proceduralMusic.play(style);

    audioLogger.info(`Playing procedural music: ${style} (fallback for track ${trackId})`);
  }

  // Detener toda la música
  public stopMusic(fadeOut = true): void {
    // Detener música procedural
    if (this.usingProcedural) {
      this.proceduralMusic.stop();
      this.usingProcedural = false;
    }

    // Detener música de archivo
    if (this.currentMusic) {
      if (fadeOut) {
        this.fadeOutAndStop(this.currentMusic, 500);
      } else {
        this.currentMusic.stop();
        this.currentMusic.destroy();
      }
      this.currentMusic = null;
    }

    this.currentTrackId = null;
  }

  // Pausar música
  public pauseMusic(): void {
    if (this.usingProcedural) {
      this.proceduralMusic.stop();
    } else if (this.currentMusic && this.currentMusic.isPlaying) {
      this.currentMusic.pause();
    }
  }

  // Reanudar música
  public resumeMusic(): void {
    if (this.usingProcedural && this.currentTrackId) {
      this.playProceduralFallback(this.currentTrackId);
    } else if (this.currentMusic && this.currentMusic.isPaused) {
      this.currentMusic.resume();
    }
  }

  // Efectos de sonido por key (string)
  public playSFX(key: string, volumeMultiplier = 1): void {
    if (this.config.muted) return;

    // Si el archivo existe, reproducirlo
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, {
        volume: this.config.sfxVolume * volumeMultiplier
      });
      return;
    }

    // Fallback: generar SFX procedural
    this.playProceduralSFX(key, volumeMultiplier);
  }

  // Reproducir sonido por ID numérico (archivos de Argentum: 1.mp3, 2.mp3, etc.)
  public playSoundById(soundId: number, volumeMultiplier = 1): void {
    if (this.config.muted || !soundId) return;

    const key = `sfx_${soundId}`;

    // Si ya está cacheado, reproducir
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, {
        volume: this.config.sfxVolume * volumeMultiplier
      });
      return;
    }

    // Intentar cargar y reproducir
    const path = `assets/sfx/${soundId}.mp3`;
    this.scene.load.audio(key, path);
    this.scene.load.once('complete', () => {
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, {
          volume: this.config.sfxVolume * volumeMultiplier
        });
      }
    });
    this.scene.load.once('loaderror', () => {
      audioLogger.warn(`Sound file not found: ${soundId}.mp3`);
    });
    this.scene.load.start();
  }

  // Reproducir sonido de criatura
  public playCreatureSound(creatureType: string, action: keyof CreatureSounds, volumeMultiplier = 1): void {
    const soundId = getCreatureSound(creatureType, action);
    if (soundId) {
      this.playSoundById(soundId, volumeMultiplier);
    }
  }

  // Reproducir sonido de combate
  public playCombatSound(type: keyof typeof COMBAT_SOUNDS, volumeMultiplier = 1): void {
    const sounds = COMBAT_SOUNDS[type];
    const soundId = getRandomSound(sounds);
    if (soundId) {
      this.playSoundById(soundId, volumeMultiplier);
    }
  }

  // Reproducir sonido de acción
  public playActionSound(type: keyof typeof ACTION_SOUNDS, volumeMultiplier = 1): void {
    const sounds = ACTION_SOUNDS[type];
    const soundId = getRandomSound(sounds);
    if (soundId) {
      this.playSoundById(soundId, volumeMultiplier);
    }
  }

  // Reproducir sonido de hechizo por WAV ID
  public playSpellSound(wavId: number, volumeMultiplier = 1): void {
    if (wavId) {
      this.playSoundById(wavId, volumeMultiplier);
    }
  }

  // Pre-cargar sonidos comunes
  public preloadCommonSounds(): void {
    const commonSounds = [
      // Combate
      2, 10, 11, 12, 37,
      // Hechizos comunes
      16, 17, 18, 19, 20, 27,
      // Criaturas comunes
      9, 35, 33, 78,
      // Acciones
      7, 46, 453, 554,
    ];

    commonSounds.forEach(id => {
      const key = `sfx_${id}`;
      if (!this.scene.cache.audio.exists(key)) {
        this.scene.load.audio(key, `assets/sfx/${id}.mp3`);
      }
    });
  }

  // Generar efectos de sonido procedurales
  private playProceduralSFX(key: string, volumeMultiplier = 1): void {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const gainNode = audioContext.createGain();
    gainNode.connect(audioContext.destination);
    gainNode.gain.value = this.config.sfxVolume * volumeMultiplier * 0.3;

    const now = audioContext.currentTime;

    switch (key) {
      case 'attack':
      case 'hit':
        // Sonido de golpe: ruido blanco corto con envelope rápido
        this.createNoiseHit(audioContext, gainNode, now, 0.1);
        break;
      case 'player_hit':
      case 'damage':
        // Sonido de daño recibido: tono bajo + ruido
        this.createDamageSound(audioContext, gainNode, now);
        break;
      case 'enemy_death':
        // Sonido de muerte enemigo: tono descendente
        this.createDeathSound(audioContext, gainNode, now, 300);
        break;
      case 'player_death':
        // Sonido de muerte jugador: más dramático
        this.createDeathSound(audioContext, gainNode, now, 200);
        break;
      case 'level_up':
        // Sonido de subir nivel: arpeggio ascendente
        this.createLevelUpSound(audioContext, gainNode, now);
        break;
      case 'spell':
        // Sonido de hechizo: tono mágico
        this.createSpellSound(audioContext, gainNode, now);
        break;
      case 'dice_roll':
        // Sonido de tirada de dados
        this.createDiceRollSound(audioContext, gainNode, now);
        break;
      case 'dice_result':
        // Sonido final de dados
        this.createDiceResultSound(audioContext, gainNode, now);
        break;
      case 'click':
      case 'button':
        // Sonido de click/botón
        this.createClickSound(audioContext, gainNode, now);
        break;
      default:
        // Sonido genérico
        this.createNoiseHit(audioContext, gainNode, now, 0.05);
    }

    // Limpiar después de que termine el sonido
    setTimeout(() => audioContext.close(), 2000);
  }

  private createNoiseHit(ctx: AudioContext, gain: GainNode, time: number, duration: number): void {
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.connect(gain);
    noise.start(time);
  }

  private createDamageSound(ctx: AudioContext, gain: GainNode, time: number): void {
    // Tono bajo
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(80, time + 0.15);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.5, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);

    osc.connect(oscGain);
    oscGain.connect(gain);
    osc.start(time);
    osc.stop(time + 0.2);

    // Agregar ruido
    this.createNoiseHit(ctx, gain, time, 0.08);
  }

  private createDeathSound(ctx: AudioContext, gain: GainNode, time: number, startFreq: number): void {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.5);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.4, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.6);

    osc.connect(oscGain);
    oscGain.connect(gain);
    osc.start(time);
    osc.stop(time + 0.6);
  }

  private createLevelUpSound(ctx: AudioContext, gain: GainNode, time: number): void {
    const notes = [262, 330, 392, 523]; // C4, E4, G4, C5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0, time + i * 0.1);
      oscGain.gain.linearRampToValueAtTime(0.3, time + i * 0.1 + 0.05);
      oscGain.gain.exponentialRampToValueAtTime(0.01, time + i * 0.1 + 0.3);

      osc.connect(oscGain);
      oscGain.connect(gain);
      osc.start(time + i * 0.1);
      osc.stop(time + i * 0.1 + 0.3);
    });
  }

  private createSpellSound(ctx: AudioContext, gain: GainNode, time: number): void {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, time);
    osc.frequency.exponentialRampToValueAtTime(800, time + 0.1);
    osc.frequency.exponentialRampToValueAtTime(400, time + 0.3);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.3, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.4);

    osc.connect(oscGain);
    oscGain.connect(gain);
    osc.start(time);
    osc.stop(time + 0.4);
  }

  private createDiceRollSound(ctx: AudioContext, gain: GainNode, time: number): void {
    // Simula el sonido de dados rodando con múltiples clicks rápidos
    const clickCount = 8;
    for (let i = 0; i < clickCount; i++) {
      const clickTime = time + i * 0.04 + Math.random() * 0.02;
      const freq = 800 + Math.random() * 400;

      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = freq;

      const oscGain = ctx.createGain();
      const volume = 0.15 * (1 - i / clickCount); // Decrece
      oscGain.gain.setValueAtTime(volume, clickTime);
      oscGain.gain.exponentialRampToValueAtTime(0.001, clickTime + 0.03);

      osc.connect(oscGain);
      oscGain.connect(gain);
      osc.start(clickTime);
      osc.stop(clickTime + 0.03);
    }
  }

  private createDiceResultSound(ctx: AudioContext, gain: GainNode, time: number): void {
    // Sonido satisfactorio al obtener el resultado final
    const notes = [523, 659, 784]; // C5, E5, G5 - acorde mayor
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.2, time);
      oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.4);

      osc.connect(oscGain);
      oscGain.connect(gain);
      osc.start(time);
      osc.stop(time + 0.4);
    });
  }

  private createClickSound(ctx: AudioContext, gain: GainNode, time: number): void {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 600;

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.2, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

    osc.connect(oscGain);
    oscGain.connect(gain);
    osc.start(time);
    osc.stop(time + 0.05);
  }

  // Configuración de volumen
  public setMusicVolume(volume: number): void {
    this.config.musicVolume = Phaser.Math.Clamp(volume, 0, 1);
    this.saveConfig();

    if (this.usingProcedural) {
      this.proceduralMusic.setVolume(this.getEffectiveMusicVolume());
    } else if (this.currentMusic) {
      (this.currentMusic as any).setVolume(this.getEffectiveMusicVolume());
    }
  }

  public setSFXVolume(volume: number): void {
    this.config.sfxVolume = Phaser.Math.Clamp(volume, 0, 1);
    this.saveConfig();
  }

  public setMuted(muted: boolean): void {
    this.config.muted = muted;
    this.saveConfig();

    if (this.usingProcedural) {
      this.proceduralMusic.setVolume(this.getEffectiveMusicVolume());
    } else if (this.currentMusic) {
      (this.currentMusic as any).setVolume(this.getEffectiveMusicVolume());
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.config.muted);
    return this.config.muted;
  }

  // Getters for volume and mute state
  public getMusicVolume(): number {
    return this.config.musicVolume;
  }

  public getSFXVolume(): number {
    return this.config.sfxVolume;
  }

  public isMusicMuted(): boolean {
    return this.config.muted;
  }

  public isSFXMuted(): boolean {
    return this.config.muted; // Uses same mute flag for simplicity
  }

  private getEffectiveMusicVolume(): number {
    return this.config.muted ? 0 : this.config.musicVolume;
  }

  public getConfig(): AudioConfig {
    return { ...this.config };
  }

  public getCurrentTrackName(): string | null {
    if (!this.currentTrackId) return null;
    return TRACK_NAMES[this.currentTrackId] || `Track ${this.currentTrackId}`;
  }

  // ============ SISTEMA DE SONIDOS AMBIENTALES ============

  // Iniciar sonidos ambientales para un mapa
  public startAmbientSound(mapId: number): void {
    const ambientType = MAP_AMBIENT[mapId] || 'none';

    // Si ya está tocando este ambiente, no reiniciar
    if (this.currentAmbient === ambientType) return;

    // Detener ambiente anterior
    this.stopAmbientSound();
    this.currentAmbient = ambientType;

    if (ambientType === 'none' || this.config.muted) return;

    // Crear contexto de audio si no existe
    if (!this.ambientContext) {
      this.ambientContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.ambientGain = this.ambientContext.createGain();
      this.ambientGain.connect(this.ambientContext.destination);
    }

    this.ambientGain!.gain.value = this.config.sfxVolume * 0.15;

    switch (ambientType) {
      case 'dungeon':
        this.createDungeonAmbient();
        break;
      case 'snow':
        this.createSnowAmbient();
        break;
      case 'ocean':
        this.createOceanAmbient();
        break;
      case 'swamp':
        this.createSwampAmbient();
        break;
      case 'forest':
        this.createForestAmbient();
        break;
    }
  }

  // Detener sonidos ambientales
  public stopAmbientSound(): void {
    // Limpiar intervalos
    this.ambientIntervals.forEach(id => clearInterval(id));
    this.ambientIntervals = [];

    // Detener osciladores
    this.ambientOscillators.forEach(osc => {
      try { osc.stop(); } catch {}
    });
    this.ambientOscillators = [];

    this.currentAmbient = 'none';
  }

  // Ambiente de mazmorra: goteo de agua, ecos, cadenas, viento
  private createDungeonAmbient(): void {
    if (!this.ambientContext || !this.ambientGain) return;
    const ctx = this.ambientContext;
    const gain = this.ambientGain;

    // Goteo de agua periódico
    const dripInterval = window.setInterval(() => {
      if (this.config.muted) return;
      const now = ctx.currentTime;
      const dripGain = ctx.createGain();
      dripGain.connect(gain);
      dripGain.gain.setValueAtTime(0.3 + Math.random() * 0.2, now);
      dripGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800 + Math.random() * 400, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);
      osc.connect(dripGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }, 2000 + Math.random() * 3000);
    this.ambientIntervals.push(dripInterval);

    // Ecos distantes/gemidos
    const echoInterval = window.setInterval(() => {
      if (this.config.muted) return;
      const now = ctx.currentTime;
      const echoGain = ctx.createGain();
      echoGain.connect(gain);
      echoGain.gain.setValueAtTime(0, now);
      echoGain.gain.linearRampToValueAtTime(0.15, now + 0.5);
      echoGain.gain.linearRampToValueAtTime(0, now + 2);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const baseFreq = 80 + Math.random() * 60;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.linearRampToValueAtTime(baseFreq * 0.9, now + 2);
      osc.connect(echoGain);
      osc.start(now);
      osc.stop(now + 2);
    }, 8000 + Math.random() * 7000);
    this.ambientIntervals.push(echoInterval);

    // Ruido de fondo grave constante (viento en túneles)
    const windGain = ctx.createGain();
    windGain.connect(gain);
    windGain.gain.value = 0.08;

    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }

    // Filtro pasa-bajos para ruido grave
    const lowpassFilter = ctx.createBiquadFilter();
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.value = 200;
    lowpassFilter.Q.value = 1;

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;
    noiseSource.connect(lowpassFilter);
    lowpassFilter.connect(windGain);
    noiseSource.start();
    this.ambientOscillators.push(noiseSource as any);

    // Cadenas/metal ocasional
    const chainInterval = window.setInterval(() => {
      if (this.config.muted) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const chainGain = ctx.createGain();
        chainGain.connect(gain);
        const delay = i * 0.05;
        chainGain.gain.setValueAtTime(0.2, now + delay);
        chainGain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.1);

        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1200 + Math.random() * 800, now + delay);
        osc.connect(chainGain);
        osc.start(now + delay);
        osc.stop(now + delay + 0.1);
      }
    }, 12000 + Math.random() * 8000);
    this.ambientIntervals.push(chainInterval);
  }

  // Ambiente de nieve: viento helado, ráfagas
  private createSnowAmbient(): void {
    if (!this.ambientContext || !this.ambientGain) return;
    const ctx = this.ambientContext;
    const gain = this.ambientGain;

    // Viento constante
    const windGain = ctx.createGain();
    windGain.connect(gain);
    windGain.gain.value = 0.12;

    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }

    // Filtro pasa-banda para viento
    const bandpassFilter = ctx.createBiquadFilter();
    bandpassFilter.type = 'bandpass';
    bandpassFilter.frequency.value = 400;
    bandpassFilter.Q.value = 0.5;

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;
    noiseSource.connect(bandpassFilter);
    bandpassFilter.connect(windGain);
    noiseSource.start();
    this.ambientOscillators.push(noiseSource as any);

    // Ráfagas de viento
    const gustInterval = window.setInterval(() => {
      if (this.config.muted) return;
      const now = ctx.currentTime;
      const gustGain = ctx.createGain();
      gustGain.connect(gain);
      gustGain.gain.setValueAtTime(0, now);
      gustGain.gain.linearRampToValueAtTime(0.2, now + 0.5);
      gustGain.gain.linearRampToValueAtTime(0, now + 2);

      const gustBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const gustData = gustBuffer.getChannelData(0);
      for (let i = 0; i < gustBuffer.length; i++) {
        gustData[i] = Math.random() * 2 - 1;
      }

      const gustFilter = ctx.createBiquadFilter();
      gustFilter.type = 'highpass';
      gustFilter.frequency.value = 600;

      const gustSource = ctx.createBufferSource();
      gustSource.buffer = gustBuffer;
      gustSource.connect(gustFilter);
      gustFilter.connect(gustGain);
      gustSource.start(now);
      gustSource.stop(now + 2);
    }, 5000 + Math.random() * 5000);
    this.ambientIntervals.push(gustInterval);
  }

  // Ambiente de océano: olas
  private createOceanAmbient(): void {
    if (!this.ambientContext || !this.ambientGain) return;
    const ctx = this.ambientContext;
    const gain = this.ambientGain;

    // Olas constantes
    const waveInterval = window.setInterval(() => {
      if (this.config.muted) return;
      const now = ctx.currentTime;
      const waveGain = ctx.createGain();
      waveGain.connect(gain);
      waveGain.gain.setValueAtTime(0, now);
      waveGain.gain.linearRampToValueAtTime(0.15, now + 1);
      waveGain.gain.linearRampToValueAtTime(0.05, now + 2);
      waveGain.gain.linearRampToValueAtTime(0, now + 3);

      const bufferSize = ctx.sampleRate * 3;
      const waveBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const waveData = waveBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        waveData[i] = Math.random() * 2 - 1;
      }

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 300;

      const waveSource = ctx.createBufferSource();
      waveSource.buffer = waveBuffer;
      waveSource.connect(lowpass);
      lowpass.connect(waveGain);
      waveSource.start(now);
      waveSource.stop(now + 3);
    }, 4000 + Math.random() * 2000);
    this.ambientIntervals.push(waveInterval);
  }

  // Ambiente de pantano: burbujas, insectos
  private createSwampAmbient(): void {
    if (!this.ambientContext || !this.ambientGain) return;
    const ctx = this.ambientContext;
    const gain = this.ambientGain;

    // Burbujas
    const bubbleInterval = window.setInterval(() => {
      if (this.config.muted) return;
      const now = ctx.currentTime;
      const bubbleGain = ctx.createGain();
      bubbleGain.connect(gain);
      bubbleGain.gain.setValueAtTime(0.2, now);
      bubbleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200 + Math.random() * 100, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
      osc.connect(bubbleGain);
      osc.start(now);
      osc.stop(now + 0.2);
    }, 1500 + Math.random() * 2000);
    this.ambientIntervals.push(bubbleInterval);

    // Zumbido de insectos
    const insectGain = ctx.createGain();
    insectGain.connect(gain);
    insectGain.gain.value = 0.05;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 180;

    const tremolo = ctx.createGain();
    tremolo.gain.value = 0.5;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 8;
    lfo.connect(tremolo.gain);
    lfo.start();

    osc.connect(tremolo);
    tremolo.connect(insectGain);
    osc.start();
    this.ambientOscillators.push(osc);
    this.ambientOscillators.push(lfo as any);
  }

  // Ambiente de bosque: pájaros, viento suave
  private createForestAmbient(): void {
    if (!this.ambientContext || !this.ambientGain) return;
    const ctx = this.ambientContext;
    const gain = this.ambientGain;

    // Pájaros ocasionales
    const birdInterval = window.setInterval(() => {
      if (this.config.muted) return;
      const now = ctx.currentTime;
      const notes = [1200, 1400, 1600, 1400, 1200];
      notes.forEach((freq, i) => {
        const birdGain = ctx.createGain();
        birdGain.connect(gain);
        const delay = i * 0.1;
        birdGain.gain.setValueAtTime(0.15, now + delay);
        birdGain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.1);

        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq + Math.random() * 100;
        osc.connect(birdGain);
        osc.start(now + delay);
        osc.stop(now + delay + 0.1);
      });
    }, 10000 + Math.random() * 10000);
    this.ambientIntervals.push(birdInterval);

    // Viento suave
    const windGain = ctx.createGain();
    windGain.connect(gain);
    windGain.gain.value = 0.04;

    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 500;

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;
    noiseSource.connect(lowpass);
    lowpass.connect(windGain);
    noiseSource.start();
    this.ambientOscillators.push(noiseSource as any);
  }

  // ============ SISTEMA DE MEDITACIÓN ============

  // Iniciar sonido de meditación
  public startMeditationSound(): void {
    if (this.isMeditating || this.config.muted) return;

    this.isMeditating = true;

    // Crear contexto de audio si no existe
    if (!this.meditationContext) {
      this.meditationContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.meditationGain = this.meditationContext.createGain();
      this.meditationGain.connect(this.meditationContext.destination);
    }

    // Fade in del volumen
    this.meditationGain!.gain.setValueAtTime(0, this.meditationContext.currentTime);
    this.meditationGain!.gain.linearRampToValueAtTime(
      this.config.sfxVolume * 0.2,
      this.meditationContext.currentTime + 1
    );

    this.createMeditationSound();
    audioLogger.debug('Meditation sound started');
  }

  // Detener sonido de meditación
  public stopMeditationSound(): void {
    if (!this.isMeditating) return;

    this.isMeditating = false;

    // Fade out antes de detener
    if (this.meditationGain && this.meditationContext) {
      const now = this.meditationContext.currentTime;
      this.meditationGain.gain.setValueAtTime(this.meditationGain.gain.value, now);
      this.meditationGain.gain.linearRampToValueAtTime(0, now + 0.5);

      // Detener osciladores después del fade
      setTimeout(() => {
        this.meditationOscillators.forEach(osc => {
          try { osc.stop(); } catch {}
        });
        this.meditationOscillators = [];
      }, 600);
    }

    audioLogger.debug('Meditation sound stopped');
  }

  // Crear sonido de meditación: tonos graves armónicos que inducen calma
  private createMeditationSound(): void {
    if (!this.meditationContext || !this.meditationGain) return;
    const ctx = this.meditationContext;
    const gain = this.meditationGain;

    // Frecuencias base para meditación (basadas en ondas theta/alpha)
    // Om frequency ~136.1 Hz y sus armónicos
    const baseFreq = 136.1;

    // Tono base grave (Om)
    const omOsc = ctx.createOscillator();
    omOsc.type = 'sine';
    omOsc.frequency.value = baseFreq;

    const omGain = ctx.createGain();
    omGain.gain.value = 0.4;
    omOsc.connect(omGain);
    omGain.connect(gain);
    omOsc.start();
    this.meditationOscillators.push(omOsc);

    // Segundo armónico (quinta perfecta)
    const harmonic1 = ctx.createOscillator();
    harmonic1.type = 'sine';
    harmonic1.frequency.value = baseFreq * 1.5; // Quinta perfecta
    const h1Gain = ctx.createGain();
    h1Gain.gain.value = 0.2;
    harmonic1.connect(h1Gain);
    h1Gain.connect(gain);
    harmonic1.start();
    this.meditationOscillators.push(harmonic1);

    // Tercer armónico muy suave
    const harmonic2 = ctx.createOscillator();
    harmonic2.type = 'sine';
    harmonic2.frequency.value = baseFreq * 2; // Octava
    const h2Gain = ctx.createGain();
    h2Gain.gain.value = 0.1;
    harmonic2.connect(h2Gain);
    h2Gain.connect(gain);
    harmonic2.start();
    this.meditationOscillators.push(harmonic2);

    // LFO para modulación suave (respiración)
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.1; // Muy lento, como respiración

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 10; // Modula ±10Hz

    lfo.connect(lfoGain);
    lfoGain.connect(omOsc.frequency);
    lfo.start();
    this.meditationOscillators.push(lfo);

    // Binaural beat sutil (diferencia de 4Hz = ondas theta)
    const binauralOsc = ctx.createOscillator();
    binauralOsc.type = 'sine';
    binauralOsc.frequency.value = baseFreq + 4; // 4Hz diferencia
    const binGain = ctx.createGain();
    binGain.gain.value = 0.15;
    binauralOsc.connect(binGain);
    binGain.connect(gain);
    binauralOsc.start();
    this.meditationOscillators.push(binauralOsc);

    // Shimmer/brillo ocasional (como campanas tibetanas distantes)
    const shimmerInterval = window.setInterval(() => {
      if (!this.isMeditating || this.config.muted) {
        clearInterval(shimmerInterval);
        return;
      }

      const now = ctx.currentTime;
      const shimmerGain = ctx.createGain();
      shimmerGain.connect(gain);
      shimmerGain.gain.setValueAtTime(0, now);
      shimmerGain.gain.linearRampToValueAtTime(0.15, now + 0.5);
      shimmerGain.gain.linearRampToValueAtTime(0, now + 3);

      // Campana tibetana (frecuencias altas armónicas)
      const bellFreqs = [528, 639, 741]; // Frecuencias solfeggio
      bellFreqs.forEach((freq, i) => {
        const bellOsc = ctx.createOscillator();
        bellOsc.type = 'sine';
        bellOsc.frequency.value = freq;

        const bellOscGain = ctx.createGain();
        bellOscGain.gain.setValueAtTime(0.3 / (i + 1), now);
        bellOscGain.gain.exponentialRampToValueAtTime(0.001, now + 3);

        bellOsc.connect(bellOscGain);
        bellOscGain.connect(shimmerGain);
        bellOsc.start(now);
        bellOsc.stop(now + 3);
      });
    }, 8000 + Math.random() * 4000);
  }

  // Destruir el manager
  public destroy(): void {
    this.stopMusic(false);
    this.stopAmbientSound();
    this.stopMeditationSound();
    this.loadedTracks.clear();
    if (this.ambientContext) {
      this.ambientContext.close();
      this.ambientContext = null;
    }
    if (this.meditationContext) {
      this.meditationContext.close();
      this.meditationContext = null;
    }
  }
}

// Singleton para acceso global
let audioManagerInstance: AudioManager | null = null;

export function initAudioManager(scene: Phaser.Scene): AudioManager {
  audioManagerInstance = new AudioManager(scene);
  return audioManagerInstance;
}

export function getAudioManager(): AudioManager | null {
  return audioManagerInstance;
}
