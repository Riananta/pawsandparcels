// Procedural PLACEHOLDER environment art: ground tiles, nature props, village props, buildings.

import { Raster, hex, hash, inEllipse } from './raster.mjs';
import { drawText, measureText } from './font.mjs';

const C = (s, a) => hex(s, a);

// ------------------------------------------------------------------ ground tiles
// Index order MUST match src/data/tiles.js.
export const TILE_ORDER = [
  'grass_a', 'grass_b', 'grass_c', 'grass_d', 'path_a', 'path_b', 'plaza_a', 'plaza_b',
  'sand_a', 'sand_b', 'water_a', 'water_b', 'water_top_a', 'water_top_b', 'soil', 'grass_tall',
  'floor_a', 'floor_b', 'wall', 'wall_base', 'tile_a', 'tile_b', 'mat', 'void',
];

const GRASS = C('#93b862');
const GRASS_DARK = C('#7ea552');
const GRASS_LIGHT = C('#a9c978');

function grassBase(t, seed) {
  t.rect(0, 0, 16, 16, GRASS);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = hash(x, y, seed);
      if (n < 0.06) t.set(x, y, GRASS_DARK);
      else if (n > 0.95) t.set(x, y, GRASS_LIGHT);
    }
  }
}

function blade(t, x, y, c = GRASS_DARK) {
  t.set(x, y, c); t.set(x, y - 1, c); t.set(x + 1, y - 2, c);
}

