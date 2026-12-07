import { gameState } from './GameState.js';
import { EventBus, EVENTS } from './EventBus.js';
import { RelationshipSystem } from './RelationshipSystem.js';
import { POSTCARD_TEMPLATES, GENERIC_MESSAGES } from '../data/postcards.js';
import { NPCS, characterById } from '../data/characters.js';
import { LOCATIONS, homeOf } from '../data/locations.js';
import { DELIVERY_REWARDS, FRIENDSHIP, RECEPTION } from '../config/economy.js';

/**
 * The postal workflow: receive -> stamp -> (choose) -> deliver -> gold.
 * All rules live here, not in the UI, and every change goes through gameState so the save stays in sync.
 *
 * Status flow:
 *   received  waiting for the paw stamp
 *   stamped   stamped, sitting in Jumbo's bag
 *   ready     stamped and chosen as the active delivery (marker shown in the village)
 *   delivered done; gold paid exactly once
 */

export const STATUS_LABELS = Object.freeze({
  received: 'Belum distempel',
  stamped: 'Sudah distempel',
  ready: 'Siap diantar',
  delivered: 'Terkirim',
});

/** Result of a rule check. `reason` is a short Indonesian sentence the UI can show as-is. */
const fail = (code, reason) => ({ ok: false, code, reason });

function data() {
  return gameState.data;
}

function cardById(id) {
  return data().postcards.find((c) => c.id === id) ?? null;
}

function nameOf(characterId) {
  return characterById(characterId)?.name ?? '???';
}

function rewardFor(template, destination) {
  if (template.special) return DELIVERY_REWARDS.special;
  return DELIVERY_REWARDS[destination.deliveryTier] ?? DELIVERY_REWARDS.normal;
}

/** Pick the next postcard a customer brings: hand-written ones in order, then friendly random ones. */
function nextTemplate() {
  const received = new Set(data().receivedTemplates);
  const fresh = POSTCARD_TEMPLATES.find((t) => !received.has(t.id));
  if (fresh) return fresh;

  // Random card between two villagers who both exist; the recipient needs a house to receive mail.
  const senders = Object.keys(NPCS);
  const recipients = senders.filter((id) => homeOf(id));
  const serial = data().postcardSerial;
  const senderId = senders[(serial * 7 + 3) % senders.length];
  let recipientId = recipients[(serial * 5 + 1) % recipients.length];
  if (recipientId === senderId) recipientId = recipients[(recipients.indexOf(recipientId) + 1) % recipients.length];
  const message = `${GENERIC_MESSAGES[serial % GENERIC_MESSAGES.length]} - ${nameOf(senderId)}`;
  return { id: `generic_${serial}`, senderId, recipientId, message, generic: true };
}

