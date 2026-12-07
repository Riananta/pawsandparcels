// Procedural PLACEHOLDER art for the post office interior, the stamping close-up,
// delivery UI and dialogue portraits.

import { Raster, hex, hash } from './raster.mjs';
import { drawText, measureText } from './font.mjs';

const C = (s, a) => hex(s, a);
const WOOD = { mid: C('#b8865a'), light: C('#d2a379'), dark: C('#7a5236'), deep: C('#5c3d28'), outline: C('#3d281c') };
const PAPER = { fill: C('#fbf3e3'), shade: C('#e8d8bc'), line: C('#d9c3a0') };
const INK = C('#d4547a');
const INK_DARK = C('#a83d5d');

// ------------------------------------------------------------------ furniture

/** Reception counter, seen from the front (customer side). 112x34. */
export function buildCounter() {
  const W = 112;
  const H = 34;
  const p = new Raster(W, H);
  // worktop
  p.rect(0, 2, W, 8, WOOD.light);
  p.rect(0, 2, W, 1, C('#e8c49a'));
  p.rect(0, 9, W, 1, WOOD.dark);
  // front panels
  p.rect(2, 10, W - 4, 22, WOOD.mid);
  for (let x = 4; x < W - 8; x += 18) {
    p.rect(x, 13, 14, 15, C('#a67650'));
    p.rect(x, 13, 14, 1, WOOD.dark);
    p.rect(x, 27, 14, 1, WOOD.light);
  }
  p.rect(2, 31, W - 4, 2, WOOD.deep);
  // things on the worktop: a bell, a little stack of cards, a pen pot
  p.ellipse(18, 3, 4, 3, C('#f3cb4f'));
  p.rect(17, 0, 2, 2, C('#b98a1e'));
  p.rect(40, 3, 12, 5, PAPER.fill); p.rect(41, 2, 12, 5, PAPER.shade); p.rect(42, 1, 12, 5, PAPER.fill);
  p.rect(43, 2, 4, 3, C('#9fc0de'));
  p.rect(88, 0, 6, 7, C('#6f9a58')); p.rect(89, -1, 1, 3, C('#4a3428')); p.rect(92, -1, 1, 3, C('#e0607e'));
  // "LOKET" plate on the front
  p.rect(W / 2 - 16, 15, 32, 9, C('#fbf3e3'));
  p.rect(W / 2 - 16, 15, 32, 1, C('#d9c3a0'));
  drawText(p, 'LOKET', Math.round(W / 2 - measureText('LOKET') / 2), 16, C('#c8584a'));
  p.outline(WOOD.outline);
  return p;
}

/** Stamping desk with an ink pad and a paw-print stamp sign. 48x36. */
export function buildStampDesk() {
  const p = new Raster(48, 36);
  p.rect(0, 10, 48, 7, WOOD.light);
  p.rect(0, 10, 48, 1, C('#e8c49a'));
  p.rect(0, 16, 48, 1, WOOD.dark);
  p.rect(2, 17, 44, 14, WOOD.mid);
  p.rect(5, 20, 17, 8, C('#a67650')); p.rect(26, 20, 17, 8, C('#a67650'));
  p.rect(12, 23, 3, 2, C('#f3cb4f')); p.rect(33, 23, 3, 2, C('#f3cb4f'));
  p.rect(2, 31, 4, 5, WOOD.deep); p.rect(42, 31, 4, 5, WOOD.deep);
  // ink pad
  p.rect(6, 7, 14, 6, C('#4a3428')); p.rect(7, 8, 12, 4, INK);
  // postcard waiting
  p.rect(26, 6, 16, 9, PAPER.fill); p.rect(36, 7, 4, 4, C('#e8d8bc'));
  // little sign with a paw
  p.rect(22, 0, 1, 10, WOOD.dark);
  p.rect(17, 0, 11, 7, PAPER.fill);
  p.ellipse(22.5, 4.5, 2, 1.6, INK); p.set(20, 2, INK); p.set(22, 1, INK); p.set(24, 2, INK);
  p.outline(WOOD.outline);
  return p;
}

