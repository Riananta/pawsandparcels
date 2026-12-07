import Phaser from 'phaser';

/**
 * Global event bus so scenes and systems can talk without importing each other.
 * Always remove listeners on scene shutdown (see `bindEvents` helper below).
 */
export const EventBus = new Phaser.Events.EventEmitter();

export const EVENTS = Object.freeze({
  GOLD_CHANGED: 'gold:changed',
  OBJECTIVE_CHANGED: 'objective:changed',
  PROMPT_SHOW: 'prompt:show', // { verb, name }
  PROMPT_HIDE: 'prompt:hide',
  NOTIFY: 'notify', // { text, icon? }
  AREA_ENTERED: 'area:entered', // { name }
  DIALOGUE_OPEN: 'dialogue:open', // { lines: [{ speaker?, text }], onClose? }
  DIALOGUE_CLOSED: 'dialogue:closed',
  GAME_SAVED: 'game:saved',
  ACTION_PRESSED: 'input:action', // touch "paw" button (same as E)
  PAUSE_REQUESTED: 'input:pause', // touch pause button (same as Esc)
  JOURNAL_REQUESTED: 'input:journal', // touch bag button (same as I / J)
  MAP_REQUESTED: 'input:map', // touch map button (same as M)
  POSTAL_CHANGED: 'postal:changed', // { type: 'received' | 'stamped' | 'active' | 'delivered', card }
  REWARD: 'reward', // { amount, text } big "+30" popup
});

/**
 * Subscribe to several bus events and automatically unsubscribe when `scene` shuts down.
 * @param {Phaser.Scene} scene
 * @param {Record<string, Function>} handlers
 */
export function bindEvents(scene, handlers) {
  for (const [event, fn] of Object.entries(handlers)) EventBus.on(event, fn, scene);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    for (const [event, fn] of Object.entries(handlers)) EventBus.off(event, fn, scene);
  });
}
