import { Settings } from './SettingsSystem.js';

/**
 * PLACEHOLDER sound effects, synthesised with the Web Audio API so the game has
 * feedback before real audio files exist (see ASSET_GUIDE.md for the planned files).
 * Every effect is short and soft. Volume follows the "Sound Effects" setting.
 */

let ctx = null;

function context() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    ctx = new AudioCtx();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(ac, { type = 'sine', from, to = from, start = 0, duration = 0.12, gain = 0.2 }) {
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + duration);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ac.master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function noise(ac, { start = 0, duration = 0.08, gain = 0.15, filter = 900 }) {
  const t0 = ac.currentTime + start;
  const length = Math.ceil(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const ch = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = filter;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(lp).connect(amp).connect(ac.master);
  src.start(t0);
}

const EFFECTS = {
  /** Soft thump + a little squish of ink. */
  stamp(ac) {
    tone(ac, { type: 'sine', from: 160, to: 60, duration: 0.18, gain: 0.5 });
    noise(ac, { duration: 0.1, gain: 0.25, filter: 700 });
    noise(ac, { start: 0.05, duration: 0.12, gain: 0.08, filter: 2400 });
  },
  /** Dabbing the paw on the ink pad. */
  ink(ac) {
    noise(ac, { duration: 0.09, gain: 0.12, filter: 1200 });
    tone(ac, { type: 'sine', from: 240, to: 180, duration: 0.08, gain: 0.08 });
  },
  /** Two-note chime: gold received. */
  coin(ac) {
    tone(ac, { type: 'triangle', from: 988, duration: 0.12, gain: 0.16 });
    tone(ac, { type: 'triangle', from: 1319, start: 0.08, duration: 0.22, gain: 0.16 });
  },
  /** Paper rustle: postcard handed over. */
  paper(ac) {
    noise(ac, { duration: 0.12, gain: 0.14, filter: 3500 });
    noise(ac, { start: 0.06, duration: 0.08, gain: 0.1, filter: 5000 });
  },
  /** Mailbox flap. */
  mailbox(ac) {
    tone(ac, { type: 'square', from: 420, to: 300, duration: 0.05, gain: 0.05 });
    tone(ac, { type: 'square', from: 300, to: 220, start: 0.07, duration: 0.06, gain: 0.05 });
  },
  /** Happy little jingle (success). */
  success(ac) {
    [523, 659, 784, 1047].forEach((f, i) => tone(ac, { type: 'triangle', from: f, start: i * 0.07, duration: 0.18, gain: 0.12 }));
  },
  /** Counter bell: a customer arrived. */
  bell(ac) {
    tone(ac, { type: 'sine', from: 1760, duration: 0.5, gain: 0.08 });
    tone(ac, { type: 'sine', from: 2637, duration: 0.3, gain: 0.04 });
  },
  /** Gentle "nope". */
  deny(ac) {
    tone(ac, { type: 'triangle', from: 330, to: 260, duration: 0.14, gain: 0.1 });
  },
  /** Menu move / select. */
  ui(ac) {
    tone(ac, { type: 'square', from: 880, duration: 0.03, gain: 0.025 });
  },
};

export const Sfx = {
  /** @param {keyof typeof EFFECTS} name */
  play(name) {
    const volume = Settings.get().sfxVolume;
    if (volume <= 0) return;
    const ac = context();
    if (!ac || !EFFECTS[name]) return;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (!ac.master) {
      ac.master = ac.createGain();
      ac.master.connect(ac.destination);
    }
    ac.master.gain.value = volume;
    try {
      EFFECTS[name](ac);
    } catch (error) {
      console.warn('[Sfx] could not play', name, error);
    }
  },
};