function drawTile(name) {
  const t = new Raster(16, 16);
  switch (name) {
    case 'grass_a':
      grassBase(t, 1);
      blade(t, 3, 6); blade(t, 11, 12);
      break;
    case 'grass_b':
      grassBase(t, 2);
      blade(t, 6, 4); blade(t, 13, 9); blade(t, 2, 14);
      break;
    case 'grass_c':
      grassBase(t, 3);
      for (const [x, y, c] of [[4, 5, '#f6efe0'], [11, 10, '#f2c96a'], [7, 13, '#f6efe0']]) {
        t.set(x, y, C(c)); t.set(x - 1, y, C(c)); t.set(x + 1, y, C(c)); t.set(x, y - 1, C(c)); t.set(x, y + 1, C(c));
        t.set(x, y, C('#f2b84b'));
      }
      break;
    case 'grass_d':
      grassBase(t, 4);
      for (const [x, y] of [[5, 6], [10, 11]]) {
        t.set(x, y, GRASS_LIGHT); t.set(x + 1, y, GRASS_LIGHT); t.set(x, y + 1, GRASS_LIGHT); t.set(x + 1, y + 1, GRASS_DARK);
      }
      break;
    case 'grass_tall':
      grassBase(t, 5);
      for (const [x, y] of [[2, 7], [5, 9], [9, 6], [12, 10], [7, 14], [13, 15]]) blade(t, x, y, C('#6e9648'));
      break;
    case 'path_a':
    case 'path_b': {
      const seed = name === 'path_a' ? 10 : 11;
      t.rect(0, 0, 16, 16, C('#dcc293'));
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const n = hash(x, y, seed);
        if (n < 0.08) t.set(x, y, C('#c8aa78'));
        else if (n > 0.93) t.set(x, y, C('#ead6ae'));
      }
      const pebbles = name === 'path_a' ? [[4, 4], [11, 9]] : [[8, 3], [3, 12], [13, 14]];
      for (const [x, y] of pebbles) { t.rect(x, y, 2, 1, C('#b89a6c')); t.set(x, y - 1, C('#efe0c0')); }
      break;
    }
    case 'plaza_a':
    case 'plaza_b': {
      t.rect(0, 0, 16, 16, C('#a89a86'));
      const stones = name === 'plaza_a'
        ? [[0, 0, 7, 7], [8, 0, 8, 7], [0, 8, 9, 8], [10, 8, 6, 8]]
        : [[0, 0, 9, 7], [10, 0, 6, 7], [0, 8, 6, 8], [7, 8, 9, 8]];
      stones.forEach(([x, y, w, h], i) => {
        t.rect(x, y, w - 1, h - 1, C(i % 2 ? '#d3c8b4' : '#cbbfaa'));
        t.rect(x, y, w - 1, 1, C('#e2d9c8'));
        t.set(x + w - 2, y + h - 2, C('#b9ac97'));
      });
      break;
    }
    case 'sand_a':
    case 'sand_b':
      t.rect(0, 0, 16, 16, C('#e9d6a6'));
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const n = hash(x, y, name === 'sand_a' ? 20 : 21);
        if (n < 0.07) t.set(x, y, C('#d8c08c'));
        else if (n > 0.95) t.set(x, y, C('#f6e8c4'));
      }
      break;
    case 'water_a':
    case 'water_b':
    case 'water_top_a':
    case 'water_top_b': {
      const frameB = name.endsWith('_b');
      t.rect(0, 0, 16, 16, C('#6ba6c7'));
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (hash(x, y, 30) < 0.08) t.set(x, y, C('#5f98ba'));
      const ripples = frameB ? [[2, 6], [9, 12], [10, 3]] : [[5, 4], [12, 9], [3, 13]];
      for (const [x, y] of ripples) t.rect(x, y, 3, 1, C('#a6d2e5'));
      if (name.startsWith('water_top')) {
        t.rect(0, 0, 16, 3, C('#4e7f9d'));
        for (let x = 0; x < 16; x++) if ((x + (frameB ? 2 : 0)) % 5 !== 0) t.set(x, 3, C('#d6ecf3'));
      }
      break;
    }
    case 'floor_a':
    case 'floor_b': {
      // warm wooden planks running left-right, staggered joints
      const b = name === 'floor_b';
      t.rect(0, 0, 16, 16, C('#c79a6b'));
      for (const y of [0, 4, 8, 12]) t.rect(0, y, 16, 1, C('#a77a52'));
      for (const y of [1, 5, 9, 13]) t.rect(0, y, 16, 1, C('#d6ad80'));
      const joints = b ? [[3, 1], [11, 5], [6, 9], [14, 13]] : [[9, 1], [2, 5], [13, 9], [5, 13]];
      for (const [x, y] of joints) t.rect(x, y, 1, 3, C('#a77a52'));
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (hash(x, y, b ? 51 : 50) < 0.04) t.set(x, y, C('#b88b5e'));
      break;
    }
    case 'wall':
      // cream wallpaper with dusty-pink vertical stripes
      t.rect(0, 0, 16, 16, C('#f1e0c4'));
      for (const x of [3, 11]) t.rect(x, 0, 2, 16, C('#ecc9c0'));
      for (const x of [7, 15]) t.rect(x, 0, 1, 16, C('#e8d4b4'));
      break;
    case 'wall_base':
      // wainscot panel at the bottom of the wall
      t.rect(0, 0, 16, 16, C('#9a6a48'));
      t.rect(0, 0, 16, 2, C('#7a5236'));
      t.rect(0, 2, 16, 1, C('#b8865a'));
      t.rect(2, 5, 12, 8, C('#8a5d3e'));
      t.rect(2, 5, 12, 1, C('#6f4a30'));
      t.rect(0, 15, 16, 1, C('#5c3d28'));
      break;
    case 'tile_a':
    case 'tile_b': {
      const b = name === 'tile_b';
      t.rect(0, 0, 16, 16, C(b ? '#e7d7bd' : '#efe2cb'));
      t.rect(0, 0, 16, 1, C('#d4c0a0')); t.rect(0, 0, 1, 16, C('#d4c0a0'));
      if (!b) t.rect(7, 7, 2, 2, C('#dcbfb4'));
      break;
    }
    case 'mat':
      t.rect(0, 0, 16, 16, C('#b2543f'));
      t.rect(1, 1, 14, 14, C('#c86a4f'));
      for (let y = 3; y < 14; y += 3) for (let x = 3; x < 14; x += 3) t.set(x, y, C('#e0a070'));
      break;
    case 'void':
      t.rect(0, 0, 16, 16, C('#241c18'));
      break;
    case 'soil':
      t.rect(0, 0, 16, 16, C('#9a6f4b'));
      for (const y of [3, 8, 13]) t.rect(0, y, 16, 1, C('#7e5838'));
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (hash(x, y, 40) < 0.06) t.set(x, y, C('#b58a62'));
      break;
    default:
      throw new Error(`Unknown tile ${name}`);
  }
  return t;
}

export function buildTileset() {
  const cols = 8;
  const rows = Math.ceil(TILE_ORDER.length / cols);
  const sheet = new Raster(cols * 16, rows * 16);
  TILE_ORDER.forEach((name, i) => sheet.blit(drawTile(name), (i % cols) * 16, Math.floor(i / cols) * 16));
  return sheet;
}

