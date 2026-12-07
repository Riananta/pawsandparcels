import { SaveSystem, createDefaultSave } from './SaveSystem.js';
import { EventBus, EVENTS } from './EventBus.js';

/**
 * Single in-memory source of truth for persistent game data.
 * Scenes read and change state only through this module; SaveSystem serialises it.
 */
class GameStateStore {
  constructor() {
    this.data = null;
    this.dirty = false;
  }

  get isLoaded() {
    return this.data !== null;
  }

  newGame() {
    this.data = createDefaultSave();
    this.dirty = true;
    this.save();
    return { status: 'new' };
  }

  continueGame() {
    const result = SaveSystem.load();
    this.data = result.data;
    this.dirty = false;
    return result;
  }

  /** Make sure some state exists (e.g. when GameScene is started directly while debugging). */
  ensureLoaded() {
    if (!this.isLoaded) this.continueGame();
  }

  save() {
    if (!this.data) return false;
    const ok = SaveSystem.save(this.data);
    if (ok) {
      this.dirty = false;
      EventBus.emit(EVENTS.GAME_SAVED);
    }
    return ok;
  }

  /** Save only if something changed since the last save. */
  autosave() {
    return this.dirty ? this.save() : false;
  }

  /** Flag the state as changed so the next autosave writes it. Systems that edit `data` directly call this. */
  markDirty() {
    this.dirty = true;
  }

  // ------------------------------------------------------------ player

  get player() {
    return this.data.player;
  }

  setPlayerPosition(x, y, facing) {
    const p = this.data.player;
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (p.x === rx && p.y === ry && p.facing === facing) return;
    p.x = rx;
    p.y = ry;
    p.facing = facing;
    this.dirty = true;
  }

  /** Move Jumbo to another map (post office <-> village). */
  setPlayerMap(mapId, x, y, facing) {
    this.data.player.mapId = mapId;
    this.setPlayerPosition(x, y, facing);
    this.dirty = true;
  }

  get gold() {
    return this.data.player.gold;
  }

  addGold(amount) {
    if (!Number.isInteger(amount) || amount <= 0) throw new Error(`Invalid gold amount: ${amount}`);
    this.data.player.gold += amount;
    this.dirty = true;
    EventBus.emit(EVENTS.GOLD_CHANGED, this.data.player.gold, amount);
  }

  /** @returns {boolean} false if the player cannot afford it. */
  spendGold(amount) {
    if (!Number.isInteger(amount) || amount <= 0) throw new Error(`Invalid gold amount: ${amount}`);
    if (this.data.player.gold < amount) return false;
    this.data.player.gold -= amount;
    this.dirty = true;
    EventBus.emit(EVENTS.GOLD_CHANGED, this.data.player.gold, -amount);
    return true;
  }

  // ------------------------------------------------------------ misc

  get objective() {
    return this.data.objective;
  }

  setObjective(text) {
    this.data.objective = text;
    this.dirty = true;
    EventBus.emit(EVENTS.OBJECTIVE_CHANGED, text);
  }

  recordInteraction() {
    this.data.stats.interactions += 1;
    this.dirty = true;
  }

  addPlayTime(ms) {
    this.data.stats.playTimeMs += ms;
  }
}

export const gameState = new GameStateStore();
