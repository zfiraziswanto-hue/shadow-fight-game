/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CharacterConfig, PlayerState, Vector2D } from '../types';
import { gameAudio } from './audio';

export class ShadowWarrior {
  // Movement & Physics
  public x: number;
  public y: number;
  public vx: number = 0;
  public vy: number = 0;
  public width: number = 40;
  public height: number = 100;
  public baseHeight: number = 100;
  public groundY: number = 480;
  public isGrounded: boolean = false;
  
  // Stats & Identifiers
  public config: CharacterConfig;
  public hp: number;
  public maxHp: number;
  public energy: number = 0; // Out of 100
  public maxEnergy: number = 100;
  public isPlayer1: boolean;
  
  // Fight states
  public state: PlayerState = 'IDLE';
  public facing: 'left' | 'right' = 'right';
  public stateTimer: number = 0;
  public walkCycle: number = 0;
  public hitCooldown: number = 0;
  public specialTrailFrames: Vector2D[] = [];
  
  // Sword & Hands state
  public swordTipHistory: Vector2D[] = [];
  public currentSwordAngle: number = 0;
  
  // Input references
  public isBlockingKey: boolean = false;
  public isCouchingKey: boolean = false;

  constructor(x: number, config: CharacterConfig, isPlayer1: boolean) {
    this.x = x;
    this.y = this.groundY - this.baseHeight;
    this.config = config;
    this.isPlayer1 = isPlayer1;
    this.maxHp = config.baseHp;
    this.hp = config.baseHp;
    this.facing = isPlayer1 ? 'right' : 'left';
  }

