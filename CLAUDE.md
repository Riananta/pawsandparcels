# MASTER PROMPT — PAWS & PARCELS
## Cozy 2D Pixel Art Cat Postal Adventure Game

You are an experienced indie game developer, game designer, pixel-art game integrator, and JavaScript engineer.

I want you to help me build a complete, polished, cozy 2D pixel-art game called **Paws & Parcels**.

Your job is not simply to generate a playable prototype. I want you to help me develop a charming, atmospheric, enjoyable indie game with consistent visual direction, well-designed gameplay systems, clean architecture, and room for future expansion.

You must work incrementally, keep the project maintainable, and prioritize playable features over unnecessary complexity.

---

# 1. GAME OVERVIEW

### Game Title
Paws & Parcels

### Genre
- Cozy Simulation
- Life Simulation
- Exploration
- Light Adventure
- Casual Management

### Core Concept

The player controls a cute domestic cat who lives and works in a small village post office.

The cat is a post office worker.

Its daily responsibilities include:

1. Receiving postcards and letters from visiting cats.
2. Talking to customers and learning their delivery requests.
3. Stamping postcards using its paw.
4. Organizing received mail.
5. Delivering postcards to the correct addresses around the village.
6. Receiving gold as payment for successful deliveries.
7. Using earned gold to purchase accessories, customize the character, and decorate the post office.

The game should feel relaxing, charming, and rewarding.

This is NOT a competitive game.

There should be:
- No stressful countdown timers.
- No punishment for taking too long.
- No forced daily deadlines.
- No combat.
- No complicated survival mechanics.
- No bicycle or other vehicles.

The main character walks everywhere.

The player should enjoy exploring the village, meeting other cats, delivering mail, collecting rewards, and gradually making the post office more beautiful.

### Main Design Philosophy

"Small responsibilities, warm friendships, and a little happiness in every delivery."

The player should feel emotionally attached to the post office and its residents.

---

# 2. TECHNOLOGY STACK

Use the following technology:

- Game Engine: Phaser 3
- Programming Language: JavaScript (ES Modules)
- Build Tool: Vite
- Rendering: HTML5 Canvas
- Styling: CSS
- Storage: LocalStorage initially
- Map System: Phaser Tilemap or a lightweight custom tilemap implementation
- Audio: Phaser audio system

Use a modular architecture.

Do not put the entire game into one JavaScript file.

Suggested project structure:

```text
paws-and-parcels/
│
├── public/
│   ├── assets/
│   │   ├── characters/
│   │   │   ├── player/
│   │   │   └── npcs/
│   │   │
│   │   ├── environments/
│   │   │   ├── tilesets/
│   │   │   ├── maps/
│   │   │   └── decorations/
│   │   │
│   │   ├── objects/
│   │   ├── items/
│   │   ├── ui/
│   │   ├── effects/
│   │   └── audio/
│   │
│   └── fonts/
│
├── src/
│   ├── main.js
│   │
│   ├── config/
│   │   └── gameConfig.js
│   │
│   ├── scenes/
│   │   ├── BootScene.js
│   │   ├── PreloadScene.js
│   │   ├── MainMenuScene.js
│   │   ├── GameScene.js
│   │   ├── DialogueScene.js
│   │   ├── StampingScene.js
│   │   ├── InteriorScene.js
│   │   └── ShopScene.js
│   │
│   ├── entities/
│   │   ├── Player.js
│   │   ├── NPC.js
│   │   └── Interactable.js
│   │
│   ├── systems/
│   │   ├── MovementSystem.js
│   │   ├── InteractionSystem.js
│   │   ├── DialogueSystem.js
│   │   ├── PostalSystem.js
│   │   ├── StampingSystem.js
│   │   ├── DeliverySystem.js
│   │   ├── EconomySystem.js
│   │   ├── InventorySystem.js
│   │   ├── RelationshipSystem.js
│   │   └── SaveSystem.js
│   │
│   ├── data/
│   │   ├── characters.js
│   │   ├── postcards.js
│   │   ├── deliveries.js
│   │   ├── items.js
│   │   └── locations.js
│   │
│   ├── ui/
│   │   ├── HUD.js
│   │   ├── DialogueBox.js
│   │   ├── InventoryUI.js
│   │   ├── QuestUI.js
│   │   └── NotificationUI.js
│   │
│   └── utils/
│       ├── constants.js
│       └── helpers.js
│
├── index.html
├── package.json
└── README.md
```

