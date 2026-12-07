import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES, UI_COLORS } from '../utils/constants.js';
import { panel, pixelText } from '../ui/uiKit.js';
import { PostalSystem } from '../systems/PostalSystem.js';
import { RelationshipSystem } from '../systems/RelationshipSystem.js';
import { gameState } from '../systems/GameState.js';
import { Sfx } from '../systems/AudioSystem.js';
import { EventBus, EVENTS } from '../systems/EventBus.js';
import { LOCATIONS } from '../data/locations.js';
import { NPCS } from '../data/characters.js';
import { FRIENDSHIP } from '../config/economy.js';

const W = 480;
const H = 288;
const X = Math.round((GAME_WIDTH - W) / 2);
const Y = Math.round((GAME_HEIGHT - H) / 2);
const LIST_X = X + 14;
const LIST_Y = Y + 42;
const LIST_W = 190;
const ROW_H = 26;
const ROWS = 8;
const DETAIL_X = X + 220;
const DETAIL_W = W - 236;

const TABS = [
  { id: 'postcards', label: 'Kartu Pos' },
  { id: 'deliveries', label: 'Selesai' },
  { id: 'addresses', label: 'Alamat' },
  { id: 'villagers', label: 'Warga' },
];

/**
 * Bag + journal in one book: postcards being handled (I), completed deliveries (J),
 * known addresses and villagers. The world is paused while it is open.
 * Keyboard: A/D or Left/Right switch tabs, W/S move, E/Enter act, Esc/I/J close. Touch: tap.
 */
export class JournalScene extends Phaser.Scene {
  constructor() {
    super(SCENES.JOURNAL);
  }

  create(data) {
    this.tabIndex = Math.max(0, TABS.findIndex((t) => t.id === data.tab));
    this.selected = 0;
    this.scroll = 0;
    this.closing = false;

    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2a1f18, 0.5).setOrigin(0, 0).setInteractive();
    panel(this, X, Y, W, H);
    this.add.rectangle(DETAIL_X - 8, Y + 38, 1, H - 50, 0xc9a27c).setOrigin(0, 0);

    this.tabTexts = TABS.map((tab, i) => {
      const text = pixelText(this, X + 16 + i * 74, Y + 12, tab.label).setInteractive({ useHandCursor: true });
      text.on('pointerup', () => this.setTab(i));
      return text;
    });
    this.tabUnderline = this.add.rectangle(0, Y + 24, 10, 2, UI_COLORS.pink).setOrigin(0, 0);
    this.goldText = pixelText(this, X + W - 14, Y + 12, '', { color: UI_COLORS.gold }).setOrigin(1, 0);

    const close = pixelText(this, X + W - 12, Y + H - 18, 'Tutup [Esc]', { color: UI_COLORS.inkSoft }).setOrigin(1, 0);
    close.setInteractive({ useHandCursor: true }).on('pointerup', () => this.close());

