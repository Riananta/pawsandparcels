import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { GAMEPLAY } from '../config/gameplay.js';
import { getMap } from '../data/maps/index.js';
import { NPCS, PLAYER_CHARACTER } from '../data/characters.js';
import { LOCATIONS, mailboxOf } from '../data/locations.js';
import { buildWorld, areaAt } from '../world/WorldBuilder.js';
import { AmbientLife } from '../world/AmbientLife.js';
import { DeliveryMarker } from '../world/DeliveryMarker.js';
import { Player } from '../entities/Player.js';
import { NPC } from '../entities/NPC.js';
import { Interactable, promptLabel } from '../entities/Interactable.js';
import { MovementSystem } from '../systems/MovementSystem.js';
import { InteractionSystem } from '../systems/InteractionSystem.js';
import { ReceptionSystem } from '../systems/ReceptionSystem.js';
import { PostalSystem } from '../systems/PostalSystem.js';
import { Sfx } from '../systems/AudioSystem.js';
import { EventBus, EVENTS, bindEvents } from '../systems/EventBus.js';
import { gameState } from '../systems/GameState.js';

const JUMBO = PLAYER_CHARACTER.name;

/**
 * Mode A: top-down exploration. The same scene runs every map (village, post office interior);
 * walking through a door restarts it with another map. Dialogue (Mode B) and stamping (Mode C)
 * are separate scenes layered on top, so position and state are never lost.
 */
export class GameScene extends Phaser.Scene {
  constructor() {
    super(SCENES.GAME);
  }

  create(data = {}) {
    gameState.ensureLoaded();
    this.mapData = getMap(gameState.player.mapId);
    this.warping = false;
    this.afterDialogue = null;

    this.world = buildWorld(this, this.mapData);
    this.physics.world.setBounds(0, 0, this.world.widthPx, this.world.heightPx);

    this.createPlayer();
    this.createNPCs();
    this.setupCamera();

    this.movement = new MovementSystem(this);
    this.interaction = new InteractionSystem(this, this.player);
    this.registerInteractions();
    this.ambient = this.mapData.outdoor ? new AmbientLife(this, this.world) : null;
    this.reception = this.mapData.reception ? new ReceptionSystem(this, this.mapData.reception) : null;
    this.marker = new DeliveryMarker(this, () => this.markerTarget());

    this.setupInput();
    this.setupEvents();
    this.setupAutosave();

    this.currentArea = null;
    this.areaCheckFrom = this.time.now + 700; // give the HUD a moment to start
    if (!this.scene.isActive(SCENES.HUD)) this.scene.launch(SCENES.HUD);
    this.scene.bringToTop(SCENES.HUD);
    this.cameras.main.fadeIn(data.fromWarp ? 250 : 450, 36, 28, 24);
    this.refreshObjective();

    if (data.loadStatus === 'corrupted') {
      this.time.delayedCall(600, () => EventBus.emit(EVENTS.NOTIFY, { text: 'Data simpanan rusak, mulai baru (cadangan disimpan).' }));
    } else if (data.loadStatus === 'unavailable') {
      this.time.delayedCall(600, () => EventBus.emit(EVENTS.NOTIFY, { text: 'Penyimpanan tidak tersedia, progres tidak akan tersimpan.' }));
    }
  }

  // ------------------------------------------------------------------ setup

  createPlayer() {
    let { x, y, facing } = gameState.player;
    if (!this.isStandable(x, y)) {
      console.warn('[GameScene] Saved position is blocked; moving Jumbo to the spawn point.');
      ({ x, y, facing } = this.mapData.playerSpawn);
    }
    this.player = new Player(this, x, y, facing);
    this.physics.add.collider(this.player, this.world.solids);
    this.physics.add.collider(this.player, this.world.collisionLayer);
  }

  /** True if Jumbo's collision box at (x, y) would be inside the map and not overlapping anything solid. */
  isStandable(x, y) {
    const { bodyWidth: w, bodyHeight: h } = GAMEPLAY.player;
    const left = x - w / 2;
    const top = y - h - 1;
    if (left < 0 || top < 0 || left + w > this.world.widthPx || y > this.world.heightPx) return false;
    if (this.physics.overlapRect(left, top, w, h, false, true).length) return false;
    const tiles = this.world.collisionLayer.getTilesWithinWorldXY(left, top, w, h, { isNotEmpty: true });
    return tiles.length === 0;
  }

