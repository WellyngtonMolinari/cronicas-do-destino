// Web Audio API Synthesizer for RPG Ambiance & Sound FX

class SoundEngine {
  private ctx: AudioContext | null = null;
  private ambientOscillators: OscillatorNode[] = [];
  private ambientGain: GainNode | null = null;
  private isAmbiencePlaying: boolean = false;
  private currentGenre: string = 'fantasy';
  public currentMood: string = 'neutral';
  public soundEffectsEnabled: boolean = true;
  public ambienceEnabled: boolean = false;
  public masterVolume: number = 0.5;

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // --- SOUND EFFECTS ---

  playInventoryOpen() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      // Low frequency noise representing leather/cloth movement
      const bufferSize = ctx.sampleRate * 0.15;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.3 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start();

      // Add a couple of subtle "clinks" for items
      [0.02, 0.08].forEach(delay => {
        const time = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1200 + Math.random() * 400, time);
        oscGain.gain.setValueAtTime(0.05 * this.masterVolume, time);
        oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + 0.05);
      });
    } catch {}
  }

  playDecisionClick() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      // Lower and more resonant click than standard button
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.15 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch {}
  }

  playButtonClick() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.1 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {
      // Audio might be blocked before first user gesture
    }
  }

  playDiceRoll() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      // Generate multiple short noise bursts representing a tumbling d20
      const count = 6;
      for (let i = 0; i < count; i++) {
        const time = ctx.currentTime + i * 0.06 + Math.random() * 0.02;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200 + Math.random() * 300, time);
        osc.frequency.exponentialRampToValueAtTime(80, time + 0.04);

        gain.gain.setValueAtTime(0.15 * this.masterVolume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.05);
      }
    } catch {}
  }

  playPageTurn() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      // White noise buffer burst for page rustle
      const bufferSize = ctx.sampleRate * 0.12;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, ctx.currentTime);
      filter.Q.setValueAtTime(1.5, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.12 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start();
    } catch {}
  }

  playCriticalSuccess() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const time = ctx.currentTime + idx * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.2 * this.masterVolume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.55);
      });
    } catch {}
  }

  playCriticalFail() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.4);

      gain.gain.setValueAtTime(0.25 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {}
  }

  playSwordClash() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(800, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.15);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1400, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.2);

      gain.gain.setValueAtTime(0.2 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.22);
      osc2.stop(ctx.currentTime + 0.22);
    } catch {}
  }

  playHeal() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        const time = ctx.currentTime + idx * 0.05;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.12 * this.masterVolume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.4);
      });
    } catch {}
  }

  playLevelUp() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const notes = [392.00, 523.25, 659.25, 783.99, 1046.50]; // G4, C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const time = ctx.currentTime + idx * 0.1;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.25 * this.masterVolume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.65);
      });
    } catch {}
  }

  playMissionComplete() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      // Triumphant fanfare
      const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50]; // C5, E5, G5, C6, G5, C6
      const durations = [0.15, 0.15, 0.15, 0.3, 0.15, 0.6];
      let time = ctx.currentTime;
      
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.25 * this.masterVolume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + durations[idx]);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + durations[idx] + 0.05);
        time += durations[idx] + 0.02;
      });
    } catch {}
  }

  playMissionStart() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const notes = [440, 523.25, 659.25]; // A4, C5, E5
      let time = ctx.currentTime;
      
      notes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.15 * this.masterVolume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.45);
        time += 0.2;
      });
    } catch {}
  }

  playSurprise() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      // High pitched dissonant sting
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.2);

      gain.gain.setValueAtTime(0.3 * this.masterVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {}
  }

  playTensionStab() {
    if (!this.soundEffectsEnabled) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(100, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.5);

      gain.gain.setValueAtTime(0.25 * this.masterVolume, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.0);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(100, ctx.currentTime + 1.0);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.1);
    } catch {}
  }

  // --- PROCEDURAL AMBIENCE GENERATOR ---

  private fadeOutCurrentAmbience(fadeDuration: number = 2.0) {
    if (!this.ambientGain || !this.ctx) return;
    
    const ctx = this.ctx;
    const oldGain = this.ambientGain;
    const oldOscillators = [...this.ambientOscillators];

    try {
      const currentTime = ctx.currentTime;
      oldGain.gain.cancelScheduledValues(currentTime);
      oldGain.gain.setValueAtTime(oldGain.gain.value || (0.05 * this.masterVolume), currentTime);
      oldGain.gain.linearRampToValueAtTime(0.001, currentTime + fadeDuration);
      
      setTimeout(() => {
        oldOscillators.forEach(osc => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {}
        });
        try {
          oldGain.disconnect();
        } catch {}
      }, (fadeDuration + 0.1) * 1000);
      
    } catch {}

    this.ambientGain = null;
    this.ambientOscillators = [];
    this.isAmbiencePlaying = false;
  }

  startAmbience(genre: string = 'fantasy', mood: 'neutral' | 'tension' | 'combat' | 'triumph' | 'mystery' = 'neutral') {
    if (!this.ambienceEnabled) return;
    if (this.isAmbiencePlaying && this.currentGenre === genre && this.currentMood === mood) return;

    this.fadeOutCurrentAmbience(2.0);

    try {
      const ctx = this.getContext();
      this.currentGenre = genre;
      this.currentMood = mood;
      this.isAmbiencePlaying = true;

      this.ambientGain = ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.001, ctx.currentTime);
      this.ambientGain.gain.linearRampToValueAtTime(0.05 * this.masterVolume, ctx.currentTime + 2.0);
      this.ambientGain.connect(ctx.destination);

      // Adjust root frequencies and harmonic ratios based on mood
      let rootFreq = genre.includes('Cyber') ? 55 : (genre.includes('Sci-Fi') ? 65.41 : 73.42); // A1, C2, D2
      
      let harmonicRatios = genre.includes('Cyber') ? [1, 1.5, 2.25] : [1, 1.498, 2.0];
      let waveform: OscillatorType = genre.includes('Cyber') ? 'sawtooth' : 'sine';
      let filterFreq = genre.includes('Cyber') ? 450 : 280;

      if (mood === 'tension') {
        rootFreq *= 0.95; // Slightly detuned
        harmonicRatios = [1, 1.45, 1.95]; // Dissonant intervals
        filterFreq += 200; // Brighter
      } else if (mood === 'combat') {
        rootFreq *= 0.5; // Lower bass
        harmonicRatios = [1, 2.0, 3.0]; // Aggressive harmonics
        waveform = 'square';
        filterFreq += 400; // Much brighter
      } else if (mood === 'triumph') {
        rootFreq *= 1.5; // Higher pitch
        harmonicRatios = [1, 1.25, 1.5]; // Major triad
        waveform = 'triangle';
      } else if (mood === 'mystery') {
        harmonicRatios = [1, 1.33, 1.88]; // Eerie intervals
      }

      harmonicRatios.forEach((ratio, i) => {
        const osc = ctx.createOscillator();
        osc.type = waveform;
        osc.frequency.setValueAtTime(rootFreq * ratio, ctx.currentTime);

        // Subtle LFO modulation for breathing texture
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        // Faster LFO for tension/combat
        const lfoSpeed = (mood === 'tension' || mood === 'combat') ? 0.3 : 0.1;
        lfo.frequency.setValueAtTime(lfoSpeed + i * 0.05, ctx.currentTime);

        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime((mood === 'tension' || mood === 'combat') ? 3.0 : 1.5, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);

        osc.connect(filter);
        filter.connect(this.ambientGain!);

        osc.start();
        lfo.start();
        this.ambientOscillators.push(osc, lfo);
      });
    } catch {
      // Audio context might be restricted
    }
  }

  stopAmbience(fadeDuration: number = 2.0) {
    if (this.ambientGain && this.isAmbiencePlaying) {
      this.fadeOutCurrentAmbience(fadeDuration);
    }
  }

  toggleAmbience(genre: string = 'fantasy') {
    this.ambienceEnabled = !this.ambienceEnabled;
    if (this.ambienceEnabled) {
      this.startAmbience(genre);
    } else {
      this.stopAmbience();
    }
    return this.ambienceEnabled;
  }

  setMasterVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(0.05 * this.masterVolume, this.ctx.currentTime);
    }
  }
}

export const sound = new SoundEngine();