    this.content = this.add.container(0, 0);
    this.input.keyboard.on('keydown', (e) => this.onKey(e));
    this.openedAt = this.time.now;
    this.render();
  }

  get tab() {
    return TABS[this.tabIndex].id;
  }

  setTab(i) {
    this.tabIndex = (i + TABS.length) % TABS.length;
    this.selected = 0;
    this.scroll = 0;
    Sfx.play('ui');
    this.render();
  }

  onKey(event) {
    if (this.time.now - this.openedAt < 120) return;
    switch (event.code) {
      case 'Escape':
      case 'KeyI':
      case 'KeyJ':
        this.close();
        break;
      case 'ArrowLeft':
      case 'KeyA':
        this.setTab(this.tabIndex - 1);
        break;
      case 'ArrowRight':
      case 'KeyD':
      case 'Tab':
        this.setTab(this.tabIndex + 1);
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.select(this.selected - 1);
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.select(this.selected + 1);
        break;
      case 'KeyE':
      case 'Enter':
      case 'Space':
        this.act();
        break;
      default:
    }
  }

  // ------------------------------------------------------------------ data per tab

  rows() {
    switch (this.tab) {
      case 'postcards':
        return PostalSystem.open().map((card) => {
          const info = PostalSystem.describe(card);
          const active = card.status === 'ready';
          return {
            icon: card.stamped ? 'ui-postcard-stamped' : 'ui-postcard',
            title: `Untuk ${info.recipient}${active ? '  *' : ''}`,
            sub: info.status,
            subColor: active ? UI_COLORS.pink : card.stamped ? UI_COLORS.inkSoft : UI_COLORS.gold,
            card,
          };
        });
      case 'deliveries':
        return [...PostalSystem.delivered()].reverse().map((card) => {
          const info = PostalSystem.describe(card);
          return { icon: 'ui-postcard-stamped', title: `${info.sender} > ${info.recipient}`, sub: `+${card.reward} emas`, subColor: UI_COLORS.gold, card };
        });
      case 'addresses':
        return Object.values(LOCATIONS)
          .filter((loc) => loc.id !== 'post_office')
          .map((loc) => {
            const known = PostalSystem.all().some((c) => c.destinationId === loc.id);
            return { title: known ? loc.name : '???', sub: known ? loc.address : 'Belum pernah dikirimi surat', subColor: UI_COLORS.inkSoft, loc, known };
          });
      case 'villagers':
        return Object.values(NPCS).map((npc) => ({ title: npc.name, sub: npc.personality, subColor: UI_COLORS.inkSoft, npc }));
      default:
        return [];
    }
  }

  emptyText() {
    switch (this.tab) {
      case 'postcards':
        return 'Tas masih kosong.\n\nLayani pelanggan di loket Kantor Pos untuk menerima kartu pos.';
      case 'deliveries':
        return 'Belum ada kartu pos yang terkirim.';
      default:
        return '';
    }
  }

  select(i) {
    const n = this.rows().length;
    if (!n) return;
    this.selected = Phaser.Math.Clamp(i, 0, n - 1);
    if (this.selected < this.scroll) this.scroll = this.selected;
    if (this.selected >= this.scroll + ROWS) this.scroll = this.selected - ROWS + 1;
    Sfx.play('ui');
    this.render();
  }

  /** Main action on the selected row: choose a postcard as the active delivery. */
  act() {
    if (this.tab !== 'postcards') return;
    const row = this.rows()[this.selected];
    if (!row) return;
    const result = PostalSystem.setActive(row.card.id);
    Sfx.play(result.ok ? 'ui' : 'deny');
    if (result.ok) EventBus.emit(EVENTS.NOTIFY, { text: `Tujuan aktif: ${PostalSystem.describe(row.card).destination}` });
    this.render();
  }

  // ------------------------------------------------------------------ drawing

  render() {
    this.content.removeAll(true);
    this.tabTexts.forEach((t, i) => t.setTint(i === this.tabIndex ? UI_COLORS.pink : UI_COLORS.ink));
    const current = this.tabTexts[this.tabIndex];
    this.tabUnderline.setPosition(current.x, Y + 23).setSize(current.width, 2);
    this.goldText.setText(`${gameState.gold} emas`);

    const rows = this.rows();
    if (!rows.length) {
      this.content.add(pixelText(this, LIST_X, LIST_Y + 4, this.emptyText(), { color: UI_COLORS.inkSoft, maxWidth: W - 40 }));
      return;
    }
    this.selected = Math.min(this.selected, rows.length - 1);
    rows.slice(this.scroll, this.scroll + ROWS).forEach((row, k) => this.drawRow(row, this.scroll + k, k));
    if (rows.length > ROWS) {
      this.content.add(pixelText(this, LIST_X, Y + H - 18, `${this.selected + 1}/${rows.length}`, { color: UI_COLORS.muted }));
    }
    this.drawDetail(rows[this.selected]);
  }

  drawRow(row, index, k) {
    const y = LIST_Y + k * ROW_H;
    const selected = index === this.selected;
    const hit = this.add.rectangle(LIST_X - 4, y - 3, LIST_W, ROW_H - 2, selected ? 0xf2c9cf : 0xffffff, selected ? 0.6 : 0.001).setOrigin(0, 0);
    hit.setInteractive({ useHandCursor: true }).on('pointerup', () => {
      if (this.selected === index && this.tab === 'postcards') this.act();
      else this.select(index);
    });
    this.content.add(hit);
    let tx = LIST_X;
    if (row.icon) {
      this.content.add(this.add.image(LIST_X + 7, y + 9, row.icon));
      tx += 20;
    }
    this.content.add(pixelText(this, tx, y, row.title, { color: UI_COLORS.ink }));
    this.content.add(pixelText(this, tx, y + 11, row.sub, { color: row.subColor ?? UI_COLORS.inkSoft }));
  }

  line(label, value, y, color = UI_COLORS.ink) {
    this.content.add(pixelText(this, DETAIL_X, y, label, { color: UI_COLORS.muted }));
    const text = pixelText(this, DETAIL_X + 52, y, value, { color, maxWidth: DETAIL_W - 52 });
    this.content.add(text);
    return y + Math.max(13, text.height + 4);
  }

  drawDetail(row) {
    let y = LIST_Y;
    if (this.tab === 'postcards' || this.tab === 'deliveries') {
      const card = row.card;
      const info = PostalSystem.describe(card);
      y = this.line('Dari', info.sender, y);
      y = this.line('Untuk', info.recipient, y);
      y = this.line('Alamat', `${info.destination}, ${info.address}`, y);
      y = this.line('Status', info.status, y, card.status === 'received' ? UI_COLORS.gold : UI_COLORS.ink);
      y = this.line('Upah', `${card.reward} emas${card.special ? ' (istimewa)' : ''}`, y, UI_COLORS.gold);
      const msg = pixelText(this, DETAIL_X, y + 4, `"${card.message}"`, { color: UI_COLORS.inkSoft, maxWidth: DETAIL_W });
      this.content.add(msg);
      y += msg.height + 12;
      if (this.tab === 'postcards') {
        let hint;
        if (card.status === 'received') hint = 'Stempel dulu di meja stempel Kantor Pos.';
        else if (card.status === 'ready') hint = `Tujuan aktif. Cari penanda merah muda. Tempatnya ${info.hint}.`;
        else hint = 'Tekan E (atau ketuk lagi) untuk menjadikan tujuan aktif.';
        this.content.add(pixelText(this, DETAIL_X, y, hint, { color: card.status === 'ready' ? UI_COLORS.pink : UI_COLORS.ink, maxWidth: DETAIL_W }));
      }
    } else if (this.tab === 'addresses') {
      const { loc, known } = row;
      if (!known) {
        this.content.add(pixelText(this, DETAIL_X, y, 'Alamat ini akan tercatat setelah ada kartu pos untuknya.', { color: UI_COLORS.inkSoft, maxWidth: DETAIL_W }));
        return;
      }
      const owner = NPCS[loc.ownerId]?.name ?? '-';
      y = this.line('Rumah', loc.name, y);
      y = this.line('Pemilik', owner, y);
      y = this.line('Alamat', loc.address, y);
      this.line('Letak', loc.hint ?? '-', y);
    } else if (this.tab === 'villagers') {
      const { npc } = row;
      y = this.line('Nama', npc.name, y);
      y = this.line('Sifat', npc.personality, y);
      y = this.line('Rumah', npc.homeId ? LOCATIONS[npc.homeId].name : 'Berpatroli di desa', y);
      this.content.add(pixelText(this, DETAIL_X, y, 'Teman', { color: UI_COLORS.muted }));
      const hearts = RelationshipSystem.hearts(npc.id);
      for (let i = 0; i < FRIENDSHIP.maxHearts; i++) {
        this.content.add(this.add.image(DETAIL_X + 56 + i * 9, y + 4, 'ui-hearts', i < hearts ? 0 : 1).setOrigin(0, 0));
      }
      y += 18;
      this.content.add(pixelText(this, DETAIL_X, y, npc.description, { color: UI_COLORS.inkSoft, maxWidth: DETAIL_W }));
    }
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.scene.stop();
    this.scene.resume(SCENES.GAME);
  }
}