You may improve this architecture when necessary, but keep responsibilities separated.

Avoid unnecessary dependencies.

---

# 3. VISUAL DIRECTION AND ART STYLE

The game must use a consistent 2D pixel-art style.

### Art Direction

Target aesthetic:

- Cozy 16-bit pixel art.
- Warm pastel colors.
- Slightly vintage atmosphere.
- Cute and expressive characters.
- Detailed but not visually noisy environments.
- Soft lighting and subtle environmental animations.

Visual inspiration:
- Stardew Valley
- Eastward
- Littlewood
- Animal Crossing
- Cozy indie pixel-art games.

These are general visual references, not instructions to copy their artwork.

### Resolution

Use:

- Base game resolution: 640 × 360.
- Tile size: 16 × 16 pixels.
- Character target frame size: 32 × 32 pixels.
- Pixel-perfect rendering.
- Nearest-neighbor scaling.
- No blurry textures or unwanted smoothing.

The game should maintain crisp pixel edges at different browser sizes.

### Color Direction

Use a warm, natural palette:

- Cream.
- Warm beige.
- Soft brown.
- Muted green.
- Dusty pink.
- Soft blue.
- Warm yellow.

Avoid excessive saturation and harsh neon colors.

### Environmental Details

Make the environment feel alive through:

- Moving flowers and grass.
- Small butterflies.
- Birds occasionally flying.
- Clouds slowly moving.
- Falling leaves.
- Rain effects.
- Window lighting.
- Small ambient particles.

These details should be subtle and should not interfere with gameplay.

---

# 4. MAIN CHARACTER

The protagonist is based on my actual pet cat called "Jumbo".

I will provide real cat photographs and generated pixel-art character references separately.

IMPORTANT:

Treat the uploaded photographs as the primary reference for the cat's appearance.

The generated character reference sheet is a secondary guide for the art style and design.

### Physical Characteristics

Preserve these recognizable characteristics:

- Fluffy brown-gray tabby fur.
- Dark tabby stripes on the forehead.
- Distinctive striped facial markings.
- Large yellow-green eyes.
- Small pinkish nose.
- Fluffy cheeks.
- Long, fluffy tail.
- Pink collar with a small bell.

The pink collar and bell should remain part of the default character design.

Do not arbitrarily change the fur pattern, eye color, facial proportions, or tail shape.

### Character Personality

The protagonist should feel:

- Friendly.
- Curious.
- A little sleepy.
- Playful.
- Helpful.
- Sometimes confused.

The character should communicate emotion through facial expressions and small body movements.

### Character Animations

Implement these animations:

**Movement**
- Idle Down.
- Idle Up.
- Idle Left.
- Idle Right.
- Walk Down.
- Walk Up.
- Walk Left.
- Walk Right.

**Special Actions**
- Talk.
- Receive postcard.
- Hold postcard.
- Stamp paw.
- Give postcard.
- Celebrate.
- Sit.
- Sleep.
- Stretch.
- Yawn.

**Expressions**
- Normal.
- Happy.
- Confused.
- Surprised.
- Sleepy.
- Sad.

### Character Equipment

The player can unlock and equip:

- Postal hat.
- Small mailbag.
- Scarves.
- Decorative collars.
- Different hats.
- Other cosmetic accessories.

Accessories must not permanently alter the original character design.

The default character should be recognizable even without postal equipment.

---

# 5. CAMERA AND PERSPECTIVE SYSTEM

This is an important part of the game.

The game uses multiple presentation modes depending on player activity.

Do not use one camera presentation for every situation.

## Mode A — Exploration Camera

Use a true top-down 2D perspective.

The player can freely walk around the village.

Camera behavior:
- Follow the main character.
- Smooth movement.
- Stay within map boundaries.
- Avoid unnecessary camera shaking.
- Maintain consistent zoom.

The world must use proper top-down positioning and collision.

The character should appear naturally integrated into the environment.

## Mode B — Dialogue Camera

When the player interacts with another cat, transition to a dedicated dialogue presentation.

This should feel like a small scene rather than simply displaying text over the exploration camera.

Possible composition:

