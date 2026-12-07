import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES, UI_COLORS } from '../utils/constants.js';
import { panel, pixelText, shadowText } from '../ui/uiKit.js';
import { PostalSystem } from '../systems/PostalSystem.js';
import { EventBus, EVENTS } from '../systems/EventBus.js';
import { Sfx } from '../systems/AudioSystem.js';
import { TouchInput } from '../systems/TouchInput.js';

// Layout of the close-up (screen pixels). The postcard art is drawn at 2x.
const CARD = { x: 262, y: 196, scale: 2 };
const CARD_LEFT = CARD.x - 200;
const CARD_TOP = CARD.y - 124;
const STAMP_SPOT = { x: CARD_LEFT + 170 * 2, y: CARD_TOP + 30 * 2 };
const INK_PAD = { x: 556, y: 272 };
const PAW_REST = { x: 548, y: 112 };
const PAW_ORIGIN_Y = 0.8; // the pad of the paw sprite, so positions mean "where the beans touch"

/**
 * Mode C: close-up of the postal desk. Jumbo dips his paw in ink, then presses it on the card.
 * Two deliberate presses (dip, stamp) so it is the player who stamps every card.
 */
export class StampingScene extends Phaser.Scene {
  constructor() {
    super(SCENES.STAMPING);
  }

