import { GAME_WIDTH, UI_COLORS } from '../utils/constants.js';
import { panel, pixelText } from './uiKit.js';

/** Short toasts (e.g. "Game saved") and the area-name banner. */
export class NotificationUI {
  constructor(scene) {
    this.scene = scene;
    this.toasts = [];

    // Area banner (top-centre)
    this.areaContainer = scene.add.container(0, 0).setAlpha(0);
    this.areaPanel = panel(scene, 0, 30, 100, 21, { dark: true });
    this.areaText = pixelText(scene, 0, 36, '', { color: UI_COLORS.cream });
    this.areaContainer.add([this.areaPanel, this.areaText]);
  }

  showArea(name) {
    this.areaText.setText(name);
    const width = this.areaText.width + 24;
    const x = Math.round((GAME_WIDTH - width) / 2);
    this.areaPanel.setPosition(x, 30).setSize(width, 21);
    this.areaText.setPosition(x + 12, 36);
    if (this.areaTween && this.areaTween.isPlaying()) this.areaTween.stop();
    this.areaContainer.setAlpha(0).setY(-4);
    this.areaTween = this.scene.tweens.chain({
      targets: this.areaContainer,
      tweens: [
        { alpha: 1, y: 0, duration: 350, ease: 'Sine.easeOut' },
        { alpha: 0, delay: 1800, duration: 500, ease: 'Sine.easeIn' },
      ],
    });
  }

  /** A small toast in the bottom-left corner. */
  toast(text) {
    const y = 300 - this.toasts.length * 22;
    const label = pixelText(this.scene, 16, y + 5, text);
    const box = panel(this.scene, 8, y, label.width + 16, 19);
    const container = this.scene.add.container(0, 0, [box, label]).setAlpha(0);
    this.toasts.push(container);
    this.scene.tweens.chain({
      targets: container,
      tweens: [
        { alpha: 1, x: { from: -8, to: 0 }, duration: 250, ease: 'Sine.easeOut' },
        { alpha: 0, delay: 2200, duration: 400 },
      ],
      onComplete: () => {
        this.toasts = this.toasts.filter((t) => t !== container);
        container.destroy();
      },
    });
  }
}
