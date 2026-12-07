import { VILLAGE_MAP } from './village.js';
import { POST_OFFICE_MAP } from './postOffice.js';

/** Every map by id. The player's current map id is stored in the save (player.mapId). */
export const MAPS = Object.freeze({
  [VILLAGE_MAP.id]: VILLAGE_MAP,
  [POST_OFFICE_MAP.id]: POST_OFFICE_MAP,
});

export const DEFAULT_MAP_ID = VILLAGE_MAP.id;

export function getMap(id) {
  return MAPS[id] ?? MAPS[DEFAULT_MAP_ID];
}
