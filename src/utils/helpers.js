import { TILE_SIZE } from './constants.js';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** Tile coordinate -> world pixel coordinate (top-left of the tile). */
export const tileToWorld = (tiles) => tiles * TILE_SIZE;

/** Deterministic pseudo-random value in [0, 1) for a 2D coordinate. */
export function hash2D(x, y, seed = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Small seeded RNG (mulberry32) for reproducible decoration scattering. */
export function createRng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Recursively fill missing keys of `target` from `defaults`.
 * Values already present in `target` win, unless their type is incompatible.
 */
export function mergeWithDefaults(target, defaults) {
  if (!isPlainObject(defaults)) return target === undefined ? defaults : target;
  const source = isPlainObject(target) ? target : {};
  const result = { ...source };
  for (const [key, defValue] of Object.entries(defaults)) {
    const value = source[key];
    if (value === undefined || value === null) {
      result[key] = structuredClone(defValue);
    } else if (isPlainObject(defValue)) {
      result[key] = mergeWithDefaults(value, defValue);
    } else if (Array.isArray(defValue) && !Array.isArray(value)) {
      result[key] = structuredClone(defValue);
    } else if (typeof defValue !== typeof value && !Array.isArray(defValue)) {
      result[key] = structuredClone(defValue);
    }
  }
  return result;
}

export const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);
