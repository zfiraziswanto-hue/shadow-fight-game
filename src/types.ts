/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameMode = 'SINGLE_PLAYER' | 'TWO_PLAYER';

export interface CharacterConfig {
  id: string;
  name: string;
  description: string;
  color: string; // Shadow accent color (e.g., subtle glow)
  swordColor: string; // Sword color (e.g., silver, red, blue)
  baseHp: number;
  speed: number;
  attackSpeed: number;
  range: number;
  damage: number;
  specialMoveName: string;
  specialDescription: string;
}

export type PlayerState = 
  | 'IDLE'
  | 'WALK'
  | 'JUMP'
  | 'ATTACK_LIGHT'
  | 'ATTACK_HEAVY'
  | 'SPECIAL'
  | 'HIT'
  | 'BLOCK'
  | 'CROUCH'
  | 'KO';

export interface Vector2D {
  x: number;
  y: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface SoundSynth {
  playHit: () => void;
  playBlock: () => void;
  playSlashLight: () => void;
  playSlashHeavy: () => void;
  playSpecial: () => void;
  playWin: () => void;
  playKo: () => void;
  playMenuSelect: () => void;
  startMusic: () => void;
  stopMusic: () => void;
}
