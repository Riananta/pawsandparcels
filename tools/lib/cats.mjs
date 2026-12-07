// Procedural PLACEHOLDER cat sprites (32x32 frames).
// Sheet layout (shared by the player and every NPC):
//   rows:    0 = down, 1 = up, 2 = left, 3 = right
//   columns: 0 = idle, 1 = idle (breath), 2 = blink, 3..6 = walk cycle
// Replace the generated PNGs with hand-drawn sheets of the same layout to upgrade the art.
//
// Each cat is described by colours plus a few traits:
//   build:     'thin' | 'normal' | 'fat'
//   hair:      'short' | 'long'
//   stripes:   tabby stripes on/off
//   tuxedo:    white chest, muzzle and paws (bicolour cats)
//   eyes:      'normal' | 'sleepy' (half-closed) | 'fierce' (angled brows) | 'shy' (blush)
//   accessory: 'bell' (collar + bell) | 'scarf' | 'sheriff' (hat + star badge) | 'none'

import { Raster, hex, inEllipse } from './raster.mjs';

export const CAT_FRAME = 32;
export const CAT_COLUMNS = 7;
export const CAT_DIRECTIONS = ['down', 'up', 'left', 'right'];

function palette(def) {
  const p = {};
  for (const [k, v] of Object.entries(def)) p[k] = typeof v === 'string' && v.startsWith('#') ? hex(v) : v;
  return p;
}

const HAT = { brim: hex('#8a5a3a'), crown: hex('#a06c48'), band: hex('#4a2f22'), light: hex('#c08a5e') };
const STAR = { gold: hex('#f3cb4f'), dark: hex('#b98a1e') };

/** Jumbo: fluffy brown-grey tabby, yellow-green eyes, pink collar with a bell. */
export const JUMBO = palette({
  fur: '#86694f', furLight: '#a88b6d', furShade: '#6a523f', furDark: '#43322a',
  cream: '#dcc6a3', earInner: '#e3a1a0', nose: '#e1878f', mouth: '#5b4034',
  eye: '#b8cf43', eyeDark: '#76921f', pupil: '#1e1915', shine: '#fffaf0',
  collar: '#e0607e', collarDark: '#b1455f', bell: '#f3cb4f', bellDark: '#b98a1e',
  whisker: '#f2e8d6', outline: '#2c211b',
  build: 'normal', hair: 'long', stripes: true, tuxedo: false, eyes: 'normal', accessory: 'bell',
});

export const NPC_PALETTES = {
  // Putih: pure white, short hair, slim. Shy and kind.
  putih: palette({
    fur: '#f6f2ea', furLight: '#ffffff', furShade: '#e2dace', furDark: '#d3c9ba',
    cream: '#ffffff', earInner: '#f2aeb1', nose: '#ee9aa3', mouth: '#9a7a6a',
    eye: '#7ab8e6', eyeDark: '#4580b0', pupil: '#1e1915', shine: '#ffffff',
    collar: '#f2aeb1', collarDark: '#d98a93', bell: '#f2aeb1', bellDark: '#d98a93',
    blush: '#f7b8c0', whisker: '#c9bfb2', outline: '#5a4a44',
    build: 'thin', hair: 'short', stripes: false, tuxedo: false, eyes: 'shy', accessory: 'none',
  }),
  // Oyeng: mostly orange with a little white, short hair, chubby. Lazy but kind.
  oyeng: palette({
    fur: '#e2903f', furLight: '#f2b066', furShade: '#c57430', furDark: '#a85e26',
    cream: '#fbf3e6', earInner: '#efa59a', nose: '#e2848a', mouth: '#7a4a32',
    eye: '#c9c64a', eyeDark: '#8a8a24', pupil: '#1e1915', shine: '#fffaf0',
    collar: '#e2903f', collarDark: '#c57430', bell: '#e2903f', bellDark: '#c57430',
    whisker: '#fff6e6', outline: '#3a2418',
    build: 'fat', hair: 'short', stripes: true, tuxedo: true, eyes: 'sleepy', accessory: 'none',
  }),
  // Cireng: coloured like Jumbo, but short hair and slim. Nonchalant but kind.
  cireng: palette({
    fur: '#86694f', furLight: '#a88b6d', furShade: '#6a523f', furDark: '#43322a',
    cream: '#dcc6a3', earInner: '#e3a1a0', nose: '#d9858c', mouth: '#5b4034',
    eye: '#b8cf43', eyeDark: '#76921f', pupil: '#1e1915', shine: '#fffaf0',
    collar: '#6f9a58', collarDark: '#4f7a3e', bell: '#6f9a58', bellDark: '#4f7a3e',
    whisker: '#f2e8d6', outline: '#2c211b',
    build: 'thin', hair: 'short', stripes: true, tuxedo: false, eyes: 'sleepy', accessory: 'scarf',
  }),
  // Zolo: black-and-white (mostly black), long hair, slim. Fierce and brave.
  zolo: palette({
    fur: '#2f2b2e', furLight: '#48434a', furShade: '#242124', furDark: '#1b191c',
    cream: '#f4f0ea', earInner: '#b9858a', nose: '#c97a85', mouth: '#1b191c',
    eye: '#f0c43c', eyeDark: '#b88a1a', pupil: '#120f10', shine: '#ffffff',
    collar: '#c9453c', collarDark: '#962f29', bell: '#c9453c', bellDark: '#962f29',
    whisker: '#e8e4de', outline: '#0f0d0e',
    build: 'thin', hair: 'long', stripes: false, tuxedo: true, eyes: 'fierce', accessory: 'scarf',
  }),
  // Sherif: same coat as Zolo, but wears the sheriff's hat and star badge.
  sherif: palette({
    fur: '#2f2b2e', furLight: '#48434a', furShade: '#242124', furDark: '#1b191c',
    cream: '#f4f0ea', earInner: '#b9858a', nose: '#c97a85', mouth: '#1b191c',
    eye: '#9fd36a', eyeDark: '#5f9a35', pupil: '#120f10', shine: '#ffffff',
    collar: '#2f2b2e', collarDark: '#1b191c', bell: '#2f2b2e', bellDark: '#1b191c',
    whisker: '#e8e4de', outline: '#0f0d0e',
    build: 'thin', hair: 'long', stripes: false, tuxedo: true, eyes: 'normal', accessory: 'sheriff',
  }),
};

