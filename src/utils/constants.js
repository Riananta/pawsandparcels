// Global, rarely-changing constants. Tunable gameplay values live in config/gameConfig.js.

export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 360;
export const TILE_SIZE = 16;

export const SCENES = Object.freeze({
  BOOT: 'BootScene',
  PRELOAD: 'PreloadScene',
  MAIN_MENU: 'MainMenuScene',
  GAME: 'GameScene',
  HUD: 'HUDScene',
  PAUSE: 'PauseScene',
  DIALOGUE: 'DialogueScene',
  STAMPING: 'StampingScene',
  JOURNAL: 'JournalScene',
  MAP: 'MapScene',
});

export const DIRECTIONS = Object.freeze(['down', 'up', 'left', 'right']);

/** Unit vectors for each facing direction. */
export const DIRECTION_VECTORS = Object.freeze({
  down: { x: 0, y: 1 },
  up: { x: 0, y: -1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
});

/** Draw order. World objects use their y coordinate (0..mapHeight) as depth. */
export const DEPTH = Object.freeze({
  GROUND: -100,
  GROUND_DECOR: -50,
  SHADOW: -10,
  WORLD_OVERLAY: 5000,
  PROMPT: 6000,
});

export const FONT_KEY = 'paws-pixel';

/** Cozy UI palette (numbers for Phaser tints / fills). */
export const UI_COLORS = Object.freeze({
  ink: 0x4a3428,
  inkSoft: 0x7a5a44,
  cream: 0xfbf3e3,
  muted: 0xa48a72,
  gold: 0xc98a1e,
  pink: 0xe0607e,
  white: 0xffffff,
  shadow: 0x2a1f18,
});

export const STORAGE_KEYS = Object.freeze({
  SAVE: 'paws-and-parcels.save',
  SAVE_BACKUP: 'paws-and-parcels.save.corrupted',
  SETTINGS: 'paws-and-parcels.settings',
});
