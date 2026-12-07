import Phaser from 'phaser';
import { SCENES } from '../utils/constants.js';
import { EventBus, EVENTS, bindEvents } from '../systems/EventBus.js';
import { gameState } from '../systems/GameState.js';
import { HUD } from '../ui/HUD.js';
import { NotificationUI } from '../ui/NotificationUI.js';
import { DialogueBox } from '../ui/DialogueBox.js';
import { TouchControls } from '../ui/TouchControls.js';

/** Screen-space UI drawn on top of GameScene, unaffected by the world camera. */
export class HUDScene extends Phaser.Scene {
  constructor() {
    super(SCENES.HUD);
  }

  create() {
    this.hud = new HUD(this, { gold: gameState.gold, objective: gameState.objective });
    this.notifications = new NotificationUI(this);
    this.dialogue = new DialogueBox(this);
    this.dialogueOpenedAt = 0;

    bindEvents(this, {
      [EVENTS.GOLD_CHANGED]: (value, change) => this.hud.setGold(value, change),
      [EVENTS.OBJECTIVE_CHANGED]: (text) => this.hud.setObjective(text),
      [EVENTS.PROMPT_SHOW]: ({ label }) => !this.dialogue.isOpen && this.hud.showPrompt(label),
      [EVENTS.PROMPT_HIDE]: () => this.hud.hidePrompt(),
      [EVENTS.NOTIFY]: ({ text }) => this.notifications.toast(text),
      [EVENTS.AREA_ENTERED]: ({ name }) => this.notifications.showArea(name),
      [EVENTS.DIALOGUE_OPEN]: ({ lines }) => this.openDialogue(lines),
      [EVENTS.REWARD]: ({ amount, text }) => this.hud.showReward(amount, text),
    });

    const game = this.scene.get(SCENES.GAME);
    this.touch = new TouchControls(this, {
      // Movement UI only while Jumbo can actually walk (not in dialogue, stamping, menus...).
      canMove: () => !this.dialogue.isOpen && game.sys.isActive() && Boolean(game.player) && !game.player.locked,
      onAction: () => (this.dialogue.isOpen ? this.dialogue.advance() : EventBus.emit(EVENTS.ACTION_PRESSED)),
      onPause: () => EventBus.emit(EVENTS.PAUSE_REQUESTED),
      onJournal: () => EventBus.emit(EVENTS.JOURNAL_REQUESTED),
      onMap: () => EventBus.emit(EVENTS.MAP_REQUESTED),
    });

    // Tap anywhere to advance dialogue (touch screens).
    this.input.on('pointerdown', (pointer, over) => {
      if (!this.dialogue.isOpen || this.touch.isButton(over)) return;
      if (this.time.now - this.dialogueOpenedAt < 150) return;
      this.dialogue.advance();
    });

    // Advance dialogue with E / Space / Enter.
    this.input.keyboard.on('keydown', (event) => {
      if (!this.dialogue.isOpen) return;
      if (!['KeyE', 'Space', 'Enter'].includes(event.code)) return;
      // Ignore the same key press that opened the box.
      if (this.time.now - this.dialogueOpenedAt < 150) return;
      this.dialogue.advance();
    });
  }

  openDialogue(lines) {
    this.hud.hidePrompt();
    this.dialogueOpenedAt = this.time.now;
    this.dialogue.open(lines, () => EventBus.emit(EVENTS.DIALOGUE_CLOSED));
  }

  update(time, delta) {
    this.dialogue.update(delta);
    this.touch.update();
  }
}
