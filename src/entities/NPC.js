import Phaser from 'phaser';
import { DEPTH } from '../utils/constants.js';
import { animKey } from '../config/animations.js';

const FRAME = 32;
const WALK_SPEED = 26;
const NOTICE_DISTANCE = 40;

/**
 * A villager cat. Idles, ambles around its spot, and turns to look at Jumbo when he is close.
 * Daily routines and relationship hooks arrive in Phase 5.
 */
export class NPC extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, definition, spawn) {
    super(scene, spawn.x, spawn.y, definition.texture, 0);
    this.definition = definition;
    this.sheetKey = definition.texture;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    this.body.setSize(12, 7);
    this.body.setOffset((FRAME - 12) / 2, FRAME - 8);
    this.body.setImmovable(true);
    this.body.pushable = false;
    this.setCollideWorldBounds(true);

    this.shadow = scene.add.image(spawn.x, spawn.y, 'fx-shadow').setDepth(DEPTH.SHADOW);

    this.home = { x: spawn.x, y: spawn.y };
    this.wanderRadius = spawn.wander?.radius ?? 0;
    this.facing = spawn.facing ?? 'down';
    this.state = 'idle';
    this.target = null;
    this.nextDecisionAt = scene.time.now + Phaser.Math.Between(1500, 4000);
    this.walkUntil = 0;
    this.talking = false;
    this.play(animKey(this.sheetKey, 'idle', this.facing));
    // De-sync idle animations between cats.
    this.anims.setProgress(Math.random());
  }

  get displayName() {
    return this.definition.name;
  }

  setFacing(direction) {
    if (direction === this.facing) return;
    this.facing = direction;
    this.play(animKey(this.sheetKey, this.state === 'walk' ? 'walk' : 'idle', this.facing), true);
  }

  faceToward(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    this.setFacing(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down');
  }

  /**
   * Walk along waypoints with tweens (used for customers, who follow a fixed route).
   * Wandering AI is paused while scripted.
   */
  walkPath(points, speed, onDone) {
    this.scripted = true;
    this.body.setVelocity(0, 0);
    const step = (i) => {
      if (!this.active) return;
      if (i >= points.length) {
        this.state = 'idle';
        this.play(animKey(this.sheetKey, 'idle', this.facing), true);
        onDone?.();
        return;
      }
      const { x, y } = points[i];
      const dx = x - this.x;
      const dy = y - this.y;
      this.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
      this.state = 'walk';
      this.play(animKey(this.sheetKey, 'walk', this.facing), true);
      const duration = (Math.hypot(dx, dy) / speed) * 1000;
      this.scene.tweens.add({ targets: this, x, y, duration: Math.max(1, duration), onComplete: () => step(i + 1) });
    };
    step(0);
  }

  startTalking(player) {
    this.talking = true;
    this.stopWalking();
    this.faceToward(player.x, player.y);
  }

  stopTalking() {
    this.talking = false;
    this.nextDecisionAt = this.scene.time.now + 2500;
  }

  stopWalking() {
    this.body.setVelocity(0, 0);
    if (this.state !== 'idle') {
      this.state = 'idle';
      this.play(animKey(this.sheetKey, 'idle', this.facing), true);
    }
  }

  walkTo(x, y) {
    this.target = { x, y };
    this.state = 'walk';
    this.walkUntil = this.scene.time.now + 3000;
    const dx = x - this.x;
    const dy = y - this.y;
    this.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    this.play(animKey(this.sheetKey, 'walk', this.facing), true);
    const len = Math.hypot(dx, dy) || 1;
    this.body.setVelocity((dx / len) * WALK_SPEED, (dy / len) * WALK_SPEED);
  }

  update(time, player) {
    this.setDepth(this.y);
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y) - 2);
    if (this.talking || this.scripted) return;

    const nearPlayer = player && Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y) < NOTICE_DISTANCE;
    if (nearPlayer) {
      // Stop and look at Jumbo when he comes close.
      this.stopWalking();
      this.faceToward(player.x, player.y);
      this.nextDecisionAt = time + 1500;
      return;
    }

    if (this.state === 'walk') {
      const arrived = this.target && Phaser.Math.Distance.Between(this.x, this.y, this.target.x, this.target.y) < 2;
      const blocked = !this.body.blocked.none || !this.body.touching.none;
      if (arrived || blocked || time > this.walkUntil) {
        this.stopWalking();
        this.nextDecisionAt = time + Phaser.Math.Between(2000, 5000);
      }
      return;
    }

    if (time >= this.nextDecisionAt) {
      if (this.wanderRadius > 0 && Math.random() < 0.6) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * this.wanderRadius;
        this.walkTo(this.home.x + Math.cos(angle) * dist, this.home.y + Math.sin(angle) * dist * 0.7);
      } else {
        this.setFacing(Phaser.Utils.Array.GetRandom(['down', 'left', 'right', 'down']));
        this.nextDecisionAt = time + Phaser.Math.Between(2500, 5000);
      }
    }
  }

  destroy(fromScene) {
    this.shadow?.destroy();
    this.bubble?.destroy();
    super.destroy(fromScene);
  }
}