/** Wall shelf full of pigeonholes with letters. 48x44. */
export function buildMailShelf() {
  const p = new Raster(48, 44);
  p.rect(0, 0, 48, 44, WOOD.mid);
  p.rect(0, 0, 48, 2, WOOD.light);
  const cardColours = ['#fbf3e3', '#f2c9cf', '#c5d8f2', '#fbe9a6', '#fbf3e3', '#d7e8c4'];
  let k = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const x = 3 + col * 11;
      const y = 4 + row * 12;
      p.rect(x, y, 9, 9, WOOD.deep);
      if (hash(col, row, 7) < 0.75) {
        const c = C(cardColours[k++ % cardColours.length]);
        p.rect(x + 1, y + 3, 7, 6, c);
        p.rect(x + 1, y + 3, 7, 1, C('#ffffff', 160));
      }
    }
  }
  p.rect(0, 40, 48, 4, WOOD.dark);
  p.outline(WOOD.outline);
  return p;
}

/** Round cushion bed for naps. 32x20. */
export function buildCatBed() {
  const p = new Raster(32, 20);
  p.ellipse(16, 12, 15.5, 7.5, C('#b2546a'));
  p.ellipse(16, 11, 13, 5.5, C('#e0809a'));
  p.ellipse(16, 12, 10, 4, C('#f6d8de'));
  p.ellipse(14, 11, 4, 1.5, C('#ffffff', 140));
  p.outline(C('#5a2c38'));
  return p;
}

/** Oval rug (ground layer). 64x36. */
export function buildRug() {
  const p = new Raster(64, 36);
  p.ellipse(32, 18, 31.5, 17.5, C('#7d9fcb'));
  p.ellipse(32, 18, 28, 14.5, C('#f1e3c6'));
  p.ellipse(32, 18, 24, 11.5, C('#c5d8f2'));
  p.ellipse(32, 18, 14, 6.5, C('#f2c9cf'));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    p.rect(Math.round(32 + Math.cos(a) * 26), Math.round(18 + Math.sin(a) * 13), 2, 1, C('#e0607e'));
  }
  return p;
}

/** Potted plant. 16x28. */
export function buildPlant() {
  const p = new Raster(16, 28);
  p.rect(4, 19, 8, 8, C('#c8584a')); p.rect(3, 18, 10, 3, C('#dc7a66')); p.rect(5, 26, 6, 2, C('#a3433a'));
  const leaf = C('#5f9145');
  const light = C('#7fb057');
  for (const [cx, cy, rx, ry] of [[8, 12, 5, 6], [4, 9, 3, 4], [12, 9, 3, 4], [8, 5, 3, 4]]) p.ellipse(cx, cy, rx, ry, leaf, 0.6, cx + cy);
  for (const [x, y] of [[6, 8], [9, 4], [11, 10], [4, 11], [8, 13]]) p.set(x, y, light);
  p.outline(C('#2d4426'));
  return p;
}

/** Small round tea table. 32x24. */
export function buildTable() {
  const p = new Raster(32, 24);
  p.rect(14, 10, 4, 12, WOOD.dark);
  p.rect(9, 21, 14, 3, WOOD.deep);
  p.ellipse(16, 8, 15.5, 6.5, WOOD.mid);
  p.ellipse(16, 7, 14, 5, WOOD.light);
  // teacup + fish biscuit plate
  p.rect(9, 3, 5, 4, C('#ffffff')); p.rect(14, 4, 1, 2, C('#ffffff')); p.rect(10, 3, 3, 1, C('#b98a5e'));
  p.ellipse(21, 6, 4, 2, C('#f6e9cf')); p.rect(19, 5, 4, 1, C('#e0a832'));
  p.outline(WOOD.outline);
  return p;
}

