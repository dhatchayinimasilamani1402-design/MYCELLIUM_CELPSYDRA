/**
 * Minimal procedural Web Audio synthesizer for tactile feedback.
 * Zero external assets; unlocks cleanly on first user interaction.
 */
export class SoundSystem {
  private ctx: AudioContext | null = null;
  muted = false;
  volume = 0.75;

  constructor() {
    try {
      const savedMuted = localStorage.getItem('mc_muted');
      const savedVol = localStorage.getItem('mc_volume');
      if (savedMuted !== null) this.muted = savedMuted === 'true';
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!Number.isNaN(parsed)) this.volume = Math.max(0, Math.min(1, parsed));
      }
    } catch {
      // Ignore storage access errors
    }
  }

  unlock(): void {
    if (this.muted) return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem('mc_muted', String(this.muted));
    } catch {
      // Ignore storage access errors
    }
    if (!this.muted) this.unlock();
    return this.muted;
  }

  setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    try {
      localStorage.setItem('mc_volume', String(this.volume));
    } catch {
      // Ignore storage access errors
    }
    if (this.volume > 0 && !this.muted) {
      this.unlock();
    }
  }

  playUiClick(): void {
    this.unlock();
    this.tone({
      type: 'sine',
      freqStart: 520,
      freqEnd: 740,
      duration: 0.06,
      gain: 0.045,
    });
  }

  playTestChime(): void {
    this.unlock();
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this.tone({
          type: 'triangle',
          freqStart: n,
          freqEnd: n * 1.01,
          duration: 0.22,
          gain: 0.055,
        });
      }, idx * 65);
    });
  }

  playJump(wall = false): void {
    this.tone({
      type: 'sine',
      freqStart: wall ? 290 : 210,
      freqEnd: wall ? 560 : 440,
      duration: 0.11,
      gain: 0.08,
    });
  }

  playLand(speed: number): void {
    const intensity = Math.min(1, speed / 700);
    this.tone({
      type: 'triangle',
      freqStart: 120,
      freqEnd: 52,
      duration: 0.075,
      gain: 0.03 + intensity * 0.055,
    });
  }

  playDash(): void {
    this.tone({
      type: 'triangle',
      freqStart: 520,
      freqEnd: 180,
      duration: 0.12,
      gain: 0.07,
    });
  }

  playBounce(): void {
    this.tone({
      type: 'sine',
      freqStart: 180,
      freqEnd: 640,
      duration: 0.18,
      gain: 0.1,
    });
  }

  playSpore(): void {
    this.tone({
      type: 'sine',
      freqStart: 587,
      freqEnd: 880,
      duration: 0.14,
      gain: 0.075,
    });
    setTimeout(() => {
      this.tone({
        type: 'sine',
        freqStart: 880,
        freqEnd: 1175,
        duration: 0.16,
        gain: 0.055,
      });
    }, 55);
  }

  playCheckpoint(): void {
    const notes = [440, 554.37, 659.25];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this.tone({
          type: 'triangle',
          freqStart: n,
          freqEnd: n * 1.02,
          duration: 0.24,
          gain: 0.06,
        });
      }, idx * 70);
    });
  }

  playHurt(): void {
    this.tone({
      type: 'sawtooth',
      freqStart: 190,
      freqEnd: 75,
      duration: 0.2,
      gain: 0.07,
    });
  }

  playComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this.tone({
          type: 'sine',
          freqStart: n,
          freqEnd: n,
          duration: 0.34,
          gain: 0.07,
        });
      }, idx * 95);
    });
  }

  private tone(opts: {
    type: OscillatorType;
    freqStart: number;
    freqEnd: number;
    duration: number;
    gain: number;
  }): void {
    if (this.muted || this.volume <= 0 || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = opts.type;
    osc.frequency.setValueAtTime(opts.freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now + opts.duration);

    const scaledGain = opts.gain * this.volume;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(scaledGain, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + opts.duration + 0.02);
  }
}
