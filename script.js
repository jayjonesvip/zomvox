(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) {
    document.getElementById('gameHelp').hidden = false;
    window.ZomVoxAnalytics?.track('webgl_unavailable');
    return;
  }

  const $ = (id) => document.getElementById(id);
  const weaponPanel = $('weaponPanel');
  const bulletRack = $('bulletRack');
  const clipText = $('clipText');
  const reserveText = $('reserveText');
  const c4Hud = $('c4Hud');
  const c4HudCount = $('c4HudCount');
  const menu = $('menu');
  const mainMenuCard = $('mainMenuCard');
  const play = $('play');
  const controlsButton = $('controlsButton');
  const controlsModal = $('controlsModal');
  const controlsClose = $('controlsClose');
  const settingsGear = $('settingsGear');
  const settingsModal = $('settingsModal');
  const settingsClose = $('settingsClose');
  const installApp = $('installApp');
  const toast = $('toast');
  const rewardToast = $('rewardToast');
  const rewardTime = $('rewardTime');
  const rewardQueue = ZomVoxNotifications.create(showReward, sound);
  const perkHighlights = new Map();
  const muzzleFx = $('muzzleFx');
  const crosshairFlash = $('crosshairFlash');
  const damageFlash = $('damageFlash');
  const healthStatus = $('healthStatus');
  const healthBigText = $('healthBigText');
  const healthBigFill = $('healthBigFill');
  const fieldSignal = $('fieldSignal');
  const fieldStatusText = $('fieldStatusText');
  const fieldLocationName = $('fieldLocationName');
  const fieldObjectiveText = $('fieldObjectiveText');
  const fieldHeader = $('fieldHeader');
  const exfilHud = $('exfilHud');
  const exfilArrow = $('exfilArrow');
  const exfilReadout = $('exfilReadout');
  const exfilFill = $('exfilFill');
  const exfilValue = $('exfilValue');
  const exfilHint = $('exfilHint');
  const pickupBoost = $('pickupBoost');
  const threatDirection = $('threatDirection');
  const streakHud = $('streakHud');
  const streakText = $('streakText');
  const streakFill = $('streakFill');
  const perkHud = $('perkHud');
  const objectiveText = $('objectiveText');
  const objectiveMeta = $('objectiveMeta');
  const killHud = $('killHud');
  const killHudCount = $('killHudCount');
  const commandBanner = $('commandBanner');
  const commandBannerTitle = $('commandBannerTitle');
  const commandBannerBody = $('commandBannerBody');
  const radioComms = $('radioComms');
  const radioCommsText = $('radioCommsText');
  const huntDecisionOverlay = $('huntDecisionOverlay');
  const huntDecisionTitle = huntDecisionOverlay ? huntDecisionOverlay.querySelector('.huntDecisionTitle') : null;
  const huntDecisionBody = huntDecisionOverlay ? huntDecisionOverlay.querySelector('.huntDecisionBody') : null;
  const huntAccept = $('huntAccept');
  const huntDecline = $('huntDecline');
  const disableOverlay = $('disableOverlay');
  const disableTitle = disableOverlay ? disableOverlay.querySelector('.disableTitle') : null;
  const disableFill = $('disableFill');
  const disablePercent = $('disablePercent');
  const objectiveBriefing = $('objectiveBriefing');
  const briefingMeta = $('briefingMeta');
  const briefingObjective = $('briefingObjective');
  const briefingBody = $('briefingBody');
  const briefingShare = $('briefingShare');
  const briefingShareStats = $('briefingShareStats');
  const briefingShareButton = $('briefingShareButton');
  const briefingOk = $('briefingOk');
  const upgradeOverlay = $('upgradeOverlay');
  const upgradeMeta = $('upgradeMeta');
  const upgradeTitle = $('upgradeTitle');
  const upgradeBody = $('upgradeBody');
  const upgradeOptions = $('upgradeOptions');
  const popFeed = $('popFeed');
  const reticle = $('reticle');
  const reloadOverlay = $('reloadOverlay');
  const reloadOverlayFill = $('reloadOverlayFill');
  const worldOverlay = $('worldOverlay');
  const worldTitle = $('worldTitle');
  const worldText = $('worldText');
  const worldFill = $('worldFill');
  const deathOverlay = $('deathOverlay');
  const deathTitle = $('deathTitle');
  const deathFill = $('deathFill');
  const deathText = $('deathText');
  const deathStats = $('deathStats');
  const deathUnlocks = $('deathUnlocks');
  const deathShare = $('deathShare');
  const deathContinue = $('deathContinue');
  const deathGiveUp = $('deathGiveUp');
  const mobileControls = $('mobileControls');
  const stickBase = $('stickBase');
  const stickKnob = $('stickKnob');
  const touchShoot = $('touchShoot');
  const openCabin = $('openCabin');
  const touchC4 = $('touchC4');
  const splash = $('splash');
  const splashStatus = $('splashStatus');
  const splashFill = $('splashFill');
  const splashVersion = $('splashVersion');
  const settingHealth = $('settingHealth');
  const settingAmmo = $('settingAmmo');
  const settingControls = $('settingControls');
  const settingSound = $('settingSound');
  const settingAmbient = $('settingAmbient');
  const settingFullscreen = $('settingFullscreen');
  const settingWeather = $('settingWeather');
  const settingHaptics = $('settingHaptics');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const updatePrompt = $('updatePrompt');
  const updateReload = $('updateReload');

  const CONFIG = window.ZOMVOX_CONFIG || {};
  function configSection(name) {
    const section = CONFIG[name];
    return section && typeof section === 'object' ? section : {};
  }
  function configNumber(section, key, fallback) {
    const value = section[key];
    return Number.isFinite(value) ? value : fallback;
  }
  function configString(section, key, fallback) {
    const value = section[key];
    return typeof value === 'string' ? value : fallback;
  }
  function configBoolean(section, key, fallback) {
    const value = section[key];
    return typeof value === 'boolean' ? value : fallback;
  }
  const ENV_CONFIG = configSection('environment');
  const WORLD_CONFIG = configSection('world');
  const PLAYER_CONFIG = configSection('player');
  const WEAPON_CONFIG = configSection('weapon');
  const ENEMY_CONFIG = configSection('enemies');
  const MISSION_CONFIG = configSection('mission');
  const PICKUP_CONFIG = configSection('pickups');
  const TIMER_CONFIG = configSection('timers');
  const COMMS_CONFIG = configSection('comms');
  const STREAK_REWARD_KILLS = FieldSupport.interval;
  const STREAK_LABELS = { perk: 'Perk', supplies: 'Ammo', uav: 'UAV' };
  const renderRadar = FieldSupport.createRadar($('uavHud'));
  const PICKUP_MAGNET_RADIUS = 4.2;
  const KILL_CONFIRM_MESSAGES = ['INFECTED DOWN', 'CLEAN HIT', 'TARGET DROPPED', 'THREAT CLEARED'];

  const GAME_OPTIONS = {
    timeMode: configString(ENV_CONFIG, 'timeMode', 'cycle'),
    skyColor: Object.prototype.hasOwnProperty.call(ENV_CONFIG, 'skyColor') ? ENV_CONFIG.skyColor : null,
    dangerousWater: configBoolean(ENV_CONFIG, 'dangerousWater', true),
    fog: configBoolean(ENV_CONFIG, 'fog', true)
  };

  let ship = null;
  const BLOCK = {
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    WOOD: 4,
    LEAF: 5,
    SAND: 6,
    WATER: 7,
    BRICK: 8,
    LAMP: 9,
    METAL: 14,
    RED_LIGHT: 24,
    CACTUS: 25,
    MUD: 26,
    ASH: 27,
    DEAD_WOOD: 28,
    DARK_RED: 29,
    SHUTDOWN_PAD: 30,
    SNOW: 31,
    ICE: 32,
    PINE_LEAF: 33,
    CLOUD: 34,
    SPIRE_METAL: 41,
    ASPHALT: 44,
    RUNWAY_MARK: 45,
    PURPLE_ZOMBIE: 46,
    DARK_PURPLE_ZOMBIE: 47,
    BEACON: 48
  };

  const CHUNK_SIZE = Math.max(4, Math.floor(configNumber(WORLD_CONFIG, 'chunkSize', 16)));
  // The configured square defines the area budget. Extra chunks only give
  // the capes and long axes room to extend past its old straight edges.
  const ISLAND_RADIUS = Math.max(1, Math.floor(configNumber(WORLD_CONFIG, 'chunkRadius', 3)));
  const ISLAND_WIDTH = (2 * ISLAND_RADIUS + 1) * CHUNK_SIZE;
  const WORLD_CHUNK_RADIUS = Math.ceil(ISLAND_RADIUS * 1.6);
  const WORLD_MIN = -WORLD_CHUNK_RADIUS * CHUNK_SIZE;
  const WORLD_MAX = (WORLD_CHUNK_RADIUS + 1) * CHUNK_SIZE - 1;
  const MAX_Y = Math.max(16, Math.floor(configNumber(WORLD_CONFIG, 'maxY', 46)));
  const WATER_LEVEL = Math.max(1, Math.floor(configNumber(WORLD_CONFIG, 'waterLevel', 8)));
  const OCEAN_ENABLED = configBoolean(WORLD_CONFIG, 'ocean', true);
  const OCEAN_PADDING = Math.max(0, configNumber(WORLD_CONFIG, 'oceanPadding', 96));
  const TERRAIN_BASE_HEIGHT = configNumber(WORLD_CONFIG, 'terrainBaseHeight', 4);
  const TERRAIN_DETAIL_AMOUNT = configNumber(WORLD_CONFIG, 'terrainDetailAmount', 12);
  const TERRAIN_BROAD_AMOUNT = configNumber(WORLD_CONFIG, 'terrainBroadAmount', 10);
  const TERRAIN_RIDGE_AMOUNT = configNumber(WORLD_CONFIG, 'terrainRidgeAmount', 2);
  const TERRAIN_LAKE_A_DEPTH = configNumber(WORLD_CONFIG, 'terrainLakeADepth', 16);
  const TERRAIN_LAKE_B_DEPTH = configNumber(WORLD_CONFIG, 'terrainLakeBDepth', 13);
  const TERRAIN_MARSH_DEPTH = configNumber(WORLD_CONFIG, 'terrainMarshDepth', 16);
  const PLAYER_HEIGHT = configNumber(PLAYER_CONFIG, 'height', 1.76);
  const PLAYER_RADIUS = configNumber(PLAYER_CONFIG, 'radius', 0.31);
  const PLAYER_STEP_HEIGHT = Math.max(0, Math.min(1.25, configNumber(PLAYER_CONFIG, 'stepHeight', 1.05)));
  const PLAYER_STEP_SMOOTH_SECONDS = Math.max(0.02, configNumber(PLAYER_CONFIG, 'stepSmoothMs', 120) / 1000);
  const STARTING_HEALTH = configNumber(PLAYER_CONFIG, 'startingHealth', 100);
  const STARTING_RESERVE = Math.max(0, Math.floor(configNumber(PLAYER_CONFIG, 'startingReserve', 36)));
  const STARTING_C4 = Math.max(0, Math.floor(configNumber(PLAYER_CONFIG, 'startingC4', 1)));
  const RESPAWN_RESERVE_FLOOR = Math.max(0, Math.floor(configNumber(PLAYER_CONFIG, 'respawnReserveFloor', 24)));
  const LOW_HEALTH_THRESHOLD = configNumber(PLAYER_CONFIG, 'lowHealthThreshold', 25);
  const BITE_RECOVERY_SECONDS = Math.max(5, configNumber(PLAYER_CONFIG, 'biteRecoverySeconds', 60));
  const RAPID_RECOVERY_SECONDS = Math.max(3, configNumber(PLAYER_CONFIG, 'rapidRecoverySeconds', 30));
  const MAG_SIZE = Math.max(1, Math.floor(configNumber(WEAPON_CONFIG, 'magSize', 6)));
  const RELOAD_TIME = Math.max(0.1, configNumber(WEAPON_CONFIG, 'reloadTime', 1.15));
  const QUICK_RELOAD_MULTIPLIER = Math.max(0.1, configNumber(WEAPON_CONFIG, 'quickReloadMultiplier', 0.5));
  const DOUBLE_MAG_MULTIPLIER = Math.max(1, Math.floor(configNumber(WEAPON_CONFIG, 'doubleMagMultiplier', 2)));
  const FIRE_COOLDOWN = Math.max(0.05, configNumber(WEAPON_CONFIG, 'fireCooldown', 0.42));
  const HAIR_TRIGGER_MULTIPLIER = Math.max(0.1, configNumber(WEAPON_CONFIG, 'hairTriggerMultiplier', 0.5));
  const RECOIL_AMOUNT = Math.max(0, configNumber(WEAPON_CONFIG, 'recoilAmount', 0.08));
  const PREMIUM_GRIP_MULTIPLIER = Math.max(0, Math.min(1, configNumber(WEAPON_CONFIG, 'premiumGripMultiplier', 0.38)));
  const AMMO_BELT_MULTIPLIER = Math.max(1, configNumber(WEAPON_CONFIG, 'ammoBeltMultiplier', 1.5));
  const BLAST_PACK_RADIUS_MULTIPLIER = Math.max(1, configNumber(WEAPON_CONFIG, 'blastPackRadiusMultiplier', 1.25));
  const ENEMY_CAP = Math.max(1, Math.floor(configNumber(ENEMY_CONFIG, 'baseCap', 18)));
  const HORDE_KILLS_PER_LEVEL = Math.max(1, Math.floor(configNumber(ENEMY_CONFIG, 'hordeKillsPerLevel', 5)));
  const HORDE_CAP_BONUS = Math.max(0, Math.floor(configNumber(ENEMY_CONFIG, 'hordeCapBonus', 2)));
  const SPITTER_BILE_RANGE = Math.max(1, configNumber(ENEMY_CONFIG, 'spitterBileRange', 5));
  const ZOMBIE_MOAN_RADIUS = Math.max(1, configNumber(ENEMY_CONFIG, 'zombieMoanRadius', 5));
  const ZOMBIE_MOAN_MAX_VOICES = Math.max(1, Math.floor(configNumber(ENEMY_CONFIG, 'zombieMoanMaxVoices', 3)));
  const ZOMBIE_MOAN_INTERVAL_MIN = Math.max(0.5, configNumber(ENEMY_CONFIG, 'zombieMoanIntervalMin', 4));
  const ZOMBIE_MOAN_INTERVAL_MAX = Math.max(ZOMBIE_MOAN_INTERVAL_MIN, configNumber(ENEMY_CONFIG, 'zombieMoanIntervalMax', 5));
  const INSERTION_DROP_HEIGHT = Math.max(10, configNumber(MISSION_CONFIG, 'insertionDropHeight', 30));
  const INSERTION_FALL_SPEED = Math.max(2, configNumber(MISSION_CONFIG, 'insertionFallSpeed', 5.8));
  const FIRST_WAVE_SIZE = Math.max(0, Math.floor(configNumber(MISSION_CONFIG, 'firstWaveSize', 3)));
  const INITIAL_SEED = Math.floor(configNumber(CONFIG, 'initialSeed', 729641));
  const QUICK_BIOMES = ZomVoxHunts.biomes;
  const AMMO_PICKUP_ROUNDS = Math.max(1, Math.floor(configNumber(PICKUP_CONFIG, 'ammoRounds', 6)));
  const MAP_AMMO_PICKUP_CHANCE = Math.max(0, Math.min(1, configNumber(PICKUP_CONFIG, 'mapAmmoChance', 0.28)));
  const ENEMY_C4_DROP_CHANCE = Math.max(0, Math.min(1, configNumber(PICKUP_CONFIG, 'enemyC4DropChance', 0.06)));
  const ENEMY_ANY_DROP_CHANCE = Math.max(ENEMY_C4_DROP_CHANCE, Math.min(1, configNumber(PICKUP_CONFIG, 'enemyAnyDropChance', 0.55)));
  const LONG_RANGE_KILL_DIST = configNumber(WEAPON_CONFIG, 'longRangeKillDistance', 34);
  const DEATH_READY_DELAY = Math.max(0.1, configNumber(TIMER_CONFIG, 'deathReadyDelay', 3));
  const WORLD_REBUILD_DURATION = Math.max(0.25, configNumber(TIMER_CONFIG, 'worldRebuildDuration', 2.35));
  const HEARTBEAT_INTERVAL = Math.max(0.2, configNumber(TIMER_CONFIG, 'heartbeatInterval', 0.95));
  const CYCLE_HALF_DAY_MS = Math.max(1000, configNumber(TIMER_CONFIG, 'cycleHalfDayMs', 360000));
  const PHASE_DROP = 'drop';
  const PHASE_EXFIL = 'exfil';
  const EXFIL_RADIUS = 5;
  const EXFIL_SECONDS = Math.max(1, Math.round(configNumber(MISSION_CONFIG, 'extractionSeconds', 8)));
  const PHASE_ZOMBIE_THREAT = 'zombieThreat';
  let currentSeed = INITIAL_SEED;
  const WORLD_WIDTH = WORLD_MAX - WORLD_MIN + 1;
  const WORLD_HEIGHT = MAX_Y + 27; // Includes the cloud layer above playable terrain.
  const world = new Uint8Array(WORLD_WIDTH * WORLD_WIDTH * WORLD_HEIGHT);
  // Keep the original generated cells for physics, shadows and navigation.
  // Custom plant and tower models replace only their visual block faces.
  const customMeshCells = new Uint8Array(world.length);
  const plantsByChunk = new Map();
  let edits = new Map();
  let loadedChunks = new Set();
  let inland;
  let currentChunkX = 999999;
  let currentChunkZ = 999999;
  let meshes = { opaque: null, water: null, ocean: null, dynamic: null };
  let chunkMeshes = new Map();
  let dirtyChunks = new Set();
  let rebuildQueued = false;
  let fullRebuildQueued = false;
  let dustfieldPlanCache = null;
  let dustfieldPlanSeed = null;

  const player = {
    pos: [0, 16, 0],
    vel: [0, 0, 0],
    yaw: Math.PI,
    pitch: 0,
    grounded: false,
    health: STARTING_HEALTH,
    magSize: MAG_SIZE,
    mag: MAG_SIZE,
    reserve: STARTING_RESERVE,
    c4: STARTING_C4,
    reloading: false,
    reloadTimer: 0,
    reloadDuration: 0,
    reloadTotal: 0,
    reloadInitialMag: 0,
    shotCooldown: 0,
    shotAge: 1,
    invuln: 0,
    woundRecoveryTimer: 0,
    woundRecoveryDuration: 0,
    kills: 0,
    headshots: 0,
    lifeKills: 0,
    lifeHeadshots: 0,
    lifeLongestShot: 0,
    lifeBestCombo: 0,
    lifeStartedAt: performance.now(),
    deaths: 0
  };

  let enemies = [];
  let bileOrbs = [];
  let pickups = [];
  let c4Charges = [];
  let toxicBarrels = [];
  let particles = [];
  let nextSpawnTimer = 3.5;
  let ammoMercyTimer = 0;
  let locked = false;
  let desktopPaused = false;
  let touchMode = matchMedia('(pointer: coarse)').matches;
  let keys = Object.create(null);
  const touchInput = { moveX: 0, moveY: 0, jump: false, lookId: null, lookX: 0, lookY: 0, stickId: null };
  const HELD_GAMEPLAY_KEYS = new Set([
    'KeyW', 'KeyA', 'KeyS', 'KeyD',
    'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight',
    'Space', 'ShiftLeft', 'ShiftRight'
  ]);
  const BUILD_VERSION = configString(CONFIG, 'buildVersion', '2026.12.20.5');
  let lastFrame = performance.now();
  const cycleStartedAt = performance.now();
  let fpsAvg = 60;
  let frameCounter = 0;
  let lastKillTime = -999;
  let killComboCount = 0;
  let zombieMoanTimer = Math.min(2.5, ZOMBIE_MOAN_INTERVAL_MIN);
  let dayAmount = 1;
  let soundEnabled = true;
  let ambientEnabled = true;
  let footstepTimer = 0;
  let activeAmbientCue = '';
  let deferredInstallPrompt = null;
  let pwaUpdatePrompted = false;
  const INSTALLED_ONCE_KEY = 'zomvoxInstalledOnce';
  let waterDamageTimer = 0;
  let hordeLevel = 0;
  let heartbeatTimer = 0;
  let woundGaspTimer = 0;
  let streakHudFlashTimer = 0;
  let extractionFlareTimer = 0;
  let cameraStepOffsetY = 0;
  const analyticsState = { huntStarts: 0, firstShot: false, firstKill: false, bitten: false };
  const DEATH_CINEMATIC_DURATION = 2.65;
  const DEATH_FADE_DURATION = 1.05;
  const DEATH_RESPAWN_START = DEATH_CINEMATIC_DURATION + DEATH_FADE_DURATION;
  const DEATH_BLOOD_DURATION = 2.45;
  const deathState = {
    active: false,
    timer: 0,
    duration: DEATH_READY_DELAY,
    ready: false,
    fadeStarted: false,
    overlayShown: false,
    decisionActive: false,
    decisionShown: false,
    reviving: false,
    reviveTimer: 0,
    bloodTimer: 0,
    eye: [0, 0, 0],
    yaw: Math.PI,
    pitch: 0
  };
  const worldRebuildState = { active: false, timer: 0, startedAt: 0, duration: WORLD_REBUILD_DURATION, seed: null };
  const extractionState = { active: false, timer: 0, duration: 3, seed: null };
  let lastObjectiveRemaining = null;
  const mission = {
    quickBiome: 'forest',
    quickGoal: 0,
    phase: PHASE_DROP,
    firstWaveSpawned: false,
    insertionActive: false,
    insertionTargetY: 0,
    dropCall: '',
    landingZone: null,
    zoneMarkers: [],
    uplinkSeconds: 0,
    islandIndex: 0,
    objectiveAcknowledged: false,
    hudTitle: '',
    hudMeta: '',
    nextHudTitle: '',
    nextHudMeta: '',
    briefingActive: false,
    pendingBriefing: null,
    briefingAfterOk: null,
    upgradeActive: false,
    upgradeAfterChoice: null,
    completed: false,
    huntDecisionActive: false,
    huntDecisionTimer: 0,
    huntDecisionShown: false,
    commandBannerTimer: 0,
    fewMoreVoicePlayed: false,
    lastOneVoicePlayed: false,
    lowHealthVoicePlayed: false,
    longRangeVoicePlayed: false,
    bittenVoicePlayed: false
  };

  const activePerks = {
    quickReload: false,
    doubleMag: false,
    premiumGrip: false,
    hairTrigger: false,
    fleetFeet: false,
    rapidRecovery: false,
    ammoBelt: false,
    blastPack: false
  };

  const PERK_CHOICES = [
    { id: 'quickReload', name: 'Quick Reload', desc: 'Reload in half the time.' },
    { id: 'doubleMag', name: 'Double Stack', desc: 'Double magazine capacity.' },
    { id: 'premiumGrip', name: 'Premium Grip', desc: '62% less recoil.' },
    { id: 'hairTrigger', name: 'Hair Trigger', desc: 'Half the firing cooldown.' },
    { id: 'fleetFeet', name: 'Fleet Feet', desc: 'Move 25% faster.' },
    { id: 'rapidRecovery', name: 'Rapid Recovery', desc: 'Recover from bites in 30s.' },
    { id: 'ammoBelt', name: 'Ammo Belt', desc: '50% more ammo per pickup.' },
    { id: 'blastPack', name: 'Blast Pack', desc: '25% larger C4 blast radius.' }
  ];

  function syncBulletRack(size) {
    while (bulletRack.children.length < size) {
      const b = document.createElement('div');
      b.className = 'bullet';
      bulletRack.appendChild(b);
    }
    while (bulletRack.children.length > size) bulletRack.lastChild.remove();
  }

  function effectiveMagSize() {
    return MAG_SIZE * (activePerks.doubleMag ? DOUBLE_MAG_MULTIPLIER : 1);
  }

  function currentReloadTime() {
    return RELOAD_TIME * (activePerks.quickReload ? QUICK_RELOAD_MULTIPLIER : 1);
  }

  function currentFireCooldown() {
    return FIRE_COOLDOWN * (activePerks.hairTrigger ? HAIR_TRIGGER_MULTIPLIER : 1);
  }

  function currentRecoilAmount() {
    // Premium Grip is a recoil reducer. Clamp the multiplier above so config
    // tweaks can never accidentally make the perk kick harder.
    return RECOIL_AMOUNT * (activePerks.premiumGrip ? PREMIUM_GRIP_MULTIPLIER : 1);
  }

  function currentPlayerSpeedMultiplier() {
    return activePerks.fleetFeet ? 1.25 : 1;
  }

  function currentBiteRecoverySeconds() {
    return activePerks.rapidRecovery ? RAPID_RECOVERY_SECONDS : BITE_RECOVERY_SECONDS;
  }

  function currentAmmoPickupAmount(amount = AMMO_PICKUP_ROUNDS) {
    const base = Math.max(1, Math.floor(Number(amount) || AMMO_PICKUP_ROUNDS));
    return Math.max(1, Math.floor(base * (activePerks.ammoBelt ? AMMO_BELT_MULTIPLIER : 1)));
  }

  function currentC4BlastRadius() {
    return 5.4 * (activePerks.blastPack ? BLAST_PACK_RADIUS_MULTIPLIER : 1);
  }

  function currentZombieDamage() {
    // Zombie bites are intentionally binary now: first bite wounds, second
    // bite kills. Enemy variants still differ in movement and health, but not
    // bite lethality.
    return STARTING_HEALTH / 2;
  }

  function resetActivePerks() {
    for (const key of Object.keys(activePerks)) activePerks[key] = false;
    renderFieldPerks();
  }

  function setPlayerMagSize(size, refill = false) {
    player.magSize = Math.max(1, Math.floor(size));
    syncBulletRack(player.magSize);
    if (refill) player.mag = player.magSize;
    else player.mag = Math.min(player.mag, player.magSize);
    updateAmmoDisplay();
  }

  setPlayerMagSize(MAG_SIZE, true);

  let toastTimer = null;
  let radioCommsTimer, delayedRadioTimer;
  let radioPriority = 0, quietUntil = 0, nextWarning = 0;
  const nextRadioLine = CommandRadio.createRotation();
  let transmission = null;
  let mouthGap = 0;
  const jaw = $('operatorJaw'), mouth = $('operatorMouth');
  const tongue = $('operatorTongue'), teeth = $('operatorTeeth');
  const brows = $('operatorBrows'), lamp = $('operatorLamp');
  const extractionCalls = {
    shipInbound: 'return', shipLanded: 'hold',
    extraction: 'return', extractionExit: 'return', extractionRevive: 'return',
    extractionHold: 'hold', extractionFinal: 'hold'
  };
  const priorities = {
    shipBrief: 5, death: 6, huntComplete: 6, bitten: 4, lowHealth: 4,
    uav: 3, uavRear: 3, uavPair: 3, uavGroup: 3, dropIn: 3, dropReturn: 3,
    lastOne: 2, postRevival: 2, recovered: 2, ammoCache: 2
  };

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    sound('popup');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1900);
  }

  function showReward(item) {
    rewardToast.dataset.kind = item.kind;
    $('rewardIcon').innerHTML = item.art || ZomVoxArt.reward(item.perkId || item.kind);
    $('rewardLabel').textContent = item.label || '';
    $('rewardName').textContent = item.amount == null ? item.title : item.title + ' +' + item.amount;
    $('rewardEffect').textContent = item.detail || '';
    rewardToast.hidden = false;
    if (item.perkId) {
      perkHighlights.set(item.perkId, 8);
      renderFieldPerks();
    }
  }

  function updateRewards(dt) {
    if (!attempt || !isGameLive() || isMenuOpen() || document.hidden) {
      if (!rewardToast.hidden) rewardToast.hidden = true;
      return;
    }
    let expired = false;
    for (const [id, time] of perkHighlights) {
      if (time > dt) perkHighlights.set(id, time - dt);
      else {
        perkHighlights.delete(id);
        expired = true;
      }
    }
    if (expired) renderFieldPerks();
    const fraction = rewardQueue.tick(dt);
    const hidden = fraction === 0;
    if (rewardToast.hidden !== hidden) rewardToast.hidden = hidden;
    if (fraction) rewardTime.style.transform = 'scaleX(' + fraction + ')';
  }

  function resetRewards() {
    rewardQueue.reset();
    rewardToast.hidden = true;
    perkHighlights.clear();
    renderFieldPerks();
  }

  function showCommandBanner(title, body, duration = 4.2) {
    if (!commandBanner || !commandBannerTitle || !commandBannerBody) return;
    commandBannerTitle.textContent = title;
    commandBannerBody.textContent = body;
    commandBanner.classList.add('show');
    mission.commandBannerTimer = duration;
  }

  function setOperatorMouth(gap) {
    if (gap === mouthGap) return;
    mouthGap = gap;
    const w = 11 + Math.round(gap*.45), h = gap + 2;
    const x = 47 - Math.floor(w/2), y = 57 - Math.round(gap*.24);
    jaw.setAttribute('transform', 'translate(0 ' + Math.round(gap*.45) + ')');
    mouth.setAttribute('d', gap < 2 ? 'M38 57h18v' + h + 'H38Z' :
      'M' + (x+2) + ' ' + y + 'h' + (w-4) + 'v2h2v' + (h-4) + 'h-2v2h-' +
      (w-4) + 'v-2h-2v-' + (h-4) + 'h2Z');
    tongue.setAttribute('d', gap > 3 ? 'M43 ' + (y+h-3) + 'h8v2h-8z' : '');
    teeth.setAttribute('d', gap > 6 ? 'M42 ' + (y+1) + 'h10v2h-10z' : '');
    brows.setAttribute('transform', 'translate(0 ' + (reducedMotion.matches ? 0 : -Math.round(gap/5)) + ')');
    lamp.setAttribute('fill', gap > 2 ? '#adff79' : '#31715a');
  }

  function stopTransmission() {
    transmission?.audio?.stop();
    transmission = null;
    setOperatorMouth(0);
  }

  function updateTransmission() {
    if (!transmission) return;
    const { score, audio, start } = transmission;
    // Use the playback clock for lip sync. Muted players keep the visual cue.
    const time = audio ? audio.elapsed() : (performance.now()-start)/1000;
    if (time >= score.duration) stopTransmission();
    else setOperatorMouth(CommandRadio.opening(score,time));
  }

  function showRadioComms(key, duration = 3.4) {
    if (ship && !ship.opened) return false;
    const lines = key === 'shipInbound' ? 'Ship clear. Rescue helicopter inbound. Keep the upper deck landing pad clear.'
      : key === 'shipLanded' ? 'We’re down on the upper deck. Board through either side door.'
      : key === 'shipBrief'
      ? `Rescue here. The manifest lists ${ship.passengers.length} passengers and ${ship.crew.length} crew. Shoot the red locks. Clear the ship. We’ll send a helicopter.`
      : COMMS_CONFIG[key];
    if (!radioComms || !radioCommsText) return false;
    const extractionCall = extractionCalls[key];
    const dropCall = key === 'dropIn' || key === 'dropReturn';
    const priority = extractionCall ? 5 : priorities[key] || 1;
    // The next drop instruction or a new zone state supersedes the previous call.
    const replacing = priority === radioPriority &&
      (extractionCall || (dropCall && radioComms.dataset.drop));
    if (!replacing && (priority <= radioPriority || (priority === 1 && performance.now() < quietUntil))) return false;
    const line = nextRadioLine(key, lines);
    if (!line) {
      if (replacing) hideRadioComms();
      return false;
    }
    const message = formatCommsMessage(line);
    radioPriority = priority;
    quietUntil = performance.now() + (duration + 4) * 1000;
    radioComms.classList.toggle('urgent', ['lowHealth', 'bitten', 'brute', 'surrounded'].includes(key));
    if (extractionCall) radioComms.dataset.extraction = extractionCall;
    else delete radioComms.dataset.extraction;
    stopTransmission();
    const share = key === 'dropIn' ? .45 : .55;
    const seconds = dropCall ? share * INSERTION_DROP_HEIGHT / INSERTION_FALL_SPEED : duration;
    const score = CommandRadio.plan(message, seconds);
    const audio = soundEnabled && !document.hidden ? window.ZomVoxSound?.playCommand?.(score) : null;
    transmission = { score, audio, start: performance.now() };
    radioCommsText.textContent = message;
    if (dropCall) radioComms.dataset.drop = key;
    else delete radioComms.dataset.drop;
    const side = dropCall && P.missions[attempt?.side];
    if (side) {
      const line = document.createElement('span');
      line.className = 'bonusBrief';
      line.textContent = 'Optional +' + P.missionXP + ' XP · ' + side.task;
      radioCommsText.append(line);
    }
    radioComms.hidden = false;
    radioComms.classList.add('show');
    clearTimeout(radioCommsTimer);
    // The descent controls both handoff and dismissal, even on slow frames.
    if (dropCall) return true;
    radioCommsTimer = setTimeout(() => {
      stopTransmission();
      radioPriority = 0;
      radioComms.classList.remove('show');
      setTimeout(() => {
        if (!radioComms.classList.contains('show')) radioComms.hidden = true;
      }, 180);
    }, duration * 1000);
    return true;
  }

  function hideRadioComms() {
    stopTransmission();
    radioPriority = quietUntil = 0;
    clearTimeout(delayedRadioTimer);
    if (!radioComms) return;
    clearTimeout(radioCommsTimer);
    radioComms.classList.remove('show');
    delete radioComms.dataset.drop;
    radioComms.hidden = true;
  }

  function showRadioCommsLater(key, duration = 3.4, delayMs = 1500) {
    if (!key) return;
    clearTimeout(delayedRadioTimer);
    delayedRadioTimer = setTimeout(() => {
      if (deathState.active || worldRebuildState.active || extractionState.active || isMenuOpen()) return;
      showRadioComms(key, duration);
    }, Math.max(0, delayMs));
  }

  function formatCommsMessage(template) {
    return String(template || '')
      .replace(/\{islandName\}/g, currentBiomeLabel() + ' Island')
      .replace(/\{zombieTotal\}/g, String(currentInfectedGoal()))
      .replace(/\{extractionSeconds\}/g, String(EXFIL_SECONDS))
      .replace(/\{biome\}/g, currentBiomeLabel());
  }

  function updateCommandBanner(dt) {
    if (!commandBanner || mission.commandBannerTimer <= 0) return;
    mission.commandBannerTimer = Math.max(0, mission.commandBannerTimer - dt);
    if (mission.commandBannerTimer <= 0) commandBanner.classList.remove('show');
  }

  function showProgressOverlay(title, progress) {
    if (disableTitle) disableTitle.textContent = title;
    disableFill.style.width = (progress * 100).toFixed(1) + '%';
    disablePercent.textContent = Math.floor(progress * 100) + '%';
    disableOverlay.classList.add('show');
  }

  function hideProgressOverlay() {
    disableFill.style.width = '0%';
    disablePercent.textContent = '0%';
    disableOverlay.classList.remove('show');
  }

  function popMessage(message, cls = '', cue = 'popup', gain = 1) {
    if (!popFeed) return;
    const el = document.createElement('div');
    el.className = 'combatPop ' + cls;
    el.textContent = message;
    popFeed.appendChild(el);
    sound(cue, gain);
    setTimeout(() => el.remove(), 1000);
  }

  function randomKillConfirm(enemy) {
    const seed = (enemy?.x || 0) * 13.7 + (enemy?.z || 0) * 5.3 + player.kills * 2.1;
    const index = Math.floor(seededHash(seed, player.kills + 9.7) * KILL_CONFIRM_MESSAGES.length) % KILL_CONFIRM_MESSAGES.length;
    return KILL_CONFIRM_MESSAGES[index];
  }

  function triggerRecoveredCelebration() {
    popMessage('RECOVERED', 'pickup recovered', 'pickupHealth', .72);
    if (fieldHeader) {
      fieldHeader.classList.remove('recovered');
      void fieldHeader.offsetWidth;
      fieldHeader.classList.add('recovered');
      setTimeout(() => fieldHeader.classList.remove('recovered'), 1000);
    }
  }

  function triggerStreakHudReward() {
    streakHudFlashTimer = .9;
    if (streakHud) {
      streakHud.classList.remove('ready');
      void streakHud.offsetWidth;
      streakHud.classList.add('ready');
    }
  }

  function updateStreakHud(dt = 0) {
    if (!streakHud || !streakText || !streakFill) return;
    if (streakHudFlashTimer > 0) streakHudFlashTimer = Math.max(0, streakHudFlashTimer - dt);
    const active = !ship && gunUnlocked() && mission.phase === PHASE_ZOMBIE_THREAT && !mission.completed && !deathState.active;
    streakHud.hidden = !active;
    if (!active) return;
    const rawStep = player.lifeKills % STREAK_REWARD_KILLS;
    const showReady = streakHudFlashTimer > 0;
    const step = showReady ? STREAK_REWARD_KILLS : rawStep;
    const milestone = player.lifeKills - rawStep + (showReady ? 0 : STREAK_REWARD_KILLS);
    const label = STREAK_LABELS[FieldSupport.reward(milestone)];
    streakText.textContent = label + ' ' + step + '/' + STREAK_REWARD_KILLS;
    streakFill.style.width = ((step / STREAK_REWARD_KILLS) * 100).toFixed(1) + '%';
    streakHud.classList.toggle('ready', showReady);
  }

  function resetLifeStats() {
    hideRadioComms();
    nextWarning = (attempt?.seconds || 0) + 8;
    if (attempt) attempt.uav = 0;
    streakHudFlashTimer = 0;
    player.lifeKills = 0;
    player.lifeHeadshots = 0;
    player.lifeLongestShot = 0;
    player.lifeBestCombo = 0;
    player.lifeStartedAt = performance.now();
  }

  function runSeconds() {
    return Math.max(0, Math.floor((performance.now() - player.lifeStartedAt) / 1000));
  }

  function formatRunTime(seconds = runSeconds()) {
    const minutes = Math.floor(seconds / 60);
    const remain = String(seconds % 60).padStart(2, '0');
    return minutes + ':' + remain;
  }

  function analyticsContext(extra = {}) {
    return {
      hunt_number: analyticsState.huntStarts,
      hunt_mode: ship ? 'cruise' : dailyDay === null ? 'frontier' : 'daily',
      hunt_phase: mission.phase === PHASE_EXFIL ? 'extraction' : 'hunt',
      island: currentLocationLabel(),
      biome: currentBiome(),
      infected_goal: currentInfectedGoal(),
      kills: player.kills,
      life_kills: player.lifeKills,
      deaths: player.deaths,
      seconds_survived: Math.ceil(attempt?.seconds ?? report?.result.seconds ?? 0),
      ...extra
    };
  }

  function trackGameEvent(name, extra = {}) {
    const inHunt = attempt || report || name === 'hunt_started';
    window.ZomVoxAnalytics?.track(name, inHunt ? analyticsContext(extra) : extra);
  }

  function resetAnalyticsHuntState() {
    analyticsState.huntStarts++;
    analyticsState.firstShot = false;
    analyticsState.firstKill = false;
    analyticsState.bitten = false;
  }

  function trackHuntStarted(next, entry) {
    resetAnalyticsHuntState();
    trackGameEvent('hunt_started', {
      island: currentBiomeLabel(next.biome) + ' Island',
      biome: next.biome,
      infected_goal: next.goal,
      entry,
      hunt_phase: 'drop',
      rotation_slot: dailyDay === null ? career.frontierCycle.length : undefined,
      kills: 0,
      life_kills: 0,
      deaths: 0,
      seconds_survived: 0
    });
  }


  function activePerkNames() {
    return PERK_CHOICES
      .filter(choice => activePerks[choice.id])
      .map(choice => choice.name);
  }

  function renderFieldPerks() {
    if (!perkHud) return;
    const perks = PERK_CHOICES.filter(choice => activePerks[choice.id]);
    perkHud.innerHTML = '';
    perkHud.hidden = perks.length === 0;
    for (const perk of perks) {
      const row = document.createElement('div');
      row.className = 'fieldPerkRow';
      row.classList.toggle('newPerk', perkHighlights.has(perk.id));
      row.textContent = perk.name;
      perkHud.appendChild(row);
    }
  }

  function availablePerkChoices() {
    return PERK_CHOICES.filter(choice => !activePerks[choice.id]);
  }

  function nextPerkId(x = 0, z = 0) {
    const available = availablePerkChoices();
    if (!available.length) return null;
    const index = Math.floor(seededHash(x * 7.7 + player.kills, z * 3.9 - player.lifeKills) * available.length) % available.length;
    return available[index].id;
  }

  function equipPerk(id, fromCrate = false) {
    const choice = PERK_CHOICES.find(item => item.id === id);
    if (!choice || activePerks[id]) return false;
    activePerks[id] = true;
    renderFieldPerks();
    if (id === 'doubleMag') {
      cancelReload();
      setPlayerMagSize(effectiveMagSize(), true);
    }
    rewardQueue.add('perk', {
      perkId: id, label: fromCrate ? 'Rare crate · New perk' : 'Perk acquired',
      title: choice.name, detail: choice.desc
    });
    trackGameEvent('perk_collected', {
      perk_id: choice.id,
      perk_name: choice.name,
      active_perks: activePerkNames().length
    });
    return true;
  }

  function runShareUrl() {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      return location.origin + location.pathname;
    }
    return 'https://zomvox.com/';
  }

  function buildRunSummary(title) {
    const perks = activePerkNames();
    const perkText = perks.length ? perks.join(' + ') : 'None';
    const seconds = runSeconds();
    const stats = [
      ['Kills', player.lifeKills],
      ['Headshots', player.lifeHeadshots],
      ['Island', currentBiomeLabel()],
      ['Perk used', perks.length > 1 ? perks.length + ' perks' : perkText],
      ['Time survived', formatRunTime(seconds)]
    ];
    const text = [
      'ZomVox: Zombies and Voxels',
      title,
      'Kills: ' + player.lifeKills,
      'Headshots: ' + player.lifeHeadshots,
      'Island: ' + currentBiomeLabel(),
      'Perk used: ' + perkText,
      'Time survived: ' + formatRunTime(seconds),
      'Play: ' + runShareUrl()
    ].join('\n');
    return { stats, text };
  }

  function renderRunStats(target, summary) {
    if (!target || !summary) return;
    target.innerHTML = '';
    for (const [label, value] of summary.stats) {
      const item = document.createElement('span');
      const labelNode = document.createTextNode(label);
      const valueNode = document.createElement('b');
      valueNode.textContent = value;
      item.append(labelNode, document.createElement('br'), valueNode);
      target.appendChild(item);
    }
  }

  function setShareButton(button, summary) {
    if (!button) return;
    if (!summary) {
      button.classList.add('hidden');
      button.dataset.shareText = '';
      return;
    }
    button.dataset.shareText = summary.text;
    button.textContent = 'Share your run';
    button.classList.remove('hidden');
  }

  function renderDeathStats(summary = buildRunSummary('Run ended')) {
    deathStats.classList.remove('simple');
    renderRunStats(deathStats, summary);
    setShareButton(deathShare, summary);
  }

  function renderAutoRespawnStats() {
    deathStats.classList.add('simple');
    renderRunStats(deathStats, {
      stats: [
        ['Infected cleared', player.lifeKills],
        ['Survived', formatRunTime()]
      ],
      text: ''
    });
    hideDeathShare();
  }

  function hideDeathShare() {
    setShareButton(deathShare, null);
  }

  function renderBriefingShare(summary) {
    if (!briefingShare || !briefingShareStats) return;
    if (!summary) {
      briefingShare.classList.add('hidden');
      briefingShareStats.textContent = '';
      setShareButton(briefingShareButton, null);
      return;
    }
    renderRunStats(briefingShareStats, summary);
    setShareButton(briefingShareButton, summary);
    briefingShare.classList.remove('hidden');
  }

  function fallbackCopyText(text) {
    const box = document.createElement('textarea');
    box.value = text;
    box.setAttribute('readonly', '');
    box.style.position = 'fixed';
    box.style.left = '-9999px';
    document.body.appendChild(box);
    box.select();
    try { document.execCommand('copy'); }
    finally { box.remove(); }
  }

  async function shareRunFromButton(button) {
    const text = button && button.dataset.shareText;
    if (!text) return;
    sound('confirm');
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else fallbackCopyText(text);
      button.textContent = 'Copied';
      showToast('Run copied to clipboard.');
      setTimeout(() => { button.textContent = 'Share your run'; }, 1200);
    } catch (_) {
      fallbackCopyText(text);
      button.textContent = 'Copied';
      showToast('Run copied to clipboard.');
      setTimeout(() => { button.textContent = 'Share your run'; }, 1200);
    }
  }

  function sound(name, gainValue = 1, playbackRate = 1, options = {}) {
    if (!soundEnabled) return;
    return window.ZomVoxSound?.play(name, gainValue, playbackRate, options);
  }


  function pulseDamage() {
    damageFlash.classList.remove('hit');
    void damageFlash.offsetWidth;
    damageFlash.classList.add('hit');
    setTimeout(() => damageFlash.classList.remove('hit'), 90);
  }
  function shakeScreen() {
    document.body.classList.remove('shaking');
    void document.body.offsetWidth;
    document.body.classList.add('shaking');
    clearTimeout(shakeScreen.timer);
    shakeScreen.timer = setTimeout(() => document.body.classList.remove('shaking'), 260);
  }
  function pulseHitMarker(kind = 'hit') {
    reticle.classList.remove('hit', 'kill');
    void reticle.offsetWidth;
    reticle.classList.add(kind === 'kill' ? 'kill' : 'hit');
    clearTimeout(pulseHitMarker.timer);
    pulseHitMarker.timer = setTimeout(() => reticle.classList.remove('hit', 'kill'), kind === 'kill' ? 260 : 180);
    triggerCrosshairFlash(kind === 'kill' ? 'kill' : 'hit');
  }

  function setReticleOnTarget(value) {
    if (!reticle) return;
    reticle.classList.toggle('on-target', !!value);
  }

  function triggerCrosshairFlash(kind = 'shot') {
    if (!crosshairFlash) return;
    crosshairFlash.classList.remove('show', 'hit', 'kill');
    void crosshairFlash.offsetWidth;
    if (kind === 'hit' || kind === 'kill') crosshairFlash.classList.add(kind);
    crosshairFlash.classList.add('show');
    clearTimeout(triggerCrosshairFlash.timer);
    triggerCrosshairFlash.timer = setTimeout(() => crosshairFlash.classList.remove('show'), kind === 'shot' ? 70 : 120);
  }

  function muzzleParticle(options) {
    if (!muzzleFx) return;
    const particle = document.createElement('i');
    particle.className = 'muzzleParticle' + (options.smoke ? ' smoke' : '');
    particle.style.setProperty('--x', options.x.toFixed(1) + 'px');
    particle.style.setProperty('--y', options.y.toFixed(1) + 'px');
    particle.style.setProperty('--dx', options.dx.toFixed(1) + 'px');
    particle.style.setProperty('--dy', options.dy.toFixed(1) + 'px');
    particle.style.setProperty('--size', options.size.toFixed(1) + 'px');
    particle.style.setProperty('--life', options.life.toFixed(3) + 's');
    particle.style.setProperty('--start', options.start.toFixed(2));
    particle.style.setProperty('--end', options.end.toFixed(2));
    particle.style.setProperty('--spin', (options.spin || 0).toFixed(1) + 'deg');
    particle.style.setProperty('--spinEnd', (options.spinEnd || 0).toFixed(1) + 'deg');
    particle.style.setProperty('--color', options.color);
    if (options.glow) particle.style.setProperty('--glow', options.glow.toFixed(1) + 'px');
    muzzleFx.appendChild(particle);
    particle.addEventListener('animationend', () => particle.remove(), { once: true });
    setTimeout(() => particle.remove(), Math.ceil(options.life * 1200));
  }

  function triggerMuzzleFx() {
    if (!muzzleFx) return;
    while (muzzleFx.childElementCount > 70) muzzleFx.firstElementChild?.remove();
    const rand = (min, max) => min + Math.random() * (max - min);
    const burstType = Math.floor(Math.random() * 4);
    const fanCenter = Math.PI + rand(-.18, .18);
    const fanSpread = [.62, 1.05, 1.35, .78][burstType];
    const rangeBoost = [1.0, 1.34, .82, 1.12][burstType];
    const { x: muzzleX, y: muzzleY } = blaster.tip;
    const flashColors = ['#fff', 'var(--energy)', 'var(--energy)', 'var(--energy-edge)'];
    const flashCount = 10 + Math.floor(Math.random() * 8);
    for (let i = 0; i < flashCount; i++) {
      const isCore = i < 2 && burstType !== 2;
      const angle = fanCenter + rand(-fanSpread, fanSpread) * (isCore ? .28 : 1);
      const distance = (isCore ? rand(8, 28) : rand(20, 72)) * rangeBoost;
      const size = isCore ? rand(13, 22) : rand(4, 14);
      muzzleParticle({
        x: muzzleX - size / 2 + rand(-10, 10),
        y: muzzleY - size / 2 + rand(-12, 12),
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance + rand(-26, 26),
        size,
        life: isCore ? rand(.12, .2) : rand(.11, .24),
        start: isCore ? rand(.9, 1.35) : rand(.55, 1.15),
        end: rand(.18, .58),
        spin: rand(-10, 10),
        spinEnd: rand(-55, 55),
        color: flashColors[Math.floor(Math.random() * flashColors.length)],
        glow: isCore ? rand(18, 34) : rand(8, 24)
      });
    }
    const smokeCount = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < smokeCount; i++) {
      const angle = fanCenter + rand(-.7, .7);
      const distance = rand(20, 58);
      const size = rand(8, 22);
      muzzleParticle({
        smoke: true,
        x: muzzleX - size / 2 + rand(-8, 16),
        y: muzzleY - size / 2 + rand(-8, 12),
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance - rand(12, 34),
        size,
        life: rand(.38, .68),
        start: .55,
        end: rand(1.15, 2.0),
        spin: rand(-8, 8),
        spinEnd: rand(-35, 35),
        color: 'rgba(' + Math.floor(rand(140, 212)) + ',' + Math.floor(rand(148, 216)) + ',' + Math.floor(rand(142, 208)) + ',.48)'
      });
    }
  }

  function spawnKillBurst(x, y, z, big = false) {
    const count = big ? 28 : 20;
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        z,
        vx: (Math.random() - .5) * 7,
        vy: 1 + Math.random() * 5.4,
        vz: (Math.random() - .5) * 7,
        life: .55 + Math.random() * .45,
        type: i % 3 === 0 ? 12 : 15
      });
    }
  }

  function updateLowHealthFeedback(dt) {
    const recovering = player.woundRecoveryTimer > 0 && player.woundRecoveryDuration > 0 && !deathState.active && !isMenuOpen();
    if (recovering) {
      player.woundRecoveryTimer = Math.max(0, player.woundRecoveryTimer - dt);
      const remaining = player.woundRecoveryDuration ? player.woundRecoveryTimer / player.woundRecoveryDuration : 0;
      player.health = STARTING_HEALTH - (STARTING_HEALTH / 2) * remaining;
      document.documentElement.style.setProperty('--woundAlpha', Math.max(0, Math.min(1, remaining)).toFixed(3));
      if (player.woundRecoveryTimer <= 0) {
        player.health = STARTING_HEALTH;
        player.woundRecoveryDuration = 0;
        mission.bittenVoicePlayed = false;
        triggerRecoveredCelebration();
        showRadioComms('recovered', 4.2);
        document.documentElement.style.removeProperty('--woundAlpha');
      }
    }
    const wounded = player.woundRecoveryTimer > 0 && !deathState.active && !isMenuOpen();
    document.body.classList.toggle('wounded', wounded);
    document.body.classList.toggle('low-health', false);
    if (!wounded) {
      heartbeatTimer = 0;
      woundGaspTimer = 0;
      return;
    }
    woundGaspTimer -= dt;
    if (woundGaspTimer <= 0) {
      sound('toxin', .68);
      woundGaspTimer = 3.4 + Math.random() * 5.6;
    }
  }

  function clearWoundRecovery() {
    player.woundRecoveryTimer = 0;
    player.woundRecoveryDuration = 0;
    document.documentElement.style.removeProperty('--woundAlpha');
    document.body.classList.remove('wounded', 'low-health');
    woundGaspTimer = 0;
  }

  function checkHordeLevel() {
    if (mission.phase !== PHASE_ZOMBIE_THREAT) return;
    const next = Math.floor(player.kills / HORDE_KILLS_PER_LEVEL);
    if (next <= hordeLevel) return;
    hordeLevel = next;
    setTimeout(() => {
      if (mission.phase !== PHASE_ZOMBIE_THREAT || deathState.active || worldRebuildState.active || isMenuOpen()) return;
      popMessage('HORDE PRESSURE +' + next, 'wave', 'wave');
      nextSpawnTimer = Math.min(nextSpawnTimer, .75);
    }, 500);
  }

  function isMenuOpen() {
    return menu.style.display !== 'none' || splash.style.display !== 'none' || isBriefingOpen() || isUpgradeOpen();
  }

  function keyboardControlsActive() {
    return !touchMode &&
      locked &&
      menu.style.display === 'none' &&
      splash.style.display === 'none' &&
      !deathState.active &&
      !worldRebuildState.active &&
      !isBriefingOpen() &&
      !isUpgradeOpen();
  }

  function clearKeyboardState() {
    keys = Object.create(null);
  }

  function clearMovementInput(stopVelocity = true) {
    clearKeyboardState();
    touchInput.moveX = 0;
    touchInput.moveY = 0;
    touchInput.jump = false;
    touchInput.stickId = null;
    if (stickKnob) stickKnob.style.transform = 'translate(0, 0)';
    if (stopVelocity) {
      player.vel[0] = 0;
      player.vel[2] = 0;
    }
  }

  function clamp01(value) {
    return Math.max(0, Math.min(1, value));
  }

  function skyOptionColor(fallback) {
    const value = GAME_OPTIONS.skyColor;
    if (Array.isArray(value) && value.length >= 3) {
      return [clamp01(value[0]), clamp01(value[1]), clamp01(value[2])];
    }
    if (typeof value === 'string') {
      const match = value.trim().match(/^#?([0-9a-f]{6})$/i);
      if (match) {
        const n = parseInt(match[1], 16);
        return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
      }
    }
    return fallback;
  }

  function buildVersionText() {
    const modified = new Date(document.lastModified);
    if (Number.isNaN(modified.getTime())) return 'Build ' + BUILD_VERSION;
    const stamp = [
      modified.getFullYear(),
      String(modified.getMonth() + 1).padStart(2, '0'),
      String(modified.getDate()).padStart(2, '0'),
      String(modified.getHours()).padStart(2, '0'),
      String(modified.getMinutes()).padStart(2, '0')
    ].join('');
    return 'Build ' + BUILD_VERSION + '-' + stamp;
  }

  function runSplash() {
    if (splashVersion) splashVersion.textContent = buildVersionText();
    let audioProgress = (soundEnabled || ambientEnabled) ? 0 : 1;
    let audioReady = !(soundEnabled || ambientEnabled);
    let splashDone = false;
    let preload = null;
    try {
      preload = (soundEnabled || ambientEnabled) ? window.ZomVoxSound?.prime?.(info => {
        audioProgress = Math.max(audioProgress, info.progress || 0);
      }) : null;
    } catch (err) {
      console.warn('ZomVox audio preload skipped:', err);
      audioProgress = 1;
      audioReady = true;
    }
    if (preload && typeof preload.finally === 'function') {
      preload.finally(() => {
        audioProgress = 1;
        audioReady = true;
      });
    } else {
      audioProgress = 1;
      audioReady = true;
    }
    const messages = [
      'Getting latest version...',
      'Preloading field audio...',
      'Generating world...',
      'Calibrating display...'
    ];
    const duration = 2600;
    const maxDuration = 4400;
    const start = performance.now();
    function finishSplash() {
      if (splashDone) return;
      splashDone = true;
      splashStatus.textContent = 'Ready.';
      splashFill.style.width = '100%';
      setTimeout(() => {
        splash.classList.add('hide');
        setTimeout(() => {
          splash.style.display = 'none';
          redeemSkinLink();
          updateAmbientSound(true);
        }, 420);
      }, 180);
    }
    const failsafe = setTimeout(finishSplash, 6500);
    function step(now) {
      if (splashDone) return;
      const t = Math.min(1, (now - start) / duration);
      const timeout = (now - start) >= maxDuration;
      const eased = 1 - Math.pow(1 - t, 2.2);
      const idx = Math.min(messages.length - 1, Math.floor(t * messages.length));
      const progress = Math.min(.98, eased * .72 + audioProgress * .28);
      splashStatus.textContent = messages[idx];
      splashFill.style.width = (Math.max(.04, progress) * 100).toFixed(1) + '%';
      if (t < 1 || (!audioReady && !timeout)) {
        requestAnimationFrame(step);
      } else {
        clearTimeout(failsafe);
        finishSplash();
      }
    }
    requestAnimationFrame(step);
  }

  function applySettings() {
    soundEnabled = !!settingSound.checked;
    ambientEnabled = !!settingAmbient.checked;
    window.ZomVoxSound?.setEnabled(soundEnabled);
    window.ZomVoxSound?.setAmbientEnabled(ambientEnabled);
    document.body.classList.toggle('hide-health', !settingHealth.checked);
    document.body.classList.toggle('hide-ammo', !settingAmmo.checked);
    document.body.classList.toggle('hide-controls', !settingControls.checked);
    updateAmbientSound(true);
  }

  function beginWorldRebuild(seed) {
    if (worldRebuildState.active) return;
    const nextSeed = Number.isFinite(seed) ? seed : monthlyRandomSeed();
    clearMovementInput();
    document.body.classList.add('stage-transition');
    worldRebuildState.active = true;
    worldRebuildState.timer = 0;
    worldRebuildState.startedAt = performance.now();
    worldRebuildState.seed = nextSeed;
    if (worldTitle) worldTitle.textContent = 'Rebuilding World';
    worldText.textContent = 'Building frontier...';
    worldFill.style.width = '0%';
    worldOverlay.classList.add('show');
    player.vel = [0, 0, 0];
    cancelReload();
    player.shotCooldown = 0;
  }

  function currentIslandLabel() {
    return 'Frontier Hunt';
  }

  function normalizeBiome(value) {
    const biome = String(value || 'forest').trim().toLowerCase();
    return QUICK_BIOMES.includes(biome) ? biome : 'forest';
  }

  function monthlySeedPrefix(date = new Date()) {
    // Runtime month/year prefix keeps Quick Hunt islands fresh each month
    // without requiring a config edit or new deployment.
    return String(date.getMonth() + 1).padStart(2, '0') + String(date.getFullYear());
  }

  function monthlyRandomSeed(prefixBucket = 0) {
    const bucket = Math.max(0, Math.min(8, Math.floor(prefixBucket)));
    const suffixBase = bucket * 10000;
    const suffix = String(suffixBase + Math.floor(Math.random() * 10000)).padStart(5, '0');
    return Number(monthlySeedPrefix() + suffix);
  }

  function quickSeedForBiome(biome) {
    const idx = QUICK_BIOMES.indexOf(normalizeBiome(biome));
    return monthlyRandomSeed(Math.max(0, idx) + 1);
  }

  function pickRandomHunt() {
    const biome = H.drawFrontier(career, Math.random());
    saveCareer();
    return {
      biome,
      goal: H.huntGoal(Math.random()),
      seed: quickSeedForBiome(biome)
    };
  }

  function currentBiome() {
    return normalizeBiome(mission.quickBiome);
  }

  function currentBiomeLabel(value = currentBiome()) {
    const biome = normalizeBiome(value);
    if (biome === 'dustfield') return 'Dustfield';
    return biome.charAt(0).toUpperCase() + biome.slice(1);
  }

  function currentLocationLabel() {
    if (!ship) return currentBiomeLabel() + ' Island';
    const [,y,z]=player.pos;
    if (y>=ship.upper-1) return 'Pool deck';
    if (y<ship.middle && z< -42) return 'Engine room';
    if (y>=ship.middle && z>42) return 'Ballroom';
    return y>=ship.middle ? 'Deck 2' : 'Deck 1';
  }

  function updateStartButtonLabel() {
    const label = play ? play.querySelector('span') : null;
    if (label) label.textContent = desktopPaused ? (ship ? 'Resume Cruise' : 'Resume Hunt') : 'Start Hunt';
    $('dailyHunt').hidden = desktopPaused;
    $('cruiseStart').hidden = desktopPaused;
    huntUI.menu();
  }

  const QUICK_PROGRESS_KEY = 'zomvoxQuickHuntProgress';
  const DEFAULT_QUICK_UNLOCKS = QUICK_BIOMES.slice();
  const QUICK_UNLOCK_RULES = {
    forest: { label: 'Forest', requirement: 'Unlocked' },
    dunes: { label: 'Dunes', requirement: 'Unlocked' },
    rocky: { label: 'Rocky', requirement: 'Survive 5:00', test: progress => progress.stats.bestSurvivalSeconds >= 300 },
    swamp: { label: 'Swamp', requirement: 'Kill 50 in one hunt', test: progress => progress.stats.bestKills >= 50 },
    ashlands: { label: 'Ashlands', requirement: 'Earn a 5-kill streak', test: progress => progress.stats.bestCombo >= 5 },
    tundra: { label: 'Tundra', requirement: '100 total kills', test: progress => progress.stats.totalKills >= 100 },
    dustfield: { label: 'Dustfield', requirement: 'Unlocked' }
  };

  function defaultQuickProgress() {
    return {
      unlockedBiomes: DEFAULT_QUICK_UNLOCKS.slice(),
      stats: {
        quickHuntRuns: 0,
        totalKills: 0,
        bestKills: 0,
        bestSurvivalSeconds: 0,
        bestCombo: 0,
        streakPerks: 0
      }
    };
  }

  function sanitizeQuickProgress(value) {
    const base = defaultQuickProgress();
    const input = value && typeof value === 'object' ? value : {};
    const stats = input.stats && typeof input.stats === 'object' ? input.stats : {};
    const unlocked = Array.isArray(input.unlockedBiomes) ? input.unlockedBiomes : [];
    base.unlockedBiomes = Array.from(new Set(DEFAULT_QUICK_UNLOCKS
      .concat(unlocked.map(normalizeBiome))
      .filter(biome => QUICK_BIOMES.includes(biome))));
    base.stats.quickHuntRuns = Math.max(0, Math.floor(Number(stats.quickHuntRuns) || 0));
    base.stats.totalKills = Math.max(0, Math.floor(Number(stats.totalKills) || 0));
    base.stats.bestKills = Math.max(0, Math.floor(Number(stats.bestKills) || 0));
    base.stats.bestSurvivalSeconds = Math.max(0, Math.floor(Number(stats.bestSurvivalSeconds) || 0));
    base.stats.bestCombo = Math.max(0, Math.floor(Number(stats.bestCombo) || 0));
    base.stats.streakPerks = Math.max(0, Math.floor(Number(stats.streakPerks ?? stats.tripleKills) || 0));
    return base;
  }

  function loadQuickProgress() {
    try {
      return sanitizeQuickProgress(JSON.parse(localStorage.getItem(QUICK_PROGRESS_KEY) || 'null'));
    } catch (_) {
      return defaultQuickProgress();
    }
  }

  let quickProgress = loadQuickProgress();
  const H = ZomVoxHunts;
  const P = H.progress;
  const RECORD_KEY = 'zomvoxCareerV1';
  let career;
  try {
    career = H.load(JSON.parse(localStorage.getItem(RECORD_KEY)) || { legacy: quickProgress.stats.quickHuntRuns });
  } catch (_) {
    career = H.load();
  }
  const huntUI = createHuntUI({ record: career, label: currentBiomeLabel, clock: formatRunTime,
    url: runShareUrl, legacy: career.legacy, sound, save: saveCareer });
  let dailyDay = null;
  let regularPerks = null;
  let attempt = null;

  const menuTagline = $('menuMessage').textContent;
  let report = null;
  let chain = null;
  // On reload, bank the last completed report unless the player already chose to continue.
  if (bankBonus()) {
    saveCareer();
    huntUI.menu();
  }
  let crates = [];
  const crateTiles = new Set();

  function saveCareer() {
    try {
      localStorage.setItem(RECORD_KEY, JSON.stringify(career));
      huntUI.setSaved(true);
      return true;
    } catch (_) {
      huntUI.setSaved(false);
      return false;
    }
  }

  // Opening a gift in another tab must not let the next hunt save erase it.
  window.addEventListener('storage', event => {
    if (event.key !== RECORD_KEY || !event.newValue || career.neonPulse) return;
    try {
      if (JSON.parse(event.newValue)?.neonPulse === true) career.neonPulse = true;
    } catch (_) { /* Ignore malformed records from other tabs. */ }
  });

  async function redeemSkinLink() {
    const hash = location.hash;
    const gift = await H.skins.redeemGift(career, hash);
    if (!gift) return;
    const saved = !gift.fresh || saveCareer();
    if (gift.fresh) trackUnlock('skin', gift.skin.id);
    if (saved && location.hash === hash) {
      try { history.replaceState(history.state, '', location.href.split('#')[0]); }
      catch (_) { /* Some embedded browsers restrict changing history. */ }
    }
    // Following a fragment in a running game must never take over a hunt.
    if (menu.style.display !== 'none') skinUI.showGift(gift, saved);
  }
  window.addEventListener('hashchange', () => {
    if (splash.style.display === 'none') redeemSkinLink();
  });

  function applyGold() {
    document.body.classList.toggle('gold-reticle', career.gold && career.goldOn);
  }
  applyGold();
  $('goldToggle').addEventListener('change', e => {
    career.goldOn = e.target.checked;
    applyGold();
    saveCareer();
  });

  function checkSideMission() {
    if (!attempt || attempt.sideAnnounced) return;
    const goal = P.objective({ ...attempt, headshots: player.headshots });
    if (!goal?.done) return;
    attempt.sideAnnounced = true;
    rewardQueue.add('mission', { label: 'Side mission · +' + P.missionXP + ' XP', title: goal.name });
  }

  function trackUnlock(kind, id) {
    trackGameEvent('unlock_achievement', { achievement_id: kind + '_' + id });
  }

  function bankBonus() {
    const oldLevel = H.rank(career.xp).level;
    const amount = H.bank(career);
    const level = H.rank(career.xp).level;
    if (level > oldLevel) trackPromotion();
    if (oldLevel < 20 && level >= 20) trackUnlock('skin', 'obsidian');
    return amount;
  }

  function trackPromotion() {
    trackGameEvent('level_up', { level: H.rank(career.xp).level });
  }

  function finishAttempt(won, reason) {
    if (!attempt) return;
    resetRewards();
    if (radioComms.dataset.drop) hideRadioComms();
    const result = H.evaluate({ ...attempt, kills: player.kills, headshots: player.headshots,
      revives: player.deaths, wounded: player.woundRecoveryTimer > 0 }, won);
    attempt = null;
    report = { result, ...H.saveResult(career, result, chain), hint: null };
    const { rewards, medals, finishes, mastered } = report;
    if (result.landed) {
      window.ZomVoxAnalytics?.levelEnd(currentLocationLabel(), won, analyticsContext({
        reason, grade: result.grade, score: result.score, best_streak: result.bestCombo,
        uplink_seconds: Math.floor(mission.uplinkSeconds), side_mission: result.side,
        side_complete: !!P.objective(result)?.done, chain_length: rewards.length
      }));
    }
    if (rewards.promoted) trackPromotion();
    for (const medal of medals) trackUnlock('medal', medal.icon);
    for (const skin of finishes) trackUnlock('skin', skin.id);
    if (mastered) trackUnlock('crest', result.biome);
    skinUI.refresh();
    chain = null;
    saveCareer();
  }

  function leaveDaily() {
    if (regularPerks) {
      Object.assign(activePerks, regularPerks);
      renderFieldPerks();
    }
    dailyDay = null;
    regularPerks = null;
  }

  function saveQuickProgress() {
    try { localStorage.setItem(QUICK_PROGRESS_KEY, JSON.stringify(quickProgress)); }
    catch (_) {}
  }

  function quickBiomeLabel(biome) {
    const label = QUICK_UNLOCK_RULES[normalizeBiome(biome)]?.label || currentBiomeLabel();
    return label + ' Island';
  }

  function isQuickBiomeUnlocked(biome) {
    return quickProgress.unlockedBiomes.includes(normalizeBiome(biome));
  }

  function applyQuickUnlockRules() {
    const newlyUnlocked = [];
    for (const biome of QUICK_BIOMES) {
      if (isQuickBiomeUnlocked(biome)) continue;
      const rule = QUICK_UNLOCK_RULES[biome];
      if (rule && typeof rule.test === 'function' && rule.test(quickProgress)) {
        quickProgress.unlockedBiomes.push(biome);
        newlyUnlocked.push(biome);
      }
    }
    if (newlyUnlocked.length) saveQuickProgress();
    return newlyUnlocked;
  }

  function unlockQuickBiome(biome) {
    const normalized = normalizeBiome(biome);
    if (!QUICK_BIOMES.includes(normalized) || isQuickBiomeUnlocked(normalized)) return [];
    quickProgress.unlockedBiomes.push(normalized);
    saveQuickProgress();
    return [normalized];
  }

  function recordQuickHuntRun(run) {
    quickProgress.stats.quickHuntRuns++;
    quickProgress.stats.totalKills += run.kills;
    quickProgress.stats.bestKills = Math.max(quickProgress.stats.bestKills, run.kills);
    quickProgress.stats.bestSurvivalSeconds = Math.max(quickProgress.stats.bestSurvivalSeconds, run.seconds);
    quickProgress.stats.bestCombo = Math.max(quickProgress.stats.bestCombo, run.bestCombo);
    if (run.bestCombo >= 5) quickProgress.stats.streakPerks++;
    saveQuickProgress();
    const newlyUnlocked = applyQuickUnlockRules();
    return newlyUnlocked;
  }

  function renderDeathUnlocks(unlockedBiomes) {
    if (!deathUnlocks) return;
    if (!unlockedBiomes || !unlockedBiomes.length) {
      deathUnlocks.classList.add('hidden');
      deathUnlocks.textContent = '';
      return;
    }
    deathUnlocks.textContent = 'Island unlocked: ' + unlockedBiomes.map(quickBiomeLabel).join(' + ');
    deathUnlocks.classList.remove('hidden');
  }

  applyQuickUnlockRules();

  // Ambient is a separate looping channel: menu ambience or one loop per biome.
  function ambientCueForBiome(biome = currentBiome()) {
    const normalized = normalizeBiome(biome);
    return 'ambient' + normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }

  function desiredAmbientCue() {
    if (!ambientEnabled || splash.style.display !== 'none' || worldRebuildState.active) return '';
    if (menu.style.display !== 'none') return 'ambientMenu';
    return ambientCueForBiome();
  }

  function updateAmbientSound(force = false) {
    const cue = desiredAmbientCue();
    if (!force && cue === activeAmbientCue) return;
    activeAmbientCue = cue;
    if (cue) window.ZomVoxSound?.playAmbient(cue);
    else window.ZomVoxSound?.stopAmbient();
  }

  function currentInfectedGoal() {
    return Math.max(1, Math.floor(mission.quickGoal || 30));
  }

  function maybeVoiceFewMore() {
    if (mission.phase !== PHASE_ZOMBIE_THREAT) return;
    const remaining = currentInfectedGoal() - player.kills;
    if (remaining === 1 && !mission.lastOneVoicePlayed) {
      mission.lastOneVoicePlayed = true;
      showRadioComms('lastOne', 2.3);
    } else if (remaining > 1 && remaining <= 3 && !mission.fewMoreVoicePlayed) {
      mission.fewMoreVoicePlayed = true;
      showRadioComms('fewMore');
    }
  }

  function updateFieldWarning() {
    if (!attempt || mission.phase !== PHASE_ZOMBIE_THREAT || !isGameLive() ||
        mission.insertionActive || radioPriority || attempt.seconds < nextWarning) return;
    const { warning } = FieldSupport.scan(player, enemies);
    const sent = warning && showRadioComms(warning, 2.5);
    nextWarning = attempt.seconds + (sent ? 20 : .3);
  }

  function maybeVoiceBitten() {
    if (mission.bittenVoicePlayed || deathState.active || player.health <= 0) return;
    mission.bittenVoicePlayed = true;
    showRadioComms('bitten', 4.4);
  }

  function maybeVoiceLowHealth() {
    if (mission.lowHealthVoicePlayed || deathState.active || player.health <= 0) return;
    if (player.health <= STARTING_HEALTH * .33) {
      mission.lowHealthVoicePlayed = true;
      showRadioComms('lowHealth', 4.2);
    }
  }

  function maybeVoiceLongRangeKill(dist) {
    if (mission.longRangeVoicePlayed || dist < LONG_RANGE_KILL_DIST) return;
    mission.longRangeVoicePlayed = true;
    showRadioComms('longRange');
  }

  function isGameLive() {
    return menu.style.display === 'none' && splash.style.display === 'none' &&
      !worldRebuildState.active && !extractionState.active && !mission.huntDecisionActive && !deathState.active;
  }

  function isBriefingOpen() {
    return mission.briefingActive;
  }

  function isUpgradeOpen() {
    return mission.upgradeActive;
  }

  function setHudObjective(title, meta) {
    mission.hudTitle = title;
    mission.hudMeta = meta;
    mission.objectiveAcknowledged = true;
  }

  function queueObjectiveBriefing(briefing) {
    mission.pendingBriefing = briefing;
    mission.objectiveAcknowledged = false;
  }

  function openObjectiveBriefing(briefing = mission.pendingBriefing) {
    if (!briefing || !objectiveBriefing) return;
    clearMovementInput();
    mission.pendingBriefing = null;
    mission.briefingActive = true;
    mission.objectiveAcknowledged = false;
    mission.briefingAfterOk = briefing.afterOk || null;
    mission.nextHudTitle = briefing.hudTitle || briefing.title;
    mission.nextHudMeta = briefing.hudMeta || briefing.meta || '';
    briefingMeta.textContent = briefing.meta || currentIslandLabel();
    briefingObjective.textContent = briefing.title;
    briefingBody.textContent = briefing.body;
    if (briefingOk) briefingOk.textContent = briefing.buttonText || 'OK';
    renderBriefingShare(briefing.shareSummary || null);
    objectiveBriefing.classList.add('show');
    document.body.classList.add('briefing-open');
    player.vel = [0, 0, 0];
    sound('briefing');
    if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
  }

  function acknowledgeObjectiveBriefing() {
    if (!mission.briefingActive) return;
    sound('confirm');
    mission.briefingActive = false;
    objectiveBriefing.classList.remove('show');
    document.body.classList.remove('briefing-open');
    if (briefingOk) briefingOk.textContent = 'OK';
    renderBriefingShare(null);
    setHudObjective(mission.nextHudTitle || '', mission.nextHudMeta || '');
    const afterOk = mission.briefingAfterOk;
    mission.briefingAfterOk = null;
    if (afterOk) afterOk();
    requestPointerLockAfterUi();
  }

  function openPerkChoice(afterChoice, options = {}) {
    const available = availablePerkChoices();
    if (!upgradeOverlay || !upgradeOptions || !available.length) {
      if (afterChoice) afterChoice();
      return;
    }
    clearMovementInput();
    mission.upgradeActive = true;
    mission.upgradeAfterChoice = afterChoice || null;
    if (upgradeMeta) upgradeMeta.textContent = options.meta || (currentIslandLabel() + ' // ' + currentBiomeLabel() + ' // Perk Selection');
    if (upgradeTitle) upgradeTitle.textContent = options.title || 'Choose Perk';
    if (upgradeBody) upgradeBody.textContent = options.body || 'Pick one perk before redeploy.';
    upgradeOptions.innerHTML = '';
    for (const choice of available) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgradeOption';
      btn.dataset.upgrade = choice.id;
      btn.innerHTML = '<span class="upgradeName"></span><span class="upgradeDesc"></span>';
      btn.querySelector('.upgradeName').textContent = choice.name;
      btn.querySelector('.upgradeDesc').textContent = choice.desc;
      btn.addEventListener('click', () => choosePerk(choice.id));
      upgradeOptions.appendChild(btn);
    }
    upgradeOverlay.classList.add('show');
    document.body.classList.add('upgrade-open');
    player.vel = [0, 0, 0];
    if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
  }

  function choosePerk(id) {
    if (!equipPerk(id)) return;
    mission.upgradeActive = false;
    upgradeOverlay.classList.remove('show');
    document.body.classList.remove('upgrade-open');
    const afterChoice = mission.upgradeAfterChoice;
    mission.upgradeAfterChoice = null;
    if (afterChoice) afterChoice();
    requestPointerLockAfterUi();
  }

  function updateWorldRebuild(dt) {
    worldRebuildState.timer = (performance.now() - worldRebuildState.startedAt) / 1000;
    const progress = Math.min(1, worldRebuildState.timer / worldRebuildState.duration);
    if (worldTitle) worldTitle.textContent = 'Rebuilding World';
    worldFill.style.width = (progress * 100).toFixed(1) + '%';
    if (progress < .38) worldText.textContent = 'Building frontier...';
    else if (progress < .76) worldText.textContent = 'Clearing old voxels...';
    else worldText.textContent = 'Generating new zombie frontier...';
    if (progress >= 1) {
      const nextSeed = worldRebuildState.seed;
      worldRebuildState.active = false;
      worldOverlay.classList.remove('show');
      generateWorld(nextSeed);
    }
  }

  function hideHuntDecisionOverlay() {
    huntUI.clear();
    if (!huntDecisionOverlay) return;
    huntDecisionOverlay.classList.remove('show');
    huntDecisionOverlay.hidden = true;
  }

  function showRadioDecisionPrompt(title, body, radioMessage, duration = 5.4) {
    if (huntDecisionTitle) huntDecisionTitle.textContent = title;
    if (huntDecisionBody) huntDecisionBody.textContent = body;
    if (huntAccept) huntAccept.textContent = 'Yes';
    if (huntDecline) huntDecline.textContent = 'No';
    if (huntDecisionOverlay) {
      huntDecisionOverlay.hidden = false;
      void huntDecisionOverlay.offsetWidth;
      huntDecisionOverlay.classList.add('show');
    }
    showRadioComms(radioMessage, duration);
  }

  function showHuntDecisionPrompt() {
    if (mission.huntDecisionShown) return;
    mission.huntDecisionShown = true;
    const won = report.result.won;
    showRadioDecisionPrompt(won ? 'Extracted' : 'Signal lost', '', '', 0);
    hideRadioComms();
    report.hint = H.almostUnlocked(career, report.result.biome);
    huntUI.result(report);
    trackReport('hunt_report');
  }

  function trackReport(event, choice) {
    const { hint, result, rewards } = report;
    trackGameEvent(event, {
      choice, grade: result.grade, chain_length: rewards.length,
      hint_kind: hint?.kind || 'none',
      hint_id: hint ? hint.kind + '_' + hint.id : undefined,
      unlocked: !!(report.medals.length || report.mastered || report.finishes.length)
    });
  }

  function beginHuntCompleteDecision() {
    clearMovementInput();
    mission.huntDecisionActive = true;
    mission.huntDecisionTimer = 0;
    mission.huntDecisionShown = false;
    extractionFlareTimer = 0;
    player.vel = [0, 0, 0];
    if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
  }

  function chooseNextHunt() {
    const next = dailyDay === null ? pickRandomHunt() : H.daily();
    if (dailyDay !== null) {
      dailyDay = next.day;
      resetActivePerks();
    }
    mission.quickBiome = next.biome;
    mission.quickGoal = next.goal;
    return next;
  }

  function beginExtractionRedeploy() {
    if (report.rewards.length) {
      chain = H.continueChain(career, report.rewards.length);
      saveCareer();
    }
    const next = chooseNextHunt();
    trackHuntStarted(next, dailyDay !== null ? 'retry' : chain ? 'continue' : 'new_hunt');
    hideHuntDecisionOverlay();
    hideRadioComms();
    mission.huntDecisionActive = false;
    mission.huntDecisionTimer = 0;
    mission.huntDecisionShown = false;
    extractionState.active = true;
    extractionState.timer = 0;
    extractionState.seed = next.seed;
    clearMovementInput();
    player.vel = [0, 0, 0];
    document.body.classList.remove('hunt-complete-fade');
    document.body.classList.add('extraction-fade', 'stage-transition');
    if (worldTitle) worldTitle.textContent = 'Command Link';
    worldText.textContent = 'Contacting command...';
    worldFill.style.width = '0%';
    worldOverlay.classList.add('show');
  }

  function declineHuntDecision() {
    if (!mission.huntDecisionShown) return;
    trackReport('hunt_decision', report.rewards.length ? 'bank' : 'return');
    sound('confirm');
    hideHuntDecisionOverlay();
    hideRadioComms();
    mission.huntDecisionActive = false;
    mission.huntDecisionTimer = 0;
    mission.huntDecisionShown = false;
    document.body.classList.remove('hunt-complete-fade');
    const oldLevel = H.rank(career.xp).level;
    const banked = bankBonus();
    if (banked) {
      saveCareer();
      skinUI.refresh();
    }
    leaveDaily();
    returnToMainMenu('Returning to base.');
    if (banked) {
      const rank = H.rank(career.xp);
      huntUI.bankNotice(oldLevel < 20 && rank.level >= 20 ? 'Obsidian skin unlocked' : rank.level > oldLevel ? 'Rank up · ' + rank.name : '+' + banked + ' XP banked');
    }
  }

  function acceptHuntDecision() {
    if (!mission.huntDecisionShown) return;
    trackReport('hunt_decision', dailyDay !== null ? 'retry' : report.rewards.length ? 'continue' : 'new_hunt');
    sound('confirm');
    beginExtractionRedeploy();
    if (!touchMode) requestPointerLockSafe();
  }

  function updateHuntDecision(dt) {
    mission.huntDecisionTimer += dt;
    emitExtractionFlare(dt);
    updateParticles(dt);
    if (mission.huntDecisionTimer >= .85) showHuntDecisionPrompt();
  }

  function updateExtractionRedeploy(dt) {
    extractionState.timer += dt;
    const progress = Math.min(1, extractionState.timer / extractionState.duration);
    worldFill.style.width = (progress * 100).toFixed(1) + '%';
    if (progress < .38) worldText.textContent = 'Contacting command...';
    else if (progress < .76) worldText.textContent = report?.result.won ? 'Extraction confirmed...' : 'Restoring signal...';
    else worldText.textContent = 'Preparing redeploy...';
    updateParticles(dt);
    if (progress >= 1) {
      const nextSeed = extractionState.seed;
      extractionState.active = false;
      extractionState.seed = null;
      document.body.classList.remove('extraction-fade');
      beginWorldRebuild(nextSeed);
    }
  }

  async function requestMobileFullscreen() {
    if (!touchMode || !settingFullscreen.checked || document.fullscreenElement) return;
    const target = document.documentElement;
    try {
      if (target.requestFullscreen) await target.requestFullscreen({ navigationUI: 'hide' });
      else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
    } catch (_) {}
  }

  function isStandaloneApp() {
    return window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      navigator.standalone === true;
  }

  function isMobileLikeDevice() {
    return touchMode || matchMedia('(pointer: coarse)').matches;
  }

  function canOfferInstallChoice() {
    return !isStandaloneApp() && isMobileLikeDevice();
  }

  function markInstalledOnce() {
    try {
      localStorage.setItem(INSTALLED_ONCE_KEY, '1');
    } catch (_) {}
  }

  function updateInstallButton() {
    if (!installApp) return;
    installApp.hidden = !canOfferInstallChoice() || !deferredInstallPrompt;
  }

  async function installZomVox() {
    if (!deferredInstallPrompt) {
      showToast('Install from your browser menu when available.');
      return;
    }
    sound('confirm');
    deferredInstallPrompt.prompt();
    let choice = null;
    try {
      choice = await deferredInstallPrompt.userChoice;
    } catch (_) {}
    deferredInstallPrompt = null;
    if (choice && choice.outcome === 'accepted') {
      markInstalledOnce();
      showToast('Installed. Open ZomVox from your home screen for app mode.');
    }
    trackGameEvent('install_prompt_result', {
      outcome: choice?.outcome || 'dismissed'
    });
    updateInstallButton();
  }

  function showPwaUpdatePrompt() {
    if (!updatePrompt || pwaUpdatePrompted) return;
    pwaUpdatePrompted = true;
    updatePrompt.hidden = false;
  }

  function reloadForPwaUpdate() {
    if (updateReload) updateReload.disabled = true;
    window.location.reload();
  }

  function registerPwaHooks() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        let hadServiceWorkerController = !!navigator.serviceWorker.controller;
        navigator.serviceWorker.register('sw.js').then(registration => {
          if (registration.waiting && navigator.serviceWorker.controller) showPwaUpdatePrompt();
          registration.addEventListener('updatefound', () => {
            const worker = registration.installing;
            if (!worker) return;
            worker.addEventListener('statechange', () => {
              if (worker.state === 'installed' && navigator.serviceWorker.controller) showPwaUpdatePrompt();
            });
          });
        }).catch(() => {});
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (hadServiceWorkerController && navigator.serviceWorker.controller) showPwaUpdatePrompt();
          hadServiceWorkerController = !!navigator.serviceWorker.controller;
        });
      });
    }
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      deferredInstallPrompt = event;
      updateInstallButton();
      trackGameEvent('install_prompt_available');
    });
    window.addEventListener('appinstalled', () => {
      markInstalledOnce();
      deferredInstallPrompt = null;
      updateInstallButton();
      showToast('Installed. Open ZomVox from your home screen for app mode.');
      trackGameEvent('pwa_installed');
    });
    if (isStandaloneApp()) markInstalledOnce();
    updateInstallButton();
  }

  function vibrate(pattern) {
    if (!settingHaptics.checked || document.hidden || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(pattern); } catch (_) { /* Unsupported in some embedded browsers. */ }
  }

  function initSettings() {
    const supportsHaptics = touchMode && typeof navigator.vibrate === 'function';
    $('hapticsOption').hidden = !supportsHaptics;
    settingHaptics.checked = supportsHaptics && !reducedMotion.matches;
    settingWeather.checked = !reducedMotion.matches;
    for (const input of [settingWeather, settingHaptics]) {
      if (input === settingHaptics && !supportsHaptics) continue;
      const key = 'zomvox.' + input.id;
      try {
        const saved = localStorage.getItem(key);
        if (saved !== null) input.checked = saved === 'true';
      } catch (_) {}
      input.addEventListener('change', () => {
        try { localStorage.setItem(key, String(input.checked)); } catch (_) {}
        if (input === settingHaptics) vibrate(18);
      });
    }
    settingFullscreen.checked = touchMode;
    [settingHealth, settingAmmo, settingControls, settingSound, settingAmbient].forEach(el => {
      el.addEventListener('change', applySettings);
    });
    applySettings();
  }

  const skinDialog = $('skinDialog');
  const skinStage = $('skinStage');
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor((skinDialog.open ? canvas.clientWidth : innerWidth) * dpr);
    const h = Math.floor((skinDialog.open ? canvas.clientHeight : innerHeight) * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      // Discard touches anchored to the old layout without interrupting the hunt.
      if (touchMode && (canvas.width < canvas.height) !== (w < h)) {
        resetStick();
        touchInput.lookId = null;
        touchShoot.classList.remove('active');
        touchC4.classList.remove('active');
      }
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }
  window.addEventListener('resize', resize);
  resize();

  function createShader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function createProgram(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, createShader(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, createShader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  const drawSky = IslandSky.renderer(gl, createProgram, makeMesh);

  const voxelVS = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec2 aUv;
    attribute float aType;
    uniform mediump float uTime;
    uniform mat4 uMVP;
    varying vec3 vNormal;
    varying vec3 vWorld;
    varying vec2 vUv;
    varying float vType;
    varying float vShade;
    void main(){
      vNormal = aNormal;
      vWorld = aPosition;
      vUv = aUv;
      vType = floor(aType);
      vShade = 1.0 - fract(aType);
      if (vType >= 49.0 && vType <= 52.0) {
        float wind = sin(1.7 * uTime + aPosition.x * .83 + aPosition.z * .45);
        vWorld.x += wind * .085 * fract(aPosition.y);
      }
      gl_Position = uMVP * vec4(vWorld, 1.0);
    }
  `;
  const voxelFS = `
    precision mediump float;
    varying vec3 vNormal;
    varying vec3 vWorld;
    varying vec2 vUv;
    varying float vType;
    varying float vShade;
    uniform vec3 uCam;
    uniform float uTime;
    uniform vec3 uLightDir;
    uniform vec2 uAtmosphere;
    uniform vec3 uSky;
    uniform float uDay;
    uniform float uFog;
    uniform float uWaterStyle;
    uniform vec3 uBeacon;
    uniform sampler2D uSurface;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    float gridLine(vec2 uv){
      float b = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
      return smoothstep(0.0, 0.035, b);
    }
// UVs on each broad panel run left to right and bottom to top. Paint the
    // warning directly on the steel so it cannot flicker against the surface.
    vec3 drumFinish(float t, vec3 n, vec2 uv) {
      vec3 ink = vec3(.032,.038,.033);
      vec3 enamel = vec3(1.,.65,.045);
      vec2 p = uv - .5;
      float r = length(p);
      if (t < 106.5) {
        // Three 60-degree blades with a clear gap around the central disc.
        float slope = abs(p.x)*1.732;
        float blade = max(min(p.y,slope-p.y),-p.y-slope);
        float trefoil = smoothstep(-.005,.005,blade) * smoothstep(.10,.11,r)
                        * (1.-smoothstep(.347,.357,r)) + 1.-smoothstep(.066,.076,r);
        float border = smoothstep(.401,.41,r) * (1.-smoothstep(.428,.437,r));
        vec3 sign = mix(vec3(1.,.835,.058),ink,max(trefoil,border));
        return mix(sign,enamel,smoothstep(.44,.47,r));
      }
      if (t < 107.5) {
        vec2 flake = floor(uv * vec2(28.,47.));
        float wear = hash(flake);
        float edge = max(abs(p.x),abs(p.y));
        enamel *= .81 + .19*uv.y;
        if (edge > .42 && wear > .77) enamel *= vec3(.65,.51,.47);
        if (uv.y > .024 && uv.y < .115) {
          float stripe = step(.5,fract(uv.x*3. - uv.y*5.));
          enamel = mix(ink,vec3(1.,.77,.08),stripe);
        }
        return enamel;
      }
      if (t < 108.5) {
        vec3 steel = vec3(.27,.32,.36);
        if (abs(n.y) > .5) return steel * (1.+.49*n.y);
        float lip = step(.73,uv.y) + .5*step(.89,uv.y);
        float seam = step(uv.y,.24);
        return steel * (.82 + lip - .49*seam);
      }
      // Inset lid and concentric rolled lip.
      return mix(enamel*.71,ink,.78*step(.393,r));
    }
    float rvNoise(vec2 p){
      vec3 q = fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    vec3 rvFinish(float t, vec3 n, vec2 uv){
      vec2 st = vec2(abs(n.z)>.5 ? vWorld.x : vWorld.z, vWorld.y);
      if(abs(n.y)>.5) st=vWorld.xz;
      vec2 cell=floor(st*22.);
      float grit=rvNoise(cell);
      float patchNoise=rvNoise(floor(cell*.19));
      float line=rvNoise(vec2(cell.x,1.));
      float streak=rvNoise(floor(cell*vec2(.5,.068)));
      float edge=min(uv.y,1.-uv.y);
      vec3 iron=mix(vec3(.27,.095,.041),vec3(.68,.281,.087),grit*.77);
      vec3 cream=vec3(.884,.805,.652);
      vec3 teal=vec3(.106,.405,.378);
      if(t < 114.5){
        vec3 coat=t<110.5 ? cream : t<111.5 ? teal : t<112.5 ? vec3(.85,.34,.14) : t<113.5 ? vec3(.28,.16,.094) : vec3(.52,.49,.403);
        float rot=grit*.25 + patchNoise*.31 + streak*.42 + line*.13;
        rot+=.26*(1.-smoothstep(.0,.126,edge))+.08*step(.42,abs(uv.x-.5));
        if(t>112.5) rot+=.085;
        float runoff=.3*step(.66,rot) + .18*step(.85,line);
        coat=mix(coat,iron,runoff);
        coat=mix(coat,iron,smoothstep(.791,.86,rot));
        if(abs(n.y)<.5 && t<112.5){
          float ridge=fract(st.y*6.);
          coat*=.90+.1*ridge-.18*step(.895,ridge)+.11*step(ridge,.092);
        }
        return coat;
      }
      if(t<115.5) return mix(vec3(.155,.074,.047),iron,.75*patchNoise+.22*grit);
      if(t<116.5) return vec3(.061,.057,.055);
      if(t<117.5) return vec3(.148,.152,.143);
      if(t<118.5){
         float sh=fract(uv.x+.34*uv.y);
         vec3 glass=mix(vec3(.048,.13,.145),vec3(.19,.38,.42),uv.y);
         glass+=vec3(.116,.135,.111)*(step(.6,sh)-step(.73,sh)+.52*step(.80,sh));
         glass+=vec3(.33,.27,.171)*step(.78,uv.x)*.41;
         return glass*(.75+.23*step(.11,fract(uv.y*8.)));
      }
      if(t<119.5) return vec3(.51,.305,.151)*(.77+.47*rvNoise(floor(vec2(uv.x*6.,uv.y*23.))));
      if(t<120.5) return vec3(.72,.107,.034);
      if(t<121.5) return vec3(1.,.91,.667);
      if(t<122.5) return vec3(.54,.478,.35);
      return vec3(.85,.54,.17);
    }
    vec3 pickupAccent(float t){
      if(t < 124.5) return vec3(.73,1.,.41);
      if(t < 125.5) return vec3(1.,.69,.095);
      if(t < 126.5) return vec3(.23,.89,1.);
      return vec3(1.,.12,.12);
    }
    vec3 baseColor(float t, vec3 n){
      // Cruise passengers use shaded skin and fabric, separate from pickup glow.
      if(t > 127.5){
        if(t < 128.5) return vec3(.38,.21,.15);
        if(t < 129.5) return vec3(.59,.35,.24);
        if(t < 130.5) return vec3(.80,.52,.37);
        if(t < 131.5) return vec3(.94,.69,.54);
        if(t < 132.5) return vec3(.99,.81,.69);
        if(t < 133.5) return vec3(.95,.19,.21);
        if(t < 134.5) return vec3(.04,.68,.75);
        if(t < 135.5) return vec3(.13,.33,.84);
        if(t < 136.5) return vec3(.94,.52,.08);
        if(t < 137.5) return vec3(.67,.24,.65);
        if(t < 138.5) return vec3(.95,.91,.76);
        return vec3(.92,.29,.51);
      }
      if(t > 123.5) return pickupAccent(t);
      if(t > 109.5) return rvFinish(t,n,vUv);
      if(t > 105.5) return drumFinish(t,n,vUv);
      if(t < 1.5){ if(n.y > 0.55) return vec3(0.23, 0.60, 0.24); return vec3(0.40, 0.28, 0.16); }
      if(t < 2.5) return vec3(0.46, 0.29, 0.16);
      if(t < 3.5) return vec3(0.50, 0.53, 0.56);
      if(t < 4.5) return vec3(0.52, 0.30, 0.12);
      if(t < 5.5) return vec3(0.12, 0.46, 0.19);
      if(t < 6.5) return vec3(0.78, 0.67, 0.36);
      if(t < 7.5){
        if(uWaterStyle > 1.5) return vec3(0.20, 0.29, 0.13); /* swamp water */
        return mix(vec3(0.10, 0.37, 0.70), vec3(0.90, 0.13, 0.04), uWaterStyle);
      }
      if(t < 8.5) return vec3(0.62, 0.20, 0.16);
      if(t < 9.5) return vec3(1.00, 0.74, 0.25);
      if(t < 10.5) return vec3(0.14, 0.65, 0.19); /* enemy green */
      if(t < 11.5) return vec3(0.08, 0.36, 0.11); /* enemy dark */
      if(t < 12.5) return vec3(1.00, 0.10, 0.07); /* eyes */
      if(t < 13.5) return vec3(0.88, 0.70, 0.18); /* ammo */
      if(t < 14.5) return vec3(0.86, 0.88, 0.82); /* metal */
      if(t < 15.5) return vec3(1.0, 0.45, 0.18); /* particles */
      if(t < 16.5) return vec3(0.95, 0.96, 0.92); /* health box */
      if(t < 17.5) return vec3(0.92, 0.03, 0.04); /* health cross */
      if(t < 18.5) return vec3(0.21, 0.72, 0.18); /* bright zombie */
      if(t < 19.5) return vec3(0.55, 0.54, 0.10); /* yellow zombie */
      if(t < 20.5) return vec3(1.00, 0.82, 0.10); /* yellow eyes */
      if(t < 21.5) return vec3(0.025, 0.055, 0.025); /* closed eyes */
      if(t < 22.5) return vec3(0.30, 0.32, 0.31); /* cracked stone */
      if(t < 23.5) return vec3(0.38, 0.95, 0.24); /* toxin smoke */
      if(t < 24.5) return vec3(0.90, 0.02, 0.015) * (0.42 + (sin(uTime * 5.8) * 0.5 + 0.5) * 0.78); /* red beacon */
      if(t < 25.5) return vec3(0.15, 0.50, 0.18); /* cactus */
      if(t < 26.5) return vec3(0.22, 0.18, 0.12); /* swamp mud */
      if(t < 27.5) return vec3(0.12, 0.13, 0.13); /* ash */
      if(t < 28.5) return vec3(0.18, 0.13, 0.09); /* dead wood */
      if(t < 29.5) return vec3(0.20, 0.015, 0.012); /* dead beacon */
      if(t < 30.5) return vec3(1.0, 0.86, 0.16) * (0.62 + (sin(uTime * 6.8) * 0.5 + 0.5) * 0.42); /* shutdown pad */
      if(t < 31.5) return vec3(0.86, 0.91, 0.92); /* snow */
      if(t < 32.5) return vec3(0.56, 0.82, 0.96); /* frozen water */
      if(t < 33.5) return vec3(0.06, 0.25, 0.13); /* pine needles */
      if(t < 34.5) return vec3(0.94, 0.97, 0.98); /* voxel cloud */
      if(t < 35.5) return vec3(0.43, 0.47, 0.44); /* grey zombie */
      if(t < 36.5) return vec3(0.25, 0.28, 0.26); /* dark grey zombie */
      if(t < 37.5) return vec3(0.16, 0.31, 0.15); /* ammo camo green */
      if(t < 38.5) return vec3(0.07, 0.16, 0.08); /* ammo camo shadow */
      if(t < 39.5) return vec3(0.015, 0.025, 0.014); /* zombie mouth */
      if(t < 40.5) return vec3(0.82, 0.86, 0.72); /* zombie teeth */
      if(t < 41.5) return vec3(0.68, 0.74, 0.76) * (0.78 + (sin(uTime * 2.4) * 0.5 + 0.5) * 0.20); /* active spire metal */
      if(t < 42.5) return vec3(0.24, 0.62, 1.00); /* perk blue */
      if(t < 43.5) return vec3(1.0, 0.45, 0.18); /* warm particles */
      if(t < 44.5) return vec3(0.035, 0.038, 0.040); /* asphalt */
      if(t < 45.5) return vec3(0.82, 0.82, 0.72); /* runway paint */
      if(t < 46.5) return vec3(0.44, 0.16, 0.66); /* toxic spitter zombie */
      if(t < 47.5) return vec3(0.22, 0.08, 0.34); /* dark spitter limbs */
      if(t < 48.5) return uBeacon;
      if(t < 49.5) return vec3(0.35, 0.64, 0.14); /* meadow */
      if(t < 50.5) return vec3(0.52, 0.61, 0.22); /* reeds */
      if(t < 51.5) return vec3(0.68, 0.45, 0.20); /* dry grass */
      if(t < 52.5) return vec3(0.98, 0.65, 0.08); /* wildflower */
      if(t < 53.5) return vec3(0.86, 0.16, 0.17); /* cap */
      if(t < 54.5) return vec3(0.25, 0.31, 0.33); /* basalt */
      if(t < 55.5) return vec3(0.36, 0.81, 0.92); /* frost */
      if(t < 56.5) return vec3(0.94, 0.21, 0.03); /* cinder */
      // Dustfield terminal materials, in terminal.js palette order.
      if(t < 57.5) return vec3(.095, .17, .21);
      if(t < 58.5) return vec3(.06, .55, .55);
      if(t < 59.5) return vec3(1.0, .61, .115);
      if(t < 60.5) return vec3(.92, .84, .67);
      if(t < 61.5) return vec3(.56, .59, .56);
      if(t < 62.5) return vec3(.99, .88, .58);
      if(t < 63.5) return vec3(.78, .31, .15);
      if(t < 64.5) return vec3(.24, .35, .38);
      if(abs(t - 66.0) < .5) return vec3(.52, .83, .9); /* window */
      // Plant materials are visual only. See vegetation.js.
      if(t < 67.5) return vec3(.55, .32, .16); /* bark */
      if(t < 68.5) return vec3(.26, .225, .22); /* char */
      if(t < 69.5) return vec3(.13, .47, .22); /* fern */
      if(t < 70.5) return vec3(.28, .65, .18); /* leaf */
      if(t < 71.5) return vec3(.58, .78, .16); /* new growth */
      if(t < 72.5) return vec3(.45, .57, .17); /* moss */
      if(t < 73.5) return vec3(.12, .38, .32); /* fir */
      if(t < 74.5) return vec3(.29, .53, .39); /* juniper */
      if(t < 75.5) return vec3(.24, .61, .30); /* cactus */
      if(t < 76.5) return vec3(.38, .67, .23); /* desert lime */
      if(t < 77.5) return vec3(1., .18, .28); /* coral */
      if(t < 78.5) return vec3(1., .88, .54); /* pollen */
      if(t < 79.5) return vec3(1., .51, .07); /* ochre */
      if(t < 80.5) return vec3(.85, .83, .71); /* birch */
      if(t < 81.5) return vec3(.7, .22, .065); /* russet */
      if(t < 82.5) return vec3(.94, .43, .06); /* copper */
      if(t < 83.5) return vec3(1., .71, .09); /* gold */
      if(t < 84.5) return vec3(.48, .51, .44); /* forest granite */
      if(t < 85.5) return vec3(.79, .44, .23); /* sandstone */
      if(t < 86.5) return vec3(.44, .50, .57); /* slate */
      if(t < 87.5) return vec3(.36, .42, .33); /* bog stone */
      if(t < 88.5) return vec3(.28, .25, .27); /* volcanic rock */
      if(t < 89.5) return vec3(.46, .59, .68); /* blue granite */
      if(t < 90.5) return vec3(.66, .48, .33); /* desert limestone */
      if(t < 91.5) return vec3(.12, .44, .55); /* tower glazing */
      if(t < 92.5) return vec3(.94, .69, .4); /* sandstone cap */
      if(t < 93.5) return vec3(.73, .76, .75); /* quartz */
      if(t < 94.5) return vec3(.79, .65, .43); /* caliche */
      if(t < 95.5) return vec3(1.,.45,.18);
      if(t < 96.5) return vec3(.15,.37,.42); /* torn teal */
      if(t < 97.5) return vec3(.39,.17,.14); /* rust */
      if(t < 98.5) return vec3(.29,.32,.36); /* plate */
      if(t < 99.5) return vec3(.095,.13,.17); /* canvas */
      if(t < 100.5) return vec3(.29,.36,.18); /* field jacket */
      if(t < 101.5) return vec3(.16,.18,.22); /* racing jacket */
      if(t < 102.5) return vec3(.062,.099,.081); /* hair */
      if(t < 103.5) return vec3(.71,.64,.48); /* weathered brass */
      if(t < 104.5) return vec3(1.,.76,.34); /* iris */
      return vec3(.54,.085,.12); /* tongue */
    }
    void main(){
      vec3 n = normalize(vNormal);
      vec3 color = baseColor(vType, n);
      float grain = hash(floor(vec2(vWorld.x * 6.0 + vWorld.y * 1.7, vWorld.z * 6.0 - vWorld.y * 2.3)));
      color *= 0.88 + grain * 0.18;
      if(vType > 6.5 && vType < 7.5){
        float ripple = sin((vWorld.x * 2.4 + vWorld.z * 2.1 + uTime * 2.6)) * 0.04;
        vec3 waterShade = uWaterStyle > 1.5 ? vec3(0.05, 0.08, 0.01) : mix(vec3(0.03, 0.12, 0.18), vec3(0.22, 0.03, 0.0), uWaterStyle);
        color += waterShade + ripple;
      }
      if(vType < 1.5 && n.y > 0.55){
        float tuft = step(0.60, hash(floor(vWorld.xz * 4.0)));
        float fleck = step(0.74, hash(floor(vWorld.xz * 11.0 + vec2(5.0, 13.0))));
        float blade = step(0.82, hash(floor(vec2(vWorld.x * 18.0, vWorld.z * 7.0))));
        color = mix(color, color * vec3(0.72, 0.92, 0.66), tuft * 0.36);
        color += vec3(0.04, 0.10, 0.015) * fleck;
        color -= vec3(0.025, 0.055, 0.01) * blade;
        vec2 sod = floor(vWorld.xz * 4.) * .25;
        float clearing = sin(sod.x * 1.2 + sin(sod.y)) + sin(sod.y * 1.7 - sod.x * .3);
        color += vec3(.115,.059,-.032) * smoothstep(.32,1.85,clearing + .34 * fleck);
      }
      if((vType < 1.5 && n.y <= 0.55) || (vType > 1.5 && vType < 2.5)){
        // Bias the constant face axis away from exact texel boundaries.
        vec3 soil = vWorld + n*.017;
        float dirtDark = step(0.68, hash(floor(soil.xy * 5.0 + soil.zz)));
        float dirtWarm = step(0.76, hash(floor(vec2(soil.x * 7.0 - soil.y, soil.z * 6.0 + 9.0))));
        float dirtStone = step(0.86, hash(floor(soil.zy * 8.0 + vec2(11.0, 3.0))));
        color -= vec3(0.08, 0.045, 0.025) * dirtDark;
        color += vec3(0.10, 0.055, 0.020) * dirtWarm;
        color += vec3(0.045, 0.050, 0.055) * dirtStone;
      }
      if(vType < 1.5 && abs(n.y) < 0.25){
        vec3 soil = vWorld + n*.017;
        float sidePatch = hash(floor(vec2(soil.x * 2.0 + soil.z * 2.4, soil.y * 3.0)));
        float drip = step(0.74, hash(floor(vec2(soil.x * 5.5 - soil.z, soil.z * 5.5 + 4.0))));
        float grassEdge = 0.66 + sidePatch * 0.10 - drip * 0.17;
        float sideGrass = step(grassEdge, vUv.y);
        vec3 sideGrassColor = vec3(0.15, 0.49, 0.16) * (0.86 + sidePatch * 0.28);
        color = mix(color, sideGrassColor, sideGrass * 0.90);
      }
      if(vType > 3.5 && vType < 4.5){
        float bark = hash(floor(vec2((vWorld.x + vWorld.z) * 9.0, vWorld.y * 0.6)));
        color *= 0.68 + bark * 0.54;
      }
      if(vType > 4.5 && vType < 5.5){
        color *= 0.8 + hash(floor(vWorld.xz * 3.0 + vWorld.yy * 4.0)) * 0.5;
      }
      if(vType > 5.5 && vType < 6.5){
        vec2 sand = floor((vWorld.xz + .017*n.xz) * 9.) / 9.;
        float drift = sin(5. * sand.x + 1.8 * sand.y + 1.55 * sin(sand.y * 1.32 + sand.x));
        color += vec3(.068,.055,.024) * drift;
        color += vec3(.06,.05,.03) * step(.78, drift);
        color *= 1. - .22 * step(.974, hash(sand));
      }
      if(abs(vType - 26.) < .5 && n.y > .5){
        vec2 mud = floor(vWorld.xz * 6.) / 6.;
        float wet = sin(mud.x * 1.55 + sin(mud.y * 2.)) + sin(mud.y * 3.4);
        color = mix(color, vec3(.15,.225,.19), smoothstep(1.2,1.52,wet));
        color += vec3(.058,.09,.033) * step(.79, hash(floor(mud * 2.)));
        color += vec3(.054,.093,.092) * step(1.72, wet) * step(.45, hash(vec2(floor(mud.x),mud.y)));
      }
      if(vType > 30.5 && vType < 32.5 && n.y > .5){
        vec2 frost = floor(vWorld.xz * 10.) / 10.;
        float ridge = sin(frost.x * 1.4 + sin(frost.y * 2.2) + frost.y * 3.);
        color -= vec3(.098,.058,.009) * step(.6, ridge);
        if(vType > 31.5) color += .18 * step(.975, fract(frost.x * .38 + ridge * .15));
      }
      if(abs(vType - 27.) < .5 && n.y > .5){
        float fleck = hash(floor(vWorld.xz * 7.));
        color += vec3(.105,.075,.06) * step(.89, fleck);
      }
      if(vType > 83.5 && vType < 90.5){
        // World-aligned beds run across adjacent blocks. Small offsets
        // break their edges into chips at a finer scale than the block grid.
        // Offset the sampling plane slightly so the constant face coordinate
        // cannot jump between two cells under perspective interpolation.
        vec3 p = floor(vWorld * 8. + .17) * .125;
        float u = p.x + p.z;
        float v = abs(n.y) > .5 ? p.z : p.y;
        float grainId = hash(vec2(u, v));
        float bed = v * 1.45 + u * .21 + .11 * sin(u * 1.7) + grainId * .1;
        float layer = hash(vec2(floor(bed), floor(u * .31)));
        float fracture = fract(u * .53 + floor(bed) * .22 + grainId * .08);
        color *= .79 + layer * .34 + grainId * .13;
        color *= 1. - .22 * step(.84, fract(bed));
        color *= 1. - .32 * step(.94, fracture);
        if(fract(bed) < .125 && layer > .61){
          if(abs(vType - 88.) < .5) color += vec3(.71,.13,.018);
          else color += vec3(.19,.164,.12);
        }
        if(abs(vType - 84.) < .5 || abs(vType - 87.) < .5){
          float moss = step(.62, hash(floor(vec2(u, v) * 1.7)));
          color = mix(color, vec3(.31,.46,.12), moss * .58);
        }
        if(abs(vType - 89.) < .5 && n.y > .5) color += .2 * step(.41, layer);
      }
      if(abs(vType - 91.) < .5){
        float reflection = fract(vUv.x - vUv.y * .38);
        color = mix(vec3(.05,.18,.24), vec3(.2,.66,.78), vUv.y);
        color += vec3(.18,.24,.24) * step(.8, reflection);
        color += vec3(.15,.24,.27) * step(.956, vUv.y);
        float console = step(vUv.y,.14) * step(.34,hash(floor(vec2(vUv.x * 12., vUv.y * 21.))));
        color += console * vec3(.88,.53,.12) * (1. - .7 * uDay);
      }
      if(vType > 24.5 && vType < 25.5 && abs(n.y) < 0.5){
        vec2 rib = vec2((vWorld.x + vWorld.z) * 8.0, vWorld.y * 5.0);
        color *= .78 + .26 * mod(floor(rib.x), 2.0);
        color += .24 * step(.94, hash(floor(rib))) * step(.65, fract(rib.x));
      }
      if(vType > 8.5 && vType < 9.5) color += vec3(0.55, 0.38, 0.05);
      if(vType > 11.5 && vType < 12.5) color += vec3(0.70, 0.02, 0.0);
      if(vType > 14.5 && vType < 15.5) color += vec3(0.50, 0.15, 0.04);
      if(vType > 16.5 && vType < 17.5) color += vec3(0.35, 0.0, 0.0);
      if(vType > 19.5 && vType < 20.5) color += vec3(0.55, 0.35, 0.0);
      if(vType > 21.5 && vType < 22.5) color *= 0.70 + step(0.58, hash(floor(vWorld.xz * 3.0 + vWorld.yy))) * 0.42;
      if(vType > 23.5 && vType < 24.5) color += vec3(0.70, 0.0, 0.0) * (sin(uTime * 5.8) * 0.5 + 0.5);
      if(vType > 24.5 && vType < 25.5) color += vec3(0.02, 0.08, 0.02);
      if(vType > 26.5 && vType < 27.5) color *= 0.78 + step(0.62, hash(floor(vWorld.xz * 2.6 + vWorld.yy))) * 0.35;
      if(vType > 29.5 && vType < 30.5) color += vec3(0.45, 0.32, 0.02) * (sin(uTime * 6.8) * 0.5 + 0.5);
      if(vType > 40.5 && vType < 41.5) color += vec3(0.07, 0.12, 0.10) * (sin(uTime * 2.4) * 0.5 + 0.5);
      if(vType > 30.5 && vType < 31.5) color += vec3(0.05, 0.06, 0.07) * max(n.y, 0.0);
      if(vType > 31.5 && vType < 32.5) color += vec3(0.08, 0.16, 0.18) * max(n.y, 0.0);
      if(vType > 32.5 && vType < 33.5) color *= 0.82 + step(0.62, hash(floor(vWorld.xz * 3.2 + vWorld.yy))) * 0.25;
      if(vType > 33.5 && vType < 34.5) color *= 0.88 + max(n.y, 0.0) * 0.16;
      if(vType > 34.5 && vType < 35.5) color *= 0.82 + step(0.58, hash(floor(vWorld.xz * 3.0 + vWorld.yy))) * 0.24;
      if(vType > 36.5 && vType < 38.5) color *= 0.82 + step(0.52, hash(floor(vWorld.xz * 7.0 + vWorld.yy))) * 0.30;
      if(vType > 66.5 && vType < 83.5){
        float across = vWorld.x + vWorld.z;
        if(vType < 68.5){
          vec2 grainCell = floor(vec2(across * 10., vWorld.y * .78));
          color *= .69 + .55 * hash(grainCell);
          if(abs(n.y) > .5) color *= 1.24;
          if(vType > 67.5 && abs(n.y) < .5){
            // Broken ember seams in scorched bark.
            float band = floor(vWorld.y * 3.);
            float seam = fract(across + .16 * hash(vec2(band, 7.)));
            float heat = hash(vec2(floor(across), floor(vWorld.y * .87)));
            if(seam < .046 && heat > .61) color = vec3(1.5, .31 + .11 * sin(uTime * 2. + band), .025);
          }
        } else if(abs(vType - 80.) < .5){
          float knot = hash(floor(vec2(across * 2.3, vWorld.y * 9.)));
          color *= 1. - .77 * step(.84, knot);
        } else if(vType < 74.5 || vType > 80.5){
          // Separate light-catching leaf clusters from the cooler undersides.
          vec2 cell = floor(vec2(across + vWorld.y * .4, vWorld.y - vWorld.z) * 4.);
          color *= .79 + .41 * hash(cell);
          color += vec3(.065,.08,.012) * step(.84, hash(floor(cell * .5)));
          color *= 1. + n.y * .16;
        } else if(vType < 76.5 && abs(n.y) < .5){
          float rib = across * 6.;
          float spine = fract(vWorld.y * 3. + .5 * mod(floor(rib), 2.));
          color *= .68 + .35 * step(.24, fract(rib));
          if(abs(fract(rib) - .64) < .095 && abs(spine - .5) < .075) color = vec3(.9,.81,.46);
        }
      }
      if(abs(vType-10.) < .5 || abs(vType-18.) < .5 || abs(vType-19.) < .5 || abs(vType-46.) < .5){
        vec2 cell = floor(vUv * 11.);
        float spot = mod(cell.x*7. + cell.y*13. + cell.x*cell.y*3., 29.) / 29.;
        color *= .96 + .2*vUv.y - .17*step(.86,spot) + .08*step(8.,cell.y);
        color += vec3(.035,.055,.012) * step(.8,vUv.y);
      }
      // World-locked groups of pixels vary the soil between neighbouring
      // tiles. Fade the fine marks in the middle distance to avoid shimmer.
      if(n.y > .99 && (vType < 2.5 || abs(vType-6.) < .5 ||
          abs(vType-26.5) < 1. || abs(vType-31.) < .5 ||
          (vType > 83.5 && vType < 90.5))){
        vec3 tile = texture2D(uSurface,vWorld.xz/16.).rgb;
        float nearby = 1.-smoothstep(8.,24.,distance(uCam,vWorld));
        float flecks = step(.72,tile.g)*nearby;
        float patch = tile.r-.5;
        color *= 1.+patch*.245;
        if(vType < 2.5) color += vec3(.082,.045,-.025)*(patch+flecks);
        else if(vType < 6.5) color += vec3(.082,.041,-.016)*patch + vec3(.084,.066,.047)*flecks;
        else if(vType < 26.5) color += vec3(.042,.08,.009)*flecks;
        else if(vType < 27.5) color += vec3(.125,.057,.031)*flecks + vec3(.035,.027,.026)*patch;
        else if(vType < 31.5) color -= vec3(.112,.069,.021)*(flecks+.42*patch);
        else color += vec3(.088,.078,.057)*flecks;
        color *= 1.-.18*step(.975,tile.b)*nearby;
      }
      float edge = vType > 109.5 ? 1. : gridLine(vUv);
      color *= mix(0.58, 1.0, edge);
      float sun = max(dot(n, normalize(uLightDir)), 0.0);
      float skyBounce = max(n.y, 0.0) * mix(0.05, 0.18, uDay);
      float dusk = uAtmosphere.x, storm = uAtmosphere.y;
      float direct = sun * (1. - .46 * storm);
      float light = mix(.19, .42, uDay) + direct * mix(.32, .68, uDay) + skyBounce + .055 * storm;
      if(vType > 8.5 && vType < 9.5) light += 0.65;
      if(vType > 47.5 && vType < 48.5) light += 0.85;
      if(vType > 11.5 && vType < 12.5) light += 0.75;
      if(vType > 19.5 && vType < 20.5) light += 0.75;
      if(vType > 22.5 && vType < 23.5) light += .58;
      if(vType > 23.5 && vType < 24.5) light += 1.05;
      if(vType > 29.5 && vType < 30.5) light += 0.55;
      if(vType > 40.5 && vType < 41.5) light += 0.14 * (sin(uTime * 2.4) * 0.5 + 0.5);
      if(vType > 12.5) light += 0.22;
      if(abs(vType-10.) < .5) light += .16;
      if(vType > 55.5 && vType < 56.5) light += .55 + .2 * sin(4.0 * uTime + vWorld.x);
      if(vType > 56.5 && vType < 64.5){
        light = .34 + light * .61;
        if(abs(vType - 62.0) < .5) light = 1.24;
      }
      if(vType > 66.5 && vType < 83.5){
        light = light * .83 + mix(.07, .19, uDay);
        if(vType > 76.5 && vType < 79.5) light += .17;
      }
      if(vType > 83.5 && vType < 90.5) light -= .105;
      if(vType > 105.5 && vType < 107.5) light = .55 + .55 * light;
      if(abs(vType - 91.) < .5) light = .78 + .19 * uDay;
      // Cool skylight on shaded faces and warm directional light at low sun.
      vec3 shade = mix(vec3(.77,.88,1.16), vec3(.89,.96,1.07), uDay);
      vec3 key = mix(vec3(.79,.91,1.15), vec3(1.08,1.01,.89), uDay);
      key = mix(key,vec3(1.48,.90,.54),dusk);
      color *= mix(shade,key,clamp(direct*1.3,0.,1.)) * light * vShade;
      color += vec3(.082,.034,.011) * dusk * max(n.y,0.);
      if(vType > 95.5 && vType < 102.5) color *= .81 + .23*vUv.y;
      if(abs(vType - 104.) < .5) color = vec3(1.,.77,.38);
      if(vType > 123.5 && vType < 127.5){
        color = pickupAccent(vType) * (.98 + .08*sin(uTime*3.2));
      } else if(vType > 109.5){
        color *= .91;
        if(abs(vType-118.) < .5) color += vec3(.04,.08,.09);
      }
      if(uFog > 0.5){
        float dist = length(vWorld - uCam);
        float fog = smoothstep(14.0, 108.0, dist);
        color = mix(color, uSky, fog);
      }
      color += vec3(0.03, 0.05, 0.10) * (1.0 - uDay);
      float alpha = (vType > 29.5 && vType < 30.5) ? 0.62 : ((vType > 6.5 && vType < 7.5) ? (uWaterStyle > 1.5 ? 0.68 : mix(0.63, 0.72, uWaterStyle)) : 1.0);
      if(abs(vType - 66.0) < .5){
        float glint = fract((vWorld.x + vWorld.z - vWorld.y * .52) * .65);
        alpha = .12 + .19 * step(.89, glint);
      }
      gl_FragColor = vec4(color, alpha);
    }
  `;
  const voxelProgram = createProgram(voxelVS, voxelFS);
  const loc = {
    pos: gl.getAttribLocation(voxelProgram, 'aPosition'),
    normal: gl.getAttribLocation(voxelProgram, 'aNormal'),
    uv: gl.getAttribLocation(voxelProgram, 'aUv'),
    type: gl.getAttribLocation(voxelProgram, 'aType'),
    mvp: gl.getUniformLocation(voxelProgram, 'uMVP'),
    cam: gl.getUniformLocation(voxelProgram, 'uCam'),
    time: gl.getUniformLocation(voxelProgram, 'uTime'),
    light: gl.getUniformLocation(voxelProgram, 'uLightDir'),
    atmosphere: gl.getUniformLocation(voxelProgram, 'uAtmosphere'),
    sky: gl.getUniformLocation(voxelProgram, 'uSky'),
    day: gl.getUniformLocation(voxelProgram, 'uDay'),
    fog: gl.getUniformLocation(voxelProgram, 'uFog'),
    surface: gl.getUniformLocation(voxelProgram, 'uSurface'),
    beacon: gl.getUniformLocation(voxelProgram, 'uBeacon'),
    waterStyle: gl.getUniformLocation(voxelProgram, 'uWaterStyle')
  };
  const surfaceTile = Landscape.texture(gl);
  const shadows = Landscape.shadows(gl,createProgram);
  const liveContacts = [];
  const dynamicBuffer = gl.createBuffer();
  const canopy = makeMesh(DropCanopy.mesh);
  const drawCoast = IslandCoast.renderer(gl, createProgram);
  const weather = createIslandWeather(gl, createProgram, H.roll);

  function mat4Perspective(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2);
    const nf = 1 / (near - far);
    const out = new Float32Array(16);
    out[0] = f / aspect; out[5] = f; out[10] = (far + near) * nf; out[11] = -1; out[14] = 2 * far * near * nf;
    return out;
  }
  function mat4LookAt(eye, center, up) {
    let x0, x1, x2, y0, y1, y2, z0, z1, z2, len;
    z0 = eye[0] - center[0]; z1 = eye[1] - center[1]; z2 = eye[2] - center[2];
    len = Math.hypot(z0, z1, z2) || 1; z0 /= len; z1 /= len; z2 /= len;
    x0 = up[1] * z2 - up[2] * z1; x1 = up[2] * z0 - up[0] * z2; x2 = up[0] * z1 - up[1] * z0;
    len = Math.hypot(x0, x1, x2) || 1; x0 /= len; x1 /= len; x2 /= len;
    y0 = z1 * x2 - z2 * x1; y1 = z2 * x0 - z0 * x2; y2 = z0 * x1 - z1 * x0;
    const out = new Float32Array(16);
    out[0] = x0; out[1] = y0; out[2] = z0; out[3] = 0;
    out[4] = x1; out[5] = y1; out[6] = z1; out[7] = 0;
    out[8] = x2; out[9] = y2; out[10] = z2; out[11] = 0;
    out[12] = -(x0 * eye[0] + x1 * eye[1] + x2 * eye[2]);
    out[13] = -(y0 * eye[0] + y1 * eye[1] + y2 * eye[2]);
    out[14] = -(z0 * eye[0] + z1 * eye[1] + z2 * eye[2]);
    out[15] = 1;
    return out;
  }
  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
    out[0] = b0*a00 + b1*a10 + b2*a20 + b3*a30; out[1] = b0*a01 + b1*a11 + b2*a21 + b3*a31; out[2] = b0*a02 + b1*a12 + b2*a22 + b3*a32; out[3] = b0*a03 + b1*a13 + b2*a23 + b3*a33;
    b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
    out[4] = b0*a00 + b1*a10 + b2*a20 + b3*a30; out[5] = b0*a01 + b1*a11 + b2*a21 + b3*a31; out[6] = b0*a02 + b1*a12 + b2*a22 + b3*a32; out[7] = b0*a03 + b1*a13 + b2*a23 + b3*a33;
    b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
    out[8] = b0*a00 + b1*a10 + b2*a20 + b3*a30; out[9] = b0*a01 + b1*a11 + b2*a21 + b3*a31; out[10] = b0*a02 + b1*a12 + b2*a22 + b3*a32; out[11] = b0*a03 + b1*a13 + b2*a23 + b3*a33;
    b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
    out[12] = b0*a00 + b1*a10 + b2*a20 + b3*a30; out[13] = b0*a01 + b1*a11 + b2*a21 + b3*a31; out[14] = b0*a02 + b1*a12 + b2*a22 + b3*a32; out[15] = b0*a03 + b1*a13 + b2*a23 + b3*a33;
    return out;
  }

  function lookDir() {
    const cp = Math.cos(player.pitch);
    return [Math.sin(player.yaw) * cp, Math.sin(player.pitch), Math.cos(player.yaw) * cp];
  }
  function deathLookDir() {
    const t = Math.min(1, deathState.timer / DEATH_CINEMATIC_DURATION);
    const ease = 1 - Math.pow(1 - t, 3);
    const yaw = deathState.yaw + Math.sin(t * Math.PI) * .12;
    const pitch = deathState.pitch + (1.32 - deathState.pitch) * ease;
    const cp = Math.cos(pitch);
    return [Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp];
  }
  function eyePos() { return [player.pos[0], player.pos[1] + 1.58, player.pos[2]]; }
  function cameraEyePos() { return [player.pos[0], player.pos[1] + 1.58 + cameraStepOffsetY, player.pos[2]]; }
  function renderEyePos() { return deathState.active ? deathState.eye : cameraEyePos(); }
  function renderLookDir() { return deathState.active ? deathLookDir() : lookDir(); }
  function blockIndex(x, y, z) {
    return ((x - WORLD_MIN) * WORLD_WIDTH + z - WORLD_MIN) * WORLD_HEIGHT + y;
  }
  function chunkKey(cx, cz) { return cx + ',' + cz; }
  function chunkCoord(v) { return Math.floor(v / CHUNK_SIZE); }
  function chunkInWorld(cx, cz) { return Math.abs(cx) <= WORLD_CHUNK_RADIUS && Math.abs(cz) <= WORLD_CHUNK_RADIUS; }
  function inWorldXZ(x, z) { return x >= WORLD_MIN && x <= WORLD_MAX && z >= WORLD_MIN && z <= WORLD_MAX; }
  function clampToWorld(pos) {
    pos[0] = Math.max(WORLD_MIN + PLAYER_RADIUS + .4, Math.min(WORLD_MAX - PLAYER_RADIUS - .4, pos[0]));
    pos[2] = Math.max(WORLD_MIN + PLAYER_RADIUS + .4, Math.min(WORLD_MAX - PLAYER_RADIUS - .4, pos[2]));
  }
  function getBlock(x, y, z) {
    if (y < 0 || y >= WORLD_HEIGHT || !inWorldXZ(x, z)) return 0;
    return world[blockIndex(x, y, z)];
  }
  function genSetBlock(x, y, z, type, customMesh = false) {
    if (y < 0 || y >= WORLD_HEIGHT || !inland(x, z)) return;
    const index = blockIndex(x, y, z);
    if (edits.has(index)) return;
    world[index] = type;
    customMeshCells[index] = customMesh ? 1 : 0;
  }
  function setBlock(x, y, z, type, persist = true) {
    if (y < 0 || y >= WORLD_HEIGHT || !inWorldXZ(x, z)) return;
    const index = blockIndex(x, y, z);
    world[index] = type;
    customMeshCells[index] = 0;
    if (persist) edits.set(index, type);
  }
  function isSolidType(type) { return !!type && type !== BLOCK.WATER && type !== BLOCK.LEAF && type !== BLOCK.PINE_LEAF && type !== BLOCK.CLOUD; }
  function blocksMovement(type) { return !!type && type !== BLOCK.WATER && type !== BLOCK.LEAF && type !== BLOCK.PINE_LEAF && type !== BLOCK.CLOUD; }
  function isAutoStepSurface(type) {
    return type === BLOCK.GRASS || type === BLOCK.DIRT || type === BLOCK.STONE ||
      type === BLOCK.SAND || type === BLOCK.MUD || type === BLOCK.ASH || type === BLOCK.SNOW ||
      type === BLOCK.ICE || type === BLOCK.ASPHALT || type === BLOCK.RUNWAY_MARK;
  }

  function seededHash(x, z) {
    const n = Math.sin((x * 127.1 + z * 311.7 + currentSeed * 0.0137)) * 43758.5453123;
    return n - Math.floor(n);
  }
  function smoothstep(t) { return t * t * (3 - 2 * t); }
  function noise2(x, z) {
    const xi = Math.floor(x), zi = Math.floor(z);
    const xf = x - xi, zf = z - zi;
    const a = seededHash(xi, zi), b = seededHash(xi + 1, zi), c = seededHash(xi, zi + 1), d = seededHash(xi + 1, zi + 1);
    const u = smoothstep(xf), v = smoothstep(zf);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }
  function fbm(x, z) {
    let value = 0, amp = 0.5, freq = 0.032;
    for (let i = 0; i < 5; i++) { value += noise2(x * freq, z * freq) * amp; freq *= 2.02; amp *= 0.52; }
    return value;
  }

  function runwayEastWest() { return seededHash(71.3, 912.4) > .5; }

  function dustfieldPlan() {
    if (dustfieldPlanCache && dustfieldPlanSeed === currentSeed) return dustfieldPlanCache;
    const eastWest = runwayEastWest();
    const dirX = eastWest ? 1 : 0;
    const dirZ = eastWest ? 0 : 1;
    const sideX = -dirZ;
    const sideZ = dirX;
    const span = ISLAND_WIDTH;
    const halfLen = Math.max(26, Math.floor(Math.min(46, span * .41)));
    const halfWidth = 4;
    const side = seededHash(411.2, -93.7) > .5 ? 1 : -1;
    const cx = Math.floor((seededHash(18.4, -62.1) - .5) * 8);
    const cz = Math.floor((seededHash(-55.8, 124.6) - .5) * 8);
    const elevation = WATER_LEVEL + 5;
    const towerAlong = -halfLen + 17 + Math.floor(seededHash(32.4, 118.2) * 7);
    const hangarAlong = halfLen - 24 - Math.floor(seededHash(-82.4, 32.2) * 9);
    dustfieldPlanCache = {
      cx, cz, dirX, dirZ, sideX, sideZ, side, halfLen, halfWidth, elevation,
      tower: dustfieldPoint(cx, cz, dirX, dirZ, sideX, sideZ, towerAlong, side * (halfWidth + 8)),
      hangar: dustfieldPoint(cx, cz, dirX, dirZ, sideX, sideZ, hangarAlong, side * (halfWidth + 10))
    };
    dustfieldPlanCache.terminal = createDustfieldTerminal(dustfieldPlanCache);
    dustfieldPlanCache.trailer = createDustfieldTrailer(dustfieldPlanCache,
      -ISLAND_RADIUS * CHUNK_SIZE, (ISLAND_RADIUS+1) * CHUNK_SIZE-1, seededHash, dustfieldGround, inland);
    dustfieldPlanSeed = currentSeed;
    return dustfieldPlanCache;
  }

  function dustfieldPoint(cx, cz, dirX, dirZ, sideX, sideZ, along, across) {
    return {
      x: Math.round(cx + dirX * along + sideX * across),
      z: Math.round(cz + dirZ * along + sideZ * across)
    };
  }

  function dustfieldLocal(x, z, plan = dustfieldPlan()) {
    const dx = x - plan.cx;
    const dz = z - plan.cz;
    return {
      along: dx * plan.dirX + dz * plan.dirZ,
      across: dx * plan.sideX + dz * plan.sideZ
    };
  }

  function dustfieldRunwayAt(x, z, margin = 0, plan = dustfieldPlan()) {
    const local = dustfieldLocal(x, z, plan);
    return Math.abs(local.along) <= plan.halfLen + margin &&
      Math.abs(local.across) <= plan.halfWidth + margin;
  }

  function dustfieldRectAt(x, z, center, rx, rz, margin = 0) {
    return Math.abs(x - center.x) <= rx + margin && Math.abs(z - center.z) <= rz + margin;
  }

  function airfieldAt(x, z, margin, plan) {
    return dustfieldRunwayAt(x, z, margin, plan) ||
      dustfieldRectAt(x, z, plan.tower, 4, 4, margin) ||
      plan.terminal.contains(x, z, margin);
  }

  function dustfieldProtectedAt(x, z, margin = 0, plan = dustfieldPlan()) {
    return airfieldAt(x, z, margin, plan) || !!plan.trailer?.contains(x, z, margin);
  }

  function dustfieldGround(x, z, plan) {
    const drift = Math.floor((noise2(x * .055 + 330, z * .055 - 210) - .5) * 3);
    const broad = Math.floor((noise2(x * .018 - 80, z * .018 + 460) - .5) * 2);
    return Math.max(WATER_LEVEL + 3, Math.min(MAX_Y - 10, plan.elevation + drift + broad));
  }

  function terrainHeight(x, z) {
    const depth = inland(x, z);
    if (!depth) return -1;
    const elevation = naturalHeight(x, z);
    if (depth > MAX_Y) return elevation;
    // Stair-step down to beaches and ice shelves. Keep volcanic cliffs high.
    const biome = currentBiome();
    if (biome === 'rocky' || biome === 'ashlands') return elevation;
    if (biome === 'dustfield' && dustfieldProtectedAt(x, z, 2)) return elevation;
    const shelf = biome === 'tundra' ? 3 : biome === 'swamp' ? 2 : 1;
    return Math.min(elevation, WATER_LEVEL + Math.max(0, depth - shelf));
  }

  function naturalHeight(x, z) {
    if (currentBiome() === 'dustfield') {
      const plan = dustfieldPlan();
      if (plan.trailer?.contains(x, z, 1)) return plan.trailer.elevation;
      if (airfieldAt(x, z, 2, plan)) return plan.elevation;
      return dustfieldGround(x, z, plan);
    }
    const broad = fbm(x * 0.45 + 500, z * 0.45 - 200);
    const detail = fbm(x, z);
    let h = Math.floor(TERRAIN_BASE_HEIGHT + detail * TERRAIN_DETAIL_AMOUNT + broad * TERRAIN_BROAD_AMOUNT);
    const ridge = Math.abs(noise2(x * 0.012 - 300, z * 0.012 + 800) - 0.5) * 2;
    h += Math.floor(ridge * TERRAIN_RIDGE_AMOUNT);
    const lakeA = Math.max(0, 1 - Math.hypot(x + 28, z - 18) / 28);
    const lakeB = Math.max(0, 1 - Math.hypot(x - 34, z + 30) / 24);
    const marsh = Math.max(0, noise2(x * 0.045 - 120, z * 0.045 + 310) - 0.70);
    h -= Math.floor(lakeA * TERRAIN_LAKE_A_DEPTH + lakeB * TERRAIN_LAKE_B_DEPTH + marsh * TERRAIN_MARSH_DEPTH);
    return Math.max(3, Math.min(MAX_Y - 8, h));
  }

  function onTrailer(x, z) {
    return currentBiome() === 'dustfield' && dustfieldPlan().trailer?.contains(x, z);
  }

  function pickupAirY(x, z) {
    x = Math.max(WORLD_MIN, Math.min(WORLD_MAX, Math.floor(x)));
    z = Math.max(WORLD_MIN, Math.min(WORLD_MAX, Math.floor(z)));
    let y = topSolidY(x, z) + 1;
    while (y < MAX_Y + 25 && blocksMovement(getBlock(x, y, z))) y++;
    return y;
  }

  function spawnPickupAt(x, _y, z, kind = 'ammo') {
    if (kind === 'health') return false;
    let px = Math.max(WORLD_MIN, Math.min(WORLD_MAX, Math.floor(x)));
    let pz = Math.max(WORLD_MIN, Math.min(WORLD_MAX, Math.floor(z)));
    if (!inland(px, pz) || onTrailer(px, pz)) {
      const spot = findPickupSpotNear(px, pz);
      if (!spot) return false;
      px = spot.px;
      pz = spot.pz;
    }
    const py = pickupAirY(px, pz);
    if (py <= WATER_LEVEL + 1) return false;
    const perkId = kind === 'perk' ? nextPerkId(px, pz) : null;
    if (kind === 'perk' && !perkId) return false;
    pickups.push({
      x: px + .5,
      y: py + .35,
      z: pz + .5,
      kind,
      amount: kind === 'c4' || kind === 'perk' ? 1 : AMMO_PICKUP_ROUNDS,
      perkId,
      bob: seededHash(px * 5.1, pz * 9.3) * 10
    });
    return true;
  }

  function isToxicBarrelSpotClear(x, z) {
    if (!inland(x, z)) return false;
    if (Math.hypot(x - player.pos[0], z - player.pos[2]) < 9) return false;
    if (currentBiome() === 'dustfield' && dustfieldProtectedAt(x, z, 4)) return false;
    generateChunk(chunkCoord(x), chunkCoord(z));
    const y = pickupAirY(x, z);
    if (y <= WATER_LEVEL + 1) return false;
    if (blocksMovement(getBlock(x, y, z)) || blocksMovement(getBlock(x, y + 1, z))) return false;
    return true;
  }

  // Walk dry paths in order of walking distance. Both loot and revives need a
  // route back to the beacon on foot, even across uneven terrain.
  function* reachableGround(zone, minimum, radius) {
    const seen = new Uint8Array(floorHeights.length);
    const start = pathIndex(zone.x, zone.z);
    pathQueue[0] = start;
    seen[start] = 1;
    let count = 1;
    for (let head = 0; head < count; head++) {
      const cell = pathQueue[head];
      const x = Math.floor(cell / pathWidth) + WORLD_MIN - .5;
      const z = cell % pathWidth + WORLD_MIN - .5;
      const y = floorHeights[cell];
      const d = Math.hypot(x - zone.x, z - zone.z);
      if (d > radius) continue;
      if (d >= minimum) yield { x, y, z, d };
      for (const offset of pathOffsets) {
        const next = cell + offset;
        const h = floorHeights[next];
        if (!h || seen[next] || Math.abs(h - y) > PLAYER_STEP_HEIGHT) continue;
        const nx = Math.floor(next / pathWidth) + WORLD_MIN - 1;
        const nz = next % pathWidth + WORLD_MIN - 1;
        if (!isAutoStepSurface(getBlock(nx, h - 1, nz))) continue;
        seen[next] = 1;
        pathQueue[count++] = next;
      }
    }
  }

  function buildCrates(zone) {
    const spots = [];
    for (const spot of reachableGround(zone, 10, H.lootRadius)) {
      if (!toxicBarrels.some(b => Math.hypot(b.x - spot.x, b.z - spot.z) < 4)) spots.push(spot);
    }
    return H.placeLoot(currentSeed, spots);
  }

  const crateColors = [14, 23, 42, 46, 20];

  function openCrate(box) {
    box.opened = .001;
    vibrate(12);
    attempt.crates++;
    const tier = box.tier;
    let reward;
    if (tier === 4 && !career.gold) {
      career.gold = true;
      applyGold();
      saveCareer();
      reward = 'Gold reticle unlocked';
    } else if (tier >= 3) {
      attempt.magnet = 30;
      reward = 'Pickup range doubled for 30s';
    } else if (tier === 2 && availablePerkChoices().length) {
      const id = nextPerkId(box.x, box.z);
      equipPerk(id, true);
    } else {
      const rounds = tier ? AMMO_PICKUP_ROUNDS : Math.ceil(AMMO_PICKUP_ROUNDS / 2);
      player.reserve += rounds;
      reward = '+' + rounds + ' ammo';
    }
    if (reward) {
      rewardQueue.add(tier === 4 ? 'legendary' : 'crate', { label: H.tiers[tier] + ' crate', title: reward });
    }
    if (box.relic) {
      const name = P.collect(career, attempt, H.roll(currentSeed + 2339));
      saveCareer();
      rewardQueue.add('artifact', {
        label: attempt.newFind ? 'New artifact' : 'Artifact recovered', title: name,
        art: ZomVoxArt.artifact(attempt.biome, attempt.artifact, true)
      });
    }
    checkSideMission();
    spawnParticles(box.x, box.y + .7, box.z, 12, crateColors[tier]);
  }

  function updateCrates(dt) {
    for (const box of crates) {
      if (box.opened) {
        box.opened = Math.min(1, box.opened + dt * 3);
        continue;
      }
      const d = Math.hypot(player.pos[0] - box.x, player.pos[2] - box.z);
      if (!box.chimed && d < 5 && Math.abs(player.pos[1] - box.y) < 3) {
        box.chimed = true;
        sound('confirm', .34, 1.3);
      }
      if (d < 1.4 && Math.abs(player.pos[1] - box.y) < 1.1) openCrate(box);
    }
  }

  function drawCrates(arr, time) {
    for (const box of crates) {
      const { x, y, z, tier, opened } = box;
      if (Math.hypot(player.pos[0] - x, player.pos[2] - z) > 34) continue;
      contact(liveContacts,x,y,z,.8,.64,.51);
      const color = opened ? 36 : crateColors[tier];
      const pitch = -1.93 * (1 - (1 - opened) ** 3);
      const lid = (dx, dy, dz, w, h, d, type) =>
        pushBoxJointY(arr, x, y, z, dx, dy, dz, w, h, d, .51, -.36, pitch, 0, type);
      pushBox(arr, x - .46, y + .03, z - .35, .92, .47, .7, 4);
      pushBox(arr, x - .47, y + .06, z - .36, .94, .07, .72, 28);
      pushBox(arr, x - .47, y + .37, z - .36, .94, .08, .72, color);
      pushBox(arr, x - .39, y + .5, z - .29, .78, .01, .58, 39);
      lid(-.48, .51, -.37, .96, .16, .74, 28);
      for (const dx of [-.36, .26]) {
        pushBox(arr, x + dx, y, z - .37, .1, .51, .74, 36);
        lid(dx, .51, -.38, .1, .18, .76, color);
      }
      lid(-.085, .41, .37, .17, .17, .05, color);
      if (opened) continue;
      for (let i = 0; i < 3; i++) {
        const t = (time * .54 + i / 3) % 1;
        const s = .055 * Math.sin(t * Math.PI);
        pushBox(arr, x + .31 * Math.cos(i * 2 + time), y + .75 + t * .6,
          z + .27 * Math.sin(i * 2 + time), s, s, s, color);
      }
      if (box.relic) {
        pushBoxJointY(arr, x, y + 1.08 + .07 * Math.sin(time * 3), z,
          -.105, -.105, -.105, .21, .21, .21, 0, 0, Math.PI / 4, time * 1.7, 48);
      }
    }
  }

  function buildToxicBarrels() {
    const barrels = [];
    const span = Math.max(1, WORLD_MAX - WORLD_MIN - 10);
    for (let i = 0; i < 3; i++) {
      for (let attempt = 0; attempt < 90; attempt++) {
        const sx = currentSeed * .013 + i * 31.7 + attempt * 5.1;
        const sz = currentSeed * .021 - i * 27.9 + attempt * 7.3;
        const x = Math.floor(WORLD_MIN + 5 + seededHash(sx, sz) * span);
        const z = Math.floor(WORLD_MIN + 5 + seededHash(sz + 19.4, sx - 11.2) * span);
        if (!isToxicBarrelSpotClear(x, z)) continue;
        const y = pickupAirY(x, z) + .02;
        barrels.push({
          x: x + .5,
          y,
          z: z + .5,
          live: true,
          vent: seededHash(x * 3.4 + i, z * 2.1 - i) * .12,
          phase: seededHash(x - 14, z + 33) * Math.PI * 2
        });
        break;
      }
    }
    return barrels;
  }

  function pickupSpotAt(px, pz) {
    px = Math.max(WORLD_MIN, Math.min(WORLD_MAX, Math.floor(px)));
    pz = Math.max(WORLD_MIN, Math.min(WORLD_MAX, Math.floor(pz)));
    if (!inland(px, pz) || onTrailer(px,pz)) return null;
    generateChunk(chunkCoord(px), chunkCoord(pz));
    const py = pickupAirY(px, pz);
    if (py <= WATER_LEVEL + 1) return null;
    if (blocksMovement(getBlock(px, py, pz)) || blocksMovement(getBlock(px, py + 1, pz))) return null;
    return { px, py, pz };
  }

  function findPickupSpotNear(x, z, radius = 5) {
    const cx = Math.floor(x);
    const cz = Math.floor(z);
    const center = pickupSpotAt(cx, cz);
    if (center) return center;

    for (let r = 1; r <= radius; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          const spot = pickupSpotAt(cx + dx, cz + dz);
          if (spot) return spot;
        }
      }
    }
    return null;
  }

  function spawnStreakReward(enemy, streak, reward) {
    if (attempt && reward === 'uav') {
      attempt.uav = FieldSupport.duration;
      const { behind } = FieldSupport.scan(player, enemies);
      const cue = ['uav', 'uavRear', 'uavPair'][behind] || 'uavGroup';
      showRadioComms(cue, 3);
      return true;
    }

    const x = enemy ? enemy.x : player.pos[0];
    const z = enemy ? enemy.z : player.pos[2];

    // Streak rewards should feel earned at the latest corpse. If that block
    // is water, a steep edge, or otherwise blocked, walk outward around the
    // corpse until a nearby visible ground tile is found.
    const spot = findPickupSpotNear(x, z, 5) || findPickupSpotNear(player.pos[0], player.pos[2], 6);
    if (!spot) return false;

    if (reward !== 'perk') {
      if (!spawnPickupAt(spot.px, spot.py, spot.pz, 'ammo')) return false;
      rewardQueue.add('streak', { label: streak + ' kill streak', title: 'Ammo dropped' });
      return true;
    }

    const perkId = nextPerkId(x, z);
    if (!perkId) {
      pickups.push({
        x: spot.px + .5,
        y: spot.py + .35,
        z: spot.pz + .5,
        kind: 'c4',
        amount: 1,
        perkId: null,
        bob: seededHash(spot.px * 5.1, spot.pz * 9.3) * 10
      });
      spawnParticles(spot.px + .5, spot.py + .7, spot.pz + .5, 14, 43);
      rewardQueue.add('streak', { label: streak + ' kill streak', title: 'C4 dropped', detail: 'All perks equipped.' });
      return true;
    }

    pickups.push({
      x: spot.px + .5,
      y: spot.py + .35,
      z: spot.pz + .5,
      kind: 'perk',
      amount: 1,
      perkId,
      smokeTimer: 0,
      bob: seededHash(spot.px * 5.1, spot.pz * 9.3) * 10
    });
    spawnParticles(spot.px + .5, spot.py + .7, spot.pz + .5, 18, 42);
    rewardQueue.add('streak', { label: streak + ' kill streak', title: 'Perk dropped' });
    return true;
  }

  function nearbyAmmoPickup(radius = 20) {
    return pickups.some(p => !p.collected && p.kind === 'ammo' && Math.hypot(p.x - player.pos[0], p.z - player.pos[2]) <= radius);
  }

  function findMercyAmmoSpot() {
    for (let i = 0; i < 28; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 6 + Math.random() * 9;
      const x = Math.floor(player.pos[0] + Math.cos(angle) * radius);
      const z = Math.floor(player.pos[2] + Math.sin(angle) * radius);
      if (!inland(x, z)) continue;
      generateChunk(chunkCoord(x), chunkCoord(z));
      const y = topSolidY(x, z) + 1;
      const surface = getBlock(x, y - 1, z);
      if (surface === BLOCK.WATER || y <= WATER_LEVEL + 1) continue;
      if (!blocksMovement(getBlock(x, y, z)) && !blocksMovement(getBlock(x, y + 1, z))) return { x, y, z };
    }
    return null;
  }

  function updateAmmoMercyDrops(dt) {
    if (!gunUnlocked() || player.reserve > 0 || nearbyAmmoPickup()) {
      ammoMercyTimer = 0;
      return;
    }
    ammoMercyTimer -= dt;
    if (ammoMercyTimer > 0) return;
    const spot = findMercyAmmoSpot();
    ammoMercyTimer = player.mag <= 0 ? 5.5 : 8.5;
    if (!spot) return;
    spawnPickupAt(spot.x, spot.y, spot.z, 'ammo');
    popMessage('AMMO CACHE', 'pickup small');
    showRadioComms('ammoCache', 3.8);
    trackGameEvent('ammo_cache_spawned', {
      reserve: player.reserve,
      mag: player.mag
    });
  }

  function biomeSurfaceTypes(biome, x, z, h, beach, desert, lavaShore) {
    if (lavaShore) return { top: BLOCK.STONE, near: BLOCK.STONE };
    const roll = seededHash(x * 2.71 + 19, z * 3.43 - 11);
    if (biome === 'dunes') return { top: roll < .95 ? BLOCK.SAND : BLOCK.STONE, near: BLOCK.SAND };
    if (biome === 'dustfield') return { top: roll < .96 ? BLOCK.SAND : BLOCK.STONE, near: BLOCK.SAND };
    if (biome === 'rocky') return { top: roll < .95 ? BLOCK.STONE : BLOCK.GRASS, near: roll < .95 ? BLOCK.STONE : BLOCK.DIRT };
    if (biome === 'swamp') return { top: roll < .72 || beach ? BLOCK.MUD : BLOCK.GRASS, near: roll < .72 || beach ? BLOCK.MUD : BLOCK.DIRT };
    if (biome === 'ashlands') return { top: roll < .82 ? BLOCK.ASH : BLOCK.STONE, near: roll < .82 ? BLOCK.ASH : BLOCK.STONE };
    if (biome === 'tundra') return { top: roll < .90 ? BLOCK.SNOW : BLOCK.STONE, near: roll < .86 ? BLOCK.SNOW : BLOCK.STONE };
    return { top: beach ? BLOCK.SAND : (roll < .95 ? BLOCK.GRASS : (desert ? BLOCK.SAND : BLOCK.STONE)), near: beach ? BLOCK.SAND : BLOCK.DIRT };
  }

  function plantBlock(x, y, z, type) {
    genSetBlock(x, y, z, type, true);
  }

  function growTree(x, h, z, trunkType = BLOCK.WOOD, withLeaves = true, trunkBase = 4, trunkRange = 3) {
    const trunk = trunkBase + Math.floor(seededHash(x + 11.2, z - 4.1) * trunkRange);
    const canopyY = h + Math.max(trunk, 6);
    for (let y = 1; y <= canopyY - h; y++) plantBlock(x, h + y, z, trunkType);
    if (!withLeaves) {
      const armY = h + Math.max(5, trunk);
      const xDir = seededHash(x, z) > .5 ? 1 : -1;
      const zDir = seededHash(x + 9, z - 7) > .5 ? 1 : -1;
      plantBlock(x + xDir, armY, z, trunkType);
      plantBlock(x, armY + 1, z + zDir, trunkType);
      return { x, h, z, height: canopyY - h, armY: armY - h, armX: xDir, armZ: zDir };
    }
    const crownY = canopyY;
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -1; dy <= 2; dy++) {
      const dist = Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - 1);
      if (dist <= 4 && seededHash(x + dx * 19 + dy, z + dz * 23) > 0.08) {
        const bx = x + dx, by = crownY + dy, bz = z + dz;
        if (!getBlock(bx, by, bz)) plantBlock(bx, by, bz, BLOCK.LEAF);
      }
    }
    return { x, h, z, height: canopyY - h };
  }

  function growSaguaro(x, h, z) {
    const height = 4 + Math.floor(seededHash(x - 17, z + 21) * 3);
    for (let y = 1; y <= height; y++) plantBlock(x, h + y, z, BLOCK.CACTUS);
    const armA = seededHash(x + 3, z - 8) > .5 ? 1 : -1;
    const armB = seededHash(x - 13, z + 5) > .5 ? 1 : -1;
    const yA = h + 2 + Math.floor(seededHash(x + 14, z + 14) * Math.max(1, height - 3));
    const yB = h + 2 + Math.floor(seededHash(x - 22, z - 19) * Math.max(1, height - 3));
    plantBlock(x + armA, yA, z, BLOCK.CACTUS);
    plantBlock(x + armA, yA + 1, z, BLOCK.CACTUS);
    if (height > 5) {
      plantBlock(x, yB, z + armB, BLOCK.CACTUS);
      plantBlock(x, yB + 1, z + armB, BLOCK.CACTUS);
    }
    return { x, h, z, height, armA, armB: height > 5 ? armB : 0, yA: yA - h - 1, yB: yB - h - 1 };
  }

  function growPineTree(x, h, z) {
    const trunk = 4 + Math.floor(seededHash(x + 31, z - 13) * 3);
    for (let y = 1; y <= trunk; y++) plantBlock(x, h + y, z, BLOCK.WOOD);
    const baseY = h + 5;
    const topY = h + trunk + 2;
    for (let y = baseY; y <= topY; y++) {
      const layer = y - baseY;
      const radius = Math.max(0, 3 - Math.floor(layer * 0.62));
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          const edge = Math.abs(dx) + Math.abs(dz);
          if (edge > radius + 1) continue;
          if (dx === 0 && dz === 0 && y <= h + trunk) continue;
          if (seededHash(x + dx * 17 + y, z + dz * 29) > 0.08) {
            const snowyTip = y >= topY - 1 && seededHash(x + dx * 11 + y * 3, z + dz * 13 - y) > .64;
            plantBlock(x + dx, y, z + dz, snowyTip ? BLOCK.SNOW : BLOCK.PINE_LEAF);
          }
        }
      }
    }
    plantBlock(x, topY + 1, z, BLOCK.SNOW);
    return { x, h, z, height: trunk + 3 };
  }

  function growVoxelCloud(cx, cz) {
    const anchorX = cx * CHUNK_SIZE + 2 + Math.floor(seededHash(cx * 9.1 + 43, cz * 5.7 - 22) * Math.max(1, CHUNK_SIZE - 6));
    const anchorZ = cz * CHUNK_SIZE + 2 + Math.floor(seededHash(cx * 7.4 - 18, cz * 8.2 + 31) * Math.max(1, CHUNK_SIZE - 6));
    const y = MAX_Y + 13 + Math.floor(seededHash(cx * 3.6 + 7, cz * 4.1 - 9) * 8);
    const lobes = 3 + Math.floor(seededHash(cx * 4.9, cz * 6.2) * 3);
    for (let i = 0; i < lobes; i++) {
      const ox = Math.floor((seededHash(cx * 11.3 + i * 5, cz * 2.9) - .5) * 8);
      const oz = Math.floor((seededHash(cx * 3.3, cz * 12.4 - i * 6) - .5) * 6);
      const rx = 2 + Math.floor(seededHash(cx + i * 13, cz - i * 7) * 3);
      const rz = 1 + Math.floor(seededHash(cx - i * 19, cz + i * 11) * 3);
      for (let dx = -rx; dx <= rx; dx++) {
        for (let dz = -rz; dz <= rz; dz++) {
          if (Math.abs(dx) / Math.max(1, rx) + Math.abs(dz) / Math.max(1, rz) > 1.35) continue;
          const x = anchorX + ox + dx;
          const z = anchorZ + oz + dz;
          if (inWorldXZ(x, z) && seededHash(x * 2.7 + y, z * 3.1 - y) > 0.10) genSetBlock(x, y, z, BLOCK.CLOUD);
        }
      }
    }
  }

  function growRockCluster(x, h, z, chanceRoll) {
    const radius = 1 + Math.floor(seededHash(x - 21, z + 32) * 2.2);
    const height = 1 + Math.floor(seededHash(x + 5, z - 17) * 3.3);
    for (let dx = -radius; dx <= radius; dx++) for (let dz = -radius; dz <= radius; dz++) {
      const falloff = Math.abs(dx) + Math.abs(dz);
      const stack = Math.max(1, height - Math.floor(falloff * .7));
      if (falloff <= radius + 1 && seededHash(x + dx * 9.1 + chanceRoll, z + dz * 7.7) > 0.12) {
        const bx = x + dx, bz = z + dz, by = terrainHeight(bx, bz) + 1;
        if (!by) continue;
        for (let y = 0; y < stack; y++) genSetBlock(bx, by + y, bz, BLOCK.STONE);
      }
    }
  }

  function genSetChunkBlock(x, y, z, type, x0, z0, customMesh = false) {
    if (x < x0 || x >= x0 + CHUNK_SIZE || z < z0 || z >= z0 + CHUNK_SIZE) return;
    genSetBlock(x, y, z, type, customMesh);
  }

  function dustfieldRunwayBlock(x, z, plan = dustfieldPlan()) {
    const local = dustfieldLocal(x, z, plan);
    const alongFromStart = Math.floor(local.along + plan.halfLen);
    const absAcross = Math.abs(local.across);
    const endBar = Math.abs(Math.abs(local.along) - (plan.halfLen - 4)) <= .5;
    const edgeStripe = absAcross === plan.halfWidth && alongFromStart % 8 < 5;
    const centerStripe = absAcross === 0 && alongFromStart % 10 < 5;
    return endBar || edgeStripe || centerStripe ? BLOCK.RUNWAY_MARK : BLOCK.ASPHALT;
  }

  function stampDustfieldTower(plan, x0, z0) {
    // Preserve the original tower collision and pathfinding volume.
    const baseY = plan.elevation + 1;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let y = 0; y < 6; y++) {
          genSetChunkBlock(plan.tower.x + dx, baseY + y, plan.tower.z + dz, BLOCK.METAL, x0, z0, true);
        }
      }
    }
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let y = 6; y <= 8; y++) {
          const edge = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          if (!edge) continue;
          const windowBand = y === 7 && (Math.abs(dx) + Math.abs(dz)) % 2 === 0;
          genSetChunkBlock(plan.tower.x + dx, baseY + y, plan.tower.z + dz, windowBand ? BLOCK.LAMP : BLOCK.BRICK, x0, z0, true);
        }
        genSetChunkBlock(plan.tower.x + dx, baseY + 9, plan.tower.z + dz, BLOCK.METAL, x0, z0, true);
      }
    }
    genSetChunkBlock(plan.tower.x, baseY + 10, plan.tower.z, BLOCK.RED_LIGHT, x0, z0, true);
  }

  function stampDustfieldDebris(plan, x0, z0) {
    for (let i = 0; i < 11; i++) {
      const ox = Math.floor((seededHash(i * 19.1 + 7, plan.hangar.x) - .5) * 18);
      const oz = Math.floor((seededHash(plan.hangar.z, i * 23.7 - 4) - .5) * 14);
      const x = plan.hangar.x + (plan.sideX ? oz : ox);
      const z = plan.hangar.z + (plan.sideX ? ox : oz);
      if (dustfieldProtectedAt(x, z, 1, plan)) continue;
      const stack = 1 + Math.floor(seededHash(x * 3.2 + i, z * 2.9 - i) * 2.2);
      const type = seededHash(x - i * 4, z + i * 6) > .38 ? BLOCK.WOOD : BLOCK.METAL;
      for (let y = 0; y < stack; y++) genSetChunkBlock(x, plan.elevation + 1 + y, z, type, x0, z0);
    }
  }

  function stampDustfieldFeaturesForChunk(x0, z0) {
    const plan = dustfieldPlan();
    // Dustfield landmarks are stamped per chunk from one seeded plan. This
    // keeps the airstrip deterministic without a costly whole-world pass.
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const x = x0 + lx;
        const z = z0 + lz;
        if (dustfieldRunwayAt(x, z, 0, plan)) genSetBlock(x, plan.elevation, z, dustfieldRunwayBlock(x, z, plan));
      }
    }
    stampDustfieldTower(plan, x0, z0);
    if (plan.terminal.contains(x0 + CHUNK_SIZE / 2, z0 + CHUNK_SIZE / 2, CHUNK_SIZE / 2)) {
      plan.terminal.stamp((x, y, z, type) => genSetChunkBlock(x, y, z, type, x0, z0));
    }
    if (plan.trailer?.contains(x0 + CHUNK_SIZE/2, z0 + CHUNK_SIZE/2, CHUNK_SIZE/2)) {
      plan.trailer.stamp((x,y,z) => genSetChunkBlock(x,y,z,BLOCK.METAL,x0,z0,true));
    }
    stampDustfieldDebris(plan, x0, z0);
  }

  function generateChunk(cx, cz) {
    if (!chunkInWorld(cx, cz)) return;
    const ck = chunkKey(cx, cz);
    if (loadedChunks.has(ck)) return;
    loadedChunks.add(ck);
    if (ship) {
      plantsByChunk.set(ck, []);
      return;
    }
    const x0 = cx * CHUNK_SIZE, z0 = cz * CHUNK_SIZE;
    const biome = currentBiome();
    let hasLand = false;
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const x = x0 + lx, z = z0 + lz;
        const h = terrainHeight(x, z);
        if (h < 0) continue;
        hasLand = true;
        const beach = h <= WATER_LEVEL + 2;
        const desert = noise2(x * 0.035 + 90, z * 0.035 - 30) > 0.66 && h < WATER_LEVEL + 9;
        const lavaShore = biomeUsesRedWater(biome) && beach;
        const surface = biomeSurfaceTypes(biome, x, z, h, beach, desert, lavaShore);
        if (biome === 'tundra' && inland(x, z) <= 3) surface.top = BLOCK.ICE;
        for (let y = 0; y <= h; y++) {
          let type = BLOCK.STONE;
          if (y === h) type = surface.top;
          else if (y > h - 4) type = surface.near;
          genSetBlock(x, y, z, type);
        }
        // Dunes and Dustfield keep low basins dry. Tundra freezes low basins
        // into solid ice so players slide over them instead of clipping.
        if (biome !== 'dunes' && biome !== 'dustfield' && h < WATER_LEVEL) {
          const fill = biome === 'tundra' ? BLOCK.ICE : BLOCK.WATER;
          for (let y = h + 1; y <= WATER_LEVEL; y++) genSetBlock(x, y, z, fill);
        }
      }
    }
    if (!hasLand) return;
    if (biome === 'dustfield') stampDustfieldFeaturesForChunk(x0, z0);
    const plants = [];
    plantsByChunk.set(ck, plants);
    // Props are limited away from chunk borders so chunks can be generated/unloaded cleanly.
    for (let lx = 2; lx < CHUNK_SIZE - 2; lx++) {
      for (let lz = 2; lz < CHUNK_SIZE - 2; lz++) {
        const x = x0 + lx, z = z0 + lz;
        const h = terrainHeight(x, z);
        if (h <= WATER_LEVEL + 1) continue;
        const propRoll = seededHash(x * 8.31, z * 3.77);
        if (biome === 'forest' && propRoll > 0.982) {
          plants.push(growTree(x, h, z, BLOCK.WOOD, true, 6, 3));
        } else if (biome === 'dunes' && propRoll > 0.972) {
          plants.push(growSaguaro(x, h, z));
        } else if (biome === 'dustfield' && propRoll > 0.994 && !dustfieldProtectedAt(x, z, 3)) {
          plants.push(growSaguaro(x, h, z));
        } else if (biome === 'swamp' && propRoll > 0.976) {
          plants.push(growTree(x, h, z, BLOCK.DEAD_WOOD, seededHash(x - 4, z + 8) > .35));
        } else if (biome === 'ashlands' && propRoll > 0.982) {
          plants.push(growTree(x, h, z, BLOCK.DEAD_WOOD, false));
        } else if (biome === 'tundra' && propRoll > 0.984) {
          plants.push(growPineTree(x, h, z));
        }
      }
    }
    for (let lx = 3; lx < CHUNK_SIZE - 3; lx += 2) {
      for (let lz = 3; lz < CHUNK_SIZE - 3; lz += 2) {
        const x = x0 + lx, z = z0 + lz;
        const h = terrainHeight(x, z);
        const rockyShore = biomeUsesRedWater(biome) && h <= WATER_LEVEL + 3;
        const biomeRocks = (biome === 'rocky' || biome === 'ashlands' || biome === 'tundra') && h > WATER_LEVEL + 1;
        const rockNoise = seededHash(x * 4.13 + 15, z * 6.71 - 8);
        const rockThreshold = biome === 'rocky' ? 0.885 : (biome === 'tundra' ? 0.94 : 0.91);
        if ((rockyShore && h > WATER_LEVEL + 1 && rockNoise > 0.935) || (biomeRocks && rockNoise > rockThreshold)) {
          growRockCluster(x, h, z, rockNoise);
          // Small, decorative junipers only grow on existing raised rock.
          if (biome === 'rocky' && rockNoise > .968 && getBlock(x, h + 3, z) === BLOCK.STONE) {
            plants.push({ x, h: h + 3, z });
          }
        }
      }
    }
    if (biome === 'rocky') {
      // Neighboring rock clusters in this chunk can raise the same column.
      for (const p of plants) {
        while (getBlock(p.x, p.h + 1, p.z) === BLOCK.STONE) p.h++;
      }
    }
    if (seededHash(cx * 5.7 + 101, cz * 8.4 - 44) > 0.78) growVoxelCloud(cx, cz);
    if (gunUnlocked() && seededHash(cx * 20.2 + 19, cz * 17.7 - 3) > 1 - MAP_AMMO_PICKUP_CHANCE) {
      const lx = 3 + Math.floor(seededHash(cx + 77, cz - 42) * 10);
      const lz = 3 + Math.floor(seededHash(cx - 14, cz + 91) * 10);
      const x = x0 + lx, z = z0 + lz, y = terrainHeight(x, z) + 1;
      if (y > WATER_LEVEL + 1) spawnPickupAt(x, y, z);
    }
  }

  function ensureChunks(force = false) {
    if (!force && loadedChunks.size >= (WORLD_CHUNK_RADIUS * 2 + 1) ** 2) return;
    currentChunkX = 0;
    currentChunkZ = 0;
    for (let cx = -WORLD_CHUNK_RADIUS; cx <= WORLD_CHUNK_RADIUS; cx++) {
      for (let cz = -WORLD_CHUNK_RADIUS; cz <= WORLD_CHUNK_RADIUS; cz++) {
        generateChunk(cx, cz);
      }
    }
    queueRebuild();
  }

  function topSolidY(x, z) {
    x = Math.max(WORLD_MIN, Math.min(WORLD_MAX, Math.floor(x)));
    z = Math.max(WORLD_MIN, Math.min(WORLD_MAX, Math.floor(z)));
    if (!inland(x, z)) return -1;
    generateChunk(chunkCoord(x), chunkCoord(z));
    for (let y = MAX_Y + 25; y >= 0; y--) {
      const t = getBlock(x, y, z);
      if (t && t !== BLOCK.WATER && t !== BLOCK.LEAF && t !== BLOCK.PINE_LEAF && t !== BLOCK.CLOUD) return y;
    }
    return terrainHeight(x, z);
  }

  function surfaceMoveMultiplier(x, z) {
    const gx = Math.floor(x), gz = Math.floor(z);
    const y = topSolidY(gx, gz);
    const type = getBlock(gx, y, gz);
    return (type === BLOCK.SAND || type === BLOCK.MUD) ? 0.85 : 1;
  }

  function isOnIceSurface() {
    const gx = Math.floor(player.pos[0]), gz = Math.floor(player.pos[2]);
    const y = Math.floor(player.pos[1] - 0.08);
    return getBlock(gx, y, gz) === BLOCK.ICE;
  }

  function audioSurfaceForBlock(type) {
    if (type === BLOCK.SAND) return 'sand';
    if (type === BLOCK.MUD) return 'mud';
    if (type === BLOCK.SNOW) return 'snow';
    if (type === BLOCK.ICE) return 'ice';
    if (type === BLOCK.WATER) return 'water';
    if (type === BLOCK.STONE || type === BLOCK.BRICK || type === BLOCK.METAL || type === BLOCK.SPIRE_METAL ||
      type === BLOCK.ASPHALT || type === BLOCK.RUNWAY_MARK) return 'stone';
    if (type === BLOCK.WOOD || type === BLOCK.DEAD_WOOD || type === BLOCK.CACTUS) return 'wood';
    if (type === BLOCK.ASH || currentBiome() === 'ashlands') return 'ash';
    if (type === BLOCK.DIRT) return 'dirt';
    return 'grass';
  }

  function playerAudioSurface() {
    const gx = Math.floor(player.pos[0]), gz = Math.floor(player.pos[2]);
    const y = Math.floor(player.pos[1] - 0.08);
    const footBlock = getBlock(gx, y, gz);
    if (footBlock === BLOCK.WATER || getBlock(gx, y + 1, gz) === BLOCK.WATER) return 'water';
    return audioSurfaceForBlock(footBlock || getBlock(gx, topSolidY(gx, gz), gz));
  }

  function updateFootstepAudio(dt, movingInput, sprint, insertion) {
    if (insertion || !player.grounded || !movingInput || deathState.active || worldRebuildState.active) {
      footstepTimer = Math.min(footstepTimer, 0.08);
      return;
    }
    const horizontalSpeed = Math.hypot(player.vel[0], player.vel[2]);
    if (horizontalSpeed < 0.9) return;

    footstepTimer -= dt;
    if (footstepTimer > 0) return;

    const surface = playerAudioSurface();
    const gait = sprint ? 'run' : 'walk';
    const slowSurface = surface === 'sand' || surface === 'mud' || surface === 'snow';
    const slickSurface = surface === 'water';
    const interval = (sprint ? 0.32 : 0.48) * (slowSurface ? 1.15 : slickSurface ? 1.08 : 1);
    const level = Math.min(1.1, (sprint ? 0.7 : 0.52) + horizontalSpeed * 0.04);
    footstepTimer = interval;
    sound('footstep', level, 1, { surface, gait });
  }

  const faces = [
    { n: [ 1, 0, 0], v: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]] },
    { n: [-1, 0, 0], v: [[0,0,1],[0,1,1],[0,1,0],[0,0,0]] },
    { n: [ 0, 1, 0], v: [[0,1,1],[1,1,1],[1,1,0],[0,1,0]] },
    { n: [ 0,-1, 0], v: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]] },
    { n: [ 0, 0, 1], v: [[1,0,1],[1,1,1],[0,1,1],[0,0,1]] },
    { n: [ 0, 0,-1], v: [[0,0,0],[0,1,0],[1,1,0],[1,0,0]] }
  ];
  for (const face of faces) face.edges = Landscape.edges(face);
  const tri = [0, 1, 2, 0, 2, 3];
  const otherDiagonal = [0, 1, 3, 1, 2, 3];
  const cornerShade = new Float32Array(4);
  function occluder(x,y,z) {
    const t = getBlock(x,y,z);
    return blocksMovement(t) && t !== createDustfieldTerminal.GLASS && !customMeshCells[blockIndex(x,y,z)];
  }
  function pushTerrainFace(arr,x,y,z,face,material) {
    Landscape.occlusion(face,x,y,z,occluder,cornerShade);
    // Connect the lighter pair so a shaded corner doesn't smear across the face.
    const order = cornerShade[0]+cornerShade[2] > cornerShade[1]+cornerShade[3] ? otherDiagonal : tri;
    const n = face.n;
    for (const i of order) {
      const p = face.v[i], uv = uvs[i];
      arr.push(x+p[0],y+p[1],z+p[2],n[0],n[1],n[2],uv[0],uv[1],material+cornerShade[i]);
    }
  }
  const uvs = [[0,0], [0,1], [1,1], [1,0]];

  function neighborHidesFace(type, neighborType) {
    if (!neighborType || neighborType === createDustfieldTerminal.FURNITURE) return false;
    if (neighborType === createDustfieldTerminal.GLASS) return type === neighborType;
    if (type === BLOCK.WATER) return true;
    return neighborType !== BLOCK.WATER;
  }
  function usesTransparentMesh(type) {
    return type === BLOCK.WATER || type === BLOCK.SHUTDOWN_PAD || type === createDustfieldTerminal.GLASS;
  }
  function pushFace(arr, x, y, z, face, type) {
    for (const idx of tri) {
      const p = face.v[idx], uv = uvs[idx];
      arr.push(x + p[0], y + p[1], z + p[2], face.n[0], face.n[1], face.n[2], uv[0], uv[1], type);
    }
  }
  function pushBox(arr, x, y, z, w, h, d, type) {
    const boxFaces = [
      { n: [ 1,0,0], v: [[w,0,0],[w,h,0],[w,h,d],[w,0,d]] },
      { n: [-1,0,0], v: [[0,0,d],[0,h,d],[0,h,0],[0,0,0]] },
      { n: [0, 1,0], v: [[0,h,d],[w,h,d],[w,h,0],[0,h,0]] },
      { n: [0,-1,0], v: [[0,0,0],[w,0,0],[w,0,d],[0,0,d]] },
      { n: [0,0, 1], v: [[w,0,d],[w,h,d],[0,h,d],[0,0,d]] },
      { n: [0,0,-1], v: [[0,0,0],[0,h,0],[w,h,0],[w,0,0]] }
    ];
    for (const f of boxFaces) pushFace(arr, x, y, z, f, type);
  }

  function pushBoxY(arr, cx, y, cz, x0, y0, z0, w, h, d, yaw, type) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const x1 = x0 + w, y1 = y0 + h, z1 = z0 + d;
    const boxFaces = [
      { n: [ 1,0,0], v: [[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]] },
      { n: [-1,0,0], v: [[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[x0,y0,z0]] },
      { n: [0, 1,0], v: [[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]] },
      { n: [0,-1,0], v: [[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]] },
      { n: [0,0, 1], v: [[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[x0,y0,z1]] },
      { n: [0,0,-1], v: [[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]] }
    ];
    for (const f of boxFaces) {
      const nx = f.n[0] * c - f.n[2] * s;
      const nz = f.n[0] * s + f.n[2] * c;
      for (const idx of tri) {
        const p = f.v[idx], uv = uvs[idx];
        const wx = cx + p[0] * c - p[2] * s;
        const wz = cz + p[0] * s + p[2] * c;
        arr.push(wx, y + p[1], wz, nx, f.n[1], nz, uv[0], uv[1], type);
      }
    }
  }

  function pushBoxJointY(arr, cx, y, cz, x0, y0, z0, w, h, d, pivotY, pivotZ, pitch, yaw, type, eye = null) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    // Infected parts are closed boxes. Skip their back faces before upload.
    const ex = eye ? eye[0] : 0;
    const ey = eye ? pivotY + (eye[1]-pivotY)*cp + (eye[2]-pivotZ)*sp : 0;
    const ez = eye ? pivotZ - (eye[1]-pivotY)*sp + (eye[2]-pivotZ)*cp : 0;
    // Reuse the unit cube for every joint instead of allocating six faces per part.
    for (const f of faces) {
      if (eye && (f.n[0] ? (f.n[0] > 0 ? ex < x0+w : ex > x0)
        : f.n[1] ? (f.n[1] > 0 ? ey < y0+h : ey > y0)
        : (f.n[2] > 0 ? ez < z0+d : ez > z0))) continue;
      const pitchNy = f.n[1] * cp - f.n[2] * sp;
      const pitchNz = f.n[1] * sp + f.n[2] * cp;
      const nx = f.n[0] * cy - pitchNz * sy;
      const nz = f.n[0] * sy + pitchNz * cy;
      for (const idx of tri) {
        const p = f.v[idx], uv = uvs[idx];
        const relY = y0 + p[1]*h - pivotY;
        const relZ = z0 + p[2]*d - pivotZ;
        const pitchedY = pivotY + relY * cp - relZ * sp;
        const pitchedZ = pivotZ + relY * sp + relZ * cp;
        const px = x0 + p[0]*w;
        const wx = cx + px * cy - pitchedZ * sy;
        const wz = cz + px * sy + pitchedZ * cy;
        arr.push(wx, y + pitchedY, wz, nx, pitchNy, nz, uv[0], uv[1], type);
      }
    }
  }

  function makeMesh(data, stride = 9) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return { buffer, count: data.length / stride };
  }
  function buildOceanMesh() {
    return makeMesh(IslandCoast.surface(WORLD_MIN, WORLD_MAX, WATER_LEVEL,
      OCEAN_ENABLED ? OCEAN_PADDING : 0, currentBiome(), getBlock, BLOCK, inland), 4);
  }
  function disposeMesh(mesh) {
    if (mesh && mesh.buffer) gl.deleteBuffer(mesh.buffer);
  }
  function disposeChunkMesh(ck) {
    const old = chunkMeshes.get(ck);
    if (!old) return;
    disposeMesh(old.opaque);
    disposeMesh(old.water);
    disposeMesh(old.detail);
    chunkMeshes.delete(ck);
  }
  // These materials only appear in the detail mesh. They never enter the
  // collision grid or occlude pickups, sight lines or enemy paths.
  const DETAIL = {
    meadow: 49, reed: 50, straw: 51, flower: 52,
    cap: 53, basalt: 54, frost: 55, cinder: 56
  };

  function addGroundCover(arr, contacts, x, y, z, biome, shade, stone) {
    const roll = seededHash(x * 6.83 + 4, z * 9.23 - 1);
    // Keep the lid and pickup cue visible, including on rocky ledges.
    if (roll > .29 || crateTiles.has(pathIndex(x, z))) return;
    if (stone && roll < .083) {
      contact(contacts,x+.5,y,z+.5,.59,.53,.39);
      IslandTerrain.slab(arr, x, y, z, biome, seededHash(x - 4, z + 94), shade, pushBox);
      return;
    }
    const patch = noise2(x * .18, z * .18);
    if (roll > .045 + patch * .26) return;
    const species = seededHash(x + 17.8, z * 4.29);
    const size = seededHash(z * 7.1, x * 3.5) * .6 + .68;
    const cx = x + .27 + .45 * seededHash(x - 19, z);
    const cz = z + .27 + .45 * seededHash(x, z + 13);
    contact(contacts,cx,y,cz,.415*size,.32*size,.31);
    const tint = shade * .7;
    if (biome === 'forest' && species < .14) {
      pushBox(arr, cx - .055, y, cz - .055, .11, .22 * size, .11, BLOCK.SNOW + tint);
      pushBox(arr, cx - .16, y + .22 * size, cz - .16, .32, .1, .32, DETAIL.cap + tint);
      pushBox(arr, cx - .09, y + .22 * size + .1, cz - .09, .18, .05, .18, DETAIL.cap + tint);
      return;
    }
    if (biome === 'tundra' && species < .42) {
      for (let i = -1; i <= 1; i++) {
        const height = size * (i === 0 ? .48 : .21);
        pushBox(arr, cx + i * .14, y, cz + i * .07, .13, height, .13, DETAIL.frost + tint);
        pushBox(arr, cx + i * .14, y + height, cz + i * .07, .13, .05, .13, BLOCK.SNOW + tint);
      }
      return;
    }
    const barren = biome === 'ashlands' || biome === 'rocky' || biome === 'tundra';
    if (barren || species > .74 || ((biome === 'dunes' || biome === 'dustfield') && species < .3)) {
      IslandTerrain.rubble(arr, cx, y, cz, biome, size, tint, seededHash(x + 72, z - 9), pushBox);
      return;
    }
    const swamp = biome === 'swamp';
    const dry = biome === 'dunes' || biome === 'dustfield';
    const blade = dry ? DETAIL.straw : swamp ? DETAIL.reed : DETAIL.meadow;
    if (dry && species < .39) {
      // Desert rosettes between the patches of straw.
      pushBox(arr, cx - .08, y, cz - .08, .16, .37 * size, .16, 74 + tint);
      pushBox(arr, cx - .27, y + .04, cz - .054, .54, .11, .11, 74 + tint);
      pushBox(arr, cx - .058, y + .08, cz - .23, .12, .11, .46, 72 + tint);
      return;
    }
    if (!dry && !swamp && species > .59) {
      // Fallen leaves between grass patches.
      for (let i = -1; i <= 1; i++) {
        pushBox(arr, cx + i * .18, y, cz + i * i * .13, .14, .018, .09, (i ? 82 : 72) + tint);
      }
      return;
    }
    const height = size * (swamp ? .58 : dry ? .24 : .34);
    for (let i = -1; i <= 1; i++) {
      const h = i === 0 ? height : height * (.61 + i * .15);
      pushBox(arr, cx + i * .13, y, cz + i * .09, .064, h, .08, blade + tint);
    }
    if (swamp) {
      pushBox(arr, cx - .02, y + height, cz - .02, .105, .18, .12, BLOCK.WOOD + tint);
      if (species < .3) {
        pushBox(arr, cx - .23, y, cz - .14, .46, .036, .29, 72 + tint);
        pushBox(arr, cx - .14, y, cz - .2, .26, .04, .4, 69 + tint);
      }
    } else if (!dry && species < .4) {
      pushBox(arr, cx - .07, y + height, cz - .06, .2, .1, .2, DETAIL.flower + tint);
    }
  }

  function groundShade(x,y,z) {
    // Overhead shade is independent of per-corner occlusion.
    for (let i=2;i<=10;i++) {
      const above = getBlock(x,y+i,z);
      if (above && above !== BLOCK.CLOUD) return .235;
    }
    return 0;
  }

  function shadowFloor(x,y,z) {
    return isAutoStepSurface(getBlock(x,y,z)) && !occluder(x,y+1,z);
  }
  function contact(arr,x,y,z,rx,rz,alpha) {
    Landscape.contact(arr,x,y,z,rx,rz,alpha,shadowFloor);
  }

  // Pick one clear tile in a fraction of chunks. Never reserve a cell in
  // the world grid, change a loot roll, or crowd the extraction signal.
  function remnantSite(x0,z0,biome) {
    if (seededHash(x0-192,z0+737) > .117) return null;
    const zone = mission.landingZone;
    for (let i=0;i<6;i++) {
      const x=x0+1+Math.floor(seededHash(x0+i*71,z0+93)*(CHUNK_SIZE-2));
      const z=z0+1+Math.floor(seededHash(x0-39,z0+i*57)*(CHUNK_SIZE-2));
      const y=floorHeights[pathIndex(x,z)];
      if (y<=WATER_LEVEL+1 || !shadowFloor(x,y-1,z) || getBlock(x,y,z)) continue;
      // Snow on a pine crown is also solid. Only dress real terrain.
      if (customMeshCells[blockIndex(x,y-1,z)] || y !== terrainHeight(x,z)+1) continue;
      if (plantsByChunk.get(chunkKey(chunkCoord(x),chunkCoord(z)))?.some(p=>p.x===x && p.z===z)) continue;
      if (biome==='dustfield' && dustfieldProtectedAt(x,z,3)) continue;
      if (zone && Math.hypot(x+.5-zone.x,z+.5-zone.z)<8) continue;
      const close = p => Math.abs(p.x-x-.5)<2 && Math.abs(p.z-z-.5)<2;
      if (crates.some(close) || toxicBarrels.some(close) || pickups.some(close)) continue;
      const roll = seededHash(x-64,z+15);
      const kind = roll < .64 ? biome : roll < .82 ? 'forest' : 'rocky';
      return {x,y,z,kind,turn:Math.floor(seededHash(x+17,z-36)*4)};
    }
    return null;
  }

  function buildChunkMesh(cx, cz) {
    if (!plantsByChunk.has(chunkKey(cx, cz))) return;
    const opaque = [], water = [], detail = [], contacts = [];
    const biome = currentBiome();
    const rock = IslandTerrain.stone[biome] || BLOCK.STONE;
    const x0 = cx * CHUNK_SIZE, z0 = cz * CHUNK_SIZE;
    const site = ship ? null : remnantSite(x0,z0,biome);
    for (let x = x0; x < x0 + CHUNK_SIZE; x++) {
      for (let z = z0; z < z0 + CHUNK_SIZE; z++) {
        if (!inland(x, z)) continue;
        if (!ship) IslandCoast.dress(detail, x, z, WATER_LEVEL, WORLD_MIN, WORLD_MAX,
          OCEAN_ENABLED && OCEAN_PADDING > 0, biome, getBlock, BLOCK, seededHash, pushBox, inland);
        for (let y = 0; y <= MAX_Y + 26; y++) {
          const type = getBlock(x, y, z);
          // The seats and baggage use solid cells but have open, custom meshes.
          if (!type || type === BLOCK.CLOUD || type === createDustfieldTerminal.FURNITURE || customMeshCells[blockIndex(x, y, z)]) continue;
          const arr = usesTransparentMesh(type) ? water : opaque;
          const material = type === BLOCK.STONE ? rock : type;
          for (const f of faces) {
            const nt = getBlock(x + f.n[0], y + f.n[1], z + f.n[2]);
            // Draw the supporting face under roots even when the model tapers.
            if (neighborHidesFace(type, nt) &&
                !customMeshCells[blockIndex(x + f.n[0], y + f.n[1], z + f.n[2])]) continue;
            // The continuous surface replaces only top faces at the waterline.
            if (y === WATER_LEVEL && f.n[1] === 1 && (type === BLOCK.WATER || type === BLOCK.ICE)) continue;
            if (f.n[1] === 1 && nt === BLOCK.METAL && onTrailer(x,z)) {
              pushFace(arr, x, y, z, f, material + .48);
            } else if (f.n[1] === 1 && !nt && isAutoStepSurface(type)) {
              // Pack occlusion into the fractional part of the material ID.
              const shade = groundShade(x, y, z);
              pushTerrainFace(arr, x, y, z, f, material + shade);
              if (type !== BLOCK.ICE && type !== BLOCK.ASPHALT && type !== BLOCK.RUNWAY_MARK &&
                  (biome !== 'dustfield' || !dustfieldProtectedAt(x, z, 1))) {
                if (site && site.x===x && site.z===z && site.y===y+1) {
                  buildRemnant(detail,site.kind,x,y+1,z,site.turn,shade,pushBox);
                  contact(contacts,x+.5,y+1,z+.5,.64,.61,.42);
                } else {
                  addGroundCover(detail,contacts,x,y+1,z,biome,shade,type===BLOCK.STONE);
                }
              }
            } else {
              if (f.n[1]===0 && !nt && isAutoStepSurface(type)) {
                pushTerrainFace(arr,x,y,z,f,material);
              } else {
                pushFace(arr,x,y,z,f,material);
              }
              if (!nt && type === BLOCK.STONE && f.n[1] === 0) {
                IslandTerrain.ledge(detail, x, y, z, f.n, biome, seededHash, pushBox);
              }
            }
          }
        }
      }
    }
    const ck = chunkKey(cx, cz);
    for (const plant of plantsByChunk.get(ck) || []) {
      if (biome === 'rocky' && crateTiles.has(pathIndex(plant.x, plant.z))) continue;
      contact(contacts,plant.x+.5,plant.h+1,plant.z+.5,1.16,1.11,.48);
      buildIslandPlant(plant, biome, seededHash, opaque, detail, pushBox);
    }
    // Batch the entire terminal trim once, even where its shell crosses chunks.
    if (biome === 'dustfield') {
      const plan = dustfieldPlan();
      if (chunkCoord(plan.hangar.x) === cx && chunkCoord(plan.hangar.z) === cz) {
        plan.terminal.build(opaque, detail, pushBox);
      }
      if (plan.trailer && chunkCoord(plan.trailer.x) === cx && chunkCoord(plan.trailer.z) === cz) {
        plan.trailer.build(opaque, pushBox, pushBoxJointY);
      }
      if (chunkCoord(plan.tower.x) === cx && chunkCoord(plan.tower.z) === cz) {
        IslandTerrain.buildTower(plan, opaque, detail, pushBox);
      }
    }
    if (ship && cx === 0 && cz === 0) ship.trim(opaque, pushBox);
    disposeChunkMesh(ck);
    if (!opaque.length && !water.length && !detail.length) return;
    chunkMeshes.set(ck, {
      opaque: makeMesh(opaque), water: makeMesh(water),
      detail: detail.length ? makeMesh(detail) : null,
      contacts: new Float32Array(contacts),
      bounds: Landscape.bounds(opaque,water,detail),
      centerX: x0 + CHUNK_SIZE / 2, centerZ: z0 + CHUNK_SIZE / 2
    });
  }
  function rebuildMeshes() {
    // Release attributes bound to old terrain.
    for (const attr of [loc.pos, loc.normal, loc.uv, loc.type]) gl.disableVertexAttribArray(attr);
    [...chunkMeshes.keys()].forEach(ck => disposeChunkMesh(ck));
    const opaque = [], water = [];
    // Keep empty global meshes for compatibility; terrain is drawn per chunk.
    disposeMesh(meshes.opaque);
    disposeMesh(meshes.water);
    disposeMesh(meshes.ocean);
    meshes.opaque = makeMesh(opaque);
    meshes.water = makeMesh(water);
    meshes.ocean = buildOceanMesh();
    loadedChunks.forEach(k => {
      const parts = k.split(',');
      buildChunkMesh(+parts[0], +parts[1]);
    });
    dirtyChunks.clear();
    fullRebuildQueued = false;
    rebuildQueued = false;
  }
  function markDirtyChunk(cx, cz) {
    if (chunkInWorld(cx, cz) && loadedChunks.has(chunkKey(cx, cz))) dirtyChunks.add(chunkKey(cx, cz));
  }
  function rebuildDirtyChunks() {
    dirtyChunks.forEach(k => {
      const parts = k.split(',');
      buildChunkMesh(+parts[0], +parts[1]);
    });
    dirtyChunks.clear();
    rebuildQueued = false;
  }
  function performQueuedRebuild() {
    if (fullRebuildQueued) rebuildMeshes();
    else rebuildDirtyChunks();
  }
  function queueRebuild(x = null, z = null) {
    if (x === null || z === null) {
      fullRebuildQueued = true;
    } else if (!fullRebuildQueued) {
      const cx = chunkCoord(x), cz = chunkCoord(z);
      markDirtyChunk(cx, cz);
      markDirtyChunk(cx - 1, cz);
      markDirtyChunk(cx + 1, cz);
      markDirtyChunk(cx, cz - 1);
      markDirtyChunk(cx, cz + 1);
      // A changed corner can also affect the diagonal chunk's vertex shade.
      const dx = x-cx*CHUNK_SIZE, dz = z-cz*CHUNK_SIZE;
      if ((dx===0 || dx===CHUNK_SIZE-1) && (dz===0 || dz===CHUNK_SIZE-1)) {
        markDirtyChunk(cx+(dx ? 1 : -1),cz+(dz ? 1 : -1));
      }
    }
    if (!rebuildQueued) { rebuildQueued = true; requestAnimationFrame(performQueuedRebuild); }
  }

  function collidesAt(pos) {
    if (ship?.rescue.blocks(pos)) return true;
    const minX = Math.floor(pos[0] - PLAYER_RADIUS), maxX = Math.floor(pos[0] + PLAYER_RADIUS);
    const minY = Math.floor(pos[1]), maxY = Math.floor(pos[1] + PLAYER_HEIGHT);
    const minZ = Math.floor(pos[2] - PLAYER_RADIUS), maxZ = Math.floor(pos[2] + PLAYER_RADIUS);
    for (let x = minX; x <= maxX; x++) for (let z = minZ; z <= maxZ; z++) {
      if (!inland(x, z)) return true;
      for (let y = minY; y <= maxY; y++) {
        if (blocksMovement(getBlock(x, y, z))) return true;
      }
    }
    return false;
  }

  function tryAutoStep(axis, dir, fromY) {
    if (PLAYER_STEP_HEIGHT <= 0 || !player.grounded || player.vel[1] > 0 || axis === 1) return false;

    const probeX = player.pos[0] + (axis === 0 ? dir * (PLAYER_RADIUS + 0.06) : 0);
    const probeZ = player.pos[2] + (axis === 2 ? dir * (PLAYER_RADIUS + 0.06) : 0);
    const surfaceY = ship ? Math.floor(fromY+.01) : topSolidY(probeX, probeZ);
    const rise = surfaceY + 1.001 - fromY;

    // Auto-step is for regular terrain only. Mission machines, trees, cactus,
    // and other props still behave like deliberate obstacles.
    if (rise <= 0.02 || rise > PLAYER_STEP_HEIGHT) return false;
    const tread=getBlock(Math.floor(probeX),surfaceY,Math.floor(probeZ));
    if (!isAutoStepSurface(tread) && !(ship && tread===BLOCK.WOOD)) return false;

    const stepped = player.pos.slice();
    stepped[1] = surfaceY + 1.001;
    if (collidesAt(stepped)) return false;
    player.pos[1] = stepped[1];
    cameraStepOffsetY = Math.max(-PLAYER_STEP_HEIGHT, cameraStepOffsetY - rise);
    player.grounded = true;
    return true;
  }

  function updateCameraStepSmoothing(dt) {
    if (cameraStepOffsetY >= 0) {
      cameraStepOffsetY = 0;
      return;
    }
    const blend = 1 - Math.pow(0.04, dt / PLAYER_STEP_SMOOTH_SECONDS);
    cameraStepOffsetY += (0 - cameraStepOffsetY) * blend;
    if (cameraStepOffsetY > -0.001) cameraStepOffsetY = 0;
  }

  function moveAxis(axis, amount) {
    if (amount === 0) return;
    const fromY = player.pos[1];
    player.pos[axis] += amount;
    if (collidesAt(player.pos)) {
      const dir = Math.sign(amount);
      if (tryAutoStep(axis, dir, fromY)) return;
      if (axis === 0) player.pos[axis] = dir > 0 ? Math.floor(player.pos[axis] + PLAYER_RADIUS) - PLAYER_RADIUS - 0.001 : Math.floor(player.pos[axis] - PLAYER_RADIUS + 1) + PLAYER_RADIUS + 0.001;
      if (axis === 1) {
        if (dir < 0) { player.pos[axis] = Math.floor(player.pos[axis]) + 1.001; player.grounded = true; }
        else player.pos[axis] = Math.floor(player.pos[axis] + PLAYER_HEIGHT) - PLAYER_HEIGHT - 0.001;
        player.vel[1] = 0;
      }
      if (axis === 2) player.pos[axis] = dir > 0 ? Math.floor(player.pos[axis] + PLAYER_RADIUS) - PLAYER_RADIUS - 0.001 : Math.floor(player.pos[axis] - PLAYER_RADIUS + 1) + PLAYER_RADIUS + 0.001;
    }
  }

  function startInsertionDrop() {
    clearMovementInput();
    document.body.classList.remove('stage-transition');
    const x = Math.floor(player.pos[0]);
    const z = Math.floor(player.pos[2]);
    const groundY = topSolidY(x, z) + 1.001;
    mission.insertionActive = true;
    mission.insertionTargetY = groundY;
    touchInput.moveX = 0;
    touchInput.moveY = 0;
    touchInput.jump = false;
    cameraStepOffsetY = 0;
    player.grounded = false;
    player.vel = [0, -INSERTION_FALL_SPEED * .55, 0];
    player.pos[1] = Math.min(MAX_Y + INSERTION_DROP_HEIGHT, groundY + INSERTION_DROP_HEIGHT);
    mission.dropCall = '';
  }

  function updateDropBriefing() {
    if (!attempt || !mission.insertionActive || document.hidden || !isGameLive()) return;
    const remaining = (player.pos[1] - mission.insertionTargetY) / INSERTION_DROP_HEIGHT;
    const call = remaining > .55 ? 'dropIn' : 'dropReturn';
    if (call === mission.dropCall) return;
    mission.dropCall = call;
    showRadioComms(call);
  }

  function finishInsertionDrop() {
    if (!mission.insertionActive) return;
    mission.insertionActive = false;
    cameraStepOffsetY = 0;
    player.pos[1] = Math.max(player.pos[1], mission.insertionTargetY);
    player.vel = [0, 0, 0];
    player.grounded = true;
    sound('land', 1, 1, { surface: playerAudioSurface(), gait: 'land' });
    popMessage(chain ? 'CHAIN ' + (chain.length + 1) + ' · ' + H.multiplier(chain.length + 1) + '× XP' : 'TOUCHDOWN', 'pickup small');
    if (radioComms.dataset.drop) hideRadioComms();
    if (attempt && !attempt.landed) {
      attempt.landed = true;
      window.ZomVoxAnalytics?.levelStart(currentLocationLabel(), analyticsContext({ side_mission: attempt.side }));
      trackGameEvent('player_dropped');
    }
  }

  function updateMovement(dt) {
    const forward = [Math.sin(player.yaw), 0, Math.cos(player.yaw)];
    const right = [Math.cos(player.yaw), 0, -Math.sin(player.yaw)];
    let mx = 0, mz = 0;
    const insertion = mission.insertionActive;
    if (!insertion && (keys.KeyW || keys.ArrowUp)) { mx += forward[0]; mz += forward[2]; }
    if (!insertion && (keys.KeyS || keys.ArrowDown)) { mx -= forward[0]; mz -= forward[2]; }
    if (!insertion && (keys.KeyD || keys.ArrowRight)) { mx -= right[0]; mz -= right[2]; }
    if (!insertion && (keys.KeyA || keys.ArrowLeft)) { mx += right[0]; mz += right[2]; }
    if (!insertion && (touchInput.moveY || touchInput.moveX)) {
      mx += forward[0] * touchInput.moveY + right[0] * touchInput.moveX;
      mz += forward[2] * touchInput.moveY + right[2] * touchInput.moveX;
    }
    const movingInput = Math.hypot(mx, mz) > 0.05;
    const len = Math.hypot(mx, mz) || 1; mx /= len; mz /= len;
    const sprint = keys.ShiftLeft || keys.ShiftRight;
    const speed = 5.35 * currentPlayerSpeedMultiplier() * (sprint ? 1.55 : 1.0) * surfaceMoveMultiplier(player.pos[0], player.pos[2]);
    if (insertion) {
      player.vel[0] = 0;
      player.vel[2] = 0;
    } else if (isOnIceSurface()) {
      const targetX = mx * speed;
      const targetZ = mz * speed;
      const slideBlend = movingInput ? 0.075 : 0.022;
      player.vel[0] += (targetX - player.vel[0]) * slideBlend;
      player.vel[2] += (targetZ - player.vel[2]) * slideBlend;
    } else {
      player.vel[0] = mx * speed;
      player.vel[2] = mz * speed;
    }
    player.vel[1] -= (insertion ? 9 : 22) * dt;
    const landingSpeed = Math.max(0, -player.vel[1]);
    if (insertion) player.vel[1] = Math.max(player.vel[1], -INSERTION_FALL_SPEED);
    const wasGrounded = player.grounded;
    if (!insertion && (keys.Space || touchInput.jump) && player.grounded) { player.vel[1] = 8.2; player.grounded = false; }
    moveAxis(0, player.vel[0] * dt);
    moveAxis(2, player.vel[2] * dt);
    clampToWorld(player.pos);
    player.grounded = false;
    moveAxis(1, player.vel[1] * dt);
    if (insertion && player.grounded) finishInsertionDrop();
    else if (!wasGrounded && player.grounded && landingSpeed > 3.2) sound('land', Math.min(1.2, landingSpeed / 8), 1, { surface: playerAudioSurface(), gait: 'land' });
    updateFootstepAudio(dt, movingInput, sprint, insertion);
    clampToWorld(player.pos);
    updateCameraStepSmoothing(dt);
    ensureChunks();
    if (player.pos[1] < -20) damagePlayer(999);
  }

  function enemySpawnPoint(nearby) {
    for (let i = 0; i < 28; i++) {
      const a = seededHash(performance.now() * .001 + i, player.pos[0] + i) * Math.PI * 2;
      const roll = seededHash(player.pos[2] - i * 17, performance.now() * .002);
      const r = nearby ? 11 + roll * 5 : 24 + roll * 38;
      const x = Math.floor(player.pos[0] + Math.cos(a) * r);
      const z = Math.floor(player.pos[2] + Math.sin(a) * r);
      if (!inland(x, z)) continue;
      generateChunk(chunkCoord(x), chunkCoord(z));
      const y = topSolidY(x, z) + 1;
      if (enemies.some(e => Math.hypot(e.x - x - .5, e.z - z - .5) < (nearby ? 3 : 1.25))) continue;
      const surface = getBlock(x, y - 1, z);
      const propSurface = surface === BLOCK.WOOD || surface === BLOCK.CACTUS || surface === BLOCK.DEAD_WOOD ||
        surface === BLOCK.METAL || surface === BLOCK.SPIRE_METAL || surface === BLOCK.RED_LIGHT || surface === BLOCK.DARK_RED ||
        surface === BLOCK.SHUTDOWN_PAD || surface === BLOCK.BRICK || surface === BLOCK.LAMP;
      if (!propSurface && surface !== BLOCK.WATER && getBlock(x, y, z) !== BLOCK.WATER &&
        !blocksMovement(getBlock(x, y, z)) && !blocksMovement(getBlock(x, y + 1, z))) {
        return { x: x + .5, y, z: z + .5 };
      }
    }
    return null;
  }

  function enemyVariantStats(x, z) {
    const roll = ship ? 0 : seededHash(x * 12.7 - 4, z * 8.4 + 6);
    if (roll < 0.62) {
      return { kind: 'normal', windup: .38, hp: 48, speed: 2.55, scale: 1, attackCooldown: .9, retreat: .34, bodyType: 10, limbType: 11, eyeType: 12 };
    }
    if (roll < 0.80) {
      return { kind: 'speedy', windup: .25, hp: 28, speed: 3.35, scale: .78, attackCooldown: .68, retreat: .28, bodyType: 18, limbType: 10, eyeType: 12 };
    }
    if (roll < 0.90) {
      return { kind: 'spitter', windup: .65, hp: 48, speed: 2.35, scale: 1, attackCooldown: 1.18, retreat: .52, attackRange: SPITTER_BILE_RANGE, spitsBile: true, bodyType: BLOCK.PURPLE_ZOMBIE, limbType: BLOCK.DARK_PURPLE_ZOMBIE, eyeType: 12 };
    }
    if (roll < 0.98) {
      return { kind: 'brute', windup: .72, hp: 96, speed: 1.72, scale: 1.24, attackCooldown: 1.25, retreat: .46, bodyType: 19, limbType: 11, eyeType: 20 };
    }
    return { kind: 'grey', windup: .48, hp: 118, speed: 1.18, scale: 1, attackCooldown: 1.15, retreat: .38, bodyType: 35, limbType: 36, eyeType: 12 };
  }

  function spawnEnemy(nearby = false, passenger = null) {
    if (ship && !passenger) return;
    const p = passenger || enemySpawnPoint(nearby);
    if (!p) return;
    const variant = enemyVariantStats(p.x, p.z);
    if (passenger) {
      variant.scale = p.look.height;
      variant.bodyType = p.look.skin;
      variant.speed = 1.7 / p.look.width;
    }
    const dx = player.pos[0] - p.x, dz = player.pos[2] - p.z;
    const spawnDepth = passenger ? 0 : 1.95 * variant.scale;
    enemies.push({
      passenger,
      x: p.x,
      y: p.y - spawnDepth,
      z: p.z,
      spawnY: p.y - spawnDepth,
      targetY: p.y,
      emerge: passenger ? 1 : 0,
      hp: variant.hp,
      maxHp: variant.hp,
      speed: variant.speed,
      attack: 0,
      windup: 0,
      attackPose: 0,
      retreat: 0,
      moveBlend: 0,
      walkCycle: seededHash(p.x, p.z),
      blinkSeed: seededHash(p.x * 3.7 + 18, p.z * 5.9 - 22),
      mouthOpenTimer: 0,
      big: variant.kind === 'brute',
      variant,
      face: Math.atan2(dx, -dz),
      steerSide: seededHash(p.x * 2.3 + 41, p.z * 4.9 - 12) > .5 ? 1 : -1
    });
  }

  function lerpAngle(a, b, t) {
    let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return a + d * t;
  }

  // One reverse flood from the player serves the whole horde. A one-cell
  // border of zeroes keeps neighbor lookups inside the finite island.
  const pathWidth = WORLD_WIDTH + 2;
  const floorHeights = new Int16Array(pathWidth * pathWidth);
  const pathDistance = new Int32Array(floorHeights.length);
  const pathQueue = new Int32Array(floorHeights.length);
  const pathOffsets = [-1, 1, -pathWidth, pathWidth];
  let pathGoal = -1;

  function pathIndex(x, z) {
    return (Math.floor(x) - WORLD_MIN + 1) * pathWidth + Math.floor(z) - WORLD_MIN + 1;
  }

  function mapEnemyTerrain() {
    pathGoal = -1;
    floorHeights.fill(0);
    const trailer = currentBiome() === 'dustfield' && dustfieldPlan().trailer;
    for (let x = WORLD_MIN; x <= WORLD_MAX; x++) {
      for (let z = WORLD_MIN; z <= WORLD_MAX; z++) {
        if (!inland(x, z)) continue;
        const y = topSolidY(x, z) + 1;
        floorHeights[pathIndex(x, z)] = (trailer && trailer.contains(x,z)) ||
          getBlock(x, y, z) === BLOCK.WATER ? 0 : y;
      }
    }
  }

  function updatePursuitMap() {
    const goal = pathIndex(player.pos[0], player.pos[2]);
    if (goal === pathGoal) return;
    pathGoal = goal;
    pathDistance.fill(-1);
    pathDistance[goal] = 0;
    pathQueue[0] = goal;
    let count = 1;
    for (let head = 0; head < count; head++) {
      const cell = pathQueue[head];
      const height = floorHeights[cell];
      for (const offset of pathOffsets) {
        const from = cell + offset;
        if (!floorHeights[from] || pathDistance[from] >= 0) continue;
        const climb = height - floorHeights[from];
        if (height && (climb > 1 || climb < -3)) continue;
        pathDistance[from] = pathDistance[cell] + 1;
        pathQueue[count++] = from;
      }
    }
  }

  function enemyFloor(e, x, z) {
    const y = floorHeights[pathIndex(x, z)];
    if (!y || y - e.y > 1.35 || e.y - y > 3.25) return 0;
    return y;
  }

  function moveEnemyToward(e, dx, dz, dist, dt, backingOff) {
    const cell = pathIndex(e.x, e.z);
    const side = e.steerSide;
    let ux = dx / dist, uz = dz / dist;
    let speed = e.speed;
    if (backingOff) {
      ux = -ux;
      uz = -uz;
      speed *= 1.45;
    } else {
      if (e.variant.kind === 'grey' && dx * Math.sin(player.yaw) + dz * Math.cos(player.yaw) > 0) {
        speed *= 2.45;
      }
      if (e.variant.kind === 'speedy' && dist > 3 && dist < 13) {
        // Arc around the pack, then close directly over the final few blocks.
        ux -= dz / dist * side * .65;
        uz += dx / dist * side * .65;
      }
      if (pathDistance[cell] > 0 && !enemyFloor(e, e.x + ux * .8, e.z + uz * .8)) {
        let best = Infinity;
        for (const offset of pathOffsets) {
          const next = cell + offset;
          if (pathDistance[next] !== pathDistance[cell] - 1) continue;
          const x = Math.floor(next / pathWidth) + WORLD_MIN - .5;
          const z = next % pathWidth + WORLD_MIN - .5;
          if (!enemyFloor(e, x, z)) continue;
          const score = Math.hypot(player.pos[0] - x, player.pos[2] - z);
          if (score < best) {
            best = score;
            ux = x - e.x;
            uz = z - e.z;
          }
        }
      }
    }
    for (const other of enemies) {
      if (other === e || other.dead || other.emerge < 1 || Math.abs(e.y - other.y) > 1.5) continue;
      const sx = e.x - other.x, sz = e.z - other.z;
      const distance = Math.hypot(sx, sz);
      const spacing = .62 * (e.variant.scale + other.variant.scale);
      if (distance >= spacing) continue;
      const strength = 1.6 * (1 - distance / spacing) / Math.max(.01, distance);
      ux += sx * strength;
      uz += sz * strength;
    }
    const stride = speed * surfaceMoveMultiplier(e.x, e.z) * dt / Math.max(.2, Math.hypot(ux, uz));
    const stepX = ux * stride, stepZ = uz * stride;
    // Slide along blocked edges while rejoining the route.
    for (const [sx, sz] of [[stepX, stepZ], [stepX, 0], [0, stepZ], [-side * stepZ, side * stepX]]) {
      if (!sx && !sz) continue;
      const y = enemyFloor(e, e.x + sx, e.z + sz);
      if (!y) continue;
      e.x += sx;
      e.z += sz;
      e.y += (y - e.y) * Math.min(1, dt * 8);
      return true;
    }
    e.steerSide *= -1;
    return false;
  }

  function nextZombieMoanInterval() {
    return ZOMBIE_MOAN_INTERVAL_MIN + Math.random() * (ZOMBIE_MOAN_INTERVAL_MAX - ZOMBIE_MOAN_INTERVAL_MIN);
  }

  function zombieMoanPlaybackRate(enemy) {
    const kind = enemy.variant?.kind || 'normal';
    if (kind === 'speedy') return 1.25;
    if (kind === 'grey') return -0.75;
    if (kind === 'brute') return 0.75;
    return 1;
  }

  function enemyAttackRange(enemy, stats) {
    if (stats.attackRange) return stats.attackRange;
    if (enemy.big) return 1.82;
    if (stats.kind === 'speedy') return 1.42;
    return 1.58;
  }

  function enemyHasSight(e) {
    const dx = player.pos[0] - e.x, dz = player.pos[2] - e.z;
    const startY = e.y + 1.46 * e.variant.scale;
    const dy = player.pos[1] + 1 - startY;
    const steps = Math.ceil(Math.hypot(dx, dy, dz) * 5);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const type = getBlock(Math.floor(e.x + dx * t), Math.floor(startY + dy * t), Math.floor(e.z + dz * t));
      if (blocksMovement(type)) return false;
    }
    return true;
  }

  function spawnBileSpit(e) {
    const y = e.y + 1.46 * e.variant.scale;
    const dx = player.pos[0] - e.x, dy = player.pos[1] + 1 - y, dz = player.pos[2] - e.z;
    const speed = 6.5 / (Math.hypot(dx, dy, dz) || 1);
    bileOrbs.push({
      x: e.x, y, z: e.z, vx: dx * speed, vy: dy * speed, vz: dz * speed,
      life: (SPITTER_BILE_RANGE + 1) / 6.5
    });
    sound('toxin', .46);
  }

  function updateBile(dt) {
    if (!bileOrbs.length) return;
    bileOrbs = bileOrbs.filter(orb => {
      orb.life -= dt;
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      orb.z += orb.vz * dt;
      const blocked = blocksMovement(getBlock(Math.floor(orb.x), Math.floor(orb.y), Math.floor(orb.z)));
      const hit = Math.hypot(orb.x - player.pos[0], orb.z - player.pos[2]) < PLAYER_RADIUS + .17 &&
        orb.y >= player.pos[1] && orb.y <= player.pos[1] + PLAYER_HEIGHT;
      if (hit && !blocked) takeInfectedHit();
      if (hit || blocked || orb.life <= 0) {
        spawnParticles(orb.x, orb.y, orb.z, 9, 23);
        return false;
      }
      return true;
    });
  }

  function updateEnemyAttack(e, dt) {
    const stats = e.variant;
    const distance = Math.hypot(player.pos[0] - e.x, player.pos[2] - e.z);
    const inReach = distance < enemyAttackRange(e, stats) && Math.abs(player.pos[1] - e.y) < 2.25;
    if (e.windup <= 0) {
      if (e.attack <= 0 && inReach && enemyHasSight(e)) e.windup = stats.windup;
      return;
    }
    e.windup = Math.max(0, e.windup - dt);
    if (e.windup > 0) return;
    if (inReach && enemyHasSight(e)) {
      if (stats.spitsBile) spawnBileSpit(e);
      else takeInfectedHit();
    }
    e.attack = stats.attackCooldown;
    e.attackPose = .34;
    e.retreat = stats.retreat;
  }

  function stopSoundHandle(handle) {
    if (handle && typeof handle.stop === 'function') handle.stop();
  }

  function stopEnemySounds(enemy) {
    if (!enemy) return;
    stopSoundHandle(enemy.moanHandle);
    enemy.moanHandle = null;
    enemy.mouthOpenTimer = 0;
  }

  function canPlayZombieMoan() {
    return (ship ? ship.awake : gunUnlocked()) && !mission.completed && !deathState.active && !worldRebuildState.active && !isMenuOpen();
  }

  function updateZombieMoans(dt) {
    if (!canPlayZombieMoan()) {
      zombieMoanTimer = Math.max(1.2, zombieMoanTimer);
      return;
    }
    zombieMoanTimer -= dt;
    if (zombieMoanTimer > 0) return;
    zombieMoanTimer = nextZombieMoanInterval();

    const nearby = [];
    for (const e of enemies) {
      if (e.dead || e.hp <= 0 || (e.emerge || 0) < 1) continue;
      const dist = Math.hypot(e.x - player.pos[0], e.z - player.pos[2]);
      if (ship && (ship.clock<e.passenger.wake || Math.abs(e.y-player.pos[1])>4)) continue;
      if (dist <= ZOMBIE_MOAN_RADIUS) nearby.push({ enemy: e, dist });
    }
    if (!nearby.length) return;

    nearby.sort((a, b) => a.dist - b.dist);
    nearby.slice(0, ZOMBIE_MOAN_MAX_VOICES).forEach(({ enemy, dist }, index) => {
      const closeness = 1 - dist / ZOMBIE_MOAN_RADIUS;
      const volume = Math.max(0.12, Math.min(0.74, 0.18 + closeness * 0.56));
      const stats = enemy.variant;
      const rate = zombieMoanPlaybackRate(enemy);

      // Stagger nearby voices so a small pack sounds layered instead of clipped.
      setTimeout(() => {
        if (!enemy.dead && enemy.hp > 0 && canPlayZombieMoan()) {
          stopSoundHandle(enemy.moanHandle);
          const handle = sound('zombieMoan', volume, rate, { variant: stats.kind });
          enemy.moanHandle = handle && typeof handle.stop === 'function' ? handle : null;
          if (enemy.moanHandle) {
            // Keep the mouth open for the actual sound handle duration, so
            // longer procedural moans automatically get longer mouth movement.
            enemy.mouthOpenTimer = Math.max(enemy.mouthOpenTimer || 0, enemy.moanHandle.duration || 1.05);
          }
        }
      }, index * 180);
    });
  }

  function updateEnemies(dt) {
    if ((!ship && !gunUnlocked()) || mission.completed || deathState.active) return;
    if (!ship) updatePursuitMap();
    updateBile(dt);
    if (deathState.active) return;
    nextSpawnTimer -= dt;
    const enemyCap = ENEMY_CAP + hordeLevel * HORDE_CAP_BONUS;
    if (!ship && nextSpawnTimer <= 0 && enemies.length < enemyCap) {
      const defending = mission.phase === PHASE_EXFIL && inLandingZone();
      spawnEnemy(defending);
      const pressure = Math.min(1.8, hordeLevel * .18);
      nextSpawnTimer = defending ? 2.8
        : Math.max(.75, 3.0 + Math.random() * 4.2 + Math.min(7, enemies.length * .25) - pressure);
    }
    for (const e of enemies) {
      if (e.dead || e.hp <= 0) continue;
      e.attackPose = Math.max(0, (e.attackPose || 0) - dt);
      e.mouthOpenTimer = Math.max(0, (e.mouthOpenTimer || 0) - dt);
      if ((e.emerge || 0) < 1) {
        e.emerge = Math.min(1, (e.emerge || 0) + dt * 1.75);
        const eased = 1 - Math.pow(1 - e.emerge, 2);
        e.y = e.spawnY + (e.targetY - e.spawnY) * eased;
        if (frameCounter % 8 === 0) spawnParticles(e.x, e.targetY - .08, e.z, 1, 22);
        continue;
      }
      const dx = player.pos[0] - e.x, dz = player.pos[2] - e.z;
      const dist = Math.hypot(dx, dz) || 1;
      let moved=false;
      if ((ship || dist<70) && !e.windup) {
        const oldX=e.x, oldZ=e.z;
        moved=ship ? ship.move(e,dt,enemies.length) : moveEnemyToward(e,dx,dz,dist,dt,e.retreat>0);
        if (moved) {
          const sx=e.x-oldX, sz=e.z-oldZ;
          advanceInfectedWalk(e,sx,sz,dt);
          if (!ship) {
            const from=floorHeights[pathIndex(oldX,oldZ)], to=floorHeights[pathIndex(e.x,e.z)];
            const look=.10/Math.max(dt,.001);
            const ahead=floorHeights[pathIndex(e.x+sx*look,e.z+sz*look)];
            advanceInfectedStep(e,dt,from,to,ahead===to+1);
          }
          if (ship && !e.chasing) e.face=lerpAngle(e.face,Math.atan2(sx,-sz),Math.min(1,dt*9));
        }
      }
      if (!ship || e.chasing || !moved) e.face=lerpAngle(e.face,Math.atan2(dx,-dz),Math.min(1,dt*9));
      if (!moved && e.terrainStep) advanceInfectedStep(e,dt,0,0,false);
      const moveTarget = moved ? 1 : 0;
      e.moveBlend = (e.moveBlend || 0) + (moveTarget - (e.moveBlend || 0)) * Math.min(1, dt * (moved ? 9 : 5));
      e.retreat = Math.max(0, (e.retreat || 0) - dt);
      e.attack -= dt;
      if (!ship || (ship.clock >= e.passenger.wake && !e.passenger.cabin?.locked)) updateEnemyAttack(e, dt);
      if (deathState.active) break;
    }
    enemies = enemies.filter(e => {
      const keep = !e.dead && e.hp > 0 && Math.hypot(e.x - player.pos[0], e.z - player.pos[2]) < 130;
      if (!keep) stopEnemySounds(e);
      return keep;
    });
  }

  function canDamagePlayer() {
    return !(deathState.active || worldRebuildState.active || extractionState.active || mission.huntDecisionActive || player.invuln > 0 || isMenuOpen());
  }

  // Both melee and bile start bite recovery. Environmental damage does not count.
  function takeInfectedHit() {
    if (damagePlayer(currentZombieDamage()) && attempt) attempt.bitten = true;
  }

  function damagePlayer(amount, impactSound = null) {
    if (!canDamagePlayer()) return false;
    const before = player.health;
    const biteDamage = amount >= STARTING_HEALTH / 2 - 0.01;
    const secondBite = biteDamage && player.woundRecoveryTimer > 0;
    if (secondBite) {
      player.health = 0;
      player.woundRecoveryTimer = 0;
      player.woundRecoveryDuration = 0;
      document.documentElement.style.removeProperty('--woundAlpha');
    } else if (biteDamage) {
      player.woundRecoveryDuration = currentBiteRecoverySeconds();
      player.woundRecoveryTimer = player.woundRecoveryDuration;
      player.health = STARTING_HEALTH / 2;
      document.documentElement.style.setProperty('--woundAlpha', '1');
    } else {
      player.health -= amount;
    }
    player.invuln = .45;
    if (attempt) attempt.damage += Math.max(0, before - Math.max(0, player.health));
    vibrate(player.health <= 0 ? [45, 45, 65] : 27);
    pulseDamage();
    shakeScreen();
    if (impactSound) sound(impactSound);
    if (player.health <= 0) {
      if (biteDamage) {
        trackGameEvent('player_bitten', {
          damage: amount,
          health_remaining: 0,
          lethal: !!secondBite
        });
      }
      beginDeathSequence();
    }
    else {
      if (!analyticsState.bitten) {
        analyticsState.bitten = true;
        trackGameEvent('first_bitten', {
          damage: amount,
          health_remaining: Math.max(0, Math.round(player.health)),
          recovery_seconds: Math.round(player.woundRecoveryDuration || 0)
        });
      }
      trackGameEvent('player_bitten', {
        damage: amount,
        health_remaining: Math.max(0, Math.round(player.health)),
        recovery_seconds: Math.round(player.woundRecoveryDuration || 0)
      });
      woundGaspTimer = Math.min(woundGaspTimer || 999, 1.2 + Math.random() * 1.8);
      if (biteDamage) maybeVoiceBitten();
      maybeVoiceLowHealth();
      sound('hurt');
    }
    return true;
  }
  function beginDeathSequence() {
    if (ship) {
      finishCruise(false);
      return;
    }
    if (deathState.active || worldRebuildState.active) return;
    clearMovementInput();
    deathState.active = true;
    hideRadioComms();
    deathState.timer = 0;
    deathState.ready = false;
    deathState.fadeStarted = false;
    deathState.overlayShown = false;
    deathState.decisionActive = false;
    deathState.decisionShown = false;
    deathState.reviving = false;
    deathState.reviveTimer = 0;
    deathState.bloodTimer = 0;
    deathState.yaw = player.yaw;
    deathState.pitch = .78;
    deathState.eye = [
      player.pos[0],
      topSolidY(Math.floor(player.pos[0]), Math.floor(player.pos[2])) + .96,
      player.pos[2]
    ];
    if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
    document.body.classList.add('dead', 'death-cinematic');
    document.body.classList.remove('low-health', 'wounded', 'death-fading', 'death-card-ready');
    player.health = 0;
    clearWoundRecovery();
    player.vel = [0, 0, 0];
    cancelReload();
    sound('death');
    spawnDeathBlood(player.pos[0], player.pos[1] + .65, player.pos[2], 36);
    deathTitle.textContent = 'DOWNED';
    deathText.textContent = 'Respond to Mission Command';
    deathStats.textContent = '';
    deathStats.classList.remove('simple');
    renderDeathUnlocks(null);
    hideDeathShare();
    if (deathGiveUp) deathGiveUp.textContent = 'No';
    if (deathContinue) deathContinue.textContent = 'Yes';
    const run = {
      kills: player.lifeKills,
      seconds: runSeconds(),
      bestCombo: player.lifeBestCombo
    };
    const unlockedBiomes = recordQuickHuntRun(run);
    if (unlockedBiomes.length) {
      sound('objectiveClear');
    }
    trackGameEvent('player_downed', {
      life_kills: run.kills,
      life_seconds: run.seconds,
      uplink_seconds: Math.floor(mission.uplinkSeconds),
      best_streak: run.bestCombo
    });
    // Record the interrupted hold before clearing it. Walking out alive still pauses.
    if (mission.phase === PHASE_EXFIL && !mission.completed) {
      mission.uplinkSeconds = 0;
      mission.wasInside = false;
    }
    deathFill.style.width = '0%';
    deathOverlay.classList.remove('show', 'ready', 'cinematic', 'awaiting-choice', 'reviving');
    void deathOverlay.offsetWidth;
  }
  function updateDeath(dt) {
    deathState.timer += dt;
    if (deathState.timer < DEATH_BLOOD_DURATION) {
      deathState.bloodTimer -= dt;
      if (deathState.bloodTimer <= 0) {
        spawnDeathBlood(player.pos[0], player.pos[1] + .45, player.pos[2], 6);
        deathState.bloodTimer = .16 + Math.random() * .18;
      }
    }
    updateParticles(dt);
    if (!deathState.decisionShown && deathState.timer >= .55) {
      deathState.decisionShown = true;
      deathState.decisionActive = true;
      showRadioDecisionPrompt('Signal Check', 'Do you want to keep going?', 'death', 6.4);
    }
    if (!deathState.reviving) return;
    deathState.reviveTimer += dt;
    const progress = Math.min(1, deathState.reviveTimer / deathState.duration);
    deathFill.style.width = (progress * 100).toFixed(1) + '%';
    const remaining = Math.max(0, deathState.duration - deathState.reviveTimer);
    deathText.textContent = 'Reviving in ' + remaining.toFixed(1) + 's';
    if (progress >= 1) {
      respawn();
    }
  }

  function acceptDeathRevive() {
    if (!deathState.active || !deathState.decisionActive || deathState.reviving) return;
    sound('confirm');
    if (!touchMode) requestPointerLockSafe();
    deathState.decisionActive = false;
    hideRadioComms();
    deathState.reviving = true;
    deathState.reviveTimer = 0;
    hideHuntDecisionOverlay();
    document.body.classList.remove('death-cinematic');
    document.body.classList.add('death-fading', 'death-card-ready');
    deathTitle.textContent = 'REVIVING';
    deathText.textContent = 'Reviving in ' + deathState.duration.toFixed(1) + 's';
    deathFill.style.width = '0%';
    deathOverlay.classList.remove('cinematic', 'awaiting-choice');
    deathOverlay.classList.add('show', 'ready', 'reviving');
    void deathOverlay.offsetWidth;
  }
  function extractionReviveSpot(zone) {
    const ground = reachableGround(zone, EXFIL_RADIUS + PLAYER_RADIUS, FieldSupport.reviveDistance + 4);
    return FieldSupport.extractionDrop(ground, ({ x, y, z }) =>
      !collidesAt([x, y + .001, z]) && !collidesAt([x, y + 1.2, z]) &&
      !crateTiles.has(pathIndex(x, z)) &&
      !toxicBarrels.some(b => b.live && Math.hypot(b.x - x, b.z - z) < 3));
  }

  function respawn() {
    clearMovementInput();
    deathState.active = false;
    deathState.ready = false;
    deathState.timer = 0;
    deathState.fadeStarted = false;
    deathState.overlayShown = false;
    deathState.decisionActive = false;
    deathState.decisionShown = false;
    deathState.reviving = false;
    deathState.reviveTimer = 0;
    deathState.bloodTimer = 0;
    bileOrbs = [];
    player.deaths++;
    player.health = STARTING_HEALTH;
    clearWoundRecovery();
    player.mag = player.magSize;
    player.reserve = Math.max(player.reserve, RESPAWN_RESERVE_FLOOR);
    cancelReload();
    player.shotCooldown = 0;
    mission.bittenVoicePlayed = false;
    mission.lowHealthVoicePlayed = false;
    setWeaponUnlocked(gunUnlocked());
    lastKillTime = -999;
    killComboCount = 0;
    resetLifeStats();
    document.body.classList.remove('dead', 'low-health', 'wounded', 'death-cinematic', 'death-fading', 'death-card-ready');
    deathOverlay.classList.remove('show', 'cinematic');
    deathOverlay.classList.remove('ready', 'cinematic', 'awaiting-choice', 'reviving');
    deathStats.textContent = '';
    deathStats.classList.remove('simple');
    renderDeathUnlocks(null);
    hideDeathShare();
    deathTitle.textContent = 'DOWNED';
    deathText.textContent = 'Respond to Mission Command';
    deathFill.style.width = '0%';
    const zone = mission.landingZone;
    // Once extraction opens, every revive uses the same distance rule.
    const outside = mission.phase === PHASE_EXFIL && !mission.completed && extractionReviveSpot(zone);
    const drop = outside || zone;
    cameraStepOffsetY = 0;
    player.pos = [drop.x, drop.y + 1.2, drop.z];
    if (outside) {
      player.yaw = Math.atan2(zone.x - drop.x, zone.z - drop.z);
      player.pitch = -.14;
    }
    player.vel = [0, 0, 0];
    currentChunkX = 999999;
    currentChunkZ = 999999;
    ensureChunks();
    enemies = enemies.filter(e => {
      const keep = Math.hypot(e.x - player.pos[0], e.z - player.pos[2]) > 34;
      if (!keep) stopEnemySounds(e);
      return keep;
    });
    trackGameEvent('player_revived', {
      revive_location: outside ? 'outside_zone' : 'drop_zone',
      revive_distance: Math.round(horizontalZoneDistance())
    });
    if (outside) {
      showRadioComms('extractionRevive', 3.8);
    } else if (mission.phase !== PHASE_EXFIL) {
      popMessage('REVIVED AT DROP ZONE', 'pickup small');
      showRadioCommsLater('postRevival', 4.2, 1500);
    }
    requestPointerLockAfterUi();
  }

  function returnToMainMenu(message = 'Awaiting orders.') {
    clearMovementInput();
    deathState.active = false;
    deathState.ready = false;
    deathState.timer = 0;
    deathState.fadeStarted = false;
    deathState.overlayShown = false;
    deathState.decisionActive = false;
    deathState.decisionShown = false;
    deathState.reviving = false;
    deathState.reviveTimer = 0;
    deathState.bloodTimer = 0;
    extractionState.active = false;
    extractionState.timer = 0;
    extractionState.seed = null;
    mission.huntDecisionActive = false;
    mission.huntDecisionTimer = 0;
    mission.huntDecisionShown = false;
    hideRadioComms();
    hideHuntDecisionOverlay();
    clearWoundRecovery();
    locked = false;
    desktopPaused = false;
    if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
    document.body.classList.remove('dead', 'low-health', 'wounded', 'death-cinematic', 'death-fading', 'death-card-ready', 'stage-cleared', 'quick-mode', 'hunt-complete-fade', 'extraction-fade');
    deathOverlay.classList.remove('show', 'ready', 'cinematic', 'awaiting-choice', 'reviving');
    objectiveBriefing.classList.remove('show');
    document.body.classList.remove('briefing-open');
    worldOverlay.classList.remove('show');
    deathStats.textContent = '';
    deathStats.classList.remove('simple');
    renderDeathUnlocks(null);
    hideDeathShare();
    deathTitle.textContent = 'DOWNED';
    deathText.textContent = 'Respond to Mission Command';
    deathFill.style.width = '0%';
    menu.style.display = 'flex';
    updateStartButtonLabel();
    window.ZomVoxAnalytics?.track('return_to_base');
    report = null;
    mission.quickBiome = 'forest';
    mission.quickGoal = 0;
    updateAmbientSound(true);
    showToast(message);
  }

  function giveUpMission() {
    if (!deathState.active || !deathState.decisionActive) return;
    sound('confirm');
    finishAttempt(false, 'death_give_up');
    deathState.active = deathState.decisionActive = false;
    document.body.classList.remove('dead', 'death-cinematic');
    hideHuntDecisionOverlay();
    beginHuntCompleteDecision();
    showHuntDecisionPrompt();
  }

  function startReload() {
    if (!gunUnlocked()) return;
    if (deathState.active || worldRebuildState.active || extractionState.active || mission.huntDecisionActive) return;
    if (player.reloading || player.mag >= player.magSize || player.reserve <= 0) return;
    const need = player.magSize - player.mag;
    const total = Math.min(need, player.reserve);
    if (total <= 0) return;
    player.reloading = true;
    player.reloadTimer = 0;
    player.reloadDuration = Math.max(0.08, currentReloadTime());
    player.reloadTotal = total;
    player.reloadInitialMag = player.mag;
    reloadOverlay.classList.add('show');
    reloadOverlayFill.style.width = '0%';
    sound('reloadStart');
  }

  function finishReload() {
    const add = Math.max(0, Math.min(player.reserve, player.reloadTotal, player.magSize - player.mag));
    if (add > 0) {
      player.mag += add;
      if (!ship) player.reserve -= add;
    }
    player.reloading = false;
    player.reloadTimer = 0;
    player.reloadDuration = 0;
    player.reloadTotal = 0;
    player.reloadInitialMag = player.mag;
    reloadOverlay.classList.remove('show');
    reloadOverlayFill.style.width = '0%';
    sound('reloadDone');
    updateAmmoDisplay();
  }

  function cancelReload() {
    player.reloading = false;
    player.reloadTimer = 0;
    player.reloadDuration = 0;
    player.reloadTotal = 0;
    player.reloadInitialMag = player.mag;
    reloadOverlay.classList.remove('show');
    reloadOverlayFill.style.width = '0%';
    updateAmmoDisplay();
  }

  function updateWeaponReload(dt) {
    if (!player.reloading) return;
    player.reloadTimer += dt;
    const duration = Math.max(0.01, player.reloadDuration || currentReloadTime());
    const progress = Math.max(0, Math.min(1, player.reloadTimer / duration));
    reloadOverlayFill.style.width = (progress * 100).toFixed(1) + '%';
    if (player.reloadTimer >= duration) finishReload();
  }

  function applyShotRecoil() {
    const amount = currentRecoilAmount();
    if (amount <= 0) return;
    const angle = Math.random() * Math.PI * 2;
    const distance = amount * (0.35 + Math.random() * 0.65);
    player.yaw += Math.cos(angle) * distance;
    player.pitch += Math.sin(angle) * distance * 0.72;
    const cap = Math.PI / 2 - 0.03;
    player.pitch = Math.max(-cap, Math.min(cap, player.pitch));
  }

  function entityHitAt(px, py, pz) {
    for (const e of enemies) {
      if (e.dead || e.hp <= 0) continue;
      const scale = (e.variant && e.variant.scale) || (e.big ? 1.18 : 1);
      const sx = .58 * scale * (e.passenger?.look.width ?? 1);
      const top = e.y + 2.02 * scale;
      const headLine = e.y + 1.26 * scale;
      if (Math.abs(px - e.x) < sx && Math.abs(pz - e.z) < sx && py >= e.y && py <= top) return { enemy: e, head: py >= headLine };
    }
    return null;
  }

  function toxicBarrelHitAt(px, py, pz) {
    for (const barrel of toxicBarrels) {
      if (!barrel.live) continue;
      if (Math.abs(px - barrel.x) < .48 && Math.abs(pz - barrel.z) < .48 && py >= barrel.y && py <= barrel.y + 1.28) {
        return barrel;
      }
    }
    return null;
  }

  function raycastProjectile(maxDist) {
    const e = eyePos();
    const d = lookDir();
    for (let t = 0; t <= maxDist; t += 0.065) {
      const px = e[0] + d[0] * t;
      const py = e[1] + d[1] * t;
      const pz = e[2] + d[2] * t;
      const hitEnemy = entityHitAt(px, py, pz);
      if (hitEnemy) return { kind: 'enemy', enemy: hitEnemy.enemy, head: hitEnemy.head, point: [px, py, pz], dist: t };
      const hitBarrel = toxicBarrelHitAt(px, py, pz);
      if (hitBarrel) return { kind: 'barrel', barrel: hitBarrel, point: [px, py, pz], dist: t };
      const bx = Math.floor(px), by = Math.floor(py), bz = Math.floor(pz);
      const type = getBlock(bx, by, bz);
      if (type && type !== BLOCK.WATER) return { kind: 'surface', type, point: [px, py, pz], dist: t };
    }
    return { kind: 'miss', point: [e[0] + d[0] * maxDist, e[1] + d[1] * maxDist, e[2] + d[2] * maxDist] };
  }

  function enemyAimTarget(maxDist = 58) {
    if (!gunUnlocked() || deathState.active || worldRebuildState.active || mission.insertionActive || isMenuOpen()) return null;
    const eye = eyePos();
    const dir = lookDir();
    let best = null;

    for (const enemy of enemies) {
      if (enemy.dead || enemy.hp <= 0 || (enemy.emerge || 0) < 1) continue;
      const scale = (enemy.variant && enemy.variant.scale) || (enemy.big ? 1.18 : 1);
      const cx = enemy.x;
      const cy = enemy.y + 1.08 * scale;
      const cz = enemy.z;
      const vx = cx - eye[0];
      const vy = cy - eye[1];
      const vz = cz - eye[2];
      const along = vx * dir[0] + vy * dir[1] + vz * dir[2];
      if (along <= 0 || along > maxDist) continue;

      const closestX = eye[0] + dir[0] * along;
      const closestY = eye[1] + dir[1] * along;
      const closestZ = eye[2] + dir[2] * along;
      const miss = Math.hypot(cx - closestX, cy - closestY, cz - closestZ);
      if (miss > 0.64 * scale * (enemy.passenger?.look.width ?? 1)) continue;
      if (!best || along < best.dist) best = { enemy, dist: along };
    }

    if (!best) return null;
    for (let t = 0; t < best.dist - 0.2; t += 0.28) {
      const bx = Math.floor(eye[0] + dir[0] * t);
      const by = Math.floor(eye[1] + dir[1] * t);
      const bz = Math.floor(eye[2] + dir[2] * t);
      const type = getBlock(bx, by, bz);
      if (type && type !== BLOCK.WATER) return null;
    }
    return best;
  }

  function updateReticleTargeting() {
    setReticleOnTarget(!!enemyAimTarget());
  }

  function spawnEnemyDrop(enemy) {
    const dropRoll = Math.random();
    const x = Math.floor(enemy.x);
    const y = Math.floor(enemy.y);
    const z = Math.floor(enemy.z);
    if (dropRoll < ENEMY_C4_DROP_CHANCE) spawnPickupAt(x, y, z, 'c4');
    else if (dropRoll < ENEMY_ANY_DROP_CHANCE) spawnPickupAt(x, y, z, 'ammo');
  }

  function registerEnemyKill(enemy, options = {}) {
    if (!enemy || enemy.dead) return false;
    enemy.dead = true;
    enemy.hp = 0;
    stopEnemySounds(enemy);
    const dist = options.dist || Math.hypot(enemy.x - player.pos[0], enemy.z - player.pos[2]);
    player.kills++;
    if (attempt) attempt.bestCombo = Math.max(attempt.bestCombo, player.lifeKills + 1);
    player.lifeKills++;
    player.lifeLongestShot = Math.max(player.lifeLongestShot, dist);
    if (options.headshot) {
      player.headshots++;
      player.lifeHeadshots++;
    }
    if (attempt && options.source === 'c4') attempt.c4Kills++;
    checkSideMission();
    pulseHitMarker('kill');
    spawnKillBurst(enemy.x, enemy.y + 1.1, enemy.z, enemy.big);
    // Blast kills share a single confirmation when the batch is complete.
    const longRange = dist >= LONG_RANGE_KILL_DIST;
    if (options.source !== 'c4' && options.source !== 'barrel') {
      const label = options.headshot ? 'HEADSHOT KILL' : randomKillConfirm(enemy);
      popMessage(label + (longRange ? ' · LONG RANGE' : ''), options.headshot ? 'head' : 'kill', 'kill');
    }
    if (longRange) maybeVoiceLongRangeKill(dist);
    const streak = player.lifeKills;
    player.lifeBestCombo = Math.max(player.lifeBestCombo, streak);
    if (!analyticsState.firstKill) {
      analyticsState.firstKill = true;
      trackGameEvent('first_kill', {
        headshot: !!options.headshot,
        source: options.source || 'unknown',
        distance: Math.round(dist)
      });
    }
    trackGameEvent('zombie_killed', {
      infected_type: enemy.variant?.kind,
      headshot: !!options.headshot,
      source: options.source || 'unknown',
      distance: Math.round(dist),
      kill_streak: streak,
      remaining: Math.max(0, currentInfectedGoal() - player.kills)
    });
    const reward = !ship && FieldSupport.reward(streak);
    let rewarded = false;
    if (reward) {
      triggerStreakHudReward();
      rewarded = spawnStreakReward(enemy, streak, reward);
    }
    lastKillTime = performance.now() / 1000;
    killComboCount = streak;
    maybeVoiceFewMore();
    if (!ship) checkHordeLevel();
    if (!ship && !rewarded) spawnEnemyDrop(enemy);
    return true;
  }

  function shoot() {
    if (ship && mission.phase === PHASE_EXFIL) return boardHelicopter();
    if (deathState.active || extractionState.active || mission.huntDecisionActive) return;
    if (!gunUnlocked()) {
      if (ship) return interactWithShip();
      popMessage('WEAPON UNAVAILABLE', 'small');
      return;
    }
    if (player.reloading) return;
    if (player.shotCooldown > 0) return;
    if (player.mag <= 0) { popMessage('EMPTY · RELOAD', 'small', 'empty'); startReload(); return; }
    if (!analyticsState.firstShot) {
      analyticsState.firstShot = true;
      trackGameEvent('first_shot', {
        reserve: player.reserve,
        mag: player.mag
      });
    }
    player.mag--;
    player.shotCooldown = currentFireCooldown();
    player.shotAge = 0;
    triggerMuzzleFx();
    triggerCrosshairFlash('shot');
    sound('shoot');
    const hit = raycastProjectile(58);
    if (attempt) {
      attempt.shots++;
      if (hit.kind === 'enemy') attempt.hits++;
    }
    applyShotRecoil();
    if (hit.kind === 'enemy') {
      const wasHeadshot = hit.head;
      const damage = wasHeadshot ? hit.enemy.hp : 28;
      hit.enemy.hp -= damage;
      spawnParticles(hit.point[0], hit.point[1], hit.point[2], wasHeadshot ? 12 : 8, wasHeadshot ? 12 : 15);
      sound(wasHeadshot ? 'head' : 'hit');
      if (hit.enemy.hp <= 0) {
        registerEnemyKill(hit.enemy, { headshot: wasHeadshot, dist: hit.dist, source: 'shot' });
        checkMissionCompletion();
      } else {
        pulseHitMarker('hit');
      }
    } else if (hit.kind === 'surface') {
      if (ship?.breach(hit.point, setBlock)) {
        queueRebuild(Math.floor(hit.point[0]), Math.floor(hit.point[2]));
        spawnParticles(...hit.point, 24, BLOCK.WOOD);
        sound('block');
        popMessage('CABIN OPEN', 'small');
      } else {
        spawnParticles(...hit.point, 5, hit.type);
      }
      sound('block');
    } else if (hit.kind === 'barrel') {
      detonateToxicBarrel(hit.barrel);
    }
    if (player.mag <= 0 && player.reserve > 0) startReload();
  }

  function spawnParticles(x, y, z, count, type) {
    for (let i = 0; i < count; i++) {
      particles.push({ x, y, z, vx: (Math.random() - .5) * 5, vy: Math.random() * 3.8, vz: (Math.random() - .5) * 5, life: .35 + Math.random() * .35, type });
    }
  }

  function emitExtractionFlare(dt) {
    extractionFlareTimer -= dt;
    if (extractionFlareTimer > 0) return;
    extractionFlareTimer = .045;
    const { x: anchorX, y: baseY, z: anchorZ } = mission.landingZone;
    for (let i = 0; i < 3; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = .45 + Math.random() * 1.15;
      particles.push({
        x: anchorX + Math.cos(angle) * radius,
        y: baseY + Math.random() * .45,
        z: anchorZ + Math.sin(angle) * radius,
        vx: Math.cos(angle) * (.18 + Math.random() * .42),
        vy: 2.1 + Math.random() * 2.8,
        vz: Math.sin(angle) * (.18 + Math.random() * .42),
        gravity: .8,
        life: .65 + Math.random() * .48,
        type: BLOCK.BEACON
      });
    }
  }

  function spawnDeathBlood(x, y, z, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 3.4;
      particles.push({
        x: x + (Math.random() - .5) * .55,
        y: y + Math.random() * .5,
        z: z + (Math.random() - .5) * .55,
        vx: Math.cos(angle) * speed,
        vy: .6 + Math.random() * 3.1,
        vz: Math.sin(angle) * speed,
        life: .75 + Math.random() * .65,
        type: 12
      });
    }
  }

  function updateParticles(dt) {
    for (const p of particles) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= (p.gravity ?? 7) * dt;
    }
    particles = particles.filter(p => p.life > 0);
  }

  function landC4Charge(charge) {
    const x = Math.floor(Math.max(WORLD_MIN, Math.min(WORLD_MAX, charge.x)));
    const z = Math.floor(Math.max(WORLD_MIN, Math.min(WORLD_MAX, charge.z)));
    const y = pickupAirY(x, z);
    if (y <= WATER_LEVEL + 1 || blocksMovement(getBlock(x, y, z)) || blocksMovement(getBlock(x, y + 1, z))) {
      charge.triggered = true;
      return false;
    }
    charge.x = x + .5;
    charge.y = y + .04;
    charge.z = z + .5;
    charge.vx = 0;
    charge.vy = 0;
    charge.vz = 0;
    charge.airborne = false;
    charge.armed = .28;
    return true;
  }

  function placeC4() {
    if (deathState.active || worldRebuildState.active || extractionState.active || mission.huntDecisionActive || mission.insertionActive || isBriefingOpen() || isUpgradeOpen()) return;
    if (!gunUnlocked()) {
      popMessage('C4 LOCKED UNTIL COMBAT', 'small', 'empty');
      return;
    }
    if (player.c4 <= 0) {
      popMessage('NO C4 EQUIPPED', 'small', 'empty');
      return;
    }
    const forward = [Math.sin(player.yaw), Math.cos(player.yaw)];
    player.c4--;
    c4Charges.push({
      x: player.pos[0] + forward[0] * .45,
      y: player.pos[1] + 1.25,
      z: player.pos[2] + forward[1] * .45,
      vx: forward[0] * 3.8,
      vy: 3.35,
      vz: forward[1] * 3.8,
      airborne: true,
      armed: 999,
      phase: Math.random() * Math.PI * 2
    });
    popMessage('C4 TOSSED', 'pickup small', 'pickupAmmo');
    trackGameEvent('c4_deployed', {
      c4_remaining: player.c4
    });
  }

  function detonateC4(charge) {
    const radius = currentC4BlastRadius();
    let killed = 0;
    for (let i = 0; i < 34; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.2 + Math.random() * 7.2;
      particles.push({
        x: charge.x,
        y: charge.y + .18,
        z: charge.z,
        vx: Math.cos(angle) * speed,
        vy: 1.4 + Math.random() * 5.2,
        vz: Math.sin(angle) * speed,
        life: .36 + Math.random() * .58,
        type: i % 4 === 0 ? 24 : (i % 3 === 0 ? 14 : 15)
      });
    }
    for (const e of enemies) {
      if (e.dead || e.hp <= 0) continue;
      const dist = Math.hypot(e.x - charge.x, e.z - charge.z);
      if (dist > radius || Math.abs(e.y - charge.y) > 4.2) continue;
      const damage = 220 * (1 - dist / radius) + 70;
      e.hp -= damage;
      spawnParticles(e.x, e.y + 1.0, e.z, 8, 15);
      if (e.hp <= 0 && registerEnemyKill(e, { source: 'c4', dist })) killed++;
    }
    shakeScreen();
    sound('explosion');
    trackGameEvent('c4_detonated', {
      infected_cleared: killed
    });
    if (killed) {
      popMessage('C4 BLAST ×' + killed, 'combo', 'kill');
      if (killed >= 4) showRadioComms('c4Combo', 3.8);
      checkMissionCompletion();
    }
    enemies = enemies.filter(e => {
      const keep = !e.dead && e.hp > 0;
      if (!keep) stopEnemySounds(e);
      return keep;
    });
  }

  function detonateToxicBarrel(barrel) {
    if (!barrel || !barrel.live) return;
    barrel.live = false;
    if (attempt) attempt.barrels++;
    const radius = currentC4BlastRadius();
    let killed = 0;
    for (let i = 0; i < 44; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 7.8;
      particles.push({
        x: barrel.x,
        y: barrel.y + .7,
        z: barrel.z,
        vx: Math.cos(angle) * speed,
        vy: 1.2 + Math.random() * 5.8,
        vz: Math.sin(angle) * speed,
        life: .38 + Math.random() * .72,
        type: i % 3 === 0 ? 23 : (i % 4 === 0 ? 24 : 15)
      });
    }
    for (const e of enemies) {
      if (e.dead || e.hp <= 0) continue;
      const dist = Math.hypot(e.x - barrel.x, e.z - barrel.z);
      if (dist > radius || Math.abs(e.y - barrel.y) > 4.2) continue;
      const damage = 240 * (1 - dist / radius) + 80;
      e.hp -= damage;
      spawnParticles(e.x, e.y + 1.0, e.z, 10, 23);
      if (e.hp <= 0 && registerEnemyKill(e, { source: 'barrel', dist })) killed++;
    }
    shakeScreen();
    sound('explosion');
    if (killed) {
      popMessage('TOXIC BLAST ×' + killed, 'combo', 'kill');
      checkMissionCompletion();
    }
    enemies = enemies.filter(e => {
      const keep = !e.dead && e.hp > 0;
      if (!keep) stopEnemySounds(e);
      return keep;
    });
  }

  function updateToxicBarrels(dt) {
    if (!toxicBarrels.length) return;
    for (const barrel of toxicBarrels) {
      if (!barrel.live) continue;
      barrel.vent -= dt;
      if (barrel.vent > 0) continue;
      barrel.vent = .07 + Math.random() * .08;
      particles.push({
        x: barrel.x + (Math.random() - .5) * .18,
        y: barrel.y + 1.16,
        z: barrel.z + (Math.random() - .5) * .18,
        vx: (Math.random() - .5) * .28,
        vy: 1.2 + Math.random() * 1.45,
        vz: (Math.random() - .5) * .28,
        gravity: .25,
        life: .58 + Math.random() * .38,
        type: 23
      });
    }
    toxicBarrels = toxicBarrels.filter(barrel => barrel.live);
  }

  function updateC4Charges(dt) {
    if (!c4Charges.length) return;
    for (const charge of c4Charges) {
      if (charge.airborne) {
        charge.x += (charge.vx || 0) * dt;
        charge.y += (charge.vy || 0) * dt;
        charge.z += (charge.vz || 0) * dt;
        charge.vy = (charge.vy || 0) - 10.5 * dt;
        charge.vx = (charge.vx || 0) * Math.max(0, 1 - dt * .45);
        charge.vz = (charge.vz || 0) * Math.max(0, 1 - dt * .45);

        const x = Math.floor(Math.max(WORLD_MIN, Math.min(WORLD_MAX, charge.x)));
        const z = Math.floor(Math.max(WORLD_MIN, Math.min(WORLD_MAX, charge.z)));
        const floorY = pickupAirY(x, z) + .04;
        const blocked = blocksMovement(getBlock(x, Math.floor(charge.y), z));
        if (charge.x <= WORLD_MIN || charge.x >= WORLD_MAX || charge.z <= WORLD_MIN || charge.z >= WORLD_MAX || charge.y <= floorY || blocked) {
          landC4Charge(charge);
        }
        if (charge.airborne) continue;
      }
      charge.armed = Math.max(0, (charge.armed || 0) - dt);
      if (charge.triggered || charge.armed > 0) continue;
      for (const e of enemies) {
        if (e.dead || e.hp <= 0 || (e.emerge || 0) < 1) continue;
        if (Math.hypot(e.x - charge.x, e.z - charge.z) < .92 && Math.abs(e.y - charge.y) < 2.3) {
          charge.triggered = true;
          break;
        }
      }
    }
    const detonating = c4Charges.filter(c => c.triggered);
    c4Charges = c4Charges.filter(c => !c.triggered);
    for (const charge of detonating) detonateC4(charge);
  }

  function updatePickups(dt) {
    const magnetRadius = PICKUP_MAGNET_RADIUS * (attempt?.magnet > 0 ? 2 : 1);
    for (const p of pickups) {
      if (p.kind === 'perk') emitPerkSmoke(p, dt);
      if (p.vx || p.vy || p.vz) {
        p.x += (p.vx || 0) * dt;
        p.y += (p.vy || 0) * dt;
        p.z += (p.vz || 0) * dt;
        p.vy = (p.vy || 0) - 12 * dt;
        p.vx = (p.vx || 0) * Math.max(0, 1 - dt * 1.9);
        p.vz = (p.vz || 0) * Math.max(0, 1 - dt * 1.9);
        const floor = pickupAirY(p.x, p.z) + .35;
        if (p.y <= floor) {
          p.y = floor;
          p.vx = 0;
          p.vy = 0;
          p.vz = 0;
        }
      }
      p.bob += dt * 3.2;
      let dist = Math.hypot(p.x - player.pos[0], p.z - player.pos[2]);
      if (!(p.vx || p.vy || p.vz) && dist < magnetRadius && dist > 1.45 && Math.abs(p.y - player.pos[1]) < 3.1) {
        const pull = Math.min(1, dt * (2.4 + (magnetRadius - dist) * 1.2));
        p.x += (player.pos[0] - p.x) * pull;
        p.z += (player.pos[2] - p.z) * pull;
        p.y += (player.pos[1] + 1.0 - p.y) * Math.min(1, pull * .55);
        dist = Math.hypot(p.x - player.pos[0], p.z - player.pos[2]);
      }
      if (dist < 1.45 && Math.abs(p.y - player.pos[1]) < 2.2) {
        if (p.kind === 'health') {
          if (player.health >= STARTING_HEALTH) continue;
          const healed = Math.min(p.amount, STARTING_HEALTH - player.health);
          player.health += healed;
          p.collected = true;
          rewardQueue.add('health', { title: 'Health', amount: Math.round(healed) });
          spawnParticles(p.x, p.y + .3, p.z, 10, 17);
        } else if (p.kind === 'c4') {
          player.c4 += p.amount;
          p.collected = true;
          rewardQueue.add('c4', { title: 'C4', amount: p.amount });
          spawnParticles(p.x, p.y + .2, p.z, 10, 24);
          trackGameEvent('pickup_collected', {
            pickup_type: 'c4',
            amount: p.amount,
            c4_total: player.c4
          });
        } else if (p.kind === 'perk') {
          const perkId = p.perkId && !activePerks[p.perkId] ? p.perkId : nextPerkId(p.x, p.z);
          p.collected = true;
          if (perkId) {
            equipPerk(perkId);
            spawnParticles(p.x, p.y + .28, p.z, 14, 42);
          } else {
            rewardQueue.add('notice', { title: 'All perks equipped' });
          }
        } else {
          const ammoAmount = currentAmmoPickupAmount(p.amount);
          player.reserve += ammoAmount;
          p.collected = true;
          rewardQueue.add('ammo', { title: 'Ammo', amount: ammoAmount });
          trackGameEvent('pickup_collected', {
            pickup_type: 'ammo',
            amount: ammoAmount,
            reserve: player.reserve
          });
        }
      }
    }
    pickups = pickups.filter(p => !p.collected && Math.hypot(p.x - player.pos[0], p.z - player.pos[2]) < 120);
  }

  function emitPerkSmoke(p, dt) {
    p.smokeTimer = (p.smokeTimer || 0) - dt;
    if (p.smokeTimer > 0) return;
    p.smokeTimer = .10 + Math.random() * .08;
    for (let i = 0; i < 1; i++) {
      particles.push({
        x: p.x + (Math.random() - .5) * .32,
        y: p.y + .12 + Math.random() * .18,
        z: p.z + (Math.random() - .5) * .32,
        vx: (Math.random() - .5) * .32,
        vy: .85 + Math.random() * .7,
        vz: (Math.random() - .5) * .32,
        gravity: .12,
        life: 1.0 + Math.random() * .5,
        type: 42
      });
    }
  }


  function playerIsTouchingWater() {
  const x = Math.floor(player.pos[0]);
  const z = Math.floor(player.pos[2]);

  // Check feet/legs area. Player position is near the bottom of the player body.
  const footY = Math.floor(player.pos[1] - 0.05);
  const legY = Math.floor(player.pos[1] + 0.45);

  return getBlock(x, footY, z) === BLOCK.WATER ||
         getBlock(x, legY, z) === BLOCK.WATER ||
         playerIsInVisualOcean();
}

  function playerIsInVisualOcean() {
    if (!OCEAN_ENABLED) return false;
    const outsideIsland = !inland(Math.floor(player.pos[0]), Math.floor(player.pos[2]));
    return outsideIsland && player.pos[1] <= WATER_LEVEL + 1.15;
  }

  function updateWaterHazard(dt) {
    if (
      !currentWaterIsDangerous() ||
      mission.insertionActive ||
      deathState.active ||
      worldRebuildState.active ||
      isMenuOpen()
    ) {
      waterDamageTimer = 0;
      return;
    }
  
    if (!playerIsTouchingWater()) {
      waterDamageTimer = 0;
      return;
    }
  
    waterDamageTimer -= dt;
    if (waterDamageTimer > 0) return;
  
    waterDamageTimer = 0.65;
    damagePlayer(8);
  }
    

  function gunUnlocked() {
    return mission.phase === PHASE_ZOMBIE_THREAT || mission.phase === PHASE_EXFIL;
  }

  function setWeaponUnlocked(unlocked) {
    document.body.classList.toggle('no-gun', !unlocked);
    document.body.classList.toggle('action-mode', false);
    if (touchShoot) {
      touchShoot.textContent = '';
      touchShoot.setAttribute('aria-label', unlocked ? 'Shoot' : 'Blaster locked');
    }
    if (unlocked) {
      player.mag = player.magSize;
      player.reserve = Math.max(player.reserve, STARTING_RESERVE);
      player.shotCooldown = 0;
      updateAmmoDisplay();
    } else {
      cancelReload();
      player.shotCooldown = 0;
    }
  }

  function updateShootButtonState() {
    openCabin.hidden = !ship?.home.closed || !isGameLive();
    if (!touchShoot) return;
    const unlocked = gunUnlocked();
    const ready = ship && mission.phase === PHASE_EXFIL ? ship.rescue.canBoard(player.pos)
      : !mission.insertionActive && (unlocked || ship?.ready);
    if (ship && mission.phase === PHASE_EXFIL) {
      touchShoot.setAttribute('aria-label', 'Board helicopter');
      touchShoot.textContent = 'BOARD';
      document.body.classList.add('action-mode');
    }
    if (ship && !unlocked) touchShoot.setAttribute('aria-label', ship.home.closed ? 'Open door' : 'Open crate');
    touchShoot.classList.toggle('unavailable', !ready);
    touchShoot.setAttribute('aria-disabled', ready ? 'false' : 'true');
  }

  function updateC4ButtonState() {
    const ready = gunUnlocked() && !mission.insertionActive && player.c4 > 0;
    if (touchC4) {
      touchC4.dataset.count = String(player.c4);
      touchC4.classList.toggle('unavailable', !ready);
      touchC4.setAttribute('aria-disabled', ready ? 'false' : 'true');
      touchC4.setAttribute('aria-label', ready ? 'Place C4 charge' : 'No C4 available');
    }
    if (c4Hud && c4HudCount) {
      c4Hud.hidden = !gunUnlocked();
      c4Hud.classList.toggle('empty', player.c4 <= 0);
      c4HudCount.textContent = String(player.c4);
    }
  }

  function beginTouchShoot() {
    if (mission.insertionActive) return;
    if (gunUnlocked()) {
      shoot();
      return;
    }
    if (ship) return interactWithShip();
    showToast('Find the translucent yellow shutdown block at the source.');
  }

  function spawnInitialWave() {
    if (mission.firstWaveSpawned) return;
    mission.firstWaveSpawned = true;
    for (let i = 0; i < FIRST_WAVE_SIZE; i++) spawnEnemy();
    nextSpawnTimer = 4.5;
  }

  function clearRemainingMissionEnemies() {
    bileOrbs = [];
    const survivors = enemies.filter(e => e.hp > 0);
    if (!survivors.length) {
      enemies.forEach(stopEnemySounds);
      enemies = [];
      return;
    }
    for (const e of survivors) {
      stopEnemySounds(e);
      spawnKillBurst(e.x, e.y + 1.1, e.z, e.big);
    }
    enemies = [];
    popMessage('INFECTED PURGED', 'wave small');
  }

  function findLandingZone() {
    // Start near the island center, on dry walkable ground in every biome.
    for (let radius = 0; radius <= WORLD_MAX; radius++) {
      for (let x = -radius; x <= radius; x++) {
        for (let z = -radius; z <= radius; z++) {
          if (Math.max(Math.abs(x), Math.abs(z)) !== radius || !inWorldXZ(x, z)) continue;
          const y = topSolidY(x, z) + 1;
          if (getBlock(x, y, z) !== BLOCK.WATER && isAutoStepSurface(getBlock(x, y - 1, z))) {
            return { x: x + .5, y, z: z + .5 };
          }
        }
      }
    }
    return { x: .5, y: topSolidY(0, 0) + 1, z: .5 };
  }

  function buildZoneMarkers(zone) {
    const markers = [];
    for (let i = 0; i < 36; i++) {
      const angle = i * Math.PI / 18;
      const x = zone.x + EXFIL_RADIUS * Math.cos(angle);
      const z = zone.z + EXFIL_RADIUS * Math.sin(angle);
      const y = topSolidY(x, z) + 1;
      if (Math.abs(y - zone.y) > 3 || getBlock(Math.floor(x), y, Math.floor(z)) === BLOCK.WATER) continue;
      markers.push({ x, y, z, angle });
    }
    return markers;
  }

  function horizontalZoneDistance() {
    const zone = mission.landingZone;
    return Math.hypot(zone.x - player.pos[0], zone.z - player.pos[2]);
  }

  function inLandingZone() {
    return horizontalZoneDistance() <= EXFIL_RADIUS &&
      Math.abs(player.pos[1] - mission.landingZone.y) <= 3 && !playerIsTouchingWater();
  }

  function holdingExtraction() {
    if (ship) return ship.rescue.canBoard(player.pos);
    return mission.phase === PHASE_EXFIL && !deathState.active && (mission.completed || inLandingZone());
  }

  function boardHelicopter() {
    if (!isGameLive() || !ship?.rescue.canBoard(player.pos)) return;
    completeQuickHunt();
  }

  function updateUplink(dt) {
    if (ship) {
      if (ship.rescue.advance(dt,player.pos)) {
        showRadioComms('shipLanded', 4);
        sound('confirm');
        pulseObjectiveHud();
      }
      return;
    }
    if (mission.completed) return;
    emitExtractionFlare(dt);
    const inside = inLandingZone();
    if (inside !== mission.wasInside) {
      mission.wasInside = inside;
      if (inside) {
        showRadioComms('extractionHold', 2.6);
        if (mission.uplinkSeconds > 0) sound('wave', .6);
        vibrate(32);
      } else {
        showRadioComms('extractionExit', 3.2);
        vibrate([15, 40, 15]);
        sound('confirm', .7);
      }
    }
    if (!inside) return;
    if (mission.uplinkSeconds === 0) {
      if (attempt && !attempt.uplinkStarted) {
        attempt.uplinkStarted = true;
        trackGameEvent('extraction_started');
      }
      sound('wave');
      const freeSlots = ENEMY_CAP + hordeLevel * HORDE_CAP_BONUS - enemies.length;
      for (let i = 0; i < Math.min(2, freeSlots); i++) spawnEnemy(true);
    }
    const before = secondsLeft();
    mission.uplinkSeconds = Math.min(EXFIL_SECONDS, mission.uplinkSeconds + dt);
    if (mission.uplinkSeconds >= EXFIL_SECONDS) completeQuickHunt();
    else if (secondsLeft() <= 3 && secondsLeft() < before) {
      if (secondsLeft() === 3) showRadioComms('extractionFinal', 2.6);
      sound('confirm', .55);
      vibrate(14);
    }
  }

  function secondsLeft() {
    return Math.max(1, Math.ceil(EXFIL_SECONDS - mission.uplinkSeconds - 1e-6));
  }

  function updateExfilHud() {
    const active = mission.phase === PHASE_EXFIL && !mission.completed && isGameLive();
    exfilHud.hidden = !active;
    if (!active) return;
    const zone = mission.landingZone;
    const holding = holdingExtraction();
    const paused = !holding && mission.uplinkSeconds > 0;
    const time = secondsLeft() + 's';
    const distance = Math.round(Math.hypot(horizontalZoneDistance(), zone.y - player.pos[1])) + 'm';
    const waypoint=ship ? ship.route(player.pos,zone) : zone;
    const bearing = Math.atan2(waypoint.x - player.pos[0], waypoint.z - player.pos[2]);
    exfilHud.classList.toggle('holding', holding);
    exfilHud.classList.toggle('paused', paused);
    exfilArrow.style.transform = holding ? '' : 'rotate(' + (player.yaw - bearing) + 'rad)';
    if (ship) {
      const {waiting, landed} = ship.rescue;
      exfilReadout.textContent = holding ? 'Board now' : landed ? 'Helicopter' : 'Inbound';
      exfilHint.textContent = waiting ? 'Step off the pad' : holding ? (touchMode ? 'Tap BOARD' : 'E or click')
        : landed ? 'Approach a side door' : 'Upper deck';
      exfilValue.textContent = distance;
      exfilFill.style.strokeDashoffset = landed ? 0 : 100;
      return;
    }
    const label = holding ? 'Hold zone' : paused ? 'Paused' : 'Extraction open';
    const value = holding || paused ? time : distance;
    let hint = holding ? 'Extracting' : paused ? 'Return to zone · ' + distance : 'Hold zone for ' + time;
    if (!holding && horizontalZoneDistance() <= EXFIL_RADIUS) {
      hint = playerIsTouchingWater() ? 'Find dry ground' : zone.y > player.pos[1] ? 'Move uphill' : 'Move downhill';
    }
    if (exfilReadout.textContent !== label) exfilReadout.textContent = label;
    if (exfilHint.textContent !== hint) exfilHint.textContent = hint;
    if (exfilValue.textContent !== value) exfilValue.textContent = value;
    exfilFill.style.strokeDashoffset = 100 * (1 - mission.uplinkSeconds / EXFIL_SECONDS);
  }

  function completeQuickHunt() {
    if (mission.completed) return;
    mission.completed = true;
    vibrate([35, 50, 65]);
    if (ship) return finishCruise(true);
    finishAttempt(true, 'extracted');
    nextSpawnTimer = 999;
    clearRemainingMissionEnemies();
    const run = {
      kills: player.lifeKills,
      seconds: runSeconds(),
      bestCombo: player.lifeBestCombo
    };
    recordQuickHuntRun(run);
    trackGameEvent('hunt_completed', {
      best_streak: report.result.bestCombo,
      active_perks: activePerkNames().length
    });
    sound('objectiveClear');
    showRadioComms('huntComplete', .85);
    beginHuntCompleteDecision();
  }

  function checkMissionCompletion() {
    if (mission.phase !== PHASE_ZOMBIE_THREAT) return;
    if (player.kills < currentInfectedGoal()) return;
    mission.phase = PHASE_EXFIL;
    trackGameEvent('extraction_available');
    mission.wasInside = false;
    clearTimeout(delayedRadioTimer);
    if (ship) {
      showRadioComms('shipInbound', 4.5);
      sound('rescueHeli');
      pulseObjectiveHud();
      return;
    }
    if (!inLandingZone()) {
      showRadioComms('extraction', 4.6);
      vibrate([30, 55, 30]);
      sound('wave', .75);
    }
    mission.zoneMarkers = buildZoneMarkers(mission.landingZone);
    nextSpawnTimer = Math.min(nextSpawnTimer, 1);
  }

  function spawnThrownPickup(x, y, z, kind, angle, force = 4.2) {
    if (kind === 'health') return false;
    pickups.push({
      x,
      y,
      z,
      vx: Math.cos(angle) * force,
      vy: 4.2 + seededHash(x * 4.2, z * 7.1) * 1.8,
      vz: Math.sin(angle) * force,
      kind,
      amount: AMMO_PICKUP_ROUNDS,
      bob: seededHash(x * 5.1, z * 9.3) * 10
    });
    return true;
  }

  function setKillHud(show, count) {
    if (killHud) killHud.hidden = !show;
    if (killHudCount && show) killHudCount.textContent = String(Math.max(0, Math.floor(count)));
  }

  function pulseObjectiveHud() {
    for (const el of [objectiveText, fieldObjectiveText]) {
      if (!el) continue;
      el.classList.remove('objectivePulse');
      void el.offsetWidth;
      el.classList.add('objectivePulse');
    }
  }

  function updateMissionHud() {
    if (!objectiveText || !objectiveMeta) return;
    document.body.classList.toggle('stage-cleared', mission.completed);
    document.body.classList.add('quick-mode');
    const count = Math.max(0, currentInfectedGoal() - player.kills);
    if (lastObjectiveRemaining !== null && count < lastObjectiveRemaining) pulseObjectiveHud();
    lastObjectiveRemaining = count;
    const left = Math.ceil(attempt?.magnet || 0);
    pickupBoost.hidden = !left;
    if (left) {
      const boostText = '2× pickup · ' + left + 's';
      if (pickupBoost.textContent !== boostText) pickupBoost.textContent = boostText;
    }
    const mode = dailyDay === null ? 'Hunt' : 'Daily';
    const text = ship ? shipObjective(count) : mission.completed ? 'Extraction complete' : mission.phase === PHASE_EXFIL
      ? 'Extract at drop zone' : mode + ' · ' + count + ' remain';
    updateExfilHud();
    setKillHud(false, count);
    objectiveText.textContent = text;
    if (fieldObjectiveText) fieldObjectiveText.textContent = text;
    objectiveMeta.textContent = '';
  }

  function update(dt) {
    updateAmbientSound();
    updateTransmission();
    updateCommandBanner(dt);
    updateReticleTargeting();
    updateStreakHud(dt);
    if (worldRebuildState.active) {
      updateWorldRebuild(dt);
      updateHud();
      return;
    }
    if (extractionState.active) {
      updateExtractionRedeploy(dt);
      updateHud();
      return;
    }
    if (mission.huntDecisionActive) {
      updateHuntDecision(dt);
      updateHud();
      return;
    }
    if (isBriefingOpen()) {
      updateHud();
      updateParticles(dt);
      return;
    }
    if (isUpgradeOpen()) {
      updateHud();
      updateParticles(dt);
      return;
    }
    if (deathState.active) {
      updateDeath(dt);
      updateHud();
      return;
    }
    if (!locked && menu.style.display !== 'none') {
      updateHud();
      return;
    }
    if (attempt && !mission.insertionActive) {
      attempt.seconds += dt;
      FieldSupport.tick(attempt, dt);
      updateCrates(dt);
    }
    if (player.invuln > 0) player.invuln -= dt;
    if (player.shotCooldown > 0) player.shotCooldown -= dt;
    player.shotAge = Math.min(1, player.shotAge + dt);
    updateWeaponReload(dt);
    updateDropBriefing();
    updateMovement(dt);
    if (ship) {
      const awake=ship.awake;
      ship.tick(dt,player.pos);
      if (!awake && ship.awake) {
        sound('rescueHeli');
        showToast('Helicopter overhead! The infected are following the noise upstairs.');
      }
    }
    updateWaterHazard(dt);
    updateLowHealthFeedback(dt);
    updateEnemies(dt);
    updateZombieMoans(dt);
    updateFieldWarning();
    updateC4Charges(dt);
    updateToxicBarrels(dt);
    if (mission.phase === PHASE_EXFIL && !deathState.active) updateUplink(dt);
    updateAmmoMercyDrops(dt);
    updatePickups(dt);
    updateParticles(dt);
    updateHud();
  }

  function updateAmmoDisplay() {
    const bullets = bulletRack.children;
    for (let i = 0; i < player.magSize; i++) {
      bullets[i].classList.toggle('spent', i >= player.mag);
    }
    if (clipText) clipText.textContent = String(player.mag);
    if (reserveText) reserveText.textContent = ship ? '∞' : String(player.reserve);
    weaponPanel.classList.toggle('reloading', player.reloading);
  }

  // Show the closest flanking threat, keeping the center of the sight clear.
  function updateThreatDirection() {
    let closest = null;
    let distance = 10;
    if (isGameLive() && !mission.insertionActive && !mission.completed) {
      const forwardX = Math.sin(player.yaw);
      const forwardZ = Math.cos(player.yaw);
      for (const enemy of enemies) {
        if (enemy.dead || enemy.emerge < 1 || Math.abs(enemy.y - player.pos[1]) > 3) continue;
        const dx = enemy.x - player.pos[0];
        const dz = enemy.z - player.pos[2];
        const range = Math.hypot(dx, dz);
        if (range >= distance || dx * forwardX + dz * forwardZ > range * .5) continue;
        if (ship && (!ship.awake || ship.home.closed || enemy.passenger.cabin?.locked ||
            ship.clock<enemy.passenger.wake || !enemyHasSight(enemy))) continue;
        distance = range;
        closest = enemy;
      }
    }
    threatDirection.hidden = !closest;
    if (!closest) return;
    const bearing = Math.atan2(closest.x - player.pos[0], closest.z - player.pos[2]);
    threatDirection.style.transform = 'rotate(' + (player.yaw - bearing) + 'rad)';
    threatDirection.classList.toggle('urgent', distance < 4);
  }

  function updateHud() {
    updateThreatDirection();
    const scanning = attempt?.uav > 0 && isGameLive() && !mission.insertionActive && !mission.completed;
    renderRadar(scanning ? attempt.uav : 0, player, enemies);
    const hpNow = Math.max(0, Math.round(player.health));
    healthBigText.textContent = player.woundRecoveryTimer > 0
      ? Math.ceil(player.woundRecoveryTimer) + 's' : hpNow + '%';
    healthStatus.className = hpNow < 35 ? 'danger' : (hpNow < 65 ? 'warn' : '');
    const recovery = player.woundRecoveryDuration ? 1 - player.woundRecoveryTimer / player.woundRecoveryDuration : 1;
    healthBigFill.style.width = (recovery * 100).toFixed(1) + '%';
    updateAmmoDisplay();
    updateMissionHud();
    updateStreakHud(0);
    updateFieldStatus(hpNow);
    updateShootButtonState();
    updateC4ButtonState();
  }

  function updateFieldStatus(hpNow) {
    if (!fieldSignal || !fieldStatusText) return;
    if (fieldLocationName) fieldLocationName.textContent = currentLocationLabel();
    let label = 'STANDBY';
    let tone = '';
    if (deathState.active || hpNow <= 0) {
      label = 'OPERATOR OFFLINE';
      tone = 'danger';
    } else if (hpNow < STARTING_HEALTH) {
      label = 'OPERATOR WOUNDED';
      tone = 'danger';
    } else if (hpNow < LOW_HEALTH_THRESHOLD) {
      label = 'VITALS CRITICAL';
      tone = 'danger';
    } else if (worldRebuildState.active) {
      label = 'WORLD REBUILD';
      tone = 'warn';
    } else if (player.reloading) {
      label = 'RELOADING';
      tone = 'warn';
    } else if (mission.insertionActive) {
      label = 'INSERTION ACTIVE';
      tone = 'warn';
    } else if (mission.completed) {
      label = 'SECTOR SECURED';
    } else if (mission.phase === PHASE_EXFIL) {
      const holding = holdingExtraction();
      label = ship ? (ship.rescue.landed ? 'HELICOPTER LANDED' : 'RESCUE INBOUND')
        : holding ? 'EXTRACTING' : mission.uplinkSeconds > 0 ? 'UPLINK PAUSED' : 'EXTRACTION OPEN';
      tone = holding ? 'holding' : 'beacon';
    } else if (mission.phase === PHASE_ZOMBIE_THREAT) {
      label = 'INFECTED CONTACT';
      tone = 'danger';
    } else if (mission.objectiveAcknowledged) {
      label = ship ? 'UNARMED' : 'TOXIN ALERT';
      tone = 'warn';
    }
    fieldStatusText.textContent = label;
    fieldSignal.className = 'fieldSignal' + (tone ? ' ' + tone : '');
  }

  function bindVoxelMesh(mesh, attributes = loc) {
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
    const stride = 9 * 4;
    gl.enableVertexAttribArray(attributes.pos); gl.vertexAttribPointer(attributes.pos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(attributes.normal); gl.vertexAttribPointer(attributes.normal, 3, gl.FLOAT, false, stride, 3 * 4);
    gl.enableVertexAttribArray(attributes.uv); gl.vertexAttribPointer(attributes.uv, 2, gl.FLOAT, false, stride, 6 * 4);
    gl.enableVertexAttribArray(attributes.type); gl.vertexAttribPointer(attributes.type, 1, gl.FLOAT, false, stride, 8 * 4);
  }
  function drawMesh(mesh) { if (!mesh || mesh.count === 0) return; bindVoxelMesh(mesh); gl.drawArrays(gl.TRIANGLES, 0, mesh.count); }
  const visibleChunks = [];

  const appendPickup = createPickupModels(pushBox);

  function pushC4Charge(arr, p, y) {
    const x = p.x, z = p.z;
    pushBox(arr, x - .38, y, z - .38, .76, .14, .76, 14);
    pushBox(arr, x - .42, y + .04, z - .42, .84, .06, .08, 36);
    pushBox(arr, x - .42, y + .04, z + .34, .84, .06, .08, 36);
    pushBox(arr, x - .42, y + .04, z - .34, .08, .06, .68, 36);
    pushBox(arr, x + .34, y + .04, z - .34, .08, .06, .68, 36);
    pushBox(arr, x - .29, y + .145, z - .32, .18, .035, .08, 13);
    pushBox(arr, x + .11, y + .145, z - .32, .18, .035, .08, 13);
    pushBox(arr, x - .29, y + .145, z + .24, .18, .035, .08, 13);
    pushBox(arr, x + .11, y + .145, z + .24, .18, .035, .08, 13);
    pushBox(arr, x - .10, y + .14, z - .10, .20, .035, .20, 24);
  }

// One reusable drum template. Wide sides carry the trefoil, with clipped
  // corners and steel hoops giving the barrel a rounded voxel silhouette.
  function buildDrumMesh() {
    const mesh = [];
    const sign = 106, paint = 107, steel = 108, lid = 109;
    const rim = [[-.23,-.35],[.23,-.35],[.35,-.23],[.35,.23],
                 [.23,.35],[-.23,.35],[-.35,.23],[-.35,-.23]];
    const profile = [
      // Scale, height, material of the strip ending here.
      [1.05,0], [1.05,.069,steel], [1,.069,steel],
      [1,.245,paint], [1.08,.245,steel], [1.08,.319,steel], [1,.319,steel],
      [1,.801,paint], [1.08,.801,steel], [1.08,.875,steel], [1,.875,steel],
      [1,1.002,paint], [1.05,1.002,steel], [1.05,1.068,steel],
      [.94,1.068,steel], [.94,1.032,steel]
    ];
    for (let i = 0; i < rim.length; i++) {
      const a = rim[i], b = rim[(i+1)%rim.length];
      const dx = b[0]-a[0], dz = b[1]-a[1], length = Math.hypot(dx,dz);
      for (let k = 1; k < profile.length; k++) {
        const [start,lo] = profile[k-1], [end,hi,material] = profile[k];
        const flat = lo === hi;
        const label = material === paint && i%2 === 0 && hi-lo > .4;
        for (const idx of tri) {
          const [u,v] = uvs[idx], point = u ? b : a, scale = v ? end : start;
          mesh.push(point[0]*scale, v ? hi : lo, point[1]*scale,
            flat ? 0 : dz/length, flat ? Math.sign(start-end) : 0, flat ? 0 : -dx/length,
            u, material === paint && !label ? (v ? hi : lo) : v, label ? sign : material);
        }
      }
      for (const [x,z] of [[0,0],b,a]) {
        mesh.push(x*.94,1.032,z*.94,0,1,0,.5+x/.7,.5+z/.7,lid);
      }
      for (const [x,z] of [[0,0],a,b]) {
        mesh.push(x*1.05,0,z*1.05,0,-1,0,.5+x/.7,.5+z/.7,steel);
      }
    }
    // Keep the luminous opening aligned with the existing vent particles.
    pushBox(mesh,-.119,1.03,-.119,.238,.061,.238,99);
    pushBox(mesh,-.098,1.09,-.098,.196,.029,.196,98);
    pushBox(mesh,-.078,1.118,-.078,.156,.012,.156,23);
    pushBox(mesh,.136,1.03,.112,.107,.04,.107,98);
    pushBox(mesh,.16,1.069,.136,.059,.01,.059,99);
    return new Float32Array(mesh);
  }
  const drumMesh = buildDrumMesh();

  function pushToxicBarrel(arr, barrel) {
    const y = barrel.y + Math.sin(performance.now() * .0015 + barrel.phase) * .015;
    for (let i = 0; i < drumMesh.length; i += 9) {
      arr.push(barrel.x + drumMesh[i], y + drumMesh[i+1], barrel.z + drumMesh[i+2],
        drumMesh[i+3], drumMesh[i+4], drumMesh[i+5], drumMesh[i+6], drumMesh[i+7], drumMesh[i+8]);
    }
  }

  function buildDynamicMesh(time,mvp) {
    const arr = [];
    liveContacts.length = 0;
    if (ship) ship.draw(arr, pushBox, pushBoxY, pushBoxJointY);
    drawCrates(arr, time);
    for (const orb of bileOrbs) {
      pushBox(arr, orb.x - .14, orb.y - .14, orb.z - .14, .28, .28, .28, 23);
      for (let i = 1; i <= 3; i++) {
        const size = .2 - i * .045;
        const offset = i * .043;
        pushBox(arr, orb.x - orb.vx * offset - size / 2, orb.y - orb.vy * offset - size / 2,
          orb.z - orb.vz * offset - size / 2, size, size, size, 23);
      }
    }
    const eye = renderEyePos();
    for (const e of enemies) {
      if (e.dead || e.hp <= 0) continue;
      const stats = e.variant;
      const scale = stats.scale;
      const terrain = infectedStepPose(e);
      const x = e.x, y = e.y + (terrain?.offset ?? 0), z = e.z;
      if (ship && !Landscape.visible([x-2,y-.3,z-2,x+2,y+3,z+2],mvp)) continue;
      // Rotated block-monster silhouette: it turns as it moves, so the eye face points at you.
      const yaw = e.face ?? Math.atan2(player.pos[0] - e.x, -(player.pos[2] - e.z));
      const bodyType = stats.bodyType || 10;
      const blinkCycle = 2.7 + (e.blinkSeed || 0) * 2.2;
      const blinkPhase = (time + (e.blinkSeed || 0) * 9.0) % blinkCycle;
      const doubleBlink = (e.blinkSeed || 0) > .68 && blinkPhase > .20 && blinkPhase < .30;
      const blinking = blinkPhase < .10 || doubleBlink;
      const winding = e.windup > 0;
      const warning = winding ? 1 - e.windup / stats.windup : 0;
      const eyeType = winding ? 9 : blinking ? 21 : stats.eyeType;
      const mouthOpen = winding || e.attackPose > 0 || e.mouthOpenTimer > 0;
      const moveBlend = Math.max(0, Math.min(1, e.moveBlend || 0));
      const playerDistance = Math.hypot(player.pos[0] - e.x, player.pos[2] - e.z);
      if (playerDistance < 25) {
        const floor = e.terrainStep?.floor ?? e.y;
        const opacity = .53*Math.max(.24,1-.66*Math.abs(y-floor));
        contact(liveContacts,x,floor,z,.61*scale,.54*scale,opacity);
      }
      const reach = Math.max(0, Math.min(1, (6 - playerDistance) / 4));
      const attackProgress = 1 - Math.max(0, Math.min(1, (e.attackPose || 0) / .34));
      const attackReach = (e.attackPose || 0) > 0 ? Math.sin(attackProgress * Math.PI) : 0;
      const idleSway = Math.sin(time * 1.7 + (e.blinkSeed || 0) * 8) * .035;
      const armBase = .16 + reach * .84 + idleSway + warning * 1.15;
      const armPitch = armBase + attackReach * (1.42 - armBase);
      const elbowBend = .30 * (1 - reach) * (1 - attackReach);
      const dx = eye[0]-x, dz = eye[2]-z, c = Math.cos(yaw), s = Math.sin(yaw);
      const localEye = [dx*c+dz*s,eye[1]-y,dz*c-dx*s];
      const breadth = scale * (e.passenger?.look.width ?? 1);
      const box = (bx, by, bz, w, h, d, material, pitch = 0, py = 0, pz = 0) =>
        pushBoxJointY(arr, x, y, z, (bx-w/2)*breadth, by*scale, (bz-d/2)*scale,
          w*breadth, h*scale, d*scale, py*scale, pz*scale, pitch, yaw, material, localEye);
      drawInfected(box, {
        look: e.passenger?.look,
        kind: stats.kind, skin: bodyType, eye: eyeType, seed: e.blinkSeed || 0,
        distance: playerDistance / scale, cycle: e.walkCycle, motion: moveBlend, terrain,
        forward: e.walkForward, lateral: e.walkSide,
        armSwing: (1 - reach*.72)*(1 - warning)*(1 - attackReach),
        left: armPitch, right: armPitch, bend: elbowBend,
        warning, winding, attack: attackReach, mouthOpen, time
      });
    }
    for (const p of pickups) {
      const y = p.y + Math.sin(p.bob) * .16;
      if (Math.abs(eye[0]-p.x)<25 && Math.abs(eye[2]-p.z)<25) {
        contact(liveContacts,p.x,p.y-.35,p.z,.58,.47,.38-.06*Math.sin(p.bob));
      }
      appendPickup(arr, p, y, eye);
    }
    if (ship && mission.phase === PHASE_EXFIL) {
      ship.rescue.draw(arr,pushBox,pushBoxY,pushBoxJointY);
      const heli = ship.rescue.position();
      contact(liveContacts,heli.x,ship.zone.y,heli.z,3,1.6,.6/(1+heli.y-ship.zone.y));
    } else if (mission.phase === PHASE_EXFIL) {
      const { x, y, z } = mission.landingZone;
      // A holographic mast and rising signal bands stay visible above the horde.
      pushBox(arr, x - .55, y + .02, z - .55, 1.1, .18, 1.1, BLOCK.METAL);
      if (horizontalZoneDistance() > 1) {
        pushBox(arr, x - .07, y + .2, z - .07, .14, 5.8, .14, BLOCK.BEACON);
      }
      for (const marker of mission.zoneMarkers) {
        pushBoxY(arr, marker.x, marker.y + .04, marker.z, -.06, 0, -.28, .12, .07, .56, marker.angle, BLOCK.BEACON);
      }
      for (let i = 0; i < 3; i++) {
        const rise = (time * .7 + i) % 3;
        const width = .18 + rise * .14;
        pushBoxY(arr, x, y + 2.8 + rise, z, -width, 0, -width, width * 2, .12, width * 2, time, BLOCK.BEACON);
      }
    }
    for (const c of c4Charges) {
      pushC4Charge(arr, c, c.y);
    }
    for (const barrel of toxicBarrels) {
      if (!barrel.live) continue;
      contact(liveContacts,barrel.x,barrel.y,barrel.z,.79,.79,.52);
      pushToxicBarrel(arr,barrel);
    }
    for (const p of particles) {
      const s = .07 + p.life * .05;
      pushBox(arr, p.x - s/2, p.y - s/2, p.z - s/2, s, s, s, p.type || 15);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, dynamicBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW);
    meshes.dynamic = { buffer: dynamicBuffer, count: arr.length / 9 };
  }

 function biomeUsesRedWater(biome = currentBiome()) {
  return biome === 'rocky' || biome === 'ashlands';
}

function biomeUsesSwampWater(biome = currentBiome()) {
  return biome === 'swamp';
}

function getWaterStyleForBiome(biome = currentBiome()) {
  // 0 = blue water
  // 1 = red lava water
  // 2 = green swamp water

  if (biomeUsesSwampWater(biome)) return 2;
  if (biomeUsesRedWater(biome)) return 1;
  return 0;
}

function currentWaterIsDangerous() {
  return GAME_OPTIONS.dangerousWater && getWaterStyleForBiome() === 1;
}

  function render(time) {
    resize();
    if (skinDialog.open) {
      skinUI.preview(time);
      return;
    }
    const cycleLengthMs = CYCLE_HALF_DAY_MS * 2;
    const cyclePhase = ((performance.now() - cycleStartedAt) % cycleLengthMs) / cycleLengthMs;
    const cycleAngle = cyclePhase * Math.PI * 2;
    let sunAngle = cycleAngle;
    if (GAME_OPTIONS.timeMode === 'day') sunAngle = Math.PI / 2;
    else if (GAME_OPTIONS.timeMode === 'night') sunAngle = -Math.PI / 2;
    const sunY = Math.sin(sunAngle);
    if (GAME_OPTIONS.timeMode === 'day') dayAmount = 1;
    else if (GAME_OPTIONS.timeMode === 'night') dayAmount = 0;
    else dayAmount = Math.max(0, Math.min(1, (sunY + 0.18) / 0.9));
    const biome = currentBiome();
    const palette = IslandSky.colors(biome, dayAmount);
    const sky = palette.sky = skyOptionColor(palette.sky);
    const horizon = palette.horizon = skyOptionColor(palette.horizon);
    const c = Math.cos(sunAngle);
    const sun = [c * .6, sunY * .8, -.8 * c + .6 * sunY];
    const sign = sunY < -.1 ? -1 : 1;
    gl.disable(gl.CULL_FACE);

    const storm = weather.update(settingWeather.checked ? attempt : null, currentSeed, dayAmount, sky, horizon);
    const aspect = canvas.width / canvas.height;
    // Keep 60 degrees on the short axis and limit distortion on very tall phones.
    const verticalFov = Math.min(1.8, 2 * Math.atan(Math.tan(Math.PI / 6) / Math.min(1, aspect)));
    const proj = mat4Perspective(verticalFov, aspect, 0.06, 170);
    const e = renderEyePos();
    const d = renderLookDir();
    const view = mat4LookAt(e, [e[0] + d[0], e[1] + d[1], e[2] + d[2]], [0, 1, 0]);
    const mvp = mat4Mul(proj, view);

    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(voxelProgram);
    gl.uniformMatrix4fv(loc.mvp, false, mvp);
    gl.uniform3f(loc.cam, e[0], e[1], e[2]);
    gl.uniform1f(loc.time, time);
    gl.uniform3f(loc.light, sun[0]*sign, Math.max(.19,sun[1]*sign), sun[2]*sign);
    gl.uniform2f(loc.atmosphere, palette.twilight, storm);
    gl.uniform3fv(loc.sky, horizon);
    gl.uniform1f(loc.day, dayAmount);
    gl.uniform1f(loc.fog, GAME_OPTIONS.fog ? 1 : 0);
    gl.uniform1f(loc.waterStyle, getWaterStyleForBiome());
    // Tint every signal block together, including flares already in flight.
    if (holdingExtraction()) gl.uniform3f(loc.beacon, .24, 1, .055);
    else gl.uniform3f(loc.beacon, .045, .76, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,surfaceTile);
    gl.uniform1i(loc.surface,0);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    visibleChunks.length = 0;
    for (const chunk of chunkMeshes.values()) {
      if (!Landscape.visible(chunk.bounds,mvp)) continue;
      visibleChunks.push(chunk);
      drawMesh(chunk.opaque);
    }
    const detailRange = (touchMode ? 24 : 36) + CHUNK_SIZE * .71;
    for (const chunk of visibleChunks) {
      const range = Math.hypot(chunk.centerX - e[0], chunk.centerZ - e[2]);
      if (range < detailRange) drawMesh(chunk.detail);
      if (range < 24 + CHUNK_SIZE*.71) shadows.add(chunk.contacts);
    }

    buildDynamicMesh(time,mvp);
    drawMesh(meshes.dynamic);
    if (mission.insertionActive && attempt && isGameLive()) {
      // Keep the fabric grain fixed in local space. Only the transform moves.
      const model = DropCanopy.model(e, player.yaw, time, reducedMotion.matches);
      const lx = sun[0]*sign, ly = Math.max(.19,sun[1]*sign), lz = sun[2]*sign;
      const localLight = i => model[i]*lx + model[i+1]*ly + model[i+2]*lz;
      gl.uniformMatrix4fv(loc.mvp, false, mat4Mul(mvp, model));
      gl.uniform3f(loc.cam, 0, 0, 0);
      gl.uniform3f(loc.light, localLight(0), localLight(4), localLight(8));
      drawMesh(canopy);
      gl.uniformMatrix4fv(loc.mvp, false, mvp);
      gl.uniform3fv(loc.cam, e);
      gl.uniform3f(loc.light, lx, ly, lz);
    }
    drawSky(view, proj, e, sun, palette, time, dayAmount, storm, biome === 'tundra');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    drawCoast(meshes.ocean, mvp, e, sky, horizon, sunAngle, dayAmount, time,
      currentBiome(), getWaterStyleForBiome(), GAME_OPTIONS.fog);
    gl.useProgram(voxelProgram);
    gl.depthMask(false);
    // The sky renderer also uses texture unit zero.
    gl.bindTexture(gl.TEXTURE_2D,surfaceTile);
    for (const chunk of visibleChunks) drawMesh(chunk.water);
    shadows.add(liveContacts);
    shadows.draw(mvp,e);
    weather.draw(mvp, e, touchMode);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    if (gunUnlocked() && !deathState.active && !mission.completed && !worldRebuildState.active && !isMenuOpen()) {
      blaster.render(player, time, dayAmount, touchMode);
    }
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - lastFrame) / 1000 || 0.016);
    lastFrame = now;
    fpsAvg = fpsAvg * 0.92 + (1 / dt) * 0.08;
    frameCounter++;
    update(dt);
    updateRewards(dt);
    render(now / 1000);
    requestAnimationFrame(loop);
  }

  function generateWorld(seed) {
    resetRewards();
    clearMovementInput();
    const activeQuickBiome = normalizeBiome(mission.quickBiome);
    const activeQuickGoal = Math.max(0, Math.floor(mission.quickGoal || 0));
    currentSeed = seed;
    report = null;
    // The menu also generates scenery. Only playable islands count.
    attempt = !ship && activeQuickGoal ? H.start(activeQuickBiome, activeQuickGoal, dailyDay) : null;
    mission.islandIndex = 0;
    world.fill(0);
    customMeshCells.fill(0);
    plantsByChunk.clear();
    edits = new Map();
    loadedChunks = new Set();
    enemies = [];
    bileOrbs = [];
    pickups = [];
    c4Charges = [];
    toxicBarrels = [];
    particles = [];
    ammoMercyTimer = 0;
    player.health = STARTING_HEALTH;
    clearWoundRecovery();
    player.reserve = STARTING_RESERVE;
    player.c4 = STARTING_C4;
    setPlayerMagSize(effectiveMagSize(), true);
    player.kills = 0;
    player.headshots = 0;
    player.deaths = 0;
    player.shotAge = 1;
    cancelReload();
    player.shotCooldown = 0;
    mission.quickBiome = activeQuickBiome;
    mission.quickGoal = activeQuickGoal;
    mission.phase = PHASE_DROP;
    mission.firstWaveSpawned = false;
    mission.insertionActive = false;
    mission.insertionTargetY = 0;
    mission.objectiveAcknowledged = false;
    mission.hudTitle = '';
    mission.hudMeta = '';
    mission.nextHudTitle = '';
    mission.nextHudMeta = '';
    mission.briefingActive = false;
    mission.pendingBriefing = null;
    mission.briefingAfterOk = null;
    mission.upgradeActive = false;
    mission.upgradeAfterChoice = null;
    mission.completed = false;
    mission.huntDecisionActive = false;
    mission.huntDecisionTimer = 0;
    mission.huntDecisionShown = false;
    mission.commandBannerTimer = 0;
    mission.fewMoreVoicePlayed = false;
    mission.lastOneVoicePlayed = false;
    mission.lowHealthVoicePlayed = false;
    mission.longRangeVoicePlayed = false;
    mission.bittenVoicePlayed = false;
    resetLifeStats();
    nextSpawnTimer = 3.5;
    hordeLevel = 0;
    heartbeatTimer = 0;
    cameraStepOffsetY = 0;
    lastKillTime = -999;
    killComboCount = 0;
    zombieMoanTimer = Math.min(2.5, ZOMBIE_MOAN_INTERVAL_MIN);
    deathState.active = false;
    deathState.ready = false;
    deathState.timer = 0;
    deathState.fadeStarted = false;
    deathState.overlayShown = false;
    deathState.decisionActive = false;
    deathState.decisionShown = false;
    deathState.reviving = false;
    deathState.reviveTimer = 0;
    deathState.bloodTimer = 0;
    extractionState.active = false;
    extractionState.timer = 0;
    extractionState.seed = null;
    hideHuntDecisionOverlay();
    document.body.classList.remove('dead', 'low-health', 'wounded', 'death-cinematic', 'death-fading', 'death-card-ready', 'stage-cleared', 'hunt-complete-fade', 'extraction-fade');
    document.body.classList.add('quick-mode');
    deathOverlay.classList.remove('show', 'ready', 'cinematic', 'awaiting-choice', 'reviving');
    upgradeOverlay.classList.remove('show');
    document.body.classList.remove('upgrade-open');
    deathStats.textContent = '';
    deathStats.classList.remove('simple');
    renderDeathUnlocks(null);
    setKillHud(false, 0);
    hideDeathShare();
    renderBriefingShare(null);
    deathTitle.textContent = 'DOWNED';
    deathText.textContent = 'Respond to Mission Command';
    deathFill.style.width = '0%';
    disableOverlay.classList.remove('show');
    disableFill.style.width = '0%';
    disablePercent.textContent = '0%';
    if (commandBanner) commandBanner.classList.remove('show');
    setWeaponUnlocked(false);
    currentChunkX = 999999;
    currentChunkZ = 999999;
    if (ship) {
      inland = ship.contains;
      ship.build(genSetBlock);
      player.c4 = 0;
      player.invuln = 0;
      player.yaw = Math.PI/2;
      player.pitch = 0;
      player.vel = [0,0,0];
      player.pos = ship.spawn.slice();
      mission.landingZone = ship.zone;
      mission.zoneMarkers = [];
      mission.uplinkSeconds = extractionFlareTimer = 0;
      mission.objectiveAcknowledged = true;
      crates = [];
      crateTiles.clear();
      ensureChunks(true);
      rebuildMeshes();
      for (const passenger of ship.occupants) spawnEnemy(false, passenger);
      return;
    }
    inland = IslandShape.create(activeQuickBiome, currentSeed, WORLD_MIN, WORLD_MAX, ISLAND_WIDTH, runwayEastWest());
    // Center landmark and starting chunks.
    player.pos = [0.5, 18, 0.5];
    ensureChunks(true);
    mapEnemyTerrain();
    mission.landingZone = findLandingZone();
    mission.zoneMarkers = [];
    mission.uplinkSeconds = 0;
    extractionFlareTimer = 0;
    const zone = mission.landingZone;
    player.pos = [zone.x, zone.y + 1.2, zone.z];
    player.vel = [0, 0, 0];
    toxicBarrels = buildToxicBarrels();
    crates = attempt ? buildCrates(zone) : [];
    if (attempt) {
      attempt.side = P.chooseMission(H.roll(currentSeed + 1627), crates);
      attempt.wasMastered = P.mastery(career.islands[attempt.biome]).mastered;
    }
    crateTiles.clear();
    for (const crate of crates) crateTiles.add(pathIndex(crate.x, crate.z));
    rebuildMeshes();
    mission.phase = PHASE_ZOMBIE_THREAT;
    mission.objectiveAcknowledged = true;
    mission.hudTitle = dailyDay === null ? 'Frontier Hunt' : 'Daily Island';
    mission.hudMeta = currentBiomeLabel() + ' // Clear ' + currentInfectedGoal();
    setWeaponUnlocked(true);
    nextSpawnTimer = 1.6;
    startInsertionDrop();
    spawnInitialWave();
  }

  function enterGameFromMenu() {
    applySettings();
    if (controlsModal) controlsModal.hidden = true;
    if (settingsModal) settingsModal.hidden = true;
    if (soundEnabled || ambientEnabled) window.ZomVoxSound?.prime();
    clearMovementInput();
    menu.style.display = 'none';
    updateStartButtonLabel();
    updateAmbientSound(true);
    if (touchMode) requestMobileFullscreen();
    if (mission.pendingBriefing) {
      locked = touchMode;
      openObjectiveBriefing();
      return;
    }
    if (isUpgradeOpen()) {
      locked = touchMode;
      return;
    }
    locked = true;
    if (touchMode) {
      return;
    }
    requestPointerLockAfterUi();
  }

  function shipBearing(target) {
    const bearing = Math.atan2(target.x-player.pos[0], target.z-player.pos[2]);
    return '↑↗→↘↓↙←↖'[Math.round((player.yaw-bearing)*4/Math.PI) & 7];
  }

  function shipObjective(count) {
    if (mission.phase === PHASE_EXFIL) {
      if (ship.rescue.waiting) return 'Step off the landing pad';
      if (!ship.rescue.landed) return 'Helicopter inbound · Upper deck';
      if (ship.rescue.canBoard(player.pos)) return touchMode ? 'Tap BOARD' : 'E / Click · Board helicopter';
      return 'Board helicopter · Side doors';
    }
    if (ship.home.closed) return touchMode ? 'Tap Open door' : 'E / Click · Open door';
    if (ship.opened) {
      let nearest = Infinity, target;
      for (const e of enemies) {
        if (e.dead) continue;
        const door=e.passenger.cabin;
        const goal=door?.locked ? ship.cell(Math.sign(door.x),door.y,door.z+1) : ship.cell(e.x,e.y,e.z);
        const distance=goal && ship.trail?.[goal.index];
        if (distance>=0 && distance<nearest) {
          nearest=distance;
          target=e;
        }
      }
      if (target?.passenger.cabin?.locked) {
        const door = target.passenger.cabin;
        const point=nearest<=2 ? {x:door.x+.5,z:door.z+1} :
          ship.route(player.pos,{x:Math.sign(door.x),y:door.y,z:door.z+1});
        return count + ' left · Red lock ' + shipBearing(point) + ' ' + nearest + ' m';
      }
      if (target && nearest > 12) {
        return count + ' remain · ' + shipBearing(ship.route(player.pos,target)) + ' ' + Math.round(nearest) + ' m';
      }
      return 'Clear the ship · ' + count + ' remain';
    }
    if (!ship.elapsed) {
      const action=player.pos[1]>=ship.upper-1 ? 'Find the drone' : 'Stairs to pool deck';
      return action + ' ' + shipBearing(ship.route(player.pos,ship.zone));
    }
    if (ship.elapsed < 2.4) return 'Upper deck · Drone inbound';
    if (ship.ready) return touchMode ? 'Tap fire to open crate' : 'E / Click · Open crate';
    return 'Drone crate · ' + shipBearing(ship.route(player.pos,ship.zone)) + ' ' + Math.ceil(horizontalZoneDistance()) + ' m';
  }

  function interactWithShip() {
    if (!ship || !isGameLive()) return;
    if (ship.openDoor(setBlock)) {
      queueRebuild(ship.home.x,ship.home.z);
      openCabin.hidden=true;
      sound('confirm');
      return;
    }
    if (!ship.ready || ship.opened) return;
    ship.opened = true;
    mission.phase = PHASE_ZOMBIE_THREAT;
    setWeaponUnlocked(true);
    sound('confirm');
    showRadioComms('shipBrief', 8);
    pulseObjectiveHud();
  }

  function startCruise() {
    if (desktopPaused) return;
    sound('confirm');
    $('menuMessage').textContent = menuTagline;
    ship = createCruiseShip(WATER_LEVEL, BLOCK);
    document.body.classList.add('cruising');
    regularPerks = { ...activePerks };
    resetActivePerks();
    mission.quickBiome = 'forest';
    mission.quickGoal = ship.occupants.length;
    generateWorld(20261220);
    enterGameFromMenu();
    showToast('You wake in your cabin. A drone is heading for the upper deck.');
  }

  function finishCruise(rescued) {
    const result = rescued ? 'Rescued · Ship cleared' :
      'Lost at sea · ' + player.kills + ' of ' + ship.occupants.length + ' cleared';
    sound(rescued ? 'objectiveClear' : 'wave');
    for (const enemy of enemies) stopEnemySounds(enemy);
    enemies = [];
    bileOrbs = [];
    ship = null;
    mission.phase = PHASE_DROP;
    document.body.classList.remove('cruising', 'action-mode');
    setWeaponUnlocked(false);
    Object.assign(activePerks, regularPerks);
    regularPerks = null;
    renderFieldPerks();
    $('menuMessage').textContent = result;
    returnToMainMenu(result);
  }

  function startHunt() {
    if (desktopPaused) {
      sound('confirm');
      desktopPaused = false;
      trackGameEvent('hunt_resumed');
      enterGameFromMenu();
      return;
    }
    sound('confirm');
    $('menuMessage').textContent = menuTagline;
    const next = chooseNextHunt();
    trackHuntStarted(next, 'menu');
    document.body.classList.add('quick-mode');
    generateWorld(next.seed);
    enterGameFromMenu();
  }

  function canPauseToMenu() {
    return !touchMode &&
      (ship || gunUnlocked()) &&
      menu.style.display === 'none' &&
      !deathState.active &&
      !worldRebuildState.active &&
      !extractionState.active &&
      !mission.huntDecisionActive &&
      !mission.insertionActive &&
      !isBriefingOpen() &&
      !isUpgradeOpen();
  }

  function pauseDesktopHunt() {
    if (!canPauseToMenu()) return;
    hideRadioComms();
    clearMovementInput();
    desktopPaused = true;
    locked = false;
    if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
    menu.style.display = 'flex';
    updateStartButtonLabel();
    updateAmbientSound(true);
    trackGameEvent('hunt_paused');
  }

  function openSettingsModal() {
    sound('confirm');
    if (controlsModal) controlsModal.hidden = true;
    if (settingsModal) settingsModal.hidden = false;
  }

  function closeSettingsModal() {
    sound('confirm');
    if (settingsModal) settingsModal.hidden = true;
    applySettings();
  }

  function openControlsModal() {
    sound('confirm');
    if (settingsModal) settingsModal.hidden = true;
    if (controlsModal) controlsModal.hidden = false;
  }

  function closeControlsModal() {
    sound('confirm');
    if (controlsModal) controlsModal.hidden = true;
  }

  function requestPointerLockSafe() {
    clearKeyboardState();
    if (!canvas.requestPointerLock) return;
    try {
      const result = canvas.requestPointerLock();
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (_) {}
  }

  function canRequestGameplayPointerLock() {
    return !touchMode &&
      menu.style.display === 'none' &&
      !deathState.active &&
      !worldRebuildState.active &&
      !extractionState.active &&
      !mission.huntDecisionActive &&
      !isBriefingOpen() &&
      !isUpgradeOpen();
  }

  function requestPointerLockAfterUi() {
    if (!canRequestGameplayPointerLock()) return;
    requestPointerLockSafe();
    requestAnimationFrame(() => {
      if (canRequestGameplayPointerLock() && document.pointerLockElement !== canvas) requestPointerLockSafe();
    });
    setTimeout(() => {
      if (canRequestGameplayPointerLock() && document.pointerLockElement !== canvas) requestPointerLockSafe();
    }, 80);
  }
  openCabin.addEventListener('click',interactWithShip);
  $('cruiseStart').addEventListener('click', startCruise);
  play.addEventListener('click', startHunt);
  $('dailyHunt').addEventListener('click', () => {
    if (desktopPaused) return;
    regularPerks = { ...activePerks };
    dailyDay = H.dayAt();
    startHunt();
  });
  if (controlsButton) controlsButton.addEventListener('click', openControlsModal);
  if (controlsClose) controlsClose.addEventListener('click', closeControlsModal);
  if (controlsModal) controlsModal.addEventListener('click', event => {
    if (event.target === controlsModal) closeControlsModal();
  });
  if (settingsGear) settingsGear.addEventListener('click', openSettingsModal);
  if (settingsClose) settingsClose.addEventListener('click', closeSettingsModal);
  if (settingsModal) settingsModal.addEventListener('click', event => {
    if (event.target === settingsModal) closeSettingsModal();
  });
  if (installApp) installApp.addEventListener('click', installZomVox);
  if (updateReload) updateReload.addEventListener('click', reloadForPwaUpdate);
  briefingOk.addEventListener('click', acknowledgeObjectiveBriefing);
  if (briefingShareButton) briefingShareButton.addEventListener('click', () => shareRunFromButton(briefingShareButton));
  if (deathShare) deathShare.addEventListener('click', () => shareRunFromButton(deathShare));
  if (deathContinue) deathContinue.addEventListener('click', acceptDeathRevive);
  deathGiveUp.addEventListener('click', giveUpMission);
  if (huntAccept) huntAccept.addEventListener('click', () => {
    if (deathState.active && deathState.decisionActive) acceptDeathRevive();
    else acceptHuntDecision();
  });
  if (huntDecline) huntDecline.addEventListener('click', () => {
    if (deathState.active && deathState.decisionActive) giveUpMission();
    else declineHuntDecision();
  });
  canvas.addEventListener('click', () => {
    if (deathState.active || extractionState.active || mission.huntDecisionActive) {
      return;
    }
    if (!locked && !touchMode) requestPointerLockSafe();
  });
  document.addEventListener('pointerlockchange', () => {
    if (touchMode) return;
    const wasLocked = locked;
    locked = document.pointerLockElement === canvas;
    clearKeyboardState();
    if (!locked && wasLocked && canPauseToMenu()) {
      hideRadioComms();
      desktopPaused = true;
    }
    menu.style.display = locked || deathState.active || extractionState.active || mission.huntDecisionActive || isBriefingOpen() || isUpgradeOpen() ? 'none' : 'flex';
    updateStartButtonLabel();
    updateAmbientSound(true);
  });
  document.addEventListener('mousemove', (e) => {
    if (!locked) return;
    player.yaw -= e.movementX * 0.0022;
    player.pitch -= e.movementY * 0.0022;
    const cap = Math.PI / 2 - 0.02;
    player.pitch = Math.max(-cap, Math.min(cap, player.pitch));
  });
  document.addEventListener('keydown', (e) => {
    if ($('records').open || skinDialog.open) return;
    if (e.code === 'Enter' && huntDecisionOverlay.contains(e.target)) return;
    if (e.code === 'Escape' && locked && !e.repeat) {
      e.preventDefault();
      pauseDesktopHunt();
      return;
    }
    if (deathState.active && deathState.decisionActive) {
      if (e.code === 'Enter' || e.code === 'KeyY') {
        e.preventDefault();
        acceptDeathRevive();
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyN') {
        e.preventDefault();
        giveUpMission();
        return;
      }
    }
    if (mission.huntDecisionActive && mission.huntDecisionShown && !e.repeat) {
      if (e.code === 'Enter' || e.code === 'KeyY') {
        e.preventDefault();
        acceptHuntDecision();
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyN') {
        e.preventDefault();
        declineHuntDecision();
        return;
      }
    }
    if (isBriefingOpen() && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      acknowledgeObjectiveBriefing();
      return;
    }
    if (extractionState.active || mission.huntDecisionActive || !keyboardControlsActive()) {
      if (HELD_GAMEPLAY_KEYS.has(e.code)) {
        keys[e.code] = false;
        e.preventDefault();
      }
      return;
    }
    if (HELD_GAMEPLAY_KEYS.has(e.code)) {
      keys[e.code] = true;
      e.preventDefault();
    }
    if (e.code === 'KeyE' && !e.repeat) {
      if (ship && mission.phase === PHASE_EXFIL) boardHelicopter();
      else interactWithShip();
    }
    if (e.code === 'KeyR' && !e.repeat) startReload();
    if (e.code === 'KeyC' && !e.repeat) placeC4();
    if (e.code === 'KeyN' && !e.repeat && attempt && !worldRebuildState.active) {
      finishAttempt(false, 'reroll');
      trackHuntStarted({ biome: mission.quickBiome, goal: mission.quickGoal }, 'reroll');
      if (dailyDay !== null) resetActivePerks();
      beginWorldRebuild(dailyDay === null ? quickSeedForBiome(mission.quickBiome) : currentSeed);
    }
  });
  document.addEventListener('keyup', (e) => {
    if (HELD_GAMEPLAY_KEYS.has(e.code)) {
      keys[e.code] = false;
      e.preventDefault();
    }
  });
  window.addEventListener('blur', () => clearMovementInput());
  window.addEventListener('pagehide', event => {
    clearMovementInput();
    if (!event.persisted && attempt && !mission.insertionActive) finishAttempt(false, 'page_exit');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopTransmission();
      clearMovementInput();
    }
  });
  canvas.addEventListener('mousedown', (e) => {
    if (deathState.active || extractionState.active || mission.huntDecisionActive) {
      return;
    }
    if (!locked) { requestPointerLockSafe(); return; }
    if (e.button === 0) shoot();
    if (e.button === 2) startReload();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  function updateStick(clientX, clientY) {
    const r = stickBase.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const max = r.width * .36;
    let dx = clientX - cx, dy = clientY - cy;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    touchInput.moveX = -dx / max;
    touchInput.moveY = -dy / max;
    stickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  function resetStick() {
    touchInput.moveX = 0;
    touchInput.moveY = 0;
    touchInput.stickId = null;
    stickKnob.style.transform = 'translate(0, 0)';
  }
  stickBase.addEventListener('pointerdown', (e) => {
    touchMode = true;
    touchInput.stickId = e.pointerId;
    stickBase.setPointerCapture(e.pointerId);
    updateStick(e.clientX, e.clientY);
    e.preventDefault();
  });
  stickBase.addEventListener('pointermove', (e) => {
    if (touchInput.stickId === e.pointerId) updateStick(e.clientX, e.clientY);
  });
  stickBase.addEventListener('pointerup', resetStick);
  stickBase.addEventListener('pointercancel', resetStick);

  function bindTouchButton(btn, down, up) {
    if (!btn) return;
    btn.addEventListener('pointerdown', (e) => { touchMode = true; btn.classList.add('active'); down(); btn.setPointerCapture(e.pointerId); e.preventDefault(); });
    const clear = () => { btn.classList.remove('active'); if (up) up(); };
    btn.addEventListener('pointerup', clear);
    btn.addEventListener('pointercancel', clear);
  }
  bindTouchButton(touchShoot, () => {
    beginTouchShoot();
  }, () => {});
  bindTouchButton(touchC4, () => { placeC4(); }, () => {});

  canvas.addEventListener('pointerdown', (e) => {
    if (!touchMode || e.pointerType === 'mouse' || e.target !== canvas) return;
    locked = true;
    menu.style.display = 'none';
    touchInput.lookId = e.pointerId;
    touchInput.lookX = e.clientX;
    touchInput.lookY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (touchInput.lookId !== e.pointerId) return;
    const dx = e.clientX - touchInput.lookX, dy = e.clientY - touchInput.lookY;
    player.yaw -= dx * 0.0052;
    player.pitch -= dy * 0.0052;
    const cap = Math.PI / 2 - 0.02;
    player.pitch = Math.max(-cap, Math.min(cap, player.pitch));
    touchInput.lookX = e.clientX;
    touchInput.lookY = e.clientY;
    e.preventDefault();
  });
  function clearLook(e) {
    if (touchInput.lookId === e.pointerId) touchInput.lookId = null;
  }
  canvas.addEventListener('pointerup', clearLook);
  canvas.addEventListener('pointercancel', clearLook);

  const blaster = window.createVoxelBlaster(gl, {
    createProgram, pushBox, makeMesh, bindVoxelMesh, mat4Perspective, mat4Mul
  });
  const skinUI = createSkinUI({ dialog: skinDialog, stage: skinStage, canvas, blaster,
    record: career, save: saveCareer, sound, reloadDuration: RELOAD_TIME });
  initSettings();
  registerPwaHooks();
  gl.enable(gl.DEPTH_TEST);
  generateWorld(currentSeed);
  window.ZomVoxAnalytics?.track('game_loaded');
  runSplash();
  requestAnimationFrame(loop);
})();
