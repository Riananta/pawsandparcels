import { GAME_WIDTH, GAME_HEIGHT } from './constants.js';

/**
 * Size the game container for the current window.
 * Prefers an integer multiple of 640x360 (perfectly square pixels). When that would
 * waste too much of the screen (typical on phones and tablets), it fills the screen
 * with a fractional scale instead: slightly uneven pixels, but a much bigger game.
 */
export function setupPixelPerfectScaling(game, parentId = 'game-root') {
  const parent = document.getElementById(parentId);

  const apply = () => {
    const viewport = window.visualViewport;
    const width = viewport ? viewport.width : window.innerWidth;
    const height = viewport ? viewport.height : window.innerHeight;
    const ratio = Math.min(width / GAME_WIDTH, height / GAME_HEIGHT);
    const integer = Math.floor(ratio);
    const scale = integer >= 1 && integer / ratio >= 0.8 ? integer : ratio;
    parent.style.width = `${Math.floor(GAME_WIDTH * scale)}px`;
    parent.style.height = `${Math.floor(GAME_HEIGHT * scale)}px`;
    game.scale.refresh();
  };

  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', () => setTimeout(apply, 150));
  window.visualViewport?.addEventListener('resize', apply);
  document.addEventListener('fullscreenchange', () => requestAnimationFrame(apply));
  apply();
  return apply;
}