// ------------------------------------------------------------------ nature props

const LEAF = { mid: C('#5f9145'), light: C('#7fb057'), dark: C('#4a7438'), outline: C('#2d4426') };

export function buildTree(variant = 'oak') {
  const p = new Raster(32, 40);
  const trunk = C('#7a5236');
  p.rect(13, 26, 6, 12, trunk);
  p.rect(13, 26, 2, 12, C('#946545'));
  p.rect(11, 36, 10, 2, trunk);
  const blobs = variant === 'round'
    ? [[16, 14, 11, 10], [9, 19, 7, 6], [23, 19, 7, 6], [16, 22, 9, 6]]
    : [[16, 13, 11, 9], [8, 19, 7, 6], [24, 19, 7, 6], [16, 22, 9, 6], [11, 9, 6, 5], [21, 9, 6, 5]];
  const canopy = new Raster(32, 40);
  blobs.forEach(([x, y, rx, ry], i) => canopy.ellipse(x, y, rx, ry, LEAF.mid, 0.45, 50 + i));
  canopy.recolor((x, y) => {
    if (y >= 23) return LEAF.dark;
    if (inEllipse(x, y, 12, 9, 6, 5) || inEllipse(x, y, 21, 12, 4, 3)) return LEAF.light;
    const n = hash(x, y, 77);
    if (n < 0.08) return LEAF.dark;
    if (n > 0.93) return LEAF.light;
    return null;
  });
  if (variant === 'blossom') {
    for (const [x, y] of [[9, 12], [14, 7], [20, 15], [24, 21], [11, 20], [18, 22], [22, 8], [7, 17], [16, 15]]) {
      canopy.set(x, y, C('#f2a7b8')); canopy.set(x + 1, y, C('#f7c9d3')); canopy.set(x, y + 1, C('#e58aa0'));
    }
  }
  if (variant === 'round') {
    for (const [x, y] of [[10, 13], [19, 9], [23, 18], [14, 20]]) { canopy.set(x, y, C('#e0644f')); canopy.set(x, y - 1, C('#f29a84')); }
  }
  p.blit(canopy, 0, 0);
  p.outline(LEAF.outline);
  return p;
}

export function buildBush(withFlowers = false) {
  const p = new Raster(16, 14);
  [[8, 8, 6.5, 5], [5, 7, 4, 4], [11, 7, 4, 4]].forEach(([x, y, rx, ry], i) => p.ellipse(x, y, rx, ry, LEAF.mid, 0.4, 90 + i));
  p.recolor((x, y) => (y >= 10 ? LEAF.dark : inEllipse(x, y, 6, 5, 3, 2) ? LEAF.light : null));
  if (withFlowers) for (const [x, y] of [[4, 6], [9, 4], [11, 9], [6, 10]]) { p.set(x, y, C('#f4a3b8')); p.set(x + 1, y, C('#fbe1e8')); }
  p.outline(LEAF.outline);
  return p;
}

/** Flower clusters: 2 animation frames (columns) x 4 colours (rows). */
export function buildFlowers() {
  const colours = [
    ['#ee8fa6', '#fbd0da'], // pink
    ['#f2cd57', '#fbe9a6'], // yellow
    ['#82a8db', '#c5d8f2'], // blue
    ['#f7f1e6', '#ffffff'], // white
  ];
  const sheet = new Raster(32, 64);
  colours.forEach(([petal, light], row) => {
    for (let frame = 0; frame < 2; frame++) {
      const p = new Raster(16, 16);
      const sway = frame === 0 ? 0 : 1;
      const heads = [[4, 7], [11, 5], [8, 11]];
      heads.forEach(([x, y], i) => {
        const hx = x + (i === 1 ? -sway : sway);
        p.line(x, 15, hx, y + 1, C('#5e8f45'));
        p.set(x + 1, 13, C('#79a957'));
        p.set(x - 1, 14, C('#79a957'));
      });
      heads.forEach(([x, y], i) => {
        const hx = x + (i === 1 ? -sway : sway);
        p.set(hx, y - 1, C(petal)); p.set(hx - 1, y, C(petal)); p.set(hx + 1, y, C(petal)); p.set(hx, y + 1, C(petal));
        p.set(hx - 1, y - 1, C(light));
        p.set(hx, y, C('#f2b84b'));
      });
      p.outline(C('#3f5a2f', 140));
      sheet.blit(p, frame * 16, row * 16);
    }
  });
  return sheet;
}

