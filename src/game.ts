/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CharacterConfig, GameMode, Particle, PlayerState, Vector2D } from './types';
import './index.css'; // Bundle styles

// ----------------------------------------------------
// 1. CHARACTER DATABASE (DATABASE HERO)
// ----------------------------------------------------
const CHARACTERS: CharacterConfig[] = [
  {
    id: 'kage',
    name: 'Kage (Shadow)',
    description: 'Prajurit bayangan legendaris. Seimbang dalam kelincahan, jangkauan katana, dan kecepatan gerak.',
    color: '#ef4444', // Red glow
    swordColor: '#ffffff', // Silver blade
    baseHp: 100,
    speed: 5.5,
    attackSpeed: 9,
    range: 92,
    damage: 12,
    specialMoveName: 'Shadow Dash Strike',
    specialDescription: 'Meluncur menembus musuh dengan tebasan katana ultra cepat.',
  },
  {
    id: 'ryu',
    name: 'Ryu (Nodachi)',
    description: 'Master pedang Nodachi raksasa. Serangan lambat tetapi jangkauan luas dan tebasan sangat mematikan.',
    color: '#fbbf24', // Yellow glow
    swordColor: '#fbbf24', // Golden blade
    baseHp: 120,
    speed: 4.0,
    attackSpeed: 15,
    range: 130,
    damage: 22,
    specialMoveName: 'Dragon Rising Swing',
    specialDescription: 'Lompatan vertikal spiral dengan kibasan naga emas membara.',
  },
  {
    id: 'shinobi',
    name: 'Shinobi (Phantom)',
    description: 'Pembunuh bayangan bersenjata sepasang belati listrik. Langkah kaki tercepat dengan tebasan kilat.',
    color: '#22d3ee', // Cyan glow
    swordColor: '#22d3ee', // Cyan blade
    baseHp: 85,
    speed: 7.2,
    attackSpeed: 6,
    range: 65,
    damage: 8,
    specialMoveName: 'Phantom Teleport Strike',
    specialDescription: 'Menghilang ke dalam kegelapan dan muncul instan dari belakang musuh.',
  }
];

