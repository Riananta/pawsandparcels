import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES, UI_COLORS } from '../utils/constants.js';
import { panel, pixelText } from '../ui/uiKit.js';
import { VILLAGE_MAP } from '../data/maps/village.js';
import { LOCATIONS, mailboxOf } from '../data/locations.js';
import { PostalSystem } from '../systems/PostalSystem.js';
import { buildTerrainGrid } from '../world/WorldBuilder.js';

const CELL = 5; // pixels per tile on the map
const TERRAIN_COLOURS = {
  grass: 0x93b862,
  path: 0xd8c08f,
  plaza: 0xcbbca3,
  sand: 0xe6d3a3,
  soil: 0x9a6f4b,
  water: 0x6ba6c7,
};
const ROOF_COLOURS = {
  'post-office': 0xc8584a,
  'house-blue': 0x5f84b8,
  'house-green': 0x6f9a58,
  'house-plum': 0x9a6a8f,
  'house-teal': 0x4f9590,
};

/** Village map (M): terrain, houses with names, Jumbo's position and the active delivery. */
export class MapScene extends Phaser.Scene {
  constructor() {
    super(SCENES.MAP);
  }

  create(data) {
    const mapW = VILLAGE_MAP.widthTiles * CELL;
    const mapH = VILLAGE_MAP.heightTiles * CELL;
    const ox = Math.round((GAME_WIDTH - mapW) / 2);
    const oy = Math.round((GAME_HEIGHT - mapH) / 2) + 6;
    const toMap = (x, y) => ({ x: ox + (x / 16) * CELL, y: oy + (y / 16) * CELL });

    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2a1f18, 0.55).setOrigin(0, 0).setInteractive();
    panel(this, ox - 12, oy - 28, mapW + 24, mapH + 48);
    pixelText(this, ox, oy - 20, 'Peta Desa Paws', { color: UI_COLORS.inkSoft });

    // Terrain
    const g = this.add.graphics();
    const grid = buildTerrainGrid(VILLAGE_MAP);
    grid.forEach((row, ty) => row.forEach((terrain, tx) => {
      g.fillStyle(TERRAIN_COLOURS[terrain] ?? 0x93b862).fillRect(ox + tx * CELL, oy + ty * CELL, CELL, CELL);
    }));
    g.lineStyle(1, 0x5a3c2c).strokeRect(ox - 0.5, oy - 0.5, mapW + 1, mapH + 1);

    // Houses with names
    const active = PostalSystem.active();
    for (const loc of Object.values(LOCATIONS)) {
      const p = toMap(loc.mapPosition.x, loc.mapPosition.y);
      const w = (loc.size.w / 16) * CELL;
      const h = (loc.size.h / 16) * CELL;
      g.fillStyle(0xf1e3c6).fillRect(p.x + 2, p.y + h * 0.45, w - 4, h * 0.55);
      g.fillStyle(ROOF_COLOURS[loc.prop] ?? 0xc8584a).fillRect(p.x, p.y, w, h * 0.5);
      g.lineStyle(1, 0x3d281c).strokeRect(p.x + 0.5, p.y + 0.5, w - 1, h - 1);
      // Short labels (owner name) so neighbouring houses don't overlap.
      const short = loc.id === 'post_office' ? 'Kantor Pos' : loc.name.replace('Rumah ', '');
      const label = pixelText(this, p.x + w / 2, p.y + h + 2, short, { color: UI_COLORS.ink }).setOrigin(0.5, 0);
      const backing = this.add.rectangle(label.x, label.y - 1, label.width + 4, label.height + 2, 0xfbf3e3, 0.8).setOrigin(0.5, 0);
      backing.setDepth(0);
      label.setDepth(1);
    }

    // Active delivery target
    if (active) {
      const mb = mailboxOf(LOCATIONS[active.destinationId]);
      const p = toMap(mb.x, mb.y);
      const pin = this.add.image(Math.round(p.x), Math.round(p.y), 'ui-marker').setOrigin(0.5, 1).setDepth(3);
      this.tweens.add({ targets: pin, y: '-=3', duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }

    // Jumbo (inside the post office counts as standing at its door)
    const pos = data.mapId === 'village' ? data.player : { x: 592, y: 164 };
    const me = toMap(pos.x, pos.y);
    const dot = this.add.circle(Math.round(me.x), Math.round(me.y), 4, 0xe0607e).setStrokeStyle(2, 0xfbf3e3).setDepth(4);
    this.tweens.add({ targets: dot, scale: 1.5, duration: 500, yoyo: true, repeat: -1 });

    const legend = active ? `Penanda: ${LOCATIONS[active.destinationId].name}` : 'Tidak ada tujuan aktif';
    pixelText(this, ox, oy + mapH + 6, `Titik merah muda = Jumbo.  ${legend}`, { color: UI_COLORS.inkSoft });
    pixelText(this, ox + mapW, oy + mapH + 6, 'Tutup [M / Esc]', { color: UI_COLORS.muted }).setOrigin(1, 0);

    this.input.keyboard.on('keydown', (e) => {
      if (['Escape', 'KeyM', 'KeyE', 'Enter', 'Space'].includes(e.code)) this.close();
    });
    // Close on a tap that started on this screen (not the release of the tap that opened it).
    this.input.on('pointerdown', () => { this.pressed = true; });
    this.input.on('pointerup', () => this.pressed && this.close());
    this.openedAt = this.time.now;
  }

  close() {
    if (this.closing || this.time.now - this.openedAt < 150) return;
    this.closing = true;
    this.scene.stop();
    this.scene.resume(SCENES.GAME);
  }
}
