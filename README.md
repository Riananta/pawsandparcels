# Paws & Parcels

A cozy 2D pixel-art postal adventure. You play **Jumbo**, a fluffy tabby who lives and works in the village post office: receive postcards, stamp them with a paw, deliver them around the village, and spend your gold making the post office (and yourself) a little more lovely.

Built with **Phaser 3** + **Vite**, plain JavaScript (ES modules). All in-game text is in **Bahasa Indonesia**.

## Running

```powershell
npm install
npm run dev
```

Open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run dev:lan` | Same, but reachable from a phone or tablet on the same Wi-Fi |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run preview:lan` | Serve the production build on your Wi-Fi |
| `npm run assets:placeholders` | Regenerate all placeholder art in `public/` |

### Developer URL flags

- `?play`: skip the main menu and continue the current save (or start a new one if there isn't one).
- On the dev server, `window.__PAWS__` (the Phaser game) and `window.__PAWS_STATE__` (`gameState`, `PostalSystem`) are available in the browser console.
- `?debug`: show physics bodies from the start. In game, the <kbd>`</kbd> (backtick) key toggles them too.

## Playing on a phone or tablet

The game runs in mobile browsers in **landscape** (holding the phone upright shows a "rotate your device" screen).

- **Try it on your own phone:** run `npm run dev:lan`, then open the `Network:` address Vite prints (for example `http://192.168.1.5:5173`) on a phone connected to the same Wi-Fi.
- **Touch controls:** put a finger anywhere on the left half of the screen and drag to walk (a floating joystick). Tap the pink paw button to interact, or tap anywhere to advance text. The pause button is at the top right.
- **Fullscreen:** starting or continuing a game on a touch device switches to fullscreen landscape automatically (Android Chrome; iPhone Safari doesn't allow web pages to go fullscreen).
- **Install as an app (the "download" option):** the game is a Progressive Web App. Once installed, it gets its own home-screen icon and always opens fullscreen in landscape, including on iPhone. Use **Install App** in the main menu, or *Add to Home Screen* in the browser menu.
  - Installing only works when the game is served over **https://**. The LAN address above is enough for playing, but not for installing.
  - To install, host the `dist/` folder from `npm run build` on any static https host (GitHub Pages, Netlify, Vercel, Cloudflare Pages...).
  - The installed app also works offline once it has been opened.

## Controls

| Key | Action |
|---|---|
| W A S D / Arrow keys | Walk |
| E / Space | Interact / advance text / stamp |
| Esc | Pause menu (Lanjutkan, Simpan, Layar Penuh, Menu Utama), or close a screen |
| I | Bag: postcards you are handling (Enter/E makes one the active delivery) |
| J | Journal: completed deliveries, addresses, villagers and friendship |
| M | Village map |
| ` | Toggle collision debug view |

On touch screens: drag on the left half to walk, use the paw button for E, and the buttons at the top right for pause, bag/journal and map. Tap to advance text and to stamp.

## How to play (Phases 2-4: the postal loop)

1. Walk into the **Kantor Pos** (post office) through its front door.
2. A villager comes to the **loket** (counter) and waits with a "!" bubble. Go behind the counter (or talk to them from the front) and serve them: they hand you a postcard.
3. Go to the **meja stempel** (stamping desk). In the close-up, press E (or tap) to dip Jumbo's paw in ink, then again to stamp. Every card is stamped by hand, once.
4. The stamped card becomes the active delivery: a pink pin marks the destination mailbox (and points the way when it's off-screen). The bag (I), journal (J) and map (M) show where it goes.
5. Put the card in the right **kotak surat** (mailbox), or hand it to the recipient in person. You get gold: 20 nearby, 30 normal, 45 far, 60 for special cards.
6. Sleep in Jumbo's bed in the post office to save by hand. The game also autosaves after every important action.

No timers and no penalties: customers wait as long as you like, and new ones only come while you carry fewer than 3 undelivered cards.

## Current status: Phases 0-4

- Phase 0-1: Vite + Phaser at 640x360 with pixel-perfect scaling, main menu, the village, movement, collision, interactions, saves, touch controls and PWA install.
- Phase 2: the post office interior (counter, stamping desk, mail shelf, living corner with bed, decoration corner), customers walking to the counter, and a dedicated two-portrait dialogue scene (Mode B).
- Phase 3: postcard data and statuses (Belum distempel / Sudah distempel / Siap diantar / Terkirim), the bag, and the paw-stamping close-up (Mode C) with ink, impact, paw-print postmark and sound.
- Phase 4: active delivery and marker, mailbox and in-person delivery with all checks (stamped, right address/recipient, never twice), gold rewards with a popup, the journal and the village map.
- Indonesian text throughout.

**All art is placeholder art** generated by `tools/generate-placeholders.mjs`. See [ASSET_GUIDE.md](ASSET_GUIDE.md).

More docs: [DEVELOPMENT.md](DEVELOPMENT.md) (architecture), [GAME_DESIGN.md](GAME_DESIGN.md) (design), [ASSET_GUIDE.md](ASSET_GUIDE.md) (art specs).

## Deploying to GitHub Pages

The repository includes `.github/workflows/deploy.yml`: every push to `main` builds the game and publishes `dist/` to GitHub Pages.

1. Create an empty repository on GitHub (for example `paws-and-parcels`). It must be **public** for free GitHub Pages.
2. Push this project to it:
   ```powershell
   git remote add origin https://github.com/<your-username>/paws-and-parcels.git
   git push -u origin main
   ```
3. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions** (one time).
4. Re-run the workflow under **Actions** if the first run happened before step 3. The game is then live at `https://<your-username>.github.io/paws-and-parcels/`.

Because Pages serves over https, the **Pasang Aplikasi** (install) option works there on phones.