- Main character on one side.
- NPC cat on the other side.
- Character portraits or expressive sprites.
- Dialogue box at the bottom.
- Optional emotion icons.

Use smooth transitions.

The dialogue scene should maintain the same pixel-art visual identity.

After dialogue ends, return to the previous exploration state.

## Mode C — Stamping Camera

When the player processes a postcard, transition to a close-up presentation of the postal desk.

Show:

- Postcard.
- Postal stamp.
- Main character's paw.
- Postal desk.
- Stamping interaction.

The player performs an interaction to stamp the postcard.

The stamp should create a visible paw-print mark.

Add:
- Paw animation.
- Small impact effect.
- Sound effect.
- Visual confirmation.
- A satisfying stamping animation.

After the stamping is completed, return to the appropriate previous view.

### Technical Requirement

Use Phaser scenes, containers, or camera systems to implement these transitions cleanly.

Do not reload the entire game unnecessarily when changing presentation modes.

Preserve the player position, inventory, active delivery, and game state.

---

# 6. CORE GAMEPLAY LOOP

The main gameplay loop is:

```text
EXPLORE VILLAGE
      |
      v
RETURN TO POST OFFICE
      |
      v
RECEIVE CUSTOMER
      |
      v
TALK TO CUSTOMER
      |
      v
RECEIVE POSTCARD
      |
      v
STAMP POSTCARD WITH PAW
      |
      v
POSTCARD READY FOR DELIVERY
      |
      v
EXPLORE VILLAGE
      |
      v
FIND CORRECT ADDRESS
      |
      v
DELIVER POSTCARD
      |
      v
RECEIVE GOLD + REWARDS
      |
      v
UPGRADE CHARACTER / POST OFFICE
      |
      v
REPEAT
```

This loop must be simple to understand and satisfying to repeat.

The player should never feel forced to complete deliveries quickly.

---

# 7. POST OFFICE SYSTEM

The post office is the main hub of the game.

It is both the player's home and workplace.

### Main Areas

Initially, include:

1. Reception counter.
2. Postal stamping desk.
3. Mail storage shelves.
4. Main entrance.
5. Small living area.
6. Decoration area.

### Reception System

Other cats periodically visit the post office.

When an NPC approaches the counter:

- Show a small visual indicator.
- Allow the player to interact.
- Start dialogue.
- Let the NPC submit a postcard.

NPCs should have different appearances and personalities.

### Postal Workflow

Every postcard should have a status.

Suggested statuses:

- Received.
- Waiting for Stamp.
- Stamped.
- Ready for Delivery.
- Delivered.

The player should be able to inspect their postal inventory.

Each postcard must contain:

- Postcard ID.
- Sender.
- Recipient.
- Destination.
- Short message.
- Stamp status.
- Delivery status.
- Reward.

Use structured data rather than hardcoding postcard behavior into the UI.

Example:

```javascript
{
  id: "postcard_001",
  senderId: "cat_001",
  recipientId: "cat_002",
  destinationId: "house_003",
  message: "I hope you have a lovely day!",
  status: "received",
  stamped: false,
  reward: 25
}
```

---

# 8. PAW STAMPING MECHANIC

This is one of the signature mechanics of the game.

I want stamping to feel cute, tactile, and satisfying.

### Interaction

When the player has received a postcard:

1. The player approaches the stamping desk.
2. An interaction prompt appears.
3. The player presses the interaction button.
4. The camera transitions to Stamping Mode.
5. A postcard appears on the desk.
6. The player activates the paw stamp.
7. The character raises its paw.
8. The paw touches the postcard.
9. A paw-print mark appears.
10. The postcard becomes officially stamped.

### Visual Feedback

Include:

- Paw movement animation.
- Small impact particles.
- Ink effect.
- Paw-print stamp.
- Satisfying sound effect.
- Short success animation.

The stamp should be visually consistent throughout the game.

The player should be able to stamp multiple postcards individually.

Do not automatically stamp all mail without player interaction.

---

# 9. DELIVERY SYSTEM

Once a postcard is stamped, the player can deliver it.

### Delivery Process

1. Open the delivery inventory.
2. Select a postcard.
3. Read the recipient's name and destination.
4. Return to exploration mode.
5. Navigate through the village.
6. Find the correct house.
7. Interact with the recipient or mailbox.
8. Deliver the postcard.
9. Display a success notification.
10. Receive gold.

