// audio.js — one job: every sound the game makes, synthesised with WebAudio.
// No audio files, no network. Music is a quiet sequenced loop; SFX are short
// oscillator/noise bursts. Created lazily on the first player gesture.
const MUSIC_BPM = 96;
const BEAT = 60 / MUSIC_BPM;
// A-minor sea shanty-ish loop: bass roots + a sparse pentatonic pluck line.
const BASS_LINE = [110.0, 0, 130.81, 0, 98.0, 0, 146.83, 0, 110.0, 0, 130.81, 0, 164.81, 0, 146.83, 0];
const PLUCK_LINE = [440.0, 0, 523.25, 659.25, 0, 523.25, 0, 392.0, 440.0, 0, 587.33, 0, 659.25, 523.25, 0, 0];

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.muted = false;
    this._musicTimer = null;
    this._step = 0;
    this._nextStepTime = 0;
  }

  // Call from any real user gesture (click / key). Safe to call repeatedly.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.master);
      this._startMusic();
    } catch (err) {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
  }

  _tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  _noise(dur, vol, filterFreq, when = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  shoot() {
    this._tone(880, 0.09, 'square', 0.10, 0, 320);
  }

  enemyPop(combo) {
    const base = 300 + Math.min(combo, 8) * 40;
    this._tone(base, 0.12, 'triangle', 0.16, 0, base * 2.2);
    this._noise(0.08, 0.10, 2400);
  }

  brutePop() {
    this._noise(0.35, 0.28, 900);
    this._tone(90, 0.3, 'sawtooth', 0.18, 0, 45);
  }

  hurt() {
    this._tone(160, 0.35, 'sawtooth', 0.25, 0, 55);
    this._noise(0.25, 0.22, 700);
  }

  flameLost() {
    this._tone(392, 0.5, 'sine', 0.2, 0, 98);
    this._tone(196, 0.6, 'triangle', 0.18, 0.12, 65);
  }

  powerUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone(f, 0.16, 'sine', 0.16, i * 0.07));
  }

  nearMiss() {
    this._tone(1567.98, 0.08, 'sine', 0.10);
  }

  waveHorn() {
    this._tone(220, 0.5, 'triangle', 0.18, 0, 330);
    this._tone(330, 0.5, 'triangle', 0.12, 0.08, 440);
  }

  gameOver() {
    [392, 311.13, 261.63, 196].forEach((f, i) => this._tone(f, 0.5, 'triangle', 0.18, i * 0.22));
  }

  dawn() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this._tone(f, 0.7, 'sine', 0.15, i * 0.12));
  }

  click() {
    this._tone(660, 0.06, 'sine', 0.12);
  }

  _startMusic() {
    if (this._musicTimer !== null || !this.ctx) return;
    this._nextStepTime = this.ctx.currentTime + 0.1;
    this._musicTimer = window.setInterval(() => this._scheduleMusic(), 90);
  }

  _scheduleMusic() {
    if (!this.ctx) return;
    while (this._nextStepTime < this.ctx.currentTime + 0.35) {
      const step = this._step % 16;
      const when = Math.max(0, this._nextStepTime - this.ctx.currentTime);
      const bass = BASS_LINE[step];
      if (bass > 0) this._musicTone(bass, BEAT * 0.9, 'triangle', 0.5, when);
      const pluck = PLUCK_LINE[step];
      if (pluck > 0) this._musicTone(pluck, BEAT * 0.45, 'sine', 0.22, when);
      this._step++;
      this._nextStepTime += BEAT / 2;
    }
  }

  _musicTone(freq, dur, type, vol, when) {
    if (!this.ctx || !this.musicGain) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
}
