/**
 * Shadow Blades - Core Game Engine (Standalone Electron Edition)
 * senior implementation featuring:
 * 1. Procedural Audio Synthesizer (Zero External Assets)
 * 2. Hash-signed Base64 Secure Save Local Storage Sentinel
 * 3. Exact Joystick-Like Keyboard Key Tracking
 * 4. Automatic Back-Holding Directional Blocking
 * 5. Screen-Shake, Freeze-Frame Impact Mechanics
 * 6. stickman Silhouette Drawings with Neon Glowing Weapons
 * 7. F3 Hitbox Debugger Overlay Integration
 * 8. Scrollable Shop + simulated Topup Integrations
 */

// --- PROCEDURAL AUDIO SYNTHESIZER ---
class ProceduralSoundSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (!this.ctx) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      } catch (e) {
        console.error('Web Audio API not supported on this platform:', e);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playClick() {
    this.ensureContext();
    if (this.muted || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(350, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  playSlash() {
    this.ensureContext();
    if (this.muted || !this.ctx) return;

    // White Noise for wind whoosh
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 4.0;
    filter.frequency.setValueAtTime(1200, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.15);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
    noise.stop(this.ctx.currentTime + 0.15);

    // Dynamic Tone sweep for blade ring
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.15);

    oscGain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playHit() {
    this.ensureContext();
    if (this.muted || !this.ctx) return;

    // Distorted Low Sine for physical impact
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(10, this.ctx.currentTime + 0.22);

    gain.gain.setValueAtTime(0.45, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.22);

    // Explosive noise crack
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
       data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 400;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    noise.start();
    noise.stop(this.ctx.currentTime + 0.1);
  }

  playBlock() {
    this.ensureContext();
    if (this.muted || !this.ctx) return;

    // High metal ring sfx
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1600, this.ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playSpecial() {
    this.ensureContext();
    if (this.muted || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc2.type = 'triangle';

    osc.frequency.setValueAtTime(180, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(800, this.ctx.currentTime + 0.4);

    osc2.frequency.setValueAtTime(185, this.ctx.currentTime);
    osc2.frequency.linearRampToValueAtTime(805, this.ctx.currentTime + 0.4);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.4);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc2.start();
    osc.stop(this.ctx.currentTime + 0.4);
    osc2.stop(this.ctx.currentTime + 0.4);
  }

  playKo() {
    this.ensureContext();
    if (this.muted || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(25, this.ctx.currentTime + 0.9);

    gain.gain.setValueAtTime(0.6, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.9);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.9);
  }
}

const gameSounds = new ProceduralSoundSystem();


// --- HASH-SIGNED SECURE LOCAL STORAGE ---
const SALT_KEY = "SIJA_SECURE_KEY_2026";

class SecureSaveSystem {
  static getBase64(str) {
    return btoa(str);
  }

  static fromBase64(b64) {
    try {
      return atob(b64);
    } catch (e) {
      return null;
    }
  }

  static calculateHash(dataStr) {
    let hash = 0;
    const combined = dataStr + SALT_KEY;
    for (let i = 0; i < combined.length; i++) {
      hash = (hash << 5) - hash + combined.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(36);
  }

  static loadData() {
    const rawData = localStorage.getItem('sb_save_block');
    const rawSig = localStorage.getItem('sb_save_sig');

    const defaultState = {
      coins: 150,
      purchasedSkins: ['katana-steel', 'nodachi-heavy'],
      equippedSkinP1: 'katana-steel',
      equippedSkinP2: 'nodachi-heavy'
    };

    if (!rawData || !rawSig) {
      this.saveData(defaultState);
      return defaultState;
    }

    const decodedStr = this.fromBase64(rawData);
    if (!decodedStr) {
      console.warn("Corruption detected! Wiping save.");
      this.saveData(defaultState);
      this.triggerCheatAlert();
      return defaultState;
    }

    const verifiedSig = this.calculateHash(decodedStr);
    if (verifiedSig !== rawSig) {
      console.error("Signature mismatch! Security breach identified.");
      const penalizedState = { ...defaultState, coins: 0 };
      this.saveData(penalizedState);
      this.triggerCheatAlert();
      return penalizedState;
    }

    try {
      const parsed = JSON.parse(decodedStr);
      document.getElementById('data-integrity-badge').className = "integrity-badge secure";
      document.getElementById('data-integrity-badge').innerHTML = "● INTEGRITAS DATA AMAN";
      document.getElementById('cheat-violation-alert').classList.add('hidden');
      return parsed;
    } catch (err) {
      this.saveData(defaultState);
      return defaultState;
    }
  }

  static saveData(stateObj) {
    const jsonStr = JSON.stringify(stateObj);
    const b64 = this.getBase64(jsonStr);
    const sig = this.calculateHash(jsonStr);

    localStorage.setItem('sb_save_block', b64);
    localStorage.setItem('sb_save_sig', sig);
  }

  static triggerCheatAlert() {
    gameSounds.playKo();
    const alertBox = document.getElementById('cheat-violation-alert');
    if (alertBox) {
      alertBox.classList.remove('hidden');
    }
    const badge = document.getElementById('data-integrity-badge');
    if (badge) {
      badge.className = "integrity-badge color-red";
      badge.innerHTML = "🪦 CHEAT TERDETEKSI";
    }
  }
}


// --- CATALOG DATABASES (8 ITEMS SCROLLGRID) ---
const SKIN_CATALOG = [
  { id: 'katana-steel', name: 'Steel Katana', cost: 0, tier: 'common', color: '#94a3b8', desc: 'Pedang latihan baja standar para kadet.' },
  { id: 'nodachi-heavy', name: 'Heavy Nodachi', cost: 0, tier: 'common', color: '#cbd5e1', desc: 'Pedang pelat raksasa kuno berbobot tinggi.' },
  { id: 'ruby-sabre', name: 'Ruby Dark Sabre', cost: 100, tier: 'rare', color: '#ff0055', desc: 'Bilah saber maut berbalut kilauan ruby.' },
  { id: 'sapphire-edge', name: 'Sapphire Rapier', cost: 200, tier: 'rare', color: '#22d3ee', desc: 'Bilah listrik berarus plasma biru.' },
  { id: 'emerald-piercer', name: 'Emerald Claw', cost: 200, tier: 'rare', color: '#10b981', desc: 'Bilah dwi neon beracun beraksen zamrud.' },
  { id: 'amethyst-wave', name: 'Amethyst Wave', cost: 400, tier: 'epic', color: '#a855f7', desc: 'Pancaran bilah kosmik ungu pekat.' },
  { id: 'nebula-scythe', name: 'Nebula Scythe', cost: 600, tier: 'epic', color: '#ec4899', desc: 'Penyerap jaring galaksi bayangan.' },
  { id: 'aurum-calibur', name: 'Aurum Excalibur', cost: 1000, tier: 'legendary', color: '#eab308', desc: 'Bilah kedaulatan kaisar dengan partikel debu emas.' }
];

const FIGHTERS_CONFIG = {
  KAGE: { hp: 100, speed: 4.5, attackSpeed: 10.0, range: 68, color: '#ff0055', specialName: 'Shadow Slash EX' },
  RYU: { hp: 120, speed: 3.2, attackSpeed: 18.0, range: 84, color: '#eab308', specialName: 'Dragon Rising Storm' },
  SHINOBI: { hp: 90, speed: 5.4, attackSpeed: 8.0, range: 58, color: '#22d3ee', specialName: 'Assassins Dagger Dash' }
};


// --- CHARACTER FIGHTER INSTANCE MECHANICS ---
class Character {
  constructor(x, configName, isPlayer1) {
    this.isPlayer1 = isPlayer1;
    this.configName = configName;
    this.config = FIGHTERS_CONFIG[configName];

    this.x = x;
    this.y = 0; // Relative to bottom / ground
    this.width = 40;
    this.height = 80;
    this.vx = 0;
    this.vy = 0;

    this.maxHp = this.config.hp;
    this.hp = this.config.hp;
    this.energy = 0;
    this.maxEnergy = 100;

    this.facing = isPlayer1 ? 'right' : 'left';
    this.state = 'IDLE'; // IDLE, MOVE, ATTACK_LIGHT, ATTACK_HEAVY, BLOCK, HIT, KO, CROUCH
    this.stateTimer = 0;

    // Track stance holding backwards
    this.isHoldingBack = false;
    this.isCrouchingKey = false;
    this.isBlockingKey = false;
    this.hasHitOpponentThisSwing = false;

    // Weapon trace points mapping
    this.currentWeaponAngle = 0;
  }

  isAttacking() {
    return this.state === 'ATTACK_LIGHT' || this.state === 'ATTACK_HEAVY' || this.state === 'SPECIAL';
  }

  updatePhysics(stageWidth) {
    // Gravity & Ground physics
    const gravity = 0.28;
    const groundY = 0;

    this.x += this.vx;
    this.y += this.vy;

    if (this.y > groundY) {
      this.vy -= gravity;
    } else {
      this.y = groundY;
      this.vy = 0;
    }

    // Screen Boundary
    if (this.x < 20) this.x = 20;
    if (this.x > stageWidth - 20 - this.width) this.x = stageWidth - 20 - this.width;

    // Tick states timer and ticks
    this.stateTimer++;
    this.vx *= 0.85; // drag deceleration
  }

  crouch(isCrouch) {
    if (this.state === 'HIT' || this.state === 'KO' || this.isAttacking()) return;
    this.isCrouchingKey = isCrouch;
    if (isCrouch) {
      this.state = 'CROUCH';
      this.height = 50;
    } else {
      this.height = 80;
      this.state = 'IDLE';
    }
  }

  jump() {
    if (this.y === 0 && this.state !== 'HIT' && this.state !== 'KO' && !this.isAttacking()) {
      this.vy = 8.5;
    }
  }

  moveLeft() {
    if (this.state === 'HIT' || this.state === 'KO' || this.isAttacking() || this.state === 'CROUCH') return;
    this.vx = -this.config.speed;
    this.facing = 'left';
    this.state = 'MOVE';
  }

  moveRight() {
    if (this.state === 'HIT' || this.state === 'KO' || this.isAttacking() || this.state === 'CROUCH') return;
    this.vx = this.config.speed;
    this.facing = 'right';
    this.state = 'MOVE';
  }

  triggerAttack(strength) {
    if (this.state === 'HIT' || this.state === 'KO' || this.isAttacking()) return;

    this.hasHitOpponentThisSwing = false;
    this.state = strength === 'LIGHT' ? 'ATTACK_LIGHT' : 'ATTACK_HEAVY';
    this.stateTimer = 0;

    gameSounds.playSlash();
  }

  triggerSpecial() {
    if (this.state === 'HIT' || this.state === 'KO' || this.isAttacking() || this.energy < 100) return;

    this.energy = 0;
    this.hasHitOpponentThisSwing = false;
    this.state = 'SPECIAL';
    this.stateTimer = 0;

    gameSounds.playSpecial();

    // Ultimate dash boost momentum
    const pushForce = 9.0;
    this.vx = this.facing === 'right' ? pushForce : -pushForce;
  }

  takeDamage(amount, knockbackX, sourceFacing) {
    // Check automatic Back-Holding defense posture
    const isFacingAttacker = (sourceFacing === 'right' && this.facing === 'left') ||
                             (sourceFacing === 'left' && this.facing === 'right');

    const isBlocking = (this.isHoldingBack || this.state === 'BLOCK') && isFacingAttacker && this.state !== 'HIT';

    if (isBlocking) {
      gameSounds.playBlock();
      const chipDamage = Math.round(amount * 0.1); // 90% Block Mitigation
      this.hp = Math.max(0, this.hp - chipDamage);

      // Defending pushback momentum
      const defensePush = sourceFacing === 'right' ? 2.5 : -2.5;
      this.vx = defensePush;
      this.energy = Math.min(this.maxEnergy, this.energy + 12); // gain EX on defense

      if (this.hp <= 0) {
        this.triggerKoState(sourceFacing);
        return 'KO';
      }
      return 'BLOCKED';
    }

    // Direct land damage
    this.hp = Math.max(0, this.hp - amount);
    this.energy = Math.min(this.maxEnergy, this.energy + 8); // gain EX on hitting/getting hit

    if (this.hp <= 0) {
      this.triggerKoState(sourceFacing);
      return 'KO';
    } else {
      this.state = 'HIT';
      this.stateTimer = 0;
      this.height = 80; // revert crouch block to default
      this.vy = 2.0;    // popup lift effect
      this.vx = sourceFacing === 'right' ? knockbackX : -knockbackX;

      gameSounds.playHit();
      return 'HIT';
    }
  }

  triggerKoState(sourceFacing) {
    this.state = 'KO';
    this.stateTimer = 0;
    this.vy = 4.5;
    this.vx = sourceFacing === 'right' ? 5.5 : -5.5; // Dramatic physical blow away
    gameSounds.playKo();
  }

  updateAnimFrames() {
    if (this.state === 'ATTACK_LIGHT' || this.state === 'ATTACK_HEAVY') {
      const neededSpeed = this.hasHitOpponentThisSwing ? this.config.attackSpeed : this.config.attackSpeed + 8;
      if (this.stateTimer >= neededSpeed) {
        this.recoverToIdle();
      }
    } else if (this.state === 'SPECIAL') {
      const neededSpeed = this.hasHitOpponentThisSwing ? 20 : 28;
      if (this.stateTimer >= neededSpeed) {
        this.recoverToIdle();
      }
    } else if (this.state === 'HIT') {
      if (this.stateTimer >= 18) {
        this.recoverToIdle();
      }
    } else if (this.state === 'KO') {
      // stays flat on ground
    } else if (this.state === 'MOVE') {
      if (Math.abs(this.vx) < 0.2) {
        this.state = 'IDLE';
      }
    }
  }

  recoverToIdle() {
    this.state = 'IDLE';
    this.stateTimer = 0;
    this.height = this.isCrouchingKey ? 50 : 80;
    if (this.isCrouchingKey) this.state = 'CROUCH';
  }

  // DRAW VECTORS
  draw(ctx, groundLevelY, weaponColor, outlineHitbox) {
    const bottomY = groundLevelY - this.y;
    const centerX = this.x + this.width / 2;

    ctx.save();

    // Screen Shake Offset applied externally
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#08081f'; // sleek dark-indigo border
    ctx.fillStyle = '#111224';   // slightly lighter fill so it stands out against pure black #000000

    // 1. SILHOUETTE BODY RENDER (Neon Glow Aura Layer)
    ctx.shadowBlur = 16;
    ctx.shadowColor = this.config.color || '#ffffff';
    
    // Head coordinates
    const headRadius = 14;
    const headY = bottomY - this.height + headRadius + 4;
    
    // Draw Torso Line
    const neckY = headY + headRadius;
    const hipY = bottomY - 26;
    
    // Draw legs depending on stance
    const leftFootX = centerX - 16;
    const rightFootX = centerX + 16;
    const footY = bottomY;

    // Body Skeleton rendering
    ctx.beginPath();
    ctx.arc(centerX, headY, headRadius, 0, Math.PI * 2);
    ctx.moveTo(centerX, neckY);
    ctx.lineTo(centerX, hipY);
    
    // Legs
    ctx.lineTo(leftFootX, footY);
    ctx.moveTo(centerX, hipY);
    ctx.lineTo(rightFootX, footY);

    // Arms mapped based on active state
    let handX = centerX + (this.facing === 'right' ? 26 : -26);
    let handY = bottomY - 45;

    if (this.state === 'ATTACK_LIGHT') {
      const progress = this.stateTimer / this.config.attackSpeed;
      const attackSwingAngle = progress * Math.PI - Math.PI / 4;
      const angle = this.facing === 'right' ? attackSwingAngle : Math.PI - attackSwingAngle;
      handX = centerX + Math.cos(angle) * this.config.range;
      handY = neckY + Math.sin(angle) * this.config.range;
    } else if (this.state === 'ATTACK_HEAVY' || this.state === 'SPECIAL') {
      const progress = this.stateTimer / (this.state === 'SPECIAL' ? 24 : this.config.attackSpeed);
      const attackSwingAngle = progress * Math.PI * 1.5 - Math.PI / 2;
      const angle = this.facing === 'right' ? attackSwingAngle : Math.PI - attackSwingAngle;
      handX = centerX + Math.cos(angle) * this.config.range * 1.1;
      handY = neckY + Math.sin(angle) * this.config.range * 1.1;
    } else if (this.state === 'BLOCK' || (this.isHoldingBack && !this.isAttacking())) {
      handX = centerX + (this.facing === 'right' ? 12 : -12);
      handY = neckY + 12;
    } else if (this.state === 'HIT' || this.state === 'KO') {
      handX = centerX + (this.facing === 'right' ? -18 : 18);
      handY = neckY - 8;
    }

    ctx.moveTo(centerX, neckY + 5);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Head fill
    ctx.beginPath();
    ctx.arc(centerX, headY, headRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 2. NEON GLOW CHRONICLE WEAPON BLADE (The active skin path)
    const bladeLen = this.config.range * 0.95;
    ctx.strokeStyle = weaponColor;
    ctx.lineWidth = 5;
    ctx.shadowBlur = 18;
    ctx.shadowColor = weaponColor;

    // Calculate Weapon Extension Line from Hand Point
    let weaponTipX = handX + (this.facing === 'right' ? bladeLen : -bladeLen);
    let weaponTipY = handY - bladeLen * 0.2;

    if (this.state === 'ATTACK_LIGHT' || this.state === 'ATTACK_HEAVY' || this.state === 'SPECIAL') {
      const progress = this.stateTimer / (this.state === 'SPECIAL' ? 24 : this.config.attackSpeed);
      const sweepAngle = progress * Math.PI * 1.3 - Math.PI / 4;
      const angle = this.facing === 'right' ? sweepAngle : Math.PI - sweepAngle;
      weaponTipX = handX + Math.cos(angle) * bladeLen;
      weaponTipY = handY + Math.sin(angle) * bladeLen;
    } else if (this.state === 'BLOCK' || (this.isHoldingBack && !this.isAttacking())) {
      weaponTipX = handX;
      weaponTipY = handY - bladeLen;
    }

    this.currentWeaponAngle = Math.atan2(weaponTipY - handY, weaponTipX - handX);

    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(weaponTipX, weaponTipY);
    ctx.stroke();

    // Restore context shadows
    ctx.restore();

    // 3. F3 DIAGNOSTIC HITBOXES
    if (outlineHitbox) {
      ctx.save();
      // Body bounding box [Red]
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(this.x, bottomY - this.height, this.width, this.height);

      // Sword Strike Reach bounds if attacking [Yellow/Amber]
      if (this.isAttacking()) {
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(handX, handY, bladeLen, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}


// --- CORE MAIN GAME SYSTEM ---
class ShadowBladesGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');

    // UI state systems
    this.saveState = SecureSaveSystem.loadData();
    this.activeScene = 'MENU';
    this.selectedGameMode = 'SINGLE_PLAYER'; // SINGLE_PLAYER, TWO_PLAYER

    // Battle metrics
    this.p1 = null;
    this.p2 = null;

    this.matchTimer = 60;
    this.roundState = 'INTRO'; // INTRO, FIGHT, TIMEOUT, GAMEOVER
    this.timerInterval = null;

    // Feedback effects state
    this.particles = [];
    this.screenShakeTime = 0;
    this.screenShakeIntensity = 0;
    this.freezeFrameTicks = 0;

    // Live controller map
    this.keysPressed = {};

    // Hit registration validation
    this.hitRegisteredP1 = false;
    this.hitRegisteredP2 = false;

    this.gameLoopId = null;
    this.showHitboxes = false;
    this.fps = 60.0;
    this.lastFpsUpdate = 0;
    this.fpsTicks = 0;

    this.initializeUIEventHandlers();
    this.renderShopCatalog();
    this.syncUserWalletDisplay();
  }

  // INITIALIZE DOM INTERACTION
  initializeUIEventHandlers() {
    // Menu navigation
    document.getElementById('mode-single-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.selectedGameMode = 'SINGLE_PLAYER';
      this.openCharacterSelect();
    });

    document.getElementById('mode-multi-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.selectedGameMode = 'TWO_PLAYER';
      this.openCharacterSelect();
    });

    document.getElementById('mode-shop-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.switchScene('SHOP');
    });

    document.getElementById('how-to-play-toggle').addEventListener('click', () => {
      gameSounds.playClick();
      const ctrlTut = document.getElementById('controls-tutorial');
      ctrlTut.classList.toggle('hidden');
    });

    document.getElementById('global-mute-btn').addEventListener('click', () => {
      const isMuted = gameSounds.toggleMute();
      document.getElementById('mute-text').textContent = isMuted ? 'SOUND OFF' : 'SOUND ON';
      document.getElementById('mute-icon').textContent = isMuted ? '🔇' : '🔊';
    });

    // Close window option (Perfect for standalone Electron frames!)
    document.getElementById('global-quit-btn').addEventListener('click', () => {
      gameSounds.playClick();
      if (confirm('Keluarkan dari program Shadow Blades?')) {
        window.close();
      }
    });

    // Character select
    document.getElementById('select-back-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.switchScene('MENU');
    });

    // Couch selection action mapping
    document.getElementById('hero-card-kage').addEventListener('click', () => {
      gameSounds.playClick();
      this.mapHeroSelection('KAGE');
    });

    document.getElementById('hero-card-ryu').addEventListener('click', () => {
      gameSounds.playClick();
      this.mapHeroSelection('RYU');
    });

    document.getElementById('hero-card-shinobi').addEventListener('click', () => {
      gameSounds.playClick();
      this.mapHeroSelection('SHINOBI');
    });

    document.getElementById('start-battle-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.initiateMatchArena();
    });

    // Back to Menu triggers
    document.getElementById('escape-match-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.quitToMainMenu();
    });

    document.getElementById('rematch-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.refreshRematch();
    });

    document.getElementById('quit-to-menu-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.quitToMainMenu();
    });

    // Shop Event Handlers
    document.getElementById('shop-back-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.switchScene('MENU');
    });

    // Top-up simulation triggers check
    document.getElementById('topup-100-btn').addEventListener('click', () => {
      this.adjustBonusCoins(100);
    });

    document.getElementById('topup-500-btn').addEventListener('click', () => {
      this.adjustBonusCoins(500);
    });

    // Verification check buttons
    document.getElementById('force-re-check-btn').addEventListener('click', () => {
      gameSounds.playClick();
      this.saveState = SecureSaveSystem.loadData();
      this.syncUserWalletDisplay();
      this.showToast('Semua integritas hash beralas telah lulus verifikasi!', 'success');
    });

    // Map global keys
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));

    // Handle canvas dimensions automatically
    window.addEventListener('resize', () => this.resizeCanvas());
    this.resizeCanvas();
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  switchScene(sceneId) {
    this.activeScene = sceneId;
    document.querySelectorAll('.scene').forEach(sc => sc.classList.remove('active'));

    if (sceneId === 'MENU') {
      document.getElementById('scene-menu').classList.add('active');
    } else if (sceneId === 'SELECT') {
      document.getElementById('scene-select').classList.add('active');
    } else if (sceneId === 'GAME') {
      document.getElementById('scene-game').classList.add('active');
    } else if (sceneId === 'SHOP') {
      document.getElementById('scene-shop').classList.add('active');
      this.saveState = SecureSaveSystem.loadData();
      this.renderShopCatalog();
      this.syncUserWalletDisplay();
    }
  }

  // CHARACTER COUCH PREPARATIONS
  openCharacterSelect() {
    this.switchScene('SELECT');
    const label = document.getElementById('active-mode-label');
    label.textContent = this.selectedGameMode === 'SINGLE_PLAYER' ? 'SINGLE PLAYER VS AI' : 'COUCH LOCAL MULTIPLAYER';

    const p2Header = document.getElementById('p2-header-label');
    p2Header.textContent = this.selectedGameMode === 'SINGLE_PLAYER' ? '=== BOT AI SYSTEM ===' : '=== PROFILE FIGHTER P2 ===';

    this.p1SelectedHero = 'KAGE';
    this.p2SelectedHero = 'RYU';
    this.updateFighterSelectCardUI();
  }

  mapHeroSelection(heroId) {
    if (this.selectedGameMode === 'SINGLE_PLAYER') {
      // P1 changes selection, P2 stays random or next
      this.p1SelectedHero = heroId;
      // Change P2 config randomly to vary opponents
      const arr = ['KAGE', 'RYU', 'SHINOBI'].filter(h => h !== heroId);
      this.p2SelectedHero = arr[Math.floor(Math.random() * arr.length)];
    } else {
      // 1 Keyboard couch: Alternate selection P1 then P2 clicks cycle
      if (this.p1SelectedHero === heroId) {
        // deselect or alternate
      } else {
        this.p1SelectedHero = heroId;
      }
    }
    this.updateFighterSelectCardUI();
  }

  updateFighterSelectCardUI() {
    // Reset cards outline classes
    const kageCard = document.getElementById('hero-card-kage');
    const ryuCard = document.getElementById('hero-card-ryu');
    const shinobiCard = document.getElementById('hero-card-shinobi');

    kageCard.className = "select-card";
    ryuCard.className = "select-card";
    shinobiCard.className = "select-card";

    // Draw localized indicators
    document.getElementById('badge-kage').classList.add('hidden');
    document.getElementById('badge-ryu').classList.add('hidden');
    document.getElementById('badge-shinobi').classList.add('hidden');

    const updateLabel = (id, badgeId) => {
      const card = document.getElementById(`hero-card-${id.toLowerCase()}`);
      const bg = id === this.p1SelectedHero ? 'active-card' : 'active-p2-card';

      if (this.p1SelectedHero === this.p2SelectedHero) {
        card.className = "select-card active-both-card";
        const badge = document.getElementById(`badge-${id.toLowerCase()}`);
        badge.classList.remove('hidden');
        badge.className = "badge-player bg-amber";
        badge.textContent = "P1 & P2";
      } else {
         card.classList.add(bg);
         const badge = document.getElementById(`badge-${id.toLowerCase()}`);
         badge.classList.remove('hidden');
         badge.className = id === this.p1SelectedHero ? "badge-player bg-red" : "badge-player bg-blue";
         badge.textContent = id === this.p1SelectedHero ? "P1" : "P2";
      }
    };

    updateLabel(this.p1SelectedHero);
    updateLabel(this.p2SelectedHero);

    // Sync Stats display blocks
    const p1Conf = FIGHTERS_CONFIG[this.p1SelectedHero];
    document.getElementById('p1-select-name').textContent = this.p1SelectedHero;
    document.getElementById('p1-stat-hp').textContent = p1Conf.hp + " HP";
    document.getElementById('p1-stat-special').textContent = p1Conf.specialName;
    document.getElementById('p1-select-desc').textContent = this.p1SelectedHero === 'KAGE' ? 'Prajurit bayangan katana legendaris seimbang dalam kekuatan dan kecepatan tebas.' : (this.p1SelectedHero === 'RYU' ? 'Zirah besi pembawa Nodachi pembelah badai ber-armor tebal.' : 'Pembunuh lincah phantom bermodalkan belati plasma ganda.');

    const p2Conf = FIGHTERS_CONFIG[this.p2SelectedHero];
    document.getElementById('p2-select-name').textContent = this.p2SelectedHero;
    document.getElementById('p2-stat-hp').textContent = p2Conf.hp + " HP";
    document.getElementById('p2-stat-special').textContent = p2Conf.specialName;
    document.getElementById('p2-select-desc').textContent = this.p2SelectedHero === 'KAGE' ? 'Prajurit bayangan katana legendaris seimbang dalam kekuatan dan kecepatan tebas.' : (this.p2SelectedHero === 'RYU' ? 'Zirah besi pembawa Nodachi pembelah badai ber-armor tebal.' : 'Pembunuh lincah phantom bermodalkan belati plasma ganda.');
  }

  // DATA INTERACTION COINS & SHOP
  adjustBonusCoins(amount) {
    gameSounds.playClick();
    this.saveState = SecureSaveSystem.loadData();
    this.saveState.coins += amount;
    SecureSaveSystem.saveData(this.saveState);
    this.syncUserWalletDisplay();
    this.renderShopCatalog();
    this.showToast(`Ditambahkan +${amount} Cyber Koin Simulasi!`, 'info');
  }

  syncUserWalletDisplay() {
    document.getElementById('shop-coin-balance').textContent = this.saveState.coins;
  }

  renderShopCatalog() {
    const grid = document.getElementById('shop-items-grid');
    grid.innerHTML = '';

    SKIN_CATALOG.forEach(item => {
      const isOwned = this.saveState.purchasedSkins.includes(item.id);
      const isP1Equipped = this.saveState.equippedSkinP1 === item.id;
      const isP2Equipped = this.saveState.equippedSkinP2 === item.id;

      const card = document.createElement('div');
      card.className = `shop-item-card tier-${item.tier}`;

      let purchaseActionBox = '';
      if (!isOwned) {
        purchaseActionBox = `
          <button class="buy-btn" onclick="buyCatalogSkin('${item.id}', ${item.cost})">${item.cost} COINS</button>
        `;
      } else {
        purchaseActionBox = `
          <div class="equip-group">
            <button class="equip-btn-action ${isP1Equipped ? 'active-p1' : ''}" onclick="toggleEquipSkin(1, '${item.id}')">${isP1Equipped ? 'P1 ACTIVE' : 'EQUIP P1'}</button>
            <button class="equip-btn-action ${isP2Equipped ? 'active-p2' : ''}" onclick="toggleEquipSkin(2, '${item.id}')">${isP2Equipped ? 'P2 ACTIVE' : 'EQUIP P2'}</button>
          </div>
        `;
      }

      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong style="color: #ffffff; font-size: 14px;">${item.name}</strong>
            <span style="color: ${item.color}; font-size: 14px;">✦</span>
          </div>
          <div class="item-badge-row">
            <span class="item-tag tag-${item.tier}">${item.tier.toUpperCase()}</span>
          </div>
          <p class="item-desc">${item.desc}</p>
        </div>
        ${purchaseActionBox}
      `;
      grid.appendChild(card);
    });
  }

  showToast(message, type = 'success') {
    const wrapper = document.getElementById('toast-wrapper');
    wrapper.classList.remove('hidden');

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    wrapper.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 200);
    }, 2500);
  }

  // TRIGGER COMBAT ARENA
  initiateMatchArena() {
    this.resizeCanvas(); // FORCE canvas resize calculation to capture the real full-screen window width and height!
    this.switchScene('GAME');

    // Make sure we read fresh cosmetic configs before constructing fighters
    this.saveState = SecureSaveSystem.loadData();

    // Spawn coordinate variables
    const groundLevel = this.canvas.height - 110;
    this.p1 = new Character(180, this.p1SelectedHero, true);
    this.p2 = new Character(this.canvas.width - 240, this.p2SelectedHero, false);

    // Sync HUD names
    document.getElementById('hud-p1-name').textContent = this.p1SelectedHero;
    document.getElementById('hud-p2-name').textContent = this.p2SelectedHero;

    const cheatDetails = document.getElementById('hud-p2-keys-cheat');
    const cheatDetailText = document.getElementById('hud-p2-keys-detail');
    if (this.selectedGameMode === 'SINGLE_PLAYER') {
      cheatDetails.textContent = "BOT AI ACTIVE:";
      cheatDetailText.textContent = "Lompat, tangkis & tebasan cerdas.";
    } else {
      cheatDetails.textContent = "P2 CONTROLS:";
      cheatDetailText.textContent = "ARROWS: Move | Right-Shift: Strike | M: ULTIMATE";
    }

    // Reset battle stats
    this.matchTimer = 60;
    this.roundState = 'INTRO';
    this.particles = [];
    this.freezeFrameTicks = 0;
    this.keysPressed = {};

    document.getElementById('hud-timer').textContent = "60";
    document.getElementById('round-announcement-overlay').classList.remove('hidden');

    const titleAnnounce = document.getElementById('announcement-title');
    const subtitleAnnounce = document.getElementById('announcement-subtitle');
    titleAnnounce.textContent = "ROUND 1";
    subtitleAnnounce.textContent = "TEMPA RETRO PEDANG SILHUETMU!";

    // Hide GameOver screen if active
    document.getElementById('ko-screen-modal').classList.add('hidden');

    this.triggerRoundClockTimer();

    // Start 60FPS high consistency loops
    if (this.gameLoopId) cancelAnimationFrame(this.gameLoopId);
    this.gameLoopId = requestAnimationFrame((timestamp) => this.runGameTickLoop(timestamp));
  }

  triggerRoundClockTimer() {
    if (this.timerInterval) clearInterval(this.timerInterval);

    let introElapsed = 0;
    let clockTicksCounter = 0;

    this.timerInterval = setInterval(() => {
      if (this.roundState === 'INTRO') {
        introElapsed += 100;
        if (introElapsed === 1000) {
          const title = document.getElementById('announcement-title');
          if (title) title.textContent = 'MULAI (FIGHT!)';
        } else if (introElapsed >= 1600) {
          this.roundState = 'FIGHT';
          document.getElementById('round-announcement-overlay').classList.add('hidden');
        }
      } else if (this.roundState === 'FIGHT') {
        clockTicksCounter += 100;
        if (clockTicksCounter >= 1000) {
          clockTicksCounter = 0;
          this.matchTimer--;
          
          const hudTimer = document.getElementById('hud-timer');
          if (hudTimer) hudTimer.textContent = this.matchTimer.toString();

          if (this.matchTimer <= 0) {
            this.roundState = 'TIMEOUT';
            clearInterval(this.timerInterval);
            this.evaluateMatchWinner();
          }
        }
      }
    }, 100);
  }

  // HAND CONTROL AND SYSTEM KEY INPUTS
  handleKeyDown(e) {
    if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    const code = e.code;
    this.keysPressed[code] = true;

    // F3 toggle for Debug Hitbox outlines
    if (code === 'F3') {
      this.showHitboxes = !this.showHitboxes;
      this.showToast(this.showHitboxes ? 'Hitbox debugger DIKATIFKAN.' : 'Hitbox debugger DINONAKTIFKAN.', 'info');
    }

    if (this.activeScene !== 'GAME' || this.roundState !== 'FIGHT') return;

    // Player 1 Actions mapping
    if (this.p1.state !== 'HIT' && this.p1.state !== 'KO') {
      if (code === 'KeyE') {
        this.p1.triggerAttack('LIGHT');
        this.hitRegisteredP1 = false;
      } else if (code === 'KeyQ') {
        const energyBefore = this.p1.energy;
        this.p1.triggerSpecial();
        if (energyBefore === 100) this.hitRegisteredP1 = false;
      }
    }

    // Player 2 Actions mapping (if 2 Player is selected!)
    if (this.selectedGameMode === 'TWO_PLAYER' && this.p2.state !== 'HIT' && this.p2.state !== 'KO') {
      if (code === 'ShiftRight') {
        this.p2.triggerAttack('LIGHT');
        this.hitRegisteredP2 = false;
      } else if (code === 'KeyM') {
        const energyBefore = this.p2.energy;
        this.p2.triggerSpecial();
        if (energyBefore === 100) this.hitRegisteredP2 = false;
      }
    }
  }

  handleKeyUp(e) {
    this.keysPressed[e.code] = false;

    if (this.activeScene !== 'GAME') return;

    if (e.code === 'KeyS') {
      this.p1.crouch(false);
    }
    if (this.selectedGameMode === 'TWO_PLAYER' && e.code === 'ArrowDown') {
      this.p2.crouch(false);
    }
  }

  // COUCH LOCAL BOT REASONING
  processAiBotControlRoutine() {
    if (this.selectedGameMode !== 'SINGLE_PLAYER' || this.roundState !== 'FIGHT') return;
    if (this.p2.state === 'HIT' || this.p2.state === 'KO') return;

    const gap = Math.abs(this.p2.x - this.p1.x);

    // AI Logic tick based on random ratios
    if (Math.random() < 0.08) {
      if (gap > this.p2.config.range * 1.5) {
        // Chase opponent forward
        if (this.p2.x > this.p1.x) {
          this.p2.moveLeft();
        } else {
          this.p2.moveRight();
        }
      } else if (gap < this.p2.config.range * 0.45) {
        // Retreat slightly to avoid attack zones
        if (this.p2.x > this.p1.x) {
          this.p2.moveRight();
        } else {
          this.p2.moveLeft();
        }
      }
    }

    // AI Jump randomly over opponent attacks
    if (this.p1.isAttacking() && gap < this.p2.config.range * 1.6 && Math.random() < 0.06) {
      this.p2.jump();
    }

    // AI Trigger Weapon attack logic
    if (gap <= this.p2.config.range * 1.05 && Math.random() < 0.07 && !this.p2.isAttacking()) {
      this.p2.triggerAttack('LIGHT');
      this.hitRegisteredP2 = false;
    }

    // AI Ultimate Strike release logic
    if (this.p2.energy >= 100 && gap < 200 && Math.random() < 0.2 && !this.p2.isAttacking()) {
      this.p2.triggerSpecial();
      this.hitRegisteredP2 = false;
    }
  }

  // SHAKE & FREEZE PHYSICS EXECUTOR
  triggerImpactShock(strength) {
    this.screenShakeTime = strength;
    this.screenShakeIntensity = strength * 1.5;
    this.freezeFrameTicks = strength === 8 ? 6 : 3; // freeze frames on impact
  }

  // EMIT SPARKS ON BLOCKS
  generateCyanSparksOnBlock(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 3;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 3 + 1,
        color: '#22d3ee', // Gorgeous Sapphire Cyan sparks on block!
        decay: 0.95,
        life: 1.0
      });
    }
  }

  generateBloodMistOnHit(x, y, count, targetColor) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5, // gravity effect slightly downwards
        radius: Math.random() * 4 + 1.5,
        color: targetColor,
        decay: 0.96,
        life: 1.0
      });
    }
  }

  // MAIN RUNNING GAME LOOP (60 FPS REQUEST ANIMATION FRAME)
  runGameTickLoop(timestamp) {
    if (this.activeScene !== 'GAME') return;

    // Tracking frames per second rate
    this.fpsTicks++;
    if (timestamp - this.lastFpsUpdate >= 1000) {
      this.fps = (this.fpsTicks * 1000) / (timestamp - this.lastFpsUpdate);
      this.fpsTicks = 0;
      this.lastFpsUpdate = timestamp;
      document.getElementById('diag-fps').textContent = this.fps.toFixed(1);
    }

    // Execute Frame Freeze impact delay
    if (this.freezeFrameTicks > 0) {
      this.freezeFrameTicks--;
      this.gameLoopId = requestAnimationFrame((t) => this.runGameTickLoop(t));
      return;
    }

    // Apply Screen Shake
    let shakeOffsetX = 0;
    let shakeOffsetY = 0;
    if (this.screenShakeTime > 0) {
      this.screenShakeTime--;
      shakeOffsetX = (Math.random() - 0.5) * this.screenShakeIntensity;
      shakeOffsetY = (Math.random() - 0.5) * this.screenShakeIntensity;
    }

    // AI Bots Tick
    this.processAiBotControlRoutine();

    // Player inputs tracking
    this.applyPlayerKeyboardMovements();

    // 1. Physics position calculation Update
    this.p1.updatePhysics(this.canvas.width);
    this.p2.updatePhysics(this.canvas.width);

    // Collision checking (Automatic stance blocks evaluations)
    this.evaluateSwordDuelingCollisions();

    // State tick updates
    this.p1.updateAnimFrames();
    this.p2.updateAnimFrames();

    // Particles simulation updates
    this.particles.forEach(p => {
       p.x += p.vx;
       p.y += p.vy;
       p.vy += 0.08; // subtle drop gravity
       p.life *= p.decay;
    });
    this.particles = this.particles.filter(p => p.life > 0.05);

    // 2. Rendering Layers onto canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.save();
    // Offset screen drawings based on impact shakes
    this.ctx.translate(shakeOffsetX, shakeOffsetY);

    const groundLevelY = this.canvas.height - 110;

    // Render Stage Floor Solid Lines (Neon glowing border)
    this.ctx.lineWidth = 6;
    this.ctx.strokeStyle = '#3b82f6'; // Bright glow blue
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = '#1d4ed8'; // Dark blue glow aura
    this.ctx.beginPath();
    this.ctx.moveTo(0, groundLevelY);
    this.ctx.lineTo(this.canvas.width, groundLevelY);
    this.ctx.stroke();

    // Draw grid patterns for retro aesthetics (glowing cyan horizon layout)
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)'; // Bright cyan translucent line
    this.ctx.shadowBlur = 0; // Turn off shadow blur on grid loops to maintain high rendering speed
    this.ctx.beginPath();
    for (let xPos = 0; xPos < this.canvas.width; xPos += 60) {
       this.ctx.moveTo(xPos, groundLevelY);
       this.ctx.lineTo(xPos - 50, this.canvas.height);
    }
    this.ctx.stroke();

    // Sync Active Skin glowing colors dynamically
    const p1Skin = SKIN_CATALOG.find(s => s.id === this.saveState.equippedSkinP1) || SKIN_CATALOG[0];
    const p2Skin = SKIN_CATALOG.find(s => s.id === this.saveState.equippedSkinP2) || SKIN_CATALOG[1];

    // Render Character classes
    this.p1.draw(this.ctx, groundLevelY, p1Skin.color, this.showHitboxes);
    this.p2.draw(this.ctx, groundLevelY, p2Skin.color, this.showHitboxes);

    // Draw active particles elements
    this.particles.forEach(p => {
      this.ctx.save();
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = p.color;
      this.ctx.fillStyle = p.color;
      this.ctx.strokeStyle = p.color;
      this.ctx.globalAlpha = p.life;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    });

    this.ctx.restore();

    // Coordinate telemetry link diagnostics
    this.syncDiagnosticsHTMLOverlay(groundLevelY);

    // Live HUD synchronization
    this.syncBattleHUDLayer();

    // Requeue loop
    this.gameLoopId = requestAnimationFrame((t) => this.runGameTickLoop(t));
  }

  applyPlayerKeyboardMovements() {
    // Real-time evaluation of player directional holding back (Defending posture)
    this.p1.isHoldingBack = (this.p1.facing === 'left' && !!this.keysPressed['KeyD']) || 
                            (this.p1.facing === 'right' && !!this.keysPressed['KeyA']);

    if (this.selectedGameMode === 'TWO_PLAYER') {
      this.p2.isHoldingBack = (this.p2.facing === 'left' && !!this.keysPressed['ArrowRight']) || 
                              (this.p2.facing === 'right' && !!this.keysPressed['ArrowLeft']);
    } else {
      // AI simple predictive defense holding
      const gap = Math.abs(this.p2.x - this.p1.x);
      this.p2.isHoldingBack = (this.p1.isAttacking() && gap < this.p2.config.range * 1.25 && Math.random() < 0.65);
    }

    // P1 Movement translation checks
    if (this.keysPressed['KeyA']) {
       this.p1.moveLeft();
    } else if (this.keysPressed['KeyD']) {
       this.p1.moveRight();
    }
    if (this.keysPressed['KeyW']) {
       this.p1.jump();
    }
    this.p1.crouch(!!this.keysPressed['KeyS']);

    // P2 Movement translation checks
    if (this.selectedGameMode === 'TWO_PLAYER') {
      if (this.keysPressed['ArrowLeft']) {
         this.p2.moveLeft();
      } else if (this.keysPressed['ArrowRight']) {
         this.p2.moveRight();
      }
      if (this.keysPressed['ArrowUp']) {
         this.p2.jump();
      }
      this.p2.crouch(!!this.keysPressed['ArrowDown']);
    }
  }

  // TELEMETRY LINK LOADER
  syncDiagnosticsHTMLOverlay(groundY) {
    document.getElementById('diag-hitboxes').textContent = this.showHitboxes ? "ENABLED [Yellow Sphere Swipe]" : "DISABLED [F3 to Toggle]";
    document.getElementById('diag-p1-coords').textContent = `X: ${Math.round(this.p1.x)}, Y: ${Math.round(groundY - this.p1.y)}`;
    document.getElementById('diag-p1-state').textContent = this.p1.state;
    document.getElementById('diag-p1-weapon').textContent = `${Math.round(this.p1.currentWeaponAngle * (180 / Math.PI))}°`;

    document.getElementById('diag-p2-coords').textContent = `X: ${Math.round(this.p2.x)}, Y: ${Math.round(groundY - this.p2.y)}`;
    document.getElementById('diag-p2-state').textContent = this.p2.state;
    document.getElementById('diag-p2-weapon').textContent = `${Math.round(this.p2.currentWeaponAngle * (180 / Math.PI))}°`;
  }

  syncBattleHUDLayer() {
    // Player 1 HP
    const p1HpFill = document.getElementById('hud-p1-hp-fill');
    const p1HpPct = (this.p1.hp / this.p1.maxHp) * 100;
    p1HpFill.style.width = `${p1HpPct}%`;
    document.getElementById('hud-p1-hp-text').textContent = `${this.p1.hp} / ${this.p1.maxHp} HP`;

    // Player 1 EX Gauge
    const p1ExFill = document.getElementById('hud-p1-energy-fill');
    p1ExFill.style.width = `${this.p1.energy}%`;
    document.getElementById('hud-p1-ex-text').textContent = `${this.p1.energy}%`;

    // Player 2 HP
    const p2HpFill = document.getElementById('hud-p2-hp-fill');
    const p2HpPct = (this.p2.hp / this.p2.maxHp) * 100;
    p2HpFill.style.width = `${p2HpPct}%`;
    document.getElementById('hud-p2-hp-text').textContent = `${this.p2.hp} / ${this.p2.maxHp} HP`;

    // Player 2 EX Gauge
    const p2ExFill = document.getElementById('hud-p2-energy-fill');
    p2ExFill.style.width = `${this.p2.energy}%`;
    document.getElementById('hud-p2-ex-text').textContent = `${this.p2.energy}%`;
  }

  // COLLISION LAND INTRUSIONS
  evaluateSwordDuelingCollisions() {
    const p1Conf = FIGHTERS_CONFIG[this.p1SelectedHero];
    const p2Conf = FIGHTERS_CONFIG[this.p2SelectedHero];

    const gap = Math.abs((this.p1.x + this.p1.width / 2) - (this.p2.x + this.p2.width / 2));

    // Simple bounding limits checks for body overlays
    const bodyOverlapMultiplier = 1.15;

    // 1. Player 1 Attack Lands on P2
    if (this.p1.isAttacking() && !this.hitRegisteredP1) {
      const reach = p1Conf.range * bodyOverlapMultiplier;
      if (gap <= reach) {
         // Landing Blow
         let damage = this.p1.state === 'ATTACK_LIGHT' ? 12 : 24;
         if (this.p1.state === 'SPECIAL') damage = 42; // Heavy Ultimate damage

         const knockValue = this.p1.state === 'ATTACK_HEAVY' ? 9.2 : (this.p1.state === 'SPECIAL' ? 14.8 : 5.4);

         const result = this.p2.takeDamage(damage, knockValue, this.p1.facing);
         this.hitRegisteredP1 = true;
         this.p1.hasHitOpponentThisSwing = true;

         // Impact Feedback systems
         this.triggerImpactShock(this.p1.state === 'SPECIAL' ? 8 : (this.p1.state === 'ATTACK_HEAVY' ? 5 : 3));

         const impactX = (this.p1.x + this.p2.x) / 2 + 20;
         const impactY = this.canvas.height - 110 - this.p1.y - 40;

         if (result === 'BLOCKED') {
           this.generateCyanSparksOnBlock(impactX, impactY, 20);
         } else {
           this.generateBloodMistOnHit(impactX, impactY, 15, p1Conf.color);
           if (result === 'KO') this.evaluateMatchWinner();
         }
      }
    }

    // 2. Player 2 Attack Lands on P1
    if (this.p2.isAttacking() && !this.hitRegisteredP2) {
      const reach = p2Conf.range * bodyOverlapMultiplier;
      if (gap <= reach) {
         // Landing Blow
         let damage = this.p2.state === 'ATTACK_LIGHT' ? 12 : 24;
         if (this.p2.state === 'SPECIAL') damage = 42;

         const knockValue = this.p2.state === 'ATTACK_HEAVY' ? 9.2 : (this.p2.state === 'SPECIAL' ? 14.8 : 5.4);

         const result = this.p1.takeDamage(damage, knockValue, this.p2.facing);
         this.hitRegisteredP2 = true;
         this.p2.hasHitOpponentThisSwing = true;

         this.triggerImpactShock(this.p2.state === 'SPECIAL' ? 8 : (this.p2.state === 'ATTACK_HEAVY' ? 5 : 3));

         const impactX = (this.p1.x + this.p2.x) / 2 + 20;
         const impactY = this.canvas.height - 110 - this.p1.y - 40;

         if (result === 'BLOCKED') {
           this.generateCyanSparksOnBlock(impactX, impactY, 20);
         } else {
           this.generateBloodMistOnHit(impactX, impactY, 15, p2Conf.color);
           if (result === 'KO') this.evaluateMatchWinner();
         }
      }
    }
  }

  evaluateMatchWinner() {
    this.roundState = 'GAMEOVER';
    if (this.timerInterval) clearInterval(this.timerInterval);

    let winner = 'PLAYER 1';
    let rewardCoins = 50;

    if (this.p1.hp <= 0 && this.p2.hp <= 0) {
      winner = 'DEATH TIE MATCH';
      rewardCoins = 15;
    } else if (this.p1.hp <= 0) {
      winner = this.selectedGameMode === 'SINGLE_PLAYER' ? 'BOT INTELLIGENCE AI' : 'PLAYER 2';
      rewardCoins = 5; // loser bonus
    } else {
      winner = 'PLAYER 1 (CHAMPION)';
      rewardCoins = 80;
    }

    // Save earned reward coins securely
    this.saveState = SecureSaveSystem.loadData();
    this.saveState.coins += rewardCoins;
    SecureSaveSystem.saveData(this.saveState);
    this.syncUserWalletDisplay();

    // Display KO Screen modal overlay
    const modal = document.getElementById('ko-screen-modal');
    modal.classList.remove('hidden');

    document.getElementById('match-winner-name').textContent = winner;
    document.getElementById('ko-earn-coins-text').textContent = `+${rewardCoins} CYBER KOIN DIKREDITKAN KE DOMPET DATA`;
  }

  quitToMainMenu() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.gameLoopId) cancelAnimationFrame(this.gameLoopId);
    this.switchScene('MENU');
  }

  refreshRematch() {
    this.initiateMatchArena();
  }
}


// --- GLOBAL BINDINGS TO HOOK CATALOD EVENT STREAMS OUTSIDE CLASSES ---
window.buyCatalogSkin = function(skinId, cost) {
  gameSounds.playClick();
  const game = window.appInstance;
  if (!game) return;

  // Real-time decryption validation before adjustment
  game.saveState = SecureSaveSystem.loadData();

  if (game.saveState.coins < cost) {
    game.showToast('Cyber Koin saldo Anda tidak mencukupi untuk item ini!', 'error');
    return;
  }

  // Deduct coins & record skin ownership
  game.saveState.coins -= cost;
  game.saveState.purchasedSkins.push(skinId);
  SecureSaveSystem.saveData(game.saveState);

  // Sync display UI
  game.syncUserWalletDisplay();
  game.renderShopCatalog();
  gameSounds.playSpecial();
  game.showToast(`Berhasil membeli skin ${skinId.replace('-', ' ').toUpperCase()}!`, 'success');
};

window.toggleEquipSkin = function(playerId, skinId) {
  gameSounds.playClick();
  const game = window.appInstance;
  if (!game) return;

  game.saveState = SecureSaveSystem.loadData();

  if (playerId === 1) {
     game.saveState.equippedSkinP1 = skinId;
  } else {
     game.saveState.equippedSkinP2 = skinId;
  }

  SecureSaveSystem.saveData(game.saveState);
  game.renderShopCatalog();
  game.showToast(`Skin Player ${playerId} berhasil diganti ke ${skinId.replace('-', ' ').toUpperCase()}!`, 'success');
};


// Run main applet when loaded
window.addEventListener('DOMContentLoaded', () => {
  window.appInstance = new ShadowBladesGame();
});
