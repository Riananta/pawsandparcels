# Game Design: Paws & Parcels

> "Small responsibilities, warm friendships, and a little happiness in every delivery."

Paws & Parcels is a cozy, stress-free game: no timers, no penalties, no combat, no vehicles. Jumbo walks everywhere. All in-game text is in Bahasa Indonesia (ASCII only, because the pixel font has no accented glyphs).

## Core loop

Explore → return to the post office → greet a customer → receive a postcard → **paw-stamp it** → find the address → deliver → earn gold → decorate the post office and dress up Jumbo → repeat.

## Presentation modes

| Mode | Used for | Status |
|---|---|---|
| A: Exploration | top-down village and post office interior, camera follows Jumbo (rooms smaller than the screen are centred) | done |
| B: Dialogue | Jumbo's portrait left, the other cat's right; the speaker is lit and bobs, the name tab moves under them | done |
| C: Stamping | close-up of the postal desk: dip the paw in ink, press it on the card, paw-print postmark, specks, thump | done |

Signs, mailboxes and other descriptions use the simple text box from the HUD; conversations with cats use Mode B.

Switching modes must preserve position, inventory and active deliveries. Modes are separate Phaser scenes layered over a paused or sleeping GameScene.

## Paws Village (first map, 64×44 tiles)

- **Post Office** (north): Jumbo's home and workplace, and the main hub.
- **Village Square**: plaza with a fountain, benches, lamps and the signpost.
- **Jalan Permukiman** (west): Rumah Putih (blue roof), Rumah Oyeng (green roof), and Rumah Cireng (plum roof) down the south lane.
- **Rumah Zolo** (north-east, teal roof) and the fenced **Taman Bunga** (flower garden).
- **Village Park** (south): benches, trees, a lamp.
- **Lily Pond** (south-east): sand shore, reeds, lily pads.

Each house has an address id (`house_putih`...), an owner, an address line, a direction hint, a door, a mailbox and a delivery tier (`src/data/locations.js`).

## The post office (`src/data/maps/postOffice.js`)

26 x 16 tiles. Counter (loket) on the left: Jumbo works behind it, customers wait in front. Stamping desk on the right. Mail shelf on the top wall (opens the bag). Living corner bottom-right: the bed saves the game, plus a tea table and bookshelf. Decoration corner bottom-left (empty until Phase 6). Front door bottom-centre.

## Postal loop

| Status | Meaning |
|---|---|
| `received` (Belum distempel) | handed over at the counter, waiting for the paw stamp |
| `stamped` (Sudah distempel) | stamped, in the bag |
| `ready` (Siap diantar) | stamped and chosen as the active delivery (pin on the map) |
| `delivered` (Terkirim) | delivered; gold paid once |

- Customers come one at a time and only while Jumbo carries fewer than 3 open cards. They wait forever. Their cards come from `src/data/postcards.js` in order (8 hand-written ones), then friendly generated ones.
- The first stamped card becomes the active delivery automatically; the bag (I) lets you pick another.
- Delivery works at the recipient's mailbox or by handing it to the recipient in person. The game refuses unstamped cards, wrong addresses, wrong recipients and repeat deliveries, with a friendly explanation.
- Friendship: +1 for the sender when they post a card, +2 for the recipient on delivery. 3 points = 1 heart, up to 5 hearts (shown in the journal). Rewards per heart level come in Phase 5.

## Characters

| Cat | Look | Personality | Home |
|---|---|---|---|
| Jumbo (player) | fluffy (long-haired) brown-grey tabby, yellow-green eyes, pink collar with a bell | friendly, curious, a little sleepy, helpful | Post Office |
| Putih | pure white, short hair, slim, blue eyes, blushes | shy, kind | blue-roof house, Residential Lane. Usually found in the Flower Garden |
| Oyeng | mostly orange with a little white, short hair, chubby, sleepy eyes | lazy, kind | green-roof house, Residential Lane. Naps by the park benches |
| Cireng | coloured like Jumbo, but short hair and slim, green scarf | nonchalant, kind | plum-roof house, south. Wanders the lane |
| Zolo | black-and-white (mostly black), long hair, slim, fierce eyes, red scarf | fierce, brave | teal-roof house, north-east. Watches the pond |
| Sherif | black-and-white (mostly black), long hair, slim, sheriff hat + star badge | the village sheriff and guard | no house yet. Patrols the Village Square |

All five are in the village now. Zolo and Sherif share the same coat, as described; Sherif's hat and badge (and Zolo's red scarf and fierce eyes) tell them apart.

## Interactions

The verb shows in the prompt: Baca (signs), Periksa (mailboxes; "Masukkan kartu pos" when you carry mail for it), Ketuk pintu (house doors), Masuk/Keluar (post office door), Duduk (benches), Lihat (fountain, pond, furniture), Cium (garden beds), Bicara (cats; "Berikan kartu pos" when you carry mail for them), Layani (customers), Stempel (desk), Tidur (bed). Only things that add flavour or matter to the loop are interactive.

## Economy

| Delivery | Gold |
|---|---|
| Nearby | 20 |
| Normal | 30 |
| Far | 45 |
| Special postcard | 60 |

Gold is only spent on cosmetics (shop in Phase 6). A new game starts with 50 gold. All numbers live in `src/config/economy.js`; each house's tier is in `locations.js` (Zolo nearby, Oyeng normal, Putih and Cireng far).

## Rules (enforced in `PostalSystem`)

- A postcard can't be delivered unless stamped, can't be stamped twice, and can't be delivered twice.
- Gold is awarded once per delivery, and only to the correct recipient.
- No movement during dialogue, stamping, menus or door transitions (player locks).
- Autosave after every important action.
