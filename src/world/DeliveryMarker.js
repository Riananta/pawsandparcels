import Phaser from 'phaser';
import { DEPTH } from '../utils/constants.js';

const EDGE_MARGIN = 14;

/**
 * Shows where the active delivery goes: a bobbing pin above the target, and when the target
 * is off-screen, a pin at the screen edge pointing towards it. Purely visual.
 */
export class DeliveryMarker {
  /** @param {() => ({x:number, y:number} | null)} getTarget world position of the target (or null) */
  constructor(scene, getTarget) {
    this.scene = scene;
    this.getTarget = getTarget;
    this.pin = scene.add.image(0, 0, 'ui-marker').setOrigin(0.5, 1).setDepth(DEPTH.WORLD_OVERLAY).setVisible(false);
    this.edge = scene.add.image(0, 0, 'ui-marker').setDepth(DEPTH.WORLD_OVERLAY + 1).setVisible(false).setAlpha(0.9);
    this.t = 0;
  }

  update(delta) {
    const target = this.getTarget();
    if (!target) {
      this.pin.setVisible(false);
      this.edge.setVisible(false);
      return;
    }
    this.t += delta * 0.005;
    const bob = Math.round(Math.sin(this.t) * 2);
    this.pin.setVisible(true).setPosition(Math.round(target.x), Math.round(target.y) + bob);

    const view = this.scene.cameras.main.worldView;
    const onScreen = view.contains(target.x, target.y - 6);
    this.edge.setVisible(!onScreen);
    if (!onScreen) {
      const cx = view.centerX;
      const cy = view.centerY;
      const angle = Phaser.Math.Angle.Between(cx, cy, target.x, target.y);
      // Project onto the screen rectangle (inset by a margin).
      const hw = view.width / 2 - EDGE_MARGIN;
      const hh = view.height / 2 - EDGE_MARGIN;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const scale = Math.min(hw / Math.abs(dx || 1e-6), hh / Math.abs(dy || 1e-6));
      this.edge.setPosition(Math.round(cx + dx * scale), Math.round(cy + dy * scale));
      // The pin's tip points down; rotate it to point at the target.
      this.edge.setRotation(angle - Math.PI / 2);
      this.edge.setScale(1 + Math.sin(this.t * 1.5) * 0.08);
    }
  }

  destroy() {
    this.pin.destroy();
    this.edge.destroy();
  }
}
