// Prop catalogue: how each kind of world object looks, collides and can be interacted with.
// Map files only place props by type; add new decoration kinds here.
//
// body:     collision footprint {w, h} anchored bottom-centre on the prop's (x, y); null = walk-through.
// interact: default interaction settings (anchor offset, radius, prompt verb).
// layer:    'ground' draws below everything that stands (lily pads, rugs...).

export const PROP_TYPES = Object.freeze({
  // nature
  'tree-oak': { texture: 'tree-oak', body: { w: 10, h: 6 } },
  'tree-round': { texture: 'tree-round', body: { w: 10, h: 6 } },
  'tree-blossom': { texture: 'tree-blossom', body: { w: 10, h: 6 } },
  bush: { texture: 'bush', body: { w: 13, h: 6 } },
  'bush-flowers': { texture: 'bush-flowers', body: { w: 13, h: 6 } },
  rock: { texture: 'rock', body: { w: 12, h: 5 } },
  reeds: { texture: 'reeds', body: null },
  'lily-pad': { texture: 'lily-pad', body: null, layer: 'ground' },
  flowers: { texture: 'flowers', body: null, animation: 'flowers:sway' },

  // village objects
  'fence-h': { texture: 'fence', frame: 0, body: { w: 16, h: 5 } },
  'fence-v': { texture: 'fence', frame: 1, body: { w: 6, h: 16 } },
  'fence-post': { texture: 'fence', frame: 2, body: { w: 6, h: 5 } },
  bench: {
    texture: 'bench',
    body: { w: 28, h: 8 },
    interact: { verb: 'Duduk', offsetY: -4, radius: 20 },
  },
  sign: {
    texture: 'sign',
    body: { w: 8, h: 4 },
    interact: { verb: 'Baca', offsetY: -4, radius: 16 },
  },
  lamp: { texture: 'lamp', body: { w: 6, h: 4 } },
  mailbox: {
    texture: 'mailbox',
    body: { w: 8, h: 4 },
    interact: { verb: 'Periksa', offsetY: -2, radius: 16 },
  },
  fountain: {
    texture: 'fountain',
    animation: 'fountain:flow',
    body: { w: 44, h: 22 },
    interact: { verb: 'Lihat', offsetY: -10, radius: 34, name: 'air mancur' },
  },

  // post office interior
  counter: { texture: 'counter', body: { w: 112, h: 18 } },
  'stamp-desk': { texture: 'stamp-desk', body: { w: 46, h: 16 } },
  'mail-shelf': { texture: 'mail-shelf', body: { w: 48, h: 8 } },
  bookshelf: { texture: 'bookshelf', body: { w: 32, h: 8 } },
  'cat-bed': { texture: 'cat-bed', body: { w: 28, h: 8 } },
  rug: { texture: 'rug', body: null, layer: 'ground' },
  plant: { texture: 'plant', body: { w: 10, h: 5 } },
  table: { texture: 'table', body: { w: 24, h: 8 } },
  'mail-sack': { texture: 'mail-sack', body: { w: 16, h: 6 } },

  // buildings (body leaves the top of the roof free so Jumbo can slip "behind" it)
  'post-office': { texture: 'post-office', body: { w: 116, h: 80 } },
  'house-blue': { texture: 'house-blue', body: { w: 84, h: 54 } },
  'house-green': { texture: 'house-green', body: { w: 84, h: 54 } },
  'house-plum': { texture: 'house-plum', body: { w: 84, h: 54 } },
  'house-teal': { texture: 'house-teal', body: { w: 84, h: 54 } },
});