/** Bookshelf for the living corner. 32x40. */
export function buildBookshelf() {
  const p = new Raster(32, 40);
  p.rect(0, 0, 32, 40, WOOD.mid);
  p.rect(0, 0, 32, 2, WOOD.light);
  const books = ['#c8584a', '#5f84b8', '#6f9a58', '#e0a832', '#9a6a8f', '#f2c9cf'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 3 + shelf * 12;
    p.rect(2, y, 28, 10, WOOD.deep);
    let x = 3;
    let i = shelf * 2;
    while (x < 28) {
      const w = 2 + ((i * 7) % 3);
      const h = 7 + ((i * 5) % 3);
      p.rect(x, y + 10 - h, w, h, C(books[i % books.length]));
      x += w + (i % 4 === 3 ? 2 : 0);
      i++;
    }
    p.rect(0, y + 10, 32, 2, WOOD.dark);
  }
  p.outline(WOOD.outline);
  return p;
}

/** Mail sack slumped on the floor. 20x18. */
export function buildMailSack() {
  const p = new Raster(20, 18);
  p.ellipse(10, 11, 8.5, 6.5, C('#c9a27c'));
  p.rect(7, 2, 6, 5, C('#c9a27c'));
  p.rect(6, 5, 8, 1, C('#8a5a3a'));
  p.rect(5, 1, 10, 2, C('#b38a64'));
  p.rect(6, 10, 8, 4, C('#fbf3e3'));
  p.ellipse(10, 12, 1.5, 1.2, INK);
  p.outline(C('#4a3428'));
  return p;
}

// ------------------------------------------------------------------ stamping close-up

/** A blank postcard, front side. Text is drawn at runtime. 200x124. */
export function buildPostcard() {
  const W = 200;
  const H = 124;
  const p = new Raster(W, H);
  p.rect(2, 3, W - 2, H - 3, C('#3d281c', 70)); // soft shadow
  p.rect(0, 0, W - 2, H - 3, PAPER.fill);
  p.rect(0, 0, W - 2, 1, C('#ffffff'));
  // picture on the left: little village scene
  p.rect(8, 8, 84, 60, C('#c5e0ef'));
  p.ellipse(30, 22, 10, 4, C('#ffffff'));
  p.ellipse(68, 18, 8, 3, C('#ffffff'));
  p.rect(8, 50, 84, 18, C('#93b862'));
  p.poly([[8, 50], [30, 36], [52, 50]], C('#7ea552'));
  p.poly([[40, 50], [66, 32], [92, 50]], C('#6f9a58'));
  p.rect(56, 44, 16, 12, C('#f1e3c6')); p.poly([[54, 45], [64, 37], [74, 45]], C('#c8584a')); p.rect(62, 50, 4, 6, C('#7a5236'));
  for (const [x, y, c] of [[16, 60, '#f2c9cf'], [24, 63, '#fbe9a6'], [36, 61, '#ffffff'], [82, 62, '#f2c9cf']]) p.rect(x, y, 2, 2, C(c));
  p.rect(8, 8, 84, 1, C('#ffffff', 140));
  // divider + address lines on the right
  p.rect(100, 10, 1, H - 22, PAPER.line);
  for (const y of [70, 84, 98]) p.rect(108, y, 82, 1, PAPER.line);
  // stamp box (top-right), where the paw print lands
  for (let x = 150; x < 190; x += 2) { p.set(x, 8, PAPER.line); p.set(x, 52, PAPER.line); }
  for (let y = 8; y < 52; y += 2) { p.set(150, y, PAPER.line); p.set(190, y, PAPER.line); }
  p.outline(C('#8a6a50'));
  return p;
}

/** The official paw-print postmark: a ring + a paw. 44x44, pink ink. */
export function buildPawprintStamp() {
  const p = new Raster(44, 44);
  for (let y = 0; y < 44; y++) {
    for (let x = 0; x < 44; x++) {
      const d = Math.hypot(x + 0.5 - 22, y + 0.5 - 22);
      const rough = hash(x, y, 77) < 0.12; // a little ink texture
      if (d <= 21 && d >= 18.5 && !rough) p.set(x, y, INK);
      if (d <= 16.5 && d >= 15.5 && hash(x, y, 78) < 0.7) p.set(x, y, INK);
    }
  }
  const pad = (cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1 && hash(x, y, 79) > 0.08) p.set(x, y, INK);
      }
    }
  };
  pad(22, 25.5, 6.5, 5);
  pad(14.5, 18, 2.6, 3.2);
  pad(19.5, 13.5, 2.6, 3.2);
  pad(24.5, 13.5, 2.6, 3.2);
  pad(29.5, 18, 2.6, 3.2);
  // tiny ticks on the ring like a real postmark
  for (const [x, y] of [[21, 2], [22, 2], [21, 41], [22, 41], [2, 21], [2, 22], [41, 21], [41, 22]]) p.set(x, y, INK_DARK);
  return p;
}