export const PostalSystem = {
  // ------------------------------------------------------------ queries

  all() {
    return data().postcards;
  },

  get(id) {
    return cardById(id);
  },

  /** Cards Jumbo still has to handle (not delivered), oldest first. */
  open() {
    return data().postcards.filter((c) => c.status !== 'delivered');
  },

  delivered() {
    return data().postcards.filter((c) => c.status === 'delivered');
  },

  waitingForStamp() {
    return data().postcards.filter((c) => c.status === 'received');
  },

  deliverable() {
    return data().postcards.filter((c) => c.status === 'stamped' || c.status === 'ready');
  },

  active() {
    const card = cardById(data().activePostcardId);
    return card && card.status !== 'delivered' ? card : null;
  },

  /** Should a new customer come to the counter? Only while Jumbo isn't swamped. */
  wantsCustomer() {
    return this.open().length < RECEPTION.maxOpenPostcards;
  },

  /** The template the next customer will bring (does not change state). */
  peekNextTemplate() {
    return nextTemplate();
  },

  describe(card) {
    const destination = LOCATIONS[card.destinationId];
    return {
      sender: nameOf(card.senderId),
      recipient: nameOf(card.recipientId),
      destination: destination?.name ?? '???',
      address: destination?.address ?? '',
      hint: destination?.hint ?? '',
      status: STATUS_LABELS[card.status] ?? card.status,
    };
  },

  // ------------------------------------------------------------ actions

  /**
   * A customer hands over a postcard. Creates the instance from a template.
   * @returns {{ok: true, card: object} | {ok: false, reason: string}}
   */
  receive(template) {
    const destination = homeOf(template.recipientId);
    if (!destination) return fail('no_address', `${nameOf(template.recipientId)} belum punya alamat.`);
    if (data().receivedTemplates.includes(template.id)) return fail('duplicate', 'Kartu pos ini sudah diterima.');

    data().postcardSerial += 1;
    const card = {
      id: `postcard_${String(data().postcardSerial).padStart(3, '0')}`,
      templateId: template.id,
      senderId: template.senderId,
      recipientId: template.recipientId,
      destinationId: destination.id,
      message: template.message,
      special: Boolean(template.special),
      status: 'received',
      stamped: false,
      reward: rewardFor(template, destination),
      receivedAt: Date.now(),
    };
    data().postcards.push(card);
    if (!template.generic) data().receivedTemplates.push(template.id);
    RelationshipSystem.add(template.senderId, FRIENDSHIP.sentBySender);
    gameState.markDirty();
    gameState.save();
    EventBus.emit(EVENTS.POSTAL_CHANGED, { type: 'received', card });
    return { ok: true, card };
  },

  /** Paw-stamp one postcard. A card can only be stamped once. */
  stamp(id) {
    const card = cardById(id);
    if (!card) return fail('missing', 'Kartu pos tidak ditemukan.');
    if (card.status === 'delivered') return fail('delivered', 'Kartu pos ini sudah terkirim.');
    if (card.stamped || card.status !== 'received') return fail('already_stamped', 'Kartu pos ini sudah distempel.');
    card.stamped = true;
    card.status = 'stamped';
    card.stampedAt = Date.now();
    // The first stamped card becomes the active delivery automatically, so the marker appears.
    if (!this.active()) this.setActive(card.id, { silent: true });
    gameState.markDirty();
    gameState.save();
    EventBus.emit(EVENTS.POSTAL_CHANGED, { type: 'stamped', card });
    return { ok: true, card };
  },

  /** Choose which stamped card to deliver next (shows the marker). */
  setActive(id, { silent = false } = {}) {
    const card = cardById(id);
    if (!card) return fail('missing', 'Kartu pos tidak ditemukan.');
    if (card.status === 'received') return fail('not_stamped', 'Stempel dulu kartu pos ini di meja stempel.');
    if (card.status === 'delivered') return fail('delivered', 'Kartu pos ini sudah terkirim.');
    const previous = this.active();
    if (previous && previous.id !== card.id) previous.status = 'stamped';
    card.status = 'ready';
    data().activePostcardId = card.id;
    gameState.markDirty();
    if (!silent) {
      gameState.save();
      EventBus.emit(EVENTS.POSTAL_CHANGED, { type: 'active', card });
    }
    return { ok: true, card };
  },

  /**
   * What happens if Jumbo tries to deliver at `locationId` (mailbox) or to `recipientId` (in person).
   * Returns the card that would be delivered, or the reason nothing can be delivered here.
   */
  checkDelivery({ locationId = null, recipientId = null }) {
    const matches = (c) => (locationId ? c.destinationId === locationId : c.recipientId === recipientId);
    const forHere = this.open().filter(matches);
    if (!forHere.length) return fail('nothing_here', 'Tidak ada kartu pos untuk alamat ini.');
    // Prefer the active card, then any stamped one.
    const card = forHere.find((c) => c.id === data().activePostcardId && c.stamped) ?? forHere.find((c) => c.stamped);
    if (!card) {
      return fail('not_stamped', `Kartu pos untuk ${nameOf(forHere[0].recipientId)} belum distempel. Stempel dulu di kantor pos!`);
    }
    return { ok: true, card };
  },

  /**
   * Deliver a postcard. Verifies the stamp, the address/recipient, and that it wasn't delivered before;
   * pays the reward exactly once.
   */
  deliver(id, { locationId = null, recipientId = null }) {
    const card = cardById(id);
    if (!card) return fail('missing', 'Kartu pos tidak ditemukan.');
    if (card.status === 'delivered' || data().completedDeliveries.includes(card.id)) {
      return fail('delivered', 'Kartu pos ini sudah terkirim.');
    }
    if (!card.stamped || card.status === 'received') return fail('not_stamped', 'Kartu pos ini belum distempel.');
    if (locationId && card.destinationId !== locationId) return fail('wrong_address', 'Alamatnya salah. Cek lagi tujuan di jurnal (J).');
    if (recipientId && card.recipientId !== recipientId) return fail('wrong_recipient', `Kartu pos ini bukan untuk ${nameOf(recipientId)}.`);
    if (!locationId && !recipientId) return fail('no_target', 'Tidak ada tujuan.');

    card.status = 'delivered';
    card.deliveredAt = Date.now();
    data().completedDeliveries.push(card.id);
    if (data().activePostcardId === card.id) {
      data().activePostcardId = null;
      const next = this.deliverable()[0];
      if (next) this.setActive(next.id, { silent: true });
    }
    gameState.addGold(card.reward);
    RelationshipSystem.add(card.recipientId, FRIENDSHIP.deliveredToRecipient);
    gameState.markDirty();
    gameState.save();
    EventBus.emit(EVENTS.POSTAL_CHANGED, { type: 'delivered', card });
    return { ok: true, card, reward: card.reward };
  },

  // ------------------------------------------------------------ objective

  /** The HUD objective follows the postal state, so it is never stale. */
  objective(mapId) {
    const active = this.active();
    if (active) return `Antar ke ${LOCATIONS[active.destinationId]?.name ?? '???'}`;
    if (this.deliverable().length) return 'Pilih kartu pos di tas (I)';
    if (this.waitingForStamp().length) return mapId === 'post_office' ? 'Stempel kartu pos di meja' : 'Kembali ke Kantor Pos';
    return mapId === 'post_office' ? 'Layani pelanggan di loket' : 'Masuk ke Kantor Pos';
  },
};
