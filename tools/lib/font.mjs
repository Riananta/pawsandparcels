// Hand-authored proportional pixel font ("Paws Pixel").
// Cap height 7px (rows 0-6), x-height 5px (rows 2-6), descenders rows 7-8.
// Each glyph is a list of rows; '#' = ink. Rows may be omitted at the bottom.

import { Raster, hex } from './raster.mjs';

export const FONT_CELL_HEIGHT = 9;
export const FONT_LINE_HEIGHT = 11;
export const FONT_BASELINE = 7;

const G = (s) => s.trim().split(/\s+/);

export const GLYPHS = {
  A: G('.###. #...# #...# ##### #...# #...# #...#'),
  B: G('####. #...# #...# ####. #...# #...# ####.'),
  C: G('.###. #...# #.... #.... #.... #...# .###.'),
  D: G('####. #...# #...# #...# #...# #...# ####.'),
  E: G('##### #.... #.... ####. #.... #.... #####'),
  F: G('##### #.... #.... ####. #.... #.... #....'),
  G: G('.###. #...# #.... #.### #...# #...# .###.'),
  H: G('#...# #...# #...# ##### #...# #...# #...#'),
  I: G('### .#. .#. .#. .#. .#. ###'),
  J: G('...# ...# ...# ...# #..# #..# .##.'),
  K: G('#...# #..#. #.#.. ##... #.#.. #..#. #...#'),
  L: G('#... #... #... #... #... #... ####'),
  M: G('#...# ##.## #.#.# #.#.# #...# #...# #...#'),
  N: G('#...# ##..# #.#.# #..## #...# #...# #...#'),
  O: G('.###. #...# #...# #...# #...# #...# .###.'),
  P: G('####. #...# #...# ####. #.... #.... #....'),
  Q: G('.###. #...# #...# #...# #.#.# #..#. .##.#'),
  R: G('####. #...# #...# ####. #.#.. #..#. #...#'),
  S: G('.###. #...# #.... .###. ....# #...# .###.'),
  T: G('##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..'),
  U: G('#...# #...# #...# #...# #...# #...# .###.'),
  V: G('#...# #...# #...# #...# #...# .#.#. ..#..'),
  W: G('#...# #...# #...# #.#.# #.#.# ##.## #...#'),
  X: G('#...# #...# .#.#. ..#.. .#.#. #...# #...#'),
  Y: G('#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..'),
  Z: G('##### ....# ...#. ..#.. .#... #.... #####'),

  a: G('..... ..... .###. ....# .#### #...# .####'),
  b: G('#.... #.... ####. #...# #...# #...# ####.'),
  c: G('.... .... .### #... #... #... .###'),
  d: G('....# ....# .#### #...# #...# #...# .####'),
  e: G('..... ..... .###. #...# ##### #.... .###.'),
  f: G('..## .#.. #### .#.. .#.. .#.. .#..'),
  g: G('..... ..... .#### #...# #...# #...# .#### ....# .###.'),
  h: G('#.... #.... ####. #...# #...# #...# #...#'),
  i: G('# . # # # # #'),
  j: G('..# ... ..# ..# ..# ..# ..# ..# ##.'),
  k: G('#... #... #..# #.#. ##.. #.#. #..#'),
  l: G('#. #. #. #. #. #. .#'),
  m: G('..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#'),
  n: G('..... ..... ####. #...# #...# #...# #...#'),
  o: G('..... ..... .###. #...# #...# #...# .###.'),
  p: G('..... ..... ####. #...# #...# #...# ####. #.... #....'),
  q: G('..... ..... .#### #...# #...# #...# .#### ....# ....#'),
  r: G('.... .... #.## ##.. #... #... #...'),
  s: G('..... ..... .#### #.... .###. ....# ####.'),
  t: G('.#. .#. ### .#. .#. .#. ..#'),
  u: G('..... ..... #...# #...# #...# #...# .####'),
  v: G('..... ..... #...# #...# #...# .#.#. ..#..'),
  w: G('..... ..... #...# #.#.# #.#.# #.#.# .#.#.'),
  x: G('..... ..... #...# .#.#. ..#.. .#.#. #...#'),
  y: G('..... ..... #...# #...# #...# #...# .#### ....# .###.'),
  z: G('..... ..... ##### ...#. ..#.. .#... #####'),

  0: G('.###. #...# #..## #.#.# ##..# #...# .###.'),
  1: G('.#. ##. .#. .#. .#. .#. ###'),
  2: G('.###. #...# ....# ...#. ..#.. .#... #####'),
  3: G('.###. #...# ....# ..##. ....# #...# .###.'),
  4: G('...#. ..##. .#.#. #..#. ##### ...#. ...#.'),
  5: G('##### #.... ####. ....# ....# #...# .###.'),
  6: G('..##. .#... #.... ####. #...# #...# .###.'),
  7: G('##### ....# ...#. ..#.. .#... .#... .#...'),
  8: G('.###. #...# #...# .###. #...# #...# .###.'),
  9: G('.###. #...# #...# .#### ....# ...#. .##..'),

  '.': G('. . . . . . #'),
  ',': G('.. .. .. .. .. .# .# #.'),
  '!': G('# # # # # . #'),
  '?': G('.###. #...# ....# ...#. ..#.. ..... ..#..'),
  ':': G('. . # . . . #'),
  ';': G('.. .. .# .. .. .# .# #.'),
  "'": G('# #'),
  '"': G('#.# #.#'),
  '-': G('... ... ... ###'),
  '+': G('..... ..#.. ..#.. ##### ..#.. ..#..'),
  '=': G('.... .... #### .... ####'),
  '/': G('....# ...#. ...#. ..#.. .#... .#... #....'),
  '(': G('.# #. #. #. #. #. .#'),
  ')': G('#. .# .# .# .# .# #.'),
  '[': G('## #. #. #. #. #. ##'),
  ']': G('## .# .# .# .# .# ##'),
  '&': G('.##.. #..#. #.#.. .#... #.#.# #..#. .##.#'),
  '%': G('##... ##..# ...#. ..#.. .#... #..## ...##'),
  '*': G('..... #.#.# .###. ##### .###. #.#.#'),
  '#': G('.#.#. ##### .#.#. .#.#. ##### .#.#.'),
  '<': G('...# ..#. .#.. #... .#.. ..#. ...#'),
  '>': G('#... .#.. ..#. ...# ..#. .#.. #...'),
  _: G('.... .... .... .... .... .... ####'),
  // Decorative glyphs mapped to Unicode code points.
  '♥': G('....... .##.##. ####### ####### .#####. ..###.. ...#...'), // heart
  '…': G('..... ..... ..... ..... ..... ..... #.#.#'), // ellipsis
};