// ----------------------------------------------------
// 2. RETRO SOUND SYNTHESIZER (WEB AUDIO API)
// ----------------------------------------------------
class SoundSystem {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private currentStep: number = 0;
  private musicInterval: any = null;
  private musicTempo: number = 220; // BPM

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

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.isMuted;
  }

  getMuteState(): boolean {
    return this.isMuted;
  }

  private createOscillator(type: OscillatorType, freq: number, duration: number) {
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
    const s = this.createOscillator('square', 300, 0.08);
    if (!s || !this.ctx) return;
    const { osc, gain } = s;
    const t = this.ctx.currentTime;
    osc.frequency.exponentialRampToValueAtTime(750, t + 0.08);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.linearRampToValueAtTime(0.01, t + 0.08);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  playSlashLight() {
    const s = this.createOscillator('triangle', 650, 0.12);
    if (!s || !this.ctx) return;
    const { osc, gain } = s;
    const t = this.ctx.currentTime;
    osc.frequency.exponentialRampToValueAtTime(100, t + 0.12);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playSlashHeavy() {
    const s = this.createOscillator('sawtooth', 280, 0.22);
    if (!s || !this.ctx) return;
    const { osc, gain } = s;
    const t = this.ctx.currentTime;
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.22);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.22);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  playHit() {
    const s1 = this.createOscillator('sawtooth', 150, 0.1);
    const s2 = this.createOscillator('square', 450, 0.05);
    if (!s1 || !this.ctx) return;
    const t = this.ctx.currentTime;
    
    s1.osc.frequency.exponentialRampToValueAtTime(30, t + 0.1);
    s1.gain.gain.setValueAtTime(0.2, t);
    s1.gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    s1.osc.start(t);
    s1.osc.stop(t + 0.1);

    if (s2) {
      s2.osc.frequency.setValueAtTime(450, t);
      s2.gain.gain.setValueAtTime(0.1, t);
      s2.gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
      s2.osc.start(t);
      s2.osc.stop(t + 0.05);
    }
  }

  playBlock() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const s1 = this.createOscillator('sine', 1400, 0.08);
    const s2 = this.createOscillator('triangle', 900, 0.06);

    if (s1) {
      s1.gain.gain.setValueAtTime(0.15, t);
      s1.gain.gain.exponentialRampToValueAtTime(0.01, t + 0.08);
      s1.osc.start(t);
      s1.osc.stop(t + 0.08);
    }

    if (s2) {
      s2.gain.gain.setValueAtTime(0.1, t);
      s2.gain.gain.exponentialRampToValueAtTime(0.01, t + 0.06);
      s2.osc.start(t);
      s2.osc.stop(t + 0.06);
    }
  }

  playSpecial() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const duration = 0.45;
    const s = this.createOscillator('sawtooth', 130, duration);
    if (!s) return;

    s.osc.frequency.setValueAtTime(130, t);
    s.osc.frequency.linearRampToValueAtTime(950, t + duration * 0.6);
    s.osc.frequency.exponentialRampToValueAtTime(100, t + duration);
    
    s.gain.gain.setValueAtTime(0.04, t);
    s.gain.gain.linearRampToValueAtTime(0.18, t + duration * 0.4);
    s.gain.gain.exponentialRampToValueAtTime(0.01, t + duration);
    
    s.osc.start(t);
    s.osc.stop(t + duration);
  }

  playWin() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const winNotes = [293.66, 349.23, 440.00, 587.33, 698.46, 880.00, 1174.66]; // D minor triumphant
    
    winNotes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.08);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      
      gain.gain.setValueAtTime(0.0, t);
      gain.gain.linearRampToValueAtTime(0.1, t + idx * 0.08 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.3);
      
      osc.start(t + idx * 0.08);
      osc.stop(t + idx * 0.08 + 0.35);
    });
  }

  playKo() {
    const s = this.createOscillator('sawtooth', 140, 0.6);
    if (!s || !this.ctx) return;
    const t = this.ctx.currentTime;
    s.osc.frequency.linearRampToValueAtTime(30, t + 0.6);
    s.gain.gain.setValueAtTime(0.2, t);
    s.gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    s.osc.start(t);
    s.osc.stop(t + 0.6);
  }

  startMusic() {
    if (this.musicInterval || this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    // Oriental retro pentatonic chord notes (D, F, G, A, C)
    const baseScale = [146.83, 174.61, 196.00, 220.00, 261.63, 293.66, 349.23, 392.00, 440.00, 523.25];
    const bassScale = [73.42, 87.31, 98.00, 110.00, 130.81];

    const melodyPattern = [
      5, 5, -1, 4, 3, -1, 3, 5,
      6, -1, 6, 7, 5, 4, -1, -1,
      2, 2, -1, 4, 3, -1, 1, -1,
      0, 2, 4, 3, 1, 0, -1, -1
    ];

    const bassPattern = [
      0, 0, 1, 1, 3, 3, 0, 0,
      2, 2, 2, 2, 4, 4, 4, 4,
      0, 0, 1, 1, 3, 3, 0, 0,
      1, 1, 2, 2, 0, 0, 4, 4
    ];

    const stepTime = 60 / this.musicTempo;

    this.musicInterval = setInterval(() => {
      if (!this.ctx || this.isMuted || this.ctx.state === 'suspended') return;
      
      const t = this.ctx.currentTime;
      const stepIdx = this.currentStep % melodyPattern.length;

      // Bass heartbeat
      const bNode = bassPattern[stepIdx % bassPattern.length];
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(bassScale[bNode % bassScale.length], t);
      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      bassGain.gain.setValueAtTime(0.07, t);
      bassGain.gain.exponentialRampToValueAtTime(0.001, t + stepTime * 1.5);
      bassOsc.start(t);
      bassOsc.stop(t + stepTime * 1.8);

      // Melody
      const mNode = melodyPattern[stepIdx];
      if (mNode !== -1) {
        const melOsc = this.ctx.createOscillator();
        const melGain = this.ctx.createGain();
        melOsc.type = 'square';
        melOsc.frequency.setValueAtTime(baseScale[mNode], t);
        melOsc.connect(melGain);
        melGain.connect(this.ctx.destination);
        melGain.gain.setValueAtTime(0.015, t);
        melGain.gain.exponentialRampToValueAtTime(0.001, t + stepTime * 0.9);
        melOsc.start(t);
        melOsc.stop(t + stepTime * 0.95);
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

const gameSounds = new SoundSystem();

// ----------------------------------------------------
// 3. SHADOW WARRIOR PHYSICS SPRITE
// ----------------------------------------------------
class ShadowWarriorSprite {
  public x: number;
  public y: number;
  public vx: number = 0;
  public vy: number = 0;
  public width: number = 42;
  public height: number = 100;
  public baseHeight: number = 100;
  public groundY: number = 480;
  public isGrounded: boolean = false;

  public config: CharacterConfig;
  public hp: number;
  public maxHp: number;
  public energy: number = 0;
  public maxEnergy: number = 100;
  public isPlayer1: boolean;

  public state: PlayerState = 'IDLE';
  public facing: 'left' | 'right' = 'right';
  public stateTimer: number = 0;
  public walkCycle: number = 0;
  public hitCooldown: number = 0;

  public swordTipHistory: Vector2D[] = [];
  public currentSwordAngle: number = 0;

  public isBlockingKey: boolean = false;
  public isCrouchingKey: boolean = false;
  public isHoldingBack: boolean = false;
  public hasHitOpponentThisSwing: boolean = false;

  constructor(x: number, config: CharacterConfig, isPlayer1: boolean) {
    this.x = x;
    this.y = this.groundY - this.height;
    this.config = config;
    this.isPlayer1 = isPlayer1;
    this.maxHp = config.baseHp;
    this.hp = config.baseHp;
    this.facing = isPlayer1 ? 'right' : 'left';
  }

  update(opponent: ShadowWarriorSprite) {
    if (this.hitCooldown > 0) this.hitCooldown--;
    this.stateTimer++;

    // Track orientation relative to opponent
    if (this.state !== 'KO' && this.state !== 'SPECIAL') {
      this.facing = opponent.x > this.x ? 'right' : 'left';
    }

    // Apply simple gravity
    if (!this.isGrounded) {
      this.vy += 0.55;
    }

    // Move character
    this.x += this.vx;
    this.y += this.vy;

    // Apply friction coefficients
    if (this.isGrounded) {
      this.vx *= 0.76;
    } else {
      this.vx *= 0.90;
    }

    // Border limits
    const screenPadding = 35;
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const screenWidth = canvas ? canvas.width : 960;
    const currentGroundY = canvas ? canvas.height - 100 : 480;
    this.groundY = currentGroundY;

    if (this.x < screenPadding) {
      this.x = screenPadding;
      this.vx = 0;
    } else if (this.x > screenWidth - this.width - screenPadding) {
      this.x = screenWidth - this.width - screenPadding;
      this.vx = 0;
    }

    // Ground check
    if (this.y >= this.groundY - this.height) {
      this.y = this.groundY - this.height;
      this.vy = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    // Trigger state machines
    this.updateStates();

    // Weapon tracking trails
    this.recordSwordTrails();

    if (this.state === 'WALK') {
      this.walkCycle += 0.16;
    } else {
      this.walkCycle = 0;
    }
  }

  jump() {
    if (this.isGrounded && this.state !== 'HIT' && this.state !== 'KO') {
      this.vy = -14.0;
      this.state = 'JUMP';
      this.isGrounded = false;
    }
  }

  crouch(isCrouch: boolean) {
    if (this.state === 'KO' || this.state === 'HIT') return;
    this.isCrouchingKey = isCrouch;

    if (isCrouch && this.isGrounded && !this.isAttacking()) {
      this.state = 'CROUCH';
      this.height = this.baseHeight * 0.65;
    } else if (!isCrouch && this.state === 'CROUCH') {
      this.state = 'IDLE';
      this.height = this.baseHeight;
      this.y = this.groundY - this.height;
    }
  }

  setBlock(isBlock: boolean) {
    if (this.state === 'KO' || this.state === 'HIT') return;
    this.isBlockingKey = isBlock;

    if (isBlock && this.isGrounded && !this.isAttacking()) {
      this.state = 'BLOCK';
    } else if (!isBlock && this.state === 'BLOCK') {
      this.state = 'IDLE';
    }
  }

  move(dir: 'left' | 'right') {
    if (this.state === 'HIT' || this.state === 'KO' || this.state === 'BLOCK' || this.state === 'CROUCH' || this.isAttacking()) return;

    if (dir === 'left') {
      this.vx = -this.config.speed;
    } else {
      this.vx = this.config.speed;
    }

    if (this.isGrounded && !this.isAttacking()) {
      this.state = 'WALK';
    }
  }

  triggerAttack(strength: 'LIGHT' | 'HEAVY') {
    if (this.state === 'HIT' || this.state === 'KO' || this.isAttacking()) return;

    this.hasHitOpponentThisSwing = false;

    if (strength === 'LIGHT') {
      this.state = 'ATTACK_LIGHT';
      this.stateTimer = 0;
      gameSounds.playSlashLight();
    } else {
      this.state = 'ATTACK_HEAVY';
      this.stateTimer = 0;
      gameSounds.playSlashHeavy();
    }

    if (this.isGrounded) {
      this.vx *= 0.25; // halt velocity on swings
    }
  }

  triggerSpecial() {
    if (this.state === 'HIT' || this.state === 'KO' || this.isAttacking() || this.energy < 100) return;

    this.energy = 0;
    this.hasHitOpponentThisSwing = false;
    this.state = 'SPECIAL';
    this.stateTimer = 0;
    gameSounds.playSpecial();

    if (this.config.id === 'kage') {
      this.vx = this.facing === 'right' ? 17.5 : -17.5;
    } else if (this.config.id === 'ryu') {
      this.vy = -15.5;
      this.vx = this.facing === 'right' ? 5.5 : -5.5;
      this.isGrounded = false;
    }
    // Shinobi teleport handling trigger on exact ticks inside main renderLoop
  }

  isAttacking(): boolean {
    return this.state === 'ATTACK_LIGHT' || this.state === 'ATTACK_HEAVY' || this.state === 'SPECIAL';
  }

  takeDamage(amt: number, knockX: number, srcFac: 'left' | 'right'): string {
    if (this.state === 'KO') return 'KO';

    const isFacingAttacker = (srcFac === 'right' && this.facing === 'left') || 
                             (srcFac === 'left' && this.facing === 'right');

    const canBlock = (this.state === 'BLOCK' || this.isBlockingKey || this.isHoldingBack) && isFacingAttacker && this.state !== 'HIT';

    if (canBlock) {
      gameSounds.playBlock();
      const chipDmg = Math.round(amt * 0.1); // 90% damage reduction (80-100% block success)
      this.hp = Math.max(0, this.hp - chipDmg);
      this.vx = srcFac === 'right' ? 2.5 : -2.5; // pushback velocity
      this.energy = Math.min(this.maxEnergy, this.energy + 8);
      
      if (this.hp <= 0) {
        this.state = 'KO';
        this.stateTimer = 0;
        this.vy = -4.5;
        this.vx = srcFac === 'right' ? 3.5 : -3.5;
        gameSounds.playKo();
        return 'KO';
      }
      return 'BLOCKED';
    }

    // Real impact damage calculation
    this.hp = Math.max(0, this.hp - amt);
    this.energy = Math.min(this.maxEnergy, this.energy + 12);

    if (this.hp <= 0) {
      this.state = 'KO';
      this.stateTimer = 0;
      this.vy = -5.0; // mass drop lift
      this.vx = srcFac === 'right' ? 5.5 : -5.5; // extra dramatic KO knockback
      gameSounds.playKo();
      return 'KO';
    } else {
      this.state = 'HIT'; // enter hit-stun
      this.stateTimer = 0;
      this.height = this.baseHeight;
      this.vy = -Math.min(5.0, knockX * 0.45); // dramatic physical pop-up
      this.vx = srcFac === 'right' ? knockX * 1.25 : -knockX * 1.25; // realistic knockback push
      gameSounds.playHit();
      return 'HIT';
    }
  }

  getSwordHitbox(): { x: number; y: number; width: number; height: number } | null {
    if (!this.isAttacking()) return null;

    let isActive = false;
    let w = this.config.range;
    let h = 45;

    if (this.state === 'ATTACK_LIGHT') {
      isActive = this.stateTimer >= 3 && this.stateTimer <= 6;
      h = 35;
    } else if (this.state === 'ATTACK_HEAVY') {
      isActive = this.stateTimer >= 6 && this.stateTimer <= 11;
      w *= 1.3;
      h = 65;
    } else if (this.state === 'SPECIAL') {
      if (this.config.id === 'kage') {
        isActive = this.stateTimer >= 2 && this.stateTimer <= 12;
        w *= 1.5;
      } else if (this.config.id === 'ryu') {
        isActive = this.stateTimer >= 3 && this.stateTimer <= 14;
        w *= 1.7;
        h = 100;
      } else if (this.config.id === 'shinobi') {
        isActive = this.stateTimer >= 7 && this.stateTimer <= 12;
        w *= 1.25;
      }
    }

    if (!isActive) return null;

    const hitX = this.facing === 'right' 
      ? this.x + this.width / 2 
      : this.x + this.width / 2 - w;
    
    const hitY = this.state === 'CROUCH' ? this.y + 15 : this.y + 5;

    return { x: hitX, y: hitY, width: w, height: h };
  }

  getBodyHitbox() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  private updateStates() {
    if (this.state === 'KO') {
      if (this.isGrounded) {
        this.vx = 0;
      }
      return;
    }

    if (this.state === 'HIT') {
      if (this.stateTimer >= 14) {
        this.recoverToDefault();
      }
      return;
    }

    if (this.state === 'ATTACK_LIGHT' || this.state === 'ATTACK_HEAVY') {
      const neededSpeed = this.hasHitOpponentThisSwing ? this.config.attackSpeed : this.config.attackSpeed + 8;
      if (this.stateTimer >= neededSpeed) {
        this.recoverToDefault();
      }
      return;
    }

    if (this.state === 'SPECIAL') {
      const neededSpeed = this.hasHitOpponentThisSwing ? 24 : 32;
      if (this.stateTimer >= neededSpeed) {
        this.recoverToDefault();
      }
      return;
    }

    // Transitions
    if (this.isGrounded) {
      if (Math.abs(this.vx) < 0.2) {
        if (this.isCrouchingKey) {
          this.state = 'CROUCH';
        } else if (this.isBlockingKey) {
          this.state = 'BLOCK';
        } else {
          this.state = 'IDLE';
        }
      }
    } else {
      this.state = 'JUMP';
    }
  }

  private recoverToDefault() {
    if (this.isCrouchingKey) {
      this.state = 'CROUCH';
      this.height = this.baseHeight * 0.65;
    } else if (this.isBlockingKey) {
      this.state = 'BLOCK';
      this.height = this.baseHeight;
    } else {
      this.state = 'IDLE';
      this.height = this.baseHeight;
    }
    this.y = this.groundY - this.height;
  }

  private recordSwordTrails() {
    const headX = this.x + this.width / 2;
    const bodyY = this.y + this.height * 0.45;
    const isR = this.facing === 'right';

    let length = this.config.range * 0.75;
    let angle = -Math.PI / 4;

    if (this.state === 'IDLE') {
      angle = isR ? -Math.PI / 5 : -Math.PI * 4/5;
    } else if (this.state === 'WALK') {
      const sway = Math.sin(this.walkCycle) * 0.12;
      angle = isR ? -Math.PI / 5 + sway : -Math.PI * 4/5 - sway;
    } else if (this.state === 'BLOCK') {
      angle = isR ? -Math.PI / 2 : -Math.PI / 2;
    } else if (this.state === 'CROUCH') {
      angle = isR ? -Math.PI / 6 : -Math.PI * 5/6;
    } else if (this.state === 'HIT') {
      angle = isR ? -Math.PI * 3/4 : -Math.PI / 4;
    } else if (this.state === 'KO') {
      angle = isR ? -0.1 : Math.PI + 0.1;
      length *= 0.8;
    } else if (this.isAttacking()) {
      const progress = this.stateTimer / (this.state === 'SPECIAL' ? 22 : this.config.attackSpeed);
      if (this.state === 'ATTACK_LIGHT') {
        const start = isR ? -Math.PI * 0.8 : -Math.PI * 0.2;
        const end = isR ? Math.PI * 0.35 : -Math.PI * 1.35;
        angle = start + (end - start) * progress;
      } else if (this.state === 'ATTACK_HEAVY') {
        const start = isR ? -Math.PI * 0.95 : -Math.PI * 0.05;
        const end = isR ? Math.PI * 0.5 : -Math.PI * 1.5;
        angle = start + (end - start) * progress;
        length *= 1.25;
      } else if (this.state === 'SPECIAL') {
        if (this.config.id === 'kage') {
          angle = isR ? -0.05 * Math.sin(progress * Math.PI) : Math.PI - 0.05 * Math.sin(progress * Math.PI);
          length *= 1.3;
        } else if (this.config.id === 'ryu') {
          angle = (isR ? 1 : -1) * (progress * Math.PI * 2.7) - Math.PI / 2;
          length *= 1.45;
        } else if (this.config.id === 'shinobi') {
          // Double spinning combo
          angle = (isR ? 1 : -1) * (Math.sin(progress * Math.PI * 3) * Math.PI * 0.6) - Math.PI/3;
        }
      }
    }

    this.currentSwordAngle = angle;

    const px = isR ? headX + 11 : headX - 11;
    const py = bodyY + (this.state === 'CROUCH' ? 8 : -3);

    const tx = px + Math.cos(angle) * length;
    const ty = py + Math.sin(angle) * length;

    this.swordTipHistory.push({ x: tx, y: ty });
    if (this.swordTipHistory.length > 5) {
      this.swordTipHistory.shift();
    }
  }

  draw(ctx: CanvasRenderingContext2D, frameIdx: number) {
    // Inisialisasi offset untuk efek visual Glitch Matrix
    let drawXOffset = 0;
    let drawYOffset = 0;
    let isGlitching = false;

    // Ambil Data Skin Aktif (Pure Cosmetic - SIJA Hook)
    let skinColors: any = null;
    if (typeof (window as any).getSkinVisuals === 'function') {
      skinColors = (window as any).getSkinVisuals(this.isPlayer1 ? 1 : 2);
    }

    if (skinColors && skinColors.id === 'glitch_matrix') {
      if (Math.random() < 0.15) {
        drawXOffset = (Math.random() * 8) - 4;
        drawYOffset = (Math.random() * 4) - 2;
        isGlitching = true;
      }
    }

    const headX = this.x + this.width / 2 + drawXOffset;
    const isR = this.facing === 'right';

    // Inisialisasi history untuk efek visual ekor Void Phantom
    const self = this as any;
    if (!self.positionHistory) {
      self.positionHistory = [];
    }
    const headY = this.y + this.height * 0.18 + drawYOffset;
    const bodyY = this.y + this.height * 0.45 + drawYOffset;
    self.positionHistory.push({
      x: headX,
      y: this.y,
      bodyY: bodyY,
      headY: headY
    });
    if (self.positionHistory.length > 20) {
      self.positionHistory.shift();
    }

    // 0. Efek Sisa Bayangan (Void Phantom Afterimage Trail)
    if (skinColors && skinColors.id === 'void_phantom' && (this.state === 'WALK' || this.state === 'JUMP' || this.isAttacking())) {
      ctx.save();
      const tailOffsets = [4, 8, 12];
      tailOffsets.forEach((offset, idx) => {
        const histIdx = self.positionHistory.length - 1 - offset;
        if (histIdx >= 0) {
          const hist = self.positionHistory[histIdx];
          ctx.save();
          ctx.globalAlpha = 0.24 / (idx * 0.45 + 1);
          ctx.fillStyle = '#7a1aff'; // Deep void purple outline
          ctx.strokeStyle = '#bf00ff';
          ctx.lineWidth = 1.0;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#bf00ff';

          // Draw head trail
          ctx.beginPath();
          ctx.arc(hist.x, hist.headY, 13.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Draw torso trail
          ctx.beginPath();
          ctx.ellipse(hist.x, hist.bodyY, this.width / 2.3, this.height * 0.28, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      });
      ctx.restore();
    }

    // 0b. Spawning visual particle emitters
    if (skinColors && (window as any).gameInstance && (window as any).gameInstance.particles) {
      const pCount = (window as any).gameInstance.particles;
      // 1. Acid Toxic Particle Burst
      if (skinColors.id === 'acid_toxic' && Math.random() < 0.28) {
        pCount.push({
          x: headX + (Math.random() * 20 - 10),
          y: bodyY + (Math.random() * 50 - 25),
          vx: (Math.random() * 1.5 - 0.75),
          vy: (Math.random() * -1 - 0.2),
          color: Math.random() < 0.5 ? '#39ff14' : 'rgba(57, 255, 20, 0.5)',
          size: Math.random() * 3 + 1,
          alpha: 0.9,
          life: 0,
          maxLife: 25 + Math.random() * 15
        });
      }
      // 2. Steampunk Amber Spark & Steam
      if (skinColors.id === 'steampunk_amber' && Math.random() < 0.24) {
        pCount.push({
          x: headX + (Math.random() * 12 - 6),
          y: bodyY + (Math.random() * 30 - 15),
          vx: (Math.random() * 0.8 - 0.4),
          vy: (Math.random() * -1.8 - 0.4),
          color: 'rgba(212, 120, 32, 0.22)', // Warm copper steam
          size: Math.random() * 6 + 3.2,
          alpha: 0.45,
          life: 0,
          maxLife: 20 + Math.random() * 15
        });
      }
      // 3. Golden Emperor Sparkle
      if (skinColors.id === 'golden_emperor' && Math.random() < 0.38) {
        pCount.push({
          x: headX + (Math.random() * 32 - 16),
          y: bodyY + (Math.random() * 60 - 30),
          vx: (Math.random() * 0.8 - 0.4),
          vy: (Math.random() * -1.5 - 0.45),
          color: Math.random() < 0.45 ? '#ffdf00' : '#e5c158',
          size: Math.random() * 2.8 + 1,
          alpha: 1.0,
          life: 0,
          maxLife: 35 + Math.random() * 20
        });
      }
    }

    // 0c. Glitch Matrix Code Overlay
    if (skinColors && skinColors.id === 'glitch_matrix' && isGlitching) {
      ctx.save();
      ctx.fillStyle = '#00ff66';
      ctx.shadowColor = '#00ff66';
      ctx.shadowBlur = 8;
      ctx.font = '8px monospace';
      for (let i = 0; i < 3; i++) {
        const rx = headX + (Math.random() * 40 - 20);
        const ry = bodyY + (Math.random() * 80 - 40);
        ctx.fillText(Math.random() < 0.5 ? '0' : '1', rx, ry);
      }
      ctx.restore();
    }

    // 1. FLOOR ACCENT SHADOW
    const distY = Math.max(0, this.groundY - (this.y + this.height));
    const scale = Math.max(0.3, 1 - distY / 200);
    const alpha = Math.max(0.1, 0.45 - distY / 320);

    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(headX, this.groundY - 1, this.width * 1.2 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Phantom vanish glow state
    const isVanish = this.config.id === 'shinobi' && this.state === 'SPECIAL' && this.stateTimer < 8;
    if (isVanish) {
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, 1.1 - this.stateTimer / 7);
    }

    // 2. RETRO SWORD LIGHT TRAIL
    if (this.isAttacking() && this.swordTipHistory.length > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.swordTipHistory[0].x, this.swordTipHistory[0].y);
      for (let i = 1; i < this.swordTipHistory.length; i++) {
        ctx.lineTo(this.swordTipHistory[i].x, this.swordTipHistory[i].y);
      }
      const pHandX = isR ? headX + 11 : headX - 11;
      const pHandY = (this.y + this.height * 0.45) + (this.state === 'CROUCH' ? 8 : -3);
      ctx.lineTo(pHandX, pHandY);
      ctx.closePath();

      const gradient = ctx.createRadialGradient(pHandX, pHandY, 15, pHandX, pHandY, this.config.range * 1.25);
      gradient.addColorStop(0, `${this.config.color}05`);
      gradient.addColorStop(0.5, `${this.config.color}2b`);
      gradient.addColorStop(1, `${this.config.color}00`);

      ctx.fillStyle = gradient;
      ctx.fill();

      // Blade sharp line
      ctx.strokeStyle = skinColors ? skinColors.swordColor : this.config.swordColor;
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 10;
      ctx.shadowColor = (skinColors && skinColors.glowColor) ? skinColors.glowColor : this.config.color;
      ctx.beginPath();
      ctx.moveTo(this.swordTipHistory[this.swordTipHistory.length - 2].x, this.swordTipHistory[this.swordTipHistory.length - 2].y);
      ctx.lineTo(this.swordTipHistory[this.swordTipHistory.length - 1].x, this.swordTipHistory[this.swordTipHistory.length - 1].y);
      ctx.stroke();
      ctx.restore();
    }

    // 3. SILHOUETTE BODY
    ctx.save();
    ctx.shadowBlur = (this.state === 'SPECIAL' || this.state === 'HIT') ? 14 : 3;
    ctx.shadowColor = (skinColors && skinColors.glowColor) ? skinColors.glowColor : this.config.color;
    ctx.fillStyle = skinColors ? skinColors.bodyColor : '#0b0b0d';
    ctx.strokeStyle = '#050505';
    ctx.lineWidth = 1.5;

    // Head circle
    ctx.beginPath();
    ctx.arc(headX, headY, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Torso Capsule
    ctx.beginPath();
    ctx.ellipse(headX, bodyY, this.width / 2.3, this.height * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Top-knot Bun
    ctx.beginPath();
    if (isR) {
      ctx.ellipse(headX - 9, headY - 8, 4.5, 3.5, -Math.PI / 6, 0, Math.PI * 2);
    } else {
      ctx.ellipse(headX + 9, headY - 8, 4.5, 3.5, Math.PI / 6, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // AKSEN KOSMETIK TAMBAHAN (SIJA STYLING PAYOFF)
    if (skinColors && skinColors.id === 'neon_crimson') {
      // Ikat kepala ribbon merah yang mengalir ditiup angin
      ctx.save();
      ctx.beginPath();
      ctx.fillStyle = '#ff3b30';
      ctx.strokeStyle = '#990000';
      ctx.lineWidth = 1.2;
      const rX = isR ? headX - 10 : headX + 10;
      const rY = headY - 5;
      const waveVal = Math.sin(frameIdx * 0.16 + (this.isPlayer1 ? 0 : Math.PI)) * 6;
      ctx.moveTo(rX, rY);
      if (isR) {
        ctx.bezierCurveTo(rX - 12, rY + waveVal, rX - 22, rY + waveVal - 2, rX - 26, rY + 4);
        ctx.lineTo(rX - 24, rY + 8);
        ctx.bezierCurveTo(rX - 18, rY + waveVal + 2, rX - 10, rY + 3, rX, rY + 2);
      } else {
        ctx.bezierCurveTo(rX + 12, rY + waveVal, rX + 22, rY + waveVal - 2, rX + 26, rY + 4);
        ctx.lineTo(rX + 24, rY + 8);
        ctx.bezierCurveTo(rX + 18, rY + waveVal + 2, rX + 10, rY + 3, rX, rY + 2);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (skinColors && skinColors.id === 'cyber_emerald') {
      // Aura pulsar melingkar di sekeliling kepala pahlawan
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.4)';
      ctx.shadowColor = '#00ff66';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const radiusPulse = 18 + Math.sin(frameIdx * 0.12) * 2.5;
      ctx.arc(headX, headY, radiusPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Legs drawing in stances
    const legW = 6.0;
    if (this.state === 'KO') {
      ctx.fillRect(headX - 18, this.y + this.height - 11, 14, legW);
      ctx.fillRect(headX + 4, this.y + this.height - 11, 18, legW);
    } else if (this.state === 'JUMP') {
      ctx.beginPath();
      ctx.moveTo(headX - 8, bodyY + 15);
      ctx.lineTo(headX - 13, bodyY + 34);
      ctx.lineTo(headX - 5, bodyY + 44);
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(headX + 8, bodyY + 15);
      ctx.lineTo(headX + 13, bodyY + 34);
      ctx.lineTo(headX + 21, bodyY + 41);
      ctx.stroke();
    } else if (this.state === 'CROUCH') {
      ctx.fillRect(headX - 15, this.y + this.height - 15, 11, 15);
      ctx.fillRect(headX + 3, this.y + this.height - 9, 13, 9);
    } else if (this.state === 'WALK') {
      const leftS = Math.sin(this.walkCycle) * 13;
      const rightS = -Math.sin(this.walkCycle) * 13;

      ctx.beginPath();
      ctx.moveTo(headX, bodyY + 15);
      ctx.lineTo(headX - 9 + leftS, this.y + this.height);
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(headX, bodyY + 15);
      ctx.lineTo(headX + 9 + rightS, this.y + this.height);
      ctx.lineWidth = legW;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(headX, bodyY + 15);
      ctx.lineTo(headX - 13, this.y + this.height);
      ctx.lineWidth = legW + 0.8;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(headX, bodyY + 15);
      ctx.lineTo(headX + 13, this.y + this.height);
      ctx.lineWidth = legW + 0.8;
      ctx.stroke();
    }

    // Weapons / Swords Hand grips
    const px = isR ? headX + 11 : headX - 11;
    const py = bodyY + (this.state === 'CROUCH' ? 8 : -3);

    ctx.beginPath();
    ctx.arc(px, py, 4.0, 0, Math.PI * 2);
    ctx.fillStyle = '#050505';
    ctx.fill();

    let weaponBaseX = px;
    let weaponBaseY = py;

    if (this.state === 'KO') {
      const slipScale = isR ? 28 : -28;
      weaponBaseX = px + slipScale;
      weaponBaseY = this.groundY - 10;
    }

    const bLen = this.config.range * (this.state === 'KO' ? 0.7 : 0.84);
    const bladeT1 = weaponBaseX + Math.cos(this.currentSwordAngle) * bLen;
    const bladeT2 = weaponBaseY + Math.sin(this.currentSwordAngle) * bLen;

    // KATANA TSUBA (GUARD)
    ctx.save();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    const tsubaA = this.currentSwordAngle + Math.PI / 2;
    ctx.moveTo(weaponBaseX - Math.cos(tsubaA) * 6, weaponBaseY - Math.sin(tsubaA) * 6);
    ctx.lineTo(weaponBaseX + Math.cos(tsubaA) * 6, weaponBaseY + Math.sin(tsubaA) * 6);
    ctx.stroke();

    // KATANA MAIN METALLIC BLADE
    ctx.strokeStyle = skinColors ? skinColors.swordColor : this.config.swordColor;
    ctx.lineWidth = 2.8;
    ctx.shadowBlur = 8;
    ctx.shadowColor = (skinColors && skinColors.glowColor) ? skinColors.glowColor : this.config.color;
    ctx.beginPath();
    ctx.moveTo(weaponBaseX, weaponBaseY);
    ctx.lineTo(bladeT1, bladeT2);
    ctx.stroke();

    if (this.config.id === 'shinobi' && this.state !== 'KO') {
      const sx = isR ? headX - 11 : headX + 11;
      const sy = bodyY + (this.state === 'CROUCH' ? 9 : 2);
      const sAngle = this.currentSwordAngle + (isR ? Math.PI * 0.75 : -Math.PI * 0.75);
      const sTipX = sx + Math.cos(sAngle) * (bLen * 0.55);
      const sTipY = sy + Math.sin(sAngle) * (bLen * 0.55);

      ctx.shadowColor = (skinColors && skinColors.glowColor) ? skinColors.glowColor : '#06b6d4';
      ctx.strokeStyle = (skinColors && skinColors.id !== 'default') ? skinColors.swordColor : '#ffffff';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sTipX, sTipY);
      ctx.stroke();
    }
    ctx.restore();

    // Red intense samurai eye slits
    if (this.state !== 'KO') {
      ctx.fillStyle = this.config.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.config.color;
      ctx.beginPath();
      if (isR) {
        ctx.moveTo(headX + 1, headY - 3);
        ctx.lineTo(headX + 8, headY - 3);
        ctx.lineTo(headX + 6, headY - 1);
        ctx.bezierCurveTo(headX + 3, headY - 1, headX + 2, headY - 2, headX + 1, headY - 3);
      } else {
        ctx.moveTo(headX - 1, headY - 3);
        ctx.lineTo(headX - 8, headY - 3);
        ctx.lineTo(headX - 6, headY - 1);
        ctx.bezierCurveTo(headX - 3, headY - 1, headX - 2, headY - 2, headX - 1, headY - 3);
      }
      ctx.fill();
    }

    ctx.restore();

    if (isVanish) {
      ctx.restore();
    }
  }
}

// ----------------------------------------------------
// 4. MAIN GAMEPLAY MANAGER/ENGINE CLASS
// ----------------------------------------------------
class ShadowFightingGame {
  private currentScene: 'MENU' | 'SELECT' | 'GAME' = 'MENU';
  private selectedGameMode: GameMode = 'SINGLE_PLAYER';

  private p1Selection: CharacterConfig = CHARACTERS[0];
  private p2Selection: CharacterConfig = CHARACTERS[1];
  private currentSelectorTarget: 'p1' | 'p2' = 'p1';

  // Game Arena Entities
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private p1!: ShadowWarriorSprite;
  private p2!: ShadowWarriorSprite;

  private isMuted: boolean = false;
  private matchTimer: number = 99;
  private roundState: 'INTRO' | 'FIGHT' | 'KO' | 'TIMEOUT' = 'INTRO';
  private timerInterval: any = null;

  private particles: Particle[] = [];
  private keysPressed: { [key: string]: boolean } = {};
  private gameLoopId: number | null = null;
  private frameCount: number = 0;
  
  private hitRegisteredP1: boolean = false;
  private hitRegisteredP2: boolean = false;

  constructor() {
    (window as any).gameInstance = this;
    this.bindDomElements();
    this.setupMenuScene();
  }

  // Bind DOM selectors and click events
  private bindDomElements() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const context = this.canvas.getContext('2d');
    if (context) this.ctx = context;

    // Inisialisasi Canvas Fullscreen Responsif (SIJA)
    this.resizeCanvas();
    window.addEventListener('resize', () => {
      this.resizeCanvas();
    });

    // Floating global handlers
    document.getElementById('global-mute-btn')?.addEventListener('click', () => this.toggleAudioMute());

    // Main Menu Buttons
    document.getElementById('mode-single-btn')?.addEventListener('click', () => this.selectGameMode('SINGLE_PLAYER'));
    document.getElementById('mode-multi-btn')?.addEventListener('click', () => this.selectGameMode('TWO_PLAYER'));
    
    document.getElementById('how-to-play-toggle')?.addEventListener('click', () => {
      gameSounds.playMenuSelect();
      const div = document.getElementById('controls-tutorial');
      div?.classList.toggle('hidden');
    });

    // Hero Selection Actions
    document.getElementById('select-back-btn')?.addEventListener('click', () => this.backToMenuScene());
    document.getElementById('start-battle-btn')?.addEventListener('click', () => this.launchBattle());

    // Character Card item binds
    document.getElementById('hero-card-kage')?.addEventListener('click', () => this.selectHero(CHARACTERS[0]));
    document.getElementById('hero-card-ryu')?.addEventListener('click', () => this.selectHero(CHARACTERS[1]));
    document.getElementById('hero-card-shinobi')?.addEventListener('click', () => this.selectHero(CHARACTERS[2]));

    // Gameplay Arena Controls
    document.getElementById('escape-match-btn')?.addEventListener('click', () => this.quitToMainMenu());
    document.getElementById('rematch-btn')?.addEventListener('click', () => this.refreshRematch());
    document.getElementById('quit-to-menu-btn')?.addEventListener('click', () => this.quitToMainMenu());

    // Global keyboard listeners for game hooks
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
  }

  private resizeCanvas() {
    if (this.canvas) {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
      
      const newGroundY = this.canvas.height - 100;
      if (this.p1) {
        this.p1.groundY = newGroundY;
      }
      if (this.p2) {
        this.p2.groundY = newGroundY;
      }
    }
  }

  // Scene transition helper
  private switchScene(scene: 'MENU' | 'SELECT' | 'GAME') {
    this.currentScene = scene;

    document.getElementById('scene-menu')?.classList.add('hidden');
    document.getElementById('scene-select')?.classList.add('hidden');
    document.getElementById('scene-game')?.classList.add('hidden');

    if (scene === 'MENU') {
      document.getElementById('scene-menu')?.classList.remove('hidden');
    } else if (scene === 'SELECT') {
      document.getElementById('scene-select')?.classList.remove('hidden');
    } else if (scene === 'GAME') {
      document.getElementById('scene-game')?.classList.remove('hidden');
    }
  }

  private toggleAudioMute() {
    gameSounds.init();
    const muted = gameSounds.toggleMute();
    this.isMuted = muted;

    const textSpan = document.getElementById('mute-text');
    const iconSpan = document.getElementById('mute-icon');

    if (textSpan && iconSpan) {
      textSpan.textContent = muted ? 'SOUND OFF' : 'SOUND ON';
      iconSpan.textContent = muted ? '🔇' : '🔊';
    }
  }

  private setupMenuScene() {
    this.switchScene('MENU');
    this.isMuted = gameSounds.getMuteState();
  }

  private selectGameMode(mode: GameMode) {
    gameSounds.playMenuSelect();
    gameSounds.init();
    
    this.selectedGameMode = mode;
    this.currentSelectorTarget = 'p1';

    // Label updater
    const modeLabel = document.getElementById('active-mode-label');
    if (modeLabel) {
      modeLabel.textContent = mode === 'SINGLE_PLAYER' ? 'PLAYER VS BOT AI' : 'LOCAL COUCH 1VS1';
    }

    const p2Header = document.getElementById('p2-header-label');
    if (p2Header) {
      p2Header.textContent = mode === 'SINGLE_PLAYER' ? '=== CHAT BOT OPPONENT ===' : '=== PLAYER 2 ===';
    }

    const bannerText = document.getElementById('selection-banner-instruction');
    if (bannerText) {
      bannerText.textContent = 'PLAYER 1 - SILAHKAN PILIH HERO';
    }

    // Default select
    this.p1Selection = CHARACTERS[0];
    this.p2Selection = CHARACTERS[1];
    this.updateSelectionGridsAndStats();

    if (!this.isMuted) {
      gameSounds.startMusic();
    }

    this.switchScene('SELECT');
  }

  private backToMenuScene() {
    gameSounds.playMenuSelect();
    gameSounds.stopMusic();
    this.switchScene('MENU');
  }

  private selectHero(char: CharacterConfig) {
    gameSounds.playMenuSelect();

    if (this.currentSelectorTarget === 'p1') {
      this.p1Selection = char;
      if (this.selectedGameMode === 'TWO_PLAYER') {
        this.currentSelectorTarget = 'p2';
        const bannerText = document.getElementById('selection-banner-instruction');
        if (bannerText) {
          bannerText.textContent = 'PLAYER 2 - SILAHKAN PILIH HERO';
        }
      }
    } else {
      this.p2Selection = char;
    }

    this.updateSelectionGridsAndStats();
  }

  private updateSelectionGridsAndStats() {
    // Stats displays P1
    const p1Name = document.getElementById('p1-select-name');
    const p1Desc = document.getElementById('p1-select-desc');
    const p1Hp = document.getElementById('p1-stat-hp');
    const p1Speed = document.getElementById('p1-stat-speed');
    const p1Dmg = document.getElementById('p1-stat-damage');
    const p1Special = document.getElementById('p1-stat-special');

    if (p1Name) p1Name.textContent = this.p1Selection.name;
    if (p1Desc) p1Desc.textContent = this.p1Selection.description;
    if (p1Hp) p1Hp.textContent = this.p1Selection.baseHp.toString();
    if (p1Speed) p1Speed.textContent = '●'.repeat(Math.round(this.p1Selection.speed / 1.5)) + '○'.repeat(5 - Math.round(this.p1Selection.speed / 1.5));
    if (p1Dmg) p1Dmg.textContent = '●'.repeat(Math.round(this.p1Selection.damage / 4.4)) + '○'.repeat(5 - Math.round(this.p1Selection.damage / 4.4));
    if (p1Special) p1Special.textContent = this.p1Selection.specialMoveName;

    // Stats displays P2
    const p2Name = document.getElementById('p2-select-name');
    const p2Desc = document.getElementById('p2-select-desc');
    const p2Hp = document.getElementById('p2-stat-hp');
    const p2Speed = document.getElementById('p2-stat-speed');
    const p2Dmg = document.getElementById('p2-stat-damage');
    const p2Special = document.getElementById('p2-stat-special');

    if (p2Name) p2Name.textContent = this.p2Selection.name;
    if (p2Desc) p2Desc.textContent = this.p2Selection.description;
    if (p2Hp) p2Hp.textContent = this.p2Selection.baseHp.toString();
    if (p2Speed) p2Speed.textContent = '●'.repeat(Math.round(this.p2Selection.speed / 1.5)) + '○'.repeat(5 - Math.round(this.p2Selection.speed / 1.5));
    if (p2Dmg) p2Dmg.textContent = '●'.repeat(Math.round(this.p2Selection.damage / 4.4)) + '○'.repeat(5 - Math.round(this.p2Selection.damage / 4.4));
    if (p2Special) p2Special.textContent = this.p2Selection.specialMoveName;

    // Borders glowing classes
    const cardKage = document.getElementById('hero-card-kage');
    const cardRyu = document.getElementById('hero-card-ryu');
    const cardShinobi = document.getElementById('hero-card-shinobi');

    [cardKage, cardRyu, cardShinobi].forEach(c => {
      c?.classList.remove('border-red-500', 'border-cyan-400', 'border-neutral-900');
      c?.classList.add('border-neutral-900');
    });

    const badgeK = document.getElementById('badge-kage');
    const badgeR = document.getElementById('badge-ryu');
    const badgeS = document.getElementById('badge-shinobi');

    [badgeK, badgeR, badgeS].forEach(b => b?.classList.add('hidden'));

    // Highlight card choices
    if (this.p1Selection.id === 'kage') {
      cardKage?.classList.remove('border-neutral-900');
      cardKage?.classList.add('border-red-500');
      badgeK?.classList.remove('hidden');
      badgeK!.textContent = 'P1';
    } else if (this.p1Selection.id === 'ryu') {
      cardRyu?.classList.remove('border-neutral-900');
      cardRyu?.classList.add('border-red-500');
      badgeR?.classList.remove('hidden');
      badgeR!.textContent = 'P1';
    } else if (this.p1Selection.id === 'shinobi') {
      cardShinobi?.classList.remove('border-neutral-900');
      cardShinobi?.classList.add('border-red-500');
      badgeS?.classList.remove('hidden');
      badgeS!.textContent = 'P1';
    }

    // P2 선택 class highlights
    if (this.p2Selection.id === 'kage') {
      cardKage?.classList.remove('border-neutral-900');
      cardKage?.classList.add(this.selectedGameMode === 'TWO_PLAYER' ? 'border-cyan-400' : 'border-red-950/70');
      badgeK?.classList.remove('hidden');
      if (badgeK) badgeK.textContent = this.selectedGameMode === 'TWO_PLAYER' ? 'P2' : 'BOT';
    } else if (this.p2Selection.id === 'ryu') {
      cardRyu?.classList.remove('border-neutral-900');
      cardRyu?.classList.add(this.selectedGameMode === 'TWO_PLAYER' ? 'border-cyan-400' : 'border-red-950/70');
      badgeR?.classList.remove('hidden');
      if (badgeR) badgeR.textContent = this.selectedGameMode === 'TWO_PLAYER' ? 'P2' : 'BOT';
    } else if (this.p2Selection.id === 'shinobi') {
      cardShinobi?.classList.remove('border-neutral-900');
      cardShinobi?.classList.add(this.selectedGameMode === 'TWO_PLAYER' ? 'border-cyan-400' : 'border-red-950/70');
      badgeS?.classList.remove('hidden');
      if (badgeS) badgeS.textContent = this.selectedGameMode === 'TWO_PLAYER' ? 'P2' : 'BOT';
    }
  }

  private launchBattle() {
    gameSounds.playMenuSelect();

    const spawnP1 = this.canvas ? Math.floor(this.canvas.width * 0.22) : 220;
    const spawnP2 = this.canvas ? Math.floor(this.canvas.width * 0.72) : 680;

    // Spawn fighters
    this.p1 = new ShadowWarriorSprite(spawnP1, this.p1Selection, true);
    this.p2 = new ShadowWarriorSprite(spawnP2, this.p2Selection, false);

    // If Single Player Mode, P2 needs a random different select if same
    if (this.selectedGameMode === 'SINGLE_PLAYER' && this.p1Selection.id === this.p2Selection.id) {
      const altOptions = CHARACTERS.filter(c => c.id !== this.p1Selection.id);
      this.p2Selection = altOptions[0] || CHARACTERS[1];
      this.p2 = new ShadowWarriorSprite(spawnP2, this.p2Selection, false);
    }

    // Set UI configurations
    const hP1 = document.getElementById('hud-p1-name');
    const hP2 = document.getElementById('hud-p2-name');
    if (hP1) hP1.textContent = this.p1Selection.name.toUpperCase();
    if (hP2) hP2.textContent = this.p2Selection.name.toUpperCase();

    const keysCheat = document.getElementById('hud-p2-keys-cheat');
    const keysDetail = document.getElementById('hud-p2-keys-detail');
    if (keysCheat && keysDetail) {
      keysCheat.textContent = this.selectedGameMode === 'TWO_PLAYER' ? 'PLAYER 2 (Kanan)' : 'AI OPPONENT LEVEL_1';
      keysDetail.textContent = this.selectedGameMode === 'TWO_PLAYER' 
        ? '←/→: Move | ↑: Jump | ↓: Crouch | Numpad1/2/3: Slashes' 
        : 'Smart tactical bot shadow tracking';
    }

    // HUD bars setups
    this.updateHUDValues();

    // Reset loop attributes
    this.particles = [];
    this.keysPressed = {};
    this.frameCount = 0;
    this.matchTimer = 99;
    this.roundState = 'INTRO';
    this.hitRegisteredP1 = false;
    this.hitRegisteredP2 = false;

    // Show text alerts
    const title = document.getElementById('announcement-title');
    const sub = document.getElementById('announcement-subtitle');
    if (title && sub) {
      title.textContent = 'ROUND 1';
      sub.textContent = 'AWAS DUEL DIMULAI! BERSIAPLAH!';
    }
    document.getElementById('ko-screen-modal')?.classList.add('hidden');
    document.getElementById('round-announcement-overlay')?.classList.remove('hidden', 'fade-out');

    this.switchScene('GAME');

    // Run timer loops
    this.initializeMatchRoundTimer();

    // Clear and start recursive Render Ticks
    if (this.gameLoopId) {
      cancelAnimationFrame(this.gameLoopId);
    }
    this.gameLoopId = requestAnimationFrame(() => this.tick());
  }

  private updateHUDValues() {
    const p1HpFill = document.getElementById('hud-p1-hp-fill');
    const p1HpText = document.getElementById('hud-p1-hp-text');
    const p1ExFill = document.getElementById('hud-p1-energy-fill');
    const p1ExText = document.getElementById('hud-p1-ex-text');

    if (p1HpFill && p1HpText) {
      const pct = (this.p1.hp / this.p1.maxHp) * 100;
      p1HpFill.style.width = `${pct}%`;
      p1HpText.textContent = `${this.p1.hp} / ${this.p1.maxHp} HP`;
    }
    if (p1ExFill && p1ExText) {
      p1ExFill.style.width = `${this.p1.energy}%`;
      p1ExText.textContent = `${this.p1.energy}%` + (this.p1.energy === 100 ? ' [READY (L)]' : '');
    }

    const p2HpFill = document.getElementById('hud-p2-hp-fill');
    const p2HpText = document.getElementById('hud-p2-hp-text');
    const p2ExFill = document.getElementById('hud-p2-energy-fill');
    const p2ExText = document.getElementById('hud-p2-ex-text');

    if (p2HpFill && p2HpText) {
      const pct = (this.p2.hp / this.p2.maxHp) * 100;
      p2HpFill.style.width = `${pct}%`;
      p2HpText.textContent = `${this.p2.hp} / ${this.p2.maxHp} HP`;
    }
    if (p2ExFill && p2ExText) {
      p2ExFill.style.width = `${this.p2.energy}%`;
      p2ExText.textContent = `${this.p2.energy}%` + (this.p2.energy === 100 ? ` [READY]` : '');
    }
  }

  private initializeMatchRoundTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    let introElapsed = 0;
    let secondsCounter = 0;
    this.timerInterval = setInterval(() => {
      if (this.roundState === 'INTRO') {
        introElapsed += 100;
        if (introElapsed === 600) {
          const title = document.getElementById('announcement-title');
          if (title) title.textContent = 'MULAI (FIGHT!)';
        } else if (introElapsed >= 1000) {
          this.roundState = 'FIGHT';
          document.getElementById('round-announcement-overlay')?.classList.add('hidden');
        }
      } else if (this.roundState === 'FIGHT') {
        secondsCounter += 100;
        if (secondsCounter >= 1000) {
          secondsCounter = 0;
          this.matchTimer--;
          
          const hudTimer = document.getElementById('hud-timer');
          if (hudTimer) hudTimer.textContent = this.matchTimer.toString();

          if (this.matchTimer <= 0) {
            this.roundState = 'TIMEOUT';
            clearInterval(this.timerInterval);
            this.evaluateWhoWinsMatch();
          }
        }
      }
    }, 100);
  }

  private evaluateWhoWinsMatch() {
    gameSounds.stopMusic();
    gameSounds.playKo();

    let winName = 'DRAW';
    let earnedCoins = 0;

    if (this.p1.hp > this.p2.hp) {
      winName = this.p1Selection.name;
      earnedCoins = 30; // 30 coins for Player 1 win
    } else if (this.p2.hp > this.p1.hp) {
      winName = this.p2Selection.name;
      if (this.selectedGameMode === 'TWO_PLAYER') {
        earnedCoins = 30; // 30 coins if Player 2 wins in Couch Local VS
      } else {
        earnedCoins = 5; // 5 coins consolation if AI bot wins
      }
    }

    if (earnedCoins > 0 && typeof (window as any).awardCoins === 'function') {
      (window as any).awardCoins(earnedCoins);
      winName += ` (+${earnedCoins} KOIN 💰)`;
    }

    const winnerText = document.getElementById('match-winner-name');
    if (winnerText) winnerText.textContent = winName;

    document.getElementById('ko-screen-modal')?.classList.remove('hidden');
  }

  private quitToMainMenu() {
    gameSounds.playMenuSelect();
    gameSounds.stopMusic();
    
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.gameLoopId) cancelAnimationFrame(this.gameLoopId);

    this.switchScene('MENU');
  }

  private refreshRematch() {
    this.launchBattle();
  }

  // KEYBOARD DELEGATIONS
  private handleKeyDown(e: KeyboardEvent) {
    if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    const code = e.code;
    this.keysPressed[code] = true;

    if (this.roundState !== 'FIGHT') return;

    // Fast trigger Light, Heavy, Special to avoid frame drop
    // Player 1 triggers J, K, L
    if (this.p1.state !== 'HIT' && this.p1.state !== 'KO') {
      if (code === 'KeyJ') {
         this.p1.triggerAttack('LIGHT');
         this.hitRegisteredP1 = false;
      } else if (code === 'KeyK') {
         this.p1.triggerAttack('HEAVY');
         this.hitRegisteredP1 = false;
      } else if (code === 'KeyL') {
         const pre = this.p1.energy;
         this.p1.triggerSpecial();
         if (pre === 100) this.hitRegisteredP1 = false;
      }
    }

    // Player 2 triggers
    if (this.selectedGameMode === 'TWO_PLAYER' && this.p2.state !== 'HIT' && this.p2.state !== 'KO') {
      if (code === 'Numpad1' || code === 'Digit1') {
        this.p2.triggerAttack('LIGHT');
        this.hitRegisteredP2 = false;
      } else if (code === 'Numpad2' || code === 'Digit2') {
        this.p2.triggerAttack('HEAVY');
        this.hitRegisteredP2 = false;
      } else if (code === 'Numpad3' || code === 'Digit3') {
        const pre = this.p2.energy;
        this.p2.triggerSpecial();
        if (pre === 100) this.hitRegisteredP2 = false;
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keysPressed[e.code] = false;

    // Instantly reset duck posture
    if (e.code === 'KeyS') {
      this.p1.crouch(false);
      this.p1.setBlock(false);
    }
    if (this.selectedGameMode === 'TWO_PLAYER' && e.code === 'ArrowDown') {
      this.p2.crouch(false);
      this.p2.setBlock(false);
    }
  }

  // Particles generator systems
  private generateSparks(x: number, y: number, color: string, count: number, speedMultiplier = 1) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 4 + 2) * speedMultiplier;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        color,
        size: Math.random() * 3.5 + 1.2,
        alpha: 1,
        life: 0,
        maxLife: Math.random() * 25 + 12
      });
    }
  }

  private generateBloodMist(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y: y + (Math.random() * 20 - 10),
        vx: (Math.random() * 3 - 1.5),
        vy: (Math.random() * -2 - 0.5),
        color,
        size: Math.random() * 10 + 4,
        alpha: 0.7,
        life: 0,
        maxLife: Math.random() * 35 + 20
      });
    }
  }

  // ----------------------------------------------------
  // 5. ANIMATION RENDERS REAL-TIME TICK LOOP (60 FPS)
  // ----------------------------------------------------
  private tick() {
    this.frameCount++;

    // Clear view with slate glow nighttime gradient
    this.ctx.fillStyle = '#050510';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. CELESTIAL BACKGROUND OBJECTS DRAWING
    const moonX = this.canvas.width / 2;
    const moonY = this.canvas.height * 0.33;
    
    this.ctx.save();
    const grad = this.ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 140);
    grad.addColorStop(0, 'rgba(239, 68, 68, 0.4)');
    grad.addColorStop(0.5, 'rgba(239, 68, 68, 0.1)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    this.ctx.fillStyle = grad;
    this.ctx.beginPath();
    this.ctx.arc(moonX, moonY, 140, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#1c080d';
    this.ctx.beginPath();
    this.ctx.arc(moonX, moonY, 70, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    // Paralax Far mountains (Resolusi Dinamis responsif)
    this.ctx.fillStyle = '#010107';
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.canvas.height);
    this.ctx.lineTo(this.canvas.width * 0.08, this.canvas.height - 220);
    this.ctx.lineTo(this.canvas.width * 0.26, this.canvas.height - 140);
    this.ctx.lineTo(this.canvas.width * 0.50, this.canvas.height - 270);
    this.ctx.lineTo(this.canvas.width * 0.75, this.canvas.height - 130);
    this.ctx.lineTo(this.canvas.width, this.canvas.height - 260);
    this.ctx.lineTo(this.canvas.width, this.canvas.height);
    this.ctx.closePath();
    this.ctx.fill();

    // Bamboo stalks parallax
    this.ctx.strokeStyle = 'rgba(10, 10, 15, 0.82)';
    this.ctx.fillStyle = 'rgba(10, 10, 15, 0.82)';
    const stalkXCoords = [
      this.canvas.width * 0.08,
      this.canvas.width * 0.20,
      this.canvas.width * 0.32,
      this.canvas.width * 0.67,
      this.canvas.width * 0.82,
      this.canvas.width * 0.91
    ];
    stalkXCoords.forEach((sx, idx) => {
      this.ctx.save();
      this.ctx.lineWidth = 14;
      this.ctx.beginPath();
      this.ctx.moveTo(sx, this.canvas.height);
      const breezeSway = Math.sin(this.frameCount / 75 + idx) * 3.5;
      this.ctx.quadraticCurveTo(sx, this.canvas.height - 270, sx + breezeSway, -40);
      this.ctx.stroke();

      this.ctx.lineWidth = 2.5;
      this.ctx.beginPath();
      this.ctx.moveTo(sx + breezeSway * 0.7, this.canvas.height - 230);
      this.ctx.lineTo(sx - 35 + breezeSway, this.canvas.height - 260);
      this.ctx.moveTo(sx + breezeSway * 0.8, this.canvas.height - 340);
      this.ctx.lineTo(sx + 35 + breezeSway, this.canvas.height - 360);
      this.ctx.stroke();
      this.ctx.restore();
    });

    // Determine current ground levels
    const groundLevelY = this.p1 ? this.p1.groundY : (this.canvas.height - 100);

    // 2. STAGE PLATFORM STONE DECK
    this.ctx.fillStyle = '#0d0d12';
    this.ctx.fillRect(0, groundLevelY, this.canvas.width, this.canvas.height - groundLevelY);
    this.ctx.fillStyle = '#060609';
    this.ctx.fillRect(0, groundLevelY + 5, this.canvas.width, this.canvas.height - groundLevelY - 5);

    // Stone joints
    this.ctx.strokeStyle = '#282832';
    this.ctx.lineWidth = 1.5;
    for (let tx = 0; tx <= this.canvas.width; tx += 65) {
      this.ctx.beginPath();
      this.ctx.moveTo(tx, groundLevelY);
      this.ctx.lineTo(tx - 11, this.canvas.height);
      this.ctx.stroke();
    }
    this.ctx.beginPath();
    this.ctx.moveTo(0, groundLevelY);
    this.ctx.lineTo(this.canvas.width, groundLevelY);
    this.ctx.strokeStyle = 'rgba(239, 68, 68, 0.2)';
    this.ctx.stroke();

    // 3. UPDATE FIGHTERS IF ACTIVE FIGHT STATE
    if (this.roundState === 'FIGHT') {
      // P1 input moves
      if (this.p1.state !== 'HIT' && this.p1.state !== 'KO') {
        if (this.keysPressed['KeyA']) {
          this.p1.move('left');
        } else if (this.keysPressed['KeyD']) {
          this.p1.move('right');
        }

        if (this.keysPressed['KeyW']) {
          this.p1.jump();
        }

        if (this.keysPressed['KeyS']) {
          if (this.keysPressed['KeyA'] || this.keysPressed['KeyD']) {
            this.p1.setBlock(true);
          } else {
            this.p1.crouch(true);
          }
        }
      }

      // 2 Player Inputs
      if (this.selectedGameMode === 'TWO_PLAYER' && this.p2.state !== 'HIT' && this.p2.state !== 'KO') {
        if (this.keysPressed['ArrowLeft']) {
          this.p2.move('left');
        } else if (this.keysPressed['ArrowRight']) {
          this.p2.move('right');
        }

        if (this.keysPressed['ArrowUp']) {
          this.p2.jump();
        }

        if (this.keysPressed['ArrowDown']) {
          this.p2.crouch(true);
        }
      }

      // Single Player BOT logic controls
      if (this.selectedGameMode === 'SINGLE_PLAYER' && this.p2.state !== 'HIT' && this.p2.state !== 'KO') {
        const gap = Math.abs(this.p2.x - this.p1.x);

        if (this.p2.config.id === 'shinobi' && this.p2.state === 'SPECIAL' && this.p2.stateTimer === 6) {
          this.p2.x = this.p1.x + (this.p1.facing === 'right' ? -75 : 75);
          this.generateSparks(this.p2.x, this.p2.y + this.p2.height / 2, '#22d3ee', 12, 1.4);
        }

        if (!this.p2.isAttacking()) {
          if (gap > this.p2.config.range * 0.85) {
            this.p2.move(this.p1.x > this.p2.x ? 'right' : 'left');
          } else {
            const odds = Math.random();
            if (this.p1.isAttacking() && this.p1.stateTimer < 5 && odds < 0.6) {
              this.p2.crouch(true); // AI block crouching
            } else if (odds < 0.048) {
              if (this.p2.energy >= 100 && Math.random() < 0.75) {
                this.p2.triggerSpecial();
                this.hitRegisteredP2 = false;
              } else {
                const triggerType = Math.random() < 0.7 ? 'LIGHT' : 'HEAVY';
                this.p2.triggerAttack(triggerType);
                this.hitRegisteredP2 = false;
              }
            }
          }
        }
      }

      // Special Shinobi Blink execution triggers on frame 6
      if (this.p1.config.id === 'shinobi' && this.p1.state === 'SPECIAL' && this.p1.stateTimer === 6) {
        this.p1.x = this.p2.x + (this.p2.facing === 'right' ? -75 : 75);
        this.generateSparks(this.p1.x, this.p1.y + this.p1.height / 2, '#22d3ee', 12, 1.4);
      }
      if (this.selectedGameMode === 'TWO_PLAYER' && this.p2.config.id === 'shinobi' && this.p2.state === 'SPECIAL' && this.p2.stateTimer === 6) {
        this.p2.x = this.p1.x + (this.p1.facing === 'right' ? -75 : 75);
        this.generateSparks(this.p2.x, this.p2.y + this.p2.height / 2, '#22d3ee', 12, 1.4);
      }
    }

    // Real-time evaluation of player directional holding back
    this.p1.isHoldingBack = (this.p1.facing === 'left' && !!this.keysPressed['KeyD']) || 
                            (this.p1.facing === 'right' && !!this.keysPressed['KeyA']);

    if (this.selectedGameMode === 'TWO_PLAYER') {
      this.p2.isHoldingBack = (this.p2.facing === 'left' && !!this.keysPressed['ArrowRight']) || 
                              (this.p2.facing === 'right' && !!this.keysPressed['ArrowLeft']);
    } else {
      // AI Bot uses simple predictive defense if opponent is actively attacking and in range
      const gap = Math.abs(this.p2.x - this.p1.x);
      this.p2.isHoldingBack = (this.p1.isAttacking() && gap < this.p2.config.range * 1.15 && Math.random() < 0.45);
    }

    // Process physics and state tickers
    this.p1.update(this.p2);
    this.p2.update(this.p1);

    // SWORD COLLISIONS CYCLE P1 -> P2
    const p1Sword = this.p1.getSwordHitbox();
    const p2Body = this.p2.getBodyHitbox();

    if (p1Sword && p2Body && !this.hitRegisteredP1) {
      if (p1Sword.x < p2Body.x + p2Body.width &&
          p1Sword.x + p1Sword.width > p2Body.x &&
          p1Sword.y < p2Body.y + p2Body.height &&
          p1Sword.y + p1Sword.height > p2Body.y) {
        
        let dmg = this.p1.config.damage;
        if (this.p1.state === 'ATTACK_HEAVY') dmg *= 1.45;
        if (this.p1.state === 'SPECIAL') dmg *= 1.8;

        const bulletDmg = Math.round(dmg);
        const forceKnock = this.p1.state === 'ATTACK_HEAVY' ? 9.2 : (this.p1.state === 'SPECIAL' ? 14.8 : 5.4);

        const outcome = this.p2.takeDamage(bulletDmg, forceKnock, this.p1.facing);
        this.hitRegisteredP1 = true;
        this.p1.hasHitOpponentThisSwing = true; // register successful connection (prevents whiff punishment)

        const impactX = this.p1.facing === 'right' ? p2Body.x : p2Body.x + p2Body.width;
        const impactY = p1Sword.y + p1Sword.height / 2;

        if (outcome === 'BLOCKED') {
          this.generateSparks(impactX, impactY, '#06b6d4', 22, 1.4); // Beautiful light cyan sparks on block!
        } else {
          this.generateBloodMist(impactX, impactY, this.p2.config.color, 12);
          this.generateSparks(impactX, impactY, '#ffffff', 10, 1.3);
          
          this.p1.energy = Math.min(this.p1.maxEnergy, this.p1.energy + 15);
          this.p2.energy = Math.min(this.p2.maxEnergy, this.p2.energy + 10);
        }

        // Check if dead KO
        if (this.p2.hp <= 0) {
          this.roundState = 'KO';
          if (this.timerInterval) clearInterval(this.timerInterval);
          this.evaluateWhoWinsMatch();
        }
      }
    }

    // SWORD COLLISIONS CYCLE P2 -> P1
    const p2Sword = this.p2.getSwordHitbox();
    const p1Body = this.p1.getBodyHitbox();

    if (p2Sword && p1Body && !this.hitRegisteredP2) {
      if (p2Sword.x < p1Body.x + p1Body.width &&
          p2Sword.x + p2Sword.width > p1Body.x &&
          p2Sword.y < p1Body.y + p1Body.height &&
          p2Sword.y + p2Sword.height > p1Body.y) {
        
        let dmg = this.p2.config.damage;
        if (this.p2.state === 'ATTACK_HEAVY') dmg *= 1.45;
        if (this.p2.state === 'SPECIAL') dmg *= 1.8;

        const bulletDmg = Math.round(dmg);
        const forceKnock = this.p2.state === 'ATTACK_HEAVY' ? 9.2 : (this.p2.state === 'SPECIAL' ? 14.8 : 5.4);

        const outcome = this.p1.takeDamage(bulletDmg, forceKnock, this.p2.facing);
        this.hitRegisteredP2 = true;
        this.p2.hasHitOpponentThisSwing = true; // register successful connection (prevents whiff punishment)

        const impactX = this.p2.facing === 'right' ? p1Body.x : p1Body.x + p1Body.width;
        const impactY = p2Sword.y + p2Sword.height / 2;

        if (outcome === 'BLOCKED') {
          this.generateSparks(impactX, impactY, '#06b6d4', 22, 1.4); // Beautiful light cyan sparks on block!
        } else {
          this.generateBloodMist(impactX, impactY, this.p1.config.color, 12);
          this.generateSparks(impactX, impactY, '#ffffff', 10, 1.3);
          
          this.p2.energy = Math.min(this.p2.maxEnergy, this.p2.energy + 15);
          this.p1.energy = Math.min(this.p1.maxEnergy, this.p1.energy + 10);
        }

        // Check if dead KO
        if (this.p1.hp <= 0) {
          this.roundState = 'KO';
          if (this.timerInterval) clearInterval(this.timerInterval);
          this.evaluateWhoWinsMatch();
        }
      }
    }

    // Draw characters models
    this.p1.draw(this.ctx, this.frameCount);
    this.p2.draw(this.ctx, this.frameCount);

    // Update floating HUD values
    this.updateHUDValues();

    // 4. CHERRY BLOSSOMS AND DRIFTING LEAVES EFFECTS (PARTICLES SCATTER)
    if (Math.random() < 0.055) {
      this.particles.push({
        x: Math.random() * -100,
        y: Math.random() * 320,
        vx: Math.random() * 2 + 1.1,
        vy: Math.random() * 0.5 + 0.35,
        color: this.frameCount % 2 === 0 ? 'rgba(239, 68, 68, 0.42)' : 'rgba(127, 29, 29, 0.32)',
        size: Math.random() * 5 + 3.0,
        alpha: 0.8,
        life: 0,
        maxLife: 380,
      });
    }

    // Stride friction dust
    if (this.p1.state === 'WALK' && this.p1.isGrounded && Math.random() < 0.15) {
      this.particles.push({
        x: this.p1.x + this.p1.width / 2 + (this.p1.facing === 'right' ? -15 : 15),
        y: this.p1.groundY - 3,
        vx: this.p1.facing === 'right' ? -1.8 : 1.8,
        vy: -0.8,
        color: 'rgba(50, 50, 60, 0.22)',
        size: Math.random() * 4 + 2,
        alpha: 0.5,
        life: 0,
        maxLife: 18
      });
    }

    // Process particles draw and filter ticks
    this.particles.forEach((p) => {
      p.life++;
      p.x += p.vx;
      p.y += p.vy;

      if (p.color.startsWith('rgba(50,')) {
        p.vy -= 0.015;
        p.alpha = Math.max(0, 0.5 - p.life / p.maxLife);
      } else if (p.color.includes('rgba(239') || p.color.includes('rgba(127')) {
        p.vy += Math.sin(this.frameCount / 38) * 0.035;
        p.alpha = Math.max(0, 0.8 - p.life / p.maxLife);
      } else {
        p.alpha = Math.max(0, 1.0 - p.life / p.maxLife);
      }

      this.ctx.save();
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.alpha;
      this.ctx.beginPath();
      if (p.size > 5.2) {
        this.ctx.ellipse(p.x, p.y, p.size, p.size / 2, Math.PI / 4, 0, Math.PI * 2);
      } else {
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      }
      this.ctx.fill();
      this.ctx.restore();
    });

    this.particles = this.particles.filter((p) => p.life < p.maxLife);

    // Keep loop active
    if (this.currentScene === 'GAME') {
      this.gameLoopId = requestAnimationFrame(() => this.tick());
    }
  }
}

// Instantiate gameplay on window load
window.addEventListener('DOMContentLoaded', () => {
  new ShadowFightingGame();
  if (typeof (window as any).initializeShopEventListeners === 'function') {
    (window as any).initializeShopEventListeners();
  }
});
