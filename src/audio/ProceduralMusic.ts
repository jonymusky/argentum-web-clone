// ProceduralMusic - Genera música ambiental procedural como fallback
// Usado cuando no hay archivos MP3 disponibles

import { audioLogger } from '../utils/Logger';

type MusicStyle = 'town' | 'forest' | 'dungeon' | 'combat' | 'ocean' | 'mountain';

interface Note {
  frequency: number;
  duration: number;
  delay: number;
}

// Escalas musicales
const SCALES = {
  // Escala menor natural (ambiental/triste)
  minor: [0, 2, 3, 5, 7, 8, 10],
  // Escala mayor (alegre/pueblo)
  major: [0, 2, 4, 5, 7, 9, 11],
  // Escala pentatónica menor (misterioso)
  pentatonicMinor: [0, 3, 5, 7, 10],
  // Escala dórica (medieval/fantasía)
  dorian: [0, 2, 3, 5, 7, 9, 10],
  // Escala frigia (oscuro/dungeon)
  phrygian: [0, 1, 3, 5, 7, 8, 10],
};

// Frecuencias base (nota A en diferentes octavas)
const BASE_FREQUENCIES = {
  low: 110,    // A2
  mid: 220,    // A3
  high: 440,   // A4
};

export class ProceduralMusic {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private currentStyle: MusicStyle = 'town';
  private scheduledNotes: number[] = [];
  private loopTimeout: number | null = null;
  private volume = 0.3;

  constructor() {
    // Defer audio context creation until user interaction
  }