// Frame parameters: body bob, head bob, paw lift (A/B), tail sway, leg phase, blink.
const FRAMES = [
  { bob: 0, head: 0, legA: 0, legB: 0, tail: 0, phase: 0, blink: false }, // idle
  { bob: 0, head: 1, legA: 0, legB: 0, tail: 1, phase: 0, blink: false }, // idle breath
  { bob: 0, head: 0, legA: 0, legB: 0, tail: 0, phase: 0, blink: true }, // blink
  { bob: 0, head: 0, legA: 1, legB: 0, tail: -1, phase: 1, blink: false }, // walk 1
  { bob: -1, head: -1, legA: 0, legB: 0, tail: 0, phase: 0, blink: false }, // walk 2 (passing)
  { bob: 0, head: 0, legA: 0, legB: 1, tail: 1, phase: -1, blink: false }, // walk 3
  { bob: -1, head: -1, legA: 0, legB: 0, tail: 0, phase: 0, blink: false }, // walk 4 (passing)
];

/** Body proportions derived from a cat's build and hair length. */
function shapeOf(pal) {
  const build = pal.build ?? 'normal';
  const long = pal.hair === 'long';
  return {
    bodyRx: { thin: 6.4, normal: 7.5, fat: 9.6 }[build],
    bodyRy: { thin: 5.6, normal: 6, fat: 6.7 }[build],
    sideRx: { thin: 7.6, normal: 8.5, fat: 9.8 }[build],
    sideRy: { thin: 4.4, normal: 5, fat: 6 }[build],
    pawX: { thin: 13, normal: 12.5, fat: 11.5 }[build],
    headRx: build === 'thin' ? 8.1 : 8.6,
    headRy: build === 'thin' ? 6.5 : 6.8,
    fluff: long ? 0.55 : 0.12,
    tailR: long ? 2.7 : 1.8,
    tufts: long,
  };
}

function drawTail(p, pal, shape, points, seedBase) {
  const tail = new Raster(32, 32);
  points.forEach(([x, y], i) => tail.ellipse(x, y, shape.tailR, shape.tailR * 0.96, pal.fur, shape.tufts ? 0.6 : 0.1, seedBase + i));
  if (pal.stripes) tail.recolor((x, y) => ((x + y) % 4 === 0 ? pal.furDark : null));
  const [tx, ty] = points[points.length - 1];
  const tipColour = pal.tuxedo && pal.fur[0] < 80 ? null : pal.furLight; // dark cats keep a dark tail
  if (tipColour) tail.recolor((x, y) => (inEllipse(x, y, tx - 0.5, ty - 1, 1.5, 1.3) ? tipColour : null));
  p.blit(tail, 0, 0);
}