const SPACE_ADVANCE = 3;

/**
 * Render all glyphs into a white atlas and return { raster, xml }.
 * White ink lets the game tint text to any colour.
 */
export function buildFont(face, pngFile) {
  const entries = Object.entries(GLYPHS);
  const atlasWidth = 128;
  const placements = [];
  let x = 1;
  let y = 1;
  for (const [ch, rows] of entries) {
    const w = Math.max(...rows.map((r) => r.length));
    if (x + w + 1 > atlasWidth) {
      x = 1;
      y += FONT_CELL_HEIGHT + 1;
    }
    placements.push({ ch, rows, x, y, w });
    x += w + 1;
  }
  const atlasHeight = y + FONT_CELL_HEIGHT + 1;
  const raster = new Raster(atlasWidth, atlasHeight);
  const ink = hex('#ffffff');
  for (const p of placements) {
    p.rows.forEach((row, ry) => {
      [...row].forEach((cell, rx) => {
        if (cell === '#') raster.set(p.x + rx, p.y + ry, ink);
      });
    });
  }
  const chars = placements.map(
    (p) =>
      `    <char id="${p.ch.codePointAt(0)}" x="${p.x}" y="${p.y}" width="${p.w}" height="${FONT_CELL_HEIGHT}" xoffset="0" yoffset="0" xadvance="${p.w + 1}" page="0" chnl="15"/>`
  );
  chars.push(`    <char id="32" x="0" y="0" width="0" height="0" xoffset="0" yoffset="0" xadvance="${SPACE_ADVANCE}" page="0" chnl="15"/>`);
  const xml = `<?xml version="1.0"?>
<font>
  <info face="${face}" size="${FONT_CELL_HEIGHT}" bold="0" italic="0" charset="" unicode="1" stretchH="100" smooth="0" aa="1" padding="0,0,0,0" spacing="1,1"/>
  <common lineHeight="${FONT_LINE_HEIGHT}" base="${FONT_BASELINE}" scaleW="${atlasWidth}" scaleH="${atlasHeight}" pages="1" packed="0"/>
  <pages>
    <page id="0" file="${pngFile}"/>
  </pages>
  <chars count="${chars.length}">
${chars.join('\n')}
  </chars>
</font>
`;
  return { raster, xml };
}

/** Stamp a string into a raster using the glyph table (used to paint signs on buildings). */
export function drawText(raster, text, x, y, color) {
  let cx = x;
  for (const ch of text) {
    if (ch === ' ') { cx += SPACE_ADVANCE; continue; }
    const rows = GLYPHS[ch];
    if (!rows) continue;
    rows.forEach((row, ry) => [...row].forEach((cell, rx) => { if (cell === '#') raster.set(cx + rx, y + ry, color); }));
    cx += Math.max(...rows.map((r) => r.length)) + 1;
  }
  return cx - x - 1;
}

export function measureText(text) {
  let w = 0;
  for (const ch of text) {
    if (ch === ' ') { w += SPACE_ADVANCE; continue; }
    const rows = GLYPHS[ch];
    if (rows) w += Math.max(...rows.map((r) => r.length)) + 1;
  }
  return Math.max(0, w - 1);
}