  createNPCs() {
    this.npcs = [];
    for (const spawn of this.mapData.npcs) {
      const def = NPCS[spawn.id];
      if (!def) {
        console.error(`[GameScene] Unknown NPC "${spawn.id}" in map data.`);
        continue;
      }
      const npc = new NPC(this, def, spawn);
      this.physics.add.collider(npc, this.world.solids);
      this.physics.add.collider(npc, this.world.collisionLayer);
      this.physics.add.collider(this.player, npc);
      this.npcs.push(npc);
    }
  }

  setupCamera() {
    const cam = this.cameras.main;
    const { widthPx, heightPx } = this.world;
    // Rooms smaller than the screen are centred instead of pinned to the top-left.
    const bx = widthPx < GAME_WIDTH ? (widthPx - GAME_WIDTH) / 2 : 0;
    const by = heightPx < GAME_HEIGHT ? (heightPx - GAME_HEIGHT) / 2 : 0;
    cam.setBounds(Math.floor(bx), Math.floor(by), Math.max(widthPx, GAME_WIDTH), Math.max(heightPx, GAME_HEIGHT));
    cam.setRoundPixels(true);
    cam.startFollow(this.player, true, GAMEPLAY.camera.lerp, GAMEPLAY.camera.lerp);
    cam.setFollowOffset(0, 12);
  }

  registerInteractions() {
    for (const def of this.world.interactions) {
      if (def.warp) {
        this.interaction.add(new Interactable({ ...def, onInteract: () => this.warpTo(def.warp) }));
      } else if (def.kind === 'mailbox') {
        this.interaction.add(new Interactable({
          ...def,
          labelFn: () => (PostalSystem.checkDelivery({ locationId: def.locationId }).ok ? 'Masukkan kartu pos' : promptLabel(def.verb, def.name)),
          onInteract: () => this.useMailbox(def),
        }));
      } else if (def.action) {
        this.interaction.add(new Interactable({ ...def, labelFn: () => this.actionLabel(def), onInteract: () => this.runAction(def) }));
      } else {
        this.interaction.add(new Interactable({ ...def, onInteract: () => this.inspect(def.lines) }));
      }
    }
    for (const npc of this.npcs) {
      this.interaction.add(new Interactable({
        id: npc.definition.id,
        follow: npc,
        radius: 20,
        verb: 'Bicara',
        name: npc.displayName,
        labelFn: () => (PostalSystem.checkDelivery({ recipientId: npc.definition.id }).ok
          ? `Berikan kartu pos ke ${npc.displayName}`
          : promptLabel('Bicara', npc.displayName)),
        onInteract: () => this.talkTo(npc),
      }));
    }
  }

  setupInput() {
    const kb = this.input.keyboard;
    kb.on('keydown-E', () => this.interaction.tryInteract());
    kb.on('keydown-SPACE', () => this.interaction.tryInteract());
    kb.on('keydown-ESC', () => this.openPause());
    kb.on('keydown-I', () => this.openOverlay(SCENES.JOURNAL, { tab: 'postcards' }));
    kb.on('keydown-J', () => this.openOverlay(SCENES.JOURNAL, { tab: 'deliveries' }));
    kb.on('keydown-M', () => this.openOverlay(SCENES.MAP));
    kb.on('keydown-BACKTICK', () => this.toggleDebug());
    // Releasing focus (alt-tab) can leave keys "stuck" down.
    this.game.events.on(Phaser.Core.Events.BLUR, this.onBlur, this);
  }

