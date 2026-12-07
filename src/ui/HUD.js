import { GAME_WIDTH, GAME_HEIGHT, UI_COLORS } from '../utils/constants.js';
import { panel, pixelText, shadowText } from './uiKit.js';
import { TouchInput } from '../systems/TouchInput.js';

const MARGIN = 6;

/** Gold counter, current objective and the interaction prompt. */
export class HUD {
  constructor(scene, { gold, objective }) {
    this.scene = scene;

    // Gold (top-left)
    this.goldPanel = panel(scene, MARGIN, MARGIN, 60, 19);
    this.coin = scene.add.image(MARGIN + 11, MARGIN + 10, 'ui-coin');
    this.goldText = pixelText(scene, MARGIN + 20, MARGIN + 5, String(gold));
    this.displayedGold = gold;

    // Objective (top-right)
    this.objectivePanel = panel(scene, 0, MARGIN, 100, 19);
    this.objectiveIcon = scene.add.image(0, MARGIN + 10, 'ui-paw-cursor');
    this.objectiveText = pixelText(scene, 0, MARGIN + 5, '');
    this.setObjective(objective);

    // Interaction prompt (bottom-centre)
    this.promptPanel = panel(scene, 0, GAME_HEIGHT - 30, 100, 20);
    this.promptKey = scene.add.image(0, GAME_HEIGHT - 20, 'ui-key-e');
    this.promptText = pixelText(scene, 0, GAME_HEIGHT - 25, '');
    this.setPromptVisible(false);
  }

  setGold(value, change = 0) {
    this.goldText.setText(String(value));
    const width = Math.max(60, this.goldText.width + 30);
    this.goldPanel.setSize(width, 19);
    if (change > 0) {
      this.scene.tweens.add({ targets: this.coin, scale: { from: 1.6, to: 1 }, duration: 300, ease: 'Back.easeOut' });
    }
  }

  setObjective(text) {
    this.objectiveText.setText(text);
    const width = this.objectiveText.width + 30;
    const x = GAME_WIDTH - MARGIN - width;
    this.objectivePanel.setPosition(x, MARGIN).setSize(width, 19);
    this.objectiveIcon.setPosition(x + 12, MARGIN + 10);
    this.objectiveText.setPosition(x + 21, MARGIN + 5);
  }

  /** Big "+30" with a coin that floats up in the middle of the screen, plus a caption. */
  showReward(amount, caption) {
    const scene = this.scene;
    const container = scene.add.container(GAME_WIDTH / 2, 120).setAlpha(0).setDepth(200);
    const amountText = shadowText(scene, 0, 0, `+${amount}`, { color: UI_COLORS.gold, shadow: 0x5a3c1c, scale: 2 });
    const coin = scene.add.image(0, 9, 'ui-coin').setScale(2);
    const width = amountText.textWidth() + 26;
    coin.setX(-width / 2 + 10);
    amountText.setPosition(Math.round(-width / 2 + 24), 0);
    const label = pixelText(scene, 0, 26, caption, { color: UI_COLORS.cream }).setOrigin(0.5, 0);
    const back = panel(scene, -label.width / 2 - 8, 22, label.width + 16, 18, { dark: true });
    container.add([back, label, coin, amountText]);
    scene.tweens.chain({
      targets: container,
      tweens: [
        { alpha: 1, y: 100, duration: 300, ease: 'Back.easeOut' },
        { alpha: 0, y: 80, delay: 1500, duration: 450, ease: 'Sine.easeIn' },
      ],
      onComplete: () => container.destroy(),
    });
  }

  showPrompt(label) {
    this.promptKey.setTexture(TouchInput.enabled ? 'ui-key-tap' : 'ui-key-e');
    this.promptText.setText(label);
    const width = this.promptText.width + 32;
    const x = Math.round((GAME_WIDTH - width) / 2);
    this.promptPanel.setPosition(x, GAME_HEIGHT - 30).setSize(width, 20);
    this.promptKey.setPosition(x + 13, GAME_HEIGHT - 20);
    this.promptText.setPosition(x + 23, GAME_HEIGHT - 25);
    this.setPromptVisible(true);
  }

  hidePrompt() {
    this.setPromptVisible(false);
  }

  setPromptVisible(visible) {
    this.promptPanel.setVisible(visible);
    this.promptKey.setVisible(visible);
    this.promptText.setVisible(visible);
  }
}

