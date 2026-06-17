/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Swords, ArrowLeft, Zap, ShieldAlert, Heart, Activity } from 'lucide-react';
import { GameMode, CharacterConfig } from '../types';
import { CHARACTERS } from '../game/CharacterStyles';
import { gameAudio } from '../game/audio';

interface HeroSelectionProps {
  gameMode: GameMode;
  onSelect: (p1Char: CharacterConfig, p2Char: CharacterConfig) => void;
  onBack: () => void;
}

export default function HeroSelection({ gameMode, onSelect, onBack }: HeroSelectionProps) {
  const [p1Selection, setP1Selection] = useState<CharacterConfig>(CHARACTERS[0]);
  const [p2Selection, setP2Selection] = useState<CharacterConfig>(CHARACTERS[1]);
  const [activeSelector, setActiveSelector] = useState<'p1' | 'p2'>('p1');

  const handleCharHover = (char: CharacterConfig, player: 'p1' | 'p2') => {
    if (player === 'p1') {
      setP1Selection(char);
    } else {
      setP2Selection(char);
    }
  };

  const handleCharClick = (char: CharacterConfig) => {
    gameAudio.playMenuSelect();
    if (activeSelector === 'p1') {
      setP1Selection(char);
      if (gameMode === 'TWO_PLAYER') {
        setActiveSelector('p2');
      }
    } else {
      setP2Selection(char);
    }
  };

  const handleConfirm = () => {
    gameAudio.playMenuSelect();
    
    // In Single Player, if P2 wasn't selected manually, randomize or pick a distinct opponent
    let finalP2 = p2Selection;
    if (gameMode === 'SINGLE_PLAYER') {
      const remaining = CHARACTERS.filter(c => c.id !== p1Selection.id);
      finalP2 = remaining[Math.floor(Math.random() * remaining.length)] || CHARACTERS[1];
    }
    
    onSelect(p1Selection, finalP2);
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-[#050508] text-white select-none font-sans p-6 md:p-12 overflow-y-auto">
      {/* Background glow shadow effects */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 w-[350px] h-[350px] rounded-full bg-red-950/25 filter blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 w-[350px] h-[350px] rounded-full bg-cyan-950/20 filter blur-[100px] pointer-events-none" />

      {/* Header breadcrumb bar */}
      <div className="flex items-center justify-between z-10 mb-8 border-b border-neutral-900 pb-4">
        <button
          onClick={() => {
            gameAudio.playMenuSelect();
            onBack();
          }}
          id="btn-back-to-menu"
          className="flex items-center gap-2 text-xs font-mono text-neutral-400 hover:text-red-500 cursor-pointer transition-all uppercase"
        >
          <ArrowLeft className="w-4 h-4" />
          KEMBALI KE MENU
        </button>

        <div className="text-right">
          <div className="text-xs font-mono text-neutral-500">MODE PERMAINAN:</div>
          <div className="text-sm font-bold text-red-500 font-mono tracking-wider">
            {gameMode === 'SINGLE_PLAYER' ? 'PLAYER VS CHAT-AI' : 'COUCH LOCAL MULTIPLAYER'}
          </div>
        </div>
      </div>

      {/* Selection title */}
      <div className="text-center z-10 mb-10">
        <h2 className="text-3xl font-extrabold tracking-tight uppercase font-sans">
          PILIH BAYANGANMU
        </h2>
        <p className="text-xs font-mono text-neutral-500 tracking-widest mt-1">
          {gameMode === 'TWO_PLAYER' && activeSelector === 'p1' && 'PLAYER 1 - SILAHKAN PILIH HERO'}
          {gameMode === 'TWO_PLAYER' && activeSelector === 'p2' && 'PLAYER 2 - SILAHKAN PILIH HERO'}
          {gameMode === 'SINGLE_PLAYER' && 'PILIH HERO UNTUK MEMULAI DUEL'}
        </p>
      </div>

      {/* Main selection content grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 max-w-6xl mx-auto w-full flex-1">
        
        {/* CHARACTER PREVIEW COLUMN P1 */}
        <div className="lg:col-span-4 bg-neutral-950/70 border border-neutral-900 rounded-3xl p-6 flex flex-col justify-between items-center relative overflow-hidden group">
          <div className="absolute top-2 left-3 text-[10px] font-mono text-red-500/40">PLAYER 1 UNIT</div>
          
          {/* Animated Glow Backplate */}
          <div 
            className="absolute -top-10 w-44 h-44 rounded-full filter blur-[70px] opacity-10 transition-all duration-300"
            style={{ backgroundColor: p1Selection.color }}
          />

          <div className="text-center w-full mt-2">
            <span className="text-xs font-mono text-neutral-500 uppercase">Selected Unit</span>
            <h3 className="text-2xl font-black tracking-tight" style={{ color: p1Selection.color }}>
              {p1Selection.name}
            </h3>
            <p className="text-xs text-neutral-400 italic mt-2 px-4 leading-relaxed">
              "{p1Selection.description}"
            </p>
          </div>

          {/* Dynamic breathing shadow figure preview */}
          <div className="my-8 flex justify-center items-end h-52 relative w-full">
            <div className="absolute bottom-2 w-32 h-3 rounded-full bg-black/40 blur-[4px]" />
            <motion.div
              animate={{ 
                y: [0, -6, 0],
                rotate: [0, 0.5, 0],
                skewX: [0, 1, 0]
              }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              className="w-2.5 h-32 bg-black rounded-full relative flex items-center justify-center border border-neutral-800"
              style={{ boxShadow: `0 0 16px ${p1Selection.color}35` }}
            >
              {/* Head */}
              <div className="absolute top-[-24px] w-9 h-9 rounded-full bg-[#111] border border-neutral-800 flex items-center justify-center">
                {/* Glowing eye slits */}
                <div className="flex gap-1">
                  <div className="w-1.5 h-1 rounded-sm rotate-12 transition-all" style={{ backgroundColor: p1Selection.color }} />
                  <div className="w-1.5 h-1 rounded-sm -rotate-12 transition-all" style={{ backgroundColor: p1Selection.color }} />
                </div>
              </div>
              {/* Hair bun */}
              <div className="absolute top-[-30px] right-2 w-3 h-2.5 rounded-full bg-cyan-950/30 border border-neutral-800" />
              
              {/* Torso accent ribbon */}
              <div className="w-1 h-14 bg-neutral-900 border-l border-r rounded" style={{ borderColor: p1Selection.color }} />
              
              {/* Glowing sword hold simulation */}
              <motion.div 
                animate={{ rotate: [-24, -22, -24] }}
                transition={{ repeat: Infinity, duration: 1, ease: 'easeInOut' }}
                className="absolute origin-bottom-left bottom-14 left-1.5 w-1 h-24 bg-white/90 border rounded-t-sm" 
                style={{ borderColor: p1Selection.color, boxShadow: `0 0 10px ${p1Selection.color}` }}
              />
            </motion.div>
          </div>

          {/* Stats Bar container */}
          <div className="w-full space-y-2 border-t border-neutral-900 pt-4 text-xs font-mono">
            <div className="flex justify-between items-center text-neutral-400">
              <span className="flex items-center gap-1.5"><Heart className="w-3.5 h-3.5 text-red-500" /> BASE HP</span>
              <span className="text-white font-bold">{p1Selection.baseHp}</span>
            </div>
            <div className="flex justify-between items-center text-neutral-400">
              <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-cyan-400" /> SPEED</span>
              <div className="flex gap-0.5 items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="w-2.5 h-1.5 rounded-sm" 
                    style={{ backgroundColor: i < Math.floor(p1Selection.speed / 1.5) ? '#22d3ee' : '#2d2d30' }}
                  />
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center text-neutral-400">
              <span className="flex items-center gap-1.5"><Swords className="w-3.5 h-3.5 text-amber-500" /> DAMAGE</span>
              <div className="flex gap-0.5 items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="w-2.5 h-1.5 rounded-sm" 
                    style={{ backgroundColor: i < Math.floor(p1Selection.damage / 4.5) ? '#fbbf24' : '#2d2d30' }}
                  />
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center text-neutral-400">
              <span className="flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5 text-pink-500" /> JURUS</span>
              <span className="text-pink-400 font-bold max-w-[140px] truncate text-right">{p1Selection.specialMoveName}</span>
            </div>
          </div>
        </div>

        {/* HERO SELECTION LIST ROW INDEX 6 COL GRID */}
        <div className="lg:col-span-4 flex flex-col justify-center items-center gap-4">
          
          <div className="w-full flex justify-around border border-neutral-900 rounded-xl bg-neutral-950 p-1 divide-x divide-neutral-900">
            <button
              onClick={() => {
                gameAudio.playMenuSelect();
                setActiveSelector('p1');
              }}
              className={`flex-1 py-1.5 text-xs font-mono rounded-lg transition-all ${activeSelector === 'p1' ? 'bg-red-950/20 text-red-500 border border-red-900/30' : 'text-neutral-500'}`}
            >
              PLAYER P1 SELECTION
            </button>
            {gameMode === 'TWO_PLAYER' && (
              <button
                onClick={() => {
                  gameAudio.playMenuSelect();
                  setActiveSelector('p2');
                }}
                className={`flex-1 py-1.5 text-xs font-mono rounded-lg transition-all ${activeSelector === 'p2' ? 'bg-cyan-950/20 text-cyan-400 border border-cyan-900/30' : 'text-neutral-500'}`}
              >
                PLAYER P2 SELECTION
              </button>
            )}
          </div>

          <div className="flex flex-col gap-4 w-full">
            {CHARACTERS.map((char) => {
              const isP1Selected = p1Selection.id === char.id;
              const isP2Selected = p2Selection.id === char.id;
              
              return (
                <motion.div
                  key={char.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleCharClick(char)}
                  onMouseEnter={() => handleCharHover(char, activeSelector)}
                  className={`relative p-5 bg-neutral-950 border rounded-2xl cursor-pointer select-none transition-all duration-200 outline-none flex items-center justify-between ${
                    (activeSelector === 'p1' && isP1Selected) || (activeSelector === 'p2' && isP2Selected)
                      ? 'border-red-500 bg-red-950/5 shadow-md shadow-red-900/10'
                      : 'border-neutral-900 hover:border-neutral-700 bg-neutral-950/40'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-3.5 h-12 rounded-full" 
                      style={{ 
                        backgroundColor: char.color, 
                        boxShadow: `0 0 10px ${char.color}` 
                      }} 
                    />
                    <div>
                      <div className="font-extrabold text-neutral-200 tracking-tight text-base">{char.name}</div>
                      <div className="text-[11px] font-mono text-neutral-400 uppercase tracking-wide flex items-center gap-1 mt-0.5">
                        <Activity className="w-3 h-3 text-neutral-500" /> Special: {char.specialMoveName}
                      </div>
                    </div>
                  </div>

                  {/* Character selection status circles */}
                  <div className="flex gap-1">
                    {isP1Selected && (
                      <span className="text-[9px] font-mono font-bold bg-red-500 text-black px-1.5 py-0.5 rounded uppercase">P1</span>
                    )}
                    {gameMode === 'TWO_PLAYER' && isP2Selected && (
                      <span className="text-[9px] font-mono font-bold bg-cyan-400 text-black px-1.5 py-0.5 rounded uppercase">P2</span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleConfirm}
            id="btn-confirm-selection"
            className="w-full py-4 mt-4 bg-red-650 hover:bg-red-500 text-black rounded-2xl cursor-pointer text-sm font-black tracking-widest text-center shadow-lg transition-all flex items-center justify-center gap-2 border border-red-500"
            style={{ backgroundColor: '#ef4444' }}
          >
            MULAI DUEL MAUT <Swords className="w-4 h-4" />
          </motion.button>
        </div>

        {/* CHARACTER PREVIEW COLUMN P2 */}
        <div className="lg:col-span-4 bg-neutral-950/70 border border-neutral-900 rounded-3xl p-6 flex flex-col justify-between items-center relative overflow-hidden group">
          <div className="absolute top-2 right-3 text-[10px] font-mono text-cyan-400/40">
            {gameMode === 'SINGLE_PLAYER' ? 'AI OPPONENT UNIT' : 'PLAYER 2 UNIT'}
          </div>

          {/* Animated Glow Backplate */}
          <div 
            className="absolute -top-10 w-44 h-44 rounded-full filter blur-[70px] opacity-10 transition-all duration-300"
            style={{ backgroundColor: p2Selection.color }}
          />

          <div className="text-center w-full mt-2">
            <span className="text-xs font-mono text-neutral-500 uppercase">Selected Unit</span>
            <h3 className="text-2xl font-black tracking-tight" style={{ color: p2Selection.color }}>
              {p2Selection.name}
            </h3>
            <p className="text-xs text-neutral-400 italic mt-2 px-4 leading-relaxed">
              "{p2Selection.description}"
            </p>
          </div>

          {/* Dynamic breathing shadow figure preview */}
          <div className="my-8 flex justify-center items-end h-52 relative w-full">
            <div className="absolute bottom-2 w-32 h-3 rounded-full bg-black/40 blur-[4px]" />
            <motion.div
              animate={{ 
                y: [0, -6, 0],
                rotate: [0, -0.5, 0],
                skewX: [0, -1, 0]
              }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut', delay: 0.5 }}
              className="w-2.5 h-32 bg-black rounded-full relative flex items-center justify-center border border-neutral-800"
              style={{ boxShadow: `0 0 16px ${p2Selection.color}35` }}
            >
              {/* Head */}
              <div className="absolute top-[-24px] w-9 h-9 rounded-full bg-[#111] border border-neutral-800 flex items-center justify-center">
                {/* Glowing eye slits */}
                <div className="flex gap-1">
                  <div className="w-1.5 h-1 rounded-sm rotate-12 transition-all" style={{ backgroundColor: p2Selection.color }} />
                  <div className="w-1.5 h-1 rounded-sm -rotate-12 transition-all" style={{ backgroundColor: p2Selection.color }} />
                </div>
              </div>
              {/* Hair bun */}
              <div className="absolute top-[-30px] left-2 w-3 h-2.5 rounded-full bg-rose-950/30 border border-neutral-800" />
              
              {/* Torso accent ribbon */}
              <div className="w-1 h-14 bg-neutral-900 border-l border-r rounded" style={{ borderColor: p2Selection.color }} />
              
              {/* Glowing sword hold simulation */}
              <motion.div 
                animate={{ rotate: [24, 22, 24] }}
                transition={{ repeat: Infinity, duration: 1, ease: 'easeInOut', delay: 0.5 }}
                className="absolute origin-bottom-right bottom-14 right-1.5 w-1 h-24 bg-white/90 border rounded-t-sm" 
                style={{ borderColor: p2Selection.color, boxShadow: `0 0 10px ${p2Selection.color}` }}
              />
            </motion.div>
          </div>

          {/* Stats Bar container */}
          <div className="w-full space-y-2 border-t border-neutral-900 pt-4 text-xs font-mono">
            <div className="flex justify-between items-center text-neutral-400">
              <span className="flex items-center gap-1.5"><Heart className="w-3.5 h-3.5 text-cyan-400" /> BASE HP</span>
              <span className="text-white font-bold">{p2Selection.baseHp}</span>
            </div>
            <div className="flex justify-between items-center text-neutral-400">
              <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-cyan-400" /> SPEED</span>
              <div className="flex gap-0.5 items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="w-2.5 h-1.5 rounded-sm" 
                    style={{ backgroundColor: i < Math.floor(p2Selection.speed / 1.5) ? '#22d3ee' : '#2d2d30' }}
                  />
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center text-neutral-400">
              <span className="flex items-center gap-1.5"><Swords className="w-3.5 h-3.5 text-amber-500" /> DAMAGE</span>
              <div className="flex gap-0.5 items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="w-2.5 h-1.5 rounded-sm" 
                    style={{ backgroundColor: i < Math.floor(p2Selection.damage / 4.5) ? '#fbbf24' : '#2d2d30' }}
                  />
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center text-neutral-400">
              <span className="flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5 text-pink-500" /> JURUS</span>
              <span className="text-pink-400 font-bold max-w-[140px] truncate text-right">{p2Selection.specialMoveName}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
