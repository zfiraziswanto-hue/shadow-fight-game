/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Home, Skull, Swords, Info, Volume2, VolumeX, Flame } from 'lucide-react';
import { GameMode, CharacterConfig, Particle, Vector2D } from '../types';
import { ShadowWarrior } from '../game/ShadowWarrior';
import { gameAudio } from '../game/audio';

interface GameStageProps {
  gameMode: GameMode;
  p1Config: CharacterConfig;
  p2Config: CharacterConfig;
  onBackToMenu: () => void;
}

export default function GameStage({ gameMode, p1Config, p2Config, onBackToMenu }: GameStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // HUD Game States
  const [p1Hp, setP1Hp] = useState(p1Config.baseHp);
  const [p2Hp, setP2Hp] = useState(p2Config.baseHp);
  const [p1Energy, setP1Energy] = useState(0);
  const [p2Energy, setP2Energy] = useState(0);
  const [matchTimer, setMatchTimer] = useState(99);
  const [roundState, setRoundState] = useState<'INTRO' | 'FIGHT' | 'KO' | 'TIMEOUT'>('INTRO');
  const [roundText, setRoundText] = useState('ROUND 1');
  const [winnerName, setWinnerName] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  // References to keep loop synchronized
  const fightersRef = useRef<{ p1: ShadowWarrior; p2: ShadowWarrior } | null>(null);
  const keysPressedRef = useRef<{ [key: string]: boolean }>({});
  const gameLoopIdRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const frameCountRef = useRef(0);
  const hitRegisteredP1Ref = useRef(false); // prevents multi-hit in single slash
  const hitRegisteredP2Ref = useRef(false);
  const lastTimeRef = useRef(0);

  // Trigger Rematch reset
  const handleRematch = () => {
    gameAudio.playMenuSelect();
    if (!isMuted) {
      gameAudio.stopMusic();
      gameAudio.startMusic();
    }
    
    // Reinitialize fighters
    const p1 = new ShadowWarrior(220, p1Config, true);
    const p2 = new ShadowWarrior(680, p2Config, false);
    fightersRef.current = { p1, p2 };
    
    // Clear queues
    particlesRef.current = [];
    keysPressedRef.current = {};
    hitRegisteredP1Ref.current = false;
    hitRegisteredP2Ref.current = false;

    // Reset components State
    setP1Hp(p1Config.baseHp);
    setP2Hp(p2Config.baseHp);
    setP1Energy(0);
    setP2Energy(0);
    setMatchTimer(99);
    setRoundState('INTRO');
    setRoundText('ROUND 1');
    setWinnerName(null);
    frameCountRef.current = 0;
  };

  const handleMuteToggle = () => {
    const nextMuted = gameAudio.toggleMute();
    setIsMuted(nextMuted);
    gameAudio.playMenuSelect();
  };

  // Keyboard Event Binders
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser default scrolling for gaming keys
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS'].includes(e.code)) {
        e.preventDefault();
      }

      const code = e.code;
      keysPressedRef.current[code] = true;

      const fighters = fightersRef.current;
      if (!fighters || roundState === 'KO' || roundState === 'TIMEOUT') return;

      // P1 Actions (Instant dispatch for attacks to avoid key-lag in loop)
      if (fighters.p1.state !== 'HIT' && fighters.p1.state !== 'KO') {
        if (code === 'KeyJ') {
          fighters.p1.triggerAttack('LIGHT');
          hitRegisteredP1Ref.current = false;
        } else if (code === 'KeyK') {
          fighters.p1.triggerAttack('HEAVY');
          hitRegisteredP1Ref.current = false;
        } else if (code === 'KeyL') {
          const prevEnergy = fighters.p1.energy;
          fighters.p1.triggerSpecial();
          if (prevEnergy === 100) hitRegisteredP1Ref.current = false;
        }
      }

      // P2 Actions if Double Player
      if (gameMode === 'TWO_PLAYER' && fighters.p2.state !== 'HIT' && fighters.p2.state !== 'KO') {
        if (code === 'Numpad1' || code === 'Digit1') {
          fighters.p2.triggerAttack('LIGHT');
          hitRegisteredP2Ref.current = false;
        } else if (code === 'Numpad2' || code === 'Digit2') {
          fighters.p2.triggerAttack('HEAVY');
          hitRegisteredP2Ref.current = false;
        } else if (code === 'Numpad3' || code === 'Digit3') {
          const prevEnergy = fighters.p2.energy;
          fighters.p2.triggerSpecial();
          if (prevEnergy === 100) hitRegisteredP2Ref.current = false;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current[e.code] = false;
      const fighters = fightersRef.current;
      if (!fighters) return;

      // Clear blocks/crouch instantly on key release
      if (e.code === 'KeyS') {
        fighters.p1.crouch(false);
        fighters.p1.setBlock(false);
      }
      if (gameMode === 'TWO_PLAYER' && (e.code === 'ArrowDown' || e.code === 'NumpadDecimal')) {
        fighters.p2.crouch(false);
        fighters.p2.setBlock(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameMode, roundState]);

  // Game initialization & canvas resizing loop
  useEffect(() => {
    setIsMuted(gameAudio.getMuteState());
    
    // Instantiate core fighters
    const p1 = new ShadowWarrior(220, p1Config, true);
    const p2 = new ShadowWarrior(680, p2Config, false);
    fightersRef.current = { p1, p2 };

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fixed internal fighting aspect ratio 960x540
    canvas.width = 960;
    canvas.height = 540;

    // Spark particle emitter helper
    const spawnSparks = (x: number, y: number, color: string, count: number, speedMultiplier = 1) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 4 + 2) * speedMultiplier;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5, // slightly upward
          color,
          size: Math.random() * 3.5 + 1.5,
          alpha: 1,
          life: 0,
          maxLife: Math.random() * 25 + 15,
        });
      }
    };

    // Dark shadow blood mist
    const spawnMist = (x: number, y: number, color: string, count: number) => {
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x,
          y: y + (Math.random() * 20 - 10),
          vx: (Math.random() * 3 - 1.5),
          vy: (Math.random() * -2 - 0.5),
          color,
          size: Math.random() * 9 + 4,
          alpha: 0.75,
          life: 0,
          maxLife: Math.random() * 35 + 20,
        });
      }
    };

    // Main 60FPS Game loop ticks
    const renderTick = () => {
      if (!ctx || !canvas) return;
      frameCountRef.current++;

      // Background clears with dynamic nighttime slate grading
      ctx.fillStyle = '#050510';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // RETRO BACKGROUND DESIGN drawing
      // Draw Red Celestial Moon in center
      const moonX = canvas.width / 2;
      const moonY = 180;
      ctx.save();
      const moonGlow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 140);
      moonGlow.addColorStop(0, 'rgba(239, 68, 68, 0.4)');
      moonGlow.addColorStop(0.5, 'rgba(239, 68, 68, 0.1)');
      moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 140, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1c080e'; // Solid red center moon
      ctx.beginPath();
      ctx.arc(moonX, moonY, 70, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Parallax Dark Silhouette Mountains in far background
      ctx.fillStyle = '#01010a';
      ctx.beginPath();
      ctx.moveTo(0, canvas.height);
      ctx.lineTo(100, 310);
      ctx.lineTo(260, 390);
      ctx.lineTo(500, 260);
      ctx.lineTo(750, 410);
      ctx.lineTo(960, 290);
      ctx.lineTo(960, canvas.height);
      ctx.closePath();
      ctx.fill();

      // Programmatic Oriental Bamboo Forest stalk lines
      ctx.strokeStyle = 'rgba(11, 11, 16, 0.85)';
      ctx.fillStyle = 'rgba(11, 11, 16, 0.85)';
      const stalks = [60, 180, 290, 640, 780, 890];
      stalks.forEach((sx, idx) => {
        ctx.save();
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(sx, canvas.height);
        // sway breeze simulation
        const breeze = Math.sin(frameCountRef.current / 80 + idx) * 4;
        ctx.quadraticCurveTo(sx, 280, sx + breeze, -40);
        ctx.stroke();

        // draw leaf twigs on bamboo
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sx + breeze * 0.7, 300);
        ctx.lineTo(sx - 35 + breeze, 270);
        ctx.moveTo(sx + breeze * 0.8, 200);
        ctx.lineTo(sx + 35 + breeze, 180);
        ctx.stroke();
        ctx.restore();
      });

      // Platform Floor styling (Slate decking)
      ctx.fillStyle = '#0e0e14';
      ctx.fillRect(0, 480, canvas.width, 60);
      ctx.fillStyle = '#07070a'; // Floor bottom core
      ctx.fillRect(0, 485, canvas.width, 55);

      ctx.strokeStyle = '#2d2d38';
      ctx.lineWidth = 1.5;
      // Draw rustic gray paving joints
      for (let tx = 0; tx <= canvas.width; tx += 65) {
        ctx.beginPath();
        ctx.moveTo(tx, 480);
        ctx.lineTo(tx - 12, canvas.height);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, 480);
      ctx.lineTo(canvas.width, 480);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.255)'; // subtle red biofield deck line
      ctx.stroke();

      // Reference fighters from closure Ref
      const p1 = fightersRef.current?.p1;
      const p2 = fightersRef.current?.p2;

      if (p1 && p2) {
        // STATE TICK UPDATE BLOCK
        if (roundState === 'FIGHT') {
          // Process keyboard inputs P1
          if (p1.state !== 'HIT' && p1.state !== 'KO') {
            if (keysPressedRef.current['KeyA']) {
              p1.move('left');
            } else if (keysPressedRef.current['KeyD']) {
              p1.move('right');
            }

            if (keysPressedRef.current['KeyW']) {
              p1.jump();
            }

            // Blocking / Crouching P1
            if (keysPressedRef.current['KeyS']) {
              if (keysPressedRef.current['KeyA'] || keysPressedRef.current['KeyD']) {
                p1.setBlock(true); // Retreat defense
              } else {
                p1.crouch(true);
              }
            }
          }

          // Process keyboard inputs P2 if 2P mode
          if (gameMode === 'TWO_PLAYER' && p2.state !== 'HIT' && p2.state !== 'KO') {
            if (keysPressedRef.current['ArrowLeft']) {
              p2.move('left');
            } else if (keysPressedRef.current['ArrowRight']) {
              p2.move('right');
            }

            if (keysPressedRef.current['ArrowUp']) {
              p2.jump();
            }

            if (keysPressedRef.current['ArrowDown']) {
              p2.crouch(true);
            }
          }

          // CHAT-AI BEHAVIOR STATED BLOCK FOR BOT ENTIRE MODE
          if (gameMode === 'SINGLE_PLAYER' && p2.state !== 'HIT' && p2.state !== 'KO') {
            const distance = Math.abs(p2.x - p1.x);
            
            // Shinobi teleport special attack timing
            if (p2.config.id === 'shinobi' && p2.state === 'SPECIAL' && p2.stateTimer === 6) {
              // Re-align behind P1
              p2.x = p1.x + (p1.facing === 'right' ? -75 : 75);
              spawnSparks(p2.x, p2.y + p2.height / 2, '#06b6d4', 15, 1.5);
            }

            // Normal bot action pathfinder decision logic
            if (!p2.isAttackingState()) {
              // 1. If too far, close down gap
              if (distance > p2.config.range * 0.9) {
                // Occasional jump for Ryu or Shinobi
                if (Math.random() < 0.006 && p1.state === 'ATTACK_LIGHT' && p2.isGrounded) {
                  p2.jump();
                } else {
                  p2.move(p1.x > p2.x ? 'right' : 'left');
                }
              } 
              // 2. If in striking range
              else {
                const reactionOdds = Math.random();
                
                // If Player 1 is swinging actively, execute tactical AI shield block!
                if (p1.isAttackingState() && p1.stateTimer < 5 && reactionOdds < 0.65) {
                  p2.crouch(true); // Crouch blocks
                } 
                // 3. Attack decision cycle
                else if (reactionOdds < 0.045) {
                  if (p2.energy >= 100 && Math.random() < 0.8) {
                    p2.triggerSpecial();
                    hitRegisteredP2Ref.current = false;
                  } else {
                    // Decide light vs heavy strike
                    const swingType = Math.random() < 0.7 ? 'LIGHT' : 'HEAVY';
                    p2.triggerAttack(swingType);
                    hitRegisteredP2Ref.current = false;
                  }
                }
              }
            }
          }

          // EXTRA: Shinobi Player Teleport execution
          if (p1.config.id === 'shinobi' && p1.state === 'SPECIAL' && p1.stateTimer === 6) {
            p1.x = p2.x + (p2.facing === 'right' ? -75 : 75);
            spawnSparks(p1.x, p1.y + p1.height / 2, '#06b6d4', 15, 1.5);
          }
          if (gameMode === 'TWO_PLAYER' && p2.config.id === 'shinobi' && p2.state === 'SPECIAL' && p2.stateTimer === 6) {
            p2.x = p1.x + (p1.facing === 'right' ? -75 : 75);
            spawnSparks(p2.x, p2.y + p2.height / 2, '#06b6d4', 15, 1.5);
          }
        } // fight logic end

        // Physics Updates
        p1.update(p2);
        p2.update(p1);

        // COLLISION DETECTION BLOCK (SWORDS HITS)
        const p1SwordBox = p1.getSwordHitbox();
        const p2BodyBox = p2.getBodyHitbox();

        if (p1SwordBox && p2BodyBox && !hitRegisteredP1Ref.current) {
          // Check AABB overlaps
          if (p1SwordBox.x < p2BodyBox.x + p2BodyBox.width &&
              p1SwordBox.x + p1SwordBox.width > p2BodyBox.x &&
              p1SwordBox.y < p2BodyBox.y + p2BodyBox.height &&
              p1SwordBox.y + p1SwordBox.height > p2BodyBox.y) {
            
            // Damage point setup (increases during heavy swings)
            let baseDamage = p1.config.damage;
            if (p1.state === 'ATTACK_HEAVY') baseDamage *= 1.45;
            if (p1.state === 'SPECIAL') baseDamage *= 1.75;
            
            const damageToDeal = Math.round(baseDamage);
            const knock = p1.state === 'ATTACK_HEAVY' ? 6 : (p1.state === 'SPECIAL' ? 8 : 4.5);

            const outcome = p2.takeDamage(damageToDeal, knock, p1.facing);
            hitRegisteredP1Ref.current = true;

            // Spawn Particles based on hit or block
            const contactX = p1.facing === 'right' ? p2BodyBox.x : p2BodyBox.x + p2BodyBox.width;
            const contactY = p1SwordBox.y + p1SwordBox.height / 2;

            if (outcome === 'BLOCKED') {
              spawnSparks(contactX, contactY, '#facc15', 18, 1.2); // Sparks block
            } else {
              // Slash blood mist
              spawnMist(contactX, contactY, p2.config.color, 12);
              spawnSparks(contactX, contactY, '#ffffff', 10, 1.4);
              
              // attacker gets 15 energy charge, defender 10 on damage
              p1.energy = Math.min(p1.maxEnergy, p1.energy + 15);
              p2.energy = Math.min(p2.maxEnergy, p2.energy + 10);
            }

            // Check KO Match endings
            if (p2.hp <= 0) {
              setRoundState('KO');
              setWinnerName(p1.config.name);
              gameAudio.stopMusic();
            }
          }
        }

        // Equivalent checks for Player 2 / AI strikes
        const p2SwordBox = p2.getSwordHitbox();
        const p1BodyBox = p1.getBodyHitbox();

        if (p2SwordBox && p1BodyBox && !hitRegisteredP2Ref.current) {
          if (p2SwordBox.x < p1BodyBox.x + p1BodyBox.width &&
              p2SwordBox.x + p2SwordBox.width > p1BodyBox.x &&
              p2SwordBox.y < p1BodyBox.y + p1BodyBox.height &&
              p2SwordBox.y + p2SwordBox.height > p1BodyBox.y) {
            
            let baseDamage = p2.config.damage;
            if (p2.state === 'ATTACK_HEAVY') baseDamage *= 1.45;
            if (p2.state === 'SPECIAL') baseDamage *= 1.75;
            
            const damageToDeal = Math.round(baseDamage);
            const knock = p2.state === 'ATTACK_HEAVY' ? 6 : (p2.state === 'SPECIAL' ? 8 : 4.5);

            const outcome = p1.takeDamage(damageToDeal, knock, p2.facing);
            hitRegisteredP2Ref.current = true;

            const contactX = p2.facing === 'right' ? p1BodyBox.x : p1BodyBox.x + p1BodyBox.width;
            const contactY = p2SwordBox.y + p2SwordBox.height / 2;

            if (outcome === 'BLOCKED') {
              spawnSparks(contactX, contactY, '#facc15', 18, 1.2);
            } else {
              spawnMist(contactX, contactY, p1.config.color, 12);
              spawnSparks(contactX, contactY, '#ffffff', 10, 1.4);
              
              p2.energy = Math.min(p2.maxEnergy, p2.energy + 15);
              p1.energy = Math.min(p1.maxEnergy, p1.energy + 10);
            }

            if (p1.hp <= 0) {
              setRoundState('KO');
              setWinnerName(p2.config.name);
              gameAudio.stopMusic();
            }
          }
        }

        // Draw character models
        p1.draw(ctx, frameCountRef.current);
        p2.draw(ctx, frameCountRef.current);

        // Map fighter HPs/Energies to React Hook states for HUD updates
        // To prevent React lag, only update state on values delta change
        setP1Hp(p1.hp);
        setP2Hp(p2.hp);
        setP1Energy(p1.energy);
        setP2Energy(p2.energy);
      }

      // 4. FLOATING WIND SAKURA LEAF EFFECTS PARTICLES QUEUE updater
      if (Math.random() < 0.05) {
        // Drifting red leaves
        particlesRef.current.push({
          x: Math.random() * -100,
          y: Math.random() * 320,
          vx: Math.random() * 2 + 1.2,
          vy: Math.random() * 0.5 + 0.3,
          color: frameCountRef.current % 2 === 0 ? 'rgba(239, 68, 68, 0.45)' : 'rgba(127, 29, 29, 0.35)',
          size: Math.random() * 5 + 3,
          alpha: 0.8,
          life: 0,
          maxLife: 380,
        });
      }

      // Spawn dust particle during jumps/running
      if (p1 && p1.state === 'WALK' && p1.isGrounded && Math.random() < 0.2) {
        particlesRef.current.push({
          x: p1.x + p1.width / 2 + (p1.facing === 'right' ? -15 : 15),
          y: p1.groundY - 3,
          vx: p1.facing === 'right' ? -2 : 2,
          vy: -1,
          color: 'rgba(50, 50, 60, 0.25)',
          size: Math.random() * 4 + 2,
          alpha: 0.5,
          life: 0,
          maxLife: 20
        });
      }

      // Ticks all particles, renders them, filters dead out
      particlesRef.current.forEach((p) => {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        
        // natural gravity drift on dust
        if (p.color.startsWith('rgba(50,')) {
          p.vy -= 0.02;
          p.alpha = Math.max(0, 0.5 - p.life / p.maxLife);
        } else if (p.color.includes('rgba(239') || p.color.includes('rgba(127')) {
          // sway drift for cherry leaves
          p.vy += Math.sin(frameCountRef.current / 40) * 0.04;
          p.alpha = Math.max(0, 0.8 - p.life / p.maxLife);
        } else {
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        }

        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        if (p.size > 5) {
          // Draw leaf shape
          ctx.ellipse(p.x, p.y, p.size, p.size / 2, Math.PI / 4, 0, Math.PI * 2);
        } else {
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      });

      // Filter dead particles
      particlesRef.current = particlesRef.current.filter((p) => p.life < p.maxLife);

      // Recursive tick loop
      gameLoopIdRef.current = requestAnimationFrame(renderTick);
    };

    // Trigger game loop
    gameLoopIdRef.current = requestAnimationFrame(renderTick);

    return () => {
      if (gameLoopIdRef.current) {
        cancelAnimationFrame(gameLoopIdRef.current);
      }
    };
  }, [gameMode, p1Config, p2Config, roundState]);

  // Round Intro Timer Clock controller
  useEffect(() => {
    let clockInterval: any = null;

    if (roundState === 'INTRO') {
      let timer = 0;
      clockInterval = setInterval(() => {
        timer += 100;
        if (timer === 1200) {
          setRoundText('MULAI (FIGHT!)');
        } else if (timer >= 1800) {
          setRoundState('FIGHT');
          clearInterval(clockInterval);
        }
      }, 100);
    } else if (roundState === 'FIGHT') {
      clockInterval = setInterval(() => {
        setMatchTimer((prev) => {
          if (prev <= 1) {
            setRoundState('TIMEOUT');
            // Determine winner based on HP
            const fighters = fightersRef.current;
            if (fighters) {
              if (fighters.p1.hp > fighters.p2.hp) {
                setWinnerName(fighters.p1.config.name);
              } else if (fighters.p2.hp > fighters.p1.hp) {
                setWinnerName(fighters.p2.config.name);
              } else {
                setWinnerName('DRAW');
              }
            }
            gameAudio.stopMusic();
            gameAudio.playKo();
            clearInterval(clockInterval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (clockInterval) clearInterval(clockInterval);
    };
  }, [roundState]);


  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-[#020205] text-white px-2 select-none font-sans overflow-hidden">
      
      {/* Absolute top combat configurations */}
      <div className="absolute top-4 left-6 right-6 flex items-center justify-between z-10 pointer-events-none md:pointer-events-auto">
        <button
          onClick={() => {
            gameAudio.playMenuSelect();
            gameAudio.stopMusic();
            onBackToMenu();
          }}
          id="btn-quit-to-menu"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-900 hover:border-red-950 text-neutral-400 hover:text-white rounded-lg text-xs font-mono tracking-wider cursor-pointer transition-all uppercase pointer-events-auto"
        >
          <Home className="w-3.5 h-3.5" /> Quit Menu
        </button>

        <button
          onClick={handleMuteToggle}
          id="btn-hud-mute"
          className="p-2 bg-neutral-950 border border-neutral-900 text-neutral-400 hover:text-white rounded-lg cursor-pointer transition-all flex items-center justify-center pointer-events-auto"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-neutral-400" />}
        </button>
      </div>

      {/* TOP COMBAT HUD (HP,ENERGY, TIMER) */}
      <div className="w-full max-w-4xl px-4 z-10 flex flex-col items-center justify-center gap-3 select-none">
        {/* HP BARS AND HEALTH CONTROLLER ROW */}
        <div className="grid grid-cols-12 gap-3 md:gap-6 items-center w-full">
          
          {/* PLAYER 1 HUD DECK */}
          <div className="col-span-5 flex flex-col items-end text-right">
            <span className="text-xs font-mono font-bold tracking-widest text-red-400 uppercase">{p1Config.name}</span>
            {/* HP BAR CONTAINER */}
            <div className="w-full h-4 md:h-5 bg-neutral-950 border border-neutral-900 rounded-sm relative overflow-hidden mt-1 shadow-inner flex justify-end">
              <motion.div 
                className="h-full bg-gradient-to-r from-red-650 to-red-500 rounded-l-sm"
                animate={{ width: `${(p1Hp / p1Config.baseHp) * 100}%` }}
                transition={{ duration: 0.15 }}
                style={{ backgroundColor: '#ef4444' }}
              />
              <span className="absolute left-2 top-0.5 text-[8px] md:text-[10px] font-mono leading-none font-extrabold text-neutral-400">{p1Hp} / {p1Config.baseHp} HP</span>
            </div>

            {/* SPECIAL ENERGY BAR */}
            <div className="w-[85%] h-1.5 bg-neutral-950 rounded-full overflow-hidden mt-1.5 border border-neutral-900/60 flex justify-end">
              <motion.div 
                className="h-full bg-cyan-400"
                animate={{ width: `${p1Energy}%` }}
                style={{
                  backgroundColor: p1Energy === 100 ? '#f0abfc' : '#22d3ee',
                  boxShadow: p1Energy === 100 ? '0 0 6px #f0abfc' : 'none'
                }}
              />
            </div>
            <div className="text-[8px] font-mono text-neutral-500 mt-0.5 flex gap-1 items-center">
              {p1Energy === 100 && <Flame className="w-2.5 h-2.5 text-pink-400 animate-bounce" />}
              EX: {p1Energy}% {p1Energy === 100 ? '[READY (L)]' : ''}
            </div>
          </div>

          {/* CLOCK TIMER CHRONO DOCKET */}
          <div className="col-span-2 flex flex-col items-center justify-center">
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-neutral-950 border-2 border-neutral-900 flex items-center justify-center text-xl md:text-3xl font-mono font-black text-red-500 tracking-tighter shadow-md">
              {matchTimer}
            </div>
            <span className="text-[8px] font-mono text-neutral-500 tracking-wider mt-1 uppercase">TIME TICK</span>
          </div>

          {/* PLAYER 2 HUD DECK */}
          <div className="col-span-5 flex flex-col items-start text-left">
            <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase">{p2Config.name}</span>
            {/* HP BAR CONTAINER */}
            <div className="w-full h-4 md:h-5 bg-neutral-950 border border-neutral-900 rounded-sm relative overflow-hidden mt-1 shadow-inner">
              <motion.div 
                className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-r-sm"
                animate={{ width: `${(p2Hp / p2Config.baseHp) * 100}%` }}
                transition={{ duration: 0.15 }}
                style={{ backgroundColor: '#06b6d4' }}
              />
              <span className="absolute right-2 top-0.5 text-[8px] md:text-[10px] font-mono leading-none font-extrabold text-neutral-400">{p2Hp} / {p2Config.baseHp} HP</span>
            </div>

            {/* SPECIAL ENERGY BAR */}
            <div className="w-[85%] h-1.5 bg-neutral-950 rounded-full overflow-hidden mt-1.5 border border-neutral-900/60">
              <motion.div 
                className="h-full bg-cyan-400"
                animate={{ width: `${p2Energy}%` }}
                style={{
                  backgroundColor: p2Energy === 100 ? '#f0abfc' : '#22d3ee',
                  boxShadow: p2Energy === 100 ? '0 0 6px #f0abfc' : 'none'
                }}
              />
            </div>
            <div className="text-[8px] font-mono text-neutral-500 mt-0.5 flex gap-1 items-center">
              EX: {p2Energy}% {p2Energy === 100 ? `[READY ${gameMode === 'SINGLE_PLAYER' ? 'AI' : '(Num3)'}]` : ''}
              {p2Energy === 100 && <Flame className="w-2.5 h-2.5 text-pink-400 animate-bounce" />}
            </div>
          </div>

        </div>
      </div>

      {/* CORE FIGHTING CANVAS BODY */}
      <div className="relative mt-4 bg-black border-[3px] border-neutral-900 rounded-3xl shadow-2xl shadow-black/80 overflow-hidden w-full max-w-[960px] aspect-[16/9]">
        
        {/* Main interactive node */}
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full block bg-[#050510]" 
        />

        {/* COMBAT INTRO FIGHT BANNER ANNOUNCER */}
        <AnimatePresence>
          {roundState === 'INTRO' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/35 z-20 pointer-events-none">
              <motion.div
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: [0.4, 1.2, 1], opacity: 1 }}
                exit={{ scale: 2, opacity: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="text-center font-sans"
              >
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-[0.25em] text-red-500 uppercase filter drop-shadow-[0_0_15px_#ef4444]">
                  {roundText}
                </h1>
                <p className="text-[10px] md:text-xs font-mono text-neutral-400 uppercase tracking-[0.5em] mt-3">
                  SIAPKAN SENJATAMU! BERSIAPLAH BERTARUNG!
                </p>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* CONTROLLER CHEAT SHEET BANNER - FLOATS IN CORNERS */}
        {roundState === 'FIGHT' && (
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between pointer-events-none opacity-40 hover:opacity-100 transition-opacity z-10 text-[9px] font-mono text-neutral-500">
            <div>
              <span className="text-red-400 font-bold block mb-0.5">P1: {p1Config.name.split(' ')[0]}</span>
              A/D: Move | W: Jump | S: Crouch/Block<br />
              J: Light | K: Heavy | L: SPECIAL EX
            </div>
            
            {gameMode === 'TWO_PLAYER' ? (
              <div className="text-right">
                <span className="text-cyan-400 font-bold block mb-0.5">P2: {p2Config.name.split(' ')[0]}</span>
                ←/→: Move | ↑: Jump | ↓: Crouch/Block<br />
                Num1: Light | Num2: Heavy | Num3: SPECIAL EX
              </div>
            ) : (
              <div className="text-right">
                <span className="text-cyan-400 font-bold block mb-0.5">AI ENEMY MODEL ACTIVE</span>
                Fighter level: Dynamic Samurai Bot<br />
                Autopath blocking counter mechanics
              </div>
            )}
          </div>
        )}

        {/* DIALOG BOX OVERLAY ONCE FINISHED (KO OR TIMEOUT) */}
        <AnimatePresence>
          {(roundState === 'KO' || roundState === 'TIMEOUT') && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/75 z-30">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="w-full max-w-sm bg-neutral-950 border-2 border-red-950 rounded-2xl p-6 md:p-8 text-center shadow-lg mx-4"
              >
                {/* KO Badge banner */}
                <motion.div 
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="flex items-center justify-center gap-1.5 text-red-500 mb-2 font-mono"
                >
                  <Skull className="w-7 h-7 text-red-500 animate-pulse" />
                  <span className="text-3xl font-black italic tracking-widest text-red-500 filter drop-shadow-[0_0_12px_#ef4444]">
                    T.O.F/ K.O.!
                  </span>
                </motion.div>

                <p className="text-xs font-mono text-neutral-500 tracking-widest uppercase mb-4">
                  PERMAINAN SELESAI (GAME OVER)
                </p>

                {/* Winner Decal box */}
                <div className="p-4 bg-neutral-900/60 border border-neutral-900 rounded-xl mb-6">
                  {winnerName !== 'DRAW' ? (
                    <>
                      <div className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider mb-1">
                        SANG JUARA BAYANGAN (WINNER):
                      </div>
                      <div className="text-xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
                        <Swords className="w-4 h-4 text-amber-500" />
                        {winnerName}
                      </div>
                    </>
                  ) : (
                    <div className="text-lg font-black text-amber-500">PERTANDINGAN SEIMBANG (DRAW)!</div>
                  )}
                </div>

                {/* Final Selection Options */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleRematch}
                    id="btn-match-rematch"
                    className="flex-1 py-3 px-4 bg-red-650 hover:bg-red-500 text-black font-black text-xs tracking-wider rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 border border-red-500 uppercase"
                    style={{ backgroundColor: '#ef4444' }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> REMATCH (MAIN LAGI)
                  </button>

                  <button
                    onClick={() => {
                      gameAudio.playMenuSelect();
                      gameAudio.stopMusic();
                      onBackToMenu();
                    }}
                    id="btn-match-mainmenu"
                    className="flex-1 py-3 px-4 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 font-bold text-xs tracking-wider rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase"
                  >
                    <Home className="w-3.5 h-3.5" /> MAIN MENU
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>

      {/* Instructional text helper at foot */}
      <div className="mt-4 flex items-center gap-2 px-4 text-center max-w-lg select-none">
        <Info className="w-4 h-4 text-neutral-550 flex-shrink-0" style={{ color: '#63666f' }} />
        <p className="text-[10px] md:text-xs text-neutral-500 font-mono text-left italic">
          Bermainlah dengan menekan tombol serangan atau pertahanan pada keyboard. Dalam mode Single Player, bayangan musuh akan bergerak dan melancarkan tebasan otomatis yang cerdas!
        </p>
      </div>
    </div>
  );
}
