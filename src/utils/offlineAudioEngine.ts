import { CharacterPack } from '../types/daymate';

export type AnimeAudioCue =
  | 'tap'
  | 'multiTap'
  | 'transform'
  | 'revert'
  | 'dash'
  | 'postpone'
  | 'celebrate';

/**
 * 100% Offline Synchronized Anime Voice & SFX Engine.
 * - Uses Web Audio API procedural synthesis (zero network, zero external MP3 dependencies).
 * - Cleanly interrupts active oscillators & local SpeechSynthesis streams so rapid taps never overlap.
 */
class OfflineAnimeAudioEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTimers: number[] = [];
  private duckUntilMs = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public stopAll(): void {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];

    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped oscillators
      }
    });
    this.activeNodes = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speechSynthesis availability issues
      }
    }
  }

  /**
   * Subtle procedural footfall / hover-flutter foley synced directly to stride cycles.
   * Automatically ducks whenever a major voice line or transformation SFX is active.
   */
  public playFootstepFoley(
    pack: CharacterPack,
    transformed: boolean,
    isFlashStep: boolean,
    enabled: boolean,
    volume: number
  ): void {
    if (!enabled || volume <= 0.02) return;
    if (Date.now() < this.duckUntilMs) return;

    const foleyVol = volume * 0.24;
    const arch = pack.archetype;

    if (isFlashStep) {
      this.playNoiseBurst(0.09, 'bandpass', 2400, 520, 0.22, 0, foleyVol * 1.4);
      return;
    }

    if (arch === 'onepiece') {
      if (transformed) {
        // Cartoonish bouncy rubber puff
        this.playTone(230, 540, 0.08, 'triangle', 0.22, 0, foleyVol);
      } else {
        // Sandals spring tap
        this.playTone(170, 95, 0.055, 'sine', 0.22, 0, foleyVol);
      }
    } else if (arch === 'jjk') {
      if (transformed) {
        // Subtle low cursed-energy footstep hum
        this.playTone(96, 54, 0.09, 'sine', 0.25, 0, foleyVol);
      } else {
        // Crisp athletic sneaker step
        this.playNoiseBurst(0.035, 'lowpass', 720, 220, 0.18, 0, foleyVol);
      }
    } else {
      if (transformed) {
        // Devil Union anti-magic wing flutter
        this.playNoiseBurst(0.075, 'bandpass', 1400, 380, 0.18, 0, foleyVol);
      } else {
        // Heavy sword-sprint step impact
        this.playTone(125, 58, 0.065, 'triangle', 0.26, 0, foleyVol);
      }
    }
  }

  private schedule(fn: () => void, delayMs: number): void {
    const id = window.setTimeout(fn, delayMs);
    this.activeTimers.push(id);
  }

  private track(node: AudioNode): void {
    this.activeNodes.push(node);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    gainPeak: number,
    delaySec = 0,
    volumeMultiplier = 0.8
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + durationSec);

    const effectiveGain = Math.max(0.001, Math.min(0.65, gainPeak * volumeMultiplier));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(effectiveGain, now + Math.min(0.025, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    this.track(osc);
    this.track(gain);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  private playNoiseBurst(
    durationSec: number,
    filterType: BiquadFilterType,
    filterFreqStart: number,
    filterFreqEnd: number,
    gainPeak: number,
    delaySec = 0,
    volumeMultiplier = 0.8
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const bufferSize = Math.max(256, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delaySec;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreqStart, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, filterFreqEnd), now + durationSec);

    const gain = ctx.createGain();
    const peak = Math.max(0.001, Math.min(0.6, gainPeak * volumeMultiplier));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    this.track(noise);
    this.track(filter);
    this.track(gain);

    noise.start(now);
    noise.stop(now + durationSec + 0.02);
  }

  private speakOfflineVoiceHint(
    pack: CharacterPack,
    cue: AnimeAudioCue,
    transformed: boolean,
    volume: number
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    // Speak short punchy anime catchphrase only on major transformation/postpone/multiTap cues
    // so rapid ambient taps remain fast and snappy without sluggish TTS delay.
    if (cue !== 'transform' && cue !== 'postpone' && cue !== 'multiTap') return;

    try {
      const phrase =
        cue === 'transform'
          ? pack.archetype === 'onepiece'
            ? 'شيشيشي! جير فايف!'
            : pack.archetype === 'jjk'
            ? 'هل تظن أنك تستطيع تجاهل هذه الملاحظة؟'
            : 'اندماج ليبي!'
          : cue === 'postpone' && pack.archetype === 'jjk'
          ? 'هل تظن أنك تستطيع تجاهل هذه الملاحظة؟'
          : cue === 'multiTap'
          ? pack.archetype === 'onepiece'
            ? 'شيشيشي!'
            : pack.archetype === 'jjk'
            ? 'همم؟'
            : 'آآآه!'
          : '';

      if (!phrase) return;

      const utter = new SpeechSynthesisUtterance(phrase);
      utter.lang = 'ar-SA';
      utter.volume = Math.min(1, Math.max(0.1, volume));
      if (pack.archetype === 'jjk' && transformed) {
        utter.pitch = 0.62; // Deep Sukuna tone
        utter.rate = 0.94;
      } else if (pack.archetype === 'onepiece') {
        utter.pitch = transformed ? 1.32 : 1.16; // Energetic / Gear 5 giggle pitch
        utter.rate = 1.15;
      } else {
        utter.pitch = 1.05; // Intense Asta battle shout
        utter.rate = 1.18;
      }

      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find((v) => v.lang.startsWith('ar') && v.localService);
      if (arVoice) utter.voice = arVoice;

      this.schedule(() => {
        try {
          window.speechSynthesis.speak(utter);
        } catch {
          // Ignore blocked autoplay
        }
      }, 90);
    } catch {
      // Ignore speechSynthesis errors on unsupported browsers
    }
  }

  public playCue(
    pack: CharacterPack,
    cue: AnimeAudioCue,
    transformed: boolean,
    enabled: boolean,
    volume: number
  ): void {
    if (!enabled || volume <= 0.02) return;

    // Interrupt previous sounds cleanly so rapid taps never pile up
    this.stopAll();
    this.duckUntilMs = Date.now() + 950;

    const arch = pack.archetype;

    if (cue === 'transform') {
      if (arch === 'onepiece') {
        // Gear 5: Drums of Liberation heartbeat + rubber cartoon boings + playful rising laugh notes
        [0, 0.14, 0.28, 0.44].forEach((d, idx) => {
          this.playTone(135, 62, 0.13, 'sine', idx % 2 === 0 ? 0.52 : 0.38, d, volume);
        });
        this.playTone(320, 760, 0.16, 'triangle', 0.24, 0.12, volume);
        this.playTone(460, 920, 0.18, 'triangle', 0.26, 0.3, volume);
        this.playTone(580, 1080, 0.22, 'sine', 0.22, 0.5, volume);
      } else if (arch === 'jjk') {
        // Sukuna Transformation: Low cursed resonance + menacing chime + slice impact
        this.playTone(95, 48, 0.55, 'sawtooth', 0.26, 0, volume);
        this.playTone(112, 56, 0.55, 'triangle', 0.35, 0.04, volume);
        this.playNoiseBurst(0.24, 'bandpass', 2400, 420, 0.28, 0.14, volume);
        this.playTone(220, 140, 0.25, 'sine', 0.25, 0.32, volume);
      } else {
        // Asta × Liebe Devil Union: Heavy anti-magic power eruption + sword ring
        this.playNoiseBurst(0.32, 'lowpass', 1800, 260, 0.36, 0, volume);
        this.playTone(140, 290, 0.28, 'sawtooth', 0.26, 0.02, volume);
        this.playTone(640, 1180, 0.18, 'square', 0.14, 0.18, volume);
        this.playTone(110, 58, 0.32, 'triangle', 0.38, 0.22, volume);
      }
      this.speakOfflineVoiceHint(pack, cue, true, volume);
      return;
    }

    if (cue === 'revert') {
      this.playTone(540, 240, 0.2, 'sine', 0.22, 0, volume);
      this.playNoiseBurst(0.14, 'highpass', 1200, 500, 0.14, 0.04, volume);
      return;
    }

    if (cue === 'tap') {
      if (arch === 'onepiece') {
        // Rubbery stretch boing
        this.playTone(250, transformed ? 690 : 540, 0.17, 'triangle', 0.28, 0, volume);
        if (transformed) {
          this.playTone(145, 70, 0.12, 'sine', 0.32, 0.08, volume);
        }
      } else if (arch === 'jjk') {
        if (transformed) {
          // Sukuna deep cursed snap + low smirk hum
          this.playTone(128, 72, 0.24, 'sawtooth', 0.18, 0, volume);
          this.playNoiseBurst(0.11, 'bandpass', 1900, 700, 0.2, 0.02, volume);
        } else {
          // Yuji upbeat kinetic tap
          this.playTone(300, 480, 0.13, 'triangle', 0.24, 0, volume);
        }
      } else {
        // Asta quick sword whoosh
        this.playNoiseBurst(0.16, 'bandpass', 2200, 480, 0.28, 0, volume);
        this.playTone(220, 390, 0.13, 'sawtooth', 0.16, 0.02, volume);
      }
      return;
    }

    if (cue === 'multiTap') {
      if (arch === 'onepiece') {
        [0, 0.09, 0.18].forEach((d, i) => {
          this.playTone(360 + i * 110, 620 + i * 130, 0.09, 'triangle', 0.24, d, volume);
        });
      } else if (arch === 'jjk') {
        this.playTone(150, 75, 0.3, 'sawtooth', 0.24, 0, volume);
        this.playTone(440, 210, 0.2, 'sine', 0.18, 0.12, volume);
      } else {
        this.playTone(310, 140, 0.18, 'square', 0.16, 0, volume);
        this.playTone(210, 520, 0.16, 'sawtooth', 0.2, 0.16, volume);
      }
      this.speakOfflineVoiceHint(pack, cue, transformed, volume);
      return;
    }

    if (cue === 'postpone') {
      if (arch === 'jjk') {
        // Deep ominous Sukuna chime on task procrastination
        this.playTone(104, 52, 0.45, 'sawtooth', 0.24, 0, volume);
        this.playNoiseBurst(0.18, 'bandpass', 1600, 400, 0.22, 0.08, volume);
      } else {
        this.playTone(420, 270, 0.22, 'triangle', 0.24, 0, volume);
      }
      this.speakOfflineVoiceHint(pack, cue, true, volume);
      return;
    }

    if (cue === 'dash') {
      this.playNoiseBurst(0.18, 'bandpass', 1700, 380, 0.26, 0, volume);
      this.playTone(220, 480, 0.14, 'sine', 0.18, 0, volume);
      return;
    }

    if (cue === 'celebrate') {
      // Bright anime victory arpeggio
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        this.playTone(freq, freq * 1.03, 0.18, 'triangle', 0.24, idx * 0.075, volume);
      });
    }
  }
}

export const offlineAnimeAudio = new OfflineAnimeAudioEngine();
