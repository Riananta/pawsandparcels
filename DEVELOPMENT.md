# Development Notes

## Project layout

```text
public/                     static files served as-is
  assets/                   game art (currently all generated placeholders)
  fonts/paws-pixel.*        bitmap font (PNG + BMFont XML)
assets/                     ORIGINAL reference sheets (not loaded by the game)
tools/                      Node scripts: placeholder art + pixel font generator
src/
  main.js                   creates the Phaser game + pixel-perfect scaling
  config/
    gameConfig.js           Phaser config (resolution, physics, scenes)
    gameplay.js             tunable numbers: speed, reach, autosave interval...
    assetManifest.js        every file the game loads (single source of truth)
    animations.js           animation registration + sheet layout
  scenes/
    BootScene               -> PreloadScene (loading bar, fallbacks) -> MainMenuScene
    GameScene               exploration (camera Mode A) for ANY map: village or post office
    HUDScene                screen-space UI running on top of GameScene
    DialogueScene           Mode B: two portraits + text box, over the running world
    StampingScene           Mode C: desk close-up; GameScene paused underneath
    JournalScene            bag + journal (I / J); GameScene paused
    MapScene                village map (M); GameScene paused
    PauseScene              Esc overlay; GameScene is paused underneath
  entities/                 Player, NPC, Interactable
  systems/                  GameState, SaveSystem, SettingsSystem, EventBus,
                            MovementSystem, InteractionSystem, TouchInput,
                            PostalSystem (rules), ReceptionSystem (customers),
                            RelationshipSystem, AudioSystem (synth SFX)
  world/                    WorldBuilder (data -> tilemap/props/collision), AmbientLife, DeliveryMarker
  data/                     tiles, props, characters, locations, postcards,
                            maps/village.js, maps/postOffice.js, maps/index.js
  ui/                       uiKit (text/panels), HUD, DialogueBox, NotificationUI, MenuList
  utils/                    constants, helpers, pixelScaling, pwa
  config/economy.js         rewards, friendship points, customer pacing
.github/workflows/deploy.yml  builds and publishes to GitHub Pages on push to main
```

## Key decisions

**Resolution and scaling.** The game renders at 640×360 with `pixelArt: true` and `roundPixels`. `utils/pixelScaling.js` sizes the container to the largest *integer* multiple that fits the window, so pixels stay perfectly square. Fullscreen targets `document.body` (not the canvas) so this integer scaling still applies in fullscreen.

**State.** `systems/GameState.js` is the only in-memory owner of persistent data (position, gold, objective, and later postcards and inventory). Scenes change it only through its methods, and those methods emit EventBus events (`gold:changed`, ...) so the UI updates. `SaveSystem` handles serialisation only. This keeps inventory and save data from drifting apart.

**Saves.** LocalStorage key `paws-and-parcels.save`, versioned (`SAVE_VERSION = 2`; v1 saves are migrated):
- `MIGRATIONS[n]` upgrades version n to n + 1. Add one whenever the shape changes.
- On load, missing fields are filled from `createDefaultSave()` and invalid values (non-numeric position, negative gold) are repaired.
- Unreadable or future-version saves are copied to `paws-and-parcels.save.corrupted` and the game starts fresh, with a toast telling the player.
- Saves are written when a dialogue closes, every 15 s if something changed, on pause, on quit to menu, and when the tab is hidden or closed.
- If a saved position is inside something solid, Jumbo is moved to the spawn point. `player.mapId` says which map he is on; an unknown map id falls back to the village.
- Postcards are validated on load: unusable entries are dropped, `stamped` is made consistent with `status`, and a dangling `activePostcardId` is cleared.
- The postal system saves immediately after receiving, stamping, choosing and delivering a card.
- Settings (volumes) live under a separate key so they apply on the menu before any save exists. This is a deliberate deviation from "settings inside the save".

**Scene communication.** Scenes never import each other's internals. `GameScene` emits `dialogue:open`, `prompt:show` and similar events on the global `EventBus`, and `HUDScene` renders them. `bindEvents(scene, {...})` auto-unsubscribes on scene shutdown, so restarting a game doesn't leak listeners.

**Locks.** `Player.lock(reason)` / `unlock(reason)` stack by reason (`dialogue`, `pause`, `overlay`, `warp`, `sleep`), so one system can't accidentally release another's lock. While locked, movement and interaction are ignored. After a dialogue closes, interaction has a 200 ms cooldown so the closing key press doesn't re-open it.

**World data.** `data/maps/village.js` describes the map as:
- *ground ops*: fill/rect/ellipse in tile units, painted in order
- *props*: type + bottom-centre pixel position
- *spots*: interaction points without a sprite (doors, pond edge)
- *npcs* and named *areas*

`data/props.js` defines each prop type's texture, collision footprint and interaction verb. To add a new decoration, add its PNG, an entry in `assetManifest.js` and an entry in `props.js`. No code changes needed.

**Depth.** Everything that stands in the world uses `depth = y` of its feet (origin bottom-centre), so Jumbo walks behind trees and roofs naturally. Ground decorations use fixed low depths. Building collision boxes leave the top of the roof free so Jumbo can slip "behind" a house.

