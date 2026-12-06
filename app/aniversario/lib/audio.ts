import { TRIP } from "../data/trip";

type MuteListener = (muted: boolean) => void;

const MUSIC_BASE_VOL = 0.42;
const MUSIC_SWELL_VOL = 0.56;
const MUSIC_DUCK_VOL = 0.14;

/**
 * Unified Web Audio + HTMLAudio engine for the Aniversario journey.
 * - Lazily unlocks on the wax-seal user gesture (never autoplays early).
 * - Routes music through a lowpass filter + GainNode for real-time sunset warmth & ducking.
 * - Synthesizes warm analog tactile foley (wax crack, paper slide, foil scratch, tear,
 *   takeoff turbine, coin flick/splash, Tuscan rail clack, Viennese celesta chimes, polaroid flick).
 * - Fails silently if aeropuerto.mp3 or optional ambient files are absent.
 */
export class AniversarioAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private musicEl: HTMLAudioElement | null = null;
  private musicSource: MediaElementAudioSourceNode | null = null;
  private musicStarted = false;
  private availableFiles = new Set<string>();

  private _muted = false;
  private listeners = new Set<MuteListener>();
  private lastFoilTime = 0;
  private trainTimer: number | null = null;
  private visibilityBound = false;
  private disposed = false;

  get muted(): boolean {
    return this._muted;
  }

  subscribe(listener: MuteListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emitMute() {
    for (const listener of this.listeners) {
      listener(this._muted);
    }
  }

  private handleVisibility = () => {
    if (this.disposed) return;
    if (document.hidden) {
      this.ctx?.suspend().catch(() => {});
      this.musicEl?.pause();
    } else if (!this._muted) {
      this.ctx?.resume().catch(() => {});
      if (this.musicStarted && this.musicEl) {
        this.musicEl.play().catch(() => {});
      }
    }
  };

  unlock(availablePaths: string[] = []) {
    if (this.disposed) return;
    availablePaths.forEach((p) => this.availableFiles.add(p));

    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        const musicFilter = ctx.createBiquadFilter();
        musicFilter.type = "lowpass";
        musicFilter.frequency.value = 18000;
        musicFilter.Q.value = 0.7;

        const musicGain = ctx.createGain();
        musicGain.gain.value = 0.0001;

        const sfxGain = ctx.createGain();
        sfxGain.gain.value = 0.85;

        musicFilter.connect(musicGain);
        musicGain.connect(master);
        sfxGain.connect(master);
        master.connect(ctx.destination);

        this.ctx = ctx;
        this.masterGain = master;
        this.musicFilter = musicFilter;
        this.musicGain = musicGain;
        this.sfxGain = sfxGain;
        this.noiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
      }
    }

    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    if (!this.visibilityBound && typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.handleVisibility);
      this.visibilityBound = true;
    }
  }

  startMusic() {
    if (this.disposed || this.musicStarted) return;
    if (!this.availableFiles.has(TRIP.songAudioPath)) return;
    if (typeof window === "undefined") return;

    try {
      const audio = new Audio(TRIP.songAudioPath);
      audio.loop = true;
      audio.preload = "auto";
      audio.crossOrigin = "anonymous";
      audio.muted = this._muted;

      if (this.ctx && this.musicFilter && this.musicGain) {
        const source = this.ctx.createMediaElementSource(audio);
        source.connect(this.musicFilter);
        this.musicSource = source;
        const now = this.ctx.currentTime;
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setValueAtTime(0.0001, now);
        this.musicGain.gain.exponentialRampToValueAtTime(
          MUSIC_BASE_VOL,
          now + 1.8,
        );
      } else {
        audio.volume = MUSIC_BASE_VOL;
      }

      this.musicEl = audio;
      this.musicStarted = true;
      audio.play().catch(() => {
        // Silent fallback if browser blocks or asset fails
      });
    } catch {
      // Never throw on audio init
    }
  }

  setMuted(next: boolean) {
    this._muted = next;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(next ? 0 : 1, now, 0.04);
    }
    if (this.musicEl) {
      this.musicEl.muted = next;
    }
    this.emitMute();
  }

  toggleMute() {
    this.setMuted(!this._muted);
  }

  duck(holdSeconds = 2.2, target = MUSIC_DUCK_VOL) {
    if (!this.ctx || !this.musicGain || !this.musicStarted) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(target, now, 0.22);
    this.musicGain.gain.setTargetAtTime(
      MUSIC_BASE_VOL,
      now + holdSeconds,
      0.55,
    );
  }

  swell() {
    if (!this.ctx || !this.musicGain || !this.musicStarted) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(MUSIC_SWELL_VOL, now, 0.8);
    this.setSunsetWarmth(1);
  }

  /**
   * Maps t in [0, 1] (dusk -> radiant golden hour) to warm lowpass filter openness.
   */
  setSunsetWarmth(t: number) {
    if (!this.ctx || !this.musicFilter) return;
    const clamped = Math.max(0, Math.min(1, t));
    const freq = 1100 * Math.pow(16, clamped);
    this.musicFilter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.12);
  }

  resetFilter() {
    this.setSunsetWarmth(1);
  }

  reset() {
    this.stopTrainRhythm();
    this.resetFilter();
    if (this.musicEl) {
      try {
        this.musicEl.currentTime = 0;
      } catch {
        // ignore
      }
    }
    if (this.ctx && this.musicGain && this.musicStarted) {
      this.musicGain.gain.setTargetAtTime(
        MUSIC_BASE_VOL,
        this.ctx.currentTime,
        0.3,
      );
    }
  }

  // --- Synthesized Foley SFX ---

  /** Crisp wax seal crack + warm sub thump */
  playWaxCrack() {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || this._muted) return;
    const now = ctx.currentTime;

    // 1. Short crisp snap (filtered noise)
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1600, now);
      bp.frequency.exponentialRampToValueAtTime(520, now + 0.09);
      bp.Q.value = 1.8;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.38, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      src.connect(bp);
      bp.connect(g);
      g.connect(out);
      src.start(now, 0.1, 0.18);
    }

    // 2. Warm low body resonance
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.14);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.28, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(og);
    og.connect(out);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /** Thick linen cardstock gliding out of the envelope */
  playPaperSlide() {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || !this.noiseBuffer || this._muted) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(700, now);
    bp.frequency.exponentialRampToValueAtTime(1900, now + 0.24);
    bp.frequency.exponentialRampToValueAtTime(900, now + 0.55);
    bp.Q.value = 1.1;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(now, 0.3, 0.62);
  }

  /** Throttled metallic gold-foil scratch micro-texture */
  playFoilScratch(speed = 1) {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || !this.noiseBuffer || this._muted) return;
    const now = ctx.currentTime;
    if (now - this.lastFoilTime < 0.055) return;
    this.lastFoilTime = now;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(2400 + Math.min(speed, 2) * 1100, now);
    hp.Q.value = 2.6;

    const g = ctx.createGain();
    const peak = Math.min(0.12, 0.045 + speed * 0.035);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    src.connect(hp);
    hp.connect(g);
    g.connect(out);
    src.start(now, Math.random() * 1.4, 0.08);
  }

  /** Warm crystalline chord bloom when ROMA is revealed */
  playRevealChime() {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || this._muted) return;
    const now = ctx.currentTime;
    // D major 9 warm arpeggio (D4, F#4, A4, E5, A5)
    const freqs = [293.66, 369.99, 440.0, 659.25, 880.0];
    freqs.forEach((f, idx) => {
      const start = now + idx * 0.065;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, start);

      const harmonic = ctx.createOscillator();
      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(f * 2, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.095 / (1 + idx * 0.14), start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 1.8);

      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.025, start);
      hg.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);

      osc.connect(g);
      harmonic.connect(hg);
      hg.connect(g);
      g.connect(out);

      osc.start(start);
      harmonic.start(start);
      osc.stop(start + 1.85);
      harmonic.stop(start + 0.7);
    });
  }

  /** Tactile fibrous rip across a perforated cardstock edge */
  playPaperTear() {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || !this.noiseBuffer || this._muted) return;
    const now = ctx.currentTime;

    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.042;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1100 + i * 260, t);
      bp.Q.value = 1.6;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.22 + (i === 5 ? 0.12 : 0), t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

      src.connect(bp);
      bp.connect(g);
      g.connect(out);
      src.start(t, (i * 0.27) % 1.5, 0.07);
    }
  }

  /** Deep velvety transatlantic turbine & air whoosh (ducks music) */
  playTakeoffWhoosh() {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || this._muted) return;
    this.duck(3.2, MUSIC_DUCK_VOL);
    const now = ctx.currentTime;

    // Filtered air rush
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = "bandpass";
      lp.frequency.setValueAtTime(160, now);
      lp.frequency.exponentialRampToValueAtTime(980, now + 1.6);
      lp.frequency.exponentialRampToValueAtTime(260, now + 3.4);
      lp.Q.value = 0.85;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 1.1);
      g.gain.exponentialRampToValueAtTime(0.001, now + 3.5);

      src.connect(lp);
      lp.connect(g);
      g.connect(out);
      src.start(now);
      src.stop(now + 3.6);
    }

    // Warm low engine drone
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(64, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 1.9);
    osc.frequency.exponentialRampToValueAtTime(78, now + 3.4);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.001, now);
    g2.gain.linearRampToValueAtTime(0.18, now + 0.8);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 3.4);

    osc.connect(g2);
    g2.connect(out);
    osc.start(now);
    osc.stop(now + 3.5);
  }

  /** Bright metallic coin spin ping */
  playCoinFlick() {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || this._muted) return;
    const now = ctx.currentTime;

    [2637, 3951, 5274].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.075 / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55 - i * 0.1);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.6);
    });
  }

  /** Trevi fountain splash + warm evening Roman bell */
  playCoinSplash() {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || this._muted) return;
    const now = ctx.currentTime;

    // Water plop (upward pitch droplet)
    const drop = ctx.createOscillator();
    drop.type = "sine";
    drop.frequency.setValueAtTime(340, now);
    drop.frequency.exponentialRampToValueAtTime(920, now + 0.085);
    const dg = ctx.createGain();
    dg.gain.setValueAtTime(0.24, now);
    dg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    drop.connect(dg);
    dg.connect(out);
    drop.start(now);
    drop.stop(now + 0.13);

    // Filtered water spray
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1400, now);
      bp.frequency.exponentialRampToValueAtTime(620, now + 0.45);
      bp.Q.value = 1.2;

      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.linearRampToValueAtTime(0.22, now + 0.025);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      src.connect(bp);
      bp.connect(sg);
      sg.connect(out);
      src.start(now, 0.2, 0.55);
    }

    // Soft distant twilight Roman bell
    const bellStart = now + 0.28;
    [329.63, 659.25, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, bellStart);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.075 / (i + 1), bellStart);
      bg.gain.exponentialRampToValueAtTime(0.0001, bellStart + 2.4 - i * 0.45);
      osc.connect(bg);
      bg.connect(out);
      osc.start(bellStart);
      osc.stop(bellStart + 2.5);
    });
  }

  /** Brief rhythmic rail clack during Roma -> Firenze transition */
  playTrainRhythm(cycles = 3) {
    this.stopTrainRhythm();
    if (!this.ctx || !this.sfxGain || this._muted) return;
    let count = 0;

    const clack = () => {
      const ctx = this.ctx;
      const out = this.sfxGain;
      if (!ctx || !out || !this.noiseBuffer || this._muted) return;
      const now = ctx.currentTime;
      // Double beat: ta-dum
      [0, 0.14].forEach((offset, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer!;
        const lp = ctx.createBiquadFilter();
        lp.type = "bandpass";
        lp.frequency.setValueAtTime(idx === 0 ? 320 : 250, now + offset);
        lp.Q.value = 2.2;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.18 : 0.14, now + offset + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);

        src.connect(lp);
        lp.connect(g);
        g.connect(out);
        src.start(now + offset, 0.4, 0.11);
      });
    };

    clack();
    count += 1;
    this.trainTimer = window.setInterval(() => {
      if (count >= cycles) {
        this.stopTrainRhythm();
        return;
      }
      clack();
      count += 1;
    }, 520);
  }

  stopTrainRhythm() {
    if (this.trainTimer !== null) {
      window.clearInterval(this.trainTimer);
      this.trainTimer = null;
    }
  }

  /** Delicate Viennese music-box celesta chime when lighting a lantern string */
  playLanternChime(step: number) {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || this._muted) return;
    const now = ctx.currentTime;
    // Viennese waltz-inspired warm pentatonic/major celesta notes
    const scale = [587.33, 739.99, 880.0, 987.77, 1174.66, 1479.98];
    const base = scale[step % scale.length];

    [base, base * 2].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.12 : 0.03, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (i === 0 ? 1.5 : 0.5));
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 1.55);
    });
  }

  /** Cardstock snap when flicking a Polaroid */
  playPolaroidFlick() {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out || !this.noiseBuffer || this._muted) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1200, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.08);
    bp.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.15, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(now, Math.random() * 1.2, 0.13);
  }

  dispose() {
    this.disposed = true;
    this.stopTrainRhythm();
    if (this.visibilityBound && typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.handleVisibility);
      this.visibilityBound = false;
    }
    if (this.musicEl) {
      this.musicEl.pause();
      this.musicEl.src = "";
      this.musicEl = null;
    }
    this.musicSource?.disconnect();
    this.ctx?.close().catch(() => {});
    this.ctx = null;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    return buffer;
  }
}