export function buildRock() {
  const p = new Raster(16, 12);
  p.ellipse(8, 7, 6.5, 4.5, C('#a8a196'), 0.3, 5);
  p.recolor((x, y) => (y <= 4 ? C('#c4beb3') : y >= 9 ? C('#8c857a') : null));
  p.outline(C('#4f4a44'));
  return p;
}

export function buildReeds() {
  const p = new Raster(16, 16);
  for (const [x, top] of [[3, 4], [6, 2], [9, 5], [12, 3]]) {
    p.line(x, 15, x, top, C('#6e9a4c'));
    p.rect(x, top - 2, 1, 3, C('#8a5a3a'));
  }
  p.line(5, 15, 3, 9, C('#86b35c'));
  p.line(11, 15, 13, 10, C('#86b35c'));
  return p;
}

export function buildLilyPad() {
  const p = new Raster(16, 10);
  p.ellipse(8, 5, 6, 3.5, C('#6f9f4f'));
  for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) {
    // carve the notch
    if (x >= 9 && y <= 4 && x - 8 >= (5 - y) * 1.2) p.px[(y * 16 + x) * 4 + 3] = 0;
  }
  p.set(6, 3, C('#f7c9d3')); p.set(7, 3, C('#f2a7b8')); p.set(6, 2, C('#fbe1e8'));
  p.outline(C('#3f6a34'));
  return p;
}

// ------------------------------------------------------------------ village props

const WOOD = { mid: C('#b8865a'), light: C('#d2a379'), dark: C('#7a5236'), outline: C('#3d281c') };

/** Fence: frame 0 horizontal segment, 1 vertical segment, 2 lone post. */
export function buildFence() {
  const sheet = new Raster(48, 16);
  const h = new Raster(16, 16);
  h.rect(0, 7, 16, 2, WOOD.mid); h.rect(0, 7, 16, 1, WOOD.light);
  h.rect(0, 11, 16, 2, WOOD.mid); h.rect(0, 11, 16, 1, WOOD.light);
  h.rect(6, 4, 4, 11, WOOD.mid); h.rect(6, 4, 4, 1, WOOD.light); h.rect(9, 5, 1, 10, WOOD.dark);
  h.outline(WOOD.outline);
  const v = new Raster(16, 16);
  v.rect(7, 0, 2, 16, WOOD.mid); v.rect(7, 0, 1, 16, WOOD.light);
  v.rect(6, 6, 4, 9, WOOD.mid); v.rect(6, 6, 4, 1, WOOD.light); v.rect(9, 7, 1, 8, WOOD.dark);
  v.outline(WOOD.outline);
  const post = new Raster(16, 16);
  post.rect(6, 4, 4, 11, WOOD.mid); post.rect(6, 4, 4, 1, WOOD.light); post.rect(9, 5, 1, 10, WOOD.dark);
  post.outline(WOOD.outline);
  sheet.blit(h, 0, 0); sheet.blit(v, 16, 0); sheet.blit(post, 32, 0);
  return sheet;
}

export function buildBench() {
  const p = new Raster(32, 20);
  // backrest
  p.rect(3, 2, 26, 3, WOOD.mid); p.rect(3, 2, 26, 1, WOOD.light);
  p.rect(4, 5, 2, 4, WOOD.dark); p.rect(26, 5, 2, 4, WOOD.dark);
  // seat slats
  for (const y of [9, 12]) { p.rect(2, y, 28, 2, WOOD.mid); p.rect(2, y, 28, 1, WOOD.light); }
  // legs
  p.rect(4, 14, 2, 5, WOOD.dark); p.rect(26, 14, 2, 5, WOOD.dark);
  p.outline(WOOD.outline);
  return p;
}

export function buildSign() {
  const p = new Raster(16, 20);
  p.rect(7, 9, 2, 10, WOOD.dark);
  p.rect(1, 2, 14, 9, WOOD.mid); p.rect(1, 2, 14, 1, WOOD.light); p.rect(1, 10, 14, 1, WOOD.dark);
  for (const y of [4, 6, 8]) p.rect(3, y, y === 8 ? 6 : 10, 1, C('#8a5f3e'));
  p.set(2, 3, C('#5a3c28')); p.set(13, 3, C('#5a3c28'));
  p.outline(WOOD.outline);
  return p;
}

