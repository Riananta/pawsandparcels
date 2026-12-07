import { DEPTH, TILE_SIZE } from '../utils/constants.js';
import { createRng, hash2D } from '../utils/helpers.js';
import { TERRAIN, ANIMATED_TILES, TILE } from '../data/tiles.js';
import { PROP_TYPES } from '../data/props.js';
import { LOCATIONS } from '../data/locations.js';
import { NPCS } from '../data/characters.js';

// ------------------------------------------------------------------ terrain

function paintTerrain(mapData) {
  const { widthTiles: W, heightTiles: H } = mapData;
  const grid = Array.from({ length: H }, () => new Array(W).fill('grass'));
  const set = (x, y, terrain) => {
    if (x >= 0 && y >= 0 && x < W && y < H) grid[y][x] = terrain;
  };
  for (const op of mapData.ground) {
    if (!TERRAIN[op.terrain]) throw new Error(`Unknown terrain "${op.terrain}" in map ${mapData.id}`);
    switch (op.op) {
      case 'fill':
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, op.terrain);
        break;
      case 'rect':
        for (let y = op.y; y < op.y + op.h; y++) for (let x = op.x; x < op.x + op.w; x++) set(x, y, op.terrain);
        break;
      case 'ellipse':
        for (let y = Math.floor(op.cy - op.ry); y <= Math.ceil(op.cy + op.ry); y++) {
          for (let x = Math.floor(op.cx - op.rx); x <= Math.ceil(op.cx + op.rx); x++) {
            const dx = (x + 0.5 - op.cx) / op.rx;
            const dy = (y + 0.5 - op.cy) / op.ry;
            if (dx * dx + dy * dy <= 1) set(x, y, op.terrain);
          }
        }
        break;
      default:
        throw new Error(`Unknown ground op "${op.op}"`);
    }
  }
  return grid;
}

function pickVariant(variants, x, y) {
  const total = variants.reduce((sum, [, w]) => sum + w, 0);
  let roll = hash2D(x, y, 99) * total;
  for (const [index, weight] of variants) {
    roll -= weight;
    if (roll < 0) return index;
  }
  return variants[0][0];
}

function resolveTiles(grid) {
  return grid.map((row, y) =>
    row.map((terrain, x) => {
      if (terrain === 'water') {
        const above = y > 0 ? grid[y - 1][x] : 'water';
        return above === 'water' ? TILE.WATER_A : TILE.WATER_TOP_A;
      }
      return pickVariant(TERRAIN[terrain].variants, x, y);
    })
  );
}

// ------------------------------------------------------------------ props

function createSolid(scene, solids, x, y, body) {
  const zone = scene.add.zone(Math.round(x - body.w / 2), Math.round(y - body.h), body.w, body.h).setOrigin(0, 0);
  solids.add(zone);
  return zone;
}

function createPropSprite(scene, prop, type) {
  const frame = type.texture === 'flowers' ? (prop.colour ?? 0) * 2 : type.frame;
  const sprite = scene.add.sprite(prop.x, prop.y, type.texture, frame).setOrigin(0.5, 1);
  sprite.setDepth(type.layer === 'ground' ? DEPTH.GROUND_DECOR : prop.y);
  if (type.animation) {
    const key = type.texture === 'flowers' ? `${type.animation}:${prop.colour ?? 0}` : type.animation;
    sprite.play({ key, delay: Math.floor(hash2D(prop.x, prop.y, 3) * 900) });
  }
  return sprite;
}

function ownerName(locationId) {
  const ownerId = LOCATIONS[locationId]?.ownerId;
  return NPCS[ownerId]?.name ?? null;
}

/** Turn a prop's interact config + map text into a plain interactable definition. */
function propInteraction(prop, type, mapData, spriteHeight) {
  const text = (prop.id && mapData.interactions[prop.id]) || mapData.interactions[prop.type] || {};
  const base = {
    id: prop.id ?? `${prop.type}_${prop.x}_${prop.y}`,
    x: prop.x,
    y: prop.y + (type.interact.offsetY ?? 0),
    radius: type.interact.radius,
    verb: type.interact.verb,
    promptY: prop.y - spriteHeight - 6,
  };

  if (prop.type === 'mailbox') {
    const owner = ownerName(prop.locationId);
    return owner
      ? { ...base, kind: 'mailbox', locationId: prop.locationId, name: `kotak surat ${owner}`, lines: [`Kotak surat ${owner}. Isinya kosong.`] }
      : {
        ...base,
        name: 'kotak surat kantor pos',
        lines: ['Kotak surat Kantor Pos. Warga juga bisa langsung datang ke loket di dalam.'],
      };
  }
  return { ...base, name: text.name ?? type.interact.name ?? prop.type, lines: text.lines ?? ['...'] };
}