/**
 * Jumbo's front paw reaching down from the top of the screen (close-up), 64x104.
 * `inked` adds pink ink on the toe beans.
 */
export function buildBigPaw(inked = false) {
  const W = 64;
  const H = 104;
  const p = new Raster(W, H);
  const fur = C('#86694f');
  const furLight = C('#a88b6d');
  const furDark = C('#43322a');
  const furShade = C('#6a523f');
  // fluffy foreleg
  p.rect(16, 0, 32, 70, fur);
  for (let y = 0; y < 72; y++) {
    const wob = Math.round(Math.sin(y * 0.7) * 1.5 + (hash(1, y, 3) - 0.5) * 2);
    p.rect(14 + wob, y, 3, 1, fur);
    p.rect(47 - wob, y, 3, 1, fur);
  }
  p.rect(20, 0, 6, 70, furLight);
  p.rect(42, 0, 4, 70, furShade);
  // tabby stripes across the leg
  for (const y of [10, 24, 38, 52]) {
    for (let x = 17; x < 48; x++) if (Math.abs(x - 32) < 14 - (y % 3)) p.set(x, y + Math.round(Math.sin(x * 0.4)), furDark);
    for (let x = 19; x < 46; x++) p.set(x, y + 1 + Math.round(Math.sin(x * 0.4)), furShade);
  }
  // paw (seen from below, as it presses)
  p.ellipse(32, 80, 22, 18, fur, 0.5, 5);
  p.ellipse(30, 76, 16, 12, furLight, 0.4, 6);
  const bean = inked ? INK : C('#e3a1a0');
  const beanLight = inked ? C('#ec7f9e') : C('#f2c4c3');
  p.ellipse(32, 86, 8.5, 6.5, bean);
  p.ellipse(31, 84.5, 4, 2.5, beanLight);
  for (const [cx, cy] of [[17, 76], [25, 69], [39, 69], [47, 76]]) {
    p.ellipse(cx, cy, 4, 4.6, bean);
    p.ellipse(cx - 1, cy - 1.5, 1.6, 1.6, beanLight);
  }
  // fluffy tufts between the toes
  for (const [x, y] of [[21, 72], [32, 66], [43, 72]]) { p.set(x, y, furLight); p.set(x, y + 1, furLight); }
  p.outline(C('#2c211b'));
  return p;
}

/** Ink pad for the close-up. 56x30. */
export function buildBigInkPad() {
  const p = new Raster(56, 30);
  p.rect(0, 4, 56, 26, C('#4a3428'));
  p.rect(1, 5, 54, 3, C('#6a4c3a'));
  p.rect(4, 9, 48, 17, INK_DARK);
  p.rect(5, 10, 46, 15, INK);
  for (let i = 0; i < 18; i++) p.set(6 + ((i * 13) % 44), 11 + ((i * 7) % 13), C('#ec7f9e'));
  p.rect(0, 0, 56, 5, C('#5a3c2c')); // open lid edge
  p.outline(C('#2c211b'));
  return p;
}

