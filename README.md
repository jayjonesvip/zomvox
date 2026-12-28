# ZomVox

![HTML](https://img.shields.io/badge/HTML-5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111)
![WebGL](https://img.shields.io/badge/WebGL-voxel_engine-990000?style=for-the-badge&logo=webgl&logoColor=white)
![100% Vibe Coded](https://img.shields.io/badge/100%25-vibe_coded-ff3f7f?style=for-the-badge)

**ZomVox: Zombies and Voxels** is a browser-based voxel zombie survival shooter built for quick static hosting. The player drops onto a randomized fixed-size voxel island, grabs ammo and C4, earns persistent session perks from kill streaks, and clears a short infected target before the island overwhelms them.

The game runs directly in the browser with WebGL. There is no build step, package install, bundler, backend, or asset pipeline required.

## Graphics quality

Open **Settings → Graphics**. Auto starts conservatively on phones and lower-powered devices. During a hunt it samples sustained frame times and allows extra recovery time before raising quality. Manual choices persist locally. The HUD and touch controls stay at screen resolution.

| Mode | Appearance |
| --- | --- |
| Low | Reduced render resolution, close scenery, vertex shading and contact shadows |
| Medium | Surface relief, weathering, softer highlights and animated water normals |
| High | Roughness-based sunlight, cloud reflections and a cached 1024 px local shadow map |
| Ultra | Longer views, denser details and a 1536 px shadow map with extra filtering |

The existing WebGL renderer generates its relief tile locally and reuses the sky texture over water. It falls back to ordinary meshes when instancing is unavailable and to contact shadows when shadow mapping is unavailable. See [rendering measurements](BENCHMARK.md) for test conditions, results and limitations.

## Island skies and infected

The sky uses a single procedural cloud texture and each island's own palette. Weather changes the cloud cover and sunlight. Tundra has an aurora after dark. The original world cells and day cycle are preserved.

Infected strides follow distance traveled. Nearby knees bend and boots plant during each step. Runners lift their feet higher, brutes shift their weight and shamblers drag a foot. Distant figures use a simpler silhouette. Each variant has its own way of climbing ledges and absorbing a drop. The animation follows the existing floor transitions and leaves navigation, hitboxes and attack timing unchanged. The lobby and splash use portrait and landscape captures of Forest Island with the HUD hidden.

## Island details

Each biome has a distinct shoreline. Forest has sheltered coves, Dunes has sandy spits, Swamp has winding inlets, Tundra has ice shelves, Rocky has jagged cliffs, and Ashlands curves around a lava bay. Dustfield's long axis follows its runway. Hunt seeds vary each outline, so replaying the same Daily Island preserves its coast.

At the default world settings, each outline covers about 23,716 terrain columns, including inland lakes. The playable edge follows the coastline. Extra grid space beyond the shore holds open water and has no enemy paths or loot spawns.

Terrain corners darken where blocks meet. Pixelated ground patches vary across grass, sand, mud, rock, ash and snow. Short shadows sit beneath plants, loose stones, enemies and supplies. A few tiles show traces of earlier visitors, from a cold fire ring to a broken sled. These details have no collision or loot.

The weather setting also controls drifting leaves, dust, snow and embers between storms. These effects default to off when the device requests reduced motion.

## Dustfield and supply cases

A rusted fifth wheel sits deep in the desert, far from the runway. Its boarded door stays shut. Supply cases on all islands have lit markings on all four sides. Look for green AMMO lettering, amber C4 lettering and a cyan lightning bolt for perks.

## Play

Open `index.html` in a modern browser with WebGL enabled.

Desktop play uses mouse and keyboard. Mobile touch controls work in portrait and landscape. The mobile menu requests fullscreen when the Fullscreen setting is enabled and the player presses Play.

## Discovery

ZomVox is listed on [IGDB](https://www.igdb.com/) and [DEAD.ARMY](https://dead.army/). The canonical playable version remains [zomvox.com](https://zomvox.com/), so discovery pages and social posts should point players back to the official browser build.

## Current Features

- Static browser game with split frontend files: `index.html`, `styles.css`, `config.js`, `sound.js`, and `script.js`.
- Progressive Web App manifest, service worker, main menu install option and install/open-app hint for supported mobile browsers.
- Branded ZomVox splash screen using `assets/zomvox-splash.png`.
- Splash screen build label using `BUILD_VERSION` plus the deployed document timestamp.
- Favicon assets for browser tabs and installed shortcuts.
- Procedural voxel terrain with themed islands: forest, dunes, rocky, swamp, ashlands, tundra, and Dustfield.
- Dustfield adds a mostly flat desert safe-haven island with a long asphalt runway, runway markings, an air traffic control tower with a panoramic cab, an abandoned passenger terminal with a check-in desk and waiting area, debris, and sparse cacti.
- Island vegetation includes layered forest crowns, moss-draped swamp trees, charred snags, snow-laden firs, cliff junipers and flowering saguaros. Plant details are seeded and batched into terrain meshes.
- Exposed cliffs show rock strata, weathered edges and mineral seams. Ground details vary across the islands, from desert ripples to ice cracks and volcanic embers.
- Procedural shader detail on grass block tops, thicker grassy side bands, and textured dirt faces.
- Biome-specific cover includes swaying grass, wildflowers, mushrooms, reeds, scrub, stone cairns, cinders and frost crystals. Nearby chunks draw this layer independently of terrain collision.
- A directional sky with stars, sun and moon follows the day cycle. Tree canopies shade the ground.
- Water changes from shallow shoreline colors to deeper hues with moving ripples, reflections and foam. Swamps have green pools, Tundra lakes stay frozen and volcanic islands retain their hazardous red water. The ocean and Dunes oases remain visual scenery.
- Sand and mud surfaces slow players and zombies by 15%.
- Fixed-size chunk generation so the game area stays bounded and performance remains predictable.
- Player movement is clamped inside the generated world.
- Targeted mesh rebuilding for world updates, pickups, C4, and enemy effects.
- One-button Frontier Hunt loop with a shuffled cycle of all seven biomes and a random infected target from 20 to 30 kills.
- Mission Command speaks English using a bundled set of radio calls, available offline after the first download. Each situation cycles through its own shuffled lines before repeating. The game remembers that rotation on this device when local storage is available. The portrait follows the recorded voice, including its pauses. The optional task stays on screen as a written reminder. Turning Sound off keeps the captions and lip animation. A higher-priority transmission cuts off the previous one.
- During the drop, look up to see the parachute. Mission Command announces the island and infected target, then explains where to extract and how long to hold. The optional task stays visible through both transmissions. Reduced motion disables canopy sway.
- Extraction finale at the insertion point. Follow the cyan beacon and hold the uplink for eight seconds under pressure. The beacon, perimeter, reticle ring and timer turn green during the hold. Leaving range restores cyan and pauses the uplink. Once extraction opens, going down anywhere resets the hold. Revives target reachable dry ground 15 blocks from the beacon, facing it. Return and hold for the full duration. Before extraction, revives still use the original drop point.
- The HUD tracks infected remaining and seconds until bite recovery. An amber chevron near the reticle points to the closest flanking infected within ten blocks and turns red inside four blocks.
- A 3D voxel blaster shows remaining charge on its back. The floating core animation and ammo panel progress bar follow the reload timer, including Quick Reload. The equipped finish colors the core, its moving light band, the charge display and shot effects. Ammo pickups stay green across all finishes.
- Compact ammo HUD on desktop and mobile, plus a six-round blaster magazine with magazine-swap reloads, reserve ammo, recoil, and fire-rate cooldown.
- Camo ammo pickups that add six rounds at a time, plus low-ammo mercy caches when reserve ammo hits zero.
- Flat silver C4 proximity charges with blinking red dots, yellow hazard strips, one starting charge, and rare zombie drops.
- Perks take effect immediately. Each gets a five-second card with its effect and an eight-second highlight in the perk list. Waiting perks and legendary rewards go first, and repeated supply pickups waiting in line share one total. Each card sounds once when shown, subject to the sound setting.
- Streak rewards every five kills per life. Ammo drops at 5, 20 and every five after 30. Blue session perk crates drop at 10 and 25, converting to C4 if all perks are already equipped. Rare chest perks are unchanged.
- At 15 and 30 kills in one life the UAV runs automatically for 30 seconds, including during extraction. The arrow always points up. Red squares show infected within 16 blocks, including behind you. The ring turns amber with five seconds left. Epic chests still double the pickup radius for 30 seconds. No extra touch controls are needed.
- Zombie spawning, ground-emerge entrances, pursuit steering around water/trees, attack cooldowns, retreat steps after attacks, deaths, combat popups, and pickup drops.
- Infected share a route map and spread out as they approach. Runners flank, brutes have a longer windup, and grey stalkers move faster behind the player.
- Glowing eyes and raised arms signal attacks. Step out of reach to dodge a bite. Spitters launch visible bile that stops on solid terrain.
- Three toxic waste barrels per island vent green particles and explode like C4 when shot, clearing infected inside the blast radius.
- Tundra islands include snow-capped pine trees.
- Responsive touch controls and camera framing in both orientations.
- Mobile joystick movement plus separate shoot and C4 controls.
- Main menu settings for ammo HUD, controls, sound, ambient audio, and fullscreen.
- Day/night lighting with code-based mode options.
- Optional custom sky color through code.
- Optional fog through code.
- Dangerous water enabled by default through code.
- Damage flash and screen shake when the player is hit.
- Bite recovery loop: the first zombie bite starts a slowly fading red vignette and a 60-second recovery window; another bite before recovery downs the player.
- Menu-safe gameplay pause so the player does not take damage before pressing Play.

## Daily Island and Survivor Record

**Start Hunt** draws from all seven islands without replacement. A new cycle cannot open on the last island of the previous cycle. Each Frontier selection saves its place in the local Survivor Record. Pausing, reviving, rerolling the same island and playing Daily Island leave that rotation alone. Frontier perks still last for the session.

**Almost unlocked** shows the closest unfinished skin, medal or island crest on the hunt report when progress is at least 70%. The hint uses the current win streak and the number of completed mastery goals. It skips gift skins and earned rewards. The crest hint also names the remaining goal. Nothing changes XP, unlock requirements or the combat HUD.

**Daily Island** uses the UTC date to choose a shared terrain seed, biome, target of 20 to 30 infected and crate layout. Enemy encounters stay dynamic. Every daily attempt starts with a clean perk set. Returning to base restores the regular hunt perks.

The island refreshes at midnight UTC. A hunt already in progress counts toward the day it started. Retry as often as you like. Your highest successful score wins, with faster time breaking ties. Win on consecutive dates to build a streak. **Share result** opens the native share sheet or copies the result when supported.

**Survivor Record** tracks overall and per-biome results in local browser storage. It works offline and stays on this device. Clearing site data removes it. Previous versions counted individual lives, so those totals are kept separate. Reviving continues the same hunt. Giving up, rerolling or leaving an active island counts as an unsuccessful hunt when the browser delivers the page exit event.

### Blaster skins

Select **Skins** on the home screen to browse the collection. Each icon previews a finish on the rotating 3D model. Drag to turn it, or focus the model and use the arrow keys. The rotation control pauses or restarts the turntable. Automatic rotation starts paused when reduced motion is enabled. Choose **Preview reload** to watch the selected finish recharge, even when locked. You can rotate the model during playback. The preview uses the standard reload duration and leaves your equipped finish and ammo alone.

A check marks your equipped skin. Inspecting a locked one shows its requirement and current progress. Choose **Equip skin** to save an unlocked finish on this device. The same finish appears in Frontier and Daily hunts. It has no effect on gameplay.

| Finish | Unlock |
|---|---|
| Graphite | Grayscale starter finish |
| Frontier | First successful extraction in either mode |
| Arctic White | Extract from Tundra 10 times |
| Desert Rust | Extract from Dustfield 10 times |
| Toxic Green | Destroy 50 toxic barrels |
| Obsidian | Reach level 20 |
| Gold | Earn 25 S grades |
| Infected | Eliminate 5,000 infected |

A bonus finish appears when you open a valid gift link. It stays in the collection on that browser. You can use the same link on another device or after clearing local data. Opening the link leaves your equipped skin and career milestones unchanged.

After your first extraction, open **Skins** to equip the original orange and white Frontier finish. Existing careers with a win already have it unlocked. Older careers retain their levels, kills and island wins. Barrel tracking starts with this version. For S grades the game credits the largest of three existing counts to avoid counting the same run twice. Those counts are perfect runs, islands with an S best and days with an S best. The legendary gold reticle is independent of the Gold finish.

## Side missions, medals and island mastery

Mission Command offers one optional objective on landing. Earn **25 XP** for five headshot kills, opening three chests, extracting without a bite, recovering the artifact or getting three C4 eliminations, depending on that hunt’s assignment. Kills and chests count across revives. Completed objectives pay out when the hunt ends, even on a loss, except that the no-bite objective requires extraction. The bonus is separate from chain multipliers and never changes your grade. Daily retries repeat the same mission.

Open **Survivor Record** to see your collection.

- **Medals** tracks eight career achievements for eliminations, headshots, wins, streaks, wins on all seven islands and damage-free runs. Each medal unlocks once.
- **Journal** holds five illustrated artifacts from each of the seven islands. Look for a floating diamond over the farthest chest. Finds save immediately, even if you later lose the hunt. Frontier hunts give a missing artifact until that island’s set is complete. Daily retries always yield the same item. Tap a discovered item to read its story.
- **Mastery** tracks five goals separately on every island. Extract five times, eliminate 100 infected, earn an S grade, collect all five artifacts and extract once without damage or reviving. Complete all five to equip that island’s cosmetic crest on your lobby rank card. Select the equipped crest again to restore the rank emblem.

Existing saves keep their totals, grades and island wins. A previously collected island relic unlocks the first journal entry on that island. Per-island eliminations and flawless extractions start with this update because older versions did not record those numbers.

## XP, ranks and extraction chains

Earn 2 XP per infected, 5 per opened crate and one XP per grade point. Your first Daily Island win each UTC day adds 50 XP. Existing Survivor Records receive credit for their kills, crates and the guaranteed 40 points per extraction. The first promotion takes 200 XP. Each subsequent level takes another 100 XP beyond the last requirement. The eight titles run from Rookie to Legend, and leveling continues after Legend. Ranks have no combat effects.

In regular hunts, each extraction adds a bonus worth 25% of that island's base XP per consecutive island, up to double XP in total. For example, a 100 XP hunt adds 25 bonus XP on the first island and 50 on the second.

- **Bank & exit** saves the entire bonus and returns to base. Reloading at a completed report banks the bonus too.
- **Next island** stakes the accumulated bonus on another successful extraction. Giving up, rerolling, or closing during that hunt ends the chain. Base XP and previously banked XP stay safe. A revive continues the chain.
- Daily Island uses independent retries and a daily streak. The chain multiplier never changes the daily grade, targets, enemy behavior or extraction rules.

### Grades

The clock tracks gameplay from touchdown through extraction, excluding menus and revive screens. Your performance across all lives contributes to the final grade.

| Category | Points |
|---|---:|
| Successful extraction | 40 |
| Accuracy against infected | 15 |
| Share of kills that were headshots | 15 |
| Damage avoided, down to zero points at 100 total damage | 15 |
| Speed, full credit within 30 seconds plus 5 per target, zero at twice that time | 10 |
| No revives | 5 |

S starts at 90, A at 80, B at 70, C at 60 and D at 40. Giving up earns F. Grades and commendations never change difficulty.

### Hidden crates

Walk within reach to open a crate. A floating turquoise diamond marks the island artifact. Hidden crates target dry routes 30–56 blocks from the shared drop and extraction point. The farthest chest carries the relic, usually at least 50 blocks out. On isolated terrain, placements can come closer to keep the loot reachable. Crates are optional and never block movement.

| Tier | Per-island roll | Reward |
|---|---|---|
| Common | 2–4 | Half a standard supply pickup |
| Uncommon | 1–2 | One standard supply pickup |
| Rare | 30% | An available perk, or supplies if all are equipped |
| Epic | 10% | Double pickup range for 30 seconds |
| Legendary | 2% | A permanent gold reticle option in Survivor Record, then the epic bonus on later finds |

Placement depends on available connected ground. Run `node --test tests/hunts.test.cjs` to check daily selection, grading, streaks and storage without installing dependencies.

## Game Flow

```mermaid
flowchart TD
    A[ZomVox splash] --> B[Main menu]
    B --> Q[Daily Island]
    Q --> E
    B --> C[Frontier Hunt]
    C --> D[Random island and 20 to 30 target]
    D --> E[Insertion drop]
    E --> F[Gun unlocked immediately]
    F --> G[Clear infected countdown]
    G --> H{Target cleared?}
    H -->|Cleared| X[Return to the drop zone]
    X --> Y[Hold uplink under pressure for eight seconds]
    Y --> I[Graded hunt report]
    I -->|Retry daily| Q
    I -->|Next island| M[Extraction meter]
    M --> D
    I -->|Bank or return to base| B
    H -->|Still hunting| J{Player dies?}
    J -->|Active| G
    J -->|Downed| K[Mission Command checks signal]
    K -->|Yes| L[Reviving meter]
    L --> G
    K -->|No| I
```

## Desktop Controls

- `WASD` or arrow keys: move
- Mouse: aim
- Left click: shoot
- Right click or `R`: reload
- `Space`: jump
- `C`: place C4 if equipped
- `Shift`: sprint
- `N`: roll a new regular hunt island or restart the same daily island

## Mobile Controls

Start a hunt in either portrait or landscape. You can rotate mid-hunt without pausing or losing progress. Lift your thumbs and touch the controls in their new positions to continue moving.

- Left joystick: move
- Swipe open play area: aim
- Shoot button: fire after the gun is awarded
- C4 button: place a proximity charge if equipped

The mobile HUD shows the objective and bite recovery at the top left and ammo at the top right. When extraction opens, a compass below the crosshair points toward the beacon and shows distance and the required hold time. Stand on dry ground in the zone to fill the ring automatically. The countdown shows seconds remaining. Leaving turns the ring amber and pauses progress until you return.

## Settings Menu

The pre-game settings panel allows quick tuning before entering the world:

- Health: show or hide the health meter.
- Ammo: show or hide the ammo display.
- Controls: show or hide the mobile controls.
- Sound: turn game sounds on or off.
- Fullscreen: request fullscreen on mobile when play starts.
- Weather adds passing rain, snow, dust or embers depending on biome. These effects are visual only.
- Haptics provide brief vibration on supported touch devices for damage, crates, extraction changes, the last three seconds and completion. Sound and on-screen signals work independently.

Weather and haptics remember their settings locally. Both default to off when the device requests reduced motion.

Seed controls were removed from the visible menu. Frontier Hunt rolls a fresh island seed with a runtime month/year prefix, so random islands naturally rotate each month without a new build.

## Code Options

Common tuning options live in `config.js` under `window.ZOMVOX_CONFIG`. Edit that file first for future balance, environment, or presentation changes.

```js
window.ZOMVOX_CONFIG = {
  buildVersion: '2026.12.20.10',
  initialSeed: 729641,

  environment: {
    timeMode: 'cycle',
    skyColor: null,
    dangerousWater: true,
    fog: true
  },

  timers: {
    cycleHalfDayMs: 360000
  },

  world: {
    chunkSize: 16,
    chunkRadius: 4,
    maxY: 38,
    waterLevel: 7,
    ocean: true,
    oceanPadding: 96,
    terrainBaseHeight: 4,
    terrainDetailAmount: 12,
    terrainBroadAmount: 10,
    terrainRidgeAmount: 2,
    terrainLakeADepth: 16,
    terrainLakeBDepth: 13,
    terrainMarshDepth: 16
  },

  player: {
    height: 1.76,
    radius: 0.31,
    stepHeight: 1.05,
    stepSmoothMs: 120,
    biteRecoverySeconds: 60,
    rapidRecoverySeconds: 30
  },

  weapon: {
    magSize: 6,
    reloadTime: 1.15,
    fireCooldown: 0.42,
    recoilAmount: 0.08,
    quickReloadMultiplier: 0.5,
    doubleMagMultiplier: 2,
    premiumGripMultiplier: 0.38,
    hairTriggerMultiplier: 0.5,
    ammoBeltMultiplier: 1.5,
    blastPackRadiusMultiplier: 1.25,
    longRangeKillDistance: 34
  },

  enemies: {
    baseCap: 18,
    hordeKillsPerLevel: 4,
    hordeCapBonus: 2,
    spitterBileRange: 5,
    zombieMoanRadius: 10,
    zombieMoanMaxVoices: 3,
    zombieMoanIntervalMin: 2.0,
    zombieMoanIntervalMax: 3.0
  },

  mission: {
    insertionDropHeight: 30,
    insertionFallSpeed: 5.8,
    firstWaveSize: 3,
    extractionSeconds: 8
  },

  comms: {
    dropIn: '{biome} below. Clear {zombieTotal} infected.',
    dropReturn: 'Return to this drop zone. Hold for {extractionSeconds}s.',
    extraction: 'Get to extraction! Follow the cyan beacon at your drop zone.',
    extractionHold: 'You’re in! Stay inside the green ring.',
    extractionExit: 'Timer paused! Get back inside the cyan ring.',
    extractionRevive: 'Timer reset! Return to the cyan beacon and hold for {extractionSeconds}s.',
    extractionFinal: 'Three seconds left! Stay in the ring!',
    huntComplete: ['Extraction confirmed. Good work.', 'Got you. Welcome back.'],
    bitten: ['You’re bitten. Break contact until you heal.', 'You took a bite. Keep your distance.'],
    recovered: ['You’re clear. Back to full strength.', 'Vitals steady. You’re good to go.'],
    death: 'Can you hear me? Do you want to keep going?',
    postRevival: ['There you are. I’ve got your signal.', 'Back on my screen. Stay with me.'],
    fewMore: ['Almost clear. Stay sharp.', 'Just a few more.'],
    lastOne: ['One more for the beacon.', 'One to go. Then get out.'],
    lowHealth: 'Vitals critical. Get clear.',
    longRange: ['Nice shot.', 'Saw that one from here.'],
    ammoCache: 'Ammo cache marked nearby.',
    c4Combo: 'Good detonation.',
    uav: ['UAV online.\nScanning for infected.', 'Eyes up.\nYou’ve got radar for 30s.'],
    uavRear: 'UAV online.\nOne behind you.',
    uavPair: 'UAV online.\nTwo behind you.',
    uavGroup: 'UAV online.\nGroup behind you.',
    brute: ['Brute close by. Keep moving.', 'Watch that brute.'],
    surrounded: ['They’re closing in. Find a gap.', 'You’re surrounded. Move!']
  }
};
```

`environment.timeMode` controls the lighting mode:

- `'cycle'`: normal day/night cycle.
- `'day'`: always daytime.
- `'night'`: always nighttime.

When cycling is enabled, `timers.cycleHalfDayMs` controls the pace in milliseconds. The default `360000` starts at dawn, reaches dusk 6 minutes later, then returns to dawn after another 6 minutes.

`environment.skyColor` controls the sky override:

- `null`: use the dynamic sky color from the active lighting mode.
- `'#102030'`: use a hex color string.
- `[0.06, 0.13, 0.20]`: use normalized RGB values from `0` to `1`.

`environment.dangerousWater` controls water/lava behavior:

- `true`: water renders as red lava, damages the player over time, and generates rocky shorelines. This is the default.
- `false`: water stays blue and is visual only.

Biome water notes:

- Dunes are dry and do not fill low terrain with water.
- Swamps render water as murky green-brown toxic water.
- Tundra freezes low basins into solid light-blue ice that players can slide across.

`environment.fog` controls distance fog:

- `true`: fog is enabled. This is the default.
- `false`: fog is disabled.

Other sections in `config.js` expose safe defaults for:

- `world`: chunk size, fixed map radius, max terrain height, water level, and terrain roughness/depression tuning.
- `player`: collision size, one-block terrain auto-step height, camera step smoothing, starting health, starting ammo reserve, starting C4, respawn reserve floor, and low-health heartbeat threshold.
- `weapon`: magazine size, magazine-swap reload time, fire cooldown, recoil, perk multipliers, and long-range kill distance.
- `enemies`: base enemy cap, horde escalation values, purple spitter bile range, and close-range zombie moan radius/voice/timing controls.
- `mission` sets insertion timing, first wave size and the hold time in seconds for extraction.
- `comms` sets the Mission Command radio lines. `dropIn` and `dropReturn` accept `{islandName}`, `{biome}`, `{zombieTotal}` and `{extractionSeconds}`. Recordings are indexed by their exact captions in `audio/command-clips.js`. Unrecorded lines use an installed English voice where available, otherwise they remain captioned.
- `pickups`: ammo and C4 pickup amounts/drop chances. Health pickups are intentionally disabled.
- `timers`: revive meter duration, world rebuild meter duration, heartbeat interval, and day/night cycle length.
- `audio.files`: optional file-backed sounds for weapon, impact, pickup, UI, zombie, and ambient cues. File cues are tried first when configured; blank cues fall back to procedural audio.
- `audio.playbackRates`: optional per-cue file playback speed multipliers, such as `shoot: 1.15` to make a stock asset feel snappier.

Audio is handled through `sound.js`, which loads the no-build classic scripts in `audio/`. The engine uses file-backed playback first for configured cue files in `assets/`, with procedural Web Audio synthesis kept as the fallback when a slot is blank or a file is unavailable. Procedural fallback cues use short ADSR-style envelopes, layered filtered noise, detuned shimmer tones for pickups, oscillators, soft-limited buses, and biome ambience beds.

Procedural cue references:

- Weapon: `shoot`, `empty`, `reloadStart`, `reloadDone`, `explosion`.
- Impact and feedback: `hit`, `head`, `kill`, `block`, `hurt`, `death`, `toxin`, `heartbeat`.
- Pickups and UI: `pickupAmmo`, `pickupC4`, `pickup`, `perkEquip`, `confirm`, `briefing`, `objectiveClear`, `wave`.
- Foley and ambience: `footstep`, `land`, `ambientMenu`, `ambientForest`, `ambientDunes`, `ambientRocky`, `ambientSwamp`, `ambientAshlands`, `ambientTundra`, `ambientDustfield`. Footsteps use lightweight heel/toe contacts, surface scuff, grit, splash, and ice/wood accents. Ambience includes procedural beds plus occasional biome/menu sweeteners, mixed below zombie voices so nearby threats stay readable.
- Each infected type has three calls in `assets/infected-voices.mp3`. Shamblers moan, runners snarl twice, spitters gurgle and hiss, brutes roar, and grey infected rattle. Calls pan with the camera and avoid immediate repeats. The `zombieMoan` setting also accepts a single custom recording or `null` for type-specific procedural sounds.

Mission Command uses an animated voxel portrait, text and the briefing sound. The five extraction calls cover the route to the cyan beacon, holding the green ring, a paused hold, revival outside the ring and the last three seconds. They remain visible on short landscape screens. Crossing the boundary updates the same transmission immediately, with a 1.8-second cooldown on its sound. Supply a string, an array of rotating lines or an empty string to silence a cue. UAV reports count live contacts behind you at activation. Higher priority calls can interrupt chatter, and nearby brute or encirclement warnings have a shared 20-second cooldown.

## Repository Layout

```text
.
|-- README.md
|-- index.html
|-- config.js
|-- analytics.js
|-- manifest.webmanifest
|-- sw.js
|-- sound.js
|-- audio/
|   |-- audio-config.js
|   |-- dsp.js
|   |-- weapons.js
|   |-- foley.js
|   |-- voice.js
|   |-- mixer-runtime.js
|   |-- ambience.js
|   `-- index.js
|-- landscape.js
|-- remnants.js
|-- weather.js
|-- field-support.js
|-- skins.js
|-- skin-ui.js
|-- skins.css
|-- progression.js
|-- record-art.js
|-- hunts.js
|-- hunt-ui.js
|-- hunts.css
|-- tests/hunts.test.cjs
|-- tests/progression.test.cjs
|-- tests/skins.test.cjs
|-- styles.css
|-- script.js
|-- blaster.js
`-- assets/
    |-- favicon.ico
    |-- favicon.png
    |-- favicon-192.png
    |-- zomvox-gun-spritesheet.png
    `-- zomvox-splash.png
```

## File Responsibilities

- `index.html`: document structure, menu, settings, overlays, HUD containers, mobile controls, and script/style references.
- `config.js`: future-dev friendly tuning values for environment, world, player, weapon, enemies, pickups, timers, seed, and build version.
- `analytics.js`: safe Google Analytics event bridge for SPA gameplay events; it no-ops when `gtag` is blocked or unavailable.
- `manifest.webmanifest`: install metadata, app icons, fullscreen display, and support for both screen orientations.
- `sw.js`: lightweight service worker for app shell caching and home-screen launch reliability.
- `sound.js`: tiny compatibility loader that keeps the old script entry point while loading the split audio engine in order.
- `audio/`: pure procedural Web Audio effects split by responsibility: config/RNG, DSP helpers, weapons, foley/UI, formant voices, mixer/runtime routing, ambience, and cue dispatch.
- `styles.css`: visual styling, responsive mobile layout, splash screen, health/ammo HUD, death overlay, world rebuild overlay, and touch controls.
- `landscape.js` builds the surface texture, terrain occlusion and contact shadows.
- `remnants.js` draws the small scenes on each island.
- `weather.js` renders moving weather particles and adjusts sky color during passing weather.
- `field-support.js` handles streak rewards, nearby infected and the UAV display.
- `skins.js` defines palettes and collection milestones. `skin-ui.js` handles preview, rotation and selection in the lobby.
- `progression.js` defines side missions, artifact stories, medal requirements and island mastery.
- `record-art.js` holds pixel art for artifacts, medals and island crests.
- `hunts.js` contains the daily selection, loot rolls, scoring and record rules.
- `hunt-ui.js` and `hunts.css` render the daily menu, report, sharing and career views.
- `blaster.js` draws and animates the first-person model and charge meter.
- `script.js`: WebGL setup, procedural terrain, fixed world chunks, movement, combat, enemy behavior, pickups, world rebuilding, HUD updates, and game loop.
- `assets/`: splash screen, favicon files, title/social images, weapon sprite sheet, and optional cue audio files such as `infected-voices.mp3`.

## Gameplay Analytics

Only the HTTPS production hosts zomvox.com and www.zomvox.com initialize the existing GA4 property. The game and [island guide](guide.html) each load a single tag. Campaign queries stay on the page location and gift fragments are stripped. Local files, development hosts and previews do not send events.

| Question | Events and useful fields |
| --- | --- |
| Did a visitor start playing? | Compare `game_loaded`, `hunt_started` and `level_start` (touchdown). `webgl_unavailable` identifies unsupported browsers. |
| Did they try another island? | Compare `hunt_report` with `hunt_decision` by `choice` (continue, new_hunt, retry, bank, return), `hint_kind`, `hint_id`, `unlocked` and `grade`. Confirm the next `hunt_started` by `entry`. |
| Which island and mode? | Group by `biome`, `hunt_mode`, `rotation_slot`, `input_type` and `orientation`. `hunt_number` counts starts since page load, including rerolls. |
| Where did a hunt end? | Follow `extraction_available`, `extraction_started` and `level_end`. End reasons are extracted, death_give_up, reroll and page_exit. Inspect `hunt_phase`, `uplink_seconds` and `seconds_survived`. Compare `player_downed` and `player_revived` separately. A revive stays within the same attempt. |
| Which rewards matter? | Compare `unlock_achievement` by `achievement_id`, `level_up`, `record_opened`, `skins_opened`, `skin_preview_reload`, `skin_equipped` and successful `share` events by method. |

In GA4, register the breakdowns you need as event-scoped custom dimensions and numeric measurements as custom metrics. For a replay funnel, start with `hunt_mode`, `biome`, `choice`, `hint_kind`, `hunt_phase` and `reason`. Browser exits are best-effort. A return to the lobby now emits `return_to_base` instead of the misleading `session_quit`. Existing combat, pickup, pause, PWA and completion events remain available.

## Hosting

Any static file host can serve the game. Upload the repository contents and open `index.html`.

For `zomvox.com`, point the domain at the static host or deployment target that serves these files. Because the project has no build step, the deployed files can be the same files in this repository.

## Project Status

ZomVox is in active prototype development. Current work is focused on mobile feel, smoother combat, readable HUD placement, terrain variety, fixed-size world performance, and keeping the browser game smooth on phones.
