// Small helpers for building pixel-perfect UI from the bitmap font and 9-slice panels.

import { FONT_KEY, UI_COLORS } from '../utils/constants.js';

export const FONT_SIZE = 9; // native size of the bitmap font
export const LINE_HEIGHT = 11;

/**
 * Bitmap text at an integer scale. Origin defaults to top-left.
 * @returns {Phaser.GameObjects.BitmapText}
 */
export function pixelText(scene, x, y, text, { color = UI_COLORS.ink, scale = 1, maxWidth = 0, lineSpacing = 2 } = {}) {
  const t = scene.add.bitmapText(Math.round(x), Math.round(y), FONT_KEY, text, FONT_SIZE * scale);
  t.setTint(color);
  t.setLineSpacing(lineSpacing * scale);
  if (maxWidth) t.setMaxWidth(maxWidth);
  return t;
}

/** Text with a 1px drop shadow, returned as a container. */
export function shadowText(scene, x, y, text, { color = UI_COLORS.cream, shadow = UI_COLORS.shadow, scale = 1 } = {}) {
  const back = pixelText(scene, scale, scale, text, { color: shadow, scale });
  const front = pixelText(scene, 0, 0, text, { color, scale });
  const container = scene.add.container(Math.round(x), Math.round(y), [back, front]);
  container.setSize(front.width + scale, front.height + scale);
  container.setText = (value) => {
    back.setText(value);
    front.setText(value);
    container.setSize(front.width + scale, front.height + scale);
  };
  container.textWidth = () => front.width;
  return container;
}

/** Cream 9-slice panel. Origin top-left. */
export function panel(scene, x, y, width, height, { dark = false } = {}) {
  return scene.add
    .nineslice(Math.round(x), Math.round(y), dark ? 'ui-panel-dark' : 'ui-panel', undefined, Math.round(width), Math.round(height), 5, 5, 5, 5)
    .setOrigin(0, 0);
}
