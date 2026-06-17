/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SoundSynth } from '../types';

class SoundSynthesizer implements SoundSynth {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private musicInterval: any = null;
  private musicTempo = 220; // BPM
  private currentStep = 0;
  private activeMusicSource: AudioScheduledSourceNode | null = null;

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.isMuted;
  }

  getMuteState() {
    return this.isMuted;
  }

  private createOscillator(type: OscillatorType, freq: number, duration: number): { osc: OscillatorNode; gain: GainNode } | null {
    if (!this.ctx || this.isMuted) return null;
    this.init();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    return { osc, gain };
  }

  playMenuSelect() {
    const s = this.createOscillator('square', 330, 0.08);
    if (!s) return;
    const { osc, gain } = s;
    const t = this.ctx!.currentTime;
    osc.frequency.exponentialRampToValueAtTime(660, t + 0.08);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.linearRampToValueAtTime(0.01, t + 0.08);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  playSlashLight() {
    const s = this.createOscillator('triangle', 600, 0.15);
    if (!s) return;
    const { osc, gain } = s;
    const t = this.ctx!.currentTime;
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.15);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playSlashHeavy() {
    const s = this.createOscillator('sawtooth', 300, 0.25);
    if (!s) return;
    const { osc, gain } = s;
    const t = this.ctx!.currentTime;
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.25);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  playHit() {
    // Noise-like impact sound using low frequency square wave + white noise simulation
    const s1 = this.createOscillator('sawtooth', 120, 0.12);
    if (!s1 || !this.ctx) return;
    const t = this.ctx.currentTime;
    
    s1.osc.frequency.setValueAtTime(140, t);
    s1.osc.frequency.exponentialRampToValueAtTime(20, t + 0.12);
    s1.gain.gain.setValueAtTime(0.25, t);
    s1.gain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    s1.osc.start(t);
    s1.osc.stop(t + 0.12);

    // Crack burst
    const s2 = this.createOscillator('triangle', 800, 0.05);
    if (s2) {
      s2.osc.frequency.setValueAtTime(880, t);
      s2.osc.frequency.setValueAtTime(440, t + 0.02);
      s2.gain.gain.setValueAtTime(0.15, t);
      s2.gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
      s2.osc.start(t);
      s2.osc.stop(t + 0.05);
    }
  }

  playBlock() {
    // Metal Clang sound
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    
    const s1 = this.createOscillator('sine', 1500, 0.1);
    if (s1) {
      s1.osc.frequency.setValueAtTime(1500, t);
      s1.osc.frequency.linearRampToValueAtTime(1000, t + 0.1);
      s1.gain.gain.setValueAtTime(0.18, t);
      s1.gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
      s1.osc.start(t);
      s1.osc.stop(t + 0.1);
    }
    
    const s2 = this.createOscillator('triangle', 950, 0.08);
    if (s2) {
      s2.osc.frequency.setValueAtTime(950, t);
      s2.osc.frequency.linearRampToValueAtTime(600, t + 0.08);
      s2.gain.gain.setValueAtTime(0.15, t);
      s2.gain.gain.exponentialRampToValueAtTime(0.01, t + 0.08);
      s2.osc.start(t);
      s2.osc.stop(t + 0.08);
    }
  }

  playSpecial() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    
    // Power charge sweep followed by releasing slash
    const duration = 0.4;
    const s = this.createOscillator('sawtooth', 150, duration);
    if (!s) return;
    s.osc.frequency.setValueAtTime(100, t);
    s.osc.frequency.linearRampToValueAtTime(900, t + duration * 0.7);
    s.osc.frequency.exponentialRampToValueAtTime(120, t + duration);
    
    s.gain.gain.setValueAtTime(0.05, t);
    s.gain.gain.linearRampToValueAtTime(0.2, t + duration * 0.4);
    s.gain.gain.exponentialRampToValueAtTime(0.01, t + duration);
    
    s.osc.start(t);
    s.osc.stop(t + duration);
  }

  playWin() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    
    // Retro triumph arpeggio
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C Major
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.1);
      
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      
      gain.gain.setValueAtTime(0.0, t);
      gain.gain.linearRampToValueAtTime(0.12, t + idx * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.1 + 0.35);
      
      osc.start(t + idx * 0.1);
      osc.stop(t + idx * 0.1 + 0.4);
    });
  }

  playKo() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    
    // Heavy dramatic descending retro bass
    const baseFreq = 160;
    const s = this.createOscillator('sawtooth', baseFreq, 0.7);
    if (!s) return;
    
    s.osc.frequency.setValueAtTime(baseFreq, t);
    s.osc.frequency.linearRampToValueAtTime(40, t + 0.7);
    
    s.gain.gain.setValueAtTime(0.25, t);
    s.gain.gain.linearRampToValueAtTime(0.1, t + 0.35);
    s.gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    
    s.osc.start(t);
    s.osc.stop(t + 0.7);
  }

  startMusic() {
    if (this.musicInterval || this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    // Classic 8-bit Asian scale ditty (A - C - D - E - G)
    const baseScale = [110, 130.81, 146.83, 164.81, 196.00, 220, 261.63, 293.66, 329.63, 392.00];
    const bassScale = [55, 65.41, 73.42, 82.41, 98.00];
    
    const melodyPattern = [
      5, -1, 5, 6, 7, -1, 7, 8,
      9, 8, 7, 6, 5, 6, -1, -1,
      2, -1, 4, 3, 2, -1, 0, -1,
      1, 2, 3, 2, 1, 0, -1, -1
    ];
    
    const bassPattern = [
      0, 0, 3, 3, 4, 4, 0, 0,
      1, 1, 1, 1, 2, 2, 2, 2,
      0, 0, 3, 3, 4, 4, 0, 0,
      1, 1, 2, 2, 0, 2, 0, 3
    ];

    const stepTime = 60 / this.musicTempo; // Duration of one beat in seconds

    this.musicInterval = setInterval(() => {
      if (!this.ctx || this.isMuted) return;
      if (this.ctx.state === 'suspended') return;
      
      const t = this.ctx.currentTime;
      const stepIdx = this.currentStep % melodyPattern.length;
      
      // Pluck a bass note every beat
      const bassNodeIdx = bassPattern[stepIdx % bassPattern.length];
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(bassScale[bassNodeIdx % bassScale.length], t);
      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      
      bassGain.gain.setValueAtTime(0.08, t);
      bassGain.gain.exponentialRampToValueAtTime(0.001, t + stepTime * 1.5);
      
      bassOsc.start(t);
      bassOsc.stop(t + stepTime * 1.8);

      // Play melody note occasionally
      const melodyNoteIdx = melodyPattern[stepIdx];
      if (melodyNoteIdx !== -1) {
        const melOsc = this.ctx.createOscillator();
        const melGain = this.ctx.createGain();
        
        melOsc.type = 'square';
        melOsc.frequency.setValueAtTime(baseScale[melodyNoteIdx], t);
        melOsc.connect(melGain);
        melGain.connect(this.ctx.destination);
        
        melGain.gain.setValueAtTime(0.02, t);
        melGain.gain.exponentialRampToValueAtTime(0.001, t + stepTime * 0.95);
        
        melOsc.start(t);
        melOsc.stop(t + stepTime * 1.0);
      }

      this.currentStep++;
    }, stepTime * 1000);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const gameAudio = new SoundSynthesizer();