function drawCollar(p, pal, x0, x1, y, knotX) {
  if (pal.accessory === 'none' || pal.accessory === 'sheriff') return;
  const rows = pal.accessory === 'scarf' ? 3 : 2;
  for (let r = 0; r < rows; r++) {
    for (let x = x0; x <= x1; x++) {
      if (p.opaque(x, y + r)) p.set(x, y + r, r === rows - 1 ? pal.collarDark : pal.collar);
    }
  }
  if (knotX == null) return;
  if (pal.accessory === 'bell') {
    p.rect(knotX, y + 2, 2, 1, pal.bell);
    p.set(knotX, y + 2, pal.shine);
    p.rect(knotX, y + 3, 2, 1, pal.bellDark);
  } else {
    p.rect(knotX, y + 3, 2, 2, pal.collar);
    p.set(knotX - 1, y + 4, pal.collarDark);
    p.set(knotX + 2, y + 4, pal.collarDark);
  }
}

function drawStar(p, x, y) {
  p.set(x + 1, y, STAR.gold);
  p.rect(x, y + 1, 3, 1, STAR.gold);
  p.set(x, y + 2, STAR.dark);
  p.set(x + 2, y + 2, STAR.dark);
  p.set(x + 1, y + 1, hex('#fff3c4'));
}

/** Sheriff hat, seen from the front/back (centred on x = 16). */
function drawHatFront(p, hy) {
  p.rect(6, 5 + hy, 20, 2, HAT.brim);
  p.rect(6, 5 + hy, 20, 1, HAT.light);
  p.rect(10, 1 + hy, 12, 4, HAT.crown);
  p.rect(10, 1 + hy, 12, 1, HAT.light);
  p.rect(15, 1 + hy, 2, 1, HAT.brim); // crease
  p.rect(10, 4 + hy, 12, 1, HAT.band);
}

function drawHatSide(p, hy) {
  p.rect(2, 5 + hy, 17, 2, HAT.brim);
  p.rect(2, 5 + hy, 17, 1, HAT.light);
  p.rect(6, 1 + hy, 10, 4, HAT.crown);
  p.rect(6, 1 + hy, 10, 1, HAT.light);
  p.rect(6, 4 + hy, 10, 1, HAT.band);
}

/** Eyes for the front view. Left eye spans x 10..12; the right one is mirrored. */
function drawFrontEyes(p, pal, hy, blink) {
  if (blink) {
    for (let x = 10; x <= 12; x++) p.sym(x, 13 + hy, pal.pupil);
    return;
  }
  for (let x = 10; x <= 12; x++) {
    p.sym(x, 11 + hy, pal.eye);
    p.sym(x, 12 + hy, pal.eye);
    p.sym(x, 13 + hy, pal.eyeDark);
  }
  for (let y = 11; y <= 13; y++) p.sym(11, y + hy, pal.pupil);
  p.sym(10, 11 + hy, pal.shine);
  for (let x = 10; x <= 12; x++) p.sym(x, 10 + hy, pal.furDark);

  if (pal.eyes === 'sleepy') {
    // heavy lids: top half of the eye covered
    for (let x = 10; x <= 12; x++) p.sym(x, 11 + hy, pal.furDark);
    p.sym(10, 12 + hy, pal.shine);
  } else if (pal.eyes === 'fierce') {
    // brows slanting down towards the nose
    p.sym(10, 10 + hy, pal.fur);
    p.sym(10, 11 + hy, pal.furDark);
    p.sym(11, 10 + hy, pal.furDark);
    p.sym(12, 10 + hy, pal.furDark);
    p.sym(12, 11 + hy, pal.furDark);
    p.sym(13, 11 + hy, pal.furDark);
    p.sym(11, 12 + hy, pal.shine);
    p.sym(11, 11 + hy, pal.furDark);
  } else if (pal.eyes === 'shy') {
    p.sym(9, 15 + hy, pal.blush);
    p.sym(10, 15 + hy, pal.blush);
  }
}

