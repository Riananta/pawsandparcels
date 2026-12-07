/** Tunable gameplay values. Change these instead of editing systems. */
export const GAMEPLAY = Object.freeze({
  player: {
    speed: 78, // px per second
    bodyWidth: 12,
    bodyHeight: 7,
    walkFrameRate: 9,
  },
  interaction: {
    reach: 12, // how far in front of the paws the "interaction point" sits
    defaultRadius: 18,
  },
  camera: {
    lerp: 0.14,
  },
  save: {
    autosaveIntervalMs: 15000,
  },
  startingGold: 50,
});
