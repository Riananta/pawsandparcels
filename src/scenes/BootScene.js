import Phaser from 'phaser';
import { SCENES } from '../utils/constants.js';

/** First scene: anything that must exist before the loading screen. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.BOOT);
  }

  create() {
    // Keep the game running smoothly when the tab regains focus, and stop arrow keys scrolling the page.
    this.game.canvas.setAttribute('tabindex', '0');
    this.game.canvas.focus();
    this.scene.start(SCENES.PRELOAD);
  }
}
