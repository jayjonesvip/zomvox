/*
  ZOMVOX CONFIG

  This file is for gameplay tuning only.
  It should be loaded before script.js so the game can read window.ZOMVOX_CONFIG.

  Notes:
  - Keep property names the same unless script.js is updated too.
  - Most number values are clamped inside script.js, but stay within sane ranges.
  - Refresh the browser after editing this file.
*/

window.ZOMVOX_CONFIG = {
  /*
    Build label shown on the loading/splash screen.

    Bump this when you make visible changes so you can tell the browser
    loaded the newest version.
  */
  buildVersion: '2026.12.20.12',

  /*
    Seed used for deterministic world generation.

    Same seed = same world layout.
    Change this to any whole number to generate a different map.
  */
  initialSeed: 721456,

  environment: {
    /*
      Lighting mode.

      Options:
      - 'cycle' = day/night cycle
      - 'day'   = always daytime
      - 'night' = always nighttime
    */
    timeMode: 'cycle',

    /*
      Sky color override.

      Use null for the normal dynamic sky.
      You can also use:
      - Hex string: '#102030'
      - RGB array using 0-1 values: [0.06, 0.13, 0.20]
    */
    skyColor: null,

    /*
      When true, water acts like a hazard and damages the player over time.

      This also makes shoreline terrain feel more dangerous visually.
      Set false if you want water to be safe.
    */
    dangerousWater: true,

    /*
      Enables distance fog.
      Turning this off may make the world look clearer, but less atmospheric.
    */
    fog: true
  },

  world: {
    /*
      Size of each generated terrain chunk.

      Higher values create larger chunks.
      Lower values can make chunk rebuilds lighter.
    */
    chunkSize: 14,

    /*
      Sets the target area of each seeded coastline. A radius of 5 at
      14 blocks per chunk gives about (11 * 14)^2 terrain columns.
      The storage grid extends farther to accommodate long headlands.
    */
    chunkRadius: 5,

    /*
      Max terrain height.

      Higher values allow taller hills and terrain features.
      Very high values can hurt performance.
    */
    maxY: 32,

    /*
      Water height level.

      Higher value = more flooded/lake areas.
      Lower value = drier world.
    */
    waterLevel: 5,

    /*
      Draws the visual ocean around the island and in low Dunes basins.

      This is not generated as blocks, so it should be much cheaper than
      filling the outer edge with water cubes.
    */
    ocean: true,
    oceanPadding: 96,

    /*
      Terrain height tuning.

      Lower detail/ridge/depth values create flatter, more playable islands.
      Higher values create rougher, more dramatic terrain.
    */
    terrainBaseHeight: 4,
    terrainDetailAmount: 12,
    terrainBroadAmount: 10,
    terrainRidgeAmount: 2,
    terrainLakeADepth: 16,
    terrainLakeBDepth: 13,
    terrainMarshDepth: 16
  },

  player: {
    /*
      Player collision height.

      This affects how tall the player is for movement/collisions.
    */
    height: 1.76,

    /*
      Player collision radius.

      Smaller = can squeeze through tighter gaps.
      Larger = easier to collide with walls/blocks.
    */
    radius: 0.31,

    /*
      Auto-step height for walking up normal terrain without jumping.

      1.05 lets players climb one-block hills while still stopping at
      taller ledges and temporary world props.
    */
    stepHeight: 1.05,

    /*
      Camera smoothing after an auto-step.

      Physics still moves instantly for reliable collision, but the camera
      eases upward over this many milliseconds so one-block climbs feel
      more natural.
    */
    stepSmoothMs: 120,

    /*
      Health after starting or respawning.
    */
    startingHealth: 100,

    /*
      Ammo reserve when starting a new run.

      This does not include the bullets already loaded in the magazine.
    */
    startingReserve: 12,

    /*
      C4 charges available when combat begins.

      C4 is placed from the mobile C4 button or desktop C key.
    */
    startingC4: 1,

    /*
      Minimum reserve ammo after respawn.

      If the player dies with less than this, reserve ammo is raised
      back up to this value.
    */
    respawnReserveFloor: 24,

    /*
      Low-health threshold used by status warnings and heartbeat feedback.

      Main combat now uses a two-bite wounded/dead loop instead of a visible
      health meter.
    */
    lowHealthThreshold: 25,

    /*
      Seconds needed to recover after the first zombie bite.

      A second bite during this recovery window downs the player.
    */
    biteRecoverySeconds: 60,

    /*
      Recovery seconds after the Rapid Recovery perk is equipped.
    */
    rapidRecoverySeconds: 30
  },

  weapon: {
    /*
      Magazine size.

      This also controls how many bullet icons show in the HUD.
    */
    magSize: 6,
    /*
      Reload duration in seconds.

      Lower = faster reload.
      Higher = slower reload.
    */
    reloadTime: 1.50,

    /*
      Fire cooldown in seconds between shots.
    */
    fireCooldown: 0.42,

    /*
      Random aim kick applied after every shot.

      Premium Grip reduces this by premiumGripMultiplier.
      Values above 1 are clamped so the upgrade cannot add recoil.
    */
    recoilAmount: 0.33,

    /*
      Upgrade tuning.
    */
    quickReloadMultiplier: 0.5,
    doubleMagMultiplier: 2,
    premiumGripMultiplier: 0.38,
    hairTriggerMultiplier: 0.5,
    ammoBeltMultiplier: 1.5,
    blastPackRadiusMultiplier: 1.25,

    /*
      Distance needed for the long-range kill bonus.

      Measured in game/world units.
    */
    longRangeKillDistance: 34
  },

  enemies: {
    /*
      Starting max number of enemies allowed alive at once.
    */
    baseCap: 18,

    /*
      Kills needed before horde pressure increases.

      Example:
      5 means the horde level increases every 5 kills.
    */
    hordeKillsPerLevel: 4,

    /*
      Extra enemy capacity added each horde level.

      Current cap roughly becomes:
      baseCap + hordeLevel * hordeCapBonus
    */
    hordeCapBonus: 2,

    /*
      Purple spitters are normal-sized zombies with a short-range bile attack.

      This range is measured in world blocks and uses the same first-bite /
      second-bite damage loop as a regular zombie bite.
    */
    spitterBileRange: 5,

    /*
      Zombie moans only play when zombies are close enough to feel threatening.

      Max voices lets a small pack sound layered without turning into noise.
      Interval values are seconds between moan checks.
    */
    zombieMoanRadius: 10,
    zombieMoanMaxVoices: 3,
    zombieMoanIntervalMin: 2.0,
    zombieMoanIntervalMax: 3.0
  },

  mission: {
    /*
      Cinematic insertion at the start of each Frontier Hunt.

      Height is in world blocks. Fall speed is blocks per second.
    */
    insertionDropHeight: 30,
    insertionFallSpeed: 5.8,

    /*
      Zombies spawned immediately after touchdown before normal horde pressure.
    */
    firstWaveSize: 3,
    extractionSeconds: 8
  },

  pickups: {
    /*
      Ammo gained from one ammo pickup.
    */
    ammoRounds: 6,

    /*
      Chance for an ammo pickup to spawn in a generated chunk.

      Range:
      0.00 = never
      1.00 = always
    */
    mapAmmoChance: 0.28,

    /*
      Chance that a killed enemy drops C4.

      C4 is a flat proximity charge that detonates when infected touch it.
    */
    enemyC4DropChance: 0.06,

    /*
      Overall chance that a killed enemy drops something.

      C4 is checked first. If the roll is still below this value, the enemy
      drops ammo. Health pickups are intentionally disabled.
    */
    enemyAnyDropChance: 0.25
  },

  timers: {
    /*
      Revive meter duration after accepting Mission Command's death prompt.

      Measured in seconds.
    */
    deathReadyDelay: 3,

    /*
      Duration of the world rebuild/loading overlay.

      Measured in seconds.
    */
    worldRebuildDuration: 2.35,

    /*
      Time between heartbeat sounds when health is low.

      Lower = faster heartbeat.
      Higher = slower heartbeat.
    */
    heartbeatInterval: 0.95,

    /*
      Day/night cycle half length in milliseconds.

      This only applies when environment.timeMode is 'cycle'.
      The cycle starts at dawn, reaches dusk after this duration,
      then returns to dawn after this duration again.

      360000 = 6 minutes from dawn to dusk.
    */
    cycleHalfDayMs: 360000
  },

  comms: {
    /*
      Mission Command radio text.

      Keep these short so the hologram-style transmission fits on mobile.
      dropIn and dropReturn play during descent. Both support
      {islandName}, {biome}, {zombieTotal} and {extractionSeconds}.
      huntComplete supports {islandName} and {biome}.
      Arrays shuffle once per cycle and avoid back-to-back repeats. Use '' to disable a transmission.
    */
    dropIn: [
      '{biome} below. Clear {zombieTotal} infected.',
      'Dropping on {biome}. Get {zombieTotal} kills.',
      'Welcome to {biome}. Clear {zombieTotal} infected.',
      '{biome} in sight. Take out {zombieTotal} infected.'
    ],
    dropReturn: [
      'Return to this drop zone. Hold for {extractionSeconds}s.',
      'Come back here for pickup. Hold for {extractionSeconds}s.',
      'Back to this spot for extraction. Hold {extractionSeconds}s.',
      'For pickup, come back and hold here for {extractionSeconds}s.'
    ],
    extraction: [
      'Get to extraction! Follow the cyan beacon at your drop zone.',
      'Time to go! Head back to the cyan beacon at your drop zone.',
      'I’ve lit the cyan beacon. Get back to your drop zone!'
    ],
    extractionHold: [
      'You’re in! Stay inside the green ring.',
      'I’ve got you. Stay in the green ring.',
      'Clock’s running. Stay in the green ring.'
    ],
    extractionExit: [
      'Timer paused! Get back inside the cyan ring.',
      'Clock stopped! Get back in the cyan ring.',
      'Timer paused. Back into the cyan ring!'
    ],
    extractionRevive: [
      'Timer reset! Return to the cyan beacon and hold for {extractionSeconds}s.',
      'Clock reset. Back to the cyan beacon. Hold for {extractionSeconds}s.',
      'Timer reset. Get to the cyan ring and hold for {extractionSeconds}s.'
    ],
    extractionFinal: [
      'Three seconds left! Stay in the ring!',
      'Hold your ground! Three seconds to go.',
      'Stay put! Just three more seconds.'
    ],
    huntComplete: [
      'Extraction confirmed. Good work.',
      'Got you. Welcome back.',
      'You’re out. Nice work.',
      'Got you. Breathe.'
    ],
    bitten: [
      'You’re bitten. Break contact until you heal.',
      'You took a bite. Keep your distance.',
      'That’s a bite. Give yourself room to heal.',
      'They got you. Keep clear till you heal.'
    ],
    recovered: [
      'You’re clear. Back to full strength.',
      'Vitals steady. You’re good to go.',
      'You beat the bite. Back to full strength.',
      'Full strength. Had me worried there.'
    ],
    death: [
      'Can you hear me? Do you want to keep going?',
      'Still with me? Want to try again?',
      'Talk to me. Ready to get back up?'
    ],
    postRevival: [
      'There you are. I’ve got your signal.',
      'Back on my screen. Stay with me.',
      'There’s that pulse. Welcome back.',
      'I hear you. Let’s keep it that way.'
    ],
    fewMore: [
      'Almost clear. Stay sharp.',
      'Just a few more.',
      'Nearly there. Make these count.',
      'Just a few left. Don’t get sloppy.'
    ],
    lastOne: [
      'One more for the beacon.',
      'One to go. Then get out.',
      'Last one. Make it count.',
      'Just one left. Finish it.'
    ],
    lowHealth: [
      'Vitals critical. Get clear.',
      'You’re hurt bad. Find some space.',
      'I’m losing your pulse. Get clear!'
    ],
    longRange: [
      'Nice shot.',
      'Saw that one from here.',
      'From way out there? Nice.',
      'That’s one for the replay.',
      'I had to zoom in for that one.'
    ],
    ammoCache: [
      'Ammo cache marked nearby.',
      'Low on ammo? I’ve marked a cache.',
      'Ammo close by. Look for green.'
    ],
    c4Combo: [
      'Good detonation.',
      'Felt that one up here.',
      'That got their attention.'
    ],
    uav: [
      'UAV online.\nScanning for infected.',
      'Eyes up.\nYou’ve got radar for 30s.',
      'Radar’s up.\nYou’ve got 30s.'
    ],
    uavRear: [
      'UAV online.\nOne behind you.',
      'Radar’s up.\nOne on your tail.',
      'UAV active.\nOne at your back.'
    ],
    uavPair: [
      'UAV online.\nTwo behind you.',
      'Radar’s up.\nTwo on your tail.',
      'UAV active.\nTwo at your back.'
    ],
    uavGroup: [
      'UAV online.\nGroup behind you.',
      'Radar’s up.\nA pack on your tail.',
      'UAV active.\nCrowd at your back.'
    ],
    brute: [
      'Brute close by. Keep moving.',
      'Watch that brute.',
      'Brute nearby. Give him room.'
    ],
    surrounded: [
      'They’re closing in. Find a gap.',
      'You’re surrounded. Move!',
      'They’re all around you. Break through!'
    ]
  },

  audio: {
    /*
      Optional file-backed sounds.

      Put mp3/wav files in assets/ and set the file name here.
      File-backed audio is tried first. The procedural synth stays available
      as a fallback when a cue is blank, missing, or unavailable.

      Use:
      - 'sound-name.mp3' to use an asset file
      - null to use the built-in procedural fallback
      - '' to intentionally leave a slot silent/fallback-only
    */
    preferFiles: true,
    fileFallback: true,
    playbackRates: {
      shoot: 1.15
    },
    files: {
      shoot: 'shoot.mp3',
      empty: 'empty.mp3',
      reloadStart: 'reloadStart.mp3',
      reloadDone: 'reloadDone.mp3',
      explosion: 'explosion.mp3',
      block: '',
      hit: 'hit.mp3',
      head: 'head.mp3',
      kill: 'hit.mp3',
      hurt: 'hurt.mp3',
      death: '',
      toxin: 'toxin.mp3',
      land: 'land.mp3',
      footstep: null,
      heartbeat: '',
      pickup: 'pickup.mp3',
      pickupAmmo: 'pickupAmmo.mp3',
      pickupC4: 'pickupC4.mp3',
      perkEquip: 'perkEquip.mp3',
      objectiveClear: 'objectiveClear.mp3',
      wave: 'wave.mp3',
      confirm: '',
      briefing: 'briefing.mp3',
      commandRadio: 'command-voice.mp3',
      zombieMoan: 'infected-voices.mp3',
      ambientMenu: 'ambientMenu.mp3',
      ambientForest: 'ambientForest.mp3',
      ambientDunes: 'ambientDunes.mp3',
      ambientRocky: 'ambientRocky.mp3',
      ambientSwamp: 'ambientSwamp.mp3',
      ambientAshlands: 'ambientAshlands.mp3',
      ambientTundra: '',
      ambientDustfield: ''
    }
  }
};
