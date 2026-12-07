// Desa Paws: the first explorable map (64 x 44 tiles = 1024 x 704 px).
// Ground is painted with simple shape operations (tile coordinates); props use pixel
// coordinates for their bottom-centre "feet" so they y-sort correctly against Jumbo.

import { LOCATIONS, doorOf, mailboxOf } from '../locations.js';

const T = 16;
const t = (tiles) => tiles * T;

// ------------------------------------------------------------------ helpers

function fenceRow(x0, x1, ty, gaps = []) {
  const props = [];
  for (let tx = x0; tx <= x1; tx++) {
    if (gaps.includes(tx)) continue;
    props.push({ type: 'fence-h', x: t(tx) + 8, y: t(ty) + 14 });
  }
  return props;
}

function fenceColumn(tx, y0, y1) {
  const props = [];
  for (let ty = y0; ty <= y1; ty++) props.push({ type: 'fence-v', x: t(tx) + 8, y: t(ty) + 16 });
  return props;
}

/** Flowers on every tile of a soil bed. */
function flowerBed(x0, y0, w, h, colour) {
  const props = [];
  for (let ty = y0; ty < y0 + h; ty++) {
    for (let tx = x0; tx < x0 + w; tx++) props.push({ type: 'flowers', x: t(tx) + 8, y: t(ty) + 15, colour });
  }
  return props;
}

function building(locationId) {
  const loc = LOCATIONS[locationId];
  return { type: loc.prop, x: loc.mapPosition.x + loc.size.w / 2, y: loc.mapPosition.y + loc.size.h, locationId };
}

function mailbox(locationId) {
  const pos = mailboxOf(LOCATIONS[locationId]);
  return { type: 'mailbox', ...pos, locationId };
}

function door(locationId, verb, lines) {
  const pos = doorOf(LOCATIONS[locationId]);
  return { id: `door_${locationId}`, x: pos.x, y: pos.y + 3, radius: 14, verb, name: LOCATIONS[locationId].name, lines };
}

/** Trees around the map edge so the village feels enclosed by forest. */
function forestBorder(width, height) {
  const props = [];
  const kinds = ['tree-oak', 'tree-round', 'tree-oak'];
  let i = 0;
  for (let x = 8; x < width; x += 26) {
    props.push({ type: kinds[i++ % 3], x: x + ((i * 7) % 9) - 4, y: 30 + ((i * 5) % 7) });
    props.push({ type: kinds[i++ % 3], x: x + ((i * 5) % 11) - 5, y: height - 2 - ((i * 3) % 5) });
  }
  for (let y = 66; y < height - 30; y += 30) {
    props.push({ type: kinds[i++ % 3], x: 10 + ((i * 3) % 6), y });
    props.push({ type: kinds[i++ % 3], x: width - 10 - ((i * 7) % 6), y });
  }
  return props;
}

// ------------------------------------------------------------------ map

const WIDTH_TILES = 64;
const HEIGHT_TILES = 44;

