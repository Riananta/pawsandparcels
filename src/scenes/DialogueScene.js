import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { DialogueBox } from '../ui/DialogueBox.js';
import { EventBus, EVENTS } from '../systems/EventBus.js';

const DIM = 0x2a1f18;
const INACTIVE_TINT = 0x8f8079;
const PORTRAIT_Y = GAME_HEIGHT - 78;

/**
 * Mode B: a small conversation scene layered over the world.
 * Jumbo stands on the left, the other cat on the right, with a text box at the bottom.
 * Whoever is speaking is lit and bobs gently; the other waits slightly dimmed.
 * The world underneath keeps idling, but Jumbo is locked until the scene closes.
 */
export class DialogueScene extends Phaser.Scene {
  constructor() {
    super(SCENES.DIALOGUE);
  }

  /** @param {{ lines: Array, left: string, right: string, leftName: string }} data */
  create(data) {
    this.leftName = data.leftName;
    this.closing = false;
    this.lastAdvance = 0;

    this.dim = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, DIM, 0).setOrigin(0, 0);
    this.tweens.add({ targets: this.dim, fillAlpha: 0.38, duration: 220 });

    // Soft stage light behind each cat.
    this.stage = this.add.graphics();
    this.stage.fillStyle(0xfbf3e3, 0.12).fillEllipse(96, PORTRAIT_Y - 4, 150, 22).fillEllipse(GAME_WIDTH - 96, PORTRAIT_Y - 4, 150, 22);

    this.left = this.add.image(-80, PORTRAIT_Y, data.left).setOrigin(0.5, 1);
    this.right = this.add.image(GAME_WIDTH + 80, PORTRAIT_Y, data.right).setOrigin(0.5, 1).setFlipX(true);
    this.tweens.add({ targets: this.left, x: 96, duration: 320, ease: 'Back.easeOut' });
    this.tweens.add({ targets: this.right, x: GAME_WIDTH - 96, duration: 320, ease: 'Back.easeOut' });

    this.box = new DialogueBox(this);
    this.box.container.setDepth(10);
    this.box.onLineShown = () => this.onLine();
    this.box.open(data.lines, () => this.close());

    this.input.on('pointerdown', () => this.advance());
    this.input.keyboard.on('keydown', (event) => {
      if (['KeyE', 'Space', 'Enter'].includes(event.code)) this.advance();
    });
    this.openedAt = this.time.now;
  }

  advance() {
    // Ignore the press that opened the dialogue, and double inputs (tap + key) in the same instant.
    if (this.closing || this.time.now - this.openedAt < 180 || this.time.now - this.lastAdvance < 90) return;
    this.lastAdvance = this.time.now;
    this.box.advance();
  }

  /** Light up whoever is speaking. */
  onLine() {
    const line = this.box.lines[this.box.index];
    if (!line) return;
    const jumboSpeaks = line.speaker === this.leftName;
    const speaker = jumboSpeaks ? this.left : this.right;
    const listener = jumboSpeaks ? this.right : this.left;
    // Name tab sits under whoever is talking.
    const { nameTab, nameText, box } = this.box;
    const tabX = jumboSpeaks ? box.x + 10 : box.x + box.width - 10 - nameTab.width;
    nameTab.x = tabX;
    nameText.x = tabX + 8;
    speaker.clearTint();
    listener.setTint(INACTIVE_TINT);
    this.bob?.stop();
    speaker.y = PORTRAIT_Y;
    listener.y = PORTRAIT_Y;
    this.bob = this.tweens.add({ targets: speaker, y: PORTRAIT_Y - 3, duration: 180, yoyo: true, repeat: 1, ease: 'Sine.easeOut' });
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.tweens.add({ targets: this.left, x: -80, duration: 200, ease: 'Sine.easeIn' });
    this.tweens.add({ targets: this.right, x: GAME_WIDTH + 80, duration: 200, ease: 'Sine.easeIn' });
    this.tweens.add({
      targets: this.dim,
      fillAlpha: 0,
      duration: 200,
      onComplete: () => {
        EventBus.emit(EVENTS.DIALOGUE_CLOSED);
        this.scene.stop();
      },
    });
  }

  update(time, delta) {
    this.box.update(delta);
  }
}