function drawSideEye(p, pal, hy, blink) {
  if (blink) {
    for (let x = 5; x <= 7; x++) p.set(x, 13 + hy, pal.pupil);
    return;
  }
  for (let x = 5; x <= 7; x++) {
    p.set(x, 11 + hy, pal.eye);
    p.set(x, 12 + hy, pal.eye);
    p.set(x, 13 + hy, pal.eyeDark);
    p.set(x, 10 + hy, pal.furDark);
  }
  for (let y = 11; y <= 13; y++) p.set(5, y + hy, pal.pupil);
  p.set(6, 11 + hy, pal.shine);
  if (pal.eyes === 'sleepy') {
    for (let x = 5; x <= 7; x++) p.set(x, 11 + hy, pal.furDark);
    p.set(6, 12 + hy, pal.shine);
  } else if (pal.eyes === 'fierce') {
    p.set(4, 10 + hy, pal.furDark);
    p.set(7, 11 + hy, pal.furDark);
    p.set(8, 11 + hy, pal.furDark);
  } else if (pal.eyes === 'shy') {
    p.set(7, 15 + hy, pal.blush);
    p.set(8, 15 + hy, pal.blush);
  }
}

function catDown(pal, f) {
  const s = shapeOf(pal);
  const p = new Raster(32, 32);
  const by = f.bob;
  const hy = f.head + f.bob;
  const t = f.tail;
  const tx0 = 16 + s.bodyRx - 2;
  drawTail(p, pal, s, [[tx0, 26 + by], [tx0 + 3, 24 + by], [tx0 + 4.5, 21 + by], [tx0 + 5 + t * 0.5, 18 + by], [tx0 + 5 + t, 15 + by]], 11);

  // body
  p.ellipse(16, 23 + by, s.bodyRx, s.bodyRy, pal.fur, s.fluff * 0.7, 3);
  p.recolor((x, y) => {
    if (!inEllipse(x, y, 16, 23 + by, s.bodyRx, s.bodyRy)) return null;
    if (y >= 26 + by) return pal.furShade;
    if (pal.stripes && Math.abs(x - 15.5) >= 4 && (y + Math.abs(Math.floor(x - 15.5))) % 4 === 0) return pal.furDark;
    return null;
  });
  const chestRx = pal.tuxedo ? 3.8 : 3;
  p.ellipse(16, 23.5 + by, chestRx, 4.2, pal.cream, 0.3, 5);
  if (s.tufts) for (const [x, y] of [[13, 20], [14, 21], [15, 21]]) p.sym(x, y + by, pal.cream);
  // front paws
  const pawColour = pal.tuxedo || pal.stripes ? pal.cream : pal.furLight;
  p.ellipse(s.pawX, 29.2 - f.legA, 2.3, 1.6, pawColour);
  p.ellipse(32 - s.pawX, 29.2 - f.legB, 2.3, 1.6, pawColour);

  // head
  p.ellipse(16, 13 + hy, s.headRx, s.headRy, pal.fur, s.fluff * 0.8, 7);
  p.recolor((x, y) => (inEllipse(x, y, 16, 13 + hy, s.headRx, s.headRy) && y <= 8 + hy ? pal.furLight : null));
  if (s.tufts) for (const [x, y] of [[7, 15], [6, 16], [7, 16], [7, 17], [8, 18]]) p.sym(x, y + hy, pal.fur);
  // ears
  p.poly([[8, 11 + hy], [9.5, 2.5 + hy], [15, 7 + hy]], pal.fur);
  p.poly([[24, 11 + hy], [22.5, 2.5 + hy], [17, 7 + hy]], pal.fur);
  p.poly([[9.6, 9 + hy], [10.3, 4.6 + hy], [13.6, 7.6 + hy]], pal.earInner);
  p.poly([[22.4, 9 + hy], [21.7, 4.6 + hy], [18.4, 7.6 + hy]], pal.earInner);
  if (pal.stripes) {
    for (let y = 7; y <= 9; y++) p.sym(15, y + hy, pal.furDark);
    for (let y = 8; y <= 9; y++) p.sym(13, y + hy, pal.furDark);
    p.sym(11, 9 + hy, pal.furDark);
    p.sym(8, 13 + hy, pal.furDark); p.sym(9, 13 + hy, pal.furDark);
    p.sym(8, 15 + hy, pal.furDark);
  }
  if (pal.tuxedo) {
    // white blaze down the nose
    for (let y = 9; y <= 14; y++) p.sym(15, y + hy, pal.cream);
  }
  drawFrontEyes(p, pal, hy, f.blink);
  // muzzle, nose, mouth
  p.ellipse(16, 16.6 + hy, pal.tuxedo ? 3.8 : 3, 2, pal.cream);
  p.sym(15, 15 + hy, pal.nose);
  p.sym(15, 16 + hy, pal.mouth);
  p.sym(14, 17 + hy, pal.mouth);

  drawCollar(p, pal, 9, 22, 19 + by, 15);
  if (pal.accessory === 'sheriff') {
    drawStar(p, 18, 22 + by);
    drawHatFront(p, hy);
  }
  p.outline(pal.outline);
  p.sym(4, 15 + hy, pal.whisker); p.sym(5, 15 + hy, pal.whisker);
  p.sym(4, 17 + hy, pal.whisker); p.sym(5, 17 + hy, pal.whisker);
  return p;
}