  /** @param {{ cardId: string }} data */
  create(data) {
    this.card = PostalSystem.get(data.cardId);
    this.busy = true;
    this.step = 'dip'; // dip -> stamp -> done

    this.add.image(0, 0, 'stamp-bg').setOrigin(0, 0);
    this.drawPostcard();

    this.inkPad = this.add.image(INK_PAD.x, INK_PAD.y, 'stamp-ink-pad').setScale(2);
    this.paw = this.add.image(PAW_REST.x, -120, 'stamp-paw').setScale(2).setOrigin(0.5, PAW_ORIGIN_Y).setDepth(20);

    shadowText(this, 14, 12, 'Meja Stempel', { color: UI_COLORS.cream, scale: 2 }).setDepth(30);
    this.hintPanel = panel(this, 0, GAME_HEIGHT - 32, 100, 22).setDepth(30);
    this.hintText = pixelText(this, 0, GAME_HEIGHT - 26, '').setDepth(31);

    this.cameras.main.fadeIn(250, 36, 28, 24);

    if (!this.card || this.card.stamped) {
      // Guard against invalid state (e.g. a stale card id): never stamp twice.
      this.setHint(this.card ? 'Kartu pos ini sudah distempel.' : 'Kartu pos tidak ditemukan.');
      this.step = 'done';
      this.busy = false;
      this.setupInput();
      return;
    }

    // The paw drops in from the top, ready.
    this.tweens.add({
      targets: this.paw,
      y: PAW_REST.y,
      duration: 450,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.busy = false;
        this.idlePaw();
        this.setHint(`${this.pressWord()} untuk mencelupkan kaki ke tinta`);
      },
    });
    this.setupInput();
  }

  pressWord() {
    return TouchInput.enabled ? 'Ketuk layar' : 'Tekan E';
  }

  setupInput() {
    this.input.keyboard.on('keydown', (event) => {
      if (['KeyE', 'Space', 'Enter'].includes(event.code)) this.next();
      if (event.code === 'Escape') this.cancel();
    });
    this.input.on('pointerdown', () => this.next());
    this.openedAt = this.time.now;
  }

  drawPostcard() {
    const info = PostalSystem.describe(this.card ?? { destinationId: null });
    this.add.image(CARD.x, CARD.y, 'stamp-postcard').setScale(CARD.scale);
    if (!this.card) return;
    const ink = UI_COLORS.ink;
    pixelText(this, CARD_LEFT + 108 * 2, CARD_TOP + 62 * 2, `Untuk: ${info.recipient}`, { color: ink });
    pixelText(this, CARD_LEFT + 108 * 2, CARD_TOP + 76 * 2, info.destination, { color: ink });
    pixelText(this, CARD_LEFT + 108 * 2, CARD_TOP + 90 * 2, info.address, { color: UI_COLORS.inkSoft, maxWidth: 164 });
    pixelText(this, CARD_LEFT + 16, CARD_TOP + 146, this.card.message, { color: ink, maxWidth: 170, lineSpacing: 2 });
    pixelText(this, CARD_LEFT + 16, CARD_TOP + 226, `Dari: ${info.sender}`, { color: UI_COLORS.inkSoft });
    if (this.card.special) pixelText(this, CARD_LEFT + 216, CARD_TOP + 10, 'ISTIMEWA', { color: UI_COLORS.pink });
  }

  setHint(text) {
    this.hintText.setText(text);
    const width = this.hintText.width + 24;
    const x = Math.round((GAME_WIDTH - width) / 2);
    this.hintPanel.setPosition(x, GAME_HEIGHT - 32).setSize(width, 22);
    this.hintText.setPosition(x + 12, GAME_HEIGHT - 26);
  }

  idlePaw() {
    this.idleTween?.stop();
    this.idleTween = this.tweens.add({ targets: this.paw, y: '+=4', duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  next() {
    if (this.busy || this.time.now - (this.openedAt ?? 0) < 200) return;
    if (this.step === 'dip') this.dip();
    else if (this.step === 'stamp') this.stamp();
    else if (this.step === 'done') this.finish();
  }

  /** Move the paw to the ink pad, dab twice, come back with pink beans. */
  dip() {
    this.busy = true;
    this.idleTween?.stop();
    this.setHint('...');
    this.tweens.chain({
      targets: this.paw,
      tweens: [
        { x: INK_PAD.x, y: INK_PAD.y - 26, duration: 260, ease: 'Sine.easeInOut' },
        { y: INK_PAD.y + 2, duration: 120, ease: 'Quad.easeIn', onComplete: () => this.dab() },
        { y: INK_PAD.y - 10, duration: 110, ease: 'Quad.easeOut' },
        { y: INK_PAD.y + 2, duration: 100, ease: 'Quad.easeIn', onComplete: () => this.dab() },
        { x: STAMP_SPOT.x + 20, y: STAMP_SPOT.y - 60, duration: 380, ease: 'Sine.easeInOut' },
      ],
      onComplete: () => {
        this.paw.setTexture('stamp-paw-inked');
        this.step = 'stamp';
        this.busy = false;
        this.idlePaw();
        this.setHint(`${this.pressWord()} untuk MENSTEMPEL!`);
      },
    });
  }

  dab() {
    Sfx.play('ink');
    this.paw.setTexture('stamp-paw-inked');
    this.tweens.add({ targets: this.inkPad, scaleY: 1.85, duration: 60, yoyo: true });
  }

  /** The big moment: raise, press, thump, paw print. */
  stamp() {
    this.busy = true;
    this.idleTween?.stop();
    this.setHint('...');
    this.tweens.chain({
      targets: this.paw,
      tweens: [
        { x: STAMP_SPOT.x, y: STAMP_SPOT.y - 78, angle: -6, duration: 220, ease: 'Sine.easeOut' },
        { y: STAMP_SPOT.y, angle: 0, duration: 110, ease: 'Quad.easeIn', onComplete: () => this.impact() },
        { y: STAMP_SPOT.y + 2, duration: 160 },
        { x: PAW_REST.x + 40, y: -140, duration: 520, delay: 120, ease: 'Sine.easeIn' },
      ],
    });
  }

  impact() {
    const result = PostalSystem.stamp(this.card.id);
    Sfx.play('stamp');
    this.cameras.main.shake(90, 0.004);

    if (!result.ok) {
      this.setHint(result.reason);
      this.step = 'done';
      this.busy = false;
      return;
    }

    const mark = this.add
      .image(STAMP_SPOT.x, STAMP_SPOT.y, 'stamp-pawprint')
      .setScale(2.5)
      .setAlpha(0)
      .setAngle(Phaser.Math.Between(-12, 12))
      .setDepth(10);
    this.tweens.add({ targets: mark, scale: 2, alpha: 1, duration: 160, ease: 'Back.easeOut' });

    // Ink specks and dust puffs around the paw.
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const speck = this.add.image(STAMP_SPOT.x, STAMP_SPOT.y, i % 2 ? 'fx-dust' : 'fx-sparkle').setDepth(15).setScale(2);
      if (i % 2 === 0) speck.setTint(0xe0607e);
      this.tweens.add({
        targets: speck,
        x: STAMP_SPOT.x + Math.cos(angle) * Phaser.Math.Between(40, 70),
        y: STAMP_SPOT.y + Math.sin(angle) * Phaser.Math.Between(30, 50),
        alpha: 0,
        scale: 1,
        duration: Phaser.Math.Between(350, 550),
        ease: 'Quad.easeOut',
        onComplete: () => speck.destroy(),
      });
    }

    this.time.delayedCall(650, () => this.celebrate());
  }

  celebrate() {
    Sfx.play('success');
    const banner = shadowText(this, 0, 0, 'DISTEMPEL!', { color: UI_COLORS.pink, shadow: 0x5a2c38, scale: 3 }).setDepth(40);
    banner.setPosition(Math.round((GAME_WIDTH - banner.textWidth()) / 2), 24).setAlpha(0);
    this.tweens.add({ targets: banner, alpha: 1, y: 30, duration: 300, ease: 'Back.easeOut' });
    const info = PostalSystem.describe(this.card);
    this.step = 'done';
    this.busy = false;
    this.setHint(`Kartu pos untuk ${info.recipient} siap diantar! ${this.pressWord()} untuk kembali`);
  }

  cancel() {
    // Leaving before stamping is fine; leaving mid-animation is not.
    if (this.busy) return;
    this.finish();
  }

  finish() {
    if (this.leaving) return;
    this.leaving = true;
    this.cameras.main.fadeOut(220, 36, 28, 24);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const stamped = this.card?.stamped;
      const remaining = PostalSystem.waitingForStamp().length;
      this.scene.stop();
      this.scene.resume(SCENES.GAME);
      if (stamped) {
        const more = remaining ? ` Masih ada ${remaining} kartu pos lagi untuk distempel.` : '';
        EventBus.emit(EVENTS.NOTIFY, { text: `Kartu pos distempel!${more}` });
      }
    });
  }
}