export const VILLAGE_MAP = {
  id: 'village',
  name: 'Desa Paws',
  widthTiles: WIDTH_TILES,
  heightTiles: HEIGHT_TILES,
  playerSpawn: { x: 592, y: 186, facing: 'down' },
  outdoor: true,

  /** Painted in order; later operations overwrite earlier ones. Units: tiles. */
  ground: [
    { op: 'fill', terrain: 'grass' },
    // village square + path to the post office
    { op: 'rect', terrain: 'plaza', x: 28, y: 13, w: 18, h: 11 },
    { op: 'rect', terrain: 'path', x: 36, y: 10, w: 2, h: 3 },
    // west road and house paths
    { op: 'rect', terrain: 'path', x: 3, y: 18, w: 25, h: 2 },
    { op: 'rect', terrain: 'path', x: 8, y: 13, w: 2, h: 5 },
    { op: 'rect', terrain: 'path', x: 19, y: 13, w: 2, h: 5 },
    // lane down to Cireng's corner and the park
    { op: 'rect', terrain: 'path', x: 14, y: 20, w: 2, h: 10 },
    { op: 'rect', terrain: 'path', x: 4, y: 30, w: 44, h: 2 },
    { op: 'rect', terrain: 'path', x: 7, y: 29, w: 2, h: 1 },
    // south road from the square
    { op: 'rect', terrain: 'path', x: 36, y: 24, w: 2, h: 6 },
    // east road + Zolo's path
    { op: 'rect', terrain: 'path', x: 46, y: 18, w: 15, h: 2 },
    { op: 'rect', terrain: 'path', x: 52, y: 12, w: 2, h: 6 },
    // park loop
    { op: 'rect', terrain: 'path', x: 26, y: 32, w: 2, h: 6 },
    { op: 'rect', terrain: 'path', x: 26, y: 37, w: 12, h: 2 },
    // flower garden beds
    { op: 'rect', terrain: 'soil', x: 49, y: 23, w: 4, h: 2 },
    { op: 'rect', terrain: 'soil', x: 55, y: 23, w: 4, h: 2 },
    { op: 'rect', terrain: 'soil', x: 49, y: 26, w: 4, h: 1 },
    { op: 'rect', terrain: 'soil', x: 55, y: 26, w: 4, h: 1 },
    // pond
    { op: 'ellipse', terrain: 'sand', cx: 53, cy: 36.5, rx: 10, ry: 6.5 },
    { op: 'ellipse', terrain: 'water', cx: 53.5, cy: 37, rx: 8, ry: 4.8 },
  ],

  props: [
    // buildings
    building('post_office'),
    building('house_putih'),
    building('house_oyeng'),
    building('house_cireng'),
    building('house_zolo'),

    // mailboxes
    { type: 'mailbox', x: 562, y: 178, locationId: 'post_office' },
    mailbox('house_putih'),
    mailbox('house_oyeng'),
    mailbox('house_cireng'),
    mailbox('house_zolo'),

    // village square
    { type: 'fountain', x: 592, y: 316 },
    { type: 'bench', x: 532, y: 362, id: 'bench_square_w' },
    { type: 'bench', x: 652, y: 362, id: 'bench_square_e' },
    { type: 'lamp', x: 458, y: 226 },
    { type: 'lamp', x: 726, y: 226 },
    { type: 'lamp', x: 458, y: 376 },
    { type: 'lamp', x: 726, y: 376 },
    { type: 'sign', x: 560, y: 222, id: 'sign_square' },
    { type: 'bush-flowers', x: 470, y: 300 },
    { type: 'bush-flowers', x: 714, y: 300 },

    // around the post office
    { type: 'bush', x: 520, y: 166 },
    { type: 'bush-flowers', x: 664, y: 166 },
    { type: 'tree-round', x: 700, y: 120 },
    { type: 'tree-oak', x: 488, y: 112 },
    { type: 'flowers', x: 628, y: 176, colour: 0 },
    { type: 'flowers', x: 644, y: 180, colour: 1 },

    // residential lane
    { type: 'tree-oak', x: 232, y: 196 },
    { type: 'tree-blossom', x: 404, y: 160 },
    { type: 'tree-round', x: 420, y: 262 },
    { type: 'bush', x: 88, y: 214 },
    { type: 'bush-flowers', x: 200, y: 214 },
    { type: 'bush', x: 376, y: 214 },
    { type: 'lamp', x: 252, y: 284 },
    { type: 'sign', x: 40, y: 284, id: 'sign_west' },
    { type: 'tree-oak', x: 60, y: 108 },
    { type: 'tree-round', x: 230, y: 410 },
    { type: 'bush', x: 196, y: 456 },
    { type: 'tree-blossom', x: 300, y: 420 },
    { type: 'bush-flowers', x: 64, y: 470 },
    { type: 'tree-oak', x: 360, y: 360 },

    // flower garden (fenced, entrance from the east road)
    ...fenceRow(47, 60, 20, [53, 54]),
    ...fenceColumn(47, 21, 26),
    ...fenceColumn(60, 21, 26),
    ...fenceRow(47, 60, 27),
    ...flowerBed(49, 23, 4, 2, 0),
    ...flowerBed(55, 23, 4, 2, 1),
    ...flowerBed(49, 26, 4, 1, 2),
    ...flowerBed(55, 26, 4, 1, 3),
    { type: 'sign', x: 834, y: 320, id: 'sign_garden' },
    { type: 'tree-blossom', x: 984, y: 250 },
    { type: 'tree-round', x: 940, y: 130 },
    { type: 'bush-flowers', x: 778, y: 182 },

    // park
    { type: 'bench', x: 520, y: 548, id: 'bench_park_w' },
    { type: 'bench', x: 640, y: 548, id: 'bench_park_e' },
    { type: 'lamp', x: 580, y: 536 },
    { type: 'tree-oak', x: 400, y: 560 },
    { type: 'tree-blossom', x: 470, y: 640 },
    { type: 'tree-round', x: 660, y: 640 },
    { type: 'tree-oak', x: 720, y: 560 },
    { type: 'tree-blossom', x: 340, y: 610 },
    { type: 'bush-flowers', x: 560, y: 650 },
    { type: 'bush', x: 600, y: 610 },
    { type: 'rock', x: 380, y: 520 },

    // pond
    { type: 'reeds', x: 726, y: 572 },
    { type: 'reeds', x: 742, y: 600 },
    { type: 'reeds', x: 980, y: 560 },
    { type: 'reeds', x: 990, y: 600 },
    { type: 'lily-pad', x: 820, y: 600 },
    { type: 'lily-pad', x: 900, y: 580 },
    { type: 'lily-pad', x: 870, y: 626 },
    { type: 'rock', x: 780, y: 540 },
    { type: 'rock', x: 940, y: 668 },
    { type: 'sign', x: 716, y: 500, id: 'sign_pond' },

    ...forestBorder(t(WIDTH_TILES), t(HEIGHT_TILES)),
  ],

  /** Scatter little wildflowers on plain grass. */
  scatter: [{ type: 'flowers', count: 70, seed: 7, margin: 3 }],

  /** Teks interaksi untuk prop tertentu (berdasarkan id prop) dan titik-titik interaksi. */
  interactions: {
    sign_square: {
      name: 'papan alun-alun',
      lines: [
        'ALUN-ALUN DESA PAWS',
        'Utara: Kantor Pos.  Timur: Taman Bunga.  Selatan: Taman dan Kolam.  Barat: Jalan Permukiman.',
      ],
    },
    sign_west: {
      name: 'papan petunjuk',
      lines: ['Jalan Permukiman. Rumah Putih dan Rumah Oyeng ada di utara jalan. Gang Selatan menuju Rumah Cireng.', 'Harap jalan pelan-pelan, ada kucing yang sedang tidur siang.'],
    },
    sign_garden: {
      name: 'papan taman',
      lines: ['Taman Bunga Warga. Boleh mencium bunga. Dilarang menggali. (Ini untukmu, Oyeng.)'],
    },
    sign_pond: {
      name: 'papan kolam',
      lines: ['Kolam Teratai. Dilarang memancing. Ikan-ikan adalah teman.'],
    },
    bench: {
      name: 'bangku',
      lines: ['Jumbo duduk sebentar dan memandangi awan yang berarak.', 'Ahh... nyaman sekali.'],
    },
    fountain: {
      lines: ['Air mancur bergemericik riang.', 'Ada koin berkilau di dasarnya. Itu bukan milik Jumbo.'],
    },
  },

  spots: [
    {
      ...door('post_office', 'Masuk', []),
      // Masuk ke dalam kantor pos (peta lain, adegan yang sama).
      warp: { mapId: 'post_office', x: 208, y: 236, facing: 'up' },
    },
    door('house_putih', 'Ketuk', ['Tok tok... Tidak ada jawaban.', 'Putih mungkin sedang di taman bunga, tempat yang sepi.']),
    door('house_oyeng', 'Ketuk', ['Tok tok... Tidak ada orang.', 'Oyeng pasti sedang tidur siang di suatu tempat. Mungkin di taman?']),
    door('house_cireng', 'Ketuk', ['Tok tok... Hening.', 'Cireng sedang jalan-jalan di gang, seperti biasa.']),
    door('house_zolo', 'Ketuk', ['Tok tok... Tidak ada jawaban.', 'Ada catatan di pintu: "DI KOLAM. JANGAN GANGGU." - Zolo']),
    {
      id: 'garden_beds_w',
      x: 816,
      y: 396,
      radius: 26,
      verb: 'Cium',
      name: 'bunga',
      lines: ['Hmm, wangi! ...', '...Hatchi! Jumbo bersin kecil.'],
    },
    {
      id: 'garden_beds_e',
      x: 912,
      y: 396,
      radius: 26,
      verb: 'Cium',
      name: 'bunga',
      lines: ['Bunga kuning ini wanginya seperti sinar matahari dan madu.'],
    },
    {
      id: 'pond_north',
      x: 852,
      y: 532,
      radius: 26,
      verb: 'Lihat',
      name: 'kolam',
      lines: ['Ikan-ikan kecil melesat di antara daun teratai.', 'Ekor Jumbo bergerak-gerak. Harus... tetap... profesional.'],
    },
    {
      id: 'pond_west',
      x: 744,
      y: 590,
      radius: 22,
      verb: 'Lihat',
      name: 'kolam',
      lines: ['Airnya sejuk dan jernih. Seekor katak berkata "kwek" lalu melompat pergi.'],
    },
  ],

  npcs: [
    { id: 'cat_putih', x: 864, y: 412, facing: 'down', wander: { radius: 14 } },
    { id: 'cat_oyeng', x: 580, y: 566, facing: 'down', wander: { radius: 0 } },
    { id: 'cat_cireng', x: 200, y: 312, facing: 'left', wander: { radius: 40 } },
    { id: 'cat_zolo', x: 780, y: 516, facing: 'right', wander: { radius: 18 } },
    { id: 'cat_sherif', x: 520, y: 314, facing: 'right', wander: { radius: 48 } },
  ],

  /** Named areas (pixels). Entering one shows its name. First match wins. */
  areas: [
    { name: 'Kantor Pos', x: 512, y: 32, w: 176, h: 176 },
    { name: 'Alun-alun Desa', x: 448, y: 208, w: 288, h: 176 },
    { name: 'Taman Bunga', x: 752, y: 320, w: 224, h: 128 },
    { name: 'Kolam Teratai', x: 680, y: 470, w: 344, h: 234 },
    { name: 'Taman Desa', x: 300, y: 470, w: 380, h: 234 },
    { name: 'Jalan Permukiman', x: 0, y: 96, w: 448, h: 384 },
  ],
};
