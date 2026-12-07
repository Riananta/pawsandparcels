import { gameState } from './GameState.js';
import { FRIENDSHIP } from '../config/economy.js';

/**
 * Lightweight friendship points per villager (saved in `relationships`).
 * Phase 5 will add dialogue and rewards per heart level; for now points come from mail.
 */
export const RelationshipSystem = {
  points(characterId) {
    return gameState.data.relationships[characterId] ?? 0;
  },

  hearts(characterId) {
    return Math.min(FRIENDSHIP.maxHearts, Math.floor(this.points(characterId) / FRIENDSHIP.pointsPerHeart));
  },

  add(characterId, amount) {
    if (!characterId || !Number.isFinite(amount) || amount <= 0) return;
    const max = FRIENDSHIP.maxHearts * FRIENDSHIP.pointsPerHeart;
    gameState.data.relationships[characterId] = Math.min(max, this.points(characterId) + amount);
    gameState.markDirty();
  },
};
