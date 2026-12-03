// Self-contained Web Audio API synthesizer for soft music-box Happy Birthday loop,
// smooth background fade-out/fade-in, and brighter celebratory cake song + bell chimes.

export const CAKE_LYRICS = [
  'Happy birthday to you',
  'Happy birthday to you',
  'Happy birthday, dear Ayesha',
  'Happy birthday to you',
] as const;

class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private bgGainNode: GainNode | null = null;
  private specialGainNode: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private musicEnabled = true;
  private sfxEnabled = true;

  private musicTimer: number | null = null;
  private stepIndex = 0;
  private isPlayingMusic = false;
  private isSpecialPlaying = false;
  private specialTimers: number[] = [];
  private duckRestoreTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.bgGainNode = this.ctx.createGain();
        this.bgGainNode.gain.setValueAtTime(1, this.ctx.currentTime);
        this.bgGainNode.connect(this.ctx.destination);

        this.specialGainNode = this.ctx.createGain();
        this.specialGainNode.gain.setValueAtTime(1, this.ctx.currentTime);
        this.specialGainNode.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      if (!this.isSpecialPlaying) {
        const ctx = this.ensureContext();
        if (ctx && this.bgGainNode) {
          this.bgGainNode.gain.cancelScheduledValues(ctx.currentTime);
          this.bgGainNode.gain.setValueAtTime(1, ctx.currentTime);
        }
        this.startMusic();
      }
    } else {
      this.stopMusic();
      this.stopSpecialCakeSong();
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public getMusicEnabled() {
    return this.musicEnabled;
  }

  public getSfxEnabled() {
    return this.sfxEnabled;
  }

  public unlockAndStartIfEnabled() {
    if (!this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (this.musicEnabled && !this.isPlayingMusic && !this.isSpecialPlaying) {
            this.startMusic();
          }
        })
        .catch(() => {});
    } else if (!this.isPlayingMusic && !this.isSpecialPlaying) {
      this.startMusic();
    }
  }

  // Soft, slow "Happy Birthday" melody in sweet music-box style (F major)
  private slowBackgroundNotes: Array<{ freq: number; bass?: number; dur: number }> = [
    // Phrase 1: "Happy birthday to you"
    { freq: 523.25, bass: 174.61, dur: 0.46 },
    { freq: 523.25, dur: 0.3 },
    { freq: 587.33, bass: 174.61, dur: 0.72 },
    { freq: 523.25, dur: 0.72 },
    { freq: 698.46, bass: 174.61, dur: 0.72 },
    { freq: 659.25, bass: 130.81, dur: 1.32 },

    // Phrase 2: "Happy birthday to you"
    { freq: 523.25, bass: 130.81, dur: 0.46 },
    { freq: 523.25, dur: 0.3 },
    { freq: 587.33, bass: 130.81, dur: 0.72 },
    { freq: 523.25, dur: 0.72 },
    { freq: 783.99, bass: 196.0, dur: 0.72 },
    { freq: 698.46, bass: 174.61, dur: 1.32 },

    // Phrase 3: "Happy birthday, dear Ayesha"
    { freq: 523.25, bass: 174.61, dur: 0.46 },
    { freq: 523.25, dur: 0.3 },
    { freq: 1046.5, bass: 174.61, dur: 0.72 },
    { freq: 880.0, dur: 0.72 },
    { freq: 698.46, bass: 233.08, dur: 0.72 },
    { freq: 659.25, dur: 0.72 },
    { freq: 587.33, bass: 233.08, dur: 1.32 },

    // Phrase 4: "Happy birthday to you"
    { freq: 932.33, bass: 233.08, dur: 0.46 },
    { freq: 932.33, dur: 0.3 },
    { freq: 880.0, bass: 174.61, dur: 0.72 },
    { freq: 698.46, dur: 0.72 },
    { freq: 783.99, bass: 130.81, dur: 0.72 },
    { freq: 698.46, bass: 174.61, dur: 1.55 },

    // Gentle breath before looping seamlessly
    { freq: 0, dur: 0.85 },
  ];

  public startMusic() {
    if (!this.musicEnabled || this.isPlayingMusic || this.isSpecialPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.bgGainNode) {
      const now = ctx.currentTime;
      this.bgGainNode.gain.cancelScheduledValues(now);
      this.bgGainNode.gain.setValueAtTime(Math.max(0.001, this.bgGainNode.gain.value), now);
      this.bgGainNode.gain.linearRampToValueAtTime(1, now + 0.8);
    }

    this.isPlayingMusic = true;

    const scheduleNext = () => {
      if (!this.isPlayingMusic || !this.musicEnabled || this.isSpecialPlaying) return;
      const note = this.slowBackgroundNotes[this.stepIndex % this.slowBackgroundNotes.length];
      this.stepIndex++;

      if (note.freq > 0 && this.bgGainNode) {
        // Sweet music-box style: sine core + delicate triangle harmonic
        this.playToneToNode(note.freq, 0.036, note.dur * 1.55, 'sine', this.bgGainNode);
        this.playToneToNode(note.freq * 2, 0.009, note.dur * 0.9, 'triangle', this.bgGainNode);
      }
      if (note.bass && this.bgGainNode) {
        this.playToneToNode(note.bass, 0.02, note.dur * 2.0, 'sine', this.bgGainNode);
      }

      this.musicTimer = window.setTimeout(scheduleNext, note.dur * 1000);
    };

    scheduleNext();
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playToneToNode(
    freq: number,
    volume: number,
    duration: number,
    type: OscillatorType,
    target: AudioNode
  ) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Gentle music-box attack and smooth exponential decay
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + duration + 0.06);
  }

  private playMusicBoxTone(freq: number, volume: number, duration: number, type: OscillatorType = 'sine') {
    const ctx = this.ctx;
    if (!ctx) return;
    this.playToneToNode(freq, volume, duration, type, ctx.destination);
  }

  public playChime() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const freqs = [659.25, 880, 1046.5];
    freqs.forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.02, 0.28, 'sine'), idx * 55);
    });
  }

  public playSparkle() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const freqs = [987.77, 1318.51];
    freqs.forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.015, 0.2, 'sine'), idx * 45);
    });
  }

  public playPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playMusicBoxTone(660, 0.014, 0.12, 'sine');
  }

  public playMeow() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.3);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.036, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  public playCandleLight() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playMusicBoxTone(740, 0.018, 0.22, 'sine');
    window.setTimeout(() => this.playMusicBoxTone(1108.73, 0.012, 0.24, 'sine'), 45);
  }

  public playFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.025, 0.45, 'sine'), idx * 80);
    });
  }

  public stopSpecialCakeSong() {
    this.specialTimers.forEach((id) => window.clearTimeout(id));
    this.specialTimers = [];
    this.isSpecialPlaying = false;
  }

  /**
   * Fades out background music, plays the brighter celebratory "Happy Birthday, Ayesha"
   * music-box + soft bell arrangement while syncing the 4 lyric lines at the top of the screen,
   * then fades lyrics away and fades the soft background music back in.
   */
  public playSpecialCakeSong(
    onLyricIndex: (index: number | null) => void,
    onFinished?: () => void
  ) {
    const ctx = this.ensureContext();
    this.stopSpecialCakeSong();
    this.isSpecialPlaying = true;

    // 1. Smoothly fade out the soft background music over 0.8s
    if (ctx && this.bgGainNode) {
      const now = ctx.currentTime;
      this.bgGainNode.gain.cancelScheduledValues(now);
      this.bgGainNode.gain.setValueAtTime(this.bgGainNode.gain.value, now);
      this.bgGainNode.gain.linearRampToValueAtTime(0.0001, now + 0.8);
    }
    const stopBgTimer = window.setTimeout(() => {
      this.stopMusic();
    }, 820);
    this.specialTimers.push(stopBgTimer);

    // 2. Brighter celebratory Happy Birthday melody (G major music-box + soft bell overtone)
    // Starting at offset 900ms right after background fade-out completes
    const startOffset = 900;
    const notes: Array<{
      freq: number;
      harmony?: number;
      bass?: number;
      delayMs: number;
      dur: number;
      lyricLine?: number;
    }> = [
      // Line 0: "Happy birthday to you"
      { freq: 587.33, bass: 196.0, delayMs: 0, dur: 0.36, lyricLine: 0 }, // D5
      { freq: 587.33, delayMs: 360, dur: 0.25 },
      { freq: 659.25, harmony: 493.88, bass: 196.0, delayMs: 620, dur: 0.56 }, // E5
      { freq: 587.33, harmony: 493.88, delayMs: 1180, dur: 0.56 }, // D5
      { freq: 783.99, harmony: 587.33, bass: 196.0, delayMs: 1740, dur: 0.56 }, // G5
      { freq: 739.99, harmony: 587.33, bass: 146.83, delayMs: 2300, dur: 1.05 }, // F#5

      // Line 1: "Happy birthday to you"
      { freq: 587.33, bass: 146.83, delayMs: 3450, dur: 0.36, lyricLine: 1 }, // D5
      { freq: 587.33, delayMs: 3810, dur: 0.25 },
      { freq: 659.25, harmony: 523.25, bass: 146.83, delayMs: 4070, dur: 0.56 }, // E5
      { freq: 587.33, harmony: 493.88, delayMs: 4630, dur: 0.56 }, // D5
      { freq: 880.0, harmony: 659.25, bass: 220.0, delayMs: 5190, dur: 0.56 }, // A5
      { freq: 783.99, harmony: 587.33, bass: 196.0, delayMs: 5750, dur: 1.05 }, // G5

      // Line 2: "Happy birthday, dear Ayesha"
      { freq: 587.33, bass: 196.0, delayMs: 6900, dur: 0.36, lyricLine: 2 }, // D5
      { freq: 587.33, delayMs: 7260, dur: 0.25 },
      { freq: 1174.66, harmony: 783.99, bass: 196.0, delayMs: 7520, dur: 0.58 }, // D6
      { freq: 987.77, harmony: 783.99, delayMs: 8100, dur: 0.58 }, // B5
      { freq: 783.99, harmony: 587.33, bass: 261.63, delayMs: 8680, dur: 0.58 }, // G5
      { freq: 739.99, harmony: 587.33, delayMs: 9260, dur: 0.58 }, // F#5
      { freq: 659.25, harmony: 523.25, bass: 261.63, delayMs: 9840, dur: 1.1 }, // E5

      // Line 3: "Happy birthday to you"
      { freq: 1046.5, bass: 261.63, delayMs: 11050, dur: 0.36, lyricLine: 3 }, // C6
      { freq: 1046.5, delayMs: 11410, dur: 0.25 },
      { freq: 987.77, harmony: 783.99, bass: 196.0, delayMs: 11670, dur: 0.58 }, // B5
      { freq: 783.99, harmony: 587.33, delayMs: 12250, dur: 0.58 }, // G5
      { freq: 880.0, harmony: 659.25, bass: 146.83, delayMs: 12830, dur: 0.58 }, // A5
      { freq: 783.99, harmony: 587.33, bass: 196.0, delayMs: 13410, dur: 1.45 }, // G5
    ];

    notes.forEach((n) => {
      const tId = window.setTimeout(() => {
        if (n.lyricLine !== undefined) {
          onLyricIndex(n.lyricLine);
        }
        if (ctx && this.specialGainNode && (this.musicEnabled || this.sfxEnabled)) {
          // Brighter music-box + soft bell chime combination
          this.playToneToNode(n.freq, 0.055, n.dur * 1.55, 'sine', this.specialGainNode);
          this.playToneToNode(n.freq, 0.02, n.dur * 1.1, 'triangle', this.specialGainNode);
          // Soft crystal bell overtone (2x & 3x subtle shimmer)
          this.playToneToNode(n.freq * 2, 0.014, n.dur * 0.9, 'sine', this.specialGainNode);
          if (n.harmony) {
            this.playToneToNode(n.harmony, 0.026, n.dur * 1.5, 'sine', this.specialGainNode);
          }
          if (n.bass) {
            this.playToneToNode(n.bass, 0.028, n.dur * 1.9, 'sine', this.specialGainNode);
          }
        }
      }, startOffset + n.delayMs);
      this.specialTimers.push(tId);
    });

    // 3. After song finishes (~15.3s), fade lyrics away and fade soft background music back in
    const finishTimer = window.setTimeout(() => {
      onLyricIndex(null);
      this.isSpecialPlaying = false;
      if (this.musicEnabled) {
        this.stepIndex = 0;
        this.startMusic();
      }
      onFinished?.();
    }, startOffset + 15100);
    this.specialTimers.push(finishTimer);
  }

  public prepareFromUserGesture() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = ctx.sampleRate; // 1 second reusable white noise buffer
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Gently lowers the background music volume during the finale fireworks show
   * and smoothly restores it afterward.
   */
  public duckBackgroundMusic(durationMs = 7200) {
    const ctx = this.ensureContext();
    if (!ctx || !this.bgGainNode) return;

    if (this.duckRestoreTimer !== null) {
      window.clearTimeout(this.duckRestoreTimer);
      this.duckRestoreTimer = null;
    }

    if (this.musicEnabled && !this.isSpecialPlaying) {
      const now = ctx.currentTime;
      this.bgGainNode.gain.cancelScheduledValues(now);
      this.bgGainNode.gain.setValueAtTime(Math.max(0.001, this.bgGainNode.gain.value), now);
      this.bgGainNode.gain.linearRampToValueAtTime(0.42, now + 0.5);
    }

    this.duckRestoreTimer = window.setTimeout(() => {
      this.restoreBackgroundMusic();
    }, durationMs);
  }

  public restoreBackgroundMusic() {
    if (this.duckRestoreTimer !== null) {
      window.clearTimeout(this.duckRestoreTimer);
      this.duckRestoreTimer = null;
    }
    const ctx = this.ctx;
    if (!ctx || !this.bgGainNode) return;
    if (this.musicEnabled && !this.isSpecialPlaying) {
      const now = ctx.currentTime;
      this.bgGainNode.gain.cancelScheduledValues(now);
      this.bgGainNode.gain.setValueAtTime(Math.max(0.001, this.bgGainNode.gain.value), now);
      this.bgGainNode.gain.linearRampToValueAtTime(1, now + 1.2);
    }
  }

  /**
   * Soft rising "whoosh" sound when a firework rocket launches.
   */
  public playFireworkWhoosh() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = 0.42;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.8, now);
    filter.frequency.setValueAtTime(340 + Math.random() * 120, now);
    filter.frequency.exponentialRampToValueAtTime(1450 + Math.random() * 350, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now, Math.random() * 0.4, dur + 0.02);
  }

  /**
   * Gentle "pop" and soft sparkling crackle when a firework bursts.
   */
  public playFireworkBurst() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Soft rounded pop
    const osc = ctx.createOscillator();
    const popGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175 + Math.random() * 45, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.12);

    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.linearRampToValueAtTime(0.042, now + 0.012);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(popGain);
    popGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    // 2. Gentle airy puff + delicate crackle sparks
    const noiseBuf = this.getNoiseBuffer(ctx);
    const puff = ctx.createBufferSource();
    puff.buffer = noiseBuf;
    const puffFilter = ctx.createBiquadFilter();
    puffFilter.type = 'lowpass';
    puffFilter.frequency.setValueAtTime(950, now);
    puffFilter.frequency.exponentialRampToValueAtTime(260, now + 0.18);

    const puffGain = ctx.createGain();
    puffGain.gain.setValueAtTime(0.0001, now);
    puffGain.gain.linearRampToValueAtTime(0.024, now + 0.015);
    puffGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    puff.connect(puffFilter);
    puffFilter.connect(puffGain);
    puffGain.connect(ctx.destination);
    puff.start(now, Math.random() * 0.5, 0.22);

    // 3. Tiny sparkling crackles staggered gently
    const crackleCount = 4;
    for (let i = 0; i < crackleCount; i++) {
      const offset = 0.045 + i * 0.048 + Math.random() * 0.03;
      const t = now + offset;
      const crk = ctx.createBufferSource();
      crk.buffer = noiseBuf;

      const crkFilter = ctx.createBiquadFilter();
      crkFilter.type = 'bandpass';
      crkFilter.Q.setValueAtTime(2.6, t);
      crkFilter.frequency.setValueAtTime(2800 + Math.random() * 2400, t);

      const crkGain = ctx.createGain();
      crkGain.gain.setValueAtTime(0.0001, t);
      crkGain.gain.linearRampToValueAtTime(0.016, t + 0.006);
      crkGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);

      crk.connect(crkFilter);
      crkFilter.connect(crkGain);
      crkGain.connect(ctx.destination);
      crk.start(t, Math.random() * 0.6, 0.055);
    }
  }

  /**
   * Soft celebratory firework "pop" + gentle sparkle shimmer for Level 4 butterfly catches.
   */
  public playButterflyFireworkPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Gentle rounded firework pop
    const osc = ctx.createOscillator();
    const popGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220 + Math.random() * 50, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.11);

    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.linearRampToValueAtTime(0.034, now + 0.01);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(popGain);
    popGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);

    // Tiny soft sparkle puff
    const noiseBuf = this.getNoiseBuffer(ctx);
    const puff = ctx.createBufferSource();
    puff.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.2, now);
    filter.frequency.setValueAtTime(2400 + Math.random() * 1400, now);

    const puffGain = ctx.createGain();
    puffGain.gain.setValueAtTime(0.0001, now);
    puffGain.gain.linearRampToValueAtTime(0.016, now + 0.012);
    puffGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    puff.connect(filter);
    filter.connect(puffGain);
    puffGain.connect(ctx.destination);
    puff.start(now, Math.random() * 0.5, 0.12);
  }

  public playTypeTick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playMusicBoxTone(1200 + Math.random() * 200, 0.008, 0.03, 'sine');
  }

  /**
   * Soft crystalline mechanical unlock "click" when hovering or tapping the golden key.
   */
  public playLockClick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Gentle metallic latch click
    const osc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);

    clickGain.gain.setValueAtTime(0.0001, now);
    clickGain.gain.linearRampToValueAtTime(0.032, now + 0.005);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(clickGain);
    clickGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);

    // Subtle warm golden chime overtone
    window.setTimeout(() => {
      this.playMusicBoxTone(1318.51, 0.014, 0.16, 'sine');
    }, 35);
  }
}

export const audioEngine = new BirthdayAudioEngine();
