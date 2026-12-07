import Phaser from 'phaser';
import { NPC } from '../entities/NPC.js';
import { NPCS } from '../data/characters.js';
import { PostalSystem } from './PostalSystem.js';
import { EventBus, EVENTS } from './EventBus.js';
import { Sfx } from './AudioSystem.js';
import { RECEPTION } from '../config/economy.js';

/**
 * Customers at the post office counter (only runs on the post office map).
 * A villager walks in, waits at the counter with a "!" bubble for as long as it takes
 * (no timers), hands over a postcard when Jumbo serves them, then walks out.
 */
export class ReceptionSystem {
  constructor(scene, route) {
    this.scene = scene;
    this.route = route;
    this.customer = null; // { npc, template, state: 'arriving' | 'waiting' | 'leaving' }
    this.timer = null;
    this.schedule(RECEPTION.firstVisitDelayMs);
  }

  get waitingCustomer() {
    return this.customer?.state === 'waiting' ? this.customer : null;
  }

  schedule(delay) {
    this.timer?.remove();
    this.timer = this.scene.time.delayedCall(delay, () => this.trySpawn());
  }

  scheduleNext() {
    const [min, max] = RECEPTION.nextVisitDelayMs;
    this.schedule(Phaser.Math.Between(min, max));
  }

  trySpawn() {
    if (this.customer) return;
    // No new customers while Jumbo is busy; check again later (still no pressure, just pacing).
    if (!PostalSystem.wantsCustomer()) {
      this.scheduleNext();
      return;
    }
    const template = PostalSystem.peekNextTemplate();
    const def = NPCS[template.senderId];
    if (!def) {
      console.error(`[Reception] Unknown sender "${template.senderId}"`);
      return;
    }
    const { door, path, waitFacing } = this.route;
    const npc = new NPC(this.scene, def, { x: door.x, y: door.y, facing: 'up' });
    npc.body.enable = false; // customers never block Jumbo
    npc.setAlpha(0);
    this.scene.tweens.add({ targets: npc, alpha: 1, duration: 300 });
    this.customer = { npc, template, state: 'arriving' };
    npc.walkPath(path, RECEPTION.walkSpeed, () => {
      if (!this.customer || this.customer.npc !== npc) return;
      npc.setFacing(waitFacing);
      this.customer.state = 'waiting';
      npc.bubble = this.scene.add.image(npc.x, npc.y - 36, 'ui-bubble-mail').setDepth(5500);
      this.scene.tweens.add({ targets: npc.bubble, y: '-=2', duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      Sfx.play('bell');
      EventBus.emit(EVENTS.NOTIFY, { text: `${def.name} menunggu di loket.` });
      this.scene.events.emit('reception:changed');
    });
    this.scene.events.emit('reception:changed');
  }

  /** Customer has handed over their card: say goodbye and walk out. */
  dismiss() {
    const customer = this.customer;
    if (!customer) return;
    customer.state = 'leaving';
    customer.npc.bubble?.destroy();
    customer.npc.bubble = null;
    const { door, path } = this.route;
    const back = [...path].reverse().slice(1).concat([door]);
    customer.npc.walkPath(back, RECEPTION.walkSpeed, () => {
      this.scene.tweens.add({
        targets: customer.npc,
        alpha: 0,
        duration: 250,
        onComplete: () => {
          customer.npc.destroy();
          if (this.customer === customer) this.customer = null;
          this.scheduleNext();
        },
      });
    });
    this.scene.events.emit('reception:changed');
  }

  update(time, player) {
    if (!this.customer) return;
    const { npc } = this.customer;
    npc.update(time, player);
    if (npc.bubble) npc.bubble.x = Math.round(npc.x);
  }

  destroy() {
    this.timer?.remove();
    this.customer?.npc.destroy();
    this.customer = null;
  }
}
