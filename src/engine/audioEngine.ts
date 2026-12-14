import { MusicTrackId } from '../types/core';

export type SfxKind =
  | 'ui'
  | 'hit'
  | 'weak'
  | 'break'
  | 'heal'
  | 'chest'
  | 'level_up'
  | 'puzzle'
  | 'step'
  | 'flame'
  | 'frost'
  | 'volt'
  | 'astral'
  | 'dual_tech'
  | 'guard';

/**
 * Step value for melodic/harmonic tracks:
 * - positive number: MIDI note to trigger
 * - null: sustain/tie from the previous note
 * - 0: explicit rest (silences hold tail)
 */
type NoteStep = number | null;

type PercKind = 'k' | 's' | 'h' | 'o' | 'c' | null;

interface VoiceStyle {
  wave: OscillatorType;
  filterHz: number;
  filterPeakHz?: number;
  gain: number;
  attack: number;
  sustainRatio: number;
  vibratoRate?: number;
  vibratoDepthHz?: number;
  detuneCents?: number;
}

interface TrackConfig {
  bpm: number;
  lead: NoteStep[];
  arp: NoteStep[];
  bass: NoteStep[];
  perc?: PercKind[];
  leadStyle: VoiceStyle;
  arpStyle: VoiceStyle;
  bassStyle: VoiceStyle;
  percGain?: number;
}

interface TrackedAudioNode {
  stop?: (when?: number) => void;
  disconnect: () => void;
}

