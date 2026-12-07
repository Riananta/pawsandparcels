import { DIRECTIONS } from '../utils/constants.js';
import { CHARACTER_SHEETS } from './assetManifest.js';
import { GAMEPLAY } from './gameplay.js';

// Character sheet layout (see ASSET_GUIDE.md):
//   rows: down, up, left, right
//   cols: 0 idle, 1 idle-breath, 2 blink, 3..6 walk cycle
const SHEET_COLUMNS = 7;
const COL = { IDLE: 0, BREATH: 1, BLINK: 2, WALK_START: 3, WALK_FRAMES: 4 };

export const animKey = (sheetKey, action, direction) => `${sheetKey}:${action}:${direction}`;

function createCharacterAnimations(scene, sheetKey) {
  DIRECTIONS.forEach((direction, row) => {
    const base = row * SHEET_COLUMNS;
    const idleKey = animKey(sheetKey, 'idle', direction);
    if (!scene.anims.exists(idleKey)) {
      scene.anims.create({
        key: idleKey,
        frames: [
          { key: sheetKey, frame: base + COL.IDLE, duration: 1400 },
          { key: sheetKey, frame: base + COL.BREATH, duration: 600 },
          { key: sheetKey, frame: base + COL.IDLE, duration: 1600 },
          { key: sheetKey, frame: base + COL.BLINK, duration: 140 },
          { key: sheetKey, frame: base + COL.IDLE, duration: 900 },
          { key: sheetKey, frame: base + COL.BREATH, duration: 600 },
        ],
        repeat: -1,
      });
    }
    const walkKey = animKey(sheetKey, 'walk', direction);
    if (!scene.anims.exists(walkKey)) {
      scene.anims.create({
        key: walkKey,
        frames: scene.anims.generateFrameNumbers(sheetKey, {
          start: base + COL.WALK_START,
          end: base + COL.WALK_START + COL.WALK_FRAMES - 1,
        }),
        frameRate: GAMEPLAY.player.walkFrameRate,
        repeat: -1,
      });
    }
  });
}

/** Register every global animation once (called from PreloadScene). */
export function createAnimations(scene) {
  CHARACTER_SHEETS.forEach(({ key }) => createCharacterAnimations(scene, key));

  const simple = [
    { key: 'fountain:flow', sheet: 'fountain', frames: [0, 1], frameRate: 3 },
    { key: 'butterfly:flap', sheet: 'butterfly', frames: [0, 1], frameRate: 8 },
  ];
  for (const def of simple) {
    if (scene.anims.exists(def.key)) continue;
    scene.anims.create({
      key: def.key,
      frames: def.frames.map((frame) => ({ key: def.sheet, frame })),
      frameRate: def.frameRate,
      repeat: -1,
    });
  }

  // Flower sway: one animation per colour row (2 frames each).
  for (let row = 0; row < 4; row++) {
    const key = `flowers:sway:${row}`;
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: [
        { key: 'flowers', frame: row * 2, duration: 900 },
        { key: 'flowers', frame: row * 2 + 1, duration: 700 },
      ],
      repeat: -1,
    });
  }
}