export function buildLamp() {
  const p = new Raster(16, 32);
  const iron = C('#4a4550');
  p.rect(7, 9, 2, 20, iron); p.rect(7, 9, 1, 20, C('#6a6472'));
  p.rect(5, 28, 6, 3, iron);
  p.rect(4, 2, 8, 2, iron); p.rect(6, 1, 4, 1, iron);
  p.rect(5, 4, 6, 5, C('#ffe39a')); p.rect(5, 4, 2, 5, C('#fff3c8'));
  p.rect(7, 4, 1, 5, iron); p.rect(4, 9, 8, 1, iron);
  p.outline(C('#211e24'));
  return p;
}

export function buildMailbox() {
  const p = new Raster(16, 24);
  p.rect(7, 13, 2, 10, WOOD.dark);
  p.rect(5, 21, 6, 2, WOOD.dark);
  const red = C('#c9534a');
  p.rect(2, 4, 12, 10, red);
  p.ellipse(8, 4.5, 6, 3, red);
  p.rect(2, 4, 12, 1, C('#e07b6f'));
  p.rect(2, 12, 12, 2, C('#a13f38'));
  p.rect(5, 7, 6, 1, C('#5a2622'));
  // tiny paw emblem
  p.set(7, 10, C('#f6e7cf')); p.set(8, 10, C('#f6e7cf')); p.set(6, 9, C('#f6e7cf')); p.set(9, 9, C('#f6e7cf'));
  // flag
  p.rect(14, 5, 1, 5, C('#4a4550')); p.rect(14, 5, 2, 2, C('#f3cb4f'));
  p.outline(C('#3a1d1a'));
  return p;
}

/** Fountain: two frames side by side (48x40 each). */
export function buildFountain() {
  const sheet = new Raster(96, 40);
  for (let frame = 0; frame < 2; frame++) {
    const p = new Raster(48, 40);
    const stone = C('#cbbfab');
    p.ellipse(24, 27, 22, 11.5, stone);
    p.ellipse(24, 26, 19, 8.5, C('#9f927d'));
    p.ellipse(24, 27, 18, 7.5, C('#76b3d0'));
    p.recolor((x, y) => (inEllipse(x, y, 24, 27, 22, 11.5) && !inEllipse(x, y, 24, 26, 19, 8.5) && y >= 31 ? C('#b2a590') : null));
    const ripples = frame === 0 ? [[12, 27], [31, 30], [20, 32]] : [[14, 30], [29, 26], [26, 32]];
    for (const [x, y] of ripples) p.rect(x, y, 4, 1, C('#b8e0ee'));
    // pillar + bowl
    p.rect(21, 12, 6, 15, stone); p.rect(21, 12, 2, 15, C('#ddd3c2'));
    p.ellipse(24, 12, 8, 3.5, stone);
    p.ellipse(24, 11.5, 6, 2, C('#76b3d0'));
    // spray
    const drops = frame === 0
      ? [[24, 3], [23, 5], [25, 6], [20, 8], [28, 8], [18, 12], [30, 11], [17, 17], [31, 16]]
      : [[24, 4], [24, 6], [22, 7], [26, 7], [19, 10], [29, 10], [17, 14], [31, 14], [16, 19], [32, 19]];
    p.outline(C('#4f473d'));
    for (const [x, y] of drops) p.set(x, y, C('#d8f0f8'));
    p.set(24, 2, C('#ffffff'));
    sheet.blit(p, frame * 48, 0);
  }
  return sheet;
}

// ------------------------------------------------------------------ buildings

function roof(p, x0, y0, w, h, colour, dark, light) {
  p.rect(x0, y0, w, h, colour);
  p.rect(x0, y0, w, 3, light);
  for (let y = y0 + 6; y < y0 + h - 2; y += 5) {
    p.rect(x0, y, w, 1, dark);
    const offset = ((y - y0) / 5) % 2 ? 0 : 4;
    for (let x = x0 + offset; x < x0 + w; x += 8) p.rect(x, y - 4, 1, 4, dark);
  }
  p.rect(x0, y0 + h - 2, w, 2, dark);
}