const TRACKS: Record<MusicTrackId, TrackConfig> = {
  // Sweeping noble D-minor / F-major leitmotif (86 BPM)
  title: {
    bpm: 86,
    lead: [
      62, null, 69, null, 74, null, 72, 69,
      70, null, 69, 67, 65, null, 69, null,
      67, null, 72, null, 76, 74, 72, 69,
      67, null, 65, 64, 62, null, 61, 64,
    ],
    arp: [
      50, 53, 57, 62, 57, 53, 57, 62,
      46, 50, 53, 58, 53, 50, 53, 58,
      48, 52, 55, 60, 53, 57, 60, 65,
      43, 50, 55, 58, 45, 52, 57, 61,
    ],
    bass: [
      38, null, null, null, 38, null, 45, null,
      46, null, null, null, 45, null, 41, null,
      48, null, null, null, 41, null, null, null,
      43, null, null, null, 45, null, null, 40,
    ],
    leadStyle: {
      wave: 'triangle',
      filterHz: 2600,
      filterPeakHz: 3800,
      gain: 0.11,
      attack: 0.028,
      sustainRatio: 0.72,
      vibratoRate: 5.2,
      vibratoDepthHz: 3.5,
      detuneCents: 6,
    },
    arpStyle: {
      wave: 'triangle',
      filterHz: 1850,
      gain: 0.055,
      attack: 0.01,
      sustainRatio: 0.35,
    },
    bassStyle: {
      wave: 'sine',
      filterHz: 480,
      gain: 0.12,
      attack: 0.015,
      sustainRatio: 0.78,
    },
  },

  // Warm pastoral folk waltz/ballad in G major (98 BPM)
  town: {
    bpm: 98,
    lead: [
      67, null, 71, 74, 72, 71, 69, 67,
      64, null, 67, 71, 67, null, 64, 0,
      69, null, 72, 71, 69, 67, 66, 69,
      67, null, 71, null, 69, null, 66, 0,
    ],
    arp: [
      55, 59, 62, 59, 55, 59, 62, 59,
      52, 55, 59, 55, 48, 52, 55, 60,
      57, 60, 64, 60, 50, 54, 57, 62,
      55, 59, 62, 59, 50, 54, 60, 57,
    ],
    bass: [
      43, null, 50, null, 43, null, 50, null,
      40, null, 47, null, 36, null, 48, null,
      45, null, 52, null, 38, null, 45, null,
      43, null, 50, null, 38, null, 45, null,
    ],
    leadStyle: {
      wave: 'sine',
      filterHz: 2800,
      gain: 0.115,
      attack: 0.022,
      sustainRatio: 0.68,
      vibratoRate: 5.0,
      vibratoDepthHz: 2.8,
      detuneCents: 4,
    },
    arpStyle: {
      wave: 'triangle',
      filterHz: 1650,
      gain: 0.055,
      attack: 0.008,
      sustainRatio: 0.3,
    },
    bassStyle: {
      wave: 'triangle',
      filterHz: 520,
      gain: 0.1,
      attack: 0.012,
      sustainRatio: 0.65,
    },
  },

  // Adventurous uplifting march in D major (112 BPM)
  overworld: {
    bpm: 112,
    lead: [
      62, 66, 69, null, 74, null, 73, 71,
      67, 69, 71, null, 69, null, 64, 0,
      71, 73, 74, null, 76, 74, 71, 67,
      69, null, 66, 69, 64, null, 62, 0,
    ],
    arp: [
      50, 54, 57, 62, 57, 54, 57, 62,
      43, 47, 50, 55, 45, 49, 52, 57,
      47, 50, 54, 59, 43, 47, 50, 55,
      50, 54, 57, 62, 45, 49, 55, 57,
    ],
    bass: [
      38, 0, 45, 0, 38, 0, 45, 45,
      43, 0, 50, 0, 45, 0, 52, 0,
      47, 0, 54, 0, 43, 0, 50, 0,
      50, 0, 45, 0, 45, 0, 40, 45,
    ],
    perc: [
      'k', 'h', 's', 'h', 'k', 'h', 's', 'h',
      'k', 'h', 's', 'h', 'k', 'h', 's', 'o',
      'k', 'h', 's', 'h', 'k', 'h', 's', 'h',
      'k', 'h', 's', 'h', 'k', 's', 's', 'o',
    ],
    leadStyle: {
      wave: 'triangle',
      filterHz: 3100,
      filterPeakHz: 4200,
      gain: 0.115,
      attack: 0.014,
      sustainRatio: 0.72,
      vibratoRate: 5.5,
      vibratoDepthHz: 3.0,
      detuneCents: 5,
    },
    arpStyle: {
      wave: 'triangle',
      filterHz: 2100,
      gain: 0.055,
      attack: 0.008,
      sustainRatio: 0.42,
    },
    bassStyle: {
      wave: 'triangle',
      filterHz: 600,
      gain: 0.115,
      attack: 0.008,
      sustainRatio: 0.6,
    },
    percGain: 0.08,
  },

  // Mysterious atmospheric minor arpeggios in A minor (86 BPM)
  dungeon: {
    bpm: 86,
    lead: [
      69, null, null, 64, 65, null, 64, 0,
      60, null, 64, 69, 68, null, 64, 0,
      62, null, 65, 69, 71, null, 68, 64,
      64, null, 60, 59, 57, null, null, 0,
    ],
    arp: [
      45, 52, 57, 60, 57, 52, 60, 57,
      41, 48, 53, 57, 40, 47, 52, 56,
      50, 53, 57, 62, 47, 50, 53, 59,
      40, 47, 52, 56, 45, 52, 57, 60,
    ],
    bass: [
      33, null, null, null, 33, null, 40, null,
      41, null, null, null, 40, null, null, null,
      38, null, null, null, 35, null, null, null,
      40, null, null, null, 33, null, null, 0,
    ],
    leadStyle: {
      wave: 'sine',
      filterHz: 1900,
      gain: 0.095,
      attack: 0.04,
      sustainRatio: 0.65,
      vibratoRate: 4.6,
      vibratoDepthHz: 3.2,
    },
    arpStyle: {
      wave: 'triangle',
      filterHz: 1350,
      gain: 0.055,
      attack: 0.012,
      sustainRatio: 0.48,
    },
    bassStyle: {
      wave: 'sawtooth',
      filterHz: 360,
      gain: 0.095,
      attack: 0.025,
      sustainRatio: 0.78,
    },
  },

  // Driving 146 BPM combat pulse in E minor
  battle: {
    bpm: 146,
    lead: [
      64, 0, 67, 71, 72, null, 71, 67,
      72, 71, 69, 67, 66, null, 69, 74,
      76, 0, 74, 71, 72, 71, 67, 64,
      69, 71, 72, 71, 69, 66, 63, 71,
    ],
    arp: [
      52, 55, 59, 64, 52, 55, 59, 64,
      48, 52, 55, 60, 50, 54, 57, 62,
      52, 59, 64, 59, 43, 47, 50, 55,
      45, 48, 52, 57, 47, 51, 54, 59,
    ],
    bass: [
      40, 40, 52, 40, 40, 40, 52, 40,
      36, 36, 48, 36, 38, 38, 50, 38,
      40, 40, 52, 40, 43, 43, 55, 43,
      45, 45, 57, 45, 47, 47, 59, 47,
    ],
    perc: [
      'c', 'h', 's', 'h', 'k', 'k', 's', 'h',
      'k', 'h', 's', 'h', 'k', 'k', 's', 'o',
      'k', 'h', 's', 'h', 'k', 'k', 's', 'h',
      'k', 'h', 's', 'k', 's', 'k', 's', 'o',
    ],
    leadStyle: {
      wave: 'square',
      filterHz: 2400,
      filterPeakHz: 3600,
      gain: 0.085,
      attack: 0.008,
      sustainRatio: 0.68,
      detuneCents: 6,
    },
    arpStyle: {
      wave: 'sawtooth',
      filterHz: 1550,
      gain: 0.042,
      attack: 0.006,
      sustainRatio: 0.38,
    },
    bassStyle: {
      wave: 'sawtooth',
      filterHz: 540,
      gain: 0.11,
      attack: 0.006,
      sustainRatio: 0.62,
    },
    percGain: 0.1,
  },

  // Urgent dramatic minor/diminished stabs in D minor (156 BPM)
  boss: {
    bpm: 156,
    lead: [
      62, 0, 65, 69, 70, 69, 68, 69,
      74, 0, 73, 70, 69, 68, 65, 64,
      67, 69, 70, 0, 73, 70, 69, 67,
      65, 64, 62, 65, 69, 73, 74, 0,
    ],
    arp: [
      50, 53, 57, 62, 50, 53, 57, 62,
      44, 50, 53, 59, 45, 49, 52, 55,
      43, 46, 50, 55, 49, 52, 55, 58,
      50, 53, 57, 62, 45, 49, 55, 57,
    ],
    bass: [
      38, 38, 50, 38, 38, 38, 50, 38,
      44, 44, 56, 44, 45, 45, 57, 45,
      43, 43, 55, 43, 49, 49, 55, 49,
      38, 38, 50, 38, 45, 45, 49, 52,
    ],
    perc: [
      'c', 'h', 's', 'k', 'k', 'h', 's', 'k',
      'k', 'h', 's', 'k', 'k', 's', 's', 'o',
      'k', 'h', 's', 'k', 'k', 'h', 's', 'k',
      'k', 's', 'k', 's', 'k', 's', 's', 'c',
    ],
    leadStyle: {
      wave: 'sawtooth',
      filterHz: 2550,
      filterPeakHz: 3900,
      gain: 0.088,
      attack: 0.007,
      sustainRatio: 0.66,
      detuneCents: 8,
    },
    arpStyle: {
      wave: 'square',
      filterHz: 1450,
      gain: 0.04,
      attack: 0.005,
      sustainRatio: 0.35,
    },
    bassStyle: {
      wave: 'sawtooth',
      filterHz: 580,
      gain: 0.115,
      attack: 0.005,
      sustainRatio: 0.64,
    },
    percGain: 0.11,
  },

  // Epic fast double-time climax in E minor (168 BPM)
  final_boss: {
    bpm: 168,
    lead: [
      64, 71, 76, 74, 72, 71, 69, 71,
      72, 76, 79, 78, 76, 74, 72, 74,
      76, 74, 72, 71, 69, 71, 75, 78,
      79, null, 78, 76, 75, 76, 79, 83,
    ],
    arp: [
      52, 59, 64, 59, 52, 59, 64, 67,
      48, 55, 60, 55, 50, 57, 62, 66,
      45, 52, 57, 60, 47, 54, 59, 63,
      52, 59, 64, 67, 47, 51, 54, 59,
    ],
    bass: [
      40, 52, 40, 52, 40, 52, 40, 52,
      36, 48, 36, 48, 38, 50, 38, 50,
      45, 57, 45, 57, 47, 59, 47, 59,
      40, 52, 40, 52, 47, 47, 54, 59,
    ],
    perc: [
      'c', 'h', 's', 'k', 'k', 's', 'k', 's',
      'k', 'h', 's', 'k', 'k', 's', 'o', 's',
      'c', 'h', 's', 'k', 'k', 's', 'k', 's',
      'k', 's', 'k', 's', 'k', 's', 's', 'c',
    ],
    leadStyle: {
      wave: 'sawtooth',
      filterHz: 2900,
      filterPeakHz: 4400,
      gain: 0.092,
      attack: 0.007,
      sustainRatio: 0.72,
      vibratoRate: 5.8,
      vibratoDepthHz: 3.5,
      detuneCents: 9,
    },
    arpStyle: {
      wave: 'sawtooth',
      filterHz: 1850,
      gain: 0.045,
      attack: 0.005,
      sustainRatio: 0.4,
    },
    bassStyle: {
      wave: 'square',
      filterHz: 520,
      gain: 0.11,
      attack: 0.005,
      sustainRatio: 0.65,
    },
    percGain: 0.115,
  },

  // Gentle acoustic lullaby in C major / A minor (72 BPM)
  campfire: {
    bpm: 72,
    lead: [
      64, null, 67, null, 72, null, 71, 67,
      69, null, null, 64, 65, null, 64, 0,
      62, null, 65, null, 69, null, 67, 65,
      64, null, 62, null, 60, null, null, 0,
    ],
    arp: [
      48, 55, 60, 64, 60, 55, 60, 64,
      45, 52, 57, 60, 41, 48, 53, 57,
      50, 57, 62, 65, 43, 50, 55, 59,
      48, 55, 60, 64, 60, 55, 48, 0,
    ],
    bass: [
      36, null, null, null, 43, null, null, null,
      45, null, null, null, 41, null, null, null,
      38, null, null, null, 43, null, null, null,
      36, null, null, null, 36, null, null, 0,
    ],
    leadStyle: {
      wave: 'sine',
      filterHz: 2200,
      gain: 0.1,
      attack: 0.035,
      sustainRatio: 0.65,
      vibratoRate: 4.5,
      vibratoDepthHz: 2.2,
    },
    arpStyle: {
      wave: 'triangle',
      filterHz: 1450,
      gain: 0.048,
      attack: 0.012,
      sustainRatio: 0.32,
    },
    bassStyle: {
      wave: 'sine',
      filterHz: 400,
      gain: 0.095,
      attack: 0.02,
      sustainRatio: 0.72,
    },
  },
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Computes how many consecutive `null` sustain steps follow `idx` (up to `maxHolds`),
 * stopping immediately if an explicit `0` rest or new positive note is encountered.
 */
function countHoldSteps(pattern: NoteStep[], idx: number, maxHolds = 3): number {
  let holds = 0;
  const len = pattern.length;
  while (holds < maxHolds) {
    const next = pattern[(idx + 1 + holds) % len];
    if (next !== null) break;
    holds++;
  }
  return holds;
}

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeMusicNodes = new Set<TrackedAudioNode>();

  private currentTrack: MusicTrackId | null = null;
  private stepTimer: number | null = null;
  private stepIdx = 0;
  private musicVolume = 0.45;
  private sfxVolume = 0.65;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    try {
      if (this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.musicBus) {
        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.setValueAtTime(
          this.muted ? 0 : this.musicVolume,
          this.ctx.currentTime
        );
        this.musicBus.connect(this.ctx.destination);
      }
      if (!this.sfxBus) {
        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.setValueAtTime(
          this.muted ? 0 : this.sfxVolume,
          this.ctx.currentTime
        );
        this.sfxBus.connect(this.ctx.destination);
      }
    } catch {
      return null;
    }

    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (this.noiseBuffer) return this.noiseBuffer;
    try {
      const length = Math.max(1, Math.floor(ctx.sampleRate * 0.6));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
      return buffer;
    } catch {
      return null;
    }
  }

  private syncBusGains(): void {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const setGain = (node: GainNode | null, val: number) => {
        if (!node) return;
        if (typeof node.gain.setTargetAtTime === 'function') {
          node.gain.setTargetAtTime(val, now, 0.02);
        } else {
          node.gain.setValueAtTime(val, now);
        }
      };
      setGain(this.musicBus, this.muted ? 0 : this.musicVolume);
      setGain(this.sfxBus, this.muted ? 0 : this.sfxVolume);
    } catch {
      // Ignore Web Audio errors in headless environments
    }
  }

  public setVolumes(music: number, sfx: number): void {
    this.musicVolume = Math.max(0, Math.min(1, music));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    this.syncBusGains();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncBusGains();
  }

  public playTrack(track: MusicTrackId): void {
    if (this.currentTrack === track && this.stepTimer !== null) return;
    this.stopMusic();
    this.currentTrack = track;
    this.stepIdx = 0;
    if (typeof window === 'undefined') return;

    const cfg = TRACKS[track];
    const stepSec = 60 / cfg.bpm / 2;
    const intervalMs = Math.round(stepSec * 1000);

    this.stepTimer = window.setInterval(() => {
      if (this.muted || this.musicVolume <= 0.01) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.musicBus) return;

      const i = this.stepIdx % cfg.lead.length;
      this.stepIdx++;

      const now = ctx.currentTime + 0.008;

      // 1. Expressive Lead Melody Voice
      const leadMidi = cfg.lead[i];
      if (leadMidi !== null && leadMidi > 0) {
        const holds = countHoldSteps(cfg.lead, i, 3);
        const dur = stepSec * (0.95 + holds * 0.9);
        this.playMusicVoice(
          ctx,
          this.musicBus,
          midiToFreq(leadMidi),
          cfg.leadStyle,
          now,
          dur,
          holds >= 1
        );
      }

      // 2. Arpeggio / Accompaniment Chord Voice
      const arpMidi = cfg.arp[i];
      if (arpMidi !== null && arpMidi > 0) {
        const holds = countHoldSteps(cfg.arp, i, 2);
        const dur = stepSec * (0.85 + holds * 0.85);
        this.playMusicVoice(
          ctx,
          this.musicBus,
          midiToFreq(arpMidi),
          cfg.arpStyle,
          now,
          dur,
          false
        );
      }

      // 3. Grounded Bassline Voice
      const bassMidi = cfg.bass[i];
      if (bassMidi !== null && bassMidi > 0) {
        const holds = countHoldSteps(cfg.bass, i, 3);
        const dur = stepSec * (0.9 + holds * 0.9);
        this.playMusicVoice(
          ctx,
          this.musicBus,
          midiToFreq(bassMidi),
          cfg.bassStyle,
          now,
          dur,
          false
        );
      }

      // 4. Synthesized Percussion (overworld, battle, boss, final_boss)
      const percHit = cfg.perc?.[i];
      if (percHit) {
        this.playPercussion(ctx, this.musicBus, percHit, now, cfg.percGain ?? 0.09);
      }
    }, intervalMs);
  }

  public stopMusic(): void {
    if (this.stepTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    this.currentTrack = null;
    this.stepIdx = 0;

    for (const node of this.activeMusicNodes) {
      try {
        node.stop?.();
      } catch {
        // Ignore already-stopped nodes
      }
      try {
        node.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }
    this.activeMusicNodes.clear();
  }

  public playSfx(kind: SfxKind): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const now = ctx.currentTime + 0.004;
    const vol = 0.22; // Scaled further by sfxBus gain

    switch (kind) {
      case 'ui':
        this.playTone(ctx, this.sfxBus, 720, 'triangle', now, 0.045, vol * 0.55, 960);
        this.playTone(ctx, this.sfxBus, 1440, 'sine', now + 0.015, 0.045, vol * 0.28);
        break;

      case 'step':
        this.playNoiseBurst(ctx, this.sfxBus, now, 0.04, 340, 'lowpass', vol * 0.35);
        this.playTone(ctx, this.sfxBus, 115, 'sine', now, 0.038, vol * 0.28, 68);
        break;

      case 'hit':
        this.playNoiseBurst(ctx, this.sfxBus, now, 0.08, 1300, 'bandpass', vol * 0.75);
        this.playTone(ctx, this.sfxBus, 210, 'sawtooth', now, 0.09, vol * 0.85, 82);
        this.playTone(ctx, this.sfxBus, 115, 'sine', now + 0.01, 0.09, vol * 0.8, 52);
        break;

      case 'weak':
        this.playTone(ctx, this.sfxBus, 587, 'triangle', now, 0.08, vol * 0.85);
        this.playTone(ctx, this.sfxBus, 880, 'triangle', now + 0.04, 0.11, vol * 0.95);
        this.playTone(ctx, this.sfxBus, 1175, 'sine', now + 0.075, 0.16, vol * 0.7);
        break;

      case 'break':
        this.playTone(ctx, this.sfxBus, 175, 'sawtooth', now, 0.14, vol * 1.15, 58);
        this.playNoiseBurst(ctx, this.sfxBus, now + 0.01, 0.18, 2800, 'highpass', vol * 0.9);
        this.playTone(ctx, this.sfxBus, 660, 'square', now + 0.03, 0.1, vol * 0.6);
        this.playTone(ctx, this.sfxBus, 990, 'triangle', now + 0.06, 0.14, vol * 0.75);
        this.playTone(ctx, this.sfxBus, 1480, 'sine', now + 0.1, 0.22, vol * 0.7);
        break;

      case 'heal':
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          this.playTone(ctx, this.sfxBus!, freq, 'sine', now + idx * 0.06, 0.18, vol * 0.75);
          this.playTone(
            ctx,
            this.sfxBus!,
            freq * 1.004,
            'triangle',
            now + idx * 0.06,
            0.16,
            vol * 0.28
          );
        });
        break;

      case 'chest':
        [587.33, 739.99, 880, 1174.66].forEach((freq, idx) => {
          const dur = idx === 3 ? 0.28 : 0.11;
          this.playTone(ctx, this.sfxBus!, freq, 'triangle', now + idx * 0.075, dur, vol * 0.85);
          this.playTone(ctx, this.sfxBus!, freq * 0.5, 'sine', now + idx * 0.075, dur, vol * 0.35);
        });
        break;

      case 'puzzle':
        [587.33, 880, 739.99, 1174.66].forEach((freq, idx) => {
          const dur = idx === 3 ? 0.3 : 0.12;
          this.playTone(ctx, this.sfxBus!, freq, 'triangle', now + idx * 0.08, dur, vol * 0.78);
          this.playTone(ctx, this.sfxBus!, freq * 2, 'sine', now + idx * 0.08, dur * 0.8, vol * 0.25);
        });
        break;

      case 'level_up':
        [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((freq, idx) => {
          const t = now + idx * 0.085;
          const dur = idx === 5 ? 0.36 : 0.14;
          this.playTone(ctx, this.sfxBus!, freq, 'triangle', t, dur, vol * 0.95);
          this.playTone(ctx, this.sfxBus!, freq * 0.5, 'sine', t, dur, vol * 0.45);
        });
        break;

      case 'flame':
        this.playNoiseBurst(ctx, this.sfxBus, now, 0.22, 650, 'bandpass', vol * 0.95, 180);
        this.playTone(ctx, this.sfxBus, 240, 'sawtooth', now, 0.18, vol * 0.55, 95);
        this.playTone(ctx, this.sfxBus, 520, 'triangle', now + 0.03, 0.12, vol * 0.35, 310);
        break;

      case 'frost':
        this.playNoiseBurst(ctx, this.sfxBus, now, 0.16, 4200, 'highpass', vol * 0.7);
        [1567.98, 2093.0, 2637.02].forEach((freq, idx) => {
          this.playTone(ctx, this.sfxBus!, freq, 'sine', now + idx * 0.035, 0.16, vol * 0.55);
        });
        break;

      case 'volt':
        this.playNoiseBurst(ctx, this.sfxBus, now, 0.11, 3200, 'highpass', vol * 0.8);
        this.playTone(ctx, this.sfxBus, 1280, 'sawtooth', now, 0.055, vol * 0.7, 320);
        this.playTone(ctx, this.sfxBus, 960, 'square', now + 0.045, 0.075, vol * 0.6, 210);
        break;

      case 'astral':
        [440, 659.25, 987.77, 1108.73].forEach((freq, idx) => {
          this.playTone(ctx, this.sfxBus!, freq, 'sine', now + idx * 0.04, 0.28, vol * 0.52);
          this.playTone(ctx, this.sfxBus!, freq * 1.006, 'triangle', now + idx * 0.04, 0.26, vol * 0.25);
        });
        break;

      case 'dual_tech':
        this.playNoiseBurst(ctx, this.sfxBus, now, 0.14, 1800, 'bandpass', vol * 0.75);
        this.playTone(ctx, this.sfxBus, 392, 'sawtooth', now, 0.2, vol * 0.7, 784);
        this.playTone(ctx, this.sfxBus, 587.33, 'triangle', now + 0.05, 0.24, vol * 0.85);
        this.playTone(ctx, this.sfxBus, 880, 'sine', now + 0.09, 0.26, vol * 0.75);
        break;

      case 'guard':
        this.playNoiseBurst(ctx, this.sfxBus, now, 0.06, 1100, 'bandpass', vol * 0.65);
        this.playTone(ctx, this.sfxBus, 420, 'triangle', now, 0.09, vol * 0.75, 240);
        this.playTone(ctx, this.sfxBus, 145, 'sine', now, 0.08, vol * 0.65, 75);
        break;
    }
  }

  private registerMusicNode(node: TrackedAudioNode): void {
    this.activeMusicNodes.add(node);
  }

  private releaseMusicNode(node: TrackedAudioNode): void {
    this.activeMusicNodes.delete(node);
    try {
      node.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  }

  private playMusicVoice(
    ctx: AudioContext,
    destination: AudioNode,
    freq: number,
    style: VoiceStyle,
    startTime: number,
    duration: number,
    allowVibrato: boolean
  ): void {
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = style.wave;
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = 'lowpass';
      const baseCutoff = style.filterHz;
      const peakCutoff = style.filterPeakHz ?? baseCutoff;
      filter.frequency.setValueAtTime(peakCutoff, startTime);
      if (peakCutoff !== baseCutoff) {
        filter.frequency.exponentialRampToValueAtTime(
          Math.max(80, baseCutoff),
          startTime + Math.min(0.14, duration * 0.5)
        );
      }

      const attack = Math.min(style.attack, duration * 0.35);
      const releaseStart = Math.max(startTime + attack + 0.01, startTime + duration * 0.75);
      const stopTime = startTime + duration + 0.04;
      const sustainGain = Math.max(0.0005, style.gain * style.sustainRatio);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(style.gain, startTime + attack);
      env.gain.exponentialRampToValueAtTime(sustainGain, releaseStart);
      env.gain.exponentialRampToValueAtTime(0.0001, stopTime);

      osc.connect(filter);
      filter.connect(env);
      env.connect(destination);

      const trackedOsc: TrackedAudioNode = osc;
      const trackedFilter: TrackedAudioNode = filter;
      const trackedEnv: TrackedAudioNode = env;
      this.registerMusicNode(trackedOsc);
      this.registerMusicNode(trackedFilter);
      this.registerMusicNode(trackedEnv);

      // Optional subtle shimmer voice for expressive leads
      if (style.detuneCents) {
        try {
          const shimmerOsc = ctx.createOscillator();
          if (shimmerOsc.detune) {
            shimmerOsc.type = style.wave === 'square' ? 'triangle' : style.wave;
            shimmerOsc.frequency.setValueAtTime(freq, startTime);
            shimmerOsc.detune.setValueAtTime(style.detuneCents, startTime);
            const shimmerGain = ctx.createGain();
            shimmerGain.gain.setValueAtTime(0.45, startTime);
            shimmerOsc.connect(shimmerGain);
            shimmerGain.connect(filter);
            this.registerMusicNode(shimmerOsc);
            this.registerMusicNode(shimmerGain);
            shimmerOsc.start(startTime);
            shimmerOsc.stop(stopTime + 0.01);
            shimmerOsc.onended = () => {
              this.releaseMusicNode(shimmerOsc);
              this.releaseMusicNode(shimmerGain);
            };
          }
        } catch {
          // Ignore optional shimmer errors
        }
      }

      // Optional gentle vibrato LFO on held melodic notes
      if (allowVibrato && style.vibratoRate && style.vibratoDepthHz) {
        try {
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(style.vibratoRate, startTime);
          lfoGain.gain.setValueAtTime(0, startTime);
          lfoGain.gain.linearRampToValueAtTime(
            style.vibratoDepthHz,
            startTime + Math.min(0.18, duration * 0.4)
          );
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);
          this.registerMusicNode(lfo);
          this.registerMusicNode(lfoGain);
          lfo.start(startTime);
          lfo.stop(stopTime + 0.01);
          lfo.onended = () => {
            this.releaseMusicNode(lfo);
            this.releaseMusicNode(lfoGain);
          };
        } catch {
          // Ignore optional vibrato errors
        }
      }

      osc.onended = () => {
        this.releaseMusicNode(trackedOsc);
        this.releaseMusicNode(trackedFilter);
        this.releaseMusicNode(trackedEnv);
      };

      osc.start(startTime);
      osc.stop(stopTime + 0.01);
    } catch {
      // Ignore Web Audio errors in headless environments
    }
  }

  private playPercussion(
    ctx: AudioContext,
    destination: AudioNode,
    hit: Exclude<PercKind, null>,
    startTime: number,
    baseGain: number
  ): void {
    try {
      if (hit === 'k') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(125, startTime);
        osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.085);
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(baseGain * 1.45, startTime + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
        osc.connect(gain);
        gain.connect(destination);
        this.registerMusicNode(osc);
        this.registerMusicNode(gain);
        osc.onended = () => {
          this.releaseMusicNode(osc);
          this.releaseMusicNode(gain);
        };
        osc.start(startTime);
        osc.stop(startTime + 0.12);
        return;
      }

      const buf = this.getNoiseBuffer(ctx);
      if (!buf) return;

      if (hit === 's') {
        // Snare body
        const bodyOsc = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(195, startTime);
        bodyOsc.frequency.exponentialRampToValueAtTime(105, startTime + 0.06);
        bodyGain.gain.setValueAtTime(0.0001, startTime);
        bodyGain.gain.linearRampToValueAtTime(baseGain * 0.7, startTime + 0.004);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.08);
        bodyOsc.connect(bodyGain);
        bodyGain.connect(destination);
        this.registerMusicNode(bodyOsc);
        this.registerMusicNode(bodyGain);
        bodyOsc.onended = () => {
          this.releaseMusicNode(bodyOsc);
          this.releaseMusicNode(bodyGain);
        };
        bodyOsc.start(startTime);
        bodyOsc.stop(startTime + 0.09);

        // Snare wire snap
        this.playTrackedNoise(
          ctx,
          destination,
          buf,
          startTime,
          0.11,
          2100,
          'bandpass',
          baseGain * 0.95
        );
        return;
      }

      if (hit === 'h') {
        this.playTrackedNoise(ctx, destination, buf, startTime, 0.036, 7800, 'highpass', baseGain * 0.42);
      } else if (hit === 'o') {
        this.playTrackedNoise(ctx, destination, buf, startTime, 0.11, 6200, 'highpass', baseGain * 0.55);
      } else if (hit === 'c') {
        // Kick + crash accent on downbeats
        this.playPercussion(ctx, destination, 'k', startTime, baseGain);
        this.playTrackedNoise(ctx, destination, buf, startTime, 0.34, 4800, 'highpass', baseGain * 0.72);
      }
    } catch {
      // Ignore Web Audio errors in headless environments
    }
  }

  private playTrackedNoise(
    ctx: AudioContext,
    destination: AudioNode,
    buffer: AudioBuffer,
    startTime: number,
    duration: number,
    filterHz: number,
    filterType: BiquadFilterType,
    peakGain: number
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterHz, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(destination);

    this.registerMusicNode(src);
    this.registerMusicNode(filter);
    this.registerMusicNode(gain);
    src.onended = () => {
      this.releaseMusicNode(src);
      this.releaseMusicNode(filter);
      this.releaseMusicNode(gain);
    };

    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }

  private playTone(
    ctx: AudioContext,
    destination: AudioNode,
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    peakGain: number,
    endFreq?: number
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
      }
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(destination);
      osc.onended = () => {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      };
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    } catch {
      // Ignore Web Audio errors in headless environments
    }
  }

  private playNoiseBurst(
    ctx: AudioContext,
    destination: AudioNode,
    startTime: number,
    duration: number,
    filterHz: number,
    filterType: BiquadFilterType,
    peakGain: number,
    endFilterHz?: number
  ): void {
    try {
      const buf = this.getNoiseBuffer(ctx);
      if (!buf) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterHz, startTime);
      if (endFilterHz && endFilterHz > 0) {
        filter.frequency.exponentialRampToValueAtTime(endFilterHz, startTime + duration);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(destination);
      src.onended = () => {
        try {
          src.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      };

      src.start(startTime);
      src.stop(startTime + duration + 0.02);
    } catch {
      // Ignore Web Audio errors in headless environments
    }
  }
}

export const audioEngine = new ProceduralAudioEngine();
