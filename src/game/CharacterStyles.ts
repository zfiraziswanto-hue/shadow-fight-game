/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CharacterConfig } from '../types';

export const CHARACTERS: CharacterConfig[] = [
  {
    id: 'kage',
    name: 'Kage (The Shadow)',
    description: 'Prajurit bayangan klasik pemegang Katana legendaris. Seimbang dalam kecepatan, jangkauan, dan kelincahan.',
    color: '#ef4444', // Red glow
    swordColor: '#ffffff', // Silver katana blade
    baseHp: 100,
    speed: 5.5,
    attackSpeed: 10, // Frame count of attack
    range: 90,
    damage: 12,
    specialMoveName: 'Shadow Dash Strike',
    specialDescription: 'Meluncur cepat ke depan menembus musuh dengan tebasan katana menyala.',
  },
  {
    id: 'ryu',
    name: 'Ryu (The Dragon)',
    description: 'Master pedang Nodachi raksasa. Serangan lambat tetapi jangkauannya luas dan menghasilkan kerusakan fatal.',
    color: '#f97316', // Orange glow
    swordColor: '#fbbf24', // Golden heavy blade
    baseHp: 120,
    speed: 4.2,
    attackSpeed: 16,
    range: 130,
    damage: 22,
    specialMoveName: 'Dragon Rising Swing',
    specialDescription: 'Lompatan vertikal berputar dengan tebasan busur emas membara.',
  },
  {
    id: 'shinobi',
    name: 'Shinobi (The Phantom)',
    description: 'Prajurit assassin yang menggunakan dua belah belati pendek. Memiliki gerakan kaki tercepat dan serangan kilat.',
    color: '#06b6d4', // Cyan glow
    swordColor: '#22d3ee', // Dual electric cyan blades
    baseHp: 85,
    speed: 7.2,
    attackSpeed: 6,
    range: 65,
    damage: 8,
    specialMoveName: 'Phantom Teleport Strike',
    specialDescription: 'Meresap ke dalam bayangan, muncul tepat di belakang musuh untuk tebasan fatal.',
  },
];
