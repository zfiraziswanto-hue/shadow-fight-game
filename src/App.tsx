/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import MainMenu from './components/MainMenu';
import HeroSelection from './components/HeroSelection';
import GameStage from './components/GameStage';
import { GameMode, CharacterConfig } from './types';
import { CHARACTERS } from './game/CharacterStyles';

type Scene = 'MENU' | 'CHARACTER_SELECT' | 'GAME';

export default function App() {
  const [currentScene, setCurrentScene] = useState<Scene>('MENU');
  const [selectedMode, setSelectedMode] = useState<GameMode>('SINGLE_PLAYER');
  const [p1Config, setP1Config] = useState<CharacterConfig>(CHARACTERS[0]);
  const [p2Config, setP2Config] = useState<CharacterConfig>(CHARACTERS[1]);

  const handleStartGameMode = (mode: GameMode) => {
    setSelectedMode(mode);
    setCurrentScene('CHARACTER_SELECT');
  };

  const handleHeroesSelected = (p1: CharacterConfig, p2: CharacterConfig) => {
    setP1Config(p1);
    setP2Config(p2);
    setCurrentScene('GAME');
  };

  const handleBackToMenu = () => {
    setCurrentScene('MENU');
  };

  return (
    <div className="min-h-screen bg-[#050508] select-none text-white">
      {currentScene === 'MENU' && (
        <MainMenu onStartGame={handleStartGameMode} />
      )}

      {currentScene === 'CHARACTER_SELECT' && (
        <HeroSelection 
          gameMode={selectedMode} 
          onSelect={handleHeroesSelected} 
          onBack={handleBackToMenu} 
        />
      )}

      {currentScene === 'GAME' && (
        <GameStage 
          gameMode={selectedMode} 
          p1Config={p1Config} 
          p2Config={p2Config} 
          onBackToMenu={handleBackToMenu} 
        />
      )}
    </div>
  );
}