  setupEvents() {
    bindEvents(this, {
      [EVENTS.DIALOGUE_CLOSED]: () => this.onDialogueClosed(),
      [EVENTS.ACTION_PRESSED]: () => this.interaction.tryInteract(),
      [EVENTS.PAUSE_REQUESTED]: () => this.openPause(),
      [EVENTS.JOURNAL_REQUESTED]: () => this.openOverlay(SCENES.JOURNAL, { tab: 'postcards' }),
      [EVENTS.MAP_REQUESTED]: () => this.openOverlay(SCENES.MAP),
      [EVENTS.POSTAL_CHANGED]: () => {
        this.refreshObjective();
        this.interaction.refreshPrompt();
      },
    });
    // Scene-level events survive a scene restart, so remove them on shutdown.
    this.onResume = () => {
      this.movement.reset();
      this.player.unlock('pause');
      this.player.unlock('overlay');
      this.interaction.setCooldown(200);
      this.refreshObjective();
      this.interaction.refreshPrompt();
    };
    this.events.on(Phaser.Scenes.Events.RESUME, this.onResume);
    this.onReceptionChanged = () => this.syncCustomerInteraction();
    this.events.on('reception:changed', this.onReceptionChanged);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.onShutdown());
  }

  setupAutosave() {
    this.time.addEvent({
      delay: GAMEPLAY.save.autosaveIntervalMs,
      loop: true,
      callback: () => {
        this.persistPlayer();
        gameState.autosave();
      },
    });
    this.onPageHide = () => {
      this.persistPlayer();
      gameState.save();
    };
    window.addEventListener('beforeunload', this.onPageHide);
    document.addEventListener('visibilitychange', this.onVisibility = () => {
      if (document.visibilityState === 'hidden') this.onPageHide();
    });
  }

  // ------------------------------------------------------------------ map changes

  /** Walk through a door: save the new map + position, then rebuild this scene for that map. */
  warpTo({ mapId, x, y, facing }) {
    if (this.warping) return;
    this.warping = true;
    this.player.lock('warp');
    gameState.setPlayerMap(mapId, x, y, facing);
    gameState.save();
    this.cameras.main.fadeOut(220, 36, 28, 24);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.restart({ fromWarp: true });
    });
  }

  // ------------------------------------------------------------------ actions

  /** Show plain description text (signs, mailboxes, ...) in the HUD text box. */
  inspect(lines) {
    gameState.recordInteraction();
    this.openDialogue(lines);
  }

  /**
   * @param {Array<string | {speaker?: string, text: string}>} lines
   * @param {{ portraitRight?: string, onClose?: () => void }} [options] with a portrait -> Mode B dialogue scene
   */
  openDialogue(lines, { portraitRight = null, onClose = null } = {}) {
    this.player.lock('dialogue');
    this.afterDialogue = onClose;
    if (portraitRight) {
      this.scene.launch(SCENES.DIALOGUE, { lines, left: PLAYER_CHARACTER.portrait, right: portraitRight, leftName: JUMBO });
      this.scene.bringToTop(SCENES.DIALOGUE);
    } else {
      EventBus.emit(EVENTS.DIALOGUE_OPEN, { lines });
    }
  }

  onDialogueClosed() {
    this.player.unlock('dialogue');
    this.movement.reset();
    this.interaction.setCooldown(200);
    this.talkingTo?.stopTalking();
    this.talkingTo = null;
    const callback = this.afterDialogue;
    this.afterDialogue = null;
    callback?.();
    // Autosave after meaningful actions.
    this.persistPlayer();
    gameState.autosave();
    this.interaction.refreshPrompt();
  }

  talkTo(npc) {
    gameState.recordInteraction();
    npc.startTalking(this.player);
    this.talkingTo = npc;
    const def = npc.definition;
    const say = (text) => ({ speaker: def.name, text });
    const me = (text) => ({ speaker: JUMBO, text });

    // Delivering in person counts too (same checks as the mailbox).
    const check = PostalSystem.checkDelivery({ recipientId: def.id });
    if (check.ok) {
      const card = check.card;
      const sender = PostalSystem.describe(card).sender;
      this.openDialogue([me(`${def.name}, ada kartu pos untukmu dari ${sender}!`), ...def.thanks.map(say)], {
        portraitRight: def.portrait,
        onClose: () => this.completeDelivery(card, { recipientId: def.id }),
      });
      return;
    }

    const lines = [me(`Halo, ${def.name}!`), ...def.greeting.map(say)];
    if (check.code === 'not_stamped') lines.push(me(`(Kartu pos untuk ${def.name} belum distempel. Aku harus menstempelnya dulu di kantor pos.)`));
    this.openDialogue(lines, { portraitRight: def.portrait });
  }

  useMailbox(def) {
    gameState.recordInteraction();
    const check = PostalSystem.checkDelivery({ locationId: def.locationId });
    if (check.ok) {
      const card = check.card;
      const info = PostalSystem.describe(card);
      Sfx.play('mailbox');
      this.openDialogue([`${JUMBO} memasukkan kartu pos dari ${info.sender} ke ${def.name}.`], {
        onClose: () => this.completeDelivery(card, { locationId: def.locationId }),
      });
      return;
    }
    if (check.code === 'not_stamped') {
      Sfx.play('deny');
      this.openDialogue([check.reason]);
      return;
    }
    this.inspect(def.lines);
  }

  completeDelivery(card, target) {
    const result = PostalSystem.deliver(card.id, target);
    if (!result.ok) {
      Sfx.play('deny');
      EventBus.emit(EVENTS.NOTIFY, { text: result.reason });
      return;
    }
    const info = PostalSystem.describe(result.card);
    Sfx.play('success');
    this.time.delayedCall(250, () => Sfx.play('coin'));
    EventBus.emit(EVENTS.REWARD, { amount: result.reward, text: `Terkirim ke ${info.recipient}!` });
  }

  actionLabel(def) {
    switch (def.action) {
      case 'counter': {
        const customer = this.reception?.waitingCustomer;
        return customer ? `Layani ${customer.npc.displayName}` : promptLabel(def.verb, def.name);
      }
      case 'stamp':
        return PostalSystem.waitingForStamp().length ? 'Stempel kartu pos' : promptLabel('Lihat', 'meja stempel');
      default:
        return promptLabel(def.verb, def.name);
    }
  }

  runAction(def) {
    switch (def.action) {
      case 'counter':
        this.serveCustomer();
        break;
      case 'stamp':
        this.openStamping();
        break;
      case 'journal':
        this.openOverlay(SCENES.JOURNAL, { tab: 'postcards' });
        break;
      case 'sleep':
        this.sleep();
        break;
      default:
        console.warn(`[GameScene] Unknown action "${def.action}"`);
    }
  }

  serveCustomer() {
    const customer = this.reception?.waitingCustomer;
    if (!customer) {
      const line = PostalSystem.wantsCustomer()
        ? 'Belum ada pelanggan. Sebentar lagi pasti ada yang datang.'
        : 'Tasmu sudah penuh kartu pos. Antar dulu yang ada, baru layani pelanggan lagi.';
      this.inspect([line]);
      return;
    }
    gameState.recordInteraction();
    const { npc, template } = customer;
    npc.startTalking(this.player);
    this.talkingTo = npc;
    const def = npc.definition;
    const recipient = NPCS[template.recipientId]?.name ?? '???';
    const say = (text) => ({ speaker: def.name, text });
    const me = (text) => ({ speaker: JUMBO, text });
    const lines = [
      me('Selamat datang di Kantor Pos Desa Paws!'),
      say(def.customer[0]),
      me('Mau dikirim ke siapa?'),
      say(`Untuk ${recipient}. ${def.customer[1] ?? ''}`.trim()),
      me('Siap! Akan kustempel lalu kuantar.'),
    ];
    this.openDialogue(lines, {
      portraitRight: def.portrait,
      onClose: () => {
        const result = PostalSystem.receive(template);
        if (!result.ok) {
          EventBus.emit(EVENTS.NOTIFY, { text: result.reason });
        } else {
          Sfx.play('paper');
          EventBus.emit(EVENTS.NOTIFY, { text: `Kartu pos diterima: untuk ${recipient}.` });
        }
        this.reception.dismiss();
      },
    });
  }

  /** A waiting customer can also be served by talking to them from the front of the counter. */
  syncCustomerInteraction() {
    const customer = this.reception?.waitingCustomer;
    this.interaction.remove('customer');
    if (customer) {
      this.interaction.add(new Interactable({
        id: 'customer',
        follow: customer.npc,
        radius: 20,
        verb: 'Layani',
        labelFn: () => `Layani ${customer.npc.displayName}`,
        onInteract: () => this.serveCustomer(),
      }));
    }
    this.interaction.refreshPrompt();
  }

  openStamping() {
    const card = PostalSystem.waitingForStamp()[0];
    if (!card) {
      const deliverable = PostalSystem.deliverable().length;
      this.inspect([
        'Meja stempel. Bantalan tintanya masih basah.',
        deliverable ? 'Semua kartu pos sudah distempel. Waktunya mengantar!' : 'Tidak ada kartu pos yang perlu distempel.',
      ]);
      return;
    }
    this.openOverlay(SCENES.STAMPING, { cardId: card.id });
  }

  sleep() {
    gameState.recordInteraction();
    this.persistPlayer();
    const ok = gameState.save();
    this.cameras.main.fadeOut(400, 20, 16, 14);
    this.player.lock('sleep');
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.time.delayedCall(500, () => {
        this.cameras.main.fadeIn(500, 20, 16, 14);
        this.player.unlock('sleep');
        this.openDialogue([
          'Jumbo meringkuk di kasurnya... Zzz...',
          ok ? 'Rasanya segar kembali! (Permainan tersimpan.)' : 'Rasanya segar kembali! (Gagal menyimpan.)',
        ]);
      });
    });
  }

  /** Journal, map, stamping: pause the world and show a scene on top. */
  openOverlay(sceneKey, data = {}) {
    if (this.player.locked || this.scene.isPaused() || this.warping) return;
    this.persistPlayer();
    this.player.lock('overlay');
    EventBus.emit(EVENTS.PROMPT_HIDE);
    this.scene.launch(sceneKey, { ...data, mapId: this.mapData.id, player: { x: this.player.x, y: this.player.y } });
    this.scene.bringToTop(sceneKey);
    this.scene.pause();
  }

  openPause() {
    if (this.player.locked || this.scene.isPaused()) return;
    this.persistPlayer();
    this.player.lock('pause');
    this.scene.launch(SCENES.PAUSE);
    this.scene.bringToTop(SCENES.PAUSE);
    this.scene.pause();
  }

  refreshObjective() {
    const text = PostalSystem.objective(this.mapData.id);
    if (text !== gameState.objective) gameState.setObjective(text);
  }

  /** Where the delivery pin should be: the destination mailbox (village) or the way out (indoors). */
  markerTarget() {
    const card = PostalSystem.active();
    if (!card) return null;
    if (this.mapData.id === 'village') {
      const mailbox = mailboxOf(LOCATIONS[card.destinationId]);
      return { x: mailbox.x, y: mailbox.y - 26 };
    }
    const exit = this.mapData.spots.find((s) => s.warp);
    return exit ? { x: exit.x, y: exit.y - 18 } : null;
  }

  persistPlayer() {
    if (!this.player?.active || this.warping) return;
    gameState.setPlayerPosition(this.player.x, this.player.y, this.player.facing);
  }

  toggleDebug() {
    const world = this.physics.world;
    if (!world.debugGraphic) world.createDebugGraphic();
    world.drawDebug = !world.drawDebug;
    world.debugGraphic.setVisible(world.drawDebug).setDepth(9000);
    this.world.collisionLayer.setVisible(world.drawDebug).setAlpha(0.4).setDepth(8999);
  }

  onBlur() {
    this.movement?.reset();
  }

  onShutdown() {
    this.persistPlayer();
    gameState.autosave();
    window.removeEventListener('beforeunload', this.onPageHide);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.game.events.off(Phaser.Core.Events.BLUR, this.onBlur, this);
    this.events.off(Phaser.Scenes.Events.RESUME, this.onResume);
    this.events.off('reception:changed', this.onReceptionChanged);
    this.reception?.destroy();
    this.marker?.destroy();
    this.interaction?.destroy();
  }

  // ------------------------------------------------------------------ loop

  update(time, delta) {
    if (!this.player.locked) this.player.move(this.movement.read());
    this.player.sync();
    for (const npc of this.npcs) npc.update(time, this.player);
    this.reception?.update(time, this.player);
    this.interaction.update(time, delta);
    this.ambient?.update(time, delta);
    this.marker.update(delta);
    this.updateArea();
    gameState.addPlayTime(delta);
  }

  updateArea() {
    if (this.time.now < this.areaCheckFrom) return;
    const area = areaAt(this.mapData, this.player.x, this.player.y);
    if (area !== this.currentArea) {
      this.currentArea = area;
      if (area) EventBus.emit(EVENTS.AREA_ENTERED, { name: area });
    }
  }
}
