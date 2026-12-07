import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { AUDIO, BITMAP_FONTS, IMAGES, SPRITESHEETS } from '../config/assetManifest.js';
import { createAnimations } from '../config/animations.js';
import { gameState } from '../systems/GameState.js';

/** Loads every asset in the manifest, with a cozy progress bar and missing-asset fallbacks. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PRELOAD);
    this.failed = [];
  }

  preload() {
    this.drawProgressBar();

    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file) => {
      console.error(`[Preload] Failed to load "${file.key}" from ${file.url}`);
      this.failed.push(file.key);
    });

    for (const sheet of SPRITESHEETS) {
      this.load.spritesheet(sheet.key, sheet.url, { frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight });
    }
    for (const image of IMAGES) this.load.image(image.key, image.url);
    for (const font of BITMAP_FONTS) this.load.bitmapFont(font.key, font.png, font.xml);
    for (const sound of AUDIO) this.load.audio(sound.key, sound.urls);
  }

  drawProgressBar() {
    const w = 160;
    const h = 8;
    const x = (GAME_WIDTH - w) / 2;
    const y = GAME_HEIGHT / 2;
    const frame = this.add.graphics();
    frame.fillStyle(0x5a3c2c).fillRect(x - 2, y - 2, w + 4, h + 4);
    frame.fillStyle(0xf6e9cf).fillRect(x, y, w, h);
    const bar = this.add.graphics();
    const paw = this.add.graphics();
    this.load.on(Phaser.Loader.Events.PROGRESS, (value) => {
      bar.clear().fillStyle(0xe0607e).fillRect(x, y, Math.round(w * value), h);
      paw.clear().fillStyle(0xf6e9cf);
      const px = x + Math.round(w * value);
      paw.fillCircle(px, y - 8, 3).fillCircle(px - 4, y - 13, 1.5).fillCircle(px + 4, y - 13, 1.5).fillCircle(px, y - 15, 1.5);
    });
  }

  /** Replace any texture that failed to load with a visible checkerboard of the right size. */
  createFallbacks() {
    for (const key of this.failed) {
      const def = [...SPRITESHEETS, ...IMAGES].find((d) => d.key === key);
      if (!def) continue;
      const fw = def.frameWidth ?? 16;
      const fh = def.frameHeight ?? 16;
      const cols = def.frameWidth ? 7 : 1;
      const rows = def.frameWidth ? 4 : 1;
      if (this.textures.exists(key)) this.textures.remove(key);
      const canvas = this.textures.createCanvas(key, fw * cols, fh * rows);
      const ctx = canvas.getContext();
      for (let y = 0; y < fh * rows; y += 4) {
        for (let x = 0; x < fw * cols; x += 4) {
          ctx.fillStyle = ((x + y) / 4) % 2 ? '#ff00ff' : '#2b2b2b';
          ctx.fillRect(x, y, 4, 4);
        }
      }
      canvas.refresh();
      if (def.frameWidth) {
        let i = 0;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) canvas.add(i++, 0, c * fw, r * fh, fw, fh);
      }
      console.warn(`[Preload] Using a checkerboard placeholder for missing asset "${key}".`);
    }
  }

  create() {
    this.createFallbacks();
    createAnimations(this);

    // Developer shortcut: ?play skips the menu and continues (or starts) a game.
    const params = new URLSearchParams(window.location.search);
    if (params.has('play')) {
      const result = gameState.continueGame();
      if (result.status === 'missing') gameState.newGame();
      this.scene.start(SCENES.GAME, { loadStatus: result.status });
      return;
    }
    this.scene.start(SCENES.MAIN_MENU);
  }
}
