// Web Audio API synthesizer for MundoCono — zero external audio files required

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean): void {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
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

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    slideToFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap(): void {
    this.playTone(540, 0.06, 'triangle', 0.08, 0, 660);
  }

  public playAttack(): void {
    // Punchy elastic Gomu Gomu impact + rising chime
    this.playTone(190, 0.14, 'sawtooth', 0.13, 0, 480);
    this.playTone(130, 0.16, 'triangle', 0.18, 0.07, 65);
    this.playTone(587.33, 0.12, 'sine', 0.12, 0.11);
    this.playTone(880, 0.18, 'sine', 0.13, 0.17);
  }

  public playSpecialAttack(): void {
    // Gear / crew special strike
    this.playTone(220, 0.16, 'sawtooth', 0.12, 0, 620);
    this.playTone(440, 0.14, 'triangle', 0.13, 0.08, 880);
    this.playTone(1046.5, 0.22, 'sine', 0.14, 0.16);
  }

  public playError(): void {
    // Soft gentle non-punishing thud
    this.playTone(300, 0.14, 'sine', 0.11, 0, 210);
    this.playTone(210, 0.18, 'triangle', 0.09, 0.12, 160);
  }

  public playShieldBlock(): void {
    // Metallic Haki resonance
    this.playTone(720, 0.15, 'triangle', 0.13, 0, 520);
    this.playTone(1080, 0.2, 'sine', 0.11, 0.04, 880);
  }

  public playBerry(): void {
    // Bright coin clink
    this.playTone(1174.66, 0.09, 'sine', 0.12, 0);
    this.playTone(1567.98, 0.22, 'sine', 0.13, 0.07);
  }

  public playChestOpen(): void {
    // Magical treasure shimmer
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.12, idx * 0.075);
    });
  }

  public playBossVictory(): void {
    // Heroic pirate fanfare
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.12 },
      { f: 783.99, d: 0.14, t: 0.24 },
      { f: 1046.5, d: 0.36, t: 0.38 },
      { f: 783.99, d: 0.12, t: 0.56 },
      { f: 1046.5, d: 0.45, t: 0.68 },
    ];
    melody.forEach((m) => {
      this.playTone(m.f, m.d, 'triangle', 0.15, m.t);
    });
  }
}

export const soundManager = new SoundManager();
