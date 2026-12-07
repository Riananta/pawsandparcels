// Procedural PLACEHOLDER UI + effect art.

import { Raster, hex } from './raster.mjs';
import { drawText, measureText } from './font.mjs';

const C = (s, a) => hex(s, a);

/** 9-slice panel (16x16, 5px corners): cream paper with a warm brown border. */
export function buildPanel(fill = '#f6e9cf', border = '#5a3c2c', inner = '#c9a27c', highlight = '#fffaf0') {
  const p = new Raster(16, 16);
  p.rect(1, 0, 14, 16, C(border));
  p.rect(0, 1, 16, 14, C(border));
  p.rect(1, 1, 14, 14, C(inner));
  p.rect(2, 2, 12, 11, C(fill));
  p.rect(2, 2, 12, 1, C(highlight));
  p.rect(2, 13, 12, 1, C(inner));
  return p;
}

export function buildKeyIcon(letter) {
  const p = new Raster(12, 13);
  p.rect(1, 0, 10, 12, C('#4a3428'));
  p.rect(0, 1, 12, 10, C('#4a3428'));
  p.rect(1, 1, 10, 10, C('#b9967a'));
  p.rect(1, 1, 10, 8, C('#fbf1dc'));
  p.rect(1, 12, 10, 1, C('#4a3428', 120));
  const w = measureText(letter);
  drawText(p, letter, Math.floor((12 - w) / 2), 1, C('#4a3428'));
  return p;
}

export function buildCoin() {
  const p = new Raster(10, 10);
  p.ellipse(5, 5, 4.5, 4.5, C('#f2c14e'));
  p.ellipse(5, 5, 2.6, 2.6, C('#e0a832'));
  p.set(3, 3, C('#fff3c4')); p.set(4, 2, C('#fff3c4'));
  p.set(4, 5, C('#fff3c4')); p.set(5, 4, C('#fff3c4'));
  p.outline(C('#8a5a1a'));
  return p;
}

export function buildPawCursor() {
  const p = new Raster(9, 9);
  const c = C('#e0607e');
  p.ellipse(4.5, 6, 2.6, 2.2, c);
  p.rect(1, 2, 2, 2, c); p.rect(3, 0, 1, 2, c); p.rect(5, 0, 1, 2, c); p.rect(6, 2, 2, 2, c);
  p.rect(3, 0, 1, 1, C('#f7a3b5'));
  return p;
}

export function buildArrowDown() {
  const p = new Raster(7, 4);
  const c = C('#5a3c2c');
  p.rect(0, 0, 7, 1, c); p.rect(1, 1, 5, 1, c); p.rect(2, 2, 3, 1, c); p.rect(3, 3, 1, 1, c);
  return p;
}

export function buildShadow() {
  const p = new Raster(18, 6);
  p.ellipse(9, 3, 8.5, 2.8, C('#2a1f18', 70));
  p.ellipse(9, 3, 6, 1.8, C('#2a1f18', 40));
  return p;
}

/** Butterfly: 2 frames (8x8), white so it can be tinted at runtime. */
export function buildButterfly() {
  const sheet = new Raster(16, 8);
  const wing = C('#ffffff');
  const edge = C('#d8d2c8');
  // frame 0: wings open
  sheet.ellipse(2.5, 3, 2.3, 2.3, wing); sheet.ellipse(5.5, 3, 2.3, 2.3, wing);
  sheet.ellipse(2.5, 6, 1.6, 1.4, edge); sheet.ellipse(5.5, 6, 1.6, 1.4, edge);
  sheet.rect(3, 2, 2, 5, C('#3a2c24'));
  // frame 1: wings folded
  sheet.ellipse(11, 3.5, 1.4, 2.6, wing); sheet.ellipse(13, 3.5, 1.4, 2.6, wing);
  sheet.rect(11, 2, 2, 5, C('#3a2c24'));
  return sheet;
}