function catUp(pal, f) {
  const s = shapeOf(pal);
  const p = new Raster(32, 32);
  const by = f.bob;
  const hy = f.head + f.bob;
  const t = f.tail;
  const pawColour = pal.tuxedo ? pal.cream : pal.furShade;
  p.ellipse(s.pawX, 29.3 - f.legA, 2.1, 1.3, pawColour);
  p.ellipse(32 - s.pawX, 29.3 - f.legB, 2.1, 1.3, pawColour);
  p.ellipse(16, 23 + by, s.bodyRx, s.bodyRy, pal.fur, s.fluff * 0.7, 3);
  p.recolor((x, y) => {
    if (!inEllipse(x, y, 16, 23 + by, s.bodyRx, s.bodyRy)) return null;
    if (pal.stripes && (y + Math.floor(Math.abs(x - 15.5) / 2)) % 3 === 0) return pal.furDark;
    if (y >= 27 + by) return pal.furShade;
    return null;
  });
  p.ellipse(16, 13 + hy, s.headRx, s.headRy, pal.fur, s.fluff * 0.8, 7);
  if (s.tufts) for (const [x, y] of [[7, 15], [6, 16], [7, 16], [7, 17]]) p.sym(x, y + hy, pal.fur);
  p.recolor((x, y) => (inEllipse(x, y, 16, 13 + hy, s.headRx, s.headRy) && y <= 8 + hy ? pal.furLight : null));
  p.poly([[8, 11 + hy], [9.5, 2.5 + hy], [15, 7 + hy]], pal.fur);
  p.poly([[24, 11 + hy], [22.5, 2.5 + hy], [17, 7 + hy]], pal.fur);
  p.poly([[9.6, 9 + hy], [10.3, 4.6 + hy], [13.6, 7.6 + hy]], pal.furShade);
  p.poly([[22.4, 9 + hy], [21.7, 4.6 + hy], [18.4, 7.6 + hy]], pal.furShade);
  if (pal.stripes) {
    for (let y = 7; y <= 9; y++) p.sym(15, y + hy, pal.furDark);
    for (let y = 8; y <= 11; y++) p.sym(13, y + hy, pal.furDark);
    for (let y = 10; y <= 12; y++) p.sym(11, y + hy, pal.furDark);
    for (let y = 12; y <= 15; y++) p.sym(15, y + hy, pal.furShade);
  }
  drawCollar(p, pal, 9, 22, 19 + by, null);
  const tx0 = 16 + s.bodyRx - 4;
  drawTail(p, pal, s, [[tx0, 28 + by], [tx0 + 3.5, 27 + by], [tx0 + 6, 24.5 + by], [tx0 + 7 + t * 0.5, 21 + by], [tx0 + 6.5 + t, 17.5 + by]], 21);
  if (pal.accessory === 'sheriff') drawHatFront(p, hy);
  p.outline(pal.outline);
  return p;
}

