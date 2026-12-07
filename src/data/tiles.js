// Ground tileset indices for assets/environments/tilesets/village-ground.png.
// Order must match TILE_ORDER in tools/lib/world.mjs.

export const TILE = Object.freeze({
  GRASS_A: 0,
  GRASS_B: 1,
  GRASS_FLOWERS: 2,
  GRASS_CLOVER: 3,
  PATH_A: 4,
  PATH_B: 5,
  PLAZA_A: 6,
  PLAZA_B: 7,
  SAND_A: 8,
  SAND_B: 9,
  WATER_A: 10,
  WATER_B: 11,
  WATER_TOP_A: 12,
  WATER_TOP_B: 13,
  SOIL: 14,
  GRASS_TALL: 15,
  FLOOR_A: 16,
  FLOOR_B: 17,
  WALL: 18,
  WALL_BASE: 19,
  TILE_A: 20,
  TILE_B: 21,
  MAT: 22,
  VOID: 23,
});

/**
 * Terrain types used by map data. Each terrain picks a tile variant per cell
 * using weighted, position-seeded randomness so the map looks the same every load.
 */
export const TERRAIN = Object.freeze({
  grass: {
    variants: [
      [TILE.GRASS_A, 50],
      [TILE.GRASS_B, 30],
      [TILE.GRASS_CLOVER, 8],
      [TILE.GRASS_FLOWERS, 7],
      [TILE.GRASS_TALL, 5],
    ],
  },
  path: { variants: [[TILE.PATH_A, 60], [TILE.PATH_B, 40]] },
  plaza: { variants: [[TILE.PLAZA_A, 50], [TILE.PLAZA_B, 50]] },
  sand: { variants: [[TILE.SAND_A, 60], [TILE.SAND_B, 40]] },
  soil: { variants: [[TILE.SOIL, 1]] },
  water: { variants: [[TILE.WATER_A, 1]], blocking: true },
  // interiors
  floor: { variants: [[TILE.FLOOR_A, 60], [TILE.FLOOR_B, 40]] },
  tiles: { variants: [[TILE.TILE_A, 50], [TILE.TILE_B, 50]] },
  mat: { variants: [[TILE.MAT, 1]] },
  wall: { variants: [[TILE.WALL, 1]], blocking: true },
  wall_base: { variants: [[TILE.WALL_BASE, 1]], blocking: true },
  void: { variants: [[TILE.VOID, 1]], blocking: true },
});

/** Water shimmer: tiles swap between these pairs on a timer. */
export const ANIMATED_TILES = Object.freeze([
  [TILE.WATER_A, TILE.WATER_B],
  [TILE.WATER_TOP_A, TILE.WATER_TOP_B],
]);
