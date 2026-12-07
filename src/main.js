import Phaser from 'phaser';
import { createGameConfig } from './config/gameConfig.js';
import { setupPixelPerfectScaling } from './utils/pixelScaling.js';
import { registerServiceWorker } from './utils/pwa.js';
import { gameState } from './systems/GameState.js';
import { PostalSystem } from './systems/PostalSystem.js';

const game = new Phaser.Game(createGameConfig());
setupPixelPerfectScaling(game);
registerServiceWorker();

// Handy for debugging in the browser console.
if (import.meta.env.DEV) {
  // Debug handles for the browser console (dev server only).
  window.__PAWS__ = game;
  window.__PAWS_STATE__ = { gameState, PostalSystem };
}
