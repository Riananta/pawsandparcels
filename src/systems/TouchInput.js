// Shared state between the on-screen touch controls (HUDScene) and MovementSystem (GameScene).

const coarsePointer = () => window.matchMedia?.('(pointer: coarse)').matches ?? false;

export const TouchInput = {
  /** Joystick direction, normalised (length 0 or 1). */
  x: 0,
  y: 0,
  active: false,

  /** True once we believe the player is using a touch screen (shows touch controls and tap icons). */
  enabled: coarsePointer(),
  listeners: new Set(),

  setVector(x, y) {
    const len = Math.hypot(x, y);
    this.x = len ? x / len : 0;
    this.y = len ? y / len : 0;
    this.active = len > 0;
  },

  release() {
    this.x = 0;
    this.y = 0;
    this.active = false;
  },

  enable() {
    if (this.enabled) return;
    this.enabled = true;
    this.listeners.forEach((fn) => fn(true));
  },

  /** @returns unsubscribe function */
  onEnabled(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },
};

// Hybrid devices (touch laptops, tablets with a mouse): turn touch UI on at the first real touch.
window.addEventListener('touchstart', () => TouchInput.enable(), { once: true, passive: true });
