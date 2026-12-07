import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES, UI_COLORS } from '../utils/constants.js';
import { EventBus, EVENTS } from '../systems/EventBus.js';
import { gameState } from '../systems/GameState.js';
import { MenuList } from '../ui/MenuList.js';
import { panel, pixelText } from '../ui/uiKit.js';

/** Overlay shown with ESC. GameScene is paused underneath, so nothing in the world moves. */
export class PauseScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PAUSE);
  }

  create() {
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2a1f18, 0.45).setOrigin(0, 0);
    const w = 160;
    const h = 108;
    const x = Math.round((GAME_WIDTH - w) / 2);
    const y = Math.round((GAME_HEIGHT - h) / 2);
    panel(this, x, y, w, h);
    pixelText(this, GAME_WIDTH / 2, y + 10, 'Jeda', { color: UI_COLORS.inkSoft }).setOrigin(0.5, 0);

    this.menu = new MenuList(this, GAME_WIDTH / 2, y + 30, [
      { label: 'Lanjutkan', onSelect: () => this.resumeGame() },
      { label: 'Simpan Permainan', onSelect: () => this.saveGame() },
      { label: () => `Layar Penuh: ${this.scale.isFullscreen ? 'Nyala' : 'Mati'}`, onSelect: () => this.scale.toggleFullscreen() },
      { label: 'Menu Utama', onSelect: () => this.quitToMenu() },
    ], { onCancel: () => this.resumeGame() });
  }

  saveGame() {
    const game = this.scene.get(SCENES.GAME);
    game.persistPlayer();
    const ok = gameState.save();
    EventBus.emit(EVENTS.NOTIFY, { text: ok ? 'Permainan tersimpan.' : 'Gagal menyimpan! (Penyimpanan tidak tersedia?)' });
  }

  resumeGame() {
    this.scene.stop();
    this.scene.resume(SCENES.GAME);
  }

  quitToMenu() {
    this.saveGame();
    for (const key of [SCENES.DIALOGUE, SCENES.STAMPING, SCENES.JOURNAL, SCENES.MAP]) this.scene.stop(key);
    this.scene.stop(SCENES.HUD);
    this.scene.stop(SCENES.GAME);
    this.scene.start(SCENES.MAIN_MENU);
  }
}
