// Prompt text is "<phrase> <name>", e.g. "Bicara dengan Putih", "Ketuk pintu Rumah Oyeng".
const VERB_PHRASES = {
  Bicara: 'Bicara dengan',
  Ketuk: 'Ketuk pintu',
  Duduk: 'Duduk di',
  Masuk: 'Masuk ke',
};

export function promptLabel(verb, name) {
  const phrase = VERB_PHRASES[verb] ?? verb;
  return name ? `${phrase} ${name}` : phrase;
}

/**
 * Something Jumbo can interact with: a sign, a door, a cat...
 * Position is either fixed (x, y) or follows a game object (`follow`).
 */
export class Interactable {
  /**
   * @param {object} opts
   * @param {string} opts.id
   * @param {number} [opts.x]
   * @param {number} [opts.y]
   * @param {Phaser.GameObjects.Components.Transform} [opts.follow] game object to track
   * @param {number} opts.radius  how close the interaction point must be
   * @param {string} opts.verb    e.g. 'Baca', 'Bicara'
   * @param {string} [opts.name]  e.g. 'papan petunjuk'
   * @param {number} [opts.promptY] world y for the floating key icon
   * @param {() => string} [opts.labelFn] dynamic prompt text (e.g. a mailbox with mail for it)
   * @param {(interactable: Interactable) => void} opts.onInteract
   */
  constructor({ id, x = 0, y = 0, follow = null, radius, verb, name = '', promptY, labelFn = null, onInteract }) {
    if (typeof onInteract !== 'function') throw new Error(`Interactable "${id}" needs an onInteract handler`);
    this.id = id;
    this.fixed = { x, y };
    this.follow = follow;
    this.radius = radius;
    this.verb = verb;
    this.name = name;
    this.labelFn = labelFn;
    this.promptY = promptY;
    this.onInteract = onInteract;
    this.enabled = true;
  }

  get label() {
    return this.labelFn ? this.labelFn() : promptLabel(this.verb, this.name);
  }

  get x() {
    return this.follow ? this.follow.x : this.fixed.x;
  }

  get y() {
    return this.follow ? this.follow.y : this.fixed.y;
  }

  /** Where the floating "E" key appears. */
  get promptPosition() {
    if (this.follow) return { x: this.follow.x, y: this.follow.y - 36 };
    return { x: this.fixed.x, y: this.promptY ?? this.fixed.y - 22 };
  }
}
