// Alamat di desa. Kartu pos menuju salah satu id ini (destinationId).
// mapPosition = pojok kiri-atas sprite bangunan (piksel dunia); pintu = tengah bawah bangunan.
// deliveryTier menentukan upah antar (lihat config/economy.js): makin jauh dari kantor pos, makin besar.

export const LOCATIONS = Object.freeze({
  post_office: {
    id: 'post_office',
    ownerId: 'jumbo',
    name: 'Kantor Pos',
    address: 'Alun-alun Utara 1',
    prop: 'post-office',
    mapPosition: { x: 528, y: 48 },
    size: { w: 128, h: 112 },
  },
  house_putih: {
    id: 'house_putih',
    ownerId: 'cat_putih',
    name: 'Rumah Putih',
    address: 'Jalan Permukiman 1 (atap biru)',
    hint: 'di ujung barat Jalan Permukiman, atapnya biru',
    prop: 'house-blue',
    mapPosition: { x: 96, y: 128 },
    size: { w: 96, h: 80 },
    deliveryTier: 'far',
  },
  house_oyeng: {
    id: 'house_oyeng',
    ownerId: 'cat_oyeng',
    name: 'Rumah Oyeng',
    address: 'Jalan Permukiman 2 (atap hijau)',
    hint: 'di Jalan Permukiman, sebelah barat alun-alun, atapnya hijau',
    prop: 'house-green',
    mapPosition: { x: 272, y: 128 },
    size: { w: 96, h: 80 },
    deliveryTier: 'normal',
  },
  house_cireng: {
    id: 'house_cireng',
    ownerId: 'cat_cireng',
    name: 'Rumah Cireng',
    address: 'Gang Selatan 3 (atap ungu)',
    hint: 'di gang barat daya, ikuti jalan setapak ke selatan, atapnya ungu',
    prop: 'house-plum',
    mapPosition: { x: 80, y: 384 },
    size: { w: 96, h: 80 },
    deliveryTier: 'far',
  },
  house_zolo: {
    id: 'house_zolo',
    ownerId: 'cat_zolo',
    name: 'Rumah Zolo',
    address: 'Jalan Timur 4 (atap hijau toska)',
    hint: 'di timur laut, dekat kantor pos, atapnya hijau toska',
    prop: 'house-teal',
    mapPosition: { x: 800, y: 112 },
    size: { w: 96, h: 80 },
    deliveryTier: 'nearby',
  },
});

/** Posisi pintu (tengah bawah bangunan). */
export function doorOf(location) {
  return { x: location.mapPosition.x + location.size.w / 2, y: location.mapPosition.y + location.size.h };
}

/** Kotak surat berdiri di kiri pintu depan. */
export function mailboxOf(location) {
  const door = doorOf(location);
  return { x: door.x - 26, y: door.y + 16 };
}

/** Rumah milik seekor kucing, atau null. */
export function homeOf(characterId) {
  return Object.values(LOCATIONS).find((loc) => loc.ownerId === characterId) ?? null;
}
