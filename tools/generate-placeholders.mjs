// Generates every PLACEHOLDER asset the game loads into public/assets and public/fonts.
// Run with:  npm run assets:placeholders
//
// These are programmer-art stand-ins that keep correct dimensions, transparency,
// frame layout and anchor points. Swap any file for final art with the same
// layout (see ASSET_GUIDE.md) and the game picks it up with no code changes.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildFont } from './lib/font.mjs';
import { JUMBO, NPC_PALETTES, buildCatSheet, catPortrait, upscale } from './lib/cats.mjs';
import { Raster, hex } from './lib/raster.mjs';
import * as world from './lib/world.mjs';
import * as ui from './lib/ui.mjs';
import * as interior from './lib/interior.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');

function write(relPath, data) {
  const full = join(PUBLIC, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, data);
  console.log('  wrote', relPath);
}

const png = (relPath, raster) => write(relPath, raster.toPNG());

console.log('Generating placeholder assets...');

// Font
const font = buildFont('PawsPixel', 'paws-pixel.png');
png('fonts/paws-pixel.png', font.raster);
write('fonts/paws-pixel.xml', font.xml);

// Characters
png('assets/characters/player/jumbo.png', buildCatSheet(JUMBO));
for (const [id, pal] of Object.entries(NPC_PALETTES)) png(`assets/characters/npcs/${id}.png`, buildCatSheet(pal));

// Environment
png('assets/environments/tilesets/village-ground.png', world.buildTileset());
png('assets/environments/decorations/tree-oak.png', world.buildTree('oak'));
png('assets/environments/decorations/tree-round.png', world.buildTree('round'));
png('assets/environments/decorations/tree-blossom.png', world.buildTree('blossom'));
png('assets/environments/decorations/bush.png', world.buildBush(false));
png('assets/environments/decorations/bush-flowers.png', world.buildBush(true));
png('assets/environments/decorations/flowers.png', world.buildFlowers());
png('assets/environments/decorations/rock.png', world.buildRock());
png('assets/environments/decorations/reeds.png', world.buildReeds());
png('assets/environments/decorations/lily-pad.png', world.buildLilyPad());
png('assets/environments/buildings/post-office.png', world.buildPostOffice());
png('assets/environments/buildings/house-blue.png', world.buildHouse('#5f84b8', '#4a6a96', '#7d9fcb', '#f1e3c6'));
png('assets/environments/buildings/house-green.png', world.buildHouse('#6f9a58', '#577d44', '#8cb472', '#f3e6cf'));
png('assets/environments/buildings/house-plum.png', world.buildHouse('#9a6a8f', '#7c5273', '#b487a9', '#f3dcd2'));
png('assets/environments/buildings/house-teal.png', world.buildHouse('#4f9590', '#3d7672', '#6fb0aa', '#efe6d2'));

// Objects
png('assets/objects/fence.png', world.buildFence());
png('assets/objects/bench.png', world.buildBench());
png('assets/objects/sign.png', world.buildSign());
png('assets/objects/lamp.png', world.buildLamp());
png('assets/objects/mailbox.png', world.buildMailbox());
png('assets/objects/fountain.png', world.buildFountain());

// UI
png('assets/ui/panel.png', ui.buildPanel());
png('assets/ui/panel-dark.png', ui.buildPanel('#8a5f42', '#3d281c', '#6a4630', '#a47656'));
png('assets/ui/key-e.png', ui.buildKeyIcon('E'));
png('assets/ui/coin.png', ui.buildCoin());
png('assets/ui/paw-cursor.png', ui.buildPawCursor());
png('assets/ui/arrow-down.png', ui.buildArrowDown());
png('assets/ui/touch-joystick-base.png', ui.buildJoystickBase());
png('assets/ui/touch-joystick-knob.png', ui.buildJoystickKnob());
png('assets/ui/touch-action.png', ui.buildActionButton());
png('assets/ui/touch-pause.png', ui.buildPauseButton());
png('assets/ui/key-tap.png', ui.buildTapIcon());

// Effects
png('assets/effects/shadow.png', ui.buildShadow());
png('assets/effects/butterfly.png', ui.buildButterfly());
png('assets/effects/sparkle.png', ui.buildSparkle());
png('assets/effects/leaf.png', ui.buildLeaf());
png('assets/effects/dust.png', ui.buildDust());

// Post office interior
png('assets/objects/counter.png', interior.buildCounter());
png('assets/objects/stamp-desk.png', interior.buildStampDesk());
png('assets/objects/mail-shelf.png', interior.buildMailShelf());
png('assets/objects/cat-bed.png', interior.buildCatBed());
png('assets/objects/rug.png', interior.buildRug());
png('assets/objects/plant.png', interior.buildPlant());
png('assets/objects/table.png', interior.buildTable());
png('assets/objects/bookshelf.png', interior.buildBookshelf());
png('assets/objects/mail-sack.png', interior.buildMailSack());

// Stamping close-up (Mode C)
png('assets/stamping/desk-closeup.png', interior.buildDeskBackground());
png('assets/stamping/postcard.png', interior.buildPostcard());
png('assets/stamping/pawprint-stamp.png', interior.buildPawprintStamp());
png('assets/stamping/paw.png', interior.buildBigPaw(false));
png('assets/stamping/paw-inked.png', interior.buildBigPaw(true));
png('assets/stamping/ink-pad.png', interior.buildBigInkPad());

// Delivery / journal UI
png('assets/ui/marker.png', interior.buildMarker());
png('assets/ui/bubble-mail.png', interior.buildBubble('!'));
png('assets/ui/postcard-icon.png', interior.buildPostcardIcon(false));
png('assets/ui/postcard-icon-stamped.png', interior.buildPostcardIcon(true));
png('assets/ui/hearts.png', interior.buildHearts());
png('assets/ui/touch-bag.png', interior.buildTouchIcon('bag'));
png('assets/ui/touch-map.png', interior.buildTouchIcon('map'));

// Dialogue portraits (Mode B): the front idle frame at 3x. Final art: 96x96 expressive busts.
png('assets/characters/portraits/jumbo.png', upscale(catPortrait(JUMBO), 3));
for (const [id, pal] of Object.entries(NPC_PALETTES)) png(`assets/characters/portraits/${id}.png`, upscale(catPortrait(pal), 3));

// App icons (PWA / home screen): Jumbo on a cream background, full-bleed so they work as maskable icons.
function appIcon(size, scale) {
  const icon = new Raster(size, size);
  icon.rect(0, 0, size, size, hex('#f6e9cf'));
  const r = size * 0.42;
  icon.ellipse(size / 2, size / 2, r, r, hex('#f2c9cf'));
  const jumbo = upscale(catPortrait(JUMBO), scale);
  icon.blit(jumbo, Math.round((size - jumbo.w) / 2), Math.round((size - jumbo.h) / 2 + size * 0.02));
  return icon;
}
png('icons/icon-192.png', appIcon(192, 5));
png('icons/icon-512.png', appIcon(512, 13));
png('icons/apple-touch-icon.png', appIcon(180, 5));

console.log('Done.');
