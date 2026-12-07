import Phaser from 'phaser';
import { DEPTH, DIRECTION_VECTORS } from '../utils/constants.js';
import { GAMEPLAY } from '../config/gameplay.js';
import { animKey } from '../config/animations.js';
import { PLAYER_CHARACTER } from '../data/characters.js';

const FRAME = 32;

/** Jumbo, the post-office cat. Origin is at the paws so y-sorting works. */
export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, facing = 'down') {
    super(scene, x, y, PLAYER_CHARACTER.texture, 0);
    this.sheetKey = PLAYER_CHARACTER.texture;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    const { bodyWidth, bodyHeight } = GAMEPLAY.player;
    this.body.setSize(bodyWidth, bodyHeight);
    this.body.setOffset((FRAME - bodyWidth) / 2, FRAME - bodyHeight - 1);
    this.setCollideWorldBounds(true);

    this.shadow = scene.add.image(x, y, 'fx-shadow').setOrigin(0.5, 0.5).setDepth(DEPTH.SHADOW);

    this.facing = facing;
    this.moving = false;
    this.locks = new Set();
    this.playAnimation('idle');
  }

  get locked() {
    return this.locks.size > 0;
  }

  /** Locks stack by reason ('dialogue', 'pause', ...) so one system can't unlock another's lock. */
  lock(reason) {
    this.locks.add(reason);
    this.halt();
  }

  unlock(reason) {
    this.locks.delete(reason);
  }

  halt() {
    this.body?.setVelocity(0, 0);
    if (this.moving) {
      this.moving = false;
      this.playAnimation('idle');
    }
  }

  playAnimation(action) {
    this.anims.play(animKey(this.sheetKey, action, this.facing), true);
  }

  setFacing(direction) {
    if (direction && direction !== this.facing) {
      this.facing = direction;
      this.playAnimation(this.moving ? 'walk' : 'idle');
    }
  }

  faceToward(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    this.setFacing(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down');
  }

  /** @param {{x:number, y:number, facing:string|null}} input */
  move(input) {
    if (this.locked) return;
    const speed = GAMEPLAY.player.speed;
    this.body.setVelocity(input.x * speed, input.y * speed);
    const isMoving = input.x !== 0 || input.y !== 0;
    if (input.facing) this.facing = input.facing;
    if (isMoving) {
      this.moving = true;
      this.playAnimation('walk');
    } else if (this.moving) {
      this.moving = false;
      this.playAnimation('idle');
    }
  }

  /** A point just in front of Jumbo's paws, used to pick what he is interacting with. */
  getInteractionPoint() {
    const v = DIRECTION_VECTORS[this.facing];
    const reach = GAMEPLAY.interaction.reach;
    return { x: this.x + v.x * reach, y: this.y - 4 + v.y * reach };
  }

  /** Call once per frame after physics has moved the body. */
  sync() {
    this.setDepth(this.y);
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y) - 2);
  }

  destroy(fromScene) {
    this.shadow?.destroy();
    super.destroy(fromScene);
  }
}