**Collision.** Arcade physics. Props get invisible static zones sized to their footprint (a tree collides only at its trunk). Water uses a hidden tile layer, so the visible water tiles can animate freely.

**Touch and mobile.** `systems/TouchInput.js` holds the joystick state. `ui/TouchControls.js` (in HUDScene) writes to it, and `MovementSystem` reads it when no keys are held, so keyboard and touch share one movement path. The paw button and pause button emit `input:action` and `input:pause` on the EventBus, which GameScene treats exactly like E and Esc. Touch UI turns on for coarse-pointer devices, or at the first touch on hybrid devices; prompts then show a paw icon instead of "E". Menus activate on `pointerup` so a tap counts as a user gesture (needed for the fullscreen request). Phaser is set to 3 active pointers, so you can walk and press the paw button at once.

**Scaling on phones.** `pixelScaling.js` uses integer scaling when it fills at least 80% of the screen. Otherwise (most phones and tablets) it uses a fractional scale to fill the screen.

**PWA.** `public/manifest.webmanifest` sets fullscreen and landscape. `public/sw.js` (registered only in production builds) uses network-first for the page and serves art and scripts from cache while refreshing them in the background. Bump `CACHE_VERSION` to force a cache reset. `utils/pwa.js` catches `beforeinstallprompt` for the menu's **Install App** option; on iOS and other browsers it shows manual instructions instead.

**Maps and doors.** `data/maps/index.js` lists every map. A door spot with `warp: {mapId, x, y, facing}` saves the new map and position, then restarts GameScene, which builds whatever map the save points to. The HUD keeps running. Scene-level listeners that would survive a restart are removed on shutdown.

**Postal rules.** `systems/PostalSystem.js` owns the whole workflow (receive, stamp, setActive, checkDelivery, deliver, objective). Scenes only call it and show its `reason` strings, so the rules (no unstamped, wrong-address, wrong-recipient or repeat deliveries; gold once) live in one place. It emits `postal:changed`, and GameScene refreshes the objective and prompts.

**Dynamic prompts.** An `Interactable` can have a `labelFn`, so a mailbox reads "Masukkan kartu pos" when you carry mail for it. `InteractionSystem.refreshPrompt()` re-sends the label after state changes.

**Overlays.** Journal, map and stamping call `GameScene.openOverlay()`: lock the player, launch the overlay on top, pause GameScene. Closing resumes GameScene, whose RESUME handler unlocks and refreshes prompts. Dialogue does not pause the world.

**Audio.** No audio files yet. `AudioSystem.js` synthesises soft placeholder effects (stamp, ink, coin, paper, mailbox, bell, success, deny) with Web Audio, using the Sound Effects volume.

## Testing checklist (Phase 2-4)

Verified in the browser (dev server):
- Door: Masuk ke Kantor Pos -> interior, Keluar -> back in front of the post office, position saved across both.
- A customer (Putih) walks to the counter, "!" bubble and bell; "Layani Putih" behind the counter opens the Mode B dialogue; on close the card is saved with status `received` and the customer walks out.
- Stamping desk: Mode C close-up, dip, stamp, "DISTEMPEL!", status becomes `ready` and the objective becomes "Antar ke Rumah Oyeng"; the marker appears.
- Oyeng's mailbox prompt reads "Masukkan kartu pos"; delivering shows "+30 Terkirim ke Oyeng!" and gold goes 50 -> 80, still 80 after a reload.
- Rules (via `window.__PAWS_STATE__`): repeat delivery, unstamped delivery, double stamp, wrong address and wrong recipient are all refused with the right message; a valid in-person delivery pays once.
- Journal tabs and village map render; on a 740x360 touch viewport the bag and map buttons work.

Not verified: the GitHub Pages deployment itself (needs the repository to be created), real phones, and how the full loop feels at full frame rate.

## Testing checklist (Phase 1)

Verified in the browser:
- Menu → New Game → village loads, HUD shows gold, objective and area banner.
- Collision: the post office wall, pond water, tree trunks and the map edge all stop Jumbo. Diagonal speed is normalised (78 px/s).
- Interaction: facing the signpost shows "Read Square signpost". E opens the text, the player can't move, and closing autosaves.
- Mobile (emulated 740×360 touch landscape): the touch controls appear, the joystick moves Jumbo at full speed in any direction and stops on release, the right half of the screen doesn't start the joystick, the paw button talks to Putih, a tap anywhere advances text, the joystick hides during dialogue and pause, the pause button opens the menu, and portrait shows the rotate hint.
- Not verified yet: the real fullscreen request and app install. Both need a real phone, and install also needs an https host.
- Talking to an NPC: they turn to face Jumbo, her name shows on the dialogue tab, and she resumes her idle afterwards.
- Reload: position and facing are restored.
- Corrupted JSON, invalid fields and future-version saves are all handled without a crash.
- Pause → Resume / Save / Main Menu → Continue all work, and settings persist.

Not yet verified by a human: how movement and animation *feel* at full frame rate (automated tests ran in a throttled background tab).

## Next phases

- Phase 5: more NPC dialogue per friendship level, special requests, friendship rewards, NPC daily routines.
- Phase 6: shop, accessories (hat, mailbag, scarves), decoration placement in the post office corner.