function window(p, x, y, w, h) {
  p.rect(x, y, w, h, WOOD.dark);
  p.rect(x + 1, y + 1, w - 2, h - 2, C('#a8d0e2'));
  p.rect(x + 1, y + 1, 2, h - 2, C('#cfe7f1'));
  p.rect(x + Math.floor(w / 2), y + 1, 1, h - 2, WOOD.dark);
  p.rect(x + 1, y + Math.floor(h / 2), w - 2, 1, WOOD.dark);
  // flower box
  p.rect(x - 1, y + h, w + 2, 3, WOOD.mid);
  for (let i = 0; i < w; i += 3) p.set(x + i, y + h - 1, C(i % 2 ? '#f2cd57' : '#ee8fa6'));
}

function door(p, x, y, w, h) {
  p.rect(x - 1, y - 1, w + 2, h + 1, WOOD.outline);
  p.rect(x, y, w, h, C('#8a5a3a'));
  for (let i = x + 3; i < x + w; i += 4) p.rect(i, y + 1, 1, h - 1, C('#744a2f'));
  p.rect(x, y, w, 2, C('#a06c48'));
  p.rect(x + w - 4, y + Math.floor(h / 2), 2, 2, C('#f3cb4f'));
}

function stoneBase(p, x, y, w, h) {
  p.rect(x, y, w, h, C('#b3a591'));
  for (let i = x; i < x + w; i += 6) p.rect(i, y, 1, h, C('#958873'));
  p.rect(x, y, w, 1, C('#cdc1ad'));
}

export function buildPostOffice() {
  const W = 128;
  const H = 112;
  const p = new Raster(W, H);
  // chimney (behind roof)
  p.rect(98, 0, 10, 14, C('#a0705a')); p.rect(97, 0, 12, 2, C('#7d5444'));
  roof(p, 2, 8, 124, 52, C('#c8584a'), C('#a3433a'), C('#dc7a66'));
  // front gable with paw emblem
  p.poly([[40, 60], [64, 26], [88, 60]], C('#d0624f'));
  p.line(40, 60, 64, 26, C('#8f3a32')); p.line(88, 60, 64, 26, C('#8f3a32'));
  p.ellipse(64, 46, 7, 7, C('#f6e7cf'));
  p.ellipse(64, 48.5, 3, 2.5, C('#e0607e'));
  for (const [x, y] of [[60, 44], [63, 42], [66, 42], [69, 44]]) p.rect(x - 1, y, 2, 2, C('#e0607e'));
  // walls
  p.rect(8, 60, 112, 46, C('#f1e3c6'));
  p.rect(8, 60, 112, 2, C('#8a5a3a'));
  p.rect(8, 60, 3, 46, C('#8a5a3a')); p.rect(117, 60, 3, 46, C('#8a5a3a'));
  p.rect(8, 62, 112, 2, C('#dccaa6'));
  stoneBase(p, 6, 104, 116, 8);
  window(p, 18, 70, 20, 17);
  window(p, 90, 70, 20, 17);
  // sign board
  p.rect(43, 63, 42, 12, C('#5a3c28'));
  p.rect(44, 64, 40, 10, C('#fbf3e3'));
  const label = 'POST';
  drawText(p, label, 64 - Math.ceil(measureText(label) / 2), 65, C('#c8584a'));
  door(p, 54, 78, 20, 34);
  p.outline(C('#2f2019'));
  return p;
}

export function buildHouse(roofColour, roofDark, roofLight, wallColour) {
  const W = 96;
  const H = 80;
  const p = new Raster(W, H);
  p.rect(70, 0, 9, 12, C('#a0705a')); p.rect(69, 0, 11, 2, C('#7d5444'));
  roof(p, 2, 6, 92, 40, C(roofColour), C(roofDark), C(roofLight));
  // little dormer window on the roof
  p.rect(40, 16, 16, 12, C(roofDark));
  p.rect(42, 18, 12, 9, WOOD.dark); p.rect(43, 19, 10, 7, C('#a8d0e2')); p.rect(43, 19, 3, 7, C('#cfe7f1'));
  p.rect(47, 19, 1, 7, WOOD.dark);
  p.rect(8, 46, 80, 28, C(wallColour));
  p.rect(8, 46, 80, 2, C('#8a5a3a'));
  p.rect(8, 46, 2, 28, C('#8a5a3a')); p.rect(86, 46, 2, 28, C('#8a5a3a'));
  stoneBase(p, 6, 73, 84, 7);
  window(p, 16, 52, 16, 13);
  window(p, 64, 52, 16, 13);
  door(p, 40, 56, 16, 24);
  p.outline(C('#2f2019'));
  return p;
}
