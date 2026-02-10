// ─── audio.js ── Web Audio API synthesized retro sounds ──────────────────────
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.5;
    this.masterGain.connect(this.ctx.destination);
    this.initialized = true;
  }

  /** Ensure context is running (must be called from user gesture) */
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  // ─── Thump: simple low-frequency hit ────────────────────────────────────
  playThump() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.15);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.7, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    osc.connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  // ─── Shot: deep muffled BOOM ────────────────────────────────────────────
  playShot() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;

    // Low-frequency oscillator (bass thump)
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(80, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.15);

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(1.5, t); // Boosted volume
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    // Noise burst (high-freq crack)
    const noiseLen = 0.08;
    const noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * noiseLen, this.ctx.sampleRate);
    const noiseData = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseData.length * 0.2));
    }
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(1200, t);
    noiseFilter.frequency.exponentialRampToValueAtTime(200, t + 0.1);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(1.2, t); // Boosted volume
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    osc.connect(oscGain).connect(this.masterGain);
    noiseSrc.connect(noiseFilter).connect(noiseGain).connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.25);
    noiseSrc.start(t);
    noiseSrc.stop(t + noiseLen);
  }

  // ─── Mechanical Click: high pitched metallic click ──────────────────────
  playMechanicalClick() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2200, t);
    osc.frequency.exponentialRampToValueAtTime(3000, t + 0.05);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  // ─── Splat: mid-freq squish ─────────────────────────────────────────────
  playSplat() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;

    const len = 0.15;
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.exp(-i / (data.length * 0.15));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(550, t);
    bp.Q.setValueAtTime(2.5, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.7, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + len);

    src.connect(bp).connect(gain).connect(this.masterGain);
    src.start(t);
    src.stop(t + len);
  }

  // ─── Quack: short filtered saw + noise ──────────────────────────────────
  playQuack() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, t);
    osc.frequency.linearRampToValueAtTime(300, t + 0.15);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, t);
    filter.Q.value = 1.0;

    osc.connect(filter).connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  // ─── Cha-Ching: Cash Register Sound ─────────────────────────────────────
  playChaChing() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;

    // 1. High-pitched coins (sine waves)
    for (let i = 0; i < 5; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2000 + i * 500, t);
      osc.frequency.exponentialRampToValueAtTime(100, t + 0.5);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);

      osc.connect(gain).connect(this.masterGain);
      osc.start(t + i * 0.05); // Staggered arpeggio
      osc.stop(t + 0.6);
    }

    // 2. Register Drawer (Noise burst)
    const noise = this.ctx.createBufferSource();
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 1000;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.5, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);

    noise.connect(noiseFilter).connect(noiseGain).connect(this.masterGain);
    noise.start(t);
  }

  // ─── Win ding: high-pitched arcade coin-up ──────────────────────────────
  playWinDing() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1200, t);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2400, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.setValueAtTime(0.5, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

    osc1.connect(gain).connect(this.masterGain);
    osc2.connect(gain);

    osc1.start(t);
    osc1.stop(t + 0.45);
    osc2.start(t);
    osc2.stop(t + 0.45);
  }

  // ─── Shell clink: high metallic ping ────────────────────────────────────
  playShellClink() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3200, t);
    osc.frequency.exponentialRampToValueAtTime(2000, t + 0.08);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.6, t); // Boosted volume
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    osc.connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  // ─── Thud-click: low thump + click transient ───────────────────────────
  playThudClick() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;

    // Low thump
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.1);

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.6, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    // Click transient
    const clickLen = 0.02;
    const clickBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * clickLen, this.ctx.sampleRate);
    const clickData = clickBuf.getChannelData(0);
    for (let i = 0; i < clickData.length; i++) {
      clickData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clickData.length * 0.1));
    }
    const clickSrc = this.ctx.createBufferSource();
    clickSrc.buffer = clickBuf;

    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.5, t);

    osc.connect(oscGain).connect(this.masterGain);
    clickSrc.connect(clickGain).connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.2);
    clickSrc.start(t);
    clickSrc.stop(t + clickLen);
  }

  // ─── Water splash: white noise burst with LP sweep ─────────────────────
  playSplash() {
    if (!this.initialized) return;
    const t = this.ctx.currentTime;

    const len = 0.25;
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.3));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4000, t);
    lp.frequency.exponentialRampToValueAtTime(200, t + len);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + len);

    src.connect(lp).connect(gain).connect(this.masterGain);
    src.start(t);
    src.stop(t + len);
  }

  // ─── Background Music: Upbeat Retro Loop ──────────────────────────────
  startMusic() {
    if (!this.initialized || this.musicRunning) return;
    this.musicRunning = true;
    this.noteTime = this.ctx.currentTime + 0.1;
    this.beatCount = 0;
    this.scheduleNextNote();
  }

  scheduleNextNote() {
    if (!this.musicRunning) return;
    const secondsPerBeat = 0.083; // ~180 BPM (Fighting Pace)
    const lookahead = 0.1; // seconds

    while (this.noteTime < this.ctx.currentTime + lookahead) {
      this.playMusicNote(this.noteTime, this.beatCount);
      this.noteTime += secondsPerBeat;
      this.beatCount = (this.beatCount + 1) % 32; // 32 step loop
    }
    this.musicTimer = setTimeout(() => this.scheduleNextNote(), 25);
  }

  playMusicNote(t, beat) {
    // Aggressive Bass (Sawtooth, Phrygian: E, F, G, A, B, C, D, E)
    // Using simple E Phrygian pattern on E2 (82.41 Hz)
    if (beat % 2 === 0) { // 8th notes
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';

      // Pattern: E E F E G F E Bb (Phrygian flavor)
      // E2=82.41, F2=87.31, G2=98.00, Bb2=116.54
      const notes = [82.41, 82.41, 87.31, 82.41, 98.00, 87.31, 82.41, 116.54,
        82.41, 82.41, 87.31, 82.41, 123.47, 98.00, 116.54, 87.31]; // B2=123.47

      const idx = (beat / 2) % 16;
      osc.frequency.setValueAtTime(notes[idx], t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15); // Staccato

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, t);
      filter.frequency.exponentialRampToValueAtTime(100, t + 0.1);

      osc.connect(filter).connect(gain).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.18);
    }

    // Hi-hat (Fast 16ths)
    const noise = this.ctx.createBufferSource();
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.03, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buf;

    const gain = this.ctx.createGain();
    const isDownbeat = beat % 4 === 0;
    gain.gain.setValueAtTime(isDownbeat ? 0.08 : 0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 8000;

    noise.connect(filter).connect(gain).connect(this.masterGain);
    noise.start(t);

    // Snare (Backbeat: 8, 24)
    if (beat === 8 || beat === 24) {
      // Snap noise
      const sNoise = this.ctx.createBufferSource();
      const sBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
      const sData = sBuf.getChannelData(0);
      for (let i = 0; i < sData.length; i++) sData[i] = (Math.random() * 2 - 1);
      sNoise.buffer = sBuf;

      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.2, t);
      sGain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

      sNoise.connect(sGain).connect(this.masterGain);
      sNoise.start(t);
    }

    // Lead Synth (Occasional stabs)
    if (beat === 0 || beat === 12 || beat === 20) {
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      // E5 stabs
      osc.frequency.setValueAtTime(659.25, t);
      if (beat === 12) osc.frequency.setValueAtTime(783.99, t); // G5 

      const lGain = this.ctx.createGain();
      lGain.gain.setValueAtTime(0.08, t);
      lGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      osc.connect(lGain).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }
}
