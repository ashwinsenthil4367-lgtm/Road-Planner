class SoundEffects {
  constructor() {
    this.ctx = null;
  }

  getContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = 'sine', volume = 0.12, startOffset = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playBuild() {
    this.playTone(440, 0.09, 'triangle', 0.14, 0);
    this.playTone(660, 0.12, 'triangle', 0.14, 0.06);
  }

  playDemolish() {
    this.playTone(300, 0.08, 'sawtooth', 0.1, 0);
    this.playTone(180, 0.14, 'sawtooth', 0.1, 0.06);
  }

  playError() {
    this.playTone(160, 0.15, 'square', 0.08, 0);
  }

  playWin() {
    this.playTone(523.25, 0.12, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.15, 0.1);
    this.playTone(783.99, 0.24, 'triangle', 0.16, 0.2);
  }
}

export const soundEffects = new SoundEffects();
