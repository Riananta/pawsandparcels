import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES, UI_COLORS } from '../utils/constants.js';
import { hash2D } from '../utils/helpers.js';
import { TILE, TERRAIN } from '../data/tiles.js';
import { animKey } from '../config/animations.js';
import { gameState } from '../systems/GameState.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { Settings } from '../systems/SettingsSystem.js';
import { MenuList } from '../ui/MenuList.js';
import { panel, pixelText, shadowText } from '../ui/uiKit.js';
import { TouchInput } from '../systems/TouchInput.js';
import { Install, enterMobileFullscreen } from '../utils/pwa.js';

const MENU_W = 150;

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super(SCENES.MAIN_MENU);
  }

  create() {
    this.starting = false;
    this.drawBackdrop();
    this.drawTitle();

    const items = [
      { label: 'Permainan Baru', onSelect: () => this.onNewGame() },
      { label: 'Lanjutkan', onSelect: () => this.startGame('continue'), disabled: () => !SaveSystem.hasSave() },
      { label: 'Pengaturan', onSelect: () => this.showSubmenu('settings') },
      { label: 'Kredit', onSelect: () => this.showSubmenu('credits') },
    ];
    // Already running as an installed app? Then there's nothing to install.
    if (!Install.isStandalone()) items.push({ label: 'Pasang Aplikasi', onSelect: () => this.onInstall() });
    this.menuPanel = panel(this, (GAME_WIDTH - MENU_W) / 2, 94, MENU_W, 16 + items.length * 15).setDepth(1000);
    this.mainMenu = new MenuList(this, GAME_WIDTH / 2, 105, items);
    this.mainMenu.container.setDepth(1001);

    this.buildConfirm();
    this.buildSettings();
    this.buildCredits();
    this.buildInstallHelp();

    pixelText(this, GAME_WIDTH - 6, GAME_HEIGHT - 14, 'v0.3 - seni sementara', { color: UI_COLORS.cream })
      .setOrigin(1, 0)
      .setAlpha(0.8);
    this.cameras.main.fadeIn(400, 36, 28, 24);
  }

  // ------------------------------------------------------------------ backdrop

  drawBackdrop() {
    const rt = this.add.renderTexture(0, 0, GAME_WIDTH, GAME_HEIGHT).setOrigin(0, 0);
    const grass = TERRAIN.grass.variants;
    for (let y = 0; y < GAME_HEIGHT; y += 16) {
      for (let x = 0; x < GAME_WIDTH; x += 16) {
        const path = x >= 304 && x < 336 && y >= 280;
        let frame = path ? TILE.PATH_A + (hash2D(x, y, 4) > 0.5 ? 1 : 0) : grass[Math.floor(hash2D(x, y, 2) * grass.length)][0];
        if (!path && hash2D(x, y, 9) > 0.8) frame = TILE.GRASS_A;
        rt.drawFrame('tiles-village', frame, x, y);
      }
    }

    const decor = [
      ['tree-oak', 40, 120], ['tree-round', 90, 90], ['tree-blossom', 600, 110], ['tree-oak', 560, 80],
      ['tree-round', 30, 300], ['tree-oak', 620, 330], ['tree-blossom', 140, 360], ['tree-round', 500, 370],
      ['bush-flowers', 200, 300], ['bush', 450, 300], ['house-blue', 120, 250], ['house-plum', 520, 250],
    ];
    for (const [key, x, y] of decor) this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(y);
    for (let i = 0; i < 14; i++) {
      const colour = i % 4;
      this.add
        .sprite(40 + hash2D(i, 1, 5) * 560, 150 + hash2D(i, 2, 5) * 200, 'flowers', colour * 2)
        .setOrigin(0.5, 1)
        .setDepth(1)
        .play({ key: `flowers:sway:${colour}`, delay: i * 120 });
    }

    // Jumbo sitting proudly in front of the post office.
    this.add.image(GAME_WIDTH / 2, 286, 'post-office').setOrigin(0.5, 1).setDepth(286);
    this.add.image(GAME_WIDTH / 2, 316, 'fx-shadow').setDepth(299);
    this.add.sprite(GAME_WIDTH / 2, 318, 'jumbo').setOrigin(0.5, 1).setDepth(318).play(animKey('jumbo', 'idle', 'down'));
    const friends = [
      ['npc-putih', -58, 312, 'right'],
      ['npc-oyeng', 60, 316, 'left'],
      ['npc-sherif', -100, 330, 'right'],
      ['npc-cireng', 102, 328, 'left'],
      ['npc-zolo', 140, 344, 'left'],
    ];
    for (const [key, dx, y, dir] of friends) {
      this.add.sprite(GAME_WIDTH / 2 + dx, y, key).setOrigin(0.5, 1).setDepth(y).play(animKey(key, 'idle', dir));
    }

    // Soft vignette so the menu reads clearly.
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2a1f18, 0.15).setOrigin(0, 0).setDepth(900);

    for (let i = 0; i < 4; i++) {
      const b = this.add
        .sprite(Phaser.Math.Between(60, 580), Phaser.Math.Between(120, 320), 'butterfly')
        .setDepth(950)
        .setTint([0xf7c9d3, 0xfbe9a6, 0xc5d8f2, 0xffffff][i])
        .play({ key: 'butterfly:flap', delay: i * 90 });
      this.tweens.add({
        targets: b,
        x: `+=${Phaser.Math.Between(-80, 80)}`,
        y: `+=${Phaser.Math.Between(-30, 30)}`,
        duration: Phaser.Math.Between(2500, 4000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  drawTitle() {
    const title = 'Paws & Parcels';
    const scale = 3;
    const sign = panel(this, 0, 28, 10, 54).setDepth(1000);
    const titleText = shadowText(this, 0, 38, title, { color: UI_COLORS.ink, shadow: 0xd9bfa0, scale }).setDepth(1001);
    const width = titleText.textWidth() + 40;
    sign.setPosition(Math.round((GAME_WIDTH - width) / 2), 28).setSize(width, 54);
    titleText.setX(Math.round((GAME_WIDTH - titleText.textWidth()) / 2));
    const subtitle = pixelText(this, GAME_WIDTH / 2, 68, 'petualangan kantor pos yang hangat', { color: UI_COLORS.pink })
      .setOrigin(0.5, 0)
      .setDepth(1001);
    subtitle.setX(Math.round(subtitle.x));
    this.tweens.add({ targets: [sign, titleText, subtitle], y: '+=2', duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // ------------------------------------------------------------------ submenus

  submenuPanel(height) {
    return panel(this, (GAME_WIDTH - 260) / 2, 94, 260, height).setDepth(1000).setVisible(false);
  }

  buildConfirm() {
    this.confirmPanel = this.submenuPanel(96);
    this.confirmText = pixelText(this, GAME_WIDTH / 2, 106, 'Mulai permainan baru?\nData simpanan sekarang akan diganti.', { color: UI_COLORS.ink })
      .setOrigin(0.5, 0)
      .setCenterAlign()
      .setDepth(1001)
      .setVisible(false);
    this.confirmMenu = new MenuList(this, GAME_WIDTH / 2, 140, [
      { label: 'Ya, mulai dari awal', onSelect: () => this.startGame('new') },
      { label: 'Tidak, kembali', onSelect: () => this.showSubmenu(null) },
    ], { onCancel: () => this.showSubmenu(null) });
    this.confirmMenu.container.setDepth(1001);
    this.confirmMenu.setVisible(false);
  }

  buildSettings() {
    const pct = (v) => `${Math.round(v * 100)}%`;
    const settings = Settings.get();
    this.settingsPanel = this.submenuPanel(96);
    this.settingsTitle = pixelText(this, GAME_WIDTH / 2, 102, 'Pengaturan', { color: UI_COLORS.inkSoft })
      .setOrigin(0.5, 0)
      .setDepth(1001)
      .setVisible(false);
    const adjust = (key) => (dir) => Settings.set(key, settings[key] + dir * 0.1);
    this.settingsMenu = new MenuList(this, GAME_WIDTH / 2, 118, [
      { label: () => `Volume Musik  < ${pct(Settings.get().musicVolume)} >`, onAdjust: adjust('musicVolume') },
      { label: () => `Efek Suara  < ${pct(Settings.get().sfxVolume)} >`, onAdjust: adjust('sfxVolume') },
      { label: () => `Layar Penuh: ${this.scale.isFullscreen ? 'Nyala' : 'Mati'}`, onSelect: () => this.scale.toggleFullscreen() },
      { label: 'Kembali', onSelect: () => this.showSubmenu(null) },
    ], { onCancel: () => this.showSubmenu(null) });
    this.settingsMenu.container.setDepth(1001);
    this.settingsMenu.setVisible(false);
    const refresh = () => this.settingsMenu.container && this.settingsMenu.refresh();
    this.scale.on(Phaser.Scale.Events.ENTER_FULLSCREEN, refresh);
    this.scale.on(Phaser.Scale.Events.LEAVE_FULLSCREEN, refresh);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.ENTER_FULLSCREEN, refresh);
      this.scale.off(Phaser.Scale.Events.LEAVE_FULLSCREEN, refresh);
    });
  }

  buildCredits() {
    this.creditsPanel = this.submenuPanel(100);
    const lines = [
      'Paws & Parcels',
      'Dibintangi Jumbo, si kucing kantor pos.',
      '',
      'Desain & arahan: manusianya Jumbo',
      'Dibuat dengan Phaser 3 + Vite',
      'Seni: pixel art sementara (dalam proses)',
    ].join('\n');
    this.creditsText = pixelText(this, GAME_WIDTH / 2, 104, lines, { color: UI_COLORS.ink })
      .setOrigin(0.5, 0)
      .setCenterAlign()
      .setDepth(1001)
      .setVisible(false);
    this.creditsMenu = new MenuList(this, GAME_WIDTH / 2, 176, [{ label: 'Kembali', onSelect: () => this.showSubmenu(null) }], {
      onCancel: () => this.showSubmenu(null),
    });
    this.creditsMenu.container.setDepth(1001);
    this.creditsMenu.setVisible(false);
  }

  buildInstallHelp() {
    this.installPanel = this.submenuPanel(104);
    this.installText = pixelText(this, GAME_WIDTH / 2, 104, '', { color: UI_COLORS.ink, maxWidth: 236 })
      .setOrigin(0.5, 0)
      .setCenterAlign()
      .setDepth(1001)
      .setVisible(false);
    this.installMenu = new MenuList(this, GAME_WIDTH / 2, 180, [{ label: 'Kembali', onSelect: () => this.showSubmenu(null) }], {
      onCancel: () => this.showSubmenu(null),
    });
    this.installMenu.container.setDepth(1001);
    this.installMenu.setVisible(false);
  }

  async onInstall() {
    if (Install.canPrompt()) {
      const outcome = await Install.prompt();
      if (outcome === 'accepted') this.installText.setText('');
      return;
    }
    const howTo = Install.isIOS()
      ? 'Pasang di iPhone / iPad:\nbuka halaman ini di Safari, ketuk tombol Bagikan, lalu "Tambah ke Layar Utama".'
      : 'Pasang di HP:\nbuka menu browser lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".';
    const note = 'Setelah itu game terbuka layar penuh dari ikonnya sendiri. (Pemasangan butuh alamat https://.)';
    this.installText.setText(`${howTo}\n\n${note}`);
    this.showSubmenu('install');
  }

  /** @param {'confirm' | 'settings' | 'credits' | 'install' | null} which */
  showSubmenu(which) {
    this.mainMenu.setVisible(which === null);
    this.menuPanel.setVisible(which === null);
    this.confirmPanel.setVisible(which === 'confirm');
    this.confirmText.setVisible(which === 'confirm');
    this.confirmMenu.setVisible(which === 'confirm');
    this.settingsPanel.setVisible(which === 'settings');
    this.settingsTitle.setVisible(which === 'settings');
    this.settingsMenu.setVisible(which === 'settings');
    this.creditsPanel.setVisible(which === 'credits');
    this.creditsText.setVisible(which === 'credits');
    this.creditsMenu.setVisible(which === 'credits');
    this.installPanel.setVisible(which === 'install');
    this.installText.setVisible(which === 'install');
    this.installMenu.setVisible(which === 'install');
    if (which === null) this.mainMenu.refresh();
  }

  onNewGame() {
    if (SaveSystem.hasSave()) this.showSubmenu('confirm');
    else this.startGame('new');
  }

  startGame(mode) {
    if (this.starting) return;
    this.starting = true;
    // On phones and tablets, starting a game also switches to fullscreen landscape.
    if (TouchInput.enabled) enterMobileFullscreen(this.game);
    const result = mode === 'new' ? gameState.newGame() : gameState.continueGame();
    this.cameras.main.fadeOut(350, 36, 28, 24);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start(SCENES.GAME, { loadStatus: result.status });
    });
  }
}
