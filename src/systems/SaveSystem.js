import { STORAGE_KEYS } from '../utils/constants.js';
import { isFiniteNumber, isPlainObject, mergeWithDefaults } from '../utils/helpers.js';
import { GAMEPLAY } from '../config/gameplay.js';
import { VILLAGE_MAP } from '../data/maps/village.js';
import { MAPS } from '../data/maps/index.js';

export const SAVE_VERSION = 2;

export const POSTCARD_STATUSES = Object.freeze(['received', 'stamped', 'ready', 'delivered']);
export const DEFAULT_OBJECTIVE = 'Masuk ke Kantor Pos';

/** A brand-new save. Every field the game persists must have a default here. */
export function createDefaultSave() {
  const spawn = VILLAGE_MAP.playerSpawn;
  return {
    version: SAVE_VERSION,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    player: {
      x: spawn.x,
      y: spawn.y,
      facing: spawn.facing,
      mapId: VILLAGE_MAP.id,
      gold: GAMEPLAY.startingGold,
    },
    objective: DEFAULT_OBJECTIVE,
    inventory: [],
    postcards: [],
    activePostcardId: null,
    postcardSerial: 0,
    receivedTemplates: [],
    completedDeliveries: [],
    relationships: {},
    equipment: {},
    ownedAccessories: [],
    decorations: [],
    unlockedAreas: ['village'],
    stats: { interactions: 0, playTimeMs: 0 },
  };
}

/**
 * Migrations upgrade old save versions one step at a time: MIGRATIONS[n] turns version n into n + 1.
 * Add an entry here whenever SAVE_VERSION is bumped.
 */
const MIGRATIONS = {
  // v2 (Phase 2-4): postal workflow fields; text is now Indonesian.
  1: (save) => ({
    ...save,
    version: 2,
    objective: DEFAULT_OBJECTIVE,
    activePostcardId: null,
    postcardSerial: 0,
    receivedTemplates: [],
    postcards: [],
  }),
};

function migrate(save) {
  let current = save;
  while (current.version < SAVE_VERSION) {
    const step = MIGRATIONS[current.version];
    if (!step) throw new Error(`No migration from save version ${current.version}`);
    current = step(current);
  }
  return current;
}

/** Repair values that would break the game, without throwing away the rest of the save. */
function sanitize(save) {
  const defaults = createDefaultSave();
  const clean = mergeWithDefaults(save, defaults);
  if (!isFiniteNumber(clean.player.x) || !isFiniteNumber(clean.player.y)) {
    clean.player.x = defaults.player.x;
    clean.player.y = defaults.player.y;
  }
  if (!isFiniteNumber(clean.player.gold) || clean.player.gold < 0) clean.player.gold = 0;
  clean.player.gold = Math.floor(clean.player.gold);
  if (!['down', 'up', 'left', 'right'].includes(clean.player.facing)) clean.player.facing = 'down';
  if (!MAPS[clean.player.mapId]) {
    clean.player.mapId = defaults.player.mapId;
    clean.player.x = defaults.player.x;
    clean.player.y = defaults.player.y;
  }

  // Postcards: drop entries that are not usable instead of crashing later.
  clean.postcards = clean.postcards.filter(
    (card) => isPlainObject(card) && typeof card.id === 'string' && POSTCARD_STATUSES.includes(card.status) && typeof card.recipientId === 'string'
  );
  for (const card of clean.postcards) {
    // Status and the stamped flag must agree: anything past "received" has been stamped.
    card.stamped = card.status !== 'received';
    if (!isFiniteNumber(card.reward) || card.reward < 0) card.reward = 0;
  }
  if (!clean.postcards.some((c) => c.id === clean.activePostcardId && c.status !== 'delivered')) clean.activePostcardId = null;
  clean.completedDeliveries = clean.completedDeliveries.filter((id) => typeof id === 'string');
  clean.receivedTemplates = clean.receivedTemplates.filter((id) => typeof id === 'string');
  if (!Number.isInteger(clean.postcardSerial) || clean.postcardSerial < 0) clean.postcardSerial = clean.postcards.length;
  for (const [id, points] of Object.entries(clean.relationships)) {
    if (!isFiniteNumber(points) || points < 0) delete clean.relationships[id];
  }
  return clean;
}

function storage() {
  try {
    return window.localStorage;
  } catch {
    return null; // e.g. storage disabled by the browser
  }
}

export const SaveSystem = {
  hasSave() {
    return Boolean(storage()?.getItem(STORAGE_KEYS.SAVE));
  },

  /**
   * @returns {{ data: object, status: 'ok' | 'missing' | 'corrupted' | 'migrated' | 'unavailable', error?: string }}
   */
  load() {
    const store = storage();
    if (!store) return { data: createDefaultSave(), status: 'unavailable' };
    const raw = store.getItem(STORAGE_KEYS.SAVE);
    if (!raw) return { data: createDefaultSave(), status: 'missing' };
    try {
      const parsed = JSON.parse(raw);
      if (!isPlainObject(parsed) || !isFiniteNumber(parsed.version)) throw new Error('Save has no version');
      if (parsed.version > SAVE_VERSION) throw new Error(`Save version ${parsed.version} is newer than the game`);
      const migrated = parsed.version < SAVE_VERSION;
      const data = sanitize(migrate(parsed));
      return { data, status: migrated ? 'migrated' : 'ok' };
    } catch (error) {
      // Keep the broken save around so it can be inspected / recovered by hand.
      try { store.setItem(STORAGE_KEYS.SAVE_BACKUP, raw); } catch { /* ignore */ }
      console.warn('[SaveSystem] Save data could not be read, starting fresh:', error);
      return { data: createDefaultSave(), status: 'corrupted', error: String(error.message ?? error) };
    }
  },

  /** @returns {boolean} true when the save was written. */
  save(data) {
    const store = storage();
    if (!store) return false;
    try {
      const payload = { ...data, version: SAVE_VERSION, updatedAt: Date.now() };
      store.setItem(STORAGE_KEYS.SAVE, JSON.stringify(payload));
      return true;
    } catch (error) {
      console.error('[SaveSystem] Failed to write save:', error);
      return false;
    }
  },

  clear() {
    storage()?.removeItem(STORAGE_KEYS.SAVE);
  },
};
