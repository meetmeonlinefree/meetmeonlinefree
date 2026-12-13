// Procedural Web Audio API driving soundscape + English Web Speech pronunciation

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.voiceEnabled = true;
    this.speechRate = 0.95;
    this.started = false;
    this.englishVoice = null;

    this.initVoices();
  }

  initVoices() {
    if (!('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      // Prefer natural high-quality English voices
      this.englishVoice =
        voices.find((v) => /en-US/i.test(v.lang) && /Google|Natural|Samantha|Aria|Jenny/i.test(v.name)) ||
        voices.find((v) => /en-GB/i.test(v.lang) && /Google|Natural|Daniel/i.test(v.name)) ||
        voices.find((v) => /^en[-_]/i.test(v.lang)) ||
        voices[0];
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  start() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.45;
    this.masterGain.connect(this.ctx.destination);

    // 1. Silky electric drive motor hum (two gentle detuned sine/triangle oscillators)
    this.motorOsc1 = this.ctx.createOscillator();
    this.motorOsc2 = this.ctx.createOscillator();
    this.motorOsc1.type = 'sine';
    this.motorOsc2.type = 'triangle';
    this.motorOsc1.frequency.value = 85;
    this.motorOsc2.frequency.value = 170;

    this.motorFilter = this.ctx.createBiquadFilter();
    this.motorFilter.type = 'lowpass';
    this.motorFilter.frequency.value = 340;

    this.motorGain = this.ctx.createGain();
    this.motorGain.gain.value = 0.02;

    this.motorOsc1.connect(this.motorFilter);
    this.motorOsc2.connect(this.motorFilter);
    this.motorFilter.connect(this.motorGain);
    this.motorGain.connect(this.masterGain);

    this.motorOsc1.start();
    this.motorOsc2.start();

    // 2. Ambient wind & asphalt tire roll (looped noise buffer)
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink-ish smoothing
      data[i] = (lastOut + 0.06 * white) / 1.06;
      lastOut = data[i];
    }

    this.windSource = this.ctx.createBufferSource();
    this.windSource.buffer = noiseBuffer;
    this.windSource.loop = true;

    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 320;
    this.windFilter.Q.value = 0.65;

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.04;

    this.windSource.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    this.windSource.start();

    this.started = true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, this.ctx.currentTime, 0.06);
    }
  }

  setVoiceEnabled(enabled) {
    this.voiceEnabled = enabled;
    if (!enabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  setSpeechRate(rate) {
    this.speechRate = rate;
  }

  updateDrivingSound(speedMs, isBoosting, offRoadAmount) {
    if (!this.started || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const normSpeed = Math.min(1.4, Math.abs(speedMs) / 34);

    // Electric motor whine rises smoothly with speed & boost
    const baseFreq = 68 + normSpeed * 185 + (isBoosting ? 55 : 0);
    this.motorOsc1.frequency.setTargetAtTime(baseFreq, now, 0.08);
    this.motorOsc2.frequency.setTargetAtTime(baseFreq * 2.01, now, 0.08);
    this.motorFilter.frequency.setTargetAtTime(220 + normSpeed * 560, now, 0.08);
    this.motorGain.gain.setTargetAtTime(0.025 + normSpeed * 0.065 + (isBoosting ? 0.03 : 0), now, 0.08);

    // Wind + road texture rush
    const windVol = 0.03 + normSpeed * normSpeed * 0.14 + offRoadAmount * 0.12;
    this.windFilter.frequency.setTargetAtTime(240 + normSpeed * 540 + offRoadAmount * 220, now, 0.1);
    this.windGain.gain.setTargetAtTime(windVol, now, 0.1);
  }

  // Pleasant harmonic zen chime on correct lane (rises gently with streak!)
  playSuccessChime(streak = 1) {
    if (!this.started || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const root = pentatonic[Math.min(streak - 1, pentatonic.length - 1)];
    const freqs = [root, root * 1.25, root * 1.5];

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.055 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.62);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.65);
    });
  }

  // Soft muted warm interval on wrong lane (never jarring!)
  playSoftMiss() {
    if (!this.started || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [293.66, 261.63].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.36);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.4);
    });
  }

  speakEnglish(text, force = false) {
    if ((!this.voiceEnabled && !force) || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      if (this.englishVoice) utter.voice = this.englishVoice;
      utter.rate = this.speechRate;
      utter.pitch = 1.0;
      utter.volume = this.muted && !force ? 0.3 : 0.95;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on restricted browsers
    }
  }
}