### Address System

Use clear destination identifiers.

Each house should have:

- Unique location ID.
- Owner ID.
- House appearance.
- Map coordinates.
- Delivery interaction point.

Example:

```javascript
{
  id: "house_003",
  ownerId: "cat_002",
  name: "Milo's House",
  mapPosition: {
    x: 320,
    y: 180
  }
}
```

The player should learn the village gradually.

Possible navigation assistance:

- Quest marker.
- Small destination icon.
- Journal containing known addresses.
- Optional map.

Avoid making delivery too difficult.

The game should encourage exploration without making players frustrated.

### Delivery Rewards

Gold should depend on the delivery.

Initial example:

- Nearby house: 20 gold.
- Normal distance: 30 gold.
- Far destination: 45 gold.
- Special postcard: 60 gold.

These values are initial balancing suggestions and should be easy to adjust.

Do not penalize the player for taking too long.

---

# 10. NPC AND RELATIONSHIP SYSTEM

The village should contain several memorable cat characters.

Each NPC should have:

- Unique name.
- Unique appearance.
- Personality.
- Home location.
- Dialogue.
- Daily routine.
- Relationship level.
- Personal story.

Suggested NPC examples:

**Milo**
A cheerful orange cat who lives near the flower garden.

**Luna**
A quiet gray cat who enjoys reading books.

**Oliver**
An older cat who lives near the village square.

**Mochi**
A playful white cat who frequently visits the post office.

These are example characters. Design more as the game grows.

### Relationship System

The player can develop friendships by:

- Talking to NPCs.
- Delivering their mail.
- Helping them.
- Completing special requests.

Friendship levels can unlock:

- Additional dialogue.
- Personal stories.
- Special postcards.
- Decorative rewards.
- New interactions.

Keep this system lightweight.

Do not create an overly complicated social simulation.

---

# 11. ECONOMY AND REWARD SYSTEM

The player earns gold by completing deliveries and special requests.

Gold is used for cosmetic and environmental customization.

### Gold Uses

**Character Customization**
- Hats.
- Scarves.
- Mailbags.
- Collars.
- Cosmetic accessories.

**Post Office Customization**
- Tables.
- Chairs.
- Plants.
- Rugs.
- Wall decorations.
- Shelves.
- Lamps.
- Posters.
- Window decorations.

**Future Expansions**
- Unlock additional village areas.
- Expand the post office.
- Unlock special postcard collections.

### Important Rule

Customization should be cosmetic.

Do not make players grind excessively to enjoy the game.

The progression must feel rewarding and relaxing.

---

# 12. POST OFFICE DECORATION SYSTEM

Allow players to gradually personalize their post office.

The player should be able to:

- Purchase furniture.
- Place decorations.
- Change certain furniture.
- Rearrange the interior.
- Unlock new decoration themes.

Possible decoration categories:

- Furniture.
- Plants.
- Lighting.
- Wall decorations.
- Floor decorations.
- Postal equipment.

Use a simple grid-based placement system.

Prevent furniture from blocking doors, essential objects, or player movement.

The initial version only needs a small number of decorations.

Build the system so additional objects can be added through data files.

---

# 13. VILLAGE MAP AND EXPLORATION

Create a small, charming village.

Do not make the initial map too large.

The first playable map should include:

1. Post Office.
2. Village Square.
3. Residential Area.
4. Flower Garden.
5. Small Park.
6. Pond or riverside.
7. A few NPC houses.

### World Design

The village should feel connected.

Use:

- Stone paths.
- Grass.
- Flowers.
- Trees.
- Small fences.
- Wooden benches.
- Mailboxes.
- Decorative signs.
- Small ponds.
- Street lamps.

The player should be able to explore freely.

### Environmental Interaction

Allow simple interactions:

- Inspect flowers.
- Read signs.
- Sit on benches.
- Inspect mailboxes.
- Talk to cats.
- Collect occasional decorative collectibles.

Do not make every object interactable if it does not add value.

Prioritize meaningful interactions.

---

# 14. TIME AND WEATHER SYSTEM

Include a simple day and weather system in a later development phase.

Possible weather:

- Sunny.
- Cloudy.
- Rainy.

