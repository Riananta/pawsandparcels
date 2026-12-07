import { STORAGE_KEYS } from '../utils/constants.js';
import { clamp, isPlainObject, mergeWithDefaults } from '../utils/helpers.js';

// Settings are stored separately from the save slot so they apply on the main
// menu (before any save exists) and survive "New Game".

const DEFAULT_SETTINGS = Object.freeze({
  musicVolume: 0.7,
  sfxVolume: 0.8,
  showInteractionHints: true,
});

let current = null;

function read() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const parsed = raw ? JSON.parse(raw) : {};
    return mergeWithDefaults(isPlainObject(parsed) ? parsed : {}, DEFAULT_SETTINGS);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export const Settings = {
  get() {
    if (!current) current = read();
    return current;
  },

  set(key, value) {
    const settings = this.get();
    if (!(key in DEFAULT_SETTINGS)) throw new Error(`Unknown setting "${key}"`);
    settings[key] = key.endsWith('Volume') ? clamp(Math.round(value * 10) / 10, 0, 1) : value;
    try {
      window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.warn('[Settings] Could not persist settings:', error);
    }
    return settings[key];
  },
};