/** Wooden postal desk background for the stamping close-up, 640x360. */
export function buildDeskBackground() {
  const W = 640;
  const H = 360;
  const p = new Raster(W, H);
  const planks = [C('#b8865a'), C('#b07f54'), C('#bd8c60')];
  for (let y = 0; y < H; y++) {
    const plank = Math.floor(y / 30);
    const base = planks[plank % 3];
    for (let x = 0; x < W; x++) {
      const n = hash(x >> 2, y, plank);
      let c = base;
      if (n < 0.05) c = C('#a3734b');
      else if (n > 0.97) c = C('#c99a6c');
      p.set(x, y, c);
    }
    if (y % 30 === 0) p.rect(0, y, W, 1, C('#7a5236'));
    if (y % 30 === 1) p.rect(0, y, W, 1, C('#d2a379'));
  }
  // plank joints
  for (let plank = 0; plank < 12; plank++) {
    const x = Math.floor(hash(plank, 3, 9) * 560) + 40;
    p.rect(x, plank * 30 + 1, 1, 29, C('#7a5236'));
  }
  // soft vignette at the edges
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const ex = Math.min(x, W - 1 - x);
      const ey = Math.min(y, H - 1 - y);
      const e = Math.min(ex, ey);
      if (e < 24) p.set(x, y, C('#2a1f18', Math.round((24 - e) * 4)));
    }
  }
  return p;
}

// ------------------------------------------------------------------ UI bits

/** Bobbing destination marker (pink arrow). 11x14. */
export function buildMarker() {
  const p = new Raster(11, 14);
  p.ellipse(5.5, 5, 5, 5, INK);
  p.ellipse(5.5, 5, 2.2, 2.2, C('#fbf3e3'));
  p.poly([[1.5, 7], [9.5, 7], [5.5, 13.5]], INK);
  p.outline(C('#5a2c38'));
  return p;
}

/** Little "!" speech bubble above a waiting customer. 11x12. */
export function buildBubble(symbol = '!') {
  const p = new Raster(11, 12);
  p.rect(1, 0, 9, 9, C('#fbf3e3'));
  p.rect(0, 1, 11, 7, C('#fbf3e3'));
  p.rect(3, 9, 2, 2, C('#fbf3e3'));
  p.outline(C('#4a3428'));
  const w = measureText(symbol);
  drawText(p, symbol, Math.floor((11 - w) / 2), 0, C('#e0607e'));
  return p;
}

/** Small postcard icon for lists. 14x10. */
export function buildPostcardIcon(stamped = false) {
  const p = new Raster(14, 10);
  p.rect(0, 0, 14, 10, C('#fbf3e3'));
  p.rect(2, 2, 5, 4, C('#9fc0de'));
  p.rect(8, 6, 4, 1, C('#d9c3a0'));
  p.rect(9, 1, 3, 3, stamped ? INK : C('#d9c3a0'));
  p.outline(C('#5a3c2c'));
  return p;
}

/** Small heart for friendship. 7x6, filled or empty. */
export function buildHearts() {
  const p = new Raster(14, 6);
  const shape = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  shape.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch !== '#') return;
      p.set(x, y, INK);
      const edge = y === 0 || x === 0 || x === 6 || shape[y - 1]?.[x] !== '#' || row[x - 1] !== '#' || row[x + 1] !== '#' || shape[y + 1]?.[x] !== '#';
      p.set(x + 7, y, edge ? C('#a48a72') : C('#fbf3e3', 0));
    });
  });
  return p;
}

/** Touch HUD buttons (18x18): bag (journal) and map. */
export function buildTouchIcon(kind) {
  const p = new Raster(18, 18);
  p.ellipse(9, 9, 8.5, 8.5, C('#fbf3e3', 230));
  if (kind === 'bag') {
    p.rect(4, 7, 10, 7, C('#b8865a'));
    p.rect(4, 7, 10, 3, C('#c8584a'));
    p.rect(6, 4, 6, 1, C('#7a5236')); p.rect(5, 5, 1, 2, C('#7a5236')); p.rect(12, 5, 1, 2, C('#7a5236'));
    p.rect(8, 9, 2, 2, C('#f3cb4f'));
  } else {
    p.poly([[3, 5], [7, 4], [11, 5], [15, 4], [15, 13], [11, 14], [7, 13], [3, 14]], C('#d7e8c4'));
    p.rect(7, 4, 1, 10, C('#93b862')); p.rect(11, 5, 1, 9, C('#93b862'));
    p.rect(9, 7, 2, 2, C('#e0607e'));
  }
  p.outline(C('#4a3428'));
  return p;
}