function scatterProps(mapData, grid, occupied) {
  const result = [];
  for (const rule of mapData.scatter ?? []) {
    const rng = createRng(rule.seed);
    let placed = 0;
    let attempts = 0;
    while (placed < rule.count && attempts < rule.count * 30) {
      attempts++;
      const tx = rule.margin + Math.floor(rng() * (mapData.widthTiles - rule.margin * 2));
      const ty = rule.margin + Math.floor(rng() * (mapData.heightTiles - rule.margin * 2));
      if (grid[ty][tx] !== 'grass') continue;
      const x = tx * TILE_SIZE + 8;
      const y = ty * TILE_SIZE + 15;
      if (occupied.some((r) => x > r.x - 10 && x < r.x + r.w + 10 && y > r.y - 6 && y < r.y + r.h + 12)) continue;
      result.push({ type: rule.type, x, y, colour: Math.floor(rng() * 4) });
      placed++;
    }
  }
  return result;
}

// ------------------------------------------------------------------ public

/**
 * Build a map from data: ground tilemap, collision, props and interaction spots.
 * @returns world description used by GameScene
 */
export function buildWorld(scene, mapData) {
  const widthPx = mapData.widthTiles * TILE_SIZE;
  const heightPx = mapData.heightTiles * TILE_SIZE;

  const textureHeights = {};
  for (const type of Object.values(PROP_TYPES)) {
    const frame = scene.textures.getFrame(type.texture, type.frame);
    textureHeights[type.texture] = frame ? frame.height : 16;
  }

  // Ground
  const grid = paintTerrain(mapData);
  const tileIndices = resolveTiles(grid);
  const map = scene.make.tilemap({ tileWidth: TILE_SIZE, tileHeight: TILE_SIZE, width: mapData.widthTiles, height: mapData.heightTiles });
  const tileset = map.addTilesetImage('village-ground', 'tiles-village', TILE_SIZE, TILE_SIZE, 0, 0);
  const groundLayer = map.createBlankLayer('ground', tileset).setDepth(DEPTH.GROUND);
  groundLayer.putTilesAt(tileIndices, 0, 0);

  // Invisible collision layer for blocking terrain (water).
  const collisionLayer = map.createBlankLayer('collision', tileset).setVisible(false);
  grid.forEach((row, y) => row.forEach((terrain, x) => {
    if (TERRAIN[terrain].blocking) collisionLayer.putTileAt(0, x, y);
  }));
  collisionLayer.setCollision(0);

  // Props
  const solids = scene.physics.add.staticGroup();
  const sprites = [];
  const interactions = [];
  const occupied = [];
  const allProps = [...mapData.props];

  for (const prop of mapData.props) {
    const type = PROP_TYPES[prop.type];
    if (type?.body && type.body.w > 30) {
      occupied.push({ x: prop.x - type.body.w / 2, y: prop.y - textureHeights[type.texture], w: type.body.w, h: textureHeights[type.texture] });
    }
  }
  allProps.push(...scatterProps(mapData, grid, occupied));

  for (const prop of allProps) {
    const type = PROP_TYPES[prop.type];
    if (!type) {
      console.error(`[WorldBuilder] Unknown prop type "${prop.type}", skipped.`);
      continue;
    }
    const sprite = createPropSprite(scene, prop, type);
    sprites.push(sprite);
    if (type.body) createSolid(scene, solids, prop.x, prop.y, type.body);
    if (type.interact) interactions.push(propInteraction(prop, type, mapData, sprite.height));
  }
  solids.refresh();

  for (const spot of mapData.spots ?? []) interactions.push({ promptY: spot.y - 26, ...spot });

  // Water shimmer: swap animated tile pairs on a gentle timer.
  const animatedTiles = [];
  groundLayer.forEachTile((tile) => {
    if (ANIMATED_TILES.some(([a]) => a === tile.index)) animatedTiles.push(tile);
  });
  let flip = false;
  scene.time.addEvent({
    delay: 750,
    loop: true,
    callback: () => {
      flip = !flip;
      for (const tile of animatedTiles) {
        const pair = ANIMATED_TILES.find(([a, b]) => a === tile.index || b === tile.index);
        tile.index = flip ? pair[1] : pair[0];
      }
    },
  });

  return {
    id: mapData.id,
    widthPx,
    heightPx,
    grid,
    map,
    groundLayer,
    collisionLayer,
    solids,
    sprites,
    interactions,
    waterTiles: animatedTiles,
  };
}

/** Terrain name per tile (used by the map screen). */
export const buildTerrainGrid = paintTerrain;

/** Name of the area at a world position, or null. */
export function areaAt(mapData, x, y) {
  const area = mapData.areas.find((a) => x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h);
  return area ? area.name : null;
}

