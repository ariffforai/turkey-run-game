// Gobble's Great Escape — all sound is synthesised with WebAudio.
// No audio files: every gobble, thud and jingle is an oscillator envelope,
// so the game ships zero assets and plays with the network off.

export class SoundFX {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  unlock() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type, volume, when = 0, slideTo = null) {
    if (this.muted || !this.context) return;
    const start = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  // The turkey's signature: two quick low honks.
  gobble() {
    this.tone(320, 0.09, 'square', 0.16, 0, 190);
    this.tone(300, 0.11, 'square', 0.16, 0.1, 170);
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.2, 0, 620);
  }

  land() {
    this.tone(140, 0.07, 'triangle', 0.12, 0, 90);
  }

  cornPickup() {
    this.tone(880, 0.08, 'sine', 0.18);
    this.tone(1320, 0.12, 'sine', 0.18, 0.07);
  }

  knifeWhoosh() {
    this.tone(1400, 0.18, 'sawtooth', 0.07, 0, 300);
  }

  ovenSizzle() {
    this.tone(220, 0.25, 'sawtooth', 0.09, 0, 110);
    this.tone(440, 0.2, 'square', 0.04, 0.02, 220);
  }

  spotted() {
    this.tone(660, 0.1, 'square', 0.18);
    this.tone(660, 0.1, 'square', 0.18, 0.13);
    this.tone(990, 0.18, 'square', 0.2, 0.26);
  }

  hit() {
    this.tone(200, 0.22, 'sawtooth', 0.22, 0, 60);
    this.tone(90, 0.3, 'square', 0.18, 0.02, 45);
  }

  caught() {
    const notes = [392, 370, 349, 311];
    notes.forEach((freq, i) => this.tone(freq, 0.28, 'triangle', 0.2, i * 0.22));
  }

  escapedFanfare() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((freq, i) => this.tone(freq, 0.22, 'triangle', 0.2, i * 0.16));
    this.gobble();
  }

  hideRustle() {
    this.tone(900, 0.12, 'triangle', 0.05, 0, 500);
    this.tone(700, 0.12, 'triangle', 0.05, 0.08, 420);
  }

  // A lazy banjo-ish pluck loop: one bar, low volume, only while running.
  startMusic() {
    if (!this.context || this.musicTimer) return;
    const bass = [131, 131, 165, 196, 131, 165, 196, 220];
    const pluck = [392, 494, 587, 494, 392, 330, 392, 494];
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.context) return;
      const step = this.musicStep % 8;
      this.tone(bass[step], 0.24, 'triangle', 0.07);
      this.tone(pluck[step], 0.14, 'square', 0.035);
      this.musicStep += 1;
    }, 210);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