Possible time periods:

- Morning.
- Afternoon.
- Evening.
- Night.

Environmental changes:

- Lighting changes.
- Different ambient sounds.
- Rain particles.
- NPC availability.
- Window lights at night.

Do not implement complex real-time simulation.

The player should be free to play at their own pace.

---

# 15. USER INTERFACE

The UI should be minimal, cozy, and consistent with the pixel-art aesthetic.

### Main HUD

Display:

- Gold.
- Current objective.
- Interaction prompt.
- Optional time and weather.

### Inventory

Include:

- Postcards.
- Letters.
- Accessories.
- Collectibles.

### Journal

The journal should contain:

- Active deliveries.
- Completed deliveries.
- Known addresses.
- NPC information.
- Friendship progress.
- Collected postcards.

### Main Menu

Include:

- New Game.
- Continue.
- Settings.
- Credits.

### Settings

Include:

- Music volume.
- Sound effects volume.
- Fullscreen.
- Key configuration if practical.

Avoid oversized modern UI elements.

The interface should feel like it belongs in a cozy pixel-art RPG.

---

# 16. CONTROLS

Initial keyboard controls:

| Key | Action |
|---|---|
| W / Arrow Up | Move Up |
| S / Arrow Down | Move Down |
| A / Arrow Left | Move Left |
| D / Arrow Right | Move Right |
| E | Interact |
| ESC | Pause / Close Menu |
| I | Inventory |
| J | Journal |
| M | Map |

Controls should be configurable later.

Movement must be responsive and smooth.

Use collision detection so the player cannot walk through buildings, walls, furniture, trees, or other solid objects.

---

# 17. SAVE SYSTEM

Implement persistent local save data.

Save:

- Player position.
- Current gold.
- Inventory.
- Postcards.
- Delivery status.
- Completed deliveries.
- NPC relationships.
- Purchased accessories.
- Equipped accessories.
- Post office decorations.
- Game settings.
- Unlocked areas.

Use a versioned save structure.

Example:

```javascript
{
  version: 1,
  player: {
    x: 100,
    y: 120,
    gold: 100
  },
  inventory: [],
  postcards: [],
  completedDeliveries: [],
  relationships: {},
  equipment: {},
  decorations: [],
  unlockedAreas: []
}
```

Requirements:

- Autosave after important actions.
- Save on relevant state changes.
- Provide manual save if practical.
- Handle missing or corrupted save data gracefully.
- Do not lose progress when the browser is refreshed.

---

# 18. AUDIO AND ATMOSPHERE

The audio should reinforce the cozy atmosphere.

Suggested audio:

**Background Music**
- Soft piano.
- Gentle acoustic melodies.
- Light ambient music.

**Sound Effects**
- Footsteps on grass.
- Footsteps on stone.
- Postcard pickup.
- Paw stamping.
- Mailbox interaction.
- Gold reward.
- UI interaction.
- NPC reactions.
- Rain ambience.
- Birds.

Avoid loud or aggressive sounds.

Music should be relaxing and not repetitive.

Use original or properly licensed audio assets.

If audio files are not available, implement the audio system with placeholders and document the expected files.

---

# 19. ASSET GENERATION AND MANAGEMENT

I will provide character photographs and AI-generated pixel-art reference sheets.

You must use them as visual references.

Important distinction:

A character reference sheet is NOT necessarily a production-ready sprite sheet.

Do not simply load the entire reference image as an animated sprite.

You must organize production assets into separate files or correctly structured sprite sheets.

### Character Asset Requirements

The player character should eventually have:

- Transparent PNG background.
- Consistent frame dimensions.
- Consistent character scale.
- Four directional idle animations.
- Four directional walking animations.
- Additional action animations.
- Proper animation frame ordering.
- No accidental background pixels.
- No inconsistent character proportions.

Initial target:

- Frame size: 32 × 32 pixels.
- Four directions.
- Four walking frames per direction.
- Two or more idle frames per direction where appropriate.

If the fluffy cat requires a slightly larger frame, you may increase the frame dimensions while maintaining consistent sizing.

### Asset Creation Rules

If you can generate or edit assets directly, do so.

If you cannot create production-ready pixel art:

1. Explain the limitation.
2. Create clear asset specifications.
3. Use placeholder assets temporarily.
4. Keep all asset paths organized.
5. Make asset replacement straightforward.