  update(opponent: ShadowWarrior) {
    // Cooldown ticks
    if (this.hitCooldown > 0) this.hitCooldown--;
    this.stateTimer++;

    // Determine facing (always face opponent unless dead/special dash)
    if (this.state !== 'KO' && this.state !== 'SPECIAL') {
      this.facing = opponent.x > this.x ? 'right' : 'left';
    }

    // Gravity
    if (!this.isGrounded) {
      this.vy += 0.6; // Gravity strength
    }

    // Apply movement physics
    this.x += this.vx;
    this.y += this.vy;

    // Apply friction on ground
    if (this.isGrounded) {
      this.vx *= 0.78;
    } else {
      this.vx *= 0.92; // Less friction in air
    }

    // Arena boundary limits
    const screenPadding = 30;
    const maxX = 960 - this.width - screenPadding;
    if (this.x < screenPadding) {
      this.x = screenPadding;
      this.vx = 0;
    } else if (this.x > maxX) {
      this.x = maxX;
      this.vx = 0;
    }

    // Ground collision
    if (this.y >= this.groundY - this.height) {
      this.y = this.groundY - this.height;
      this.vy = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    // State machine controller
    this.updateStateMachine();

    // Track sword tip for cool glow trail animation
    this.trackSwordTrail();

    // Increment walk cycle
    if (this.state === 'WALK') {
      this.walkCycle += 0.15;
    } else {
      this.walkCycle = 0;
    }
  }

  jump() {
    if (this.isGrounded && this.state !== 'HIT' && this.state !== 'KO') {
      this.vy = -14.5;
      this.state = 'JUMP';
      this.isGrounded = false;
    }
  }

  crouch(isCrouching: boolean) {
    if (this.state === 'KO' || this.state === 'HIT') return;
    this.isCouchingKey = isCrouching;

    if (isCrouching && this.isGrounded && !this.isAttackingState()) {
      this.state = 'CROUCH';
      this.height = this.baseHeight * 0.65;
    } else if (!isCrouching && this.state === 'CROUCH') {
      this.state = 'IDLE';
      this.height = this.baseHeight;
      this.y = this.groundY - this.height;
    }
  }

  setBlock(isBlocking: boolean) {
    if (this.state === 'KO' || this.state === 'HIT') return;
    this.isBlockingKey = isBlocking;

    if (isBlocking && this.isGrounded && !this.isAttackingState()) {
      this.state = 'BLOCK';
    } else if (!isBlocking && this.state === 'BLOCK') {
      this.state = 'IDLE';
    }
  }

  move(dir: 'left' | 'right') {
    if (this.state === 'HIT' || this.state === 'KO' || this.state === 'BLOCK' || this.state === 'CROUCH') return;
    
    const acc = this.config.speed * 0.28;
    if (dir === 'left') {
      this.vx = -this.config.speed;
    } else {
      this.vx = this.config.speed;
    }

    if (this.isGrounded && !this.isAttackingState()) {
      this.state = 'WALK';
    }
  }

  triggerAttack(type: 'LIGHT' | 'HEAVY') {
    if (this.state === 'HIT' || this.state === 'KO' || this.isAttackingState()) return;

    if (type === 'LIGHT') {
      this.state = 'ATTACK_LIGHT';
      this.stateTimer = 0;
      gameAudio.playSlashLight();
    } else {
      this.state = 'ATTACK_HEAVY';
      this.stateTimer = 0;
      gameAudio.playSlashHeavy();
    }
    
    // Slow down during ground attack swing
    if (this.isGrounded) {
      this.vx *= 0.3;
    }
  }

  triggerSpecial() {
    if (this.state === 'HIT' || this.state === 'KO' || this.isAttackingState() || this.energy < 100) return;

    this.energy = 0;
    this.state = 'SPECIAL';
    this.stateTimer = 0;
    gameAudio.playSpecial();

    // Unique behaviors for each special move
    if (this.config.id === 'kage') {
      // Dash strike lunge
      this.vx = this.facing === 'right' ? 18 : -18;
    } else if (this.config.id === 'ryu') {
      // Fire rising swing leap
      this.vy = -16;
      this.vx = this.facing === 'right' ? 6 : -6;
      this.isGrounded = false;
    } else if (this.config.id === 'shinobi') {
      // Teleport: vanish animation handled, teleport occurs on frame 6
      this.vx = 0;
      this.vy = 0;
    }
  }

  isAttackingState(): boolean {
    return this.state === 'ATTACK_LIGHT' || this.state === 'ATTACK_HEAVY' || this.state === 'SPECIAL';
  }

  takeDamage(amount: number, knockbackX: number, facingDir: 'left' | 'right') {
    if (this.state === 'KO') return;

    // Is blocking check
    const isFacingAttacker = (facingDir === 'right' && this.facing === 'left') || 
                             (facingDir === 'left' && this.facing === 'right');
    
    if ((this.state === 'BLOCK' || this.isBlockingKey) && isFacingAttacker && this.state !== 'HIT') {
      // BLOCKED!
      gameAudio.playBlock();
      this.vx = facingDir === 'right' ? 3 : -3; // Minimal pushback
      this.energy = Math.min(this.maxEnergy, this.energy + 8); // gain some charge on block
      return 'BLOCKED';
    }

    // HIT REGISTERED
    this.hp = Math.max(0, this.hp - amount);
    this.energy = Math.min(this.maxEnergy, this.energy + 12); // gain charge on damage taken

    if (this.hp <= 0) {
      this.state = 'KO';
      this.stateTimer = 0;
      this.vx = facingDir === 'right' ? 4 : -4;
      this.vy = -5; // dramatic fall
      gameAudio.playKo();
      return 'KO';
    } else {
      this.state = 'HIT';
      this.stateTimer = 0;
      this.height = this.baseHeight;
      this.vx = facingDir === 'right' ? knockbackX : -knockbackX;
      this.vy = -2; // slight flinch float
      gameAudio.playHit();
      return 'HIT';
    }
  }

  getSwordHitbox(): { x: number; y: number; width: number; height: number } | null {
    if (!this.isAttackingState()) return null;

    let attackFrame = false;
    let attackWidth = this.config.range;
    let attackHeight = 50;

    if (this.state === 'ATTACK_LIGHT') {
      // Active on frames 4-8 out of 10
      attackFrame = this.stateTimer >= 3 && this.stateTimer <= 7;
      attackHeight = 40;
    } else if (this.state === 'ATTACK_HEAVY') {
      // Active on frames 7-12 out of 16
      attackFrame = this.stateTimer >= 6 && this.stateTimer <= 11;
      attackWidth *= 1.25;
      attackHeight = 70;
    } else if (this.state === 'SPECIAL') {
      if (this.config.id === 'kage') {
        attackFrame = this.stateTimer >= 2 && this.stateTimer <= 12;
        attackWidth *= 1.6;
        attackHeight = 60;
      } else if (this.config.id === 'ryu') {
        attackFrame = this.stateTimer >= 3 && this.stateTimer <= 15;
        attackWidth *= 1.8;
        attackHeight = 110;
      } else if (this.config.id === 'shinobi') {
        // Ninja strikes just as teleport finishes (frames 8-15)
        attackFrame = this.stateTimer >= 7 && this.stateTimer <= 13;
        attackWidth *= 1.3;
        attackHeight = 50;
      }
    }

    if (!attackFrame) return null;

    const hitBoxX = this.facing === 'right' 
      ? this.x + this.width / 2 
      : this.x + this.width / 2 - attackWidth;
    
    const hitBoxY = this.state === 'CROUCH' 
      ? this.y - 10 
      : this.y + 10;

    return {
      x: hitBoxX,
      y: hitBoxY,
      width: attackWidth,
      height: attackHeight
    };
  }

  getBodyHitbox() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  private updateStateMachine() {
    if (this.state === 'KO') {
      if (this.isGrounded) {
        this.vx = 0;
      }
      return;
    }

    if (this.state === 'HIT') {
      // Recover from hit stun in 14 frames
      if (this.stateTimer >= 14) {
        this.state = 'IDLE';
        this.vx = 0;
      }
      return;
    }

    if (this.state === 'ATTACK_LIGHT') {
      if (this.stateTimer >= this.config.attackSpeed) {
        this.returnToDefaultState();
      }
      return;
    }

    if (this.state === 'ATTACK_HEAVY') {
      if (this.stateTimer >= this.config.attackSpeed) {
        this.returnToDefaultState();
      }
      return;
    }

    if (this.state === 'SPECIAL') {
      const specialDuration = 25;
      
      // Shinobi mid-special teleport logic
      if (this.config.id === 'shinobi' && this.stateTimer === 6) {
        // Teleport behind opponent! Handled within Game Stage loop to update target position accurately
      }

      if (this.stateTimer >= specialDuration) {
        this.returnToDefaultState();
      }
      return;
    }

    // Default idling/falling states
    if (this.isGrounded) {
      if (Math.abs(this.vx) < 0.2) {
        if (this.isCouchingKey) {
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

  private returnToDefaultState() {
    if (this.isCouchingKey) {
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

  private trackSwordTrail() {
    // Collect 4 points of historical coordinate data to render blade light trail
    const headX = this.x + this.width / 2;
    const bodyY = this.y + this.height * 0.45;
    const isR = this.facing === 'right';

    let length = this.config.range * 0.75;
    let angle = -Math.PI / 4; // Resting katana hold

    if (this.state === 'IDLE') {
      angle = isR ? -Math.PI / 5 : -Math.PI * 4/5;
    } else if (this.state === 'WALK') {
      // Dynamic sway
      const sway = Math.sin(this.walkCycle) * 0.12;
      angle = isR ? -Math.PI / 5 + sway : -Math.PI * 4/5 - sway;
    } else if (this.state === 'BLOCK') {
      // Vertical guard
      angle = isR ? -Math.PI / 2 : -Math.PI / 2;
    } else if (this.state === 'CROUCH') {
      angle = isR ? -Math.PI / 6 : -Math.PI * 5/6;
    } else if (this.state === 'HIT') {
      angle = isR ? -Math.PI * 3/4 : -Math.PI / 4;
    } else if (this.state === 'KO') {
      // Sword drops on floor
      angle = isR ? -0.1 : Math.PI + 0.1;
      length = this.config.range * 0.7;
    } else if (this.isAttackingState()) {
      // Blade sweep calculations
      const progress = this.stateTimer / (this.state === 'SPECIAL' ? 22 : this.config.attackSpeed);
      if (this.state === 'ATTACK_LIGHT') {
        const start = isR ? -Math.PI * 0.8 : -Math.PI * 0.2;
        const end = isR ? Math.PI * 0.35 : -Math.PI * 1.35;
        angle = start + (end - start) * progress;
      } else if (this.state === 'ATTACK_HEAVY') {
        const start = isR ? -Math.PI * 0.95 : -Math.PI * 0.05;
        const end = isR ? Math.PI * 0.5 : -Math.PI * 1.5;
        angle = start + (end - start) * progress;
        length *= 1.2;
      } else if (this.state === 'SPECIAL') {
        if (this.config.id === 'kage') {
          // Horizontal glowing spear slice
          angle = isR ? -0.05 * Math.sin(progress * Math.PI) : Math.PI - 0.05 * Math.sin(progress * Math.PI);
          length *= 1.35;
        } else if (this.config.id === 'ryu') {
          // Circular fire spin
          angle = (isR ? 1 : -1) * (progress * Math.PI * 2.8) - Math.PI/2;
          length *= 1.45;
        } else if (this.config.id === 'shinobi') {
          // Flash sweep x2
          angle = (isR ? 1 : -1) * (Math.sin(progress * Math.PI * 3) * Math.PI * 0.6) - Math.PI/3;
        }
      }
    }

    this.currentSwordAngle = angle;

    // Define pivot (the hands context)
    const px = isR ? headX + 11 : headX - 11;
    const py = bodyY + (this.state === 'CROUCH' ? 8 : -3);

    // Tip location
    const tx = px + Math.cos(angle) * length;
    const ty = py + Math.sin(angle) * length;

    this.swordTipHistory.push({ x: tx, y: ty });
    if (this.swordTipHistory.length > 5) {
      this.swordTipHistory.shift();
    }
  }

  draw(ctx: CanvasRenderingContext2D, time: number) {
    const headX = this.x + this.width / 2;
    const isR = this.facing === 'right';
    
    // 1. FLOOR SHADOW
    const shadowDist = Math.max(0, this.groundY - (this.y + this.height));
    const shadowScale = Math.max(0.3, 1 - shadowDist / 200);
    const shadowAlpha = Math.max(0.1, 0.45 - shadowDist / 350);

    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(headX, this.groundY - 1, this.width * 1.25 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Fade entire sprite during high speed ninja blink
    const isVanishPreTeleport = this.config.id === 'shinobi' && this.state === 'SPECIAL' && this.stateTimer < 8;
    if (isVanishPreTeleport) {
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, 1.1 - this.stateTimer / 7);
    }

    // 2. RETRO SWORD LIGHT TRAIL (GLOW)
    if (this.isAttackingState() && this.swordTipHistory.length > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.swordTipHistory[0].x, this.swordTipHistory[0].y);
      for (let i = 1; i < this.swordTipHistory.length; i++) {
        ctx.lineTo(this.swordTipHistory[i].x, this.swordTipHistory[i].y);
      }
      // Connect back to shoulder/hand pivots for thickness
      const lastPivotX = isR ? headX + 11 : headX - 11;
      const lastPivotY = (this.y + this.height * 0.45) + (this.state === 'CROUCH' ? 8 : -3);
      ctx.lineTo(lastPivotX, lastPivotY);
      ctx.closePath();

      // Blade trailing color fill style
      const gradient = ctx.createRadialGradient(lastPivotX, lastPivotY, 15, lastPivotX, lastPivotY, this.config.range * 1.2);
      gradient.addColorStop(0, `${this.config.color}05`);
      gradient.addColorStop(0.5, `${this.config.color}2c`);
      gradient.addColorStop(1, `${this.config.color}00`);
      
      ctx.fillStyle = gradient;
      ctx.fill();

      // Sharp stroke outline for sword flash
      ctx.strokeStyle = this.config.swordColor;
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 10;
      ctx.shadowColor = this.config.color;
      ctx.beginPath();
      ctx.moveTo(this.swordTipHistory[this.swordTipHistory.length - 2].x, this.swordTipHistory[this.swordTipHistory.length - 2].y);
      ctx.lineTo(this.swordTipHistory[this.swordTipHistory.length - 1].x, this.swordTipHistory[this.swordTipHistory.length - 1].y);
      ctx.stroke();
      ctx.restore();
    }

    // 3. SHADOW WARRIOR SILHOUETTE BODY
    ctx.save();
    // Shadow inner accent glow styling
    ctx.shadowBlur = (this.state === 'SPECIAL' || this.state === 'HIT') ? 14 : 3;
    ctx.shadowColor = this.config.color;

    // Deep black samurai silhouette color fill
    ctx.fillStyle = '#0b0b0e';
    ctx.strokeStyle = '#050505';
    ctx.lineWidth = 1.5;

    const bodyY = this.y + this.height * 0.45;
    const headY = this.y + this.height * 0.18;

    // DRAW SHADOW BODY (TORSO)
    ctx.beginPath();
    // Torso curved capsule layout
    ctx.ellipse(headX, bodyY, this.width / 2.3, this.height * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // DRAW HEAD (SAMURAI MASK SHELL)
    ctx.beginPath();
    ctx.arc(headX, headY, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // DRAW SAMURAI HAIR BUN / TOP-KNOT (Chonmage) FOR EXTRA RETRO FLAIR!
    ctx.beginPath();
    if (isR) {
      ctx.ellipse(headX - 10, headY - 8, 5, 4, -Math.PI / 6, 0, Math.PI * 2);
    } else {
      ctx.ellipse(headX + 10, headY - 8, 5, 4, Math.PI / 6, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // DRAW LEGS / STANCE (Based on movement status)
    const legW = 6;
    ctx.fillStyle = '#0b0b0e';

    if (this.state === 'KO') {
      // Slipped down legs flat
      ctx.fillRect(headX - 18, this.y + this.height - 12, 14, legW);
      ctx.fillRect(headX + 4, this.y + this.height - 12, 18, legW);
    } else if (this.state === 'JUMP') {
      // Bent legs in air
      ctx.beginPath();
      ctx.moveTo(headX - 10, bodyY + 15);
      ctx.lineTo(headX - 14, bodyY + 35);
      ctx.lineTo(headX - 6, bodyY + 45); // knee tuck
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(headX + 10, bodyY + 15);
      ctx.lineTo(headX + 14, bodyY + 35);
      ctx.lineTo(headX + 22, bodyY + 42); // back leg kick
      ctx.stroke();
    } else if (this.state === 'CROUCH') {
      // Sitting down low / kneeling
      ctx.fillRect(headX - 16, this.y + this.height - 16, 12, 16);
      ctx.fillRect(headX + 4, this.y + this.height - 10, 14, 10);
    } else if (this.state === 'WALK') {
      // Dynamic leg stride cycling
      const leftStride = Math.sin(this.walkCycle) * 14;
      const rightStride = -Math.sin(this.walkCycle) * 14;

      ctx.beginPath();
      ctx.moveTo(headX, bodyY + 15);
      ctx.lineTo(headX - 10 + leftStride, this.y + this.height);
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(headX, bodyY + 15);
      ctx.lineTo(headX + 10 + rightStride, this.y + this.height);
      ctx.lineWidth = legW;
      ctx.stroke();
    } else {
      // IDLE rooted tactical combat stance
      ctx.beginPath();
      ctx.moveTo(headX, bodyY + 15);
      ctx.lineTo(headX - 14, this.y + this.height);
      ctx.lineWidth = legW + 1;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(headX, bodyY + 15);
      ctx.lineTo(headX + 14, this.y + this.height);
      ctx.lineWidth = legW + 1;
      ctx.stroke();
    }

    // DRAW WEAPONS (SWORDS & HAND PIVOTS AT THE FOREGROUND)
    // Pivot points for hands holding weapon
    const px = isR ? headX + 11 : headX - 11;
    const py = bodyY + (this.state === 'CROUCH' ? 8 : -3);

    // Draw shadow hand grips
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#050505';
    ctx.fill();

    // Handle blade rendering (separate drops if KO'd)
    let swordBaseX = px;
    let swordBaseY = py;

    if (this.state === 'KO') {
      // Draw weapon lying sliding on the deck away
      const fallOffset = isR ? 30 : -30;
      swordBaseX = px + fallOffset;
      swordBaseY = this.groundY - 10;
    }

    // Render katana blade itself
    const bladeLen = this.config.range * (this.state === 'KO' ? 0.7 : 0.85);
    const tipX = swordBaseX + Math.cos(this.currentSwordAngle) * bladeLen;
    const tipY = swordBaseY + Math.sin(this.currentSwordAngle) * bladeLen;

    // KATANA TSUBA (GUARD) BLOCK
    ctx.save();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const tsubaAngle = this.currentSwordAngle + Math.PI / 2;
    ctx.moveTo(swordBaseX - Math.cos(tsubaAngle) * 7, swordBaseY - Math.sin(tsubaAngle) * 7);
    ctx.lineTo(swordBaseX + Math.cos(tsubaAngle) * 7, swordBaseY + Math.sin(tsubaAngle) * 7);
    ctx.stroke();

    // KATANA MAIN BLADE (Shining metallic core)
    ctx.strokeStyle = this.config.swordColor;
    ctx.lineWidth = 3;
    ctx.shadowBlur = 9;
    ctx.shadowColor = this.config.color;
    ctx.beginPath();
    ctx.moveTo(swordBaseX, swordBaseY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // EXTRA SHINOBI SECOND DEGREE DUAL BLADE
    if (this.config.id === 'shinobi' && this.state !== 'KO') {
      // Draw sub dagger blade held back hand
      const sx = isR ? headX - 11 : headX + 11;
      const sy = bodyY + (this.state === 'CROUCH' ? 10 : 3);
      const sAngle = this.currentSwordAngle + (isR ? Math.PI * 0.75 : -Math.PI * 0.75);
      const sTipX = sx + Math.cos(sAngle) * (bladeLen * 0.55);
      const sTipY = sy + Math.sin(sAngle) * (bladeLen * 0.55);

      ctx.shadowColor = '#06b6d4';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sTipX, sTipY);
      ctx.stroke();
    }
    ctx.restore();

    // 4. SHARP GLOWING SAMURAI EYES (CREATES INTENSITY)
    if (this.state !== 'KO') {
      ctx.fillStyle = this.config.color;
      ctx.shadowColor = this.config.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      // Side slit matching facing
      if (isR) {
        ctx.moveTo(headX + 1, headY - 3);
        ctx.lineTo(headX + 9, headY - 3);
        ctx.lineTo(headX + 7, headY - 1);
        ctx.bezierCurveTo(headX + 4, headY - 1, headX + 2, headY - 2, headX + 1, headY - 3);
      } else {
        ctx.moveTo(headX - 1, headY - 3);
        ctx.lineTo(headX - 9, headY - 3);
        ctx.lineTo(headX - 7, headY - 1);
        ctx.bezierCurveTo(headX - 4, headY - 1, headX - 2, headY - 2, headX - 1, headY - 3);
      }
      ctx.fill();
    }

    ctx.restore(); // Restore global context style

    if (isVanishPreTeleport) {
      ctx.restore();
    }
  }
}
