import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants.js';
import { BootScene } from '../scenes/BootScene.js';
import { PreloadScene } from '../scenes/PreloadScene.js';
import { MainMenuScene } from '../scenes/MainMenuScene.js';
import { GameScene } from '../scenes/GameScene.js';
import { HUDScene } from '../scenes/HUDScene.js';
import { PauseScene } from '../scenes/PauseScene.js';
import { DialogueScene } from '../scenes/DialogueScene.js';
import { StampingScene } from '../scenes/StampingScene.js';
import { JournalScene } from '../scenes/JournalScene.js';
import { MapScene } from '../scenes/MapScene.js';

export function createGameConfig() {
  const debugPhysics = new URLSearchParams(window.location.search).has('debug');
  return {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#241c18',
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      // Fullscreen the page (not the canvas) so pixelScaling.js can keep integer scaling.
      fullscreenTarget: document.body,
    },
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: 0 }, debug: debugPhysics },
    },
    input: { gamepad: false, activePointers: 3 }, // multi-touch: joystick + button at once
    disableContextMenu: true,
    scene: [BootScene, PreloadScene, MainMenuScene, GameScene, HUDScene, PauseScene, DialogueScene, StampingScene, JournalScene, MapScene],
  };
}
