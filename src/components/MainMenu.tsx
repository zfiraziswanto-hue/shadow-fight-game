/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Sparkles, Swords, Volume2, VolumeX, User, Users } from 'lucide-react';
import { GameMode } from '../types';
import { gameAudio } from '../game/audio';

interface MainMenuProps {
  onStartGame: (mode: GameMode) => void;
}

export default function MainMenu({ onStartGame }: MainMenuProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(false);

  const handleModeSelect = (mode: GameMode) => {
    gameAudio.playMenuSelect();
    gameAudio.init(); // Initialize audio context on first tap
    if (!isMuted) {
      gameAudio.startMusic();
    }
    onStartGame(mode);
  };

  const toggleMute = () => {
    const nextMuted = gameAudio.toggleMute();
    setIsMuted(nextMuted);
    gameAudio.playMenuSelect();
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-[#050508] text-white px-4 overflow-hidden select-none font-sans">
      {/* Absolute background stylings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] rounded-full bg-red-950/20 filter blur-[120px] pointer-events-none" />
      
      {/* Animated Red Moon Circle */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.15, scale: 1 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        className="absolute top-12 md:top-20 w-80 h-80 rounded-full bg-red-600 blur-sm pointer-events-none"
      />

      {/* Floating Bamboo Leaves Simulation */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-10 left-[15%] w-1.5 h-6 bg-red-500 rounded-full transform rotate-45 animate-bounce" style={{ animationDuration: '6s' }} />
        <div className="absolute top-40 right-[20%] w-1 h-5 bg-red-600 rounded-full transform -rotate-12 animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-20 left-[30%] w-2 h-7 bg-red-500 rounded-full transform rotate-30 animate-pulse" style={{ animationDuration: '8s' }} />
      </div>

      {/* Title block */}
      <div className="text-center z-10 mb-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex items-center justify-center gap-2 text-red-500 text-sm tracking-[0.4em] font-mono mb-3"
        >
          <Swords className="w-4 h-4 text-red-500 animate-pulse" />
          KAGE NO KEN: REBORN
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-neutral-100 to-neutral-400 font-sans"
        >
          SHADOW BLADES
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-xs md:text-sm tracking-[0.25em] font-mono text-neutral-300 mt-2"
        >
          2D ARCADE RETRO FIGHTING GAME
        </motion.p>
      </div>

      {/* Menu Options */}
      <div className="flex flex-col gap-4 w-full max-w-sm z-10">
        <motion.button
          whileHover={{ scale: 1.03, borderColor: '#ef4444' }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleModeSelect('SINGLE_PLAYER')}
          id="btn-single-player"
          className="flex items-center justify-between px-6 py-4 bg-neutral-900 border border-neutral-800 rounded-xl transition-all cursor-pointer shadow-lg outline-none group text-left"
        >
          <div className="flex items-center gap-4">
            <div className="p-2 bg-red-950/40 text-red-500 rounded-lg group-hover:bg-red-500 group-hover:text-black transition-all">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-neutral-200 group-hover:text-white transition-all">SINGLE PLAYER</div>
              <div className="text-xs text-neutral-500 group-hover:text-neutral-400">Player vs Shadow Bot AI</div>
            </div>
          </div>
          <span className="text-xs font-mono text-neutral-600 group-hover:text-red-500">&gt;_</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.03, borderColor: '#ef4444' }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleModeSelect('TWO_PLAYER')}
          id="btn-two-player"
          className="flex items-center justify-between px-6 py-4 bg-neutral-900 border border-neutral-800 rounded-xl transition-all cursor-pointer shadow-lg outline-none group text-left"
        >
          <div className="flex items-center gap-4">
            <div className="p-2 bg-red-950/40 text-red-500 rounded-lg group-hover:bg-red-500 group-hover:text-black transition-all">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-neutral-200 group-hover:text-white transition-all">COUCH LOCAL VS</div>
              <div className="text-xs text-neutral-500 group-hover:text-neutral-400">P1 vs P2 (Same Keyboard)</div>
            </div>
          </div>
          <span className="text-xs font-mono text-neutral-600 group-hover:text-red-500">&gt;_</span>
        </motion.button>

        {/* Action controls row */}
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              gameAudio.playMenuSelect();
              setShowControls(!showControls);
            }}
            id="btn-show-controls"
            className="flex-1 py-3 px-4 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-400 hover:text-white rounded-xl text-xs font-mono tracking-wider cursor-pointer transition-all"
          >
            {showControls ? 'HIDE KEYBOARD STEPS' : 'HOW TO PLAY'}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleMute}
            id="btn-toggle-sound"
            className="p-3 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl cursor-pointer transition-all flex items-center justify-center"
            title="Toggle Music"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-neutral-400" />}
          </motion.button>
        </div>
      </div>

      {/* Controls Overlay container */}
      {showControls && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-neutral-950 border border-neutral-800 rounded-2xl w-full max-w-lg z-10 shadow-xl"
        >
          <h3 className="text-xs font-mono text-red-500 mb-3 border-b border-neutral-900 pb-1.5 flex items-center gap-1.5 uppercase font-bold">
            <Shield className="w-3.5 h-3.5" />
            TATA CARA BERTARUNG (CONTROLS GUIDE)
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            {/* Player 1 keys */}
            <div className="space-y-1.5">
              <span className="text-red-400 font-bold block mb-1">=== PLAYER 1 ===</span>
              <div className="flex justify-between text-neutral-400"><span className="text-white">A / D</span> <span>Bergerak Kiri/Kanan</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-white">W</span> <span>Lompat Ke Udara</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-white">S (Tahan)</span> <span>Menangkis (Block) / Jongkok</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-white">J</span> <span>Tebasan Ringan (Light)</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-white">K</span> <span>Tebasan Berat (Heavy)</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-pink-400">L</span> <span className="text-neutral-300">Tebasan Jurus (Special)</span></div>
            </div>

            {/* Player 2 keys */}
            <div className="space-y-1.5">
              <span className="text-cyan-400 font-bold block mb-1">=== PLAYER 2 (Local) ===</span>
              <div className="flex justify-between text-neutral-400"><span className="text-white">← / →</span> <span>Bergerak Kiri/Kanan</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-white">↑</span> <span>Lompat Ke Udara</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-white">↓ (Tahan)</span> <span>Menangkis (Block) / Jongkok</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-white">Num 1</span> <span>Tebasan Ringan (Light)</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-white">Num 2</span> <span>Tebasan Berat (Heavy)</span></div>
              <div className="flex justify-between text-neutral-400"><span className="text-pink-400">Num 3</span> <span className="text-neutral-300">Tebasan Jurus (Special)</span></div>
            </div>
          </div>
          
          <p className="text-[10px] text-neutral-500 font-mono mt-4 text-center">
            *Catatan: Tombol "Special" membutuhkan pengisian Energi Bar penuh (100 EX) yang terisi saat menyerang atau menangkis!
          </p>
        </motion.div>
      )}

      {/* Footer Credentials */}
      <div className="absolute bottom-4 left-4 text-[10px] font-mono text-neutral-600 leading-tight">
        JURUSAN SIJA (SISTEM INFORMASI, JARINGAN, DAN APLIKASI)<br />
        TUGAS ARCHITECTURE GAME 2D BY WARRIOR DEVELOPER
      </div>
    </div>
  );
}
