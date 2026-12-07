// Inside the post office: Jumbo's workplace and home (26 x 16 tiles = 416 x 256 px).
// The room is smaller than the screen, so GameScene centres the camera on it.
//
//   top wall .......... mail shelf (centre), bookshelf (right)
//   left .............. reception counter: Jumbo works behind it (north), customers wait in front (south)
//   right ............. stamping desk
//   bottom-right ...... living corner: cat bed (sleep = save), table, rug
//   bottom-left ....... decoration corner (Phase 6)
//   bottom-centre ..... front door back to the village

export const POST_OFFICE_MAP = {
  id: 'post_office',
  name: 'Kantor Pos',
  widthTiles: 26,
  heightTiles: 16,
  outdoor: false,
  playerSpawn: { x: 208, y: 236, facing: 'up' },

  ground: [
    { op: 'fill', terrain: 'floor' },
    // walls: 2 rows of wallpaper + wainscot, thin side and bottom walls
    { op: 'rect', terrain: 'wall', x: 0, y: 0, w: 26, h: 2 },
    { op: 'rect', terrain: 'wall_base', x: 0, y: 2, w: 26, h: 1 },
    { op: 'rect', terrain: 'wall_base', x: 0, y: 0, w: 1, h: 16 },
    { op: 'rect', terrain: 'wall_base', x: 25, y: 0, w: 1, h: 16 },
    { op: 'rect', terrain: 'wall_base', x: 0, y: 15, w: 26, h: 1 },
    // tiled floor behind the counter (the "staff only" side)
    { op: 'rect', terrain: 'tiles', x: 1, y: 3, w: 10, h: 4 },
    // door mat
    { op: 'rect', terrain: 'mat', x: 12, y: 14, w: 2, h: 2 },
  ],

  props: [
    // reception
    { type: 'counter', x: 96, y: 146 },
    { type: 'plant', x: 26, y: 64 },
    // mail storage
    { type: 'mail-shelf', x: 208, y: 56, id: 'mail_shelf' },
    { type: 'mail-sack', x: 248, y: 70 },
    { type: 'mail-sack', x: 170, y: 68 },
    // stamping desk
    { type: 'stamp-desk', x: 316, y: 100 },
    // living corner
    { type: 'bookshelf', x: 372, y: 56 },
    { type: 'rug', x: 340, y: 214 },
    { type: 'cat-bed', x: 360, y: 206, id: 'cat_bed' },
    { type: 'table', x: 306, y: 206 },
    { type: 'plant', x: 392, y: 236 },
    // decoration corner
    { type: 'rug', x: 64, y: 222 },
    { type: 'plant', x: 26, y: 236 },
  ],

  interactions: {},

  spots: [
    {
      id: 'po_exit',
      x: 208,
      y: 252,
      radius: 14,
      verb: 'Keluar',
      name: '',
      promptY: 228,
      warp: { mapId: 'village', x: 592, y: 186, facing: 'down' },
    },
    { id: 'counter', x: 96, y: 128, radius: 22, verb: 'Periksa', name: 'loket', action: 'counter', promptY: 104 },
    { id: 'stamp_desk', x: 316, y: 102, radius: 20, verb: 'Stempel', name: 'kartu pos', action: 'stamp', promptY: 58 },
    { id: 'mail_shelf', x: 208, y: 60, radius: 20, verb: 'Lihat', name: 'rak surat', action: 'journal', promptY: 10 },
    { id: 'cat_bed', x: 360, y: 206, radius: 18, verb: 'Tidur', name: '', action: 'sleep', promptY: 182 },
    {
      id: 'table',
      x: 306,
      y: 210,
      radius: 16,
      verb: 'Lihat',
      name: 'meja teh',
      promptY: 178,
      lines: ['Secangkir teh hangat dan sepiring biskuit ikan.', 'Hadiah dari Putih minggu lalu. Masih harum.'],
    },
    {
      id: 'bookshelf',
      x: 372,
      y: 60,
      radius: 18,
      verb: 'Baca',
      name: 'rak buku',
      promptY: 8,
      lines: ['"Panduan Lengkap Kucing Pos", "Seribu Tempat Tidur Siang", dan "Resep Biskuit Ikan".', 'Jumbo membaca satu halaman... lalu menguap.'],
    },
    {
      id: 'deco_corner',
      x: 64,
      y: 216,
      radius: 26,
      verb: 'Lihat',
      name: 'pojok dekorasi',
      promptY: 186,
      lines: ['Pojok ini masih agak kosong.', 'Nanti Jumbo bisa membeli perabot dan dekorasi dengan emas hasil mengantar surat. (Fase 6)'],
    },
  ],

  npcs: [],

  areas: [{ name: 'Kantor Pos', x: 0, y: 0, w: 416, h: 256 }],

  /** Where customers walk: in through the door, up the middle, then left to the counter. */
  reception: {
    door: { x: 208, y: 250 },
    path: [{ x: 208, y: 180 }, { x: 96, y: 176 }],
    waitFacing: 'up',
  },
};
