// Cute procedural Web Audio SFX & Polar BGM (zero external audio files)
const AUDIO_PREF_KEY = "igloo_defense_audio_v1";

function loadAudioPrefs() {
  try {
    const raw = localStorage.getItem(AUDIO_PREF_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { sfxMuted: Boolean(p.sfxMuted), bgmMuted: Boolean(p.bgmMuted) };
    }
  } catch (_) {}
  return { sfxMuted: false, bgmMuted: false };
}

class SoundFX {
  constructor() {
    this.ctx = null;
    const prefs = loadAudioPrefs();
    this.muted = prefs.sfxMuted;
    this.bgmMuted = prefs.bgmMuted;
    this._noiseBuffer = null;
    this._bgmTimer = null;
    this._bgmStep = 0;
    this._bgmActive = false;
    this._feverActive = false;
    this._bossActive = false;
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this._clearBgmTimer();
          if (this.ctx && this.ctx.state === "running") {
            this.ctx.suspend().catch(() => {});
          }
        } else {
          if (this.ctx && this.ctx.state === "suspended" && (!this.muted || !this.bgmMuted)) {
            this.ctx.resume().catch(() => {});
          }
          if (this._bgmActive && !this.bgmMuted) {
            this._scheduleBgmLoop();
          }
        }
      });
    }
  }

  _persistPrefs() {
    try {
      localStorage.setItem(AUDIO_PREF_KEY, JSON.stringify({ sfxMuted: this.muted, bgmMuted: this.bgmMuted }));
    } catch (_) {}
  }

  _getNoiseBuffer() {
    if (!this.ctx) return null;
    if (!this._noiseBuffer) {
      const len = Math.floor(this.ctx.sampleRate * 0.8);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this._noiseBuffer = buf;
    }
    return this._noiseBuffer;
  }

  _noiseBurst(dur, freq, type = "bandpass", vol = 0.14, delay = 0, endFreq = null) {
    if (this.muted || !this.ctx) return;
    const buf = this._getNoiseBuffer();
    if (!buf) return;
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleSfx() {
    this.muted = !this.muted;
    this._persistPrefs();
    return this.muted;
  }

  toggleBgm() {
    this.bgmMuted = !this.bgmMuted;
    this._persistPrefs();
    if (this.bgmMuted) {
      this._clearBgmTimer();
    } else if (this._bgmActive) {
      this._scheduleBgmLoop();
    }
    return this.bgmMuted;
  }

  toggleMute() {
    return this.toggleSfx();
  }

  _clearBgmTimer() {
    if (this._bgmTimer) {
      clearInterval(this._bgmTimer);
      this._bgmTimer = null;
    }
  }

  _scheduleBgmLoop() {
    this._clearBgmTimer();
    if (!this._bgmActive || this.bgmMuted) return;
    // 32-step multi-bar Polar Adventure vs Boss Tension progression (with soft bass pulse)
    const adventureLead = [
      523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
      392.0, 440.0, 493.88, 587.33, 523.25, 0, 392.0, 0,
      440.0, 523.25, 659.25, 0, 587.33, 523.25, 440.0, 392.0,
      349.23, 440.0, 523.25, 659.25, 587.33, 493.88, 523.25, 0,
    ];
    const adventureBass = [
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      98.0, 0, 146.83, 0, 98.0, 0, 146.83, 0,
      110.0, 0, 164.81, 0, 110.0, 0, 164.81, 0,
      87.31, 0, 130.81, 0, 98.0, 0, 196.0, 0,
    ];
    const bossLead = [
      329.63, 0, 392.0, 493.88, 440.0, 392.0, 369.99, 329.63,
      293.66, 0, 369.99, 440.0, 392.0, 329.63, 293.66, 246.94,
      329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0,
      349.23, 440.0, 523.25, 493.88, 440.0, 392.0, 369.99, 0,
    ];
    const bossBass = [
      82.41, 82.41, 123.47, 0, 82.41, 82.41, 123.47, 0,
      73.42, 73.42, 110.0, 0, 73.42, 73.42, 123.47, 0,
      82.41, 82.41, 123.47, 0, 98.0, 98.0, 146.83, 0,
      87.31, 87.31, 110.0, 0, 123.47, 0, 98.0, 0,
    ];
    const intervalMs = this._feverActive ? 165 : this._bossActive ? 190 : 215;
    this._bgmTimer = setInterval(() => {
      if (!this._bgmActive || this.bgmMuted || !this.ctx || this.ctx.state !== "running") return;
      const step = this._bgmStep % 32;
      this._bgmStep++;
      const pitchShift = this._feverActive ? 1.0595 : 1.0;
      const leadArr = this._bossActive ? bossLead : adventureLead;
      const bassArr = this._bossActive ? bossBass : adventureBass;
      const leadFreq = leadArr[step];
      const bassFreq = bassArr[step];
      const now = this.ctx.currentTime;

      if (leadFreq > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = this._feverActive || this._bossActive ? "triangle" : "sine";
        osc.frequency.setValueAtTime(leadFreq * pitchShift, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(this._feverActive ? 0.032 : 0.024, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
      }
      if (bassFreq > 0) {
        const bOsc = this.ctx.createOscillator();
        const bFilter = this.ctx.createBiquadFilter();
        const bGain = this.ctx.createGain();
        bOsc.type = "triangle";
        bOsc.frequency.setValueAtTime(bassFreq * pitchShift, now);
        bFilter.type = "lowpass";
        bFilter.frequency.setValueAtTime(360, now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(this._bossActive ? 0.03 : 0.02, now + 0.014);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        bOsc.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(this.ctx.destination);
        bOsc.start(now);
        bOsc.stop(now + 0.22);
      }
    }, intervalMs);
  }

  startBgm() {
    this._bgmActive = true;
    this.unlock();
    if (!this.bgmMuted) this._scheduleBgmLoop();
  }

  stopBgm() {
    this._bgmActive = false;
    this._feverActive = false;
    this._bossActive = false;
    this._clearBgmTimer();
  }

  setFever(active) {
    const next = Boolean(active);
    if (this._feverActive === next) return;
    this._feverActive = next;
    if (this._bgmActive && !this.bgmMuted) {
      this._scheduleBgmLoop();
    }
  }

  setBossTheme(active) {
    const next = Boolean(active);
    if (this._bossActive === next) return;
    this._bossActive = next;
    if (this._bgmActive && !this.bgmMuted) {
      this._scheduleBgmLoop();
    }
  }

  tacticalDrop() {
    if (this.muted || !this.ctx) return;
    this._noiseBurst(0.12, 1600, "bandpass", 0.14, 0, 520);
    this._tone(190, 68, 0.16, "triangle", 0.16, 0.03);
    this._tone(660, 990, 0.12, "sine", 0.1, 0.06);
  }

  feverStart() {
    if (this.muted || !this.ctx) return;
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      this._tone(f, f * 1.03, 0.16, "triangle", 0.12, i * 0.055);
    });
  }

  iceFall() {
    if (this.muted || !this.ctx) return;
    this._tone(280, 62, 0.28, "triangle", 0.14);
    this._noiseBurst(0.2, 2200, "highpass", 0.13, 0.02, 700);
  }

  _tone(freq, endFreq, dur, type = "sine", vol = 0.12, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  spawn() {
    this._tone(420, 640, 0.09, "triangle", 0.08);
  }

  hit() {
    this._tone(210, 110, 0.07, "sine", 0.07);
  }

  snowball() {
    this._tone(520, 340, 0.08, "sine", 0.06);
  }

  spear() {
    this._tone(880, 1320, 0.1, "triangle", 0.07);
  }

  ko() {
    this._tone(520, 780, 0.11, "sine", 0.08);
  }

  upgrade() {
    this._tone(523, 523, 0.08, "triangle", 0.1, 0);
    this._tone(659, 659, 0.08, "triangle", 0.1, 0.07);
    this._tone(784, 880, 0.14, "triangle", 0.11, 0.14);
  }

  unlockUnit() {
    [523, 659, 784, 1046].forEach((f, i) => {
      this._tone(f, f * 1.02, 0.12, "triangle", 0.12, i * 0.08);
    });
  }

  blizzard() {
    this._tone(900, 320, 0.42, "sine", 0.12);
    this._tone(680, 260, 0.45, "triangle", 0.08, 0.06);
  }

  rush() {
    this._tone(392, 523, 0.12, "triangle", 0.12, 0);
    this._tone(523, 659, 0.12, "triangle", 0.12, 0.1);
    this._tone(659, 784, 0.22, "triangle", 0.14, 0.2);
  }

  iglooHit() {
    this._tone(150, 75, 0.14, "square", 0.08);
  }

  stageClear() {
    [523, 659, 784, 1046].forEach((f, i) => {
      this._tone(f, f, 0.14, "triangle", 0.11, i * 0.09);
    });
  }

  gameOver() {
    [392, 349, 311, 261].forEach((f, i) => {
      this._tone(f, f * 0.96, 0.18, "sine", 0.11, i * 0.13);
    });
  }

  bossWindup() {
    if (this.muted || !this.ctx) return;
    this._tone(220, 520, 0.34, "triangle", 0.1);
    this._tone(330, 660, 0.34, "sine", 0.06, 0.04);
  }

  bossBreak() {
    if (this.muted || !this.ctx) return;
    this._noiseBurst(0.24, 3000, "highpass", 0.22, 0, 920);
    [1318, 1760, 2093, 2637].forEach((f, idx) => {
      this._tone(f, f * 0.84, 0.16, "triangle", 0.11, idx * 0.028);
    });
    this._tone(180, 38, 0.42, "sine", 0.26, 0.02);
    this._tone(523, 784, 0.18, "triangle", 0.1, 0.14);
  }

  bossSkill(fxKind) {
    if (this.muted || !this.ctx) return;
    switch (fxKind) {
      case "bowling":
      case "quake":
      case "wall":
        // Heavy earth/fortress impact sub-drop + lowpass rumble
        this._tone(135, 36, 0.42, "triangle", 0.22);
        this._tone(90, 32, 0.48, "sine", 0.2, 0.03);
        this._noiseBurst(0.38, 420, "lowpass", 0.18, 0, 90);
        break;
      case "claw":
      case "dash":
      case "zigzag":
      case "phantom":
        // Rapid multi-slash / sonic boom sweeps
        this._noiseBurst(0.14, 2400, "bandpass", 0.15, 0, 600);
        this._noiseBurst(0.14, 2900, "bandpass", 0.15, 0.09, 700);
        this._tone(780, 240, 0.18, "sawtooth", 0.08, 0.05);
        if (fxKind === "phantom" || fxKind === "dash") {
          this._tone(160, 55, 0.28, "triangle", 0.16, 0.14);
        }
        break;
      case "beam":
      case "fan":
        // Pressurized hydro cannon / dart volley
        this._tone(480, 960, 0.16, "sawtooth", 0.09);
        this._noiseBurst(0.45, 1100, "bandpass", 0.16, 0.05, 420);
        this._tone(320, 140, 0.35, "sine", 0.14, 0.08);
        break;
      case "lightning":
        // Crackling lightning strike x3 + thunder
        [0, 0.1, 0.2].forEach((d) => {
          this._noiseBurst(0.16, 3600, "highpass", 0.18, d, 900);
          this._tone(980, 180, 0.16, "sawtooth", 0.09, d);
        });
        this._tone(110, 38, 0.46, "sine", 0.2, 0.12);
        break;
      case "icespike":
      case "frostspike":
      case "iceberg":
      case "boulder":
      case "shuriken":
        // Crystal shatter chimes + heavy glacier slam
        [1046, 1318, 1568, 2093].forEach((f, idx) => {
          this._tone(f, f * 0.9, 0.16, "triangle", 0.09, idx * 0.05);
        });
        this._tone(145, 42, 0.38, "triangle", 0.2, 0.12);
        this._noiseBurst(0.28, 1800, "bandpass", 0.14, 0.1, 450);
        break;
      case "tornado":
        // Swirling blizzard wind vortex
        this._noiseBurst(0.65, 480, "bandpass", 0.2, 0, 1450);
        this._tone(260, 580, 0.55, "sine", 0.08, 0.05);
        break;
      case "rune":
      case "aurora":
      default:
        // Mystical chord swell -> celestial meteor burst
        [523, 659, 784, 1046].forEach((f, idx) => {
          this._tone(f, f * 1.05, 0.28, "sine", 0.08, idx * 0.03);
        });
        this._tone(150, 38, 0.48, "triangle", 0.22, 0.18);
        this._noiseBurst(0.4, 900, "lowpass", 0.16, 0.18, 180);
        break;
    }
  }
}

export const sfx = new SoundFX();