function catLeft(pal, f) {
  const s = shapeOf(pal);
  const p = new Raster(32, 32);
  const by = f.bob;
  const hy = f.head + f.bob;
  const t = f.tail;
  const ph = f.phase;
  const rearX = 18 + s.sideRx - 2.5;
  drawTail(p, pal, s, [[rearX, 23 + by], [rearX + 2.5, 21 + by], [rearX + 4, 18 + by], [rearX + 4.5 + t * 0.5, 15 + by], [rearX + 4 + t, 12 + by]], 31);
  const legTop = 23 + Math.round(s.sideRy * 0.4);
  const paw = pal.tuxedo || pal.stripes ? pal.cream : pal.furLight;
  const leg = (x, lift, c, pawC) => {
    p.rect(x, legTop - lift, 2, 29 - legTop, c);
    p.rect(x, 29 - lift, 2, 1, pawC);
  };
  const frontX = 18 - s.sideRx + 3;
  const backX = 18 + s.sideRx - 4;
  leg(frontX + 2 - ph, ph < 0 ? 1 : 0, pal.furShade, pal.furShade);
  leg(backX - 2 + ph, ph > 0 ? 1 : 0, pal.furShade, pal.furShade);
  p.ellipse(18, 23 + by, s.sideRx, s.sideRy, pal.fur, s.fluff * 0.7, 41);
  p.recolor((x, y) => {
    if (!inEllipse(x, y, 18, 23 + by, s.sideRx, s.sideRy)) return null;
    if (y >= 23 + by + s.sideRy - 2) return pal.furShade;
    if (pal.stripes && x >= 14 && x % 4 === 0 && y <= 25 + by) return pal.furDark;
    return null;
  });
  p.ellipse(17, 23 + by + s.sideRy - 1.6, pal.tuxedo ? 5.5 : 4, 1.3, pal.cream);
  if (pal.tuxedo) p.ellipse(12, 22 + by, 2.5, 3, pal.cream);
  leg(frontX + ph, ph > 0 ? 1 : 0, pal.fur, paw);
  leg(backX - ph, ph < 0 ? 1 : 0, pal.fur, paw);
  // head
  p.ellipse(10.5, 14 + hy, s.headRx - 1.5, s.headRy - 0.4, pal.fur, s.fluff * 0.8, 47);
  if (s.tufts) { p.set(16, 15 + hy, pal.fur); p.set(17, 16 + hy, pal.fur); p.set(16, 17 + hy, pal.fur); }
  p.recolor((x, y) => (inEllipse(x, y, 10.5, 14 + hy, s.headRx - 1.5, s.headRy - 0.4) && y <= 9 + hy ? pal.furLight : null));
  p.poly([[12, 9 + hy], [14.5, 2.5 + hy], [17.5, 9 + hy]], pal.furShade);
  p.poly([[5, 9 + hy], [6.5, 2.5 + hy], [11, 7.5 + hy]], pal.fur);
  p.poly([[6.3, 8 + hy], [7, 4.8 + hy], [9.6, 7.4 + hy]], pal.earInner);
  if (pal.stripes) {
    for (const [x, y] of [[9, 8], [9, 9], [11, 8], [11, 9], [13, 9], [13, 10], [12, 14], [13, 14], [12, 16]]) p.set(x, y + hy, pal.furDark);
  }
  drawSideEye(p, pal, hy, f.blink);
  p.ellipse(5, 16.5 + hy, pal.tuxedo ? 3.2 : 2.6, 1.8, pal.cream);
  p.set(3, 15 + hy, pal.nose);
  p.set(4, 17 + hy, pal.mouth);
  drawCollar(p, pal, 6, 15, 19 + by, 7);
  if (pal.accessory === 'sheriff') {
    drawStar(p, 9, 21 + by);
    drawHatSide(p, hy);
  }
  p.outline(pal.outline);
  p.set(0, 15 + hy, pal.whisker); p.set(1, 15 + hy, pal.whisker);
  p.set(0, 17 + hy, pal.whisker); p.set(1, 17 + hy, pal.whisker);
  return p;
}

/** Build a full 7x4 sheet for a palette. */
export function buildCatSheet(pal) {
  const sheet = new Raster(CAT_FRAME * CAT_COLUMNS, CAT_FRAME * CAT_DIRECTIONS.length);
  FRAMES.forEach((frame, col) => {
    sheet.blit(catDown(pal, frame), col * CAT_FRAME, 0);
    sheet.blit(catUp(pal, frame), col * CAT_FRAME, CAT_FRAME);
    const left = catLeft(pal, frame);
    sheet.blit(left, col * CAT_FRAME, CAT_FRAME * 2);
    sheet.blit(left, col * CAT_FRAME, CAT_FRAME * 3, true);
  });
  return sheet;
}

/** Scale a raster up with nearest-neighbour sampling (used for app icons and previews). */
export function upscale(src, factor) {
  const out = new Raster(src.w * factor, src.h * factor);
  for (let y = 0; y < out.h; y++) {
    for (let x = 0; x < out.w; x++) {
      const i = (Math.floor(y / factor) * src.w + Math.floor(x / factor)) * 4;
      if (src.px[i + 3]) out.set(x, y, [src.px[i], src.px[i + 1], src.px[i + 2], src.px[i + 3]]);
    }
  }
  return out;
}

/** Single front-facing idle frame (for icons / portraits). */
export function catPortrait(pal) {
  return catDown(pal, FRAMES[0]);
}