export function buildSparkle() {
  const p = new Raster(5, 5);
  const c = C('#ffffff');
  p.set(2, 0, c); p.set(2, 1, c); p.set(0, 2, c); p.set(1, 2, c); p.set(2, 2, c); p.set(3, 2, c); p.set(4, 2, c); p.set(2, 3, c); p.set(2, 4, c);
  return p;
}

export function buildLeaf() {
  const sheet = new Raster(12, 4);
  const cols = ['#e0a04a', '#c8713e', '#9cbb5c'];
  cols.forEach((c, i) => { sheet.rect(i * 4, 1, 3, 2, C(c)); sheet.set(i * 4 + 1, 0, C(c)); });
  return sheet;
}

export function buildDust() {
  const p = new Raster(6, 6);
  p.ellipse(3, 3, 2.6, 2.2, C('#efe2c6', 200));
  p.set(2, 2, C('#ffffff', 200));
  return p;
}

// ------------------------------------------------------------------ touch controls

const PAW = (p, cx, cy, s, c) => {
  // main pad + 4 toes, scaled by s (1 = 9px wide paw)
  p.ellipse(cx, cy + 1.5 * s, 2.6 * s, 2.1 * s, c);
  for (const [dx, dy] of [[-3.2, -1.6], [-1.1, -3.4], [1.1, -3.4], [3.2, -1.6]]) p.ellipse(cx + dx * s, cy + dy * s, 1.05 * s, 1.15 * s, c);
};

export function buildJoystickBase() {
  const p = new Raster(46, 46);
  p.ellipse(23, 23, 22.5, 22.5, C('#4a3428', 150));
  p.ellipse(23, 23, 21, 21, C('#f6e9cf', 90));
  p.ellipse(23, 23, 14, 14, C('#f6e9cf', 50));
  return p;
}

export function buildJoystickKnob() {
  const p = new Raster(22, 22);
  p.ellipse(11, 11, 10.5, 10.5, C('#4a3428'));
  p.ellipse(11, 11, 9.5, 9.5, C('#fbf1dc'));
  p.ellipse(11, 12.5, 8, 7, C('#e9d9bb'));
  PAW(p, 11, 11.5, 1, C('#c9a27c'));
  return p;
}

export function buildActionButton() {
  const p = new Raster(36, 36);
  p.ellipse(18, 19, 17.5, 17, C('#4a3428'));
  p.ellipse(18, 18, 16.5, 16.5, C('#4a3428'));
  p.ellipse(18, 18, 15.5, 15.5, C('#e0607e'));
  p.ellipse(18, 20, 14, 13, C('#c94d6a'));
  p.ellipse(18, 17, 13.5, 13, C('#e0607e'));
  p.ellipse(13, 11, 4, 2.5, C('#f29ab0'));
  PAW(p, 18, 18.5, 1.7, C('#fbf1dc'));
  return p;
}

export function buildPauseButton() {
  const p = new Raster(18, 18);
  p.rect(1, 0, 16, 18, C('#4a3428'));
  p.rect(0, 1, 18, 16, C('#4a3428'));
  p.rect(1, 1, 16, 15, C('#b9967a'));
  p.rect(1, 1, 16, 13, C('#fbf1dc'));
  p.rect(6, 4, 2, 7, C('#4a3428'));
  p.rect(10, 4, 2, 7, C('#4a3428'));
  return p;
}

/** Keycap with a paw instead of a letter: the touch-screen version of the "E" prompt. */
export function buildTapIcon() {
  const p = new Raster(12, 13);
  p.rect(1, 0, 10, 12, C('#4a3428'));
  p.rect(0, 1, 12, 10, C('#4a3428'));
  p.rect(1, 1, 10, 10, C('#c94d6a'));
  p.rect(1, 1, 10, 8, C('#e0607e'));
  PAW(p, 6, 5.2, 0.75, C('#fbf1dc'));
  p.rect(1, 12, 10, 1, C('#4a3428', 120));
  return p;
}
