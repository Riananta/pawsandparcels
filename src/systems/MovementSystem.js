import Phaser from 'phaser';
import { TouchInput } from './TouchInput.js';

const BINDINGS = {
  up: ['W', 'UP'],
  down: ['S', 'DOWN'],
  left: ['A', 'LEFT'],
  right: ['D', 'RIGHT'],
};

/**
 * Reads movement keys and returns a normalised direction plus the facing to show.
 * Facing follows the most recently pressed direction, which feels natural on diagonals.
 */
export class MovementSystem {
  constructor(scene) {
    const { KeyCodes } = Phaser.Input.Keyboard;
    this.keys = {};
    for (const [dir, names] of Object.entries(BINDINGS)) {
      this.keys[dir] = names.map((name) => scene.input.keyboard.addKey(KeyCodes[name], true));
    }
    this.pressOrder = [];
  }

  isDown(dir) {
    return this.keys[dir].some((key) => key.isDown);
  }

  /** @returns {{ x: number, y: number, facing: string | null }} */
  read() {
    for (const dir of Object.keys(this.keys)) {
      const down = this.isDown(dir);
      const index = this.pressOrder.indexOf(dir);
      if (down && index === -1) this.pressOrder.push(dir);
      else if (!down && index !== -1) this.pressOrder.splice(index, 1);
    }

    let x = (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0);
    let y = (this.isDown('down') ? 1 : 0) - (this.isDown('up') ? 1 : 0);
    if (x !== 0 && y !== 0) {
      x *= Math.SQRT1_2;
      y *= Math.SQRT1_2;
    }

    // No keys held: fall back to the on-screen joystick (free 360° direction).
    if (x === 0 && y === 0 && TouchInput.active) {
      x = TouchInput.x;
      y = TouchInput.y;
      const facing = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
      return { x, y, facing };
    }

    // Latest pressed key whose axis is still contributing to movement.
    let facing = null;
    for (let i = this.pressOrder.length - 1; i >= 0; i--) {
      const dir = this.pressOrder[i];
      const active = (dir === 'left' || dir === 'right') ? x !== 0 : y !== 0;
      if (active) { facing = dir; break; }
    }
    return { x, y, facing };
  }

  /** Forget held keys (e.g. after a dialogue so Jumbo doesn't walk off on his own). */
  reset() {
    this.pressOrder.length = 0;
    for (const list of Object.values(this.keys)) list.forEach((key) => key.reset());
  }
}
