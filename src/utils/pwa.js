// Installable-app support: service worker registration, the "Install App" prompt,
// and fullscreen + landscape helpers for phones.

let deferredPrompt = null;
const listeners = new Set();

window.addEventListener('beforeinstallprompt', (event) => {
  // Keep the browser's install prompt so the main menu can show it on request.
  event.preventDefault();
  deferredPrompt = event;
  listeners.forEach((fn) => fn());
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  listeners.forEach((fn) => fn());
});

export function registerServiceWorker() {
  // Only in production builds: a caching worker would fight Vite's hot reload in dev.
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => console.warn('[PWA] Service worker failed:', error));
  });
}

export const Install = {
  /** Running as an installed app (home-screen icon)? */
  isStandalone() {
    return (
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  },

  isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  },

  /** The browser offered a one-tap install (Chrome/Edge on Android and desktop). */
  canPrompt() {
    return deferredPrompt !== null;
  },

  /** @returns {Promise<'accepted' | 'dismissed' | 'unavailable'>} */
  async prompt() {
    if (!deferredPrompt) return 'unavailable';
    const event = deferredPrompt;
    deferredPrompt = null;
    event.prompt();
    const choice = await event.userChoice;
    return choice.outcome;
  },

  onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

/** On touch devices, go fullscreen and lock to landscape. Must be called from a tap. */
export function enterMobileFullscreen(game) {
  if (Install.isStandalone() || game.scale.isFullscreen) return;
  try {
    game.scale.startFullscreen();
    window.screen.orientation?.lock?.('landscape').catch(() => {});
  } catch (error) {
    console.warn('[PWA] Fullscreen not available:', error);
  }
}