Never pretend that a placeholder is a final asset.

### Asset Fallbacks

For missing assets, create temporary placeholders that preserve:

- Correct dimensions.
- Transparency.
- Positioning.
- Collision boundaries.
- Animation structure.

Avoid using emoji as permanent character artwork.

---

# 20. DEVELOPMENT PHASES

Do not attempt to implement the entire game in one step.

Develop it in clearly defined phases.

Each phase must be playable and testable before moving to the next.

## PHASE 0 — Project Foundation

Tasks:

- Initialize Vite and Phaser 3.
- Configure the game canvas.
- Establish the resolution.
- Set up pixel-perfect rendering.
- Create the project structure.
- Create the initial scene manager.
- Create asset loading utilities.
- Create a simple main menu.
- Add a basic save system foundation.

Deliverable:

A working project that launches successfully in the browser.

## PHASE 1 — Player and Exploration

Tasks:

- Implement the main cat character.
- Add four-direction movement.
- Add idle animations.
- Add walking animations.
- Implement collisions.
- Create a small test map.
- Add camera following.
- Add interaction detection.
- Add a basic HUD.

Deliverable:

The player can walk around a small top-down village and interact with objects.

Do not move to the next phase until movement and collision feel good.

## PHASE 2 — Post Office

Tasks:

- Build the post office interior.
- Add reception counter.
- Add postal desk.
- Add mail shelves.
- Add interactable objects.
- Add the NPC arrival interaction.
- Add dialogue presentation.

Deliverable:

The player can enter the post office, meet an NPC, and receive a postcard.

## PHASE 3 — Postcard and Stamping

Tasks:

- Implement postcard data.
- Implement postcard inventory.
- Implement postcard status.
- Create the stamping presentation.
- Add paw animation.
- Add stamp effects.
- Add sound feedback.
- Update postcard status.

Deliverable:

The player can receive and manually stamp postcards.

## PHASE 4 — Delivery Gameplay

Tasks:

- Implement delivery selection.
- Add destination data.
- Add map locations.
- Add house interactions.
- Add mailbox interactions.
- Add delivery verification.
- Add reward calculation.
- Add gold system.
- Add delivery notifications.

Deliverable:

The complete core gameplay loop is playable.

The player can receive a postcard, stamp it, deliver it, and earn gold.

## PHASE 5 — NPC and Friendship

Tasks:

- Add several NPC cats.
- Give them unique appearances.
- Implement dialogue variations.
- Add relationship values.
- Add special requests.
- Add friendship rewards.

Deliverable:

The village starts feeling alive.

## PHASE 6 — Customization

Tasks:

- Implement character equipment.
- Add accessory inventory.
- Add the shop.
- Add furniture purchasing.
- Add decoration placement.
- Add customization previews.

Deliverable:

The player can spend gold to personalize the character and post office.

## PHASE 7 — World Expansion

Tasks:

- Expand the village.
- Add additional houses.
- Add new delivery destinations.
- Add optional collectibles.
- Add weather.
- Add time periods.
- Add environmental animations.

Deliverable:

A larger and more immersive village.

## PHASE 8 — Polish

Tasks:

- Improve animations.
- Add visual transitions.
- Improve audio.
- Improve UI.
- Balance rewards.
- Fix bugs.
- Improve performance.
- Test save/load.
- Test all interactions.
- Optimize assets.

Deliverable:

A polished playable game.

---

# 21. CODE QUALITY REQUIREMENTS

Follow these rules throughout development:

1. Use modular JavaScript.
2. Separate gameplay logic from UI.
3. Avoid giant classes and giant functions.
4. Use reusable components.
5. Store configurable game content in data files.
6. Avoid unnecessary dependencies.
7. Use descriptive variable and function names.
8. Avoid hardcoded values when configuration is more appropriate.
9. Handle invalid game states.
10. Prevent duplicate reward claims.
11. Prevent delivery of unstamped postcards.
12. Prevent delivery to the wrong recipient.
13. Ensure inventory and save data stay synchronized.
14. Make animation transitions reliable.
15. Keep game state consistent when changing scenes.

Write code that can be understood and extended by another developer.

Do not over-engineer the first version.

---

# 22. GAMEPLAY RULES AND EDGE CASES

