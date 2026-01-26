// MidiPlayer - Reproductor de archivos MIDI (opcional)
// Para habilitar: npm install tone @tonejs/midi

import { audioLogger } from '../utils/Logger';

interface MidiNote {
  name: string;
  time: number;
  duration: number;
  velocity: number;
}

interface MidiTrack {
  name: string;
  notes: MidiNote[];
  instrument?: string;
}

interface MidiData {
  name: string;
  duration: number;
  tracks: MidiTrack[];
}

export class MidiPlayer {
  private isPlaying = false;
  private currentMidi: MidiData | null = null;
  private volume = 0.5;
  private scheduledEvents: number[] = [];
  private toneLoaded = false;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private Tone: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private synths: any[] = [];
  private loadAttempted = false;

  constructor() {
    // Defer loading
  }

  private async loadTone(): Promise<boolean> {
    if (this.loadAttempted) return this.toneLoaded;
    this.loadAttempted = true;

    try {
      // Dynamic import of Tone.js
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ToneModule = await (Function('return import("tone")')() as Promise<any>);
      this.Tone = ToneModule;
      this.toneLoaded = true;
      audioLogger.debug('Tone.js loaded successfully');
      return true;
    } catch {
      audioLogger.warn('Tone.js not available. MIDI playback disabled.');
      audioLogger.info('To enable MIDI playback: npm install tone @tonejs/midi');
      return false;
    }
  }

  public async loadMidi(url: string): Promise<boolean> {
    const loaded = await this.loadTone();
    if (!loaded) return false;

    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();

      // Dynamic import of MIDI parser
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const MidiModule = await (Function('return import("@tonejs/midi")')() as Promise<any>);
      const midi = new MidiModule.Midi(arrayBuffer);

      this.currentMidi = {
        name: midi.name || 'Unknown',
        duration: midi.duration,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        tracks: midi.tracks.map((track: any) => ({
          name: track.name || 'Track',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          notes: track.notes.map((note: any) => ({
            name: note.name,
            time: note.time,
            duration: note.duration,
            velocity: note.velocity
          })),
          instrument: track.instrument?.name
        }))
      };

      audioLogger.debug(`Loaded MIDI: ${this.currentMidi.name}, duration: ${this.currentMidi.duration}s`);
      return true;
    } catch (error) {
      audioLogger.error('Error loading MIDI:', error);
      return false;
    }
  }

  public async play(): Promise<void> {
    if (!this.toneLoaded || !this.currentMidi) {
      audioLogger.warn('Cannot play: Tone.js not loaded or no MIDI loaded');
      return;
    }

    // Ensure audio context is started (requires user interaction)
    await this.Tone.start();

    this.stop();
    this.isPlaying = true;

    // Create synthesizers for each track
    this.synths = this.currentMidi.tracks.map(() => {
      const synth = new this.Tone.PolySynth(this.Tone.Synth).toDestination();
      synth.volume.value = this.Tone.gainToDb(this.volume);
      return synth;
    });

    const now = this.Tone.now();

    // Schedule all notes
    this.currentMidi.tracks.forEach((track, trackIndex) => {
      const synth = this.synths[trackIndex];

      track.notes.forEach(note => {
        const eventId = this.Tone.Transport.scheduleOnce((time: number) => {
          synth.triggerAttackRelease(note.name, note.duration, time, note.velocity);
        }, now + note.time);

        this.scheduledEvents.push(eventId);
      });
    });

    // Schedule stop at end
    const endEventId = this.Tone.Transport.scheduleOnce(() => {
      this.stop();
      // Auto loop
      if (this.isPlaying) {
        this.play();
      }
    }, now + (this.currentMidi?.duration || 0) + 0.5);

    this.scheduledEvents.push(endEventId);

    this.Tone.Transport.start();
  }

  public stop(): void {
    if (!this.toneLoaded) return;

    this.isPlaying = false;

    // Cancel scheduled events
    this.scheduledEvents.forEach(id => {
      this.Tone.Transport.clear(id);
    });
    this.scheduledEvents = [];

    // Stop synths
    this.synths.forEach(synth => {
      synth.releaseAll();
      synth.dispose();
    });
    this.synths = [];

    this.Tone.Transport.stop();
  }

  public pause(): void {
    if (!this.toneLoaded) return;
    this.Tone.Transport.pause();
  }

  public resume(): void {
    if (!this.toneLoaded) return;
    this.Tone.Transport.start();
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));

    if (this.toneLoaded) {
      this.synths.forEach(synth => {
        synth.volume.value = this.Tone.gainToDb(this.volume);
      });
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentMidiName(): string | null {
    return this.currentMidi?.name || null;
  }

  public isAvailable(): boolean {
    return this.toneLoaded;
  }

  public dispose(): void {
    this.stop();
    this.currentMidi = null;
  }
}

// Singleton
let midiPlayerInstance: MidiPlayer | null = null;

export function getMidiPlayer(): MidiPlayer {
  if (!midiPlayerInstance) {
    midiPlayerInstance = new MidiPlayer();
  }
  return midiPlayerInstance;
}
