import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants.js';
import { TouchInput } from '../systems/TouchInput.js';

const DEAD_ZONE = 5;
const MAX_DRAG = 18;
const JOY_HOME = { x: 54, y: GAME_HEIGHT - 62 };
const ACTION_POS = { x: GAME_WIDTH - 42, y: GAME_HEIGHT - 62 };

/**
 * On-screen controls for phones and tablets:
 * - a floating joystick: touch anywhere on the left side of the screen and drag
 * - a paw "action" button (same as E)
 * - a pause button (same as Esc)
 */
export class TouchControls {
  /**
   * @param {Phaser.Scene} scene  the HUD scene
   * @param {{ canMove: () => boolean, onAction: () => void, onPause: () => void, onJournal: () => void, onMap: () => void }} handlers
   */
  constructor(scene, { canMove, onAction, onPause, onJournal, onMap }) {
    this.scene = scene;
    this.canMove = canMove;
    this.joyPointerId = null;

    this.base = scene.add.image(JOY_HOME.x, JOY_HOME.y, 'ui-touch-joystick-base').setAlpha(0.55);
    this.knob = scene.add.image(JOY_HOME.x, JOY_HOME.y, 'ui-touch-joystick-knob').setAlpha(0.8);

    this.actionButton = scene.add.image(ACTION_POS.x, ACTION_POS.y, 'ui-touch-action').setInteractive({ useHandCursor: true });
    this.actionButton.on('pointerdown', () => {
      this.pressFeedback(this.actionButton);
      onAction();
    });

    this.pauseButton = scene.add.image(GAME_WIDTH - 15, 40, 'ui-touch-pause').setInteractive({ useHandCursor: true });
    this.pauseButton.on('pointerdown', () => {
      this.pressFeedback(this.pauseButton);
      onPause();
    });

    // Bag (journal) and map buttons under the pause button.
    this.bagButton = scene.add.image(GAME_WIDTH - 15, 64, 'ui-touch-bag').setInteractive({ useHandCursor: true });
    this.bagButton.on('pointerdown', () => {
      this.pressFeedback(this.bagButton);
      onJournal();
    });
    this.mapButton = scene.add.image(GAME_WIDTH - 15, 88, 'ui-touch-map').setInteractive({ useHandCursor: true });
    this.mapButton.on('pointerdown', () => {
      this.pressFeedback(this.mapButton);
      onMap();
    });

    this.buttons = [this.actionButton, this.pauseButton, this.bagButton, this.mapButton];
    this.all = [this.base, this.knob, ...this.buttons];

    scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.onDown, this);
    scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.onMove, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP, this.onUp, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onUp, this);

    this.setVisible(TouchInput.enabled);
    this.unsubscribe = TouchInput.onEnabled(() => this.setVisible(true));
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  isButton(gameObjects) {
    return gameObjects.some((o) => this.buttons.includes(o));
  }

  onDown(pointer, over) {
    if (!this.visible || this.joyPointerId !== null || this.isButton(over)) return;
    if (pointer.x > GAME_WIDTH * 0.5 || pointer.y < 50 || !this.canMove()) return;
    this.joyPointerId = pointer.id;
    this.origin = { x: pointer.x, y: pointer.y };
    this.base.setPosition(pointer.x, pointer.y).setAlpha(0.8);
    this.knob.setPosition(pointer.x, pointer.y).setAlpha(1);
  }

  onMove(pointer) {
    if (pointer.id !== this.joyPointerId) return;
    if (!this.canMove()) {
      this.release();
      return;
    }
    const dx = pointer.x - this.origin.x;
    const dy = pointer.y - this.origin.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, MAX_DRAG);
    const nx = dist ? dx / dist : 0;
    const ny = dist ? dy / dist : 0;
    this.knob.setPosition(Math.round(this.origin.x + nx * clamped), Math.round(this.origin.y + ny * clamped));
    if (dist < DEAD_ZONE) TouchInput.release();
    else TouchInput.setVector(dx, dy);
  }

  onUp(pointer) {
    if (pointer.id === this.joyPointerId) this.release();
  }

  /** Let go of the joystick (finger lifted, dialogue opened, game paused...). */
  release() {
    this.joyPointerId = null;
    TouchInput.release();
    this.base.setPosition(JOY_HOME.x, JOY_HOME.y).setAlpha(0.55);
    this.knob.setPosition(JOY_HOME.x, JOY_HOME.y).setAlpha(0.8);
  }

  pressFeedback(button) {
    this.scene.tweens.add({ targets: button, scale: { from: 0.88, to: 1 }, duration: 140, ease: 'Back.easeOut' });
  }

  setVisible(visible) {
    this.visible = visible;
    this.all.forEach((o) => o.setVisible(visible));
    if (!visible) this.release();
  }

  /** Hide the movement stick while it can't be used (dialogue, pause). */
  update() {
    if (!this.visible) return;
    const movable = this.canMove();
    this.base.setVisible(movable);
    this.knob.setVisible(movable);
    this.actionButton.setVisible(movable);
    this.bagButton.setVisible(movable);
    this.mapButton.setVisible(movable);
    if (!movable && this.joyPointerId !== null) this.release();
  }

  destroy() {
    this.unsubscribe?.();
    TouchInput.release();
    this.scene.input.off(Phaser.Input.Events.POINTER_DOWN, this.onDown, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_MOVE, this.onMove, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_UP, this.onUp, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onUp, this);
  }
}