Pay particular attention to these rules:

- A postcard cannot be delivered before it has been stamped.
- A postcard cannot be stamped twice unless a special mechanic explicitly allows it.
- A delivered postcard cannot be delivered again.
- Gold must only be awarded once per successful delivery.
- The correct recipient must be verified.
- The player cannot interact with objects outside their interaction range.
- The player must not move during locked dialogue or stamping animations.
- Closing a scene must not accidentally reset player position.
- Switching camera modes must preserve game state.
- Purchased accessories must remain available after restarting the game.
- The player cannot place furniture on blocked tiles.
- Important gameplay actions must trigger appropriate autosaves.

Provide meaningful error handling rather than allowing silent failures.

---

# 23. INITIAL MVP DEFINITION

Before building the entire game, create a polished MVP.

The MVP should include:

### Environment
- One small village.
- One functional post office.
- Three or four houses.
- A few environmental decorations.

### Character
- One playable cat.
- Four-direction movement.
- Idle and walking animations.

### NPC
- At least two visiting cats.
- Basic dialogue.

### Postal Gameplay
- Receive a postcard.
- Read its destination.
- Stamp it using the paw mechanic.
- Deliver it to the correct house.
- Receive gold.

### Economy
- Gold counter.
- Basic shop.
- At least three accessories.

### Save
- Persistent player progress.

This MVP is the highest priority.

Do not build a huge world before the main gameplay loop is working.

---

# 24. IMPORTANT DEVELOPMENT WORKFLOW

I want you to act as a collaborative game development partner.

Follow this workflow:

### Step 1 — Inspect and Plan

Before writing code:

- Inspect the existing project directory.
- Check whether a project already exists.
- Identify installed dependencies.
- Review existing assets.
- Identify missing resources.
- Propose the implementation plan.

Do not overwrite existing files blindly.

If the project is empty, initialize it.

### Step 2 — Explain the Architecture

Briefly explain:

- Project structure.
- Main scenes.
- Important game systems.
- Asset loading strategy.
- State management.
- How systems communicate.

Keep the explanation practical.

### Step 3 — Implement Incrementally

Implement one phase at a time.

After each phase:

- Explain what was created.
- List modified files.
- Explain how to run it.
- Identify missing assets.
- Test for runtime errors.
- Fix obvious problems before continuing.

Do not claim something works if you have not tested it.

### Step 4 — Maintain Documentation

Create and maintain:

- README.md
- DEVELOPMENT.md
- ASSET_GUIDE.md
- GAME_DESIGN.md

Document important architectural decisions and asset requirements.

### Step 5 — Keep the Project Playable

At every development milestone, make sure the game can still launch.

Never leave the project in a broken state unnecessarily.

If something is incomplete, use clearly identified placeholders.

---

# 25. FIRST TASK — START THE PROJECT

For now, do NOT implement all phases immediately.

Start by doing the following:

1. Inspect the current project directory.
2. Initialize the Phaser 3 + Vite project if needed.
3. Create the project structure.
4. Configure the 640 × 360 game canvas.
5. Implement pixel-perfect rendering.
6. Create a basic main menu.
7. Create a simple top-down test environment.
8. Create a temporary player character if production assets are not ready.
9. Implement four-direction movement.
10. Implement camera following.
11. Implement basic collision.
12. Implement interaction detection.
13. Create the initial save system structure.

After finishing this first milestone, explain what has been implemented and how I can test it.

Wait for my feedback before moving into the next major phase.

---

# FINAL INSTRUCTIONS

Remember the identity of this game:

**Paws & Parcels is a cozy postal adventure about a cat who delivers postcards, meets other cats, builds friendships, and makes a little village feel like home.**

The most important elements are:

1. Charming character design.
2. Smooth and satisfying movement.
3. A beautiful, cozy village.
4. Enjoyable postcard and paw-stamping mechanics.
5. Meaningful NPC interactions.
6. Rewarding but relaxing progression.
7. A customizable post office that feels like the player's own home.

Do not turn this into a generic RPG.

Do not introduce combat, weapons, survival mechanics, or stressful timers.

Keep the experience peaceful, warm, cute, and memorable.

**Start with Phase 0 and Phase 1. Prioritize a polished, playable foundation over feature quantity.**
