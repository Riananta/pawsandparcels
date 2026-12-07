import Phaser from 'phaser';
import { UI_COLORS } from '../utils/constants.js';
import { pixelText } from './uiKit.js';

/**
 * Vertical menu with a paw cursor. Keyboard (W/S, arrows, Enter/Space/E, A/D to adjust)
 * and mouse both work.
 *
 * item: { label: string | () => string, onSelect?: () => void, onAdjust?: (dir: -1 | 1) => void, disabled?: () => boolean }
 */
export class MenuList {
  constructor(scene, x, y, items, { spacing = 15, onCancel = null } = {}) {
    this.scene = scene;
    this.items = items;
    this.onCancel = onCancel;
    this.index = 0;
    this.active = false;
    scene.time.delayedCall(1, () => { if (this.container?.visible) this.active = true; });
    this.container = scene.add.container(Math.round(x), Math.round(y));

    this.texts = items.map((item, i) => {
      const text = pixelText(scene, 0, i * spacing, '', { color: UI_COLORS.ink }).setOrigin(0.5, 0);
      text.setInteractive({ useHandCursor: true });
      text.on('pointerover', () => this.active && !this.isDisabled(i) && this.select(i));
      // pointerup (not down) so the tap counts as a user gesture for fullscreen requests.
      text.on('pointerup', () => this.active && this.activate(i));
      this.container.add(text);
      return text;
    });
    this.cursor = scene.add.image(0, 0, 'ui-paw-cursor').setOrigin(1, 0);
    this.container.add(this.cursor);
    scene.tweens.add({ targets: this.cursor, x: '-=2', duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.onKey = this.onKey.bind(this);
    scene.input.keyboard.on('keydown', this.onKey);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());

    this.index = this.items.findIndex((_, i) => !this.isDisabled(i));
    if (this.index < 0) this.index = 0;
    this.refresh();
  }

  isDisabled(i) {
    return Boolean(this.items[i].disabled?.());
  }

  labelOf(i) {
    const { label } = this.items[i];
    return typeof label === 'function' ? label() : label;
  }

  refresh() {
    this.texts.forEach((text, i) => {
      text.setText(this.labelOf(i));
      const selected = i === this.index;
      text.setTint(this.isDisabled(i) ? UI_COLORS.muted : selected ? UI_COLORS.pink : UI_COLORS.ink);
    });
    const current = this.texts[this.index];
    if (current) {
      this.cursor.setPosition(Math.round(current.x - current.width / 2 - 4), current.y);
      this.cursor.x = Math.round(this.cursor.x);
    }
  }

  select(i) {
    if (i === this.index) return;
    this.index = i;
    this.refresh();
  }

  move(step) {
    const n = this.items.length;
    for (let k = 1; k <= n; k++) {
      const i = (this.index + step * k + n * k) % n;
      if (!this.isDisabled(i)) {
        this.select(i);
        return;
      }
    }
  }

  activate(i = this.index) {
    if (this.isDisabled(i)) return;
    this.select(i);
    const item = this.items[i];
    if (item.onSelect) item.onSelect();
    else if (item.onAdjust) item.onAdjust(1);
    if (this.container) this.refresh();
  }

  onKey(event) {
    if (!this.active || !this.container.visible) return;
    switch (event.code) {
      case 'ArrowUp':
      case 'KeyW':
        this.move(-1);
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.move(1);
        break;
      case 'ArrowLeft':
      case 'KeyA':
      case 'ArrowRight':
      case 'KeyD': {
        const item = this.items[this.index];
        if (item.onAdjust) {
          item.onAdjust(event.code === 'ArrowLeft' || event.code === 'KeyA' ? -1 : 1);
          this.refresh();
        }
        break;
      }
      case 'Enter':
      case 'Space':
      case 'KeyE':
        this.activate();
        break;
      case 'Escape':
        if (this.onCancel) this.onCancel();
        break;
      default:
    }
  }

  setVisible(visible) {
    this.container.setVisible(visible);
    // Activate on the next tick so the key press that opened this menu doesn't also trigger it.
    this.active = false;
    if (visible) this.scene.time.delayedCall(1, () => { if (this.container) this.active = true; });
    return this;
  }

  destroy() {
    if (!this.container) return;
    this.scene.input.keyboard?.off('keydown', this.onKey);
    this.container.destroy();
    this.container = null;
  }
}
