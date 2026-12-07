import { GAME_WIDTH, GAME_HEIGHT, UI_COLORS } from '../utils/constants.js';
import { panel, pixelText } from './uiKit.js';

const BOX_W = 560;
const BOX_H = 66;
const PADDING = 12;
const CHARS_PER_SECOND = 55;

/**
 * Bottom-of-screen text box with a typewriter effect and a speaker name tab.
 * Used by the HUD for inspect text, and by DialogueScene (Mode B) under the portraits.
 */
export class DialogueBox {
  constructor(scene) {
    this.scene = scene;
    const x = Math.round((GAME_WIDTH - BOX_W) / 2);
    const y = GAME_HEIGHT - BOX_H - 10;

    this.container = scene.add.container(0, 0).setDepth(100).setVisible(false);
    this.box = panel(scene, x, y, BOX_W, BOX_H);
    this.nameTab = panel(scene, x + 10, y - 13, 60, 17, { dark: true });
    this.nameText = pixelText(scene, x + 18, y - 9, '', { color: UI_COLORS.cream });
    this.bodyText = pixelText(scene, x + PADDING, y + PADDING, '', { maxWidth: BOX_W - PADDING * 2, lineSpacing: 3 });
    this.arrow = scene.add.image(x + BOX_W - 14, y + BOX_H - 10, 'ui-arrow-down');
    scene.tweens.add({ targets: this.arrow, y: '+=2', duration: 350, yoyo: true, repeat: -1 });
    this.container.add([this.box, this.nameTab, this.nameText, this.bodyText, this.arrow]);

    this.lines = [];
    this.index = 0;
    this.visibleChars = 0;
    this.wrapped = '';
    this.onClose = null;
    this.onLineShown = null; // optional hook: called whenever a new line starts
  }

  get isOpen() {
    return this.container.visible;
  }

  get isTyping() {
    const line = this.lines[this.index];
    return Boolean(line) && this.visibleChars < this.wrapped.length;
  }

  /** @param {Array<string | {speaker?: string, text: string}>} lines */
  open(lines, onClose = null) {
    this.lines = lines.map((line) => (typeof line === 'string' ? { text: line } : line));
    if (!this.lines.length) return;
    this.index = 0;
    this.onClose = onClose;
    this.container.setVisible(true);
    this.showLine();
  }

  showLine() {
    const line = this.lines[this.index];
    this.visibleChars = 0;
    // Wrap the whole line up front so words don't jump between lines while typing.
    this.bodyText.setMaxWidth(BOX_W - PADDING * 2);
    this.bodyText.setText(line.text);
    this.wrapped = this.bodyText.getTextBounds(false).wrappedText || line.text;
    this.bodyText.setMaxWidth(0);
    this.bodyText.setText('');
    const hasSpeaker = Boolean(line.speaker);
    this.nameTab.setVisible(hasSpeaker);
    this.nameText.setVisible(hasSpeaker);
    if (hasSpeaker) {
      this.nameText.setText(line.speaker);
      this.nameTab.setSize(Math.max(40, this.nameText.width + 16), 17);
    }
    this.arrow.setVisible(false);
    this.onLineShown?.(line);
  }

  /** Finish the current line, or go to the next one, or close. */
  advance() {
    if (!this.isOpen) return;
    if (this.isTyping) {
      this.visibleChars = this.wrapped.length;
      this.renderText();
      return;
    }
    this.index += 1;
    if (this.index >= this.lines.length) this.close();
    else this.showLine();
  }

  close() {
    this.container.setVisible(false);
    const callback = this.onClose;
    this.onClose = null;
    this.lines = [];
    callback?.();
  }

  renderText() {
    this.bodyText.setText(this.wrapped.slice(0, Math.floor(this.visibleChars)));
    this.arrow.setVisible(!this.isTyping);
  }

  update(delta) {
    if (!this.isOpen || !this.isTyping) return;
    this.visibleChars = Math.min(this.wrapped.length, this.visibleChars + (CHARS_PER_SECOND * delta) / 1000);
    this.renderText();
  }
}