  private initAudio(): boolean {
    if (this.audioContext) return true;

    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = this.volume;
      return true;
    } catch (error) {
      audioLogger.warn('Web Audio API not supported:', error);
      return false;
    }
  }

  public async play(style: MusicStyle = 'town'): Promise<void> {
    if (!this.initAudio()) return;

    // Resume audio context if suspended (browser autoplay policy)
    if (this.audioContext?.state === 'suspended') {
      await this.audioContext.resume();
    }

    this.currentStyle = style;
    this.isPlaying = true;
    this.scheduleLoop();
  }

  public stop(): void {
    this.isPlaying = false;

    if (this.loopTimeout) {
      clearTimeout(this.loopTimeout);
      this.loopTimeout = null;
    }

    // Fade out
    if (this.masterGain && this.audioContext) {
      this.masterGain.gain.linearRampToValueAtTime(
        0,
        this.audioContext.currentTime + 0.5
      );
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain) {
      this.masterGain.gain.value = this.volume;
    }
  }

  public setStyle(style: MusicStyle): void {
    this.currentStyle = style;
  }

  private scheduleLoop(): void {
    if (!this.isPlaying || !this.audioContext) return;

    const now = this.audioContext.currentTime;
    const pattern = this.generatePattern(this.currentStyle);

    // Schedule notes
    pattern.forEach(note => {
      this.playNote(note.frequency, note.duration, now + note.delay);
    });

    // Schedule next loop
    const loopDuration = this.getLoopDuration(this.currentStyle);
    this.loopTimeout = window.setTimeout(() => {
      this.scheduleLoop();
    }, loopDuration * 1000);
  }

  private generatePattern(style: MusicStyle): Note[] {
    const notes: Note[] = [];
    const config = this.getStyleConfig(style);

    // Generate ambient pad (long sustained notes)
    if (config.hasPad) {
      const padNotes = this.generatePad(config);
      notes.push(...padNotes);
    }

    // Generate melody fragments
    if (config.hasMelody) {
      const melodyNotes = this.generateMelody(config);
      notes.push(...melodyNotes);
    }

    // Generate bass line
    if (config.hasBass) {
      const bassNotes = this.generateBass(config);
      notes.push(...bassNotes);
    }

    return notes;
  }

  private getStyleConfig(style: MusicStyle) {
    switch (style) {
      case 'town':
        return {
          scale: SCALES.major,
          baseFreq: BASE_FREQUENCIES.mid,
          tempo: 0.8,
          hasPad: true,
          hasMelody: true,
          hasBass: true,
          brightness: 0.6,
        };
      case 'forest':
        return {
          scale: SCALES.dorian,
          baseFreq: BASE_FREQUENCIES.mid,
          tempo: 0.6,
          hasPad: true,
          hasMelody: true,
          hasBass: false,
          brightness: 0.4,
        };
      case 'dungeon':
        return {
          scale: SCALES.phrygian,
          baseFreq: BASE_FREQUENCIES.low,
          tempo: 0.4,
          hasPad: true,
          hasMelody: false,
          hasBass: true,
          brightness: 0.2,
        };
      case 'combat':
        return {
          scale: SCALES.minor,
          baseFreq: BASE_FREQUENCIES.mid,
          tempo: 1.2,
          hasPad: false,
          hasMelody: true,
          hasBass: true,
          brightness: 0.5,
        };
      case 'ocean':
        return {
          scale: SCALES.pentatonicMinor,
          baseFreq: BASE_FREQUENCIES.mid,
          tempo: 0.5,
          hasPad: true,
          hasMelody: true,
          hasBass: false,
          brightness: 0.5,
        };
      case 'mountain':
        return {
          scale: SCALES.minor,
          baseFreq: BASE_FREQUENCIES.low,
          tempo: 0.5,
          hasPad: true,
          hasMelody: true,
          hasBass: true,
          brightness: 0.3,
        };
      default:
        return {
          scale: SCALES.minor,
          baseFreq: BASE_FREQUENCIES.mid,
          tempo: 0.6,
          hasPad: true,
          hasMelody: true,
          hasBass: true,
          brightness: 0.5,
        };
    }
  }

  private generatePad(config: ReturnType<typeof this.getStyleConfig>): Note[] {
    const notes: Note[] = [];
    const { scale, baseFreq } = config;

    // Root note
    notes.push({
      frequency: baseFreq,
      duration: 4,
      delay: 0,
    });

    // Fifth
    const fifthIdx = Math.min(4, scale.length - 1);
    notes.push({
      frequency: baseFreq * Math.pow(2, scale[fifthIdx] / 12),
      duration: 4,
      delay: 0.1,
    });

    return notes;
  }

  private generateMelody(config: ReturnType<typeof this.getStyleConfig>): Note[] {
    const notes: Note[] = [];
    const { scale, baseFreq, tempo } = config;

    const numNotes = 4 + Math.floor(Math.random() * 4);
    let currentTime = 0.5;

    for (let i = 0; i < numNotes; i++) {
      const scaleIdx = Math.floor(Math.random() * scale.length);
      const octave = Math.random() > 0.3 ? 1 : 2;
      const freq = baseFreq * octave * Math.pow(2, scale[scaleIdx] / 12);

      const duration = (0.3 + Math.random() * 0.5) / tempo;

      notes.push({
        frequency: freq,
        duration,
        delay: currentTime,
      });

      currentTime += duration + (0.2 + Math.random() * 0.3) / tempo;
    }

    return notes;
  }

  private generateBass(config: ReturnType<typeof this.getStyleConfig>): Note[] {
    const notes: Note[] = [];
    const { scale, baseFreq, tempo } = config;

    const bassFreq = baseFreq / 2;

    // Simple bass pattern
    notes.push({
      frequency: bassFreq,
      duration: 1.5 / tempo,
      delay: 0,
    });

    notes.push({
      frequency: bassFreq * Math.pow(2, scale[Math.min(4, scale.length - 1)] / 12),
      duration: 1 / tempo,
      delay: 2 / tempo,
    });

    return notes;
  }

  private playNote(frequency: number, duration: number, startTime: number): void {
    if (!this.audioContext || !this.masterGain) return;

    // Create oscillator
    const osc = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    // Use sine wave for soft ambient sound
    osc.type = 'sine';
    osc.frequency.value = frequency;

    // Connect
    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    // Envelope (ADSR-like)
    const attackTime = 0.1;
    const decayTime = 0.2;
    const sustainLevel = 0.3;
    const releaseTime = 0.3;

    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.5, startTime + attackTime);
    gainNode.gain.linearRampToValueAtTime(sustainLevel, startTime + attackTime + decayTime);
    gainNode.gain.setValueAtTime(sustainLevel, startTime + duration - releaseTime);
    gainNode.gain.linearRampToValueAtTime(0, startTime + duration);

    // Play
    osc.start(startTime);
    osc.stop(startTime + duration + 0.1);
  }

  private getLoopDuration(style: MusicStyle): number {
    switch (style) {
      case 'town': return 8;
      case 'forest': return 10;
      case 'dungeon': return 12;
      case 'combat': return 6;
      case 'ocean': return 10;
      case 'mountain': return 11;
      default: return 8;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public dispose(): void {
    this.stop();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// Map track IDs to music styles
export function getStyleForTrack(trackId: number): MusicStyle {
  switch (trackId) {
    case 4:  // Ullathorpe
    case 16: // Lindos
    case 19: // Nueva Esperanza
      return 'town';
    case 3:  // Bosque
      return 'forest';
    case 7:  // Newbie Dungeon
    case 9:  // Catacumbas
    case 14: // Prisión
    case 15: // Dungeon Marabel
    case 18: // Dungeon Veril
      return 'dungeon';
    case 10: // Montañas/Desierto
      return 'mountain';
    case 17: // Mar
    case 8:  // Isla pirata
      return 'ocean';
    default:
      return 'forest';
  }
}

// Singleton
let proceduralMusicInstance: ProceduralMusic | null = null;

export function getProceduralMusic(): ProceduralMusic {
  if (!proceduralMusicInstance) {
    proceduralMusicInstance = new ProceduralMusic();
  }
  return proceduralMusicInstance;
}
