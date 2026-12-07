import Phaser from 'phaser';
import { DEPTH } from '../utils/constants.js';
import { EventBus, EVENTS } from './EventBus.js';
import { TouchInput } from './TouchInput.js';

/**
 * Finds the interactable in front of Jumbo, shows a prompt for it and triggers it on demand.
 * Only one thing is focused at a time; the closest valid target wins.
 */
export class InteractionSystem {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.items = new Map();
    this.focused = null;
    this.cooldownUntil = 0;

    this.icon = scene.add.image(0, 0, 'ui-key-e').setDepth(DEPTH.PROMPT).setVisible(false);
    this.iconBob = 0;
  }

  add(interactable) {
    if (this.items.has(interactable.id)) {
      console.warn(`[InteractionSystem] Duplicate interactable id "${interactable.id}" — replacing.`);
    }
    this.items.set(interactable.id, interactable);
    return interactable;
  }

  remove(id) {
    if (this.focused?.id === id) this.setFocus(null);
    this.items.delete(id);
  }

  /** Ignore interaction presses for a short time (e.g. right after closing dialogue). */
  setCooldown(ms) {
    this.cooldownUntil = this.scene.time.now + ms;
  }

  /** Re-send the prompt for the focused target (its label may have changed, e.g. mail arrived). */
  refreshPrompt() {
    const target = this.focused;
    if (!target) return;
    this.focused = null;
    this.setFocus(target);
  }

  findTarget() {
    const point = this.player.getInteractionPoint();
    const feet = { x: this.player.x, y: this.player.y - 4 };
    let best = null;
    let bestScore = Infinity;
    for (const item of this.items.values()) {
      if (!item.enabled) continue;
      const dFront = Phaser.Math.Distance.Between(point.x, point.y, item.x, item.y);
      const dFeet = Phaser.Math.Distance.Between(feet.x, feet.y, item.x, item.y);
      // In front of Jumbo is preferred; standing right on top of something also counts.
      const inRange = dFront <= item.radius || dFeet <= item.radius * 0.5;
      if (!inRange) continue;
      const score = Math.min(dFront, dFeet * 1.5);
      if (score < bestScore) {
        best = item;
        bestScore = score;
      }
    }
    return best;
  }

  setFocus(target) {
    if (target === this.focused) return;
    this.focused = target;
    if (target) {
      EventBus.emit(EVENTS.PROMPT_SHOW, { label: target.label, verb: target.verb, name: target.name });
    } else {
      EventBus.emit(EVENTS.PROMPT_HIDE);
    }
    this.icon.setTexture(TouchInput.enabled ? 'ui-key-tap' : 'ui-key-e');
    this.icon.setVisible(Boolean(target));
  }

  update(time, delta) {
    if (this.player.locked) {
      this.setFocus(null);
      return;
    }
    this.setFocus(this.findTarget());
    if (this.focused) {
      this.iconBob += delta * 0.006;
      const pos = this.focused.promptPosition;
      this.icon.setPosition(Math.round(pos.x), Math.round(pos.y + Math.sin(this.iconBob) * 1.5));
    }
  }

  /** @returns {boolean} whether something was interacted with. */
  tryInteract() {
    if (!this.focused || this.player.locked || this.scene.time.now < this.cooldownUntil) return false;
    const target = this.focused;
    this.player.faceToward(target.x, target.y);
    target.onInteract(target);
    return true;
  }

  destroy() {
    this.items.clear();
    this.icon.destroy();
    EventBus.emit(EVENTS.PROMPT_HIDE);
  }
}
