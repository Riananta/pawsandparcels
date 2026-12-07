// Single source of truth for every file the game loads.
// All art listed here is currently PLACEHOLDER art from tools/generate-placeholders.mjs.
// To replace an asset, overwrite the PNG with one that keeps the same size / frame layout.

import { FONT_KEY } from '../utils/constants.js';

const CAT_SHEET = { frameWidth: 32, frameHeight: 32 };

export const CHARACTER_SHEETS = [
  { key: 'jumbo', url: 'assets/characters/player/jumbo.png', ...CAT_SHEET },
  { key: 'npc-putih', url: 'assets/characters/npcs/putih.png', ...CAT_SHEET },
  { key: 'npc-oyeng', url: 'assets/characters/npcs/oyeng.png', ...CAT_SHEET },
  { key: 'npc-cireng', url: 'assets/characters/npcs/cireng.png', ...CAT_SHEET },
  { key: 'npc-zolo', url: 'assets/characters/npcs/zolo.png', ...CAT_SHEET },
  { key: 'npc-sherif', url: 'assets/characters/npcs/sherif.png', ...CAT_SHEET },
];

export const SPRITESHEETS = [
  ...CHARACTER_SHEETS,
  { key: 'tiles-village', url: 'assets/environments/tilesets/village-ground.png', frameWidth: 16, frameHeight: 16 },
  { key: 'flowers', url: 'assets/environments/decorations/flowers.png', frameWidth: 16, frameHeight: 16 },
  { key: 'fence', url: 'assets/objects/fence.png', frameWidth: 16, frameHeight: 16 },
  { key: 'fountain', url: 'assets/objects/fountain.png', frameWidth: 48, frameHeight: 40 },
  { key: 'butterfly', url: 'assets/effects/butterfly.png', frameWidth: 8, frameHeight: 8 },
  { key: 'leaf', url: 'assets/effects/leaf.png', frameWidth: 4, frameHeight: 4 },
  { key: 'ui-hearts', url: 'assets/ui/hearts.png', frameWidth: 7, frameHeight: 6 },
];

export const IMAGES = [
  { key: 'tree-oak', url: 'assets/environments/decorations/tree-oak.png' },
  { key: 'tree-round', url: 'assets/environments/decorations/tree-round.png' },
  { key: 'tree-blossom', url: 'assets/environments/decorations/tree-blossom.png' },
  { key: 'bush', url: 'assets/environments/decorations/bush.png' },
  { key: 'bush-flowers', url: 'assets/environments/decorations/bush-flowers.png' },
  { key: 'rock', url: 'assets/environments/decorations/rock.png' },
  { key: 'reeds', url: 'assets/environments/decorations/reeds.png' },
  { key: 'lily-pad', url: 'assets/environments/decorations/lily-pad.png' },
  { key: 'post-office', url: 'assets/environments/buildings/post-office.png' },
  { key: 'house-blue', url: 'assets/environments/buildings/house-blue.png' },
  { key: 'house-green', url: 'assets/environments/buildings/house-green.png' },
  { key: 'house-plum', url: 'assets/environments/buildings/house-plum.png' },
  { key: 'house-teal', url: 'assets/environments/buildings/house-teal.png' },
  { key: 'bench', url: 'assets/objects/bench.png' },
  { key: 'sign', url: 'assets/objects/sign.png' },
  { key: 'lamp', url: 'assets/objects/lamp.png' },
  { key: 'mailbox', url: 'assets/objects/mailbox.png' },
  { key: 'ui-panel', url: 'assets/ui/panel.png' },
  { key: 'ui-panel-dark', url: 'assets/ui/panel-dark.png' },
  { key: 'ui-key-e', url: 'assets/ui/key-e.png' },
  { key: 'ui-coin', url: 'assets/ui/coin.png' },
  { key: 'ui-paw-cursor', url: 'assets/ui/paw-cursor.png' },
  { key: 'ui-arrow-down', url: 'assets/ui/arrow-down.png' },
  { key: 'ui-key-tap', url: 'assets/ui/key-tap.png' },
  { key: 'ui-touch-joystick-base', url: 'assets/ui/touch-joystick-base.png' },
  { key: 'ui-touch-joystick-knob', url: 'assets/ui/touch-joystick-knob.png' },
  { key: 'ui-touch-action', url: 'assets/ui/touch-action.png' },
  { key: 'ui-touch-pause', url: 'assets/ui/touch-pause.png' },
  // post office interior
  { key: 'counter', url: 'assets/objects/counter.png' },
  { key: 'stamp-desk', url: 'assets/objects/stamp-desk.png' },
  { key: 'mail-shelf', url: 'assets/objects/mail-shelf.png' },
  { key: 'cat-bed', url: 'assets/objects/cat-bed.png' },
  { key: 'rug', url: 'assets/objects/rug.png' },
  { key: 'plant', url: 'assets/objects/plant.png' },
  { key: 'table', url: 'assets/objects/table.png' },
  { key: 'bookshelf', url: 'assets/objects/bookshelf.png' },
  { key: 'mail-sack', url: 'assets/objects/mail-sack.png' },
  // stamping close-up
  { key: 'stamp-bg', url: 'assets/stamping/desk-closeup.png' },
  { key: 'stamp-postcard', url: 'assets/stamping/postcard.png' },
  { key: 'stamp-pawprint', url: 'assets/stamping/pawprint-stamp.png' },
  { key: 'stamp-paw', url: 'assets/stamping/paw.png' },
  { key: 'stamp-paw-inked', url: 'assets/stamping/paw-inked.png' },
  { key: 'stamp-ink-pad', url: 'assets/stamping/ink-pad.png' },
  // delivery + journal UI
  { key: 'ui-marker', url: 'assets/ui/marker.png' },
  { key: 'ui-bubble-mail', url: 'assets/ui/bubble-mail.png' },
  { key: 'ui-postcard', url: 'assets/ui/postcard-icon.png' },
  { key: 'ui-postcard-stamped', url: 'assets/ui/postcard-icon-stamped.png' },
  { key: 'ui-touch-bag', url: 'assets/ui/touch-bag.png' },
  { key: 'ui-touch-map', url: 'assets/ui/touch-map.png' },
  // dialogue portraits (Mode B)
  { key: 'portrait-jumbo', url: 'assets/characters/portraits/jumbo.png' },
  { key: 'portrait-putih', url: 'assets/characters/portraits/putih.png' },
  { key: 'portrait-oyeng', url: 'assets/characters/portraits/oyeng.png' },
  { key: 'portrait-cireng', url: 'assets/characters/portraits/cireng.png' },
  { key: 'portrait-zolo', url: 'assets/characters/portraits/zolo.png' },
  { key: 'portrait-sherif', url: 'assets/characters/portraits/sherif.png' },
  { key: 'fx-shadow', url: 'assets/effects/shadow.png' },
  { key: 'fx-sparkle', url: 'assets/effects/sparkle.png' },
  { key: 'fx-dust', url: 'assets/effects/dust.png' },
];

export const BITMAP_FONTS = [{ key: FONT_KEY, png: 'fonts/paws-pixel.png', xml: 'fonts/paws-pixel.xml' }];

/** Audio is not produced yet. Entries listed in ASSET_GUIDE.md will be added here. */
export const AUDIO = [];
