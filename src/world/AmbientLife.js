import Phaser from 'phaser';
import { DEPTH } from '../utils/constants.js';

const BUTTERFLY_TINTS = [0xf7c9d3, 0xfbe9a6, 0xc5d8f2, 0xffffff, 0xf2b8a0];

/**
 * Small, subtle signs of life: butterflies, drifting cloud shadows,
 * sparkles on the pond and the odd falling leaf. Purely cosmetic.
 */
export class AmbientLife {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.clouds = [];
    this.butterflies = [];
    this.createCloudTexture();
    this.spawnClouds();
    this.spawnButterflies(7);
    this.startWaterSparkles();
    this.startFallingLeaves();
  }

  createCloudTexture() {
    if (this.scene.textures.exists('fx-cloud-shadow')) return;
    const g = this.scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x1e2a3a, 1);
    for (const [x, y, rx, ry] of [[80, 40, 60, 22], [50, 34, 34, 18], [110, 30, 36, 18], [80, 26, 30, 16]]) {
      g.fillEllipse(x, y, rx * 2, ry * 2);
    }
    g.generateTexture('fx-cloud-shadow', 160, 70);
    g.destroy();
  }

  spawnClouds() {
    const { widthPx, heightPx } = this.world;
    for (let i = 0; i < 3; i++) {
      const cloud = this.scene.add
        .image(Phaser.Math.Between(0, widthPx), Phaser.Math.Between(60, heightPx - 60), 'fx-cloud-shadow')
        .setAlpha(0.07)
        .setScale(1.6 + i * 0.3)
        .setDepth(DEPTH.WORLD_OVERLAY);
      cloud.speed = 4 + i * 1.5;
      this.clouds.push(cloud);
    }
  }

  spawnButterflies(count) {
    const { widthPx, heightPx } = this.world;
    for (let i = 0; i < count; i++) {
      const b = this.scene.add
        .sprite(Phaser.Math.Between(80, widthPx - 80), Phaser.Math.Between(80, heightPx - 80), 'butterfly', 0)
        .setTint(Phaser.Utils.Array.GetRandom(BUTTERFLY_TINTS))
        .setDepth(DEPTH.WORLD_OVERLAY - 1);
      b.play({ key: 'butterfly:flap', delay: Phaser.Math.Between(0, 300) });
      b.phase = Math.random() * Math.PI * 2;
      b.baseY = b.y;
      this.butterflies.push(b);
      this.wander(b);
    }
  }

  wander(butterfly) {
    const { widthPx, heightPx } = this.world;
    const tx = Phaser.Math.Clamp(butterfly.x + Phaser.Math.Between(-90, 90), 40, widthPx - 40);
    const ty = Phaser.Math.Clamp(butterfly.baseY + Phaser.Math.Between(-60, 60), 40, heightPx - 40);
    butterfly.setFlipX(tx < butterfly.x);
    this.scene.tweens.add({
      targets: butterfly,
      x: tx,
      baseY: ty,
      duration: Phaser.Math.Between(3000, 6000),
      ease: 'Sine.easeInOut',
      onComplete: () => butterfly.active && this.wander(butterfly),
    });
  }

  startWaterSparkles() {
    const tiles = this.world.waterTiles;
    if (!tiles.length) return;
    this.scene.time.addEvent({
      delay: 450,
      loop: true,
      callback: () => {
        const tile = Phaser.Utils.Array.GetRandom(tiles);
        const s = this.scene.add
          .image(tile.pixelX + Phaser.Math.Between(3, 13), tile.pixelY + Phaser.Math.Between(4, 13), 'fx-sparkle')
          .setDepth(DEPTH.GROUND_DECOR)
          .setAlpha(0)
          .setScale(0.6);
        this.scene.tweens.add({
          targets: s,
          alpha: { from: 0, to: 0.9 },
          scale: { from: 0.6, to: 1 },
          duration: 300,
          yoyo: true,
          onComplete: () => s.destroy(),
        });
      },
    });
  }

  startFallingLeaves() {
    const trees = this.world.sprites.filter((s) => s.texture.key.startsWith('tree-'));
    if (!trees.length) return;
    this.scene.time.addEvent({
      delay: 1800,
      loop: true,
      callback: () => {
        const cam = this.scene.cameras.main.worldView;
        const visible = trees.filter((t) => cam.contains(t.x, t.y - 20));
        if (!visible.length) return;
        const tree = Phaser.Utils.Array.GetRandom(visible);
        const leaf = this.scene.add
          .image(tree.x + Phaser.Math.Between(-10, 10), tree.y - Phaser.Math.Between(20, 30), 'leaf', Phaser.Math.Between(0, 2))
          .setDepth(tree.y + 1);
        this.scene.tweens.add({
          targets: leaf,
          y: leaf.y + Phaser.Math.Between(18, 28),
          x: leaf.x + Phaser.Math.Between(-8, 8),
          alpha: { from: 1, to: 0 },
          duration: 2600,
          ease: 'Sine.easeIn',
          onComplete: () => leaf.destroy(),
        });
      },
    });
  }

  update(time, delta) {
    const dt = delta / 1000;
    const { widthPx } = this.world;
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x - cloud.displayWidth / 2 > widthPx) cloud.x = -cloud.displayWidth / 2;
    }
    for (const b of this.butterflies) {
      b.phase += dt * 3;
      b.y = Math.round(b.baseY + Math.sin(b.phase) * 4);
    }
  }
}

