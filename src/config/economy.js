// Gold balancing. Every number the economy uses lives here so it is easy to tune.

/** Delivery pay by distance tier (see data/locations.js deliveryTier). */
export const DELIVERY_REWARDS = Object.freeze({
  nearby: 20,
  normal: 30,
  far: 45,
  special: 60,
});

/** Friendship points (see systems/RelationshipSystem.js). */
export const FRIENDSHIP = Object.freeze({
  deliveredToRecipient: 2,
  sentBySender: 1,
  pointsPerHeart: 3,
  maxHearts: 5,
});

/** Reception pacing: customers only come while Jumbo has few cards to handle. No timers, no pressure. */
export const RECEPTION = Object.freeze({
  maxOpenPostcards: 3, // no new customers while Jumbo carries this many undelivered cards
  firstVisitDelayMs: 1200,
  nextVisitDelayMs: [4000, 8000],
  walkSpeed: 40, // px per second
});
