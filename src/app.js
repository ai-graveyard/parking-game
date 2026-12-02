(() => {
  "use strict";

  const canvas = document.querySelector("#gameCanvas");
  let ctx = canvas.getContext("2d");
  const ROAD_SURFACE = "#939b98";
  const gameEl = document.querySelector("#game");
  const drivingHud = document.querySelector("#drivingHud");
  const timerEl = document.querySelector("#timer");
  const timerBox = document.querySelector("#timerBox");
  const difficultyBadge = document.querySelector("#difficultyBadge");
  const detourHint = document.querySelector("#detourHint");
  let detourGuideOn = true;
  detourHint.addEventListener("click", function () {
    detourGuideOn = !detourGuideOn;
    detourHint.setAttribute("aria-pressed", String(detourGuideOn));
  });
  const missionEl = document.querySelector("#mission");
  const missionText = document.querySelector("#missionText");
  const controlsEl = document.querySelector("#controls");
  const wheelPad = document.querySelector("#wheelPad");
  const wheelEl = document.querySelector("#wheel");
  const steerReadout = document.querySelector("#steerReadout");
  const turnWheelCue = document.querySelector("#turnWheelCue");
  const turnWheelFill = document.querySelector("#turnWheelFill");
  const turnWheelLabel = document.querySelector("#turnWheelLabel");
  const speedMeter = document.querySelector("#speedMeter");
  const speedValue = document.querySelector("#speedValue");
  const pedalMotion = document.querySelector("#pedalMotion");
  const gasButton = document.querySelector("#gas");
  const brakeButton = document.querySelector("#brake");
  const toastEl = document.querySelector("#toast");
  const startOverlay = document.querySelector("#startOverlay");
  const clubHome = document.querySelector("#clubHome");
  const setupScreen = document.querySelector("#setupScreen");
  const quickPlay = document.querySelector("#quickPlay");
  const clubSound = document.querySelector("#clubSound");
  const clubRewardButton = document.querySelector("#clubRewardButton");
  const viewGift = document.querySelector("#viewGift");
  const skinOverlay = document.querySelector("#skinOverlay");
  const skinGiftOverlay = document.querySelector("#skinGiftOverlay");
  const skinGiftClose = document.querySelector("#closeSkinGift");
  let skinGiftOrigin = null;
  const resultSkinGift = document.querySelector("#resultSkinGift");
  const openSkinsButton = document.querySelector("#openSkins");
  const CAR_SKINS = {
    classic: { name: "经典橙红", art: "car", card: document.querySelector("#classicSkinCard"), button: document.querySelector("#useClassicSkin") },
    panda: { name: "奶油熊猫", art: "carPanda", color: "#fff0d2", card: document.querySelector("#pandaSkinCard"), button: document.querySelector("#usePandaSkin") },
    champion: { name: "黑金冠军", art: "carChampion", color: "#292a29", card: document.querySelector("#championSkinCard"), button: document.querySelector("#useChampionSkin") }
  };
  const SKIN_KEY = "parking-game.skins.v1";
  const SKIN_HINT_KEY = "parking-game.skin-hint.v1";
  let platformVersion = clientVersion(window.xhs && window.xhs.launchOptions);
  const MIN_CLIENT_VERSION = {
    getStorage: 9460, setStorage: 9460, getWindowInfo: 9490, interactionOpenApi: 9490, vibrateShort: 9500,
    getFollowStatus: 9510, addCloudStorage: 9510, queryCloudStorage: 9510,
    submitScore: 9510, getRankList: 9510, getMyRank: 9510, rewardAuthor: 9533
  };
  let skinHintSeen = readData(SKIN_HINT_KEY, false) === true;
  let skins = cleanSkins(readData(SKIN_KEY, {}));
  let skinMessage = "";
  const startStamp = document.querySelector("#startStamp");
  const startButtonLabel = document.querySelector("#startButtonLabel");
  const startRecord = document.querySelector("#startRecord");
  const posterCard = document.querySelector(".poster-card");
  const recordGrid = document.querySelector("#recordGrid");
  const modeButtons = [...document.querySelectorAll(".mode-option")];
  const difficultyButtons = [...document.querySelectorAll(".difficulty-option")];
  const liveStars = document.querySelector("#liveStars");
  const timerLabel = document.querySelector("#timerLabel");
  const resultOverlay = document.querySelector("#resultOverlay");
  const resultCard = document.querySelector("#resultCard");
  const resultKicker = document.querySelector("#resultKicker");
  const resultTitle = document.querySelector("#resultTitle");
  const resultCopy = document.querySelector("#resultCopy");
  const resultStars = document.querySelector("#resultStars");
  const rewardSeal = document.querySelector("#rewardSeal");
  const pendingResultCues = new Set();
  const resultTime = document.querySelector("#resultTime");
  const resultPenalty = document.querySelector("#resultPenalty");
  const resultHits = document.querySelector("#resultHits");
  const resultScrapes = document.querySelector("#resultScrapes");
  const resultRecord = document.querySelector("#resultRecord");
  const authorRewardButton = document.querySelector("#authorRewardButton");
  const authorRewardStatus = document.querySelector("#authorRewardStatus");
  const authorRewardButtons = [clubRewardButton, authorRewardButton];
  let authorRewardPending = false;
  const nextLevel = document.querySelector("#nextLevel");
  const nextLevelTitle = document.querySelector("#nextLevelTitle");
  const nextLevelCopy = document.querySelector("#nextLevelCopy");
  const nextDifficultyButton = document.querySelector("#nextDifficultyButton");
  const resultStarRule = document.querySelector("#resultStarRule");
  const graduation = document.querySelector("#graduation");
  const graduationKicker = document.querySelector("#graduationKicker");
  const graduationTitle = document.querySelector("#graduationTitle");
  const graduationCopy = document.querySelector("#graduationCopy");
  const startButton = document.querySelector("#startButton");
  const restartButton = document.querySelector("#restartButton");
  const restartButtonLabel = document.querySelector("#restartButtonLabel");
  const changeDifficultyButton = document.querySelector("#changeDifficultyButton");
  const levelSelectButton = document.querySelector("#levelSelectButton");
  const switchLevelOverlay = document.querySelector("#switchLevelOverlay");
  const switchLevelCopy = document.querySelector("#switchLevelCopy");
  const switchLevelConfirm = document.querySelector("#switchLevelConfirm");
  const switchLevelCancel = document.querySelector("#switchLevelCancel");
  const switchLevelClose = document.querySelector("#switchLevelClose");
  let suspendedRun = null;
  const pauseButton = document.querySelector("#pauseButton");
  const pauseOverlay = document.querySelector("#pauseOverlay");
  const drivingHelpOverlay = document.querySelector("#drivingHelpOverlay");
  const drivingHelpButton = document.querySelector("#openDrivingHelp");
  const touchHelpButton = document.querySelector("#touchHelpButton");
  const keyboardHelpButton = document.querySelector("#keyboardHelpButton");
  const pauseCloseButton = document.querySelector("#pauseCloseButton");
  const startCloseButton = document.querySelector("#startCloseButton");
  const rescueCloseButton = document.querySelector("#rescueCloseButton");
  const resultCloseButton = document.querySelector("#resultCloseButton");
  const rotateCloseButton = document.querySelector("#rotateCloseButton");
  const sceneReturn = document.querySelector("#sceneReturn");
  const sceneReturnCopy = document.querySelector("#sceneReturnCopy");
  const sceneReturnButton = document.querySelector("#sceneReturnButton");
  const contactTimeline = document.querySelector("#contactTimeline");
  const contactTimes = ["#contactEarlier", "#contactLater", "#contactInstant"].map(id => document.querySelector(id));
  let reviewPose = null;
  const failureActions = document.querySelector("#failureActions");
  const skipFailureButton = document.querySelector("#skipFailureButton");
  const retryAssessmentButton = document.querySelector("#retryAssessmentButton");
  let dismissedOverlay = null;
  const pauseSummary = document.querySelector("#pauseSummary");
  const continueButton = document.querySelector("#continueButton");
  const pauseRestartButton = document.querySelector("#pauseRestartButton");
  const pauseExitButton = document.querySelector("#pauseExitButton");
  const soundToggle = document.querySelector("#soundToggle");
  const shareXhsButton = document.querySelector("#shareXhsButton");
  const shareXhsLabel = document.querySelector("#shareXhsLabel");
  const shareStatus = document.querySelector("#shareStatus");
  const resultShare = document.querySelector("#resultShare");
  const resultComment = document.querySelector("#resultComment");
  const shareCommentButton = document.querySelector("#shareCommentButton");
  const shareCommentStatus = document.querySelector("#shareCommentStatus");
  let lastShareDataUrl = "";
  let shareBusy = false;
  let commentSharePending = null;
  const NOTE_PUBLISH_MAX_WAIT = 180000;
  const NOTE_PUBLISH_RETURN_WAIT = 15000;
  const rotateOverlay = document.querySelector("#rotateOverlay");
  const guideTip = document.querySelector("#guideTip");
  const guideStepBadge = document.querySelector("#guideStepBadge");
  const guideText = document.querySelector("#guideText");
  const guideSkip = document.querySelector("#guideSkip");
  const leftThumbHint = document.querySelector("#leftThumbHint");
  const rightThumbHint = document.querySelector("#rightThumbHint");
  // Learn each hand independently for this page visit; retries do not re-teach it.
  const controlHintSeen = { steer: false, pedals: false };
  const resultBeat = document.querySelector("#resultBeat");

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const normalizeAngle = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
  const angleDistance = (a, b) => Math.abs(normalizeAngle(a - b));

  const SPEED_TO_KMH = 0.18;
  // 低于这个速度换算后显示为 0 km/h，让停稳判定和仪表读数一致
  const STOP_SPEED = 2.7;
  const STABLE_TIME = 0.65;
  const PLAYER_MARKER_DELAY = 3;
  const ASSESSMENT_IMPACT = .58;
  const ASSESSMENT_VERDICT_START = 2.10;
  const ASSESSMENT_VERDICT_SETTLE = .20;
  const ASSESSMENT_RESULT_DELAY = 3;
  const ASSESSMENT_DURATION = ASSESSMENT_VERDICT_START + ASSESSMENT_VERDICT_SETTLE + ASSESSMENT_RESULT_DELAY;
  const PARKING_HELP_DURATION = 5;
  const PARKING_HELP_HIGHLIGHT_DURATION = 2.5;
  const ALIGN_TOLERANCE = 10 * Math.PI / 180;
  const FIRST_TURN_BEFORE_LINE = 8;
  const FIRST_TURN_PAST_LINE = 16;
  const IMPACT_PENALTY = 2;
  const STORE_KEY = "parking-game.records.v1";
  const SOUND_KEY = "parking-game.sound.v1";
  const INTRO_KEY = "parking-game.intro.v1";
  const CHALLENGES = window.ParkingChallenges;
  const VEHICLES = CHALLENGES.vehicles;
  const LEVELS = CHALLENGES.levels;
  const PROGRESS_KEY = "parking-game.campaign.v3";
  const LEGACY_PROGRESS_KEY = "parking-game.campaign.v2";
  const FREE_KEY = "parking-game.free.v2";
  const CHALLENGE_SETUP_KEY = "parking-game.challenge-setup.v1";
  const ALL_LEVELS_OPEN = true;
  const GROWTH_KEY = "parking-game.growth.v1";
  let growth = cleanGrowth(readData(GROWTH_KEY, {}));
  let growthReady = false;
  let followChecking = false;
  let followSupported = false;
  let followStatus = -1;
  let followBusy = false;
  let followRefresh = null;
  let resultGiftCheck = 0;
  const rescueOverlay = document.querySelector("#rescueOverlay");
  const rescueAction = document.querySelector("#rescueAction");
  const rescueDecline = document.querySelector("#rescueDecline");
  const rescueCopy = document.querySelector("#rescueCopy");
  const rescueStatus = document.querySelector("#rescueStatus");
  const resultRescueButton = document.querySelector("#resultRescueButton");
  // Painted-body frames exclude mirrors and tires; every sprite draws uniformly.
  const VEHICLE_ART = {
    car: { src: "./assets/vehicles/mirror-car.png", body: {"x": 1.948003, "y": 23.863031, "width": 764.103995, "height": 365.250476}, tires: { axles: [192, 604], top: 16, bottom: 397, width: 18 }, image: null },
    carPanda: { src: "./assets/vehicles/panda-car-cream.png", body: { x: 4, y: 24, width: 761, height: 363 }, tires: { axles: [190, 607], top: 16, bottom: 396, width: 18 }, image: null },
    carChampion: { src: "./assets/vehicles/champion-car-black-gold.webp", body: { x: 4, y: 26, width: 761, height: 336 }, tires: { axles: [197, 613], top: 16, bottom: 372, width: 18 }, image: null },
    van: { src: "./critical/seam-van.png", body: { x: 3, y: 20, width: 507, height: 195 }, tires: { axles: [123, 379], top: 12, bottom: 222, width: 14 }, image: null },
    truck: { src: "./critical/mirror-truck.png", body: { x: 7, y: 23, width: 755, height: 218 }, tires: { axles: [106, 311, 518], top: 16, bottom: 248, width: 20 }, image: null },
  };
  const BRAKE_SKID_SPEED_RATIO = 0.70;
  const RING_VISIBLE_PROGRESS = 0.02;
  const MAX_SKID_SAMPLES = 480;
  // Local effect sprites; ratios describe the trimmed transparent images.
  const ASSESSMENT_ART = {
    weight: { src: "./assets/effects/iron-weight.png", ratio: 226 / 256, image: null },
    car: { src: "./assets/effects/flat-car.png", ratio: 169 / 256, image: null },
    van: { src: "./assets/effects/flat-van.png", ratio: 158 / 384, image: null },
    truck: { src: "./assets/effects/flat-truck.png", ratio: 169 / 512, image: null },
  };
  function loadSprite(art) {
    if (art && !art.image && typeof Image !== "undefined") {
      art.image = new Image();
      art.image.src = art.src;
    }
  }

  function loadPanelImages(selector) {
    document.querySelectorAll(selector + " img[data-src]").forEach(function (image) {
      image.src = image.dataset.src;
      image.removeAttribute("data-src");
    });
  }
  const CAR_PAINTS = [
    { art: "carBlue", color: "#658fc0", file: "blue", src: "./assets/vehicles/mirror-car-blue.png" },
    { art: "carSage", color: "#91a77c", file: "sage", src: "./assets/vehicles/mirror-car-sage.png" },
    { art: "carCream", color: "#e8cf86", file: "cream", src: "./assets/vehicles/mirror-car-cream.png" },
    { art: "carLavender", color: "#a58cbb", file: "lavender", src: "./assets/vehicles/mirror-car-lavender.png" },
  ];
  const NEIGHBOR_PAINTS = {
    car: CAR_PAINTS,
    van: [
      {"art": "vanBlue", "color": "#658fc0", "src": "./assets/vehicles/seam-van-blue.png"},
      {"art": "vanSage", "color": "#91a77c", "src": "./assets/vehicles/seam-van-sage.png"},
      {"art": "vanLavender", "color": "#a58cbb", "src": "./assets/vehicles/seam-van-lavender.png"},
    ],
    truck: [
      {"art": "truckCoral", "color": "#d66b56", "src": "./assets/vehicles/mirror-truck-coral.png"},
      {"art": "truckSage", "color": "#91a77c", "src": "./assets/vehicles/mirror-truck-sage.png"},
      {"art": "truckOchre", "color": "#d6ae55", "src": "./assets/vehicles/mirror-truck-ochre.png"},
    ],
  };
  Object.keys(NEIGHBOR_PAINTS).forEach(function (type) {
    NEIGHBOR_PAINTS[type].forEach(function (paint) {
      VEHICLE_ART[paint.art] = { src: paint.src,
        body: VEHICLE_ART[type].body, image: null };
    });
  });
  const journeyButtons = [...document.querySelectorAll("[data-journey]")];
  const vehicleButtons = [...document.querySelectorAll("[data-vehicle]")];
  const campaignPanel = document.querySelector("#campaignPanel");
  const freePanel = document.querySelector("#freePanel");
  const chapterPicker = document.querySelector("#chapterPicker");
  const levelList = document.querySelector("#levelList");
  const levelDetail = document.querySelector("#levelDetail");
  const campaignProgress = document.querySelector("#campaignProgress");
  const vehicleNote = document.querySelector("#vehicleNote");
  let progress = cleanProgress(readData(PROGRESS_KEY, {}));
  mergeRecordSets(progress, migrateLegacyProgress(readData(LEGACY_PROGRESS_KEY, {})));
  let freeRecords = cleanFreeRecords(readData(FREE_KEY, {}));
  let selectedChapter = 0;
  let platformStorage = false;
  let storageQueue = Promise.resolve();
  const loadedStorageKeys = new Set();
  const loadingStorageKeys = new Map();
  const changedStorageKeys = new Set();
  const pendingStorage = new Map();
  const migrationConflicts = new Map();
  const MIGRATION_KEY = "parking-game.browser-migration.v1";
  let migrationCheck = null;
  let initialReadsComplete = false;
  const DIFF_ORDER = ["easy", "hard", "hell"];
  const RANK_BOARDS = { car: 1, van: 2, truck: 3, overall: 4 };
  const RANK_VEHICLES = ["car", "van", "truck"];
  let overallScoreQueue = Promise.resolve();
  const RANK_COLLECTION = "challenge_bests_v2";
  const rankCache = new Map();
  const leaderboardOverlay = document.querySelector("#leaderboardOverlay");
  const courseRulesOverlay = document.querySelector("#courseRulesOverlay");
  const courseRulesButton = document.querySelector("#setupRules");
  const challengeRulesOverlay = document.querySelector("#challengeRulesOverlay");
  const challengeRulesButton = document.querySelector("#challengeRulesButton");
  let activeRulesOverlay = null;
  const rankPodium = document.querySelector("#rankPodium");
  const rankScroll = document.querySelector("#rankScroll");
  const rankList = document.querySelector("#rankList");
  const rankStatus = document.querySelector("#rankStatus");
  const rankMine = document.querySelector("#rankMine");
  const rankRefresh = document.querySelector("#rankRefresh");
  const rankDetails = document.querySelector("#rankDetails");
  const rankDetailsToggle = document.querySelector("#rankDetailsToggle");
  const CHALLENGE_CAP = { easy: 60, hard: 80, hell: 100 };
  let homeRankView = null;
  let homeRankRequest = 0;
  let hasOverallRank = false;
  let homeChaseScores = null;
  let setupChaseGoal = null;
  const chaseButton = document.querySelector("#chaseRank");
  const homeNextChallenge = document.querySelector("#homeNextChallenge");
  const ranking = { vehicle: "car", period: "all", view: "public", sequence: 0, rows: [], denied: false, origin: null, focus: null, pending: null };

  const MODES = {
    reverse: {
      key: "reverse",
      label: "倒车入库",
      short: "入库",
      summary: "路肩上方车位",
      hint: "倒进黄色车位，再把车停稳",
      slots: {
        easy: { length: 44, width: 34 },
        hard: { length: 28, width: 22 },
        hell: { length: 10, width: 10 },
      },
    },
    parallel: {
      key: "parallel",
      label: "侧方停车",
      short: "侧方",
      summary: "沿路边侧方停入",
      hint: "倒进路边黄框，再停稳",
      slots: {
        easy: { length: 58, width: 34 },
        hard: { length: 38, width: 22 },
        hell: { length: 16, width: 10 },
      },
    },
  };
  const MODE_ORDER = ["reverse", "parallel"];

  const DIFFICULTIES = {
    easy: { key: "easy", label: "简单", time: 100, obstacles: 1, neighbors: 0, alignDegrees: 16, stableTime: 0.45, impactPenalty: 1, next: "hard", summary: "宽车位 · 无邻车", detail: "宽位练手" },
    hard: { key: "hard", label: "困难", time: 60, obstacles: 3, neighbors: 1, alignDegrees: 9, stableTime: 0.7, impactPenalty: 3, next: "hell", summary: "标准车位 · 邻车挡位", detail: "借位绕障" },
    hell: { key: "hell", label: "地狱", time: 18, obstacles: 5, neighbors: 2, alignDegrees: 2, stableTime: 1.5, impactPenalty: 0, failOnContact: true, next: null, summary: "极窄夹位 · 一碰即败", detail: "一碰即败" },
  };
  const CAMPAIGN_PARKING_RULES = { alignDegrees: 10, stableTime: STABLE_TIME, impactPenalty: IMPACT_PENALTY };
  function parkingRules() { return currentLevel() ? CAMPAIGN_PARKING_RULES : DIFFICULTIES[game.difficulty]; }
  let challengePreference = cleanChallengePreference(readData(CHALLENGE_SETUP_KEY, null));

  let W = 390;
  let H = 844;
  let dpr = 1;
  let lastFrame = performance.now();
  const markerMotionPreference = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let toastTimer = 0;
  let audioCtx = null;
  let audioResumePending = null;
  let audioPrimed = false;
  let audioUnlockSource = null;
  let contactNoise = null;
  let contactBus = null;
  let soundEnabled = readSoundPref();
  let engineOsc = null;
  let engineGain = null;
  let tankOsc = null;
  let tankGain = null;
  let engineActive = false;
  const ENGINE_AUDIBLE_SPEED_RATIO = 0.98;
  const ENGINE_MAX_GAIN = 0.004;
  const HINT_SOUND_GAIN = 0.28;
  let tankActive = false;
  let engineToneAt = 0;
  let tankToneAt = 0;
  let lastCountdownSecond = null;
  let orientationBlocked = false;

  let keyboardDriving = false;
  const heldSteerKeys = { ArrowLeft: false, ArrowRight: false };

  const input = {
    steer: 0,
    steerTarget: 0,
    gas: false,
    brake: false,
    steerPointer: null,
    steerPointerAngle: null,
    steerDragDegrees: 0,
    steerReturnRate: 0,
  };

  // 松手回正：角速度先加速爬升，进入 EASE_SPAN 后按 sqrt 收敛，做到匀减速停在中位
  const STEER_RETURN_MAX_RATE = 1.3;
  const STEER_RETURN_ACCEL = 3;
  const STEER_RETURN_EASE_SPAN = 0.3;
  const STEER_OUTWARD_RESISTANCE = 0.4;

  const game = {
    state: "ready",
    journey: "campaign",
    levelId: Math.min(LEVELS.length, unlockedLevel()),
    vehicle: "car",
    stage: "park",
    reverseEntered: false,
    mode: "reverse",
    difficulty: "easy",
    map: null,
    layout: null,
    timeLimit: DIFFICULTIES.easy.time,
    timeLeft: DIFFICULTIES.easy.time,
    elapsed: 0,
    parkingHelp: { shown: false, timeLeft: 0, highlightLeft: 0, message: "", stage: "" },
    correctionWait: 0,
    correction: null,
    bonusTime: 0,
    rescueUsed: false,
    rescueSnapshot: null,
    resumeCountdown: 0,
    resultRecorded: false,
    rankSubmission: null,
    penalty: 0,
    hits: 0,
    scrapes: 0,
    stableTime: 0,
    skidCueCooldown: 0,
    ringCueCooldown: 0,
    collisionCooldown: 0,
    scrapeCooldown: 0,
    penaltyGrace: 0,
    flash: 0,
    car: { x: 0, y: 0, angle: 0, speed: 0, destroyed: false, wreck: null },
    tank: { x: 0, y: 0, crushedCar: false, crushedScene: false, endTimer: 0, smokeTimer: 0 },
    particles: [],
    contactFx: { life: 0, duration: 0.38, x: 0, y: 0, nx: 0, ny: 0, strength: 0, scrape: false },
    recoil: { vx: 0, vy: 0 },
    skidMarks: [],
    driveDirection: -1,
    park: { inside: false, aligned: false, stopped: false, wrongDirection: false, outsideCorners: 0 },
    wrongDirectionWarned: false,
    firstBayReached: false,
    rearEntryHintUntil: null,
    lastRun: null,
    guide: { active: false, step: 0, holdTimer: 0, firstDrive: "", earlyRelease: "ready" },
    contactHistory: [],
    successFx: 0,
    failureFx: null,
    playerMarker: { introLeft: PLAYER_MARKER_DELAY, idleTime: 0, bobTime: 0 },
  };

  function clientVersion(options) {
    const build = options && options.miniToolEnv && options.miniToolEnv.buildVersion;
    if ((typeof build !== "number" && typeof build !== "string") || !/^[1-9]\d{6,}$/.test(String(build))) return 0;
    return Number.isSafeInteger(Number(build)) ? Math.floor(Number(build) / 1000) : 0;
  }
  function supportsLegacyStorage() {
    return platformVersion > 0 && platformVersion < 9460 && Boolean(xhsMiniTool());
  }
  function readBrowserSave(key) {
    const raw = window.localStorage.getItem(key);
    return raw === null ? null : parseSave(key, raw);
  }
  function readData(key, fallback) {
    if (!supportsLegacyStorage()) return fallback;
    try { const value = JSON.parse(window.localStorage.getItem(key)); return value === null ? fallback : value; } catch (_) { return fallback; }
  }
  function cleanChallengePreference(value) {
    value = value && typeof value === "object" ? value : {};
    return { vehicle: Object.keys(VEHICLES).indexOf(value.vehicle) >= 0 ? value.vehicle : "car", mode: MODE_ORDER.indexOf(value.mode) >= 0 ? value.mode : "reverse", difficulty: DIFF_ORDER.indexOf(value.difficulty) >= 0 ? value.difficulty : "easy" };
  }
  function applyChallengePreference() { Object.assign(game, challengePreference); }
  function rememberChallengePreference() {
    if (game.journey !== "free") return;
    challengePreference = cleanChallengePreference(game);
    saveData(CHALLENGE_SETUP_KEY, challengePreference);
  }
  function validEntry(entry) {
    return entry && typeof entry === "object" && Number.isFinite(entry.clears) && entry.clears >= 0 && Number.isFinite(entry.bestStars) && entry.bestStars >= 0 && entry.bestStars <= 3 && (entry.bestTime === null || Number.isFinite(entry.bestTime));
  }
  function validClear(run) {
    return run && Number.isFinite(run.at) && run.at > 0 && Number.isFinite(run.netTime) && run.netTime >= 0 &&
      Number.isInteger(run.hits) && run.hits >= 0 && Number.isInteger(run.scrapes) && run.scrapes >= 0;
  }
  function cleanProgress(value) {
    const clean = {};
    LEVELS.forEach(function (level) { if (value && validEntry(value[level.id])) clean[level.id] = value[level.id]; });
    return clean;
  }
  function migrateLegacyProgress(value) {
    const migrated = {};
    LEVELS.forEach(function (level) {
      if (value && validEntry(value[level.legacyId])) migrated[level.id] = Object.assign({}, value[level.legacyId]);
    });
    return migrated;
  }
  function cleanFreeRecords(value) {
    const clean = {};
    Object.keys(value || {}).forEach(function (key) {
      const parts = key.split(":");
      if (VEHICLES[parts[0]] && ["reverse", "parallel"].includes(parts[1]) && ["easy", "hard", "hell"].includes(parts[2]) && validEntry(value[key])) clean[key] = value[key];
    });
    return clean;
  }
  function unlockedLevel() {
    let id = 1;
    while (id < LEVELS.length && progress[id] && progress[id].clears > 0) id += 1;
    return id;
  }
  function canPlayLevel(id) {
    return Number.isInteger(id) && id >= 1 && id <= LEVELS.length &&
      (ALL_LEVELS_OPEN || id <= unlockedLevel());
  }
  function nextPlayableLevel(id) {
    const pending = LEVELS.filter(level => canPlayLevel(level.id) && (!progress[level.id] || !progress[level.id].clears));
    return pending.find(level => level.id > id) || pending[0] || null;
  }
  function currentLevel() { return game.journey === "campaign" ? LEVELS[game.levelId - 1] : null; }
  function challengeTimeLimit(vehicle, difficulty) {
    const multiplier = vehicle === "truck" ? 1.8 : vehicle === "van" ? 1.35 : 1;
    return Math.round(DIFFICULTIES[difficulty].time * multiplier);
  }
  function currentRules() {
    const mission = currentLevel();
    const time = challengeTimeLimit(game.vehicle, game.difficulty);
    return Object.assign({}, mission || { starTime: Math.round(time * 0.48) }, { time: mission ? mission.time : time });
  }
  function challengeLabel(run) {
    const mission = run.levelId ? LEVELS[run.levelId - 1] : null;
    return mission ? String(mission.id).padStart(2, "0") + " " + mission.title : VEHICLES[run.vehicle || "car"].label + " · " + MODES[run.mode].label + " · " + DIFFICULTIES[run.difficulty].label;
  }
  function mergeRecordSets(current, other) {
    Object.keys(other).forEach(function (id) {
      const old = current[id]; const next = other[id];
      if (!old) current[id] = next;
      else {
        current[id] = Object.assign({}, old, { clears: Math.max(old.clears, next.clears), plays: Math.max(old.plays || 0, next.plays || 0), bestStars: Math.max(old.bestStars, next.bestStars), bestTime: old.bestTime === null ? next.bestTime : next.bestTime === null ? old.bestTime : Math.min(old.bestTime, next.bestTime) });
        if (Number.isFinite(next.bestScore)) current[id].bestScore = Math.max(Number.isFinite(old.bestScore) ? old.bestScore : 0, next.bestScore);
        if (validClear(next.lastClear) && (!validClear(old.lastClear) || next.lastClear.at > old.lastClear.at)) current[id].lastClear = next.lastClear;
      }
    });
  }
  function mergeNativeStorage(key, remote) {
    if (key === GROWTH_KEY) {
      const saved = cleanGrowth(remote);
      const current = dailyGrowth();
      current.unlocked = current.unlocked || saved.unlocked;
      current.used = current.used || saved.used;
      current.offered = current.offered || saved.offered;
    } else if (key === SKIN_HINT_KEY) {
      skinHintSeen = skinHintSeen || remote === true;
      renderSkinHint();
    } else if (key === SKIN_KEY && remote) {
      const saved = cleanSkins(remote);
      const selected = changedStorageKeys.has(key) ? skins.selected : saved.selected;
      skins = cleanSkins({ championUnlocked: skins.championUnlocked || saved.championUnlocked, selected: selected });
      renderSkins();
    } else if (key === LEGACY_PROGRESS_KEY) mergeRecordSets(progress, migrateLegacyProgress(remote));
    else if (key === PROGRESS_KEY) mergeRecordSets(progress, cleanProgress(remote));
    else if (key === FREE_KEY) mergeRecordSets(freeRecords, cleanFreeRecords(remote));
    else if (key === CHALLENGE_SETUP_KEY && remote && !changedStorageKeys.has(key)) {
      challengePreference = cleanChallengePreference(remote);
      if (game.journey === "free" && game.state === "ready") { applyChallengePreference(); resetGame(false); }
    }
    else if (key === STORE_KEY && remote) mergeRecordSets(records, cleanRecords(remote));
    else if (key === SOUND_KEY && remote !== null && !changedStorageKeys.has(key)) { soundEnabled = remote !== 0 && remote !== "0" && remote !== false; syncSoundToggle(); }
    else if (key === INTRO_KEY && (remote === true || remote === 1 || remote === "1")) nativeIntroSeen = true;
  }
  function currentStorageValue(key, fallback) {
    if (key === PROGRESS_KEY) return progress;
    if (key === FREE_KEY) return freeRecords;
    if (key === CHALLENGE_SETUP_KEY) return challengePreference;
    if (key === GROWTH_KEY) return dailyGrowth();
    if (key === SKIN_KEY) return skins;
    if (key === SKIN_HINT_KEY) return skinHintSeen;
    if (key === STORE_KEY) return records;
    if (key === INTRO_KEY) return nativeIntroSeen ? "1" : "0";
    if (key === SOUND_KEY) return soundEnabled ? "1" : "0";
    return fallback;
  }
  async function readNativeSave(key) {
    const res = await withTimeout(callMiniTool("getStorage", { key: key }), 4000);
    if (res && (res.data === null || res.data === "")) return null;
    if (!res || typeof res.data !== "string") throw new Error("invalid storage response");
    return parseSave(key, res.data);
  }
  function parseSave(key, raw) {
    const value = JSON.parse(raw);
    if (key === MIGRATION_KEY || key === SKIN_HINT_KEY) {
      if (typeof value === "boolean") return value;
    } else if (key.startsWith(MIGRATION_KEY + ".")) {
      if (value === true || (value && typeof value.expected === "string")) return value;
    } else if (key === INTRO_KEY || key === SOUND_KEY) {
      if ([false, true, 0, 1, "0", "1"].includes(value)) return value;
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      if (![LEGACY_PROGRESS_KEY, PROGRESS_KEY, FREE_KEY, STORE_KEY].includes(key) ||
          Object.keys(value).every(id => validEntry(value[id]))) return value;
    }
    throw new Error("invalid saved value");
  }
  function browserMigrationDone() {
    if (!migrationCheck) {
      migrationCheck = readNativeSave(MIGRATION_KEY).then(value => value === true).catch(function (error) {
        migrationCheck = null;
        throw error;
      });
    }
    return migrationCheck;
  }
  async function writeNativeSave(key, data) {
    const result = await withTimeout(callMiniTool("setStorage", { key: key, data: data }), 4000);
    if (!result || result.errMsg !== "setStorage:ok") throw new Error("storage write was not confirmed");
  }
  async function writeAndVerifyMigration(key, value) {
    const data = JSON.stringify(value);
    await writeNativeSave(key, data);
    if (JSON.stringify(await readNativeSave(key)) !== data) throw new Error("migration verification failed");
  }
  async function finishBrowserMigration() {
    if (!initialReadsComplete || migrationConflicts.size || await browserMigrationDone()) return;
    await writeAndVerifyMigration(MIGRATION_KEY, true);
    migrationCheck = Promise.resolve(true);
  }
  async function legacySave(key, includeBrowser) {
    const legacy = includeBrowser ? readBrowserSave(key) : null;
    if (key === PROGRESS_KEY) {
      let old = await readNativeSave(LEGACY_PROGRESS_KEY);
      if (old === null && includeBrowser) old = readBrowserSave(LEGACY_PROGRESS_KEY);
      if (old === null && legacy === null) return null;
      const merged = cleanProgress(legacy);
      mergeRecordSets(merged, migrateLegacyProgress(old));
      return merged;
    }
    if (legacy === null) return null;
    if (key === FREE_KEY) return cleanFreeRecords(legacy);
    if (key === STORE_KEY) return cleanRecords(legacy);
    if (key === SKIN_KEY) return cleanSkins(legacy);
    if (key === GROWTH_KEY) return cleanGrowth(legacy);
    if (key === CHALLENGE_SETUP_KEY) return cleanChallengePreference(legacy);
    return legacy;
  }
  async function restoreNativeSave(key) {
    const remote = await readNativeSave(key);
    const browserDone = await browserMigrationDone();
    const journalKey = MIGRATION_KEY + "." + key;
    const journal = browserDone ? true : await readNativeSave(journalKey);
    const pending = journal && journal !== true;
    if (remote !== null && !pending) { mergeNativeStorage(key, remote); return; }

    // Stage historical data separately so a conflicting native preference or score remains authoritative.
    const candidate = pending ? parseSave(key, journal.expected) : await legacySave(key, !journal);
    if (candidate === null) return;
    const expected = JSON.stringify(candidate);
    if (!browserDone && !pending) await writeAndVerifyMigration(journalKey, {expected:expected});
    const latest = await readNativeSave(key);
    const actual = JSON.stringify(latest);
    if (latest !== null && actual !== expected) {
      // A single unexpected response does not prove the write settled. Adopt only a stable native value.
      if (JSON.stringify(await readNativeSave(key)) !== actual) throw new Error("unstable migration read");
      mergeNativeStorage(key, latest);
      migrationConflicts.set(key, actual);
      return;
    }
    if (latest === null) {
      if (remote !== null) throw new Error("native save disappeared");
      await writeAndVerifyMigration(key, candidate);
    }
    mergeNativeStorage(key, candidate);
    if (!browserDone) await writeNativeSave(journalKey, "true");
  }
  function loadNativeStorageKey(key) {
    if (loadedStorageKeys.has(key)) return Promise.resolve(null);
    if (loadingStorageKeys.has(key)) return loadingStorageKeys.get(key);
    const request = restoreNativeSave(key).then(function () {
      loadedStorageKeys.add(key);
      loadingStorageKeys.delete(key);
    }).catch(function (err) {
      loadingStorageKeys.delete(key);
      throw err;
    });
    loadingStorageKeys.set(key, request);
    return request;
  }
  function saveData(key, value) {
    changedStorageKeys.add(key);
    if (platformStorage) {
      storageQueue = storageQueue.then(async function () {
        // Never replace an unread native record with an incomplete in-memory copy.
        // A failed read is retried on the next save; other keys remain independent.
        if (!loadedStorageKeys.has(key)) await loadNativeStorageKey(key);
        const current = currentStorageValue(key, value);
        if (migrationConflicts.has(key)) {
          // A real subsequent user change, verified against Storage, supersedes the abandoned import.
          if (JSON.stringify(current) === migrationConflicts.get(key)) return;
          await writeAndVerifyMigration(key, current);
          await writeNativeSave(MIGRATION_KEY + "." + key, "true");
          migrationConflicts.delete(key);
          await finishBrowserMigration();
        } else await writeNativeSave(key, JSON.stringify(current));
      }).catch(function () { showToast("进度暂未保存，本次仍可继续游玩", 2); });
    } else if (supportsLegacyStorage()) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (_) { showToast("进度暂未保存，本次仍可继续游玩", 2); }
    } else if (!growthReady) pendingStorage.set(key, value);
    else showToast("进度暂未保存，本次仍可继续游玩", 2);
  }
  async function initializeStorage() {
    const api = xhsMiniTool();
    try {
      const asyncVersion = !platformVersion && api && typeof api.getLaunchOptions === "function";
      if (asyncVersion) platformVersion = clientVersion(await withTimeout(callMiniTool("getLaunchOptions", {}), 4000));
      const rewardAvailable = authorRewardAvailable();
      clubRewardButton.hidden = !rewardAvailable;
      gameEl.classList.toggle("has-author-reward", rewardAvailable);
      platformStorage = platformVersion >= 9460 && api && typeof api.getStorage === "function" && typeof api.setStorage === "function";
      const keys = [GROWTH_KEY, PROGRESS_KEY, FREE_KEY, STORE_KEY, SOUND_KEY, INTRO_KEY, CHALLENGE_SETUP_KEY, SKIN_KEY, SKIN_HINT_KEY];
      if (platformStorage) {
        const restored = await Promise.all(keys.map(async function (key) {
          try { await loadNativeStorageKey(key); return true; }
          catch (_) { return false; }
        }));
        initialReadsComplete = !restored.includes(false);
        if (!initialReadsComplete) showToast("进度读取暂不可用，可继续游玩", 2);
        else await finishBrowserMigration();
      } else if (asyncVersion && supportsLegacyStorage()) {
        mergeNativeStorage(LEGACY_PROGRESS_KEY, readData(LEGACY_PROGRESS_KEY, null));
        keys.forEach(key => mergeNativeStorage(key, readData(key, null)));
      }
    } catch (_) { showToast("进度读取暂不可用，可继续游玩", 2); }
    refreshWindowInfo();
    growthReady = true;
    pendingStorage.forEach((value, key) => saveData(key, currentStorageValue(key, value)));
    pendingStorage.clear();
    syncHomeRank();
    if (leaderboardOverlay.classList.contains("is-visible") && (ranking.view === "personal" || !rankAvailable())) loadLeaderboard();
    await refreshFollowStatus();
    if (resultOverlay.classList.contains("is-visible")) refreshResultSkinGift();
    if (game.state === "ready") syncSetupUi();
    renderGrowthActions();
    renderSkins();
  }
  let nativeIntroSeen = false;
  function feedback(type) {
    if (xhsCan("vibrateShort")) callMiniTool("vibrateShort", { type: type || "medium" }).catch(function () {});
  }

  /* ---------------- 小轿车皮肤 ---------------- */
  function cleanSkins(value) {
    value = value && typeof value === "object" ? value : {};
    const championUnlocked = value.championUnlocked === true;
    const selected = value.selected === "panda" || (championUnlocked && value.selected === "champion") ? value.selected : "classic";
    return { championUnlocked: championUnlocked, selected: selected };
  }
  function playerVehicleArt() {
    return game.vehicle === "car" ? CAR_SKINS[skins.selected].art : game.vehicle;
  }
  function playerVehicleColor() {
    return (game.vehicle === "car" && CAR_SKINS[skins.selected].color) || VEHICLES[game.vehicle].color;
  }
  function renderSkinHint() {
    const visible = growthReady && !skinHintSeen && !canShowGarageGift();
    document.querySelector("#skinFirstHint").hidden = !visible;
  }
  function renderSkins() {
    if (skinOverlay.classList.contains("is-visible")) loadPanelImages("#skinOverlay");
    renderSkinHint();
    renderSkinGift();
    const offer = canOfferSkinGift();
    const showGarageGift = canShowGarageGift();
    document.querySelector("#garageGiftHint").hidden = !showGarageGift;
    viewGift.hidden = !offer;
    if (!offer) resultSkinGift.hidden = true;
    const current = CAR_SKINS[skins.selected];
    const locked = !skins.championUnlocked;
    document.querySelector("#skinCollection").textContent = "已收集 " + (locked ? 2 : 3) + " / 3 款";
    document.querySelector("#currentSkinPreview").src = VEHICLE_ART[current.art].src;
    openSkinsButton.setAttribute("aria-label", "我的车库，当前皮肤：" + current.name + (showGarageGift ? "，可查看关注礼" : ""));
    Object.keys(CAR_SKINS).forEach(function (id) {
      const skin = CAR_SKINS[id];
      const equipped = id === skins.selected;
      skin.card.classList.toggle("is-equipped", equipped);
      skin.button.setAttribute("aria-pressed", String(equipped));
      skin.button.disabled = followBusy;
      skin.button.textContent = equipped ? "使用中" : "使用";
    });
    if (locked) {
      const button = CAR_SKINS.champion.button;
      button.disabled = followBusy || !growthReady || followChecking || !followSupported;
      button.textContent = followBusy ? "正在领取…" : !growthReady || followChecking ? "确认中…" : !followSupported ? "暂不可领取" : followStatus === -1 ? "重新确认" : followStatus === 1 || followStatus === 2 ? "领取并使用" : "核验领取";
    }
    document.querySelector("#garageFollowCue").hidden = !locked || !canShowGarageGift() || followChecking || followStatus === 1 || followStatus === 2;
    document.querySelector("#championSkinNote").textContent = !locked ? "已拥有，随时换上" :
      followStatus === 1 || followStatus === 2 ? "可以直接领取并换上。" : !followSupported ? "可在右上角「更多」关注作者。当前环境暂时无法核验领取。" : "点右上角「更多」关注作者，再回来核验领取。";
    document.querySelector("#skinStatus").textContent = skinMessage || (!growthReady ? "正在读取你的小车…" : locked && !followSupported ? "当前环境无法核验关注状态。" : locked && followChecking ? "正在确认关注状态…" : locked && followStatus === -1 ? "关注状态暂未确认，可点击重新确认。" : game.vehicle !== "car" ? "当前是大车关卡，皮肤将在驾驶小轿车时使用。" : "选择喜欢的小车，出发吧。");
  }
  async function openSkins() {
    if (game.state !== "ready" || !startOverlay.classList.contains("is-visible") || shareBusy || followBusy) return;
    skinMessage = "";
    startOverlay.classList.remove("is-visible");
    skinOverlay.classList.add("is-visible");
    skinOverlay.setAttribute("aria-hidden", "false");
    if (!skinHintSeen) {
      skinHintSeen = true;
      saveData(SKIN_HINT_KEY, true);
    }
    renderSkins();
    focusRevealedOverlay(skinOverlay, document.querySelector("#closeSkins"));
    await refreshFollowStatus();
  }
  function closeSkins() {
    if (followBusy || !skinOverlay.classList.contains("is-visible")) return;
    skinOverlay.classList.remove("is-visible");
    skinOverlay.setAttribute("aria-hidden", "true");
    startOverlay.classList.add("is-visible");
    focusRevealedOverlay(startOverlay, openSkinsButton);
  }
  function equipSkin(id) {
    if (followBusy || !Object.prototype.hasOwnProperty.call(CAR_SKINS, id) || (id === "champion" && !skins.championUnlocked)) return;
    skins.selected = id;
    saveData(SKIN_KEY, skins);
    skinMessage = "已换上" + CAR_SKINS[id].name + (game.vehicle !== "car" ? "，驾驶小轿车时生效。" : "，准备出发！");
    renderSkins();
    if (game.state === "ready") syncSetupUi();
    closeSkins();
  }
  async function claimChampionSkin() {
    const fromGift = skinGiftOverlay.classList.contains("is-visible");
    if (skins.championUnlocked && !fromGift) { equipSkin("champion"); return; }
    if (followBusy || followChecking || !growthReady || !followSupported) return;
    skinMessage = "";
    followBusy = true;
    renderSkins();
    try {
      await refreshFollowStatus(true);
      if (skinGiftOrigin === resultOverlay && followStatus !== 0) {
        ++resultGiftCheck;
        resultSkinGift.hidden = true;
      }
      if (followStatus === 1 || followStatus === 2) {
        skins.championUnlocked = true;
        skins.selected = "champion";
        saveData(SKIN_KEY, skins);
        if (!growth.unlocked) {
          growth.unlocked = true;
          persistGrowth();
        }
        await storageQueue;
        skinMessage = "黑金冠军已领取并换上，出发吧！";
      } else skinMessage = followStatus === 0 ? "请先在右上角“更多”关注作者，再回来核验。" : "暂时无法确认关注状态，请稍后重试。";
    } catch (err) {
      skinMessage = "领取暂未完成，请稍后重试。";
    } finally {
      followBusy = false;
      renderSkins();
      if (game.state === "ready") syncSetupUi();
      if (fromGift) {
        if (skins.championUnlocked && (followStatus === 1 || followStatus === 2)) dismissSkinGift();
        else if (skinGiftOverlay.classList.contains("is-visible")) focusRevealedOverlay(skinGiftOverlay, document.querySelector("#claimSkinGift"));
      }
      if (!fromGift && skinOverlay.classList.contains("is-visible")) {
        if (skins.championUnlocked) closeSkins();
        else focusRevealedOverlay(skinOverlay, CAR_SKINS.champion.button);
      }
    }
  }

  function renderSkinGift() {
    const eligible = followStatus === 1 || followStatus === 2;
    document.querySelector("#giftFollowCue").hidden = followChecking || eligible;
    document.querySelector("#skinGiftCopy").textContent = eligible ? "可以直接领取，领取后自动换上黑金冠军。" : "点右上角「更多」，在作者旁点「关注」，再回到这里核验领取。";
    skinGiftClose.disabled = followBusy;
    document.querySelector("#claimSkinGift").disabled = !growthReady || !followSupported || followBusy || followChecking;
    document.querySelector("#claimSkinGiftLabel").textContent = followBusy ? "正在领取…" : eligible ? "领取并使用" : "核验并领取";
    document.querySelector("#skinGiftStatus").textContent = skinMessage || (!followSupported ? "当前客户端暂时无法核验，可关闭后继续停车。" : followChecking ? "正在确认关注状态…" : eligible ? "" : "已经关注？点下方核验领取。");
  }
  function canShowGarageGift() {
    return growthReady && !skins.championUnlocked && loadedStorageKeys.has(SKIN_KEY) && platformVersion >= MIN_CLIENT_VERSION.getFollowStatus;
  }
  function canOfferSkinGift() {
    return followSupported && canShowGarageGift();
  }
  async function readFollowStatus() {
    try {
      const res = await withTimeout(callMiniTool("getFollowStatus", {}), 6000);
      if (!res || res.supported === false || (res.errCode && Number(res.errCode) !== 0) ||
          (res.errMsg && res.errMsg !== "getFollowStatus:ok")) return -1;
      return [0, 1, 2].indexOf(res.follow_status) >= 0 ? res.follow_status : -1;
    } catch (_) { return -1; }
  }
  async function refreshResultSkinGift() {
    const check = ++resultGiftCheck;
    resultSkinGift.hidden = true;
    if (!canOfferSkinGift() || document.hidden || !resultOverlay.classList.contains("is-visible")) return;
    const status = await readFollowStatus();
    if (check === resultGiftCheck && status === 0 && canOfferSkinGift() &&
        !document.hidden && resultOverlay.classList.contains("is-visible")) resultSkinGift.hidden = false;
  }
  function openSkinGift(origin) {
    if (origin === resultOverlay) followStatus = 0; // The result offer requires a confirmed non-follower.
    skinGiftOrigin = origin;
    skinMessage = "";
    origin.inert = true;
    origin.setAttribute("aria-hidden", "true");
    skinGiftOverlay.classList.add("is-visible");
    loadPanelImages("#skinGiftOverlay");
    skinGiftOverlay.setAttribute("aria-hidden", "false");
    renderSkinGift();
    focusRevealedOverlay(skinGiftOverlay, skinGiftClose);
  }
  function dismissSkinGift() {
    if (followBusy) return;
    if (!skinGiftOrigin) return;
    const origin = skinGiftOrigin;
    skinGiftOrigin = null;
    skinGiftOverlay.classList.remove("is-visible");
    skinGiftOverlay.setAttribute("aria-hidden", "true");
    origin.inert = false;
    origin.setAttribute("aria-hidden", "false");
    if (origin === resultOverlay && followStatus !== 0) resultSkinGift.hidden = true;
    const back = origin === resultOverlay ? (resultSkinGift.hidden ? restartButton : resultSkinGift) :
      origin === skinOverlay ? (viewGift.hidden ? document.querySelector("#closeSkins") : viewGift) : quickPlay;
    focusRevealedOverlay(origin, back);
  }

  /* ---------------- 关注福利与每日救场 ---------------- */
  function beijingDay(now) {
    return new Date((now === undefined ? Date.now() : now) + 8 * 3600000).toISOString().slice(0, 10);
  }
  function cleanGrowth(value) {
    value = value && typeof value === "object" ? value : {};
    const today = beijingDay();
    const sameDay = value.day === today;
    return { unlocked: value.unlocked === true, day: today,
      used: sameDay && value.used === true,
      offered: sameDay && value.offered === true };
  }
  function dailyGrowth() {
    if (growth.day !== beijingDay()) growth = cleanGrowth({ unlocked: growth.unlocked });
    return growth;
  }
  function persistGrowth() {
    saveData(GROWTH_KEY, growth);
    return storageQueue;
  }
  async function refreshFollowStatus(force) {
    if (followRefresh) return followRefresh;
    // Unknown version stays neutral until launch options / native storage finish.
    if (!growthReady) return;
    followSupported = xhsCan("getFollowStatus");
    if (!followSupported) followStatus = -1;
    if (!followSupported || (!force && !skinOverlay.classList.contains("is-visible") && !skinGiftOrigin)) {
      followChecking = false;
      renderSkins();
      if (game.state === "ready") syncSetupUi();
      return;
    }
    followChecking = true;
    renderSkins();
    if (game.state === "ready") syncSetupUi();
    followRefresh = (async function () {
      try {
        followStatus = await readFollowStatus();
        if (followStatus === 1 || followStatus === 2) {
          growth.unlocked = true;
          await persistGrowth();
        }
      } catch (_) { followStatus = -1; }
      finally {
        followChecking = false;
        followRefresh = null;
        renderSkins();
        if (game.state === "ready") syncSetupUi();
      }
    })();
    return followRefresh;
  }
  function rescueSeconds() { return 30; }
  function canRescue() {
    return game.journey === "campaign" && !parkingRules().failOnContact && growthReady && !dailyGrowth().used && !game.rescueUsed;
  }
  function renderGrowthActions() {
    resultRescueButton.hidden = !(game.lastRun && !game.lastRun.success && game.rescueSnapshot && canRescue());
    resultRescueButton.disabled = shareBusy;
    resultRescueButton.textContent = "使用今日续时，返回现场 +" + rescueSeconds() + " 秒";
  }
  function clearRescueInputs() {
    input.gas = false; input.brake = false;
    input.steer = 0; input.steerTarget = 0;
    input.steerPointer = null; input.steerPointerAngle = null;
    input.steerDragDegrees = 0; input.steerReturnRate = 0;
    gasButton.classList.remove("is-pressed"); brakeButton.classList.remove("is-pressed");
    game.car.speed = 0; game.recoil.vx = 0; game.recoil.vy = 0;
    setEngine(false); setTankRumble(false);
    controlsEl.classList.add("is-disabled"); pauseButton.hidden = true;
    syncThumbHints();
  }
  function handleTimeout() {
    if (canRescue()) {
      game.rescueSnapshot = Object.assign(normalizedCarPos(game.layout), { angle: game.car.angle });
      if (!dailyGrowth().offered) { openRescue(true); return; }
    }
    failAssessment();
  }
  function openRescue(markOffered) {
    if (!canRescue()) { failAssessment(); return; }
    clearSceneView();
    if (markOffered) { dailyGrowth().offered = true; persistGrowth(); }
    game.state = "rescue";
    clearRescueInputs();
    hideToast();
    resultOverlay.classList.remove("is-visible");
    rescueOverlay.classList.add("is-visible");
    renderRescue();
    if (typeof rescueAction.focus === "function") rescueAction.focus();
  }
  function renderRescue() {
    const resuming = game.state === "resuming";
    rescueCopy.textContent = dailyGrowth().used && !resuming ? "今日续时已使用，明天再来挑战。" : "可使用今日续时，继续当前现场 +" + rescueSeconds() + " 秒。";
    rescueAction.textContent = "使用续时 +" + rescueSeconds() + " 秒";
    rescueAction.disabled = resuming || !canRescue();
    rescueDecline.disabled = resuming;
    rescueCloseButton.disabled = resuming;
    const status = resuming ? "准备继续 · " + Math.ceil(game.resumeCountdown) : "现场已暂停 · 每日一次 · 北京时间零点刷新";
    if (rescueStatus.textContent !== status) rescueStatus.textContent = status;
  }
  function restoreRescueScene() {
    game.failureFx = null;
    const street = game.layout.street;
    game.layout = projectMap(game.map);
    if (street && game.layout.street) game.layout.street = street;
    clearParkingHelp();
    if (game.stage === "exit") game.layout.target = game.layout.exitTarget;
    Object.assign(game.car, { angle: game.rescueSnapshot.angle, speed: 0, destroyed: false, wreck: null });
    applyNormalizedCarPos(game.rescueSnapshot);
    game.particles.length = 0; game.contactFx.life = 0;
    gameEl.classList.remove("is-shaking");
    clearRescueInputs();
    refreshParkStatus();
    lastShareDataUrl = "";
    draw();
  }
  function useRescue() {
    if (shareBusy || game.state !== "rescue" || !canRescue()) return;
    const daily = dailyGrowth();
    daily.used = true;
    game.bonusTime = rescueSeconds();
    game.rescueUsed = true;
    game.rescueDeadline = game.elapsed + game.penalty + game.bonusTime;
    game.timeLeft = game.bonusTime;
    game.stableTime = 0;
    game.state = "resuming";
    game.resumeCountdown = 3;
    clearRescueInputs();
    persistGrowth();
    renderRescue();
    updateHud();
  }

  /* ---------------- 随机数与几何 ---------------- */

  function makeRng(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let x = Math.imul(state ^ (state >>> 15), 1 | state);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createObb() {
    return {
      points: [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }],
      axes: [{ x: 1, y: 0 }, { x: 0, y: 1 }],
    };
  }

  function writeObb(box, x, y, length, width, angle) {
    const fx = Math.cos(angle);
    const fy = Math.sin(angle);
    const sx = -fy;
    const sy = fx;
    const hl = length / 2;
    const hw = width / 2;
    const p = box.points;
    p[0].x = x + fx * hl + sx * hw; p[0].y = y + fy * hl + sy * hw;
    p[1].x = x + fx * hl - sx * hw; p[1].y = y + fy * hl - sy * hw;
    p[2].x = x - fx * hl - sx * hw; p[2].y = y - fy * hl - sy * hw;
    p[3].x = x - fx * hl + sx * hw; p[3].y = y - fy * hl + sy * hw;
    box.axes[0].x = fx; box.axes[0].y = fy;
    box.axes[1].x = sx; box.axes[1].y = sy;
    return box;
  }

  function makeObb(x, y, length, width, angle) {
    return writeObb(createObb(), x, y, length, width, angle);
  }

  // 分离轴检测走热路径，用模块级变量回传投影区间，避免每帧产生临时对象
  let extentMin = 0;
  let extentMax = 0;

  function extentOnAxis(points, ax, ay) {
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < 4; i += 1) {
      const value = points[i].x * ax + points[i].y * ay;
      if (value < min) min = value;
      if (value > max) max = value;
    }
    extentMin = min;
    extentMax = max;
  }

  function obbOverlap(a, b) {
    for (let i = 0; i < 4; i += 1) {
      const axis = i < 2 ? a.axes[i] : b.axes[i - 2];
      extentOnAxis(a.points, axis.x, axis.y);
      const aMin = extentMin;
      const aMax = extentMax;
      extentOnAxis(b.points, axis.x, axis.y);
      if (aMax < extentMin || extentMax < aMin) return false;
    }
    return true;
  }

  const probeCar = createObb();
  const probeOther = createObb();
  const probePark = createObb();

  function targetObb(target, inflate) {
    return makeObb(
      target.cx,
      target.cy,
      target.halfLength * 2 * inflate,
      target.halfWidth * 2 * inflate,
      target.angle
    );
  }

  function pointInTarget(target, px, py, pad) {
    const dx = px - target.cx;
    const dy = py - target.cy;
    const along = dx * target.fx + dy * target.fy;
    const across = dx * target.sx + dy * target.sy;
    return Math.abs(along) <= target.halfLength + pad && Math.abs(across) <= target.halfWidth + pad;
  }

  /* ---------------- 场地生成 ---------------- */

  function makeMap() {
    return {
      mode: game.mode,
      difficulty: game.difficulty,
      levelId: game.journey === "campaign" ? game.levelId : null,
      vehicle: game.vehicle,
      seed: currentLevel() ? currentLevel().seed : (Math.random() * 0xffffffff) >>> 0,
    };
  }

  function syncDifficultyBadge() {
    const mission = currentLevel();
    difficultyBadge.textContent = mission
      ? String(mission.id).padStart(2, "0") + " " + mission.title
      : VEHICLES[game.vehicle].label + " · " + MODES[game.mode].short + " · " + DIFFICULTIES[game.difficulty].label;
  }

  function playAreaTop() {
    const gameRect = gameEl.getBoundingClientRect();
    const measured = drivingHud.getBoundingClientRect().bottom - gameRect.top + 8;
    const fallback = 104;
    const value = Number.isFinite(measured) && measured > 48 ? measured : fallback;
    // Leave room for the mission line below the HUD and the native safe area.
    return clamp(value, 60, H * 0.5);
  }

  // 场地内容只由 map.seed 决定，屏幕尺寸只影响投影结果，
  // 所以 resize 重新投影不会换掉玩家正在挑战的场地。
  // Fixed world geometry is uniformly fitted into the available playfield.
  // Physics, obstacle spacing and turning circles therefore survive viewport changes.
  function projectMap(map) {
    const mission = map.levelId ? LEVELS[map.levelId - 1] : null;
    const advanced = mission && ["diagonal", "garden", "alley", "exit"].indexOf(mission.layout) >= 0;
    const rng = makeRng(map.seed);
    const vehicle = VEHICLES[map.vehicle || "car"];
    // At 10 degrees a 128x40 truck spans about 133x62 world units.
    // Include the 1-unit parking inset and 2 units of center error on each side.
    const truckMinBayLength = 140;
    const truckMinBayWidth = 68;
    const freeDiff = DIFF_ORDER.indexOf(map.difficulty);
    const truckHell = !mission && map.vehicle === "truck" && map.difficulty === "hell";
    const worldWidth = truckHell ? 520 : 390;
    const worldHeight = truckHell ? 390 : 350;
    const kind = mission ? mission.layout : map.mode === "parallel" ? (freeDiff === 2 ? "tight" : "parallel") : ["wide", "garden", "pillar"][freeDiff];
    // Include the rendered safe-area padding when projecting the driving scene.
    const controlsHeight = controlsEl.offsetHeight || (H <= 670 ? 178 : clamp(H * 0.27, 190, 232));
    // Pack the HUD, proportional scene and controls together. Extra height belongs
    // outside this group, rather than in gaps above and below the parking lot.
    gameEl.style.setProperty("--game-edge-space", "0px");
    syncDifficultyBadge();
    const basePlayTop = playAreaTop();
    const widthScale = (W - 12) / worldWidth;
    const edgeSpace = Math.max(0, (H - controlsHeight - basePlayTop - worldHeight * widthScale - 12) / 2);
    gameEl.style.setProperty("--game-edge-space", edgeSpace + "px");
    const controlTop = H - controlsHeight - edgeSpace;
    const playTop = basePlayTop + edgeSpace;
    const scale = Math.min((W - 12) / worldWidth, (controlTop - playTop - 12) / worldHeight);
    const ox = (W - worldWidth * scale) / 2;
    const oy = playTop + (controlTop - playTop - worldHeight * scale) / 2;
    const px = function (x) { return ox + x * scale; };
    const py = function (y) { return oy + y * scale; };
    const layout = { controlsHeight: controlsHeight, controlTop: controlTop, playTop: playTop, roadTop: oy, roadBottom: controlTop,
      scale: scale, ox: ox, oy: oy, bounds: { left: px(4), right: px(worldWidth - 4), top: py(5), bottom: py(worldHeight - 5) },
      carLength: vehicle.length * scale, carWidth: vehicle.width * scale, parkedCars: [], obstacles: [], decorBays: [], curbBays: [], curbOpenings: [],
      signX: px(worldWidth - 45), checkpoint: null, exitTarget: null, kind: kind };
    const rect = function (x, y, w, h, type, label) {
      layout.obstacles.push({ x: px(x), y: py(y), w: w * scale, h: h * scale, angle: 0, type: type || "wall", label: label || "" });
    };
    const neighbor = function (x, y, angle, bayLength, bayWidth) {
      // Stable paint variety on retry, without consuming the geometry RNG.
      const paints = NEIGHBOR_PAINTS[map.vehicle || "car"];
      const paint = paints[((map.seed >>> 0) + layout.parkedCars.length) % paints.length];
      layout.parkedCars.push({ x: px(x), y: py(y), angle: angle, vehicle: map.vehicle || "car",
        length: vehicle.length * scale, width: vehicle.width * scale,
        bayLength: (bayLength || slotLength) * scale, bayWidth: (bayWidth || slotWidth) * scale,
        art: paint.art,
        color: paint.color });
    };
    if (kind.indexOf("street-") === 0) return projectStreetMap(layout, map, px, py, rect);
    if (truckHell) return projectTruckHellMap(layout, map, px, py, rect);
    let rowNeighbors = false, parallelNeighbors = false;
    let tx = kind === "left" ? 264 : 132, ty = 79, angle = Math.PI / 2;
    const isCar = map.vehicle === "car";
    let slotLength = isCar ? vehicle.length * 1.38 + 10 : vehicle.length + 26;
    let slotWidth = isCar ? vehicle.width * 1.65 + 9 : map.vehicle === "truck" ? truckMinBayWidth : vehicle.width + 18;
    let spawn = { x: 290, y: 245, angle: 0 };
    if (kind === "left") spawn = { x: 95, y: 245, angle: Math.PI };
    if (kind === "parallel" || kind === "tight") {
      tx = 195; ty = 75; angle = 0;
      const parallelRatio = isCar ? (kind === "tight" ? 1.34 : 1.64) : map.vehicle === "van" ? (kind === "tight" ? 1.26 : 1.50) : (kind === "tight" ? 1.24 : 1.40);
      slotLength = map.vehicle === "truck" ? vehicle.length + (kind === "tight" ? 28 : 36) : vehicle.length * parallelRatio + 12;
      slotWidth = isCar ? vehicle.width * 1.48 + 9 : map.vehicle === "truck" ? truckMinBayWidth : vehicle.width + 14;
      // Keep a small parking allowance for level 11, with its existing walls fixed.
      if (mission && mission.id === 11) { slotLength = 168; slotWidth = 70; }
      const wallBayWidth = mission && mission.id === 11 ? 76 : slotWidth;
      parallelNeighbors = true;
      // A long-truck bay and one full-size neighbor fit without shrinking either.
      if (map.vehicle === "truck") tx = 236;
      neighbor(tx, ty, 0);
      if (map.vehicle !== "truck") neighbor(tx, ty, 0);
      if (map.vehicle === "truck" && (mission || freeDiff === 2)) rect(349, ty, 20, wallBayWidth + 8, "wall", "护栏");
      // Road edge behind the bay prevents an easy drive-through from above.
      rect(195, ty - wallBayWidth / 2 - 9, 378, 12, "wall", "路沿");
      spawn = { x: 293, y: 195, angle: 0 };
    } else if (kind === "diagonal") {
      tx = 145; ty = 90; angle = Math.PI / 3;
      if (advanced) {
        slotLength = 62; slotWidth = 37;
        spawn = { x: 316, y: 279, angle: 0 };
        rect(211, 198, 112, 18, "wall", "借位隔离带");
      }
      rowNeighbors = true;
      neighbor(tx, ty, angle); neighbor(tx, ty, angle);
    } else if (kind === "alley") {
      tx = 277; ty = 63; slotLength = 62; slotWidth = 34;
      rect(238, 90, 16, 160, "wall", "巷墙");
      rect(247, 170, 34, 16, "wall", "巷墙转角");
      rect(256, 210, 16, 80, "wall", "收窄巷口");
      rect(326, 130, 16, 240, "wall", "巷墙");
      rect(282, 10, 104, 12, "wall", "尽头");
      spawn = { x: 322, y: 300, angle: Math.PI / 6 };
    } else if (kind === "gate") {
      tx = 155; ty = 64;
      rect(68, 125, 130, 18, "wall", "院墙"); rect(283, 125, 210, 18, "wall", "院墙");
      spawn = { x: 291, y: 255, angle: 0 };
      slotWidth = vehicle.width * 1.45 + 10;
      neighbor(286, 64, angle, vehicle.length + 14, vehicle.width + 18);
    } else if (kind === "dock" || kind === "final") {
      tx = kind === "final" ? 128 : 170; ty = 78;
      slotWidth = vehicle.width * 1.48 + 10;
      const wallX = tx - slotWidth / 2 - 10;
      rect(wallX, 72, 14, 128, "wall", "仓库");
      rect(tx + slotWidth / 2 + 10, 72, 14, 128, "wall", "仓库");
      rect(tx, 11, slotWidth + 33, 12, "dock", "卸货口");
      if (kind === "final") {
        rect(283, 165, 18, 100, "wall", "分隔墙");
        layout.checkpoint = finishTarget({ cx: px(325), cy: py(110), halfLength: 40 * scale, halfWidth: 37 * scale, angle: Math.PI / 2 });
        spawn = { x: 324, y: 276, angle: -Math.PI / 2 };
        neighbor(46, 78, angle, slotLength, 56);
      } else {
        neighbor(65, 78, angle, slotLength, vehicle.width + 18);
        neighbor(287, 78, angle, slotLength, vehicle.width + 18);
      }
    } else {
      rowNeighbors = true;
      neighbor(tx, ty, angle); neighbor(tx, ty, angle);
    }
    if (kind === "garden") {
      rect(196, 190, advanced ? 146 : 78, advanced ? 82 : 47, "garden", "花坛");
      if (advanced) {
        tx = 118; ty = 66; slotLength = 63; slotWidth = 36;
        spawn = { x: 310, y: 289, angle: 0 };
        rect(74, 273, 18, 72, "wall", "借道护栏");
      }
    }
    if (kind === "pillar") {
      if (mission) rect(200, 225, 27, 29, "pillar", "立柱");
      else rect(222, 214, 126, 44, "wall", "借位隔离带");
      if (!mission || map.vehicle === "truck") spawn.y = 280;
    }
    if (kind === "exit") {
      tx = 132; ty = 68; slotLength = 64; slotWidth = 36;
      rect(92, 177, 16, 212, "wall", "巷墙"); rect(204, 142, 16, 168, "wall", "巷墙");
      rect(258, 256, 100, 16, "wall", "出口隔离带");
      layout.exitTarget = finishTarget({ cx: px(328), cy: py(307), halfLength: 31 * scale, halfWidth: 18 * scale, angle: 0 });
      spawn = { x: 320, y: 190, angle: Math.PI / 2 };
    }
    if (!mission) {
      // Bounded variations: keep a full maneuvering lane and the target entrance clear.
      const shift = (rng() - 0.5) * (map.mode === "parallel" ? 12 : 24);
      tx += shift;
      layout.parkedCars.forEach(function (car) { car.x += shift * scale; });
      // Free challenges use their own bay dimensions, independently of lessons.
      // Padding is in world units: the same vehicle visibly loses room per tier.
      // Hell adds a few units for the final correction; neighbors follow the
      // actual bay edges below. Contact, heading and hold rules stay independent.
      const padding = MODES[map.mode].slots[map.difficulty];
      slotLength = vehicle.length + padding.length;
      slotWidth = vehicle.width + padding.width;
      if (map.vehicle === "truck") {
        slotWidth = [82, 70, 52][freeDiff];
        if (map.mode === "parallel") slotLength = [180, 164, 144][freeDiff];
      }
      if (parallelNeighbors) {
        // Keep the curb behind the final bay edge, including the wide easy bay.
        const curb = layout.obstacles.find(function (item) { return item.label === "路沿"; });
        if (curb) curb.y = py(ty - slotWidth / 2 - 9);
      }
      const neighborCount = Math.min(DIFFICULTIES[map.difficulty].neighbors, map.vehicle === "truck" && parallelNeighbors ? 1 : 2);
      layout.parkedCars.length = Math.min(layout.parkedCars.length, neighborCount);
      if (map.mode === "parallel" && map.vehicle === "truck" && neighborCount) {
        const neighborBay = vehicle.length + 10;
        tx = clamp(tx, 6 + slotLength / 2 + neighborBay, 384 - slotLength / 2);
      }
      if (map.mode === "parallel" && freeDiff === 2) rect(196, 249, 150, 34, "wall", "借位隔离带");
      spawn.y += (rng() - 0.5) * 34;
      if (map.mode === "parallel" && freeDiff === 2) spawn.y = Math.min(spawn.y, 200);
      if (map.vehicle === "truck" && map.mode === "reverse") spawn.y = Math.max(spawn.y, 275);
      if (rng() < 0.5) {
        tx = 390 - tx; spawn.x = 390 - spawn.x; spawn.angle = Math.PI - spawn.angle;
        if (angle === 0) angle = Math.PI;
        layout.parkedCars.forEach(function (car) { car.x = px(390) - (car.x - ox); car.angle = Math.PI - car.angle; });
        layout.obstacles.forEach(function (item) { item.x = px(390) - (item.x - ox); });
      }
    }
    if (map.vehicle === "truck" && angle !== 0 && angle !== Math.PI) {
      const offset = Math.max(0, slotLength / 2 + 7 - ty);
      ty += offset;
      layout.parkedCars.forEach(function (car) { car.y += offset * scale; });
    }
    layout.target = finishTarget({ cx: px(tx), cy: py(ty), halfLength: slotLength * scale / 2, halfWidth: slotWidth * scale / 2, angle: angle });
    layout.parkingTarget = layout.target;
    if (mission && mission.id === 1) {
      // For a quarter turn in reverse, the center shifts by the rear axle's
      // turning radius plus its offset from the center of the car.
      const cornerShift = vehicle.length * (vehicle.wheelbase / Math.tan(vehicle.steer) + .30);
      layout.lessonTurnX = px(tx + cornerShift);
    }
    if (mission && mission.id === 11) {
      // Guide a forward approach away from the left end without occupying the bay.
      rect(tx - slotLength / 2 - 5, ty + slotWidth / 2 + 17, 14, 19, "cone", "倒车引导雪糕桶");
    }
    if (rowNeighbors) {
      layout.parkedCars.forEach(function (car, index) {
        const side = index === 0 ? -1 : 1;
        car.x = layout.target.cx + layout.target.sx * slotWidth * scale * side;
        car.y = layout.target.cy + layout.target.sy * slotWidth * scale * side;
        car.angle = angle; car.bayLength = slotLength * scale; car.bayWidth = slotWidth * scale;
      });
    } else if (parallelNeighbors) {
      const rowLength = 2 * Math.min(tx - 6, 384 - tx);
      const neighborLength = map.vehicle === "truck" ? vehicle.length + 10 : Math.min(slotLength, (rowLength - slotLength) / 2);
      layout.parkedCars.forEach(function (car, index) {
        const distance = (slotLength + neighborLength) * scale / 2 * (index === 0 ? -1 : 1);
        car.x = layout.target.cx + layout.target.fx * distance;
        car.y = layout.target.cy + layout.target.fy * distance;
        car.angle = angle; car.bayLength = neighborLength * scale; car.bayWidth = slotWidth * scale;
      });
    }
    // The left wall occupies the would-be neighboring bay in the exit alley.
    if (kind === "exit") layout.parkedCars = layout.parkedCars.filter(function (car) { return car.x > layout.target.cx; });
    // Paint describes the exact bays containing the collision geometry.
    layout.decorBays = [layout.parkingTarget].concat(layout.parkedCars.map(function (car) {
      return finishTarget({ cx: car.x, cy: car.y, angle: car.angle, halfLength: car.bayLength / 2, halfWidth: car.bayWidth / 2 });
    }));
    layout.parkingZoneLabel = vehicle.label + (kind === "dock" || kind === "final" ? "装卸区" : "停车区");
    layout.spawn = { x: px(spawn.x), y: py(spawn.y), angle: spawn.angle };
    // A separate seed keeps the scattered edge cones stable without changing course geometry.
    const coneRng = makeRng((map.seed ^ 0x6c8e9cf5) >>> 0);
    const coneSpots = [[21, 157], [369, 153], [22, 239], [368, 242], [194, 315], [287, 316]];
    for (let i = coneSpots.length - 1; i > 0; i -= 1) {
      const j = Math.floor(coneRng() * (i + 1));
      const spot = coneSpots[i]; coneSpots[i] = coneSpots[j]; coneSpots[j] = spot;
    }
    const coneLimit = mission ? 3 + Math.floor(coneRng() * 3) : DIFFICULTIES[map.difficulty].obstacles;
    let addedCones = 0;
    const coneClear = function (x, y) {
      const pad = 21 * scale;
      const zones = layout.decorBays.concat([layout.checkpoint, layout.exitTarget]).filter(Boolean);
      if (zones.some(function (zone) {
        return Math.abs(x - zone.cx) < zone.hx + pad && Math.abs(y - zone.cy) < zone.hy + pad;
      })) return false;
      // Leave room for the whole starting vehicle, its marker and the first maneuver.
      const dx = x - layout.spawn.x, dy = y - layout.spawn.y;
      const along = dx * Math.cos(spawn.angle) + dy * Math.sin(spawn.angle);
      const across = -dx * Math.sin(spawn.angle) + dy * Math.cos(spawn.angle);
      if (Math.abs(along) < layout.carLength / 2 + 40 * scale
        && Math.abs(across) < layout.carWidth / 2 + 28 * scale) return false;
      return layout.obstacles.every(function (item) {
        return Math.abs(x - item.x) > item.w / 2 + pad || Math.abs(y - item.y) > item.h / 2 + pad;
      });
    };
    coneSpots.forEach(function (spot) {
      if (addedCones >= coneLimit) return;
      const x = px(spot[0] + (coneRng() - .5) * 8);
      const y = py(spot[1] + (coneRng() - .5) * 22);
      if (!coneClear(x, y)) return;
      layout.obstacles.push({ x: x, y: y, w: 14 * scale, h: 19 * scale, angle: 0, type: "cone", label: "雪糕桶" });
      addedCones += 1;
    });
    return layout;
  }

  function projectTruckHellMap(layout, map, px, py, rect) {
    // The 128-unit truck needs its own swept turning space. Enlarge the lot,
    // keeping the physical vehicle, narrow bay and parking rules unchanged.
    const rng = makeRng(map.seed), scale = layout.scale;
    const parallel = map.mode === "parallel";
    const shift = (rng() - 0.5) * 8;
    const tx = (parallel ? 218 : 200) + shift, ty = parallel ? 85 : 83;
    const spawnX = (parallel ? 440 : 388) + shift;
    const spawnY = (parallel ? 185 : 300) + (rng() - 0.5) * 10;
    const mirrored = rng() < 0.5;
    const x = function (value) { return mirrored ? 520 - value : value; };
    const heading = parallel ? (mirrored ? Math.PI : 0) : Math.PI / 2;
    const length = parallel ? 144 : 138, width = 52;
    layout.target = finishTarget({ cx: px(x(tx)), cy: py(ty), halfLength: length * scale / 2,
      halfWidth: width * scale / 2, angle: heading });
    layout.parkingTarget = layout.target;
    layout.spawn = { x: px(x(spawnX)), y: py(spawnY), angle: mirrored ? Math.PI : 0 };
    const paints = NEIGHBOR_PAINTS.truck;
    const neighborXs = parallel ? [tx - (length + 138) / 2] : [tx - width, tx + width];
    neighborXs.forEach(function (cx, index) {
      const paint = paints[((map.seed >>> 0) + index) % paints.length];
      layout.parkedCars.push({ x: px(x(cx)), y: py(ty), angle: heading, vehicle: "truck",
        length: 128 * scale, width: 40 * scale, bayLength: 138 * scale, bayWidth: width * scale,
        art: paint.art, color: paint.color });
    });
    if (parallel) {
      rect(260, ty - width / 2 - 9, 508, 12, "wall", "路沿");
      // Keep the end guard beyond the entire body's turn, including the rear sweep.
      rect(x(tx + 164), ty, 16, 64, "wall", "护栏");
      rect(x(325), 290, 140, 26, "wall", "借位隔离带");
    } else {
      rect(x(365), 205, 126, 32, "wall", "借位隔离带");
    }
    // Keep edge hazards out of the starting body and the main turning apron.
    [[22, 210], [22, 330], [498, 270], [498, 360], [260, 365]].forEach(function (spot) {
      rect(x(spot[0]), spot[1], 14, 19, "cone", "雪糕桶");
    });
    layout.decorBays = [layout.target].concat(layout.parkedCars.map(function (car) {
      return finishTarget({ cx: car.x, cy: car.y, angle: car.angle,
        halfLength: car.bayLength / 2, halfWidth: car.bayWidth / 2 });
    }));
    layout.parkingZoneLabel = "大卡车停车区";
    return layout;
  }

  // Street actors use world coordinates so resize, pause and rescue preserve
  // their exact place in the traffic / crossing sequence.
  function projectStreetMap(layout, map, px, py, rect) {
    if (map.vehicle !== "car") return projectCargoStreet(layout, map, px, py, rect);
    const crossing = layout.kind === "street-crossing";
    const detour = layout.kind === "street-detour";
    const leftFacing = crossing || detour;
    const scale = layout.scale;
    layout.street = { clock: 0, blocked: false, traffic: [],
      crossing: crossing ? { phase: "waiting", approached: false, held: 0, timer: 0, distance: 0 } : null };
    layout.target = finishTarget({ cx: px(leftFacing ? 165 : 195), cy: py(94),
      halfLength: (leftFacing ? 46 : 48) * scale, halfWidth: 23 * scale, angle: leftFacing ? Math.PI : 0 });
    layout.parkingTarget = layout.target;
    layout.parkingZoneLabel = "街边停车区";
    layout.spawn = { x: px(leftFacing ? 354 : 313), y: py(leftFacing ? 237 : 218), angle: leftFacing ? Math.PI : 0 };
    rect(195, 64, 382, 8, "curb", "人行道路沿");
    rect(195, 284, 382, 8, "curb", "人行道路沿");
    [leftFacing ? 65 : 95, leftFacing ? 246 : 295].forEach(function (x, index) {
      const type = index === 0 ? "van" : "car";
      const vehicle = VEHICLES[type], paint = NEIGHBOR_PAINTS[type][index];
      layout.parkedCars.push({ x: px(x), y: py(94), angle: leftFacing ? Math.PI : 0,
        vehicle: type, length: vehicle.length * scale, width: vehicle.width * scale,
        bayLength: (index === 0 ? 92 : 66) * scale, bayWidth: 46 * scale, color: paint.color, art: paint.art });
    });
    layout.decorBays = [layout.target].concat(layout.parkedCars.map(function (car) {
      return finishTarget({ cx: car.x, cy: car.y, angle: car.angle, halfLength: car.bayLength / 2, halfWidth: car.bayWidth / 2 });
    }));
    if (detour) {
      const vehicle = VEHICLES.van, paint = NEIGHBOR_PAINTS.van[1];
      // The van closes the lower lane. The only way around is to steer into
      // the upper lane; there is no timer, stop-line gate or moving blocker.
      layout.street.detour = true;
      layout.parkedCars.push({ x: px(244), y: py(252), angle: Math.PI,
        vehicle: "van", length: vehicle.length * scale, width: vehicle.width * scale,
        color: paint.color, art: paint.art, loading: true, noBay: true });
    }
    if (layout.kind !== "street-quiet" && !detour) {
      layout.street.traffic.push({ x: 28, y: 157, direction: 1, speed: 26,
        vehicle: "car", art: "carSage", color: "#91a77c", stopped: false });
    }
    if (layout.kind === "street-merge") {
      layout.exitTarget = finishTarget({ cx: px(322), cy: py(238), halfLength: 32 * scale, halfWidth: 19 * scale, angle: 0 });
    }
    return layout;
  }

  function projectCargoStreet(layout, map, px, py, rect) {
    const truck = map.vehicle === "truck", dock = layout.kind === "street-delivery";
    const scale = layout.scale;
    layout.street = { clock: 0, blocked: false, traffic: [], crossing: null,
      cargo: true, lowerCurb: truck ? 340 : 312, dock: dock };
    const tx = dock ? 155 : truck ? 236 : 207, ty = dock ? 128 : truck ? 108 : 103;
    const length = dock ? 112 : truck ? 164 : 132, width = truck ? 68 : 58;
    layout.target = finishTarget({ cx: px(tx), cy: py(ty), halfLength: length * scale / 2,
      halfWidth: width * scale / 2, angle: dock ? Math.PI / 2 : 0 });
    layout.parkingTarget = layout.target;
    layout.parkingZoneLabel = "街边卸货区";
    layout.spawn = { x: px(truck ? 293 : 290), y: py(truck ? 228 : 253), angle: 0 };
    rect(195, 64, 382, 8, "curb", "人行道路沿");
    rect(195, layout.street.lowerCurb, 382, 8, "curb", "道路边界");
    const neighbor = function (x, y, type, angle, bayLength, bayWidth) {
      const vehicle = VEHICLES[type], paint = NEIGHBOR_PAINTS[type][0];
      layout.parkedCars.push({ x: px(x), y: py(y), angle: angle, vehicle: type,
        length: vehicle.length * scale, width: vehicle.width * scale,
        bayLength: bayLength * scale, bayWidth: bayWidth * scale, art: paint.art, color: paint.color });
    };
    if (dock) {
      neighbor(56, 128, "car", Math.PI / 2, 82, 46);
      neighbor(276, 128, "van", Math.PI / 2, 112, 58);
      rect(116, 120, 10, 104, "wall", "卸货通道");
      rect(194, 120, 10, 104, "wall", "卸货通道");
    } else {
      neighbor(truck ? 65 : 83, ty, "van", 0, 94, truck ? 68 : 58);
      if (!truck) neighbor(328, ty, "car", 0, 66, 58);
    }
    layout.decorBays = [layout.target].concat(layout.parkedCars.map(function (car) {
      return finishTarget({ cx: car.x, cy: car.y, angle: car.angle, halfLength: car.bayLength / 2, halfWidth: car.bayWidth / 2 });
    }));
    if (layout.kind === "street-dispatch") {
      layout.exitTarget = finishTarget({ cx: px(272), cy: py(279), halfLength: 76 * scale, halfWidth: 34 * scale, angle: 0 });
      layout.street.traffic.push({ x: 28, y: 190, direction: 1, speed: 22,
        vehicle: "car", art: "carBlue", color: "#658fc0", stopped: false, active: false });
    }
    return layout;
  }

  function streetTrafficBody(actor, layout, pad) {
    const vehicle = VEHICLES[actor.vehicle], scale = layout.scale;
    return { x: layout.ox + actor.x * scale, y: layout.oy + actor.y * scale,
      angle: actor.direction > 0 ? 0 : Math.PI, length: (vehicle.length + (pad || 0)) * scale,
      width: (vehicle.width + (pad || 0)) * scale, vehicle: actor.vehicle, art: actor.art, color: actor.color };
  }
  function streetTrafficBodies(layout) {
    return layout.street.traffic.filter(function (actor) { return actor.active !== false; })
      .map(function (actor) { return streetTrafficBody(actor, layout, 0); });
  }
  function streetCrossingGroup(crossing) {
    return { x: 296, y: 47 + crossing.distance, angle: Math.PI / 2, pet: true, color: "#e8ae56", crossing: true };
  }
  function streetWalkerBodies(walker, layout, pad) {
    const c = Math.cos(walker.angle), s = Math.sin(walker.angle), scale = layout.scale;
    const body = function (x, y, length, width) {
      return makeObb(layout.ox + x * scale, layout.oy + y * scale,
        (length + pad) * scale, (width + pad) * scale, walker.angle);
    };
    const bodies = [body(walker.x, walker.y, 15, 16)];
    if (walker.pet) bodies.push(body(walker.x - c * 13 - s * 11, walker.y - s * 13 + c * 11, 17, 10));
    return bodies;
  }
  function streetPlayerBox(pose, pad) {
    const layout = game.layout;
    return makeObb(pose.x, pose.y, layout.carLength + pad * layout.scale,
      layout.carWidth + pad * layout.scale, pose.angle);
  }

  function updateStreet(dt) {
    const layout = game.layout, street = layout.street;
    if (!street || game.state !== "playing" || game.guide.active || document.hidden || orientationBlocked) return;
    street.clock += dt;
    street.blocked = false;
    const scale = layout.scale, car = game.car;
    const player = streetPlayerBox(car, 12);
    const crossing = street.crossing;
    if (crossing && crossing.phase !== "clear") {
      const x = (car.x - layout.ox) / scale, y = (car.y - layout.oy) / scale;
      if (Math.abs(car.speed) > 3 * scale) crossing.approached = true;
      if (crossing.phase === "waiting") {
        const front = x - layout.carLength / scale / 2;
        const yielding = crossing.approached && front >= 325 && front <= 343 && y >= 207 && y <= 264
          && angleDistance(car.angle, Math.PI) < .35 && Math.abs(car.speed) < STOP_SPEED * scale && !input.gas && !input.brake;
        crossing.held = yielding ? crossing.held + dt : 0;
        if (crossing.held >= .65) { crossing.phase = "warning"; crossing.timer = 0; }
      } else if (crossing.phase === "warning") {
        crossing.timer += dt;
        if (crossing.timer >= 1.2) crossing.phase = "crossing";
      } else {
        const next = Object.assign({}, crossing, { distance: Math.min(266, crossing.distance + 29 * dt) });
        const bodies = streetWalkerBodies(streetCrossingGroup(next), layout, 5);
        if (!bodies.some(function (body) { return obbOverlap(player, body); })) crossing.distance = next.distance;
        else street.blocked = true;
        if (crossing.distance >= 266) {
          crossing.phase = "clear";
          showToast("礼让完成！向左驶过斑马线，再倒入黄框", 2.8);
        }
      }
    }
    street.traffic.forEach(function (actor) {
      if (actor.active === false) {
        if (game.stage !== "exit") return;
        actor.active = true;
      }
      actor.stopped = false;
      // Small swept steps prevent a moving vehicle crossing the player's body,
      // including a dropped frame. It leaves a visible stopping gap.
      let remaining = dt;
      while (remaining > .00001) {
        const step = Math.min(.05, remaining);
        const nextX = actor.x + actor.direction * actor.speed * step;
        const candidate = streetTrafficBody(Object.assign({}, actor, { x: nextX }), layout, 14);
        const atCrosswalk = crossing && (crossing.phase === "warning" || crossing.phase === "crossing")
          && nextX + candidate.length / scale / 2 >= 273 && actor.x < 296;
        if (atCrosswalk || obbOverlap(player, makeObb(candidate.x, candidate.y, candidate.length, candidate.width, candidate.angle))) {
          actor.stopped = true; break;
        }
        actor.x = nextX;
        if (actor.direction > 0 && actor.x > 445) actor.x = -55;
        if (actor.direction < 0 && actor.x < -55) actor.x = 445;
        remaining -= step;
      }
    });
  }

  function streetSafetyBlocked(pose) {
    const layout = game.layout, street = layout.street;
    if (!street || !street.crossing || street.crossing.phase === "clear") return false;
    const crossing = street.crossing, box = streetPlayerBox(pose, 8);
    // A painted stop line and the task text explain the safety stop. Only the
    // approach from the right is gated; backing away is always possible.
    const line = layout.ox + 326 * layout.scale;
    const front = function (body) { return Math.min.apply(null, body.points.map(function (point) { return point.x; })); };
    const current = streetPlayerBox(game.car, 8);
    const approach = front(current) >= line - 2 * layout.scale && front(box) < line
      && pose.x < game.car.x && pose.y > layout.oy + 190 * layout.scale;
    const walkers = streetWalkerBodies(streetCrossingGroup(crossing), layout, 6);
    const nearPeople = walkers.some(function (body) {
      if (!obbOverlap(box, body)) return false;
      // If a car is already in the safety envelope it may retreat out of it.
      const x = (body.points[0].x + body.points[2].x) / 2;
      const y = (body.points[0].y + body.points[2].y) / 2;
      return !obbOverlap(current, body) || Math.hypot(pose.x - x, pose.y - y)
        <= Math.hypot(game.car.x - x, game.car.y - y);
    });
    street.blocked = approach || nearPeople;
    return street.blocked;
  }

  function streetMissionHint() {
    const street = game.layout && game.layout.street;
    if (!street) return "";
    if (game.stage === "exit" && !game.park.inside) return "已停好，观察来车后驶入绿色出口";
    if (street.detour && !game.park.inside && game.parkingHelp.timeLeft <= 0) {
      if (layoutWorldX(game.car.x) > 200) return "提前向上借道，绕过装卸货车";
      return "已绕过货车，摆正后向黄框倒入";
    }
    const crossing = street.crossing;
    if (crossing && crossing.phase !== "clear") {
      if (crossing.phase === "waiting") return "1/3 停止线前松开踏板，停稳礼让";
      if (crossing.phase === "warning") return "2/3 行人与宠物准备过街，请等待";
      return street.blocked ? "请留出斑马线，让行人与宠物通过" : "2/3 行人与宠物过街中，请等待";
    }
    if (street.traffic.length && !game.park.inside && street.traffic.some(function (actor) {
      if (actor.active === false) return false;
      return Math.abs(layoutWorldX(game.car.x) - actor.x) < 85 && Math.abs((game.car.y - game.layout.oy) / game.layout.scale - actor.y) < 54;
    })) return "留意来车，等空隙再倒入黄框";
    if (crossing && !game.park.inside) return "3/3 礼让完成，向左行驶后侧方倒入";
    return "";
  }
  function layoutWorldX(x) { return (x - game.layout.ox) / game.layout.scale; }

  function finishTarget(target) {
    target.fx = Math.cos(target.angle);
    target.fy = Math.sin(target.angle);
    target.sx = -target.fy;
    target.sy = target.fx;
    const c = Math.abs(target.fx);
    const s = Math.abs(target.fy);
    target.hx = target.halfLength * c + target.halfWidth * s;
    target.hy = target.halfLength * s + target.halfWidth * c;
    return target;
  }

  // Record only the rejected intended pose, before axis sliding overwrites probes.
  const sceneContact = { x: 0, y: 0, nx: 0, ny: 0, label: "障碍物" };

  function recordContact(box, nx, ny) {
    extentOnAxis(box.points, -nx, -ny);
    const edge = extentMax;
    let x = 0, y = 0, count = 0;
    box.points.forEach(function (point) {
      if (edge - point.x * -nx - point.y * -ny < 0.75 * game.layout.scale) {
        x += point.x; y += point.y; count += 1;
      }
    });
    sceneContact.x = x / count; sceneContact.y = y / count;
    sceneContact.nx = nx; sceneContact.ny = ny;
  }

  function recordObbContact(box, other) {
    let depth = Infinity, nx = 0, ny = 0;
    for (let i = 0; i < 4; i += 1) {
      const axis = i < 2 ? box.axes[i] : other.axes[i - 2];
      extentOnAxis(box.points, axis.x, axis.y);
      const min = extentMin, max = extentMax;
      extentOnAxis(other.points, axis.x, axis.y);
      const positive = extentMax - min, negative = max - extentMin;
      const overlap = Math.min(positive, negative);
      if (overlap < depth) {
        depth = overlap;
        const sign = positive < negative ? 1 : -1;
        nx = axis.x * sign; ny = axis.y * sign;
      }
    }
    recordContact(box, nx, ny);
    // Use the overlapping part of the bumper/side, including off-center hits.
    extentOnAxis(box.points, -ny, nx);
    const min = extentMin, max = extentMax;
    extentOnAxis(other.points, -ny, nx);
    const tangent = (Math.max(min, extentMin) + Math.min(max, extentMax)) / 2;
    const shift = tangent - (sceneContact.x * -ny + sceneContact.y * nx);
    sceneContact.x -= ny * shift; sceneContact.y += nx * shift;
  }

  function obbHitsScene(box, captureContact) {
    const { carLength, carWidth, parkedCars, obstacles } = game.layout;
    for (let i = 0; i < 4; i += 1) {
      const point = box.points[i];
      const bounds = game.layout.bounds;
      if (point.x < bounds.left || point.x > bounds.right || point.y < bounds.top || point.y > bounds.bottom) {
        if (captureContact) recordContact(box, point.x < bounds.left ? 1 : point.x > bounds.right ? -1 : 0,
          point.x < bounds.left || point.x > bounds.right ? 0 : point.y < bounds.top ? 1 : -1);
        if (captureContact) sceneContact.label = "场地边界";
        return true;
      }
    }
    const sceneCars = game.layout.street ? parkedCars.concat(streetTrafficBodies(game.layout)) : parkedCars;
    for (let i = 0; i < sceneCars.length; i += 1) {
      const parked = sceneCars[i];
      writeObb(probeOther, parked.x, parked.y, (parked.length || carLength) * 0.97, (parked.width || carWidth) * 0.95, parked.angle);
      if (obbOverlap(box, probeOther)) {
        if (captureContact) { recordObbContact(box, probeOther); sceneContact.label = "邻车"; }
        return true;
      }
    }
    for (let i = 0; i < obstacles.length; i += 1) {
      const item = obstacles[i];
      writeObb(probeOther, item.x, item.y, item.w, item.h, item.angle);
      if (obbOverlap(box, probeOther)) {
        if (captureContact) { recordObbContact(box, probeOther); sceneContact.label = item.label || (item.type === "cone" ? "路锥" : "路障"); }
        return true;
      }
    }
    return false;
  }

  function carFits(x, y, angle, captureContact) {
    const { carLength, carWidth } = game.layout;
    writeObb(probeCar, x, y, carLength * 0.96, carWidth * 0.94, angle);
    return !obbHitsScene(probeCar, captureContact);
  }

  const CONTACT_CLEAR = 0;
  const CONTACT_SLIDE = 1;
  const CONTACT_BLOCKED = 2;

  // 整帧回滚会让贴着障碍物的车完全动不了，这里按轴逐个退让，
  // 最后还允许原地转向，避免玩家被卡死。
  function moveCar(nextX, nextY, nextAngle) {
    const car = game.car;
    const prevX = car.x;
    const prevY = car.y;
    const prevAngle = car.angle;
    if (carFits(nextX, nextY, nextAngle, true)) {
      car.x = nextX; car.y = nextY; car.angle = nextAngle;
      return CONTACT_CLEAR;
    }
    const minSlide = 0.001 * game.layout.scale;
    if (Math.abs(nextX - prevX) > minSlide && carFits(nextX, prevY, nextAngle)) {
      car.x = nextX; car.angle = nextAngle;
      return CONTACT_SLIDE;
    }
    if (Math.abs(nextY - prevY) > minSlide && carFits(prevX, nextY, nextAngle)) {
      car.y = nextY; car.angle = nextAngle;
      return CONTACT_SLIDE;
    }
    if (Math.hypot(nextX - prevX, nextY - prevY) > minSlide && carFits(nextX, nextY, prevAngle)) {
      car.x = nextX; car.y = nextY;
      return CONTACT_SLIDE;
    }
    if (carFits(prevX, prevY, nextAngle)) car.angle = nextAngle;
    return CONTACT_BLOCKED;
  }

  function settleCarIntoScene() {
    if (carFits(game.car.x, game.car.y, game.car.angle)) return;
    const radii = [6, 12, 20, 30, 44, 60, 80];
    for (let r = 0; r < radii.length; r += 1) {
      for (let i = 0; i < 12; i += 1) {
        const angle = (i / 12) * Math.PI * 2;
        const x = game.car.x + Math.cos(angle) * radii[r];
        const y = game.car.y + Math.sin(angle) * radii[r];
        if (carFits(x, y, game.car.angle)) {
          game.car.x = x;
          game.car.y = y;
          return;
        }
      }
    }
    const spawn = game.layout.spawn;
    game.car.x = spawn.x;
    game.car.y = spawn.y;
    game.car.angle = spawn.angle;
  }

  /* ---------------- 布局与尺寸 ---------------- */

  function normalizedCarPos(layout) {
    return { u: (game.car.x - layout.ox) / layout.scale, v: (game.car.y - layout.oy) / layout.scale };
  }

  function applyNormalizedCarPos(pos) {
    const layout = game.layout;
    game.car.x = layout.ox + pos.u * layout.scale;
    game.car.y = layout.oy + pos.v * layout.scale;
    if (game.stage === "exit" && layout.exitTarget) layout.target = layout.exitTarget;
    settleCarIntoScene();
  }

  // Keep native geometry only while it matches the current viewport.
  let windowInfoRequest = 0;
  let windowInsets = null;
  function refreshWindowInfo() {
    if (!xhsCan("getWindowInfo")) return;
    const request = ++windowInfoRequest;
    withTimeout(callMiniTool("getWindowInfo", {}), 4000).then(function (info) {
      if (request !== windowInfoRequest || !info || !Number.isFinite(info.windowHeight) || info.windowHeight <= 0) return;
      const safe = info.safeArea;
      const rect = gameEl.getBoundingClientRect();
      if (Math.abs(rect.height - info.windowHeight) > 1 || !safe ||
          !Number.isFinite(safe.top) || !Number.isFinite(safe.bottom) ||
          safe.top < 0 || safe.bottom > info.windowHeight || safe.bottom <= safe.top) return;
      const safeTop = safe.top;
      const safeBottom = info.windowHeight - safe.bottom;
      let topInset = safeTop;
      const buttons = info.menuButtons || {};
      function visibleButton(button) {
        return button && button.width > 0 && button.height > 0 && Number.isFinite(button.bottom) &&
          Number.isFinite(button.left) && Number.isFinite(button.right);
      }
      const buttonRects = platformVersion >= 9550 && visibleButton(buttons.capsule)
        ? [buttons.capsule] : [buttons.back, buttons.me, buttons.share];
      buttonRects.filter(visibleButton).forEach(function (button) {
        if (button.bottom > 0 && button.bottom <= info.windowHeight && button.right > rect.left && button.left < rect.right) {
          topInset = Math.max(topInset, button.bottom + 6);
        }
      });
      if (topInset >= rect.height / 3 || safeBottom >= rect.height / 3) return;
      if (windowInsets && windowInsets.safeTop === safeTop && windowInsets.safeBottom === safeBottom && windowInsets.topInset === topInset) return;
      windowInsets = { width: rect.width, height: rect.height, safeTop, safeBottom, topInset };
      gameEl.style.setProperty("--game-safe-top", safeTop + "px");
      gameEl.style.setProperty("--game-safe-bottom", safeBottom + "px");
      gameEl.style.setProperty("--game-top-inset", topInset + "px");
      resize(true);
    }).catch(function () { /* Keep the CSS fallback when the bridge is unavailable. */ });
  }

  function resize(skipNativeWindowInfo) {
    if (Number.isFinite(window.innerHeight) && window.innerHeight > 0) gameEl.style.setProperty("--app-height", window.innerHeight + "px");
    const rect = gameEl.getBoundingClientRect();
    if (windowInsets && (windowInsets.width !== rect.width || windowInsets.height !== rect.height)) {
      windowInsets = null;
      ["--game-safe-top", "--game-safe-bottom", "--game-top-inset"].forEach(property => gameEl.style.removeProperty(property));
    }
    gameEl.style.setProperty("--controls-height", (rect.height <= 670 ? 178 : clamp(rect.height * .27, 190, 232)) + "px");
    const previousLayout = game.layout;
    const previousCar = previousLayout ? normalizedCarPos(previousLayout) : null;
    W = Math.max(300, rect.width);
    H = Math.max(480, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!game.map) game.map = makeMap();
    game.layout = projectMap(game.map);
    if (previousLayout && previousLayout.street && game.layout.street) {
      game.layout.street = previousLayout.street;
    }
    if (previousLayout) {
      const layout = game.layout;
      const ratio = layout.scale / previousLayout.scale;
      function projectSkidPoint(point) {
        return { x: layout.ox + (point.x - previousLayout.ox) * ratio,
          y: layout.oy + (point.y - previousLayout.oy) * ratio, width: point.width * ratio };
      }
      game.skidMarks.forEach(function (mark) {
        mark.from = mark.from.map(projectSkidPoint);
        mark.to = mark.to.map(projectSkidPoint);
      });
    }

    // A viewport change must not restore vehicles already crushed by the tank.
    if (previousLayout && (game.state === "tank" || game.state === "failed")) {
      game.layout.parkedCars.forEach(function (parked, index) {
        parked.wreck = previousLayout.parkedCars[index] ? previousLayout.parkedCars[index].wreck : null;
      });
    }

    if (game.state === "ready") {
      resetCar();
    } else if (previousCar) {
      applyNormalizedCarPos(previousCar);
      // 地址栏收起等尺寸变化会挪动场地，这段时间内不因此扣时间
      game.penaltyGrace = Math.max(game.penaltyGrace, 0.8);
    }
    game.tank.y = game.layout.roadTop + (game.layout.roadBottom - game.layout.roadTop) * 0.46;
    fitYard();
    if (!yardTrip && yardWorld.clientWidth > 0) showParkedCar();
    updateOrientationGuard(rect);
    if (skipNativeWindowInfo !== true) refreshWindowInfo();
  }

  function updateOrientationGuard(rect) {
    const box = rect || gameEl.getBoundingClientRect();
    const blocked = box.height < 480 || box.width > box.height * 1.02;
    if (blocked === orientationBlocked) return;
    orientationBlocked = blocked;
    if (blocked) pendingResultCues.clear();
    rotateOverlay.classList.toggle("is-visible", blocked);
    rotateOverlay.setAttribute("aria-hidden", String(!blocked));
    if (blocked && game.state === "playing") pauseGame();
  }

  function resetCar() {
    const spawn = game.layout.spawn;
    game.car.x = spawn.x;
    game.car.y = spawn.y;
    game.car.angle = spawn.angle;
    game.car.speed = 0;
    game.car.destroyed = false;
    game.car.wreck = null;
    settleCarIntoScene();
  }

  /* ---------------- 本地记录 ---------------- */

  function readSoundPref() {
    try {
      const raw = readData(SOUND_KEY, null);
      if (raw === "0" || raw === 0) return false;
      if (raw === "1" || raw === 1) return true;
    } catch (_) {
      /* 读不到就用默认开 */
    }
    return true;
  }

  function writeSoundPref() {
    try {
      saveData(SOUND_KEY, soundEnabled ? "1" : "0");
    } catch (_) {
      /* 无痕模式写不了，忽略即可 */
    }
  }

  function syncSoundToggle() {
    clubSound.setAttribute("aria-pressed", String(soundEnabled));
    clubSound.setAttribute("aria-label", soundEnabled ? "关闭音效" : "打开音效");
    document.querySelector("#clubSoundLabel").textContent = soundEnabled ? "音效开" : "音效关";
    soundToggle.classList.toggle("is-muted", !soundEnabled);
    soundToggle.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
    soundToggle.setAttribute("aria-label", soundEnabled ? "关闭声音" : "打开声音");
    soundToggle.setAttribute("title", soundEnabled ? "声音开" : "声音关");
  }

  function introSeen() {
    try {
      const value = readData(INTRO_KEY, null);
      return nativeIntroSeen || value === true || value === 1 || value === "1";
    } catch (_) {
      return false;
    }
  }

  function markIntroSeen() {
    try {
      nativeIntroSeen = true; saveData(INTRO_KEY, "1");
    } catch (_) {
      /* 记不住就下次再教一遍 */
    }
  }

  let records = readRecords();

  function readRecords() {
    return cleanRecords(readData(STORE_KEY, null));
  }
  function cleanRecords(parsed) {
    const cleaned = {};
    Object.keys(parsed || {}).forEach((key) => {
      const [mode, difficulty] = key.split(":");
      if (MODE_ORDER.includes(mode) && DIFF_ORDER.includes(difficulty) && validEntry(parsed[key])) cleaned[key] = parsed[key];
    });
    return cleaned;
  }

  function recordFor(mode, difficulty) {
    if (game.journey === "campaign") return progress[game.levelId] || null;
    return freeRecordFor(game.vehicle, mode, difficulty);
  }
  function freeRecordFor(vehicle, mode, difficulty) {
    return freeRecords[`${vehicle}:${mode}:${difficulty}`] || (vehicle === "car" ? records[`${mode}:${difficulty}`] : null) || null;
  }

  function totalPlays() { return Object.keys(progress).reduce(function (sum, id) { return sum + (progress[id].plays || 0); }, 0); }
  function clearedCount() { return LEVELS.filter(function (level) { return progress[level.id] && progress[level.id].clears > 0; }).length; }
  function totalBestStars() { return LEVELS.reduce(function (sum, level) { return sum + (progress[level.id] ? progress[level.id].bestStars : 0); }, 0); }
  function allCleared() { return clearedCount() === LEVELS.length; }
  function ordinaryCoursesCleared() { return allCleared(); }

  function commitRun(run) {
    const key = run.levelId || `${run.vehicle}:${run.mode}:${run.difficulty}`;
    const store = run.levelId ? progress : freeRecords;
    const saved = run.levelId ? store[key] : freeRecordFor(run.vehicle, run.mode, run.difficulty);
    const entry = Object.assign({ bestTime: null, bestStars: 0, clears: 0, plays: 0 }, saved);
    if (run.countPlay !== false) entry.plays += 1;
    let improved = false;
    if (run.success) {
      entry.clears += 1;
      if (entry.bestTime === null || run.netTime < entry.bestTime) {
        entry.bestTime = run.netTime;
        improved = true;
      }
      if (run.stars > entry.bestStars) entry.bestStars = run.stars;
      if (run.levelId) {
        const lastClear = { at: Date.now(), netTime: run.netTime, hits: run.hits, scrapes: run.scrapes };
        if (validClear(lastClear)) entry.lastClear = lastClear;
      }
      if (Number.isFinite(run.score)) entry.bestScore = Math.max(Number.isFinite(entry.bestScore) ? entry.bestScore : 0, run.score);
    }
    store[key] = entry;
    saveData(run.levelId ? PROGRESS_KEY : FREE_KEY, store);
    return improved;
  }

  function rateRun(netTime, hits, scrapes, starTime) {
    if (hits === 0 && scrapes === 0 && netTime <= starTime) return 3;
    if (hits === 0 && scrapes === 0) return 2;
    return 1;
  }

  function courseStarGoal(run, starTime, compact) {
    const contacts = [];
    if (run.hits) contacts.push("撞击 " + run.hits + " 次");
    if (run.scrapes) contacts.push("剐蹭 " + run.scrapes + " 次");
    const delta = run.netTime - starTime;
    const gap = delta < 0.05 ? "不到 0.1 秒" : delta.toFixed(1) + " 秒";
    if (compact) {
      if (contacts.length) return "上次" + (contacts.length === 1 ? contacts[0] : "碰撞 " + (run.hits + run.scrapes) + " 次");
      return delta > 0 ? "上次差 " + gap : "";
    }
    if (!contacts.length) return delta < 0.05 ? "本局零碰撞，离三星差不到 0.1 秒。" : "本局零碰撞。再快 " + gap + "，就能拿三星。";
    const nextGoal = delta > 0 ? "，并把用时缩短 " + gap : "";
    return (delta > 0 ? "" : "用时已达标。") + "本局" + contacts.join("、") + "。下次零撞击、零剐蹭" + nextGoal + "，即可三星。";
  }

  function renderStartRecord() {
    const entry = recordFor(game.mode, game.difficulty);
    if (game.journey === "free") {
      const hasScore = entry && entry.clears && Number.isFinite(entry.bestScore);
      const hasTime = entry && entry.clears && Number.isFinite(entry.bestTime);
      startRecord.hidden = !hasScore && !hasTime;
      startRecord.textContent = hasScore ? "当前配置最高 " + entry.bestScore.toFixed(2) + " 分" : hasTime ? "当前配置最快 " + entry.bestTime.toFixed(1) + " 秒" : "";
      return;
    }
    startRecord.hidden = true;
    if (!entry || entry.bestTime === null) {
      startRecord.textContent = entry && entry.plays
        ? `这一科玩了 ${entry.plays} 局，还没通关`
        : "这一科还没有记录";
      return;
    }
    startRecord.textContent = "最佳 ";
    const value = document.createElement("b");
    value.textContent = `${entry.bestTime.toFixed(1)} 秒`;
    const tail = document.createElement("span");
    tail.textContent = ` · ${"★".repeat(entry.bestStars)}${"☆".repeat(3 - entry.bestStars)} · 通关 ${entry.clears} 次` + (Number.isFinite(entry.bestScore) ? " · 最高 " + entry.bestScore.toFixed(2) + " 分" : "");
    startRecord.append(value, tail);
  }

  function renderRecordGrid() {
    recordGrid.textContent = "";
    const head = document.createElement("div");
    head.className = "record-grid-row is-head";
    head.setAttribute("role", "row");
    ["", "简单", "困难", "地狱"].forEach((label) => {
      const cell = document.createElement("span");
      cell.textContent = label;
      head.appendChild(cell);
    });
    recordGrid.appendChild(head);

    MODE_ORDER.forEach((mode) => {
      const row = document.createElement("div");
      row.className = "record-grid-row";
      row.setAttribute("role", "row");
      const name = document.createElement("span");
      name.className = "record-grid-mode";
      name.textContent = MODES[mode].short;
      row.appendChild(name);
      DIFF_ORDER.forEach((difficulty) => {
        const button = document.createElement("span");
        button.setAttribute("role", "gridcell");
        button.className = "record-cell";
        button.dataset.mode = mode;
        button.dataset.difficulty = difficulty;
        const entry = freeRecordFor(ranking.vehicle, mode, difficulty);
        const selected = game.vehicle === ranking.vehicle && game.mode === mode && game.difficulty === difficulty;
        if (selected) button.classList.add("is-selected");
        if (entry && entry.clears) {
          button.classList.add(entry.bestStars >= 3 ? "is-perfect" : "is-cleared");
          button.textContent = "★".repeat(entry.bestStars) + "☆".repeat(3 - entry.bestStars);
        } else if (entry && entry.plays) {
          button.classList.add("is-tried");
          button.textContent = "未过";
        } else {
          button.textContent = "·";
        }
        button.setAttribute("aria-label", `${MODES[mode].label} ${DIFFICULTIES[difficulty].label}`);
        row.appendChild(button);
      });
      recordGrid.appendChild(row);
    });
  }

  /* ---------------- 挑战计分与平台排行榜 ---------------- */

  function personalChallengeRows(vehicles) {
    const rows = [];
    for (const vehicle of vehicles) {
      for (const difficulty of DIFF_ORDER) {
        for (const mode of MODE_ORDER) {
          const entry = freeRecordFor(vehicle, mode, difficulty);
          const score = entry && entry.clears && Number.isFinite(entry.bestScore) ? entry.bestScore : null;
          rows.push({ vehicle, mode, difficulty, entry, score });
        }
      }
    }
    return rows;
  }

  function bestScoredRow(rows) {
    return rows.reduce((best, row) => row.score !== null && (!best || row.score > best.score) ? row : best, null);
  }

  function renderHomeScore() {
    const rows = personalChallengeRows(RANK_VEHICLES);
    const best = bestScoredRow(rows);
    const previous = best || rows.find(row => row.entry && row.entry.clears && Number.isFinite(row.entry.bestTime));
    const clears = clearedCount();
    const goal = (clears || previous || hasOverallRank) ? nextChallengeGoal(rows) : null;
    const value = document.querySelector("#homeBestScore");
    const caption = document.querySelector("#homeScoreCaption");
    document.querySelector("#homeScoreTitle").textContent = best ? "单局最高" : previous ? "通关用时" : "我的成绩";
    homeNextChallenge.hidden = !goal;
    if (goal) {
      document.querySelector("#homeNextLabel").textContent = goal.score === null ? "下一项计分挑战" :
        goal.score < CHALLENGE_CAP[goal.difficulty] ? "计分挑战 · 刷纪录" : "再玩计分挑战";
      document.querySelector("#homeNextCourse").textContent = challengeLabel(goal);
    }
    if (previous) {
      value.textContent = best ? best.score.toFixed(2) + " 分" : previous.entry.bestTime.toFixed(1) + " 秒";
      caption.textContent = challengeLabel(previous);
    } else if (clears) {
      value.textContent = totalBestStars() + " 星";
      caption.textContent = "主线已过 " + clears + " 关";
    } else {
      value.textContent = hasOverallRank ? "本机暂无纪录" : "暂无成绩";
      caption.textContent = "查看个人成绩";
    }
    if (typeof ResizeObserver !== "function") fitYard();
  }

  function chooseChaseGoal(bests, previousCents, previousRank, kind = "chase") {
    const total = Object.values(bests).reduce((sum, score) => sum + Math.round(score * 100), 0);
    // Ties are ordered by first arrival. Aim one cent higher unless the leader has a perfect total.
    const leading = kind === "lead";
    if (leading && previousCents >= 144000) return null;
    const required = Math.max(leading ? 1 : 0, Math.min(144000, previousCents + 1) - total);
    const candidates = personalChallengeRows(RANK_VEHICLES).map(row => {
      const key = [row.vehicle, row.mode, row.difficulty].join(":");
      const base = Math.round((bests[key] || 0) * 100);
      const cap = CHALLENGE_CAP[row.difficulty] * 100;
      const timeLimit = challengeTimeLimit(row.vehicle, row.difficulty);
      const minimumTimeCost = 2000 * DIFFICULTIES[row.difficulty].stableTime / timeLimit;
      const ceiling = Math.round(cap - minimumTimeCost);
      const room = Math.max(0, ceiling - base);
      // A clean finish at the time limit costs 20 points. A demonstrated higher score is better evidence.
      const benchmark = Math.min(ceiling, Math.max(cap - 2000, Math.round((row.score || 0) * 100), base));
      const attainable = Math.max(0, benchmark - base);
      const clears = row.entry ? row.entry.clears : 0;
      const plays = Math.max(clears, row.entry && row.entry.plays || 0);
      return {
        vehicle:row.vehicle, mode:row.mode, difficulty:row.difficulty, base, room, attainable,
        completion: (clears + 1) / (plays + 2),
        tier: attainable >= required ? 2 : room >= required ? 1 : 0
      };
    });
    candidates.sort((a, b) => {
      if (a.tier !== b.tier) return b.tier - a.tier;
      if (!a.tier && a.attainable !== b.attainable) return b.attainable - a.attainable;
      if (!a.tier && a.room !== b.room) return b.room - a.room;
      return b.completion - a.completion || DIFF_ORDER.indexOf(a.difficulty) - DIFF_ORDER.indexOf(b.difficulty) ||
        b.attainable - a.attainable || (a.tier === 1 ? b.room - a.room : 0);
    });
    const goal = candidates[0];
    goal.target = { cents:previousCents, rank:previousRank, kind };
    if (required && !goal.room) return null;
    const gain = goal.tier ? required : goal.attainable || Math.ceil(goal.room / 2);
    goal.title = required ? "目标 " + ((goal.base + gain) / 100).toFixed(2) + " 分" : "通关一次";
    goal.hint = !required ? "提交已有综合分" : !goal.tier ? "先提高这项纪录" :
      leading ? "刷新自己的综合分" : (previousCents === 144000 ? "追平" : "超过") + "出发时的第 " + previousRank + " 名";
    return goal;
  }

  function overallNeighbor(list, mine) {
    if (!list || !Array.isArray(list.data)) return null;
    const leading = mine.rank === 1;
    const rank = leading ? 2 : mine.rank - 1;
    const rows = list.data.filter(row => row && row.rank === rank);
    if (rows.length !== 1 || !Number.isFinite(rows[0].score) || rows[0].score < 0 || rows[0].score > 1440) return null;
    const mineCents = Math.round(mine.score * 100);
    const cents = Math.round(rows[0].score * 100);
    if (leading ? cents > mineCents : cents < mineCents) return null;
    if (list.data.some(row => row && row.rank === mine.rank &&
      (!Number.isFinite(row.score) || Math.round(row.score * 100) !== mineCents))) return null;
    return {rank, cents};
  }

  // Read at the starting signal. A result or a new lap must never supply the opening rank.
  async function captureDeparture(snapshot) {
    const options = {board:RANK_BOARDS.overall, period:"all"};
    try {
      const mine = await withTimeout(callMiniTool("getMyRank", options), 6000);
      if (snapshot.closed) return;
      renderMyRank(mine);
      if (mine.status === "NO_SCORE") snapshot.unranked = true;
      if (mine.status === "OVER_LIMIT") snapshot.outsideRank = true;
      if (mine.status !== "EXACT" || mine.score < 0 || mine.score > 1440) return;
      snapshot.rank = mine.rank;
      if (mine.rank !== 1) return;
      const list = await withTimeout(callMiniTool("getRankList", options), 6000);
      const second = overallNeighbor(list, mine);
      if (!snapshot.closed && second) snapshot.lead = Math.round(mine.score * 100) - second.cents;
    } catch (_) {
      // The game can start and settle with just the current confirmed standing.
    }
  }

  function showRankMovement(run, mine, second) {
    if (!run.success) return;
    const before = run.departure || {};
    const standing = document.querySelector("#chaseStanding");
    if (before.rank === 1 && mine.rank === 1 && second && Number.isInteger(before.lead)) {
      const change = Math.round(mine.score * 100) - second.cents - before.lead;
      const movement = change === 0 ? "领先优势持平" :
        (change > 0 ? "领先扩大 " : "领先缩小 ") + (Math.abs(change) / 100).toFixed(2) + " 分";
      standing.textContent = "综合榜第 1 名 · " + movement;
    } else if (before.rank && before.rank !== mine.rank) {
      standing.textContent = "综合榜 · 第 " + before.rank + " 名 → 第 " + mine.rank + " 名";
    } else {
      standing.textContent = before.unranked ? "首次上榜 · 第 " + mine.rank + " 名" :
        before.rank === mine.rank ? "守住第 " + mine.rank + " 名" : "综合榜第 " + mine.rank + " 名";
    }
  }

  function leadMargin(cents, second) {
    if (!second) return "暂无第二名分差";
    const lead = cents - second.cents;
    return lead === 0 ? "与第二名同分" : "领先第二名 " + (lead / 100).toFixed(2) + " 分";
  }

  async function readOverallNeighbor(readList, mine) {
    try {
      return overallNeighbor(await readList(), mine);
    } catch (error) {
      // A confirmed leader can still improve their own score when the runner-up is unavailable.
      if (mine.rank !== 1 || rankForbidden(error)) throw error;
      return null;
    }
  }

  // The yard uses the all-time overall board. Local single-run records have a different scale.
  async function syncHomeRank(force = false) {
    const visible = !document.hidden && !clubHome.hidden && startOverlay.classList.contains("is-visible");
    const view = visible ? (rankAvailable() ? "overall" : "local") : "away";
    if (view === homeRankView && !force) return;
    homeRankView = view;
    const request = ++homeRankRequest;
    homeChaseScores = null;
    chaseButton.hidden = true;
    if (!visible) return;

    const button = document.querySelector("#homeRankBoard");
    const place = document.querySelector("#homeRankPlace");
    const gap = document.querySelector("#homeRankGap");
    document.querySelector(".yard-ranking-actions").hidden = ranking.denied;
    button.disabled = view !== "overall";
    place.textContent = "";
    gap.textContent = button.disabled ? "当前环境暂不支持排名" : "正在查询排名…";
    if (button.disabled) return;

    const options = {board: RANK_BOARDS.overall, period: "all"};
    const read = name => rankRead(name, options, () => request === homeRankRequest, message => { gap.textContent = message; });
    try {
      const mine = await read("getMyRank");
      if (request !== homeRankRequest) return;
      renderMyRank(mine); // Validate the platform's status and exact-rank contract.
      const ranked = mine.status === "EXACT" || mine.status === "OVER_LIMIT";
      if (hasOverallRank !== ranked) {
        hasOverallRank = ranked;
        renderHomeScore();
      }
      if (mine.status === "NO_SCORE" || mine.status === "NOT_PARTICIPATING") {
        place.textContent = "未上榜";
        gap.textContent = homeNextChallenge.hidden ? "暂无综合成绩" : "通关停车挑战，留下首分";
        return;
      }
      if (mine.status === "OVER_LIMIT") {
        place.textContent = "500 名以外";
        gap.textContent = "暂无上一名分差";
        return;
      }
      if (mine.score < 0 || mine.score > 1440) throw new Error("invalid overall score");
      place.textContent = "第 " + mine.rank + " 名";
      const leading = mine.rank === 1;
      gap.textContent = leading ? "你在榜首" : "暂无上一名分差";
      if (mine.rank - 1 > 100) return;
      gap.textContent = "正在查询分差…";
      const neighbor = await readOverallNeighbor(() => read("getRankList"), mine);
      if (request !== homeRankRequest) return;
      gap.textContent = "暂无上一名分差";
      const cents = Math.round(mine.score * 100);
      if (!leading && !neighbor) return;
      const target = leading ? {rank:1, cents, kind:"lead"} : neighbor;
      if (leading) gap.textContent = leadMargin(cents, neighbor);
      else {
        const difference = neighbor.cents - cents;
        gap.textContent = difference === 0 ? "与上一名同分" : "距上一名 " + (difference / 100).toFixed(2) + " 分";
      }
      if (cents === 144000) return;
      chaseButton.hidden = false;
      chaseButton.disabled = true;
      chaseButton.textContent = "推荐中…";
      try {
        const bests = await readRankRecords();
        if (request !== homeRankRequest) return;
        homeChaseScores = {bests, target};
        chaseButton.hidden = !chooseChaseGoal(bests, target.cents, target.rank, target.kind);
        chaseButton.textContent = leading ? "扩大领先" : "去追分";
      } catch (error) {
        if (request !== homeRankRequest) return;
        if (rankForbidden(error)) throw error;
        chaseButton.textContent = "重试推荐";
      }
      chaseButton.disabled = false;
    } catch (error) {
      if (request !== homeRankRequest) return;
      if (rankForbidden(error)) {
        ranking.denied = true;
        renderChallengeLeaderboardEntry();
        syncHomeRank();
        return;
      }
      if (place.textContent) gap.textContent = place.textContent === "第 1 名" ? leadMargin(0, null) : "暂无上一名分差";
      else gap.textContent = "排名暂未查到";
    }
  }

  function nextChallengeGoal(rows) {
    return rows.find(row => row.score === null) ||
      rows.find(row => row.score < CHALLENGE_CAP[row.difficulty]) || rows[0];
  }

  function renderRankGoal() {
    const rows = personalChallengeRows(ranking.vehicle === "overall" ? RANK_VEHICLES : [ranking.vehicle]);
    const goal = nextChallengeGoal(rows);
    ranking.goal = goal;
    document.querySelector("#rankGoalTitle").textContent = goal.score === null ? "下一项 · 拿到首个分数" :
      goal.score < CHALLENGE_CAP[goal.difficulty] ? "下一局 · 超过 " + goal.score.toFixed(2) + " 分" : "全项满分 · 再跑一局";
    document.querySelector("#rankGoalCourse").textContent = challengeLabel(goal);
  }

  function challengeScore(run) {
    if (!run.success || run.levelId || !Number.isFinite(run.netTime) || run.netTime < 0 || !Number.isFinite(run.timeLimit) || !(run.timeLimit > 0)) return null;
    const cap = CHALLENGE_CAP[run.difficulty];
    if (!cap || !Number.isFinite(run.hits) || !Number.isFinite(run.scrapes)) return null;
    return Math.round(Math.max(0, cap - 20 * Math.min(1, run.netTime / run.timeLimit) - Math.max(0, run.hits) * 5 - Math.max(0, run.scrapes) * 2) * 100) / 100;
  }

  function rankAvailable() {
    return !ranking.denied && xhsCan("submitScore") && xhsCan("getRankList") && xhsCan("getMyRank") && xhsCan("addCloudStorage") && xhsCan("queryCloudStorage");
  }

  function renderChallengeLeaderboardEntry() {
    const available = rankAvailable();
    document.querySelector("#openLeaderboardLabel").textContent = available ? "排行榜" : "个人纪录";
    document.querySelector("#openLeaderboardCaption").textContent = available ? "看看谁停得最好" : "查看你的挑战成绩";
  }

  function rankForbidden(error) {
    return error && [1005, 1006, 10003].indexOf(error.errCode) >= 0;
  }

  function renderChallengeResult(run) {
    document.querySelector("#challengeResult").hidden = Boolean(run.levelId);
    if (run.levelId) return;
    document.querySelector("#challengeScore").textContent = run.score === null ? "未通关" : run.score.toFixed(2) + " 分";
    const comparison = document.querySelector("#scoreComparison");
    const previousScore = run.previousScore;
    if (!Number.isFinite(previousScore)) {
      comparison.textContent = run.success ? "首个成绩已记入这一项挑战" : "通关后即可记下这一项的首个成绩";
    } else {
      const delta = Math.round((run.score - previousScore) * 100);
      comparison.textContent = !run.success ? "这项挑战的个人最高是 " + previousScore.toFixed(2) + " 分" :
        delta > 0 ? "刷新个人纪录  +" + (delta / 100).toFixed(2) + " 分" :
        delta === 0 ? "追平这项挑战的个人纪录" : "距这项挑战的个人纪录还差 " + (-delta / 100).toFixed(2) + " 分";
    }
    const state = run.rank ? run.rank.state : "idle";
    const messages = {
      idle: "通关挑战后，自动提交成绩。", sending: "成绩提交中…", submitted: run.chaseTarget ? "综合成绩已提交。" : "成绩已提交，去看看你的排名。",
      unknown: "成绩保存结果待确认，稍后再挑战可更新榜单。", confirmed: "已查到本人榜单成绩。",
      failed: "成绩提交失败，个人纪录已保留。", local: "当前暂不支持排行榜，个人纪录已保留。"
    };
    document.querySelector("#challengeRankStatus").classList.toggle("is-confirmed", state === "submitted");
    document.querySelector("#challengeRankStatus").textContent = !run.success ? "这次未通关，再挑战一次！"
      : run.bonusTime ? "本局使用续时，仅记个人纪录。" : (messages[state] || messages.idle);
    document.querySelector("#resultLeaderboardLabel").textContent = rankAvailable() ? "查看排行榜" : "查看个人纪录";
  }

  // Append-only improvements avoid one device overwriting another device's best.
  // Old local records are deliberately not imported into the new scoring epoch.
  async function readRankRecords() {
    const bests = {}; const seenCursors = new Set(); let cursor;
    for (;;) {
      const options = { collection: RANK_COLLECTION, limit: 20 };
      if (cursor) options.cursor = cursor;
      const page = await withTimeout(callMiniTool("queryCloudStorage", options), 6000);
      if (!page || !Array.isArray(page.items)) throw new Error("invalid cloud page");
      page.items.forEach(function (item) {
        const c = item && item.content;
        if (!c || RANK_VEHICLES.indexOf(c.vehicle) < 0 || MODE_ORDER.indexOf(c.mode) < 0 || DIFF_ORDER.indexOf(c.difficulty) < 0 || !Number.isFinite(c.score) || c.score < 0 || c.score > CHALLENGE_CAP[c.difficulty]) throw new Error("invalid cloud record");
        const key = c.vehicle + ":" + c.mode + ":" + c.difficulty;
        if (!Object.prototype.hasOwnProperty.call(bests, key) || c.score > bests[key]) bests[key] = c.score;
      });
      if (page.nextCursor === undefined && page.hasMore !== true) break;
      if (typeof page.nextCursor !== "string" || !page.nextCursor || seenCursors.has(page.nextCursor)) throw new Error("invalid cloud cursor");
      cursor = page.nextCursor; seenCursors.add(cursor);
    }
    return bests;
  }

  function rankTotals(bests) {
    return RANK_VEHICLES.map(function (vehicle) {
      let cents = 0; let played = false;
      MODE_ORDER.forEach(function (mode) { DIFF_ORDER.forEach(function (difficulty) {
        const key = vehicle + ":" + mode + ":" + difficulty;
        if (Object.prototype.hasOwnProperty.call(bests, key)) { played = true; cents += Math.round(bests[key] * 100); }
      }); });
      return { score: cents / 100, played: played };
    });
  }

  async function saveRankAndSubmit(run) {
    let writing = false;
    try {
      let bests = await readRankRecords();
      const key = run.vehicle + ":" + run.mode + ":" + run.difficulty;
      if (RANK_VEHICLES.indexOf(run.vehicle) < 0 || MODE_ORDER.indexOf(run.mode) < 0 || DIFF_ORDER.indexOf(run.difficulty) < 0 || run.score < 0 || run.score > CHALLENGE_CAP[run.difficulty]) throw new Error("invalid challenge score");
      if (!Object.prototype.hasOwnProperty.call(bests, key) || run.score > bests[key]) {
        writing = true;
        const saved = await withTimeout(callMiniTool("addCloudStorage", {collection:RANK_COLLECTION, items:[{content:{vehicle:run.vehicle, mode:run.mode, difficulty:run.difficulty, score:run.score}}]}), 6000);
        if (!saved || !Array.isArray(saved.data) || saved.data.length !== 1 || !saved.data[0] || saved.data[0].status !== "SUCCESS" || typeof saved.data[0].id !== "string" || !saved.data[0].id) {
          if (saved && saved.data && saved.data[0] && saved.data[0].status === "FAILED") throw {errCode:2001};
          throw {errCode:2004};
        }
        writing = false;
        // Include concurrent improvements, and the confirmed write if the query lags.
        const observed = await readRankRecords();
        Object.keys(observed).forEach(function (recordKey) {
          bests[recordKey] = Math.max(Object.prototype.hasOwnProperty.call(bests, recordKey) ? bests[recordKey] : 0, observed[recordKey]);
        });
        bests[key] = Math.max(Object.prototype.hasOwnProperty.call(bests, key) ? bests[key] : 0, run.score);
      }
      const totals = rankTotals(bests);
      const total = totals.reduce(function (sum, item) { return sum + Math.round(item.score * 100); }, 0) / 100;
      for (let i = 0; i < totals.length; i += 1) {
        if (!totals[i].played) continue;
        writing = true;
        const result = await withTimeout(callMiniTool("submitScore", {board:RANK_BOARDS[RANK_VEHICLES[i]], score:totals[i].score}), 6000);
        if (!result || !Number.isFinite(result.score) || result.score < totals[i].score || result.score > 480) throw {errCode:2004};
        writing = false;
      }
      writing = true;
      const result = await withTimeout(callMiniTool("submitScore", {board:RANK_BOARDS.overall, score:total}), 6000);
      if (!result || !Number.isFinite(result.score) || result.score < total || result.score > 1440) throw {errCode:2004};
      run.rank.overallCents = Math.round(result.score * 100);
      run.rank.bests = bests;
      run.rank.state = "submitted";
    } catch (error) {
      if (rankForbidden(error)) ranking.denied = true;
      run.rank.state = rankForbidden(error) ? "local" : writing && (!error || !Number.isInteger(error.errCode) || error.errCode === 2004) ? "unknown" : "failed";
    }
  }

  async function submitChallengeScore(run) {
    if (run.levelId || !run.success || run.bonusTime || !Number.isFinite(run.score) || run.rank.state !== "idle") return;
    if (!rankAvailable()) { run.rank.state = "local"; renderChallengeResult(run); return; }
    run.rank.state = "sending"; renderChallengeResult(run);
    overallScoreQueue = overallScoreQueue.then(function () { return saveRankAndSubmit(run); });
    await overallScoreQueue;
    rankCache.clear();
    syncHomeRank(true);
    renderChallengeLeaderboardEntry();
    if (game.lastRun && game.lastRun.rank === run.rank) renderChallengeResult(game.lastRun);
    if (leaderboardOverlay.classList.contains("is-visible")) loadLeaderboard();
  }

  function isCurrentChaseResult(run) {
    return game.lastRun === run && game.rankSubmission === run.rank;
  }

  function focusRankResult(run, active) {
    resultCard.classList.toggle("rank-focused", active);
    const slot = (normal, detail, id, move) => document.querySelector(move ? detail : normal).appendChild(document.querySelector(id));
    slot("#scoreNoteSlot", "#detailScore", "#scoreComparison", active);
    slot("#coachingSlot", "#detailCoaching", "#drivingNotes", active && run.success);
    slot("#timeSlot", "#detailTime", "#timeNotes", active);
    document.querySelector("#chaseBenchmark").hidden = !run.chaseTarget;
  }

  function compareChaseScore(run, cents) {
    const remaining = run.chaseTarget.cents - cents;
    const verdict = document.querySelector("#chaseVerdict");
    if (run.chaseTarget.kind === "lead") {
      verdict.textContent = remaining < 0 ? "综合分 +" + (-remaining / 100).toFixed(2) + " 分" : "本局未提高综合分";
      document.querySelector("#chaseAgain").hidden = true;
      return;
    }
    verdict.textContent = remaining < 0 ? "已超过出发时第 " + run.chaseTarget.rank + " 名" : remaining === 0 ? "已追平目标成绩" : "还没追上目标";
    document.querySelector("#chaseAgain").hidden = remaining < 0;
    document.querySelector("#chaseRemaining").textContent = remaining < 0 ? "领先 " + (-remaining / 100).toFixed(2) + " 分" :
      remaining > 0 ? "距目标还差 " + (remaining / 100).toFixed(2) + " 分" :
      cents < 144000 ? "再得 0.01 分即可超过" : "已达到综合榜满分";
    document.querySelector("#continueChase").hidden = remaining < 0 || cents === 144000;
    resultCard.classList.toggle("has-rank-action", remaining >= 0 && cents < 144000);
  }

  async function refreshChaseResult(run) {
    const standing = document.querySelector("#chaseStanding");
    const retry = document.querySelector("#refreshChaseStanding");
    retry.hidden = true;
    run.nextTarget = null;
    document.querySelector("#nextRankRow").hidden = true;
    document.querySelector("#chaseNext").hidden = true;
    resultCard.classList.remove("has-rank-action");
    const revision = run.standingRevision = (run.standingRevision || 0) + 1;
    const current = () => isCurrentChaseResult(run) && run.standingRevision === revision;
    const confirmed = run.rank.overallCents;
    if (run.chaseTarget && Number.isInteger(confirmed)) compareChaseScore(run, confirmed);
    if (!rankAvailable()) {
      standing.textContent = "综合榜暂不可用";
      if (!Number.isInteger(confirmed)) document.querySelector("#chaseVerdict").textContent = "追分结果暂未确认";
      return;
    }
    standing.textContent = "正在查询综合榜…";
    try {
      const options = {board:RANK_BOARDS.overall, period:"all"};
      rankCache.delete("getMyRank:" + options.board + ":" + options.period);
      const mine = await rankRead("getMyRank", options, current, message => { standing.textContent = message; });
      if (!current()) return;
      renderMyRank(mine);
      if (mine.status === "EXACT" && (mine.score < 0 || mine.score > 1440)) throw new Error("invalid overall score");
      const cents = mine.status === "EXACT" ? Math.round(mine.score * 100) : null;
      if (!run.chaseTarget) {
        const ranked = mine.status === "EXACT";
        focusRankResult(run, ranked);
        document.querySelector("#chaseOutcome").hidden = !ranked;
        if (!ranked) return;
        document.querySelector("#chaseVerdict").textContent = "";
        document.querySelector("#chaseAgain").hidden = true;
      }
      if (Number.isInteger(confirmed) && (cents === null && mine.status !== "OVER_LIMIT" || cents !== null && cents < confirmed)) {
        standing.textContent = "成绩已提交，名次更新中";
        retry.hidden = false;
        return;
      }
      standing.textContent = mine.status === "EXACT" ? "综合榜第 " + mine.rank + " 名" :
        mine.status === "OVER_LIMIT" ? "当前综合榜 500 名以外" : "当前尚未上榜";
      if (mine.status === "EXACT") showRankMovement(run, mine, null);
      const before = run.departure;
      if (run.success && run.rank.state === "submitted" && mine.status === "EXACT" && [1, 2, 3].includes(mine.rank) &&
          before && (before.rank > 3 || before.unranked || before.outsideRank)) {
        if (run.podiumRank !== mine.rank) lastShareDataUrl = "";
        run.podiumRank = mine.rank;
        renderResultShare(run);
      }
      if (run.chaseTarget && run.rank.state === "unknown" && (cents === null || cents <= run.chaseTarget.cents)) {
        resultCard.classList.remove("has-rank-action");
        document.querySelector("#chaseVerdict").textContent = "本局成绩尚待榜单确认";
        document.querySelector("#chaseAgain").hidden = true;
      } else if (run.chaseTarget && cents !== null) compareChaseScore(run, cents);
      else if (run.chaseTarget && !Number.isInteger(confirmed)) document.querySelector("#chaseVerdict").textContent = "目标成绩暂未确认";
      if (mine.rank === 1) {
        document.querySelector("#continueChase").hidden = true;
        document.querySelector("#chaseAgain").hidden = true;
        resultCard.classList.remove("has-rank-action");
      }
      const passedTarget = run.chaseTarget && (run.chaseTarget.kind === "lead" || cents > run.chaseTarget.cents);
      if (cents !== null && (mine.rank === 1 || passedTarget)) {
        await showNextRankTarget(run, mine, options, current);
      }
      if (current() && run.rank.state === "unknown") retry.hidden = false;
    } catch (_) {
      if (!current()) return;
      if (!Number.isInteger(confirmed)) document.querySelector("#chaseVerdict").textContent = "追分结果暂未确认";
      standing.textContent = "当前排名暂未查到";
      retry.hidden = false;
    }
  }

  async function showNextRankTarget(run, mine, options, current) {
    const label = document.querySelector("#nextRankGap");
    const button = document.querySelector("#chaseNext");
    document.querySelector("#nextRankRow").hidden = false;
    const leading = mine.rank === 1;
    if (mine.rank > 101 || (!leading && mine.score === 1440)) {
      label.textContent = mine.score === 1440 ? "已达到综合榜满分" : "暂无上一名分差";
      return;
    }
    label.textContent = leading ? "正在查询领先分差…" : "正在查询新的上一名…";
    rankCache.delete("getRankList:" + options.board + ":" + options.period);
    try {
      const neighbor = await readOverallNeighbor(() => rankRead("getRankList", options, current, message => { label.textContent = message; }), mine);
      if (!current()) return;
      const mineCents = Math.round(mine.score * 100);
      if (leading && neighbor) showRankMovement(run, mine, neighbor);
      const target = leading ? {rank:1, cents:mineCents, kind:"lead"} : neighbor;
      if (target) {
        const difference = target.cents - Math.round(mine.score * 100);
        label.textContent = leading ? leadMargin(mineCents, neighbor) : difference ? "距第 " + target.rank + " 名还差 " + (difference / 100).toFixed(2) + " 分" :
          "与第 " + target.rank + " 名同分，再得 0.01 分可超过";
        if (mineCents === 144000 || (leading && run.rank.bests && !chooseChaseGoal(run.rank.bests, target.cents, target.rank, target.kind))) {
          label.textContent += mineCents === 144000 ? " · 已满分" : " · 各项已达可提升上限";
          return;
        }
        button.textContent = leading ? "扩大领先" : "追下一名";
        resultCard.classList.add("has-rank-action");
        run.nextTarget = target;
        button.disabled = false;
        button.hidden = false;
        return;
      }
    } catch (_) {
      if (!current()) return;
    }
    label.textContent = leading ? "暂未查到第二名成绩" : "暂未查到新的上一名";
    document.querySelector("#refreshChaseStanding").hidden = false;
  }

  function vehicleRankScore(mine) {
    renderMyRank(mine);
    if (mine.status === "NO_SCORE" || mine.status === "NOT_PARTICIPATING") return 0;
    if (mine.status === "OVER_LIMIT") return null;
    if (mine.score < 0 || mine.score > 480) throw new Error("invalid vehicle score");
    return mine.score;
  }

  async function readVehicleBests(read) {
    return Promise.all(RANK_VEHICLES.map(function (vehicle) {
      return read("getMyRank", {board:RANK_BOARDS[vehicle], period:"all"}).then(vehicleRankScore);
    }));
  }

  function sumVehicleBests(scores) {
    return scores.reduce(function (sum, score) { return sum + Math.round(score * 100); }, 0) / 100;
  }

  function renderRankBreakdown(scores) {
    const panel = document.querySelector("#rankBreakdown");
    panel.textContent = ""; panel.hidden = false;
    scores.forEach(function (score, i) {
      const cell = document.createElement("div");
      const label = document.createElement("span"); label.textContent = VEHICLES[RANK_VEHICLES[i]].label;
      const value = document.createElement("strong"); value.textContent = score === null ? "未提供" : score.toFixed(2);
      cell.append(label, value); panel.appendChild(cell);
    });
  }

  function readCachedRank(name, options) {
    const key = name + ":" + options.board + ":" + options.period;
    const cached = rankCache.get(key);
    if (cached && Date.now() < cached.expires) return cached.promise;
    const entry = { expires: Date.now() + 30000 };
    entry.promise = withTimeout(callMiniTool(name, options), 6000).catch(error => {
      if (rankCache.get(key) === entry) rankCache.delete(key);
      throw error;
    });
    rankCache.set(key, entry);
    return entry.promise;
  }

  async function rankRead(name, options, isCurrent, showRetry) {
    for (let attempt = 0; ; attempt += 1) {
      if (!isCurrent()) throw { cancelled: true };
      try { return await readCachedRank(name, options); }
      catch (error) {
        if (!isCurrent()) throw { cancelled: true };
        const delays = error && error.errCode === 2002 ? [500, 1000, 2000, 4000] : error && [2008, 2999].indexOf(error.errCode) >= 0 ? [1000] : [];
        if (attempt >= delays.length) throw error;
        showRetry(error.errCode === 2002 ? "榜单正在生成，稍后自动更新…" : "榜单暂时繁忙，正在重试…");
        await new Promise(function (resolve) { setTimeout(resolve, delays[attempt]); });
      }
    }
  }

  function createRankRow(entry, podium) {
    const row = document.createElement("li");
    row.className = podium ? "rank-medalist" : "rank-row";
    row.value = entry.rank;
    const position = document.createElement("b"); position.className = "rank-position";
    position.textContent = podium ? "第 " + entry.rank + " 名" : String(entry.rank);
    const name = document.createElement("span"); name.className = "rank-name"; name.textContent = entry.nickname || "停车学员";
    const score = document.createElement("strong"); score.textContent = entry.score.toFixed(2);
    if (podium) {
      const medal = document.createElement("span");
      medal.className = "rank-medal";
      medal.setAttribute("aria-hidden", "true");
      position.classList.add("sr-only");
      row.appendChild(medal);
      const unit = document.createElement("small"); unit.textContent = " 分";
      score.appendChild(unit);
    } else score.textContent += " 分";
    row.append(position, name, score);
    return row;
  }

  function renderRankRows() {
    rankPodium.textContent = "";
    rankList.textContent = "";
    const podium = ranking.rows.filter(entry => entry.rank <= 3);
    rankPodium.hidden = !podium.length;
    rankPodium.append(...podium.map(entry => createRankRow(entry, true)));

    const rows = ranking.rows.filter(entry => entry.rank > 3);
    const sequence = ranking.sequence;
    let offset = 0;
    function appendPage() {
      if (sequence !== ranking.sequence) return;
      const page = rows.slice(offset, offset + 20);
      rankList.append(...page.map(entry => createRankRow(entry, false)));
      offset += page.length;
      if (offset < rows.length) requestAnimationFrame(appendPage);
    }
    appendPage();
  }

  function renderLocalChallengeRecords() {
    document.querySelector("#leaderboardTitle").textContent = "个人挑战纪录";
    document.querySelector("#rankViews").hidden = !rankAvailable();
    document.querySelector("#rankPeriods").hidden = true;
    document.querySelector("#rankPersonalPanel").hidden = false;
    renderRecordGrid();
    const best = bestScoredRow(personalChallengeRows([ranking.vehicle]));
    if (best) {
      const value = document.createElement("strong");
      value.textContent = best.score.toFixed(2) + " 分";
      rankMine.textContent = "我的单局最高";
      rankMine.append(value, MODES[best.mode].label + " · " + DIFFICULTIES[best.difficulty].label);
    } else rankMine.textContent = VEHICLES[ranking.vehicle].label + " · 暂无挑战分数";
    rankStatus.textContent = rankAvailable() ? "每个配置分别保留最好分数与星级。" : ranking.denied ? "排行榜暂未开放，先挑战个人最好成绩。" : "当前环境暂不支持排行榜，先挑战个人最好成绩。";
    let clears = 0;
    MODE_ORDER.forEach(function (mode) { DIFF_ORDER.forEach(function (difficulty) {
      const entry = freeRecordFor(ranking.vehicle, mode, difficulty);
      if (!entry || !entry.clears) return;
      clears += 1;
      const row = document.createElement("li"); row.className = "rank-row is-local";
      const name = document.createElement("span"); name.className = "rank-name"; name.textContent = MODES[mode].short + " · " + DIFFICULTIES[difficulty].label;
      const score = document.createElement("strong"); score.textContent = Number.isFinite(entry.bestScore) ? entry.bestScore.toFixed(2) + " 分" : Number.isFinite(entry.bestTime) ? entry.bestTime.toFixed(1) + " 秒" : "已通关";
      row.append(name, score); rankList.appendChild(row);
    }); });
    document.querySelector("#rankRule").textContent = clears ? "包含续时通关的个人纪录；公开榜仅统计未使用续时的挑战成绩。" : "当前车型还没有通关纪录，完成一局挑战后会显示在这里。";
    rankRefresh.textContent = "刷新纪录";
  }

  function renderMyRank(mine) {
    if (!mine) throw new Error("invalid rank response");
    if (mine.status === "NO_SCORE") return "本期尚未上榜 · 完成一局停车挑战吧";
    if (mine.status === "NOT_PARTICIPATING") return "尚未参与 · 完成一局停车挑战吧";
    if (mine.status === "OVER_LIMIT") return "我的排名 500 名以外";
    if (mine.status !== "EXACT") throw new Error("invalid rank status");
    if (!Number.isFinite(mine.score)) throw new Error("invalid rank score");
    if (!Number.isInteger(mine.rank) || mine.rank < 1 || mine.rank > 500) throw new Error("invalid rank position");
    return "我的排名 #" + mine.rank + " · " + mine.score.toFixed(2) + " 分";
  }

  async function loadLeaderboard() {
    const sequence = ++ranking.sequence;
    const personal = !rankAvailable() || ranking.view === "personal";
    if (personal && ranking.vehicle === "overall") ranking.vehicle = game.vehicle;
    renderRankGoal();
    const courseProgress = document.querySelector("#rankCourseProgress");
    courseProgress.hidden = !personal || !clearedCount();
    if (!courseProgress.hidden) courseProgress.textContent = "停车护照 · 已过 " + clearedCount() + " / " + LEVELS.length + " 关 · " + totalBestStars() + " 星";
    const overall = ranking.vehicle === "overall";
    const board = RANK_BOARDS[ranking.vehicle]; const period = "all";
    document.querySelector('[data-rank-vehicle="overall"]').hidden = personal;
    document.querySelector("#rankOverallRule").hidden = !overall;
    document.querySelector("#rankBreakdown").hidden = true;
    ranking.rows = [];
    renderRankRows();
    rankScroll.scrollTop = 0;
    rankDetails.hidden = !personal;
    rankDetailsToggle.hidden = personal;
    rankDetailsToggle.setAttribute("aria-expanded", "false");
    document.querySelectorAll("[data-rank-vehicle]").forEach(function (button) { button.setAttribute("aria-pressed", String(button.dataset.rankVehicle === ranking.vehicle)); });
    document.querySelectorAll("[data-rank-period]").forEach(function (button) { button.setAttribute("aria-pressed", String(button.dataset.rankPeriod === period)); });
    document.querySelector("#rankViews").hidden = !rankAvailable();
    document.querySelectorAll("[data-rank-view]").forEach(function (button) { button.setAttribute("aria-pressed", String(button.dataset.rankView === ranking.view)); });
    rankRefresh.disabled = false;
    if (!rankAvailable() || ranking.view === "personal") { renderLocalChallengeRecords(); return; }
    document.querySelector("#rankPersonalPanel").hidden = true;
    document.querySelector("#leaderboardTitle").textContent = "停车排行榜";
    document.querySelector("#rankPeriods").hidden = true;
    document.querySelector("#rankRule").textContent = overall ? "三种车型的六项最高分分别相加，综合满分 1440 分；未完成的项目按 0 分计。" : "本车型六项挑战各取最高分相加，满分 480 分；未完成的项目按 0 分计。高分在前，同分先达成者优先。";
    rankRefresh.textContent = "刷新榜单"; rankRefresh.disabled = true;
    rankStatus.textContent = "榜单加载中…"; rankMine.textContent = "正在查询我的排名…";
    const read = (name, options) => rankRead(name, options, () => sequence === ranking.sequence, message => { rankStatus.textContent = message; });
    try {
      const results = await Promise.all([read("getRankList", { board: board, period: period }), read("getMyRank", { board: board, period: period })]);
      if (sequence !== ranking.sequence) return;
      const response = results[0]; const mine = results[1];
      if (!response || !Array.isArray(response.data)) throw new Error("invalid leaderboard response");
      if (response.data.some(function (entry) { return !entry || !Number.isInteger(entry.rank) || entry.rank < 1 || entry.rank > 100 || !Number.isFinite(entry.score) || (entry.nickname !== null && entry.nickname !== undefined && typeof entry.nickname !== "string"); })) throw new Error("invalid leaderboard entry");
      rankMine.textContent = renderMyRank(mine);
      ranking.rows = response.data.slice(0, 100); renderRankRows();
      rankStatus.textContent = ranking.rows.length ? (overall ? "综合榜" : VEHICLES[ranking.vehicle].label) + " · 前 " + ranking.rows.length + " 名" : "本期还没有成绩，来争第一位！";
      if (overall) {
        try {
          const scores = await readVehicleBests(read);
          if (sequence !== ranking.sequence) return;
          renderRankBreakdown(scores);
          if (!scores.includes(null) && mine.status !== "OVER_LIMIT") {
            const total = sumVehicleBests(scores);
            if ((mine.status === "EXACT" ? mine.score : 0) < total) rankStatus.textContent += " · 三车合计 " + total.toFixed(2) + " 分，下次通关后更新综合榜。";
          }
        } catch (error) {
          if (sequence !== ranking.sequence) return;
          if (rankForbidden(error)) throw error;
          rankStatus.textContent += " · 车型分数暂未查到，请稍后刷新。";
        }
      }
    } catch (error) {
      if (sequence !== ranking.sequence) return;
      // Stop the other in-flight reader from changing the terminal error message.
      ranking.sequence += 1; rankRefresh.disabled = false;
      ranking.rows = []; renderRankRows();
      rankMine.textContent = "本人排名暂未查到";
      if (rankForbidden(error)) {
        ranking.denied = true;
        renderChallengeLeaderboardEntry();
        syncHomeRank();
        await loadLeaderboard();
      } else rankStatus.textContent = error && error.errCode === 2002 ? "榜单仍在生成，请稍后刷新。" : "榜单加载失败，请稍后刷新。";
    } finally {
      if (sequence === ranking.sequence) rankRefresh.disabled = false;
    }
  }

  function openLeaderboard(origin, button, initialView = "public") {
    if (shareBusy || followBusy || leaderboardOverlay.classList.contains("is-visible")) return;
    ranking.origin = origin; ranking.focus = button; ranking.vehicle = rankAvailable() ? "overall" : game.vehicle;
    ranking.view = rankAvailable() ? "public" : "personal";
    if (initialView === "personal") {
      const rows = personalChallengeRows(RANK_VEHICLES);
      const best = bestScoredRow(rows) || rows.find(row => row.entry && row.entry.clears);
      ranking.vehicle = best ? best.vehicle : challengePreference.vehicle;
      ranking.view = "personal";
    }
    origin.inert = true;
    origin.setAttribute("aria-hidden", "true");
    leaderboardOverlay.inert = false;
    leaderboardOverlay.classList.add("is-visible"); leaderboardOverlay.setAttribute("aria-hidden", "false");
    loadLeaderboard();
    focusRevealedOverlay(leaderboardOverlay, document.querySelector("#closeLeaderboard"));
  }

  function closeLeaderboard(restoreFocus = true) {
    if (!leaderboardOverlay.classList.contains("is-visible")) return;
    ranking.sequence += 1;
    const origin = ranking.origin;
    const button = ranking.focus;
    ranking.origin = null; ranking.focus = null;
    origin.inert = false;
    origin.removeAttribute("aria-hidden");
    leaderboardOverlay.inert = true;
    leaderboardOverlay.classList.remove("is-visible"); leaderboardOverlay.setAttribute("aria-hidden", "true");
    if (origin === startOverlay && !clubHome.hidden) syncHomeRank(true);
    if (restoreFocus) focusRevealedOverlay(origin, button.disabled ? document.querySelector("#clubRanks") : button);
  }

  function focusRevealedOverlay(overlay, control) {
    function focusWhenReady(event) {
      if (event && event.target !== overlay) return;
      if (!overlay.classList.contains("is-visible") || typeof control.focus !== "function") {
        overlay.removeEventListener("transitionend", focusWhenReady); return;
      }
      control.focus();
      if (document.activeElement === control) overlay.removeEventListener("transitionend", focusWhenReady);
    }
    overlay.addEventListener("transitionend", focusWhenReady);
    requestAnimationFrame(function () { focusWhenReady(); });
  }

  function openParkingRules() {
    if (activeRulesOverlay || game.state !== "ready" || !startOverlay.classList.contains("is-visible")
        || shareBusy || followBusy) return;
    const course = currentLevel();
    const overlay = course ? courseRulesOverlay : challengeRulesOverlay;
    const target = game.layout.parkingTarget;
    document.querySelector(course ? "#coursePoseSlot" : "#challengePoseSlot").appendChild(document.querySelector("#parkingExample"));
    document.querySelector("#exampleBay").style.transform = "translate(-50%, -50%) rotate(" + target.angle + "rad)";
    document.querySelector("#exampleCar").src = VEHICLE_ART[playerVehicleArt()].src;
    document.querySelector("#exampleHeading").textContent = requiredHeading(target);
    activeRulesOverlay = overlay;
    startOverlay.inert = true;
    startOverlay.setAttribute("aria-hidden", "true");
    overlay.classList.add("is-visible");
    overlay.setAttribute("aria-hidden", "false");
    overlay.querySelector(".rules-modal-body").scrollTop = 0;
    focusRevealedOverlay(overlay, overlay.querySelector(".dialog-close"));
  }

  function closeParkingRules() {
    const overlay = activeRulesOverlay;
    if (!overlay) return;
    activeRulesOverlay = null;
    overlay.classList.remove("is-visible");
    startOverlay.inert = false;
    startOverlay.removeAttribute("aria-hidden");
    const trigger = overlay === courseRulesOverlay ? courseRulesButton : challengeRulesButton;
    trigger.focus();
    overlay.setAttribute("aria-hidden", "true");
  }

  /* ---------------- 流程 ---------------- */

  function applyLevel(id) {
    const mission = LEVELS[id - 1];
    if (!mission) return;
    game.levelId = id; game.vehicle = mission.vehicle; game.mode = mission.mode;
    game.difficulty = "easy";
  }
  // A passport stamp is earned from the three existing course records in a chapter.
  const stampNames = ["入库新手", "街头好手", "送货达人", "重载高手"];
  const passportStamps = document.querySelector("#passportStamps");
  const stampSlots = CHALLENGES.chapters.map(function (chapter, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.passportChapter = String(index);
    const seal = document.createElement("b");
    seal.className = "passport-seal";
    seal.textContent = stampNames[index];
    const count = document.createElement("small");
    button.append(seal, count);
    passportStamps.appendChild(button);
    return { button, count };
  });

  function chapterRecord(index) {
    const levels = LEVELS.filter(level => level.chapter === index);
    const clears = levels.filter(level => progress[level.id] && progress[level.id].clears > 0).length;
    return { levels, clears, complete: clears === levels.length };
  }

  function passportTarget(levels) {
    const playable = levels.filter(level => canPlayLevel(level.id));
    return playable.find(level => !progress[level.id] || !progress[level.id].clears)
      || playable.find(level => progress[level.id].bestStars < 3)
      || playable[0] || levels[0];
  }

  function renderPassport() {
    let earned = 0;
    stampSlots.forEach(function (slot, index) {
      const record = chapterRecord(index);
      if (record.complete) earned++;
      slot.button.classList.toggle("is-stamped", record.complete);
      slot.count.textContent = record.complete ? "已盖章" : record.clears + " / " + record.levels.length + " 关";
      slot.button.setAttribute("aria-label", CHALLENGES.chapters[index] + "，" + stampNames[index] + "，" + slot.count.textContent + "，进入本章");
    });
    document.querySelector("#passportProgress").textContent = earned === stampSlots.length
      ? "四章印章已集齐" : "已集 " + earned + " / " + stampSlots.length + " 枚";
  }

  function renderCampaign() {
    // Rendering replaces the buttons. Keep keyboard focus on the same choice.
    const currentFocus = document.activeElement;
    const focusKeys = currentFocus ? currentFocus.dataset : {};
    let replacementFocus = null;
    campaignProgress.textContent = clearedCount() + " / " + LEVELS.length + " 关 · " + totalBestStars() + " / " + LEVELS.length * 3 + " 星";
    chapterPicker.textContent = "";
    CHALLENGES.chapters.forEach(function (title, index) {
      const button = document.createElement("button");
      button.type = "button"; button.dataset.chapter = String(index);
      button.className = "chapter-option" + (index === selectedChapter ? " is-selected" : "");
      button.setAttribute("aria-pressed", String(index === selectedChapter));
      const number = document.createElement("span");
      number.textContent = String(index + 1).padStart(2, "0");
      const label = document.createElement("span");
      label.textContent = title;
      button.append(number, " ", label);
      chapterPicker.appendChild(button);
      if (focusKeys.chapter === button.dataset.chapter) replacementFocus = button;
    });
    levelList.textContent = "";
    LEVELS.filter(function (mission) { return mission.chapter === selectedChapter; }).forEach(function (mission) {
      const button = document.createElement("button");
      const entry = progress[mission.id];
      button.type = "button"; button.dataset.level = String(mission.id);
      button.className = "level-option" + (mission.id === game.levelId ? " is-selected" : "");
      button.setAttribute("aria-pressed", String(mission.id === game.levelId));
      const number = document.createElement("b"); number.textContent = String(mission.id).padStart(2, "0");
      const title = document.createElement("span"); title.textContent = mission.title;
      const stars = document.createElement("small"); stars.textContent = entry && entry.clears ? "★".repeat(entry.bestStars) + "☆".repeat(3 - entry.bestStars) : "待挑战";
      button.append(number, title, stars); levelList.appendChild(button);
      if (focusKeys.level === button.dataset.level) replacementFocus = button;
    });
    const mission = currentLevel();
    if (mission && mission.chapter !== selectedChapter) {
      levelDetail.textContent = "本章尚未解锁 · 完成前面的关卡后开启。";
      vehicleNote.textContent = "可以先去停车挑战，试开小货车和大卡车。";
      startButtonLabel.textContent = "继续第 " + mission.id + " 关 · " + mission.title;
    } else if (mission) {
      levelDetail.textContent = "第 " + mission.id + " 关 · " + VEHICLES[mission.vehicle].label + " · " + mission.time + " 秒\n" + mission.hint;
      vehicleNote.textContent = VEHICLES[mission.vehicle].note;
    }
    if (replacementFocus && !replacementFocus.disabled) replacementFocus.focus({ preventScroll: true });
  }
  function syncSetupUi() {
    const mission = currentLevel();
    if (setupChaseGoal && (mission || setupChaseGoal.vehicle !== game.vehicle ||
      setupChaseGoal.mode !== game.mode || setupChaseGoal.difficulty !== game.difficulty)) setupChaseGoal = null;
    document.querySelector("#posterCopy").textContent = mission
      ? (chapterRecord(selectedChapter).complete ? "「" + stampNames[selectedChapter] + "」已盖章。点车位重跑，刷新星数。" : "停好本章三关，把「" + stampNames[selectedChapter] + "」盖进护照。")
      : setupChaseGoal ? setupChaseGoal.hint : "选好车型和科目，在随机车位挑战最高分。";
    const compactGoal = Boolean(setupChaseGoal && !setupChaseGoal.editing);
    setupScreen.classList.toggle("is-custom-challenge", !mission && !setupChaseGoal);
    setupScreen.classList.toggle("has-recommendation", compactGoal);
    freePanel.classList.toggle("is-recommended", compactGoal);
    document.querySelector("#recommendedRun").hidden = !setupChaseGoal;
    document.querySelector("#challengeSetupBody").hidden = compactGoal;
    document.querySelector("#difficultyDock").hidden = Boolean(mission);
    if (setupChaseGoal) {
      document.querySelector("#recommendedCar").src = VEHICLE_ART[playerVehicleArt()].src;
      document.querySelector("#recommendedMode").textContent = MODES[game.mode].label;
      document.querySelector("#recommendedVehicle").textContent = VEHICLES[game.vehicle].label + " · " + DIFFICULTIES[game.difficulty].label;
      const edit = document.querySelector("#editRecommendation");
      edit.textContent = compactGoal ? "换配置" : "收起";
      edit.setAttribute("aria-expanded", String(!compactGoal));
    }
    syncDifficultyBadge();
    startStamp.textContent = mission ? (ordinaryCoursesCleared() ? "课程已毕业" : "停车护照 · 第 " + (selectedChapter + 1) + " 章") : setupChaseGoal ? (setupChaseGoal.target.kind === "lead" ? "扩大领先" : "追分挑战") : "随机车位";
    startButtonLabel.textContent = mission ? "挑战 " + String(mission.id).padStart(2, "0") + " " + mission.title : "开始挑战";
    posterCard.classList.toggle("has-played", totalPlays() > 0);
    posterCard.classList.toggle("is-challenge", !mission);
    startOverlay.classList.toggle("is-challenge", !mission);
    courseRulesButton.hidden = !mission;
    challengeRulesButton.hidden = Boolean(mission);
    renderChallengeLeaderboardEntry();
    campaignPanel.hidden = !mission; freePanel.hidden = Boolean(mission);
    campaignProgress.hidden = !mission;
    modeButtons.forEach(function (button) { const selected = button.dataset.mode === game.mode; button.classList.toggle("is-selected", selected); button.setAttribute("aria-checked", String(selected)); });
    difficultyButtons.forEach(function (button) {
      const selected = button.dataset.difficulty === game.difficulty; button.classList.toggle("is-selected", selected); button.setAttribute("aria-checked", String(selected));
      button.querySelector("b").textContent = challengeTimeLimit(game.vehicle, button.dataset.difficulty) + " 秒";
      button.querySelector("small").textContent = DIFFICULTIES[button.dataset.difficulty].detail;
    });
    vehicleButtons.forEach(function (button) { const selected = button.dataset.vehicle === game.vehicle; button.classList.toggle("is-selected", selected); button.setAttribute("aria-checked", String(selected)); });
    document.querySelector("#pauseRestartLabel").textContent = mission ? "原场地重新挑战" : parkingRules().failOnContact ? "同一场地重新挑战" : "换一张随机场地";
    const rules = currentRules();
    const parking = parkingRules();
    const challengeLimit = document.querySelector("#challengeLimit");
    challengeLimit.hidden = Boolean(mission);
    if (!mission) {
      challengeLimit.textContent = "限时 " + rules.time + " 秒";
      document.querySelector("#challengeStartSummary").textContent = DIFFICULTIES[game.difficulty].label + " · " + challengeLimit.textContent;
      document.querySelector("#challengeDetail").textContent = VEHICLES[game.vehicle].label + " · " + MODES[game.mode].label + " · " + rules.time + " 秒\n" + DIFFICULTIES[game.difficulty].summary + " · 最高 " + CHALLENGE_CAP[game.difficulty] + " 分";
      document.querySelector("#challengeRulesContext").textContent = VEHICLES[game.vehicle].label + " · " + MODES[game.mode].label
        + " · " + DIFFICULTIES[game.difficulty].label + " · " + challengeLimit.textContent;
      document.querySelector("#challengeParkingRule").textContent = "车尾先倒入，整车进黄框，"
        + requiredHeading(game.layout && game.layout.parkingTarget) + "。";
      document.querySelector("#challengeRulesAngle").textContent = "小于 " + parking.alignDegrees + "°";
      document.querySelector("#challengeRulesHold").textContent = parking.stableTime + " 秒";
      document.querySelector("#rulesImpactPenalty").textContent = String(parking.impactPenalty);
      document.querySelector("#challengeImpactDeduction").hidden = Boolean(parking.failOnContact);
      document.querySelector("#challengeScrapeDeduction").hidden = Boolean(parking.failOnContact);
      document.querySelector("#challengeHardcoreRule").hidden = !parking.failOnContact;
    } else {
      document.querySelector("#courseRulesContext").textContent = String(mission.id).padStart(2, "0") + " " + mission.title
        + " · " + VEHICLES[game.vehicle].label + " · 限时 " + mission.time + " 秒";
      document.querySelector("#courseRulesMission").textContent = mission.hint;
      document.querySelector("#courseRulesParking").textContent = "车尾先倒入，整车进黄框，"
        + requiredHeading(game.layout && game.layout.parkingTarget) + "。";
      const exitTarget = game.layout && game.layout.exitTarget;
      const courseExit = document.querySelector("#courseRulesExit");
      courseExit.hidden = !exitTarget;
      if (exitTarget) courseExit.textContent = "驶入绿色出口时，" + requiredHeading(exitTarget) + "，整车进框并停稳。";
      document.querySelector("#courseRulesAngle").textContent = "小于 " + parking.alignDegrees + "°";
      document.querySelector("#courseRulesHold").textContent = parking.stableTime + " 秒";
      document.querySelector("#courseRulesPenalty").textContent = "正面撞击罚 " + parking.impactPenalty + " 秒。";
      document.querySelector("#courseRulesStarTime").textContent = mission.starTime + " 秒内";
    }
    renderCampaign(); renderStartRecord();
    if (mission) {
      const art = VEHICLE_ART[playerVehicleArt()].src;
      document.querySelector("#courseVehicle").src = art;
      levelList.style.setProperty("--route-car", 'url("' + art + '")');
      document.querySelector("#courseStarGoal").textContent = "★★★  零碰撞，" + mission.starTime + " 秒内通关";
    }
    startButton.disabled = followBusy;
    startCloseButton.disabled = followBusy;
    startCloseButton.setAttribute("aria-label", suspendedRun ? "关闭选关，继续当前关卡" : "收起关卡选择，查看场地");
    startCloseButton.title = suspendedRun ? "继续当前关卡" : "查看场地";
    document.querySelector("#sceneActionLabel").textContent = suspendedRun ? "继续本局" : "查看场地";
    document.querySelector("#setupTitle").textContent = mission ? CHALLENGES.chapters[selectedChapter] : setupChaseGoal ? setupChaseGoal.title : "停车挑战";
    const next = passportTarget(LEVELS);
    const best = progress[next.id];
    const chasing = Boolean(best && best.clears && best.bestStars < 3);
    document.querySelector("#yardBayNumber").textContent = String(next.id).padStart(2, "0");
    renderPassport();
    renderHomeScore();
    document.querySelector("#homeStars").textContent = totalBestStars() + " / " + LEVELS.length * 3;
    document.querySelector("#quickCaption").textContent = suspendedRun ? "当前局已暂停" : chasing ? "补星目标 · " + best.bestStars + " / 3 星" : "第 " + (next.chapter + 1) + " 章 · " + CHALLENGES.chapters[next.chapter];
    document.querySelector("#quickMission").textContent = suspendedRun ? VEHICLES[suspendedRun.game.vehicle].label : "第 " + String(next.id).padStart(2, "0") + " 关 · " + next.title;
    if (!suspendedRun && chasing && validClear(best.lastClear)) {
      const goal = courseStarGoal(best.lastClear, next.starTime, true);
      if (goal) document.querySelector("#quickMission").textContent = String(next.id).padStart(2, "0") + " " + next.title + " · " + goal;
    }
    document.querySelector("#quickPlayLabel").textContent = suspendedRun ? "继续当前局" : chasing ? "挑战三星" : allCleared() ? "再跑一趟" : totalPlays() ? "继续闯关" : "开始闯关";
  }
  function selectSetup(mode, difficulty, autostart) {
    if (autostart && !canStartInOrientation()) return;
    if (mode && MODES[mode]) game.mode = mode;
    if (difficulty && DIFFICULTIES[difficulty]) game.difficulty = difficulty;
    rememberChallengePreference();
    if (game.journey === "campaign") applyLevel(game.levelId);
    resetGame(Boolean(autostart));
  }

  function resetGame(autostart = true, reuseMap = false) {
    if (shareBusy) return;
    if (autostart && !canStartInOrientation()) return;
    pendingResultCues.clear();
    clearSceneView();
    clearParkingHelp();
    game.parkingHelp.shown = false;
    game.correctionWait = 0;
    game.correction = null;
    if (autostart && currentLevel() && !canPlayLevel(game.levelId)) autostart = false;
    rescueOverlay.classList.remove("is-visible");
    game.bonusTime = 0;
    game.rescueDeadline = 0;
    game.rescueUsed = false;
    game.rescueSnapshot = null;
    game.resumeCountdown = 0;
    game.resultRecorded = false;
    game.rankSubmission = null;
    game.rankDeparture = null;
    if (autostart && !currentLevel() && rankAvailable()) {
      game.rankDeparture = {};
      captureDeparture(game.rankDeparture);
    }
    const chase = setupChaseGoal;
    game.chaseTarget = autostart && !currentLevel() && chase && chase.vehicle === game.vehicle &&
      chase.mode === game.mode && chase.difficulty === game.difficulty ? chase.target : null;
    if (game.journey === "campaign") applyLevel(game.levelId);
    const level = currentRules();
    const sameSetup = game.map && game.map.mode === game.mode && game.map.difficulty === game.difficulty && game.map.vehicle === game.vehicle && game.map.levelId === (currentLevel() ? game.levelId : null);
    if (!reuseMap || !sameSetup) game.map = makeMap();
    game.layout = projectMap(game.map);
    game.state = autostart ? "playing" : "ready";
    game.timeLimit = level.time;
    game.timeLeft = level.time;
    game.elapsed = 0;
    game.playerMarker.introLeft = PLAYER_MARKER_DELAY;
    game.playerMarker.idleTime = 0;
    game.playerMarker.bobTime = 0;
    game.stage = currentLevel() && currentLevel().layout === "final" ? "checkpoint" : "park";
    game.reverseEntered = false;
    game.lastParkingOverlap = false;
    game.firstBayReached = false;
    game.rearEntryHintUntil = null;
    game.actualSteer = 0;
    game.penalty = 0;
    game.hits = 0;
    game.scrapes = 0;
    game.stableTime = 0;
    game.skidCueCooldown = 0;
    game.ringCueCooldown = 0;
    clearDirectionWarning();
    game.collisionCooldown = 0;
    game.scrapeCooldown = 0;
    game.penaltyGrace = 0;
    game.flash = 0;
    game.driveDirection = -1;
    game.successFx = 0;
    game.failureFx = null;
    game.contactHistory.length = 0;
    game.guide.earlyRelease = "ready";
    const needsIntro = autostart && !introSeen();
    game.guide.firstDrive = needsIntro && currentLevel() && game.levelId === 1 ? "ready" : "";
    game.guide.active = needsIntro && !game.guide.firstDrive;
    game.guide.step = 0;
    game.guide.holdTimer = 0;
    lastCountdownSecond = null;
    game.particles.length = 0;
    game.contactFx.life = 0;
    game.recoil.vx = 0;
    game.recoil.vy = 0;
    game.skidMarks.length = 0;
    game.tank.x = -getTankSize() * 0.82;
    game.tank.y = game.layout.roadTop + (game.layout.roadBottom - game.layout.roadTop) * 0.44;
    game.tank.crushedCar = false;
    game.tank.crushedScene = false;
    game.tank.endTimer = 0;
    game.tank.smokeTimer = 0;
    input.steer = 0;
    input.steerTarget = 0;
    heldSteerKeys.ArrowLeft = heldSteerKeys.ArrowRight = false;
    input.gas = false;
    input.brake = false;
    input.steerPointer = null;
    input.steerPointerAngle = null;
    input.steerDragDegrees = 0;
    input.steerReturnRate = 0;
    gasButton.classList.remove("is-pressed");
    brakeButton.classList.remove("is-pressed");
    resetCar();
    refreshParkStatus();
    pauseOverlay.classList.remove("is-visible");
    drivingHelpOverlay.classList.remove("is-visible");
    resultOverlay.classList.remove("is-visible");
    controlsEl.classList.toggle("is-disabled", !autostart);
    pauseButton.hidden = !autostart;
    gameEl.classList.toggle("is-live", autostart);
    gameEl.classList.remove("is-shaking");
    hudCache.guiding = null;
    hudCache.timerLabel = null;
    syncGuideUi();
    updateHud();
    syncSetupUi();
    setEngine(false);
    setTankRumble(false);
  }

  async function startGame(confirmed = false) {
    if (shareBusy || followBusy) return;
    if (!canStartInOrientation()) return;
    if (currentLevel() && !canPlayLevel(game.levelId)) return;
    if (suspendedRun && confirmed !== true) {
      const previous = suspendedRun.game;
      const same = previous.journey === game.journey && (game.journey === "campaign" ? previous.levelId === game.levelId : previous.vehicle === game.vehicle && previous.mode === game.mode && previous.difficulty === game.difficulty);
      switchLevelCopy.textContent = (same ? "重新开始将终止当前这局。" : "进入所选关卡将终止当前这局。") + "本局进度不会保留，已获得的成绩不受影响。";
      switchLevelConfirm.textContent = same ? "终止并重新开始" : "终止并进入新关卡";
      startOverlay.classList.remove("is-visible");
      switchLevelOverlay.classList.add("is-visible");
      if (typeof switchLevelCancel.focus === "function") switchLevelCancel.focus();
      return;
    }
    initAudio();
    suspendedRun = null;
    switchLevelOverlay.classList.remove("is-visible");
    startOverlay.classList.remove("is-visible");
    // 沿用开始页预览的那张场地，避免点开始后场地突然变了
    resetGame(true, true);
    // The mission line (or tutorial strip) already explains the opening action.
  }

  function pauseGame() {
    if (game.state !== "playing") return;
    game.state = "paused";
    heldSteerKeys.ArrowLeft = heldSteerKeys.ArrowRight = false;
    input.gas = false;
    input.brake = false;
    input.steerTarget = 0;
    input.steerPointer = null;
    input.steerPointerAngle = null;
    input.steerDragDegrees = input.steer * 360;
    input.steerReturnRate = 0;
    gasButton.classList.remove("is-pressed");
    brakeButton.classList.remove("is-pressed");
    controlsEl.classList.add("is-disabled");
    pauseButton.hidden = true;
    const mode = MODES[game.mode];
    const level = currentRules();
    if (game.guide.active) pauseSummary.textContent = `${mode.label} · 教学中 · 还没开始计时`;
    else pauseSummary.textContent = `${challengeLabel({ levelId: currentLevel() ? game.levelId : null, vehicle: game.vehicle, mode: game.mode, difficulty: game.difficulty })} · 剩余 ${game.timeLeft.toFixed(1)} 秒`;
    hideToast();
    pauseOverlay.classList.add("is-visible");
    if (contactBus) contactBus.gain.setValueAtTime(0, audioCtx.currentTime);
    setEngine(false);
    setTankRumble(false);
  }

  function resumeGame() {
    if (game.state !== "paused" || drivingHelpOverlay.classList.contains("is-visible")) return;
    if (!canStartInOrientation()) return;
    game.state = "playing";
    pauseOverlay.classList.remove("is-visible");
    controlsEl.classList.remove("is-disabled");
    pauseButton.hidden = false;
    lastFrame = performance.now();
    game.penaltyGrace = Math.max(game.penaltyGrace, 0.4);
    setEngine(Math.abs(game.car.speed) > 1);
  }

  function showDrivingHelpMode(keyboard) {
    document.querySelector("#touchHelp").hidden = keyboard;
    document.querySelector("#keyboardHelp").hidden = !keyboard;
    touchHelpButton.setAttribute("aria-pressed", String(!keyboard));
    keyboardHelpButton.setAttribute("aria-pressed", String(keyboard));
  }

  function openDrivingHelp() {
    if (game.state !== "paused" || !pauseOverlay.classList.contains("is-visible")) return;
    showDrivingHelpMode(keyboardDriving);
    document.querySelector("#drivingHelpSummary").textContent = pauseSummary.textContent;
    pauseOverlay.classList.remove("is-visible");
    drivingHelpOverlay.classList.add("is-visible");
    drivingHelpOverlay.querySelector(".rules-modal-body").scrollTop = 0;
    focusRevealedOverlay(drivingHelpOverlay, keyboardDriving ? keyboardHelpButton : touchHelpButton);
  }

  function returnToPause() {
    if (!drivingHelpOverlay.classList.contains("is-visible")) return;
    drivingHelpOverlay.classList.remove("is-visible");
    pauseOverlay.classList.add("is-visible");
    focusRevealedOverlay(pauseOverlay, drivingHelpButton);
  }

  function exitPausedGame() {
    if (game.state !== "paused") return;
    returnToLevelSelect();
  }

  function returnToLevelSelect() {
    if (shareBusy || followBusy) return;
    if (!suspendedRun && ["playing", "paused", "rescue", "resuming"].includes(game.state)) {
      if (game.state === "playing") pauseGame();
      suspendedRun = { game: JSON.parse(JSON.stringify(game)), steer: input.steer, chapter: selectedChapter, width: W, height: H };
      suspendedRun.game.rankDeparture = game.rankDeparture;
    }
    showSetupScreen(true);
    resetGame(false);
    hideToast();
    startOverlay.classList.add("is-visible");
    if (typeof startButton.focus === "function") startButton.focus();
  }

  function cancelLevelSwitch() {
    switchLevelOverlay.classList.remove("is-visible");
    startOverlay.classList.add("is-visible");
    if (typeof startButton.focus === "function") startButton.focus();
  }

  function continueSuspendedRun() {
    if (!suspendedRun || shareBusy || followBusy) return;
    const saved = suspendedRun;
    suspendedRun = null;
    Object.keys(game).forEach(function (key) { delete game[key]; });
    Object.assign(game, saved.game);
    selectedChapter = saved.chapter;
    input.steer = saved.steer;
    input.steerTarget = 0;
    input.steerDragDegrees = input.steer * 360;
    clearSceneView();
    startOverlay.classList.remove("is-visible");
    switchLevelOverlay.classList.remove("is-visible");
    if (W !== saved.width || H !== saved.height) resize();
    gameEl.classList.add("is-live");
    syncSetupUi();
    syncGuideUi();
    if (game.state === "paused") {
      pauseOverlay.classList.add("is-visible");
      resumeGame();
    } else {
      renderRescue();
      rescueOverlay.classList.add("is-visible");
    }
    lastFrame = performance.now();
    updateHud();
  }

  function clearSceneView() {
    dismissedOverlay = null;
    reviewPose = null;
    contactTimeline.hidden = true;
    sceneReturn.hidden = true;
    gameEl.classList.remove("is-viewing-scene");
  }

  function closeSceneDialog(overlay, copy, label) {
    if (shareBusy || followBusy || !overlay.classList.contains("is-visible")) return;
    if (overlay === resultOverlay) pendingResultCues.clear();
    dismissedOverlay = overlay;
    overlay.classList.remove("is-visible");
    sceneReturnCopy.textContent = copy;
    sceneReturnButton.textContent = label;
    sceneReturn.hidden = false;
    gameEl.classList.add("is-viewing-scene");
    hideToast();
    if (typeof sceneReturnButton.focus === "function") sceneReturnButton.focus();
  }

  function reopenSceneDialog() {
    if (!dismissedOverlay) return;
    const overlay = dismissedOverlay;
    clearSceneView();
    if (overlay === rescueOverlay) renderRescue();
    if (overlay === resultOverlay) renderGrowthActions();
    overlay.classList.add("is-visible");
    if (overlay === resultOverlay) refreshResultSkinGift();
    const closeButton = overlay === startOverlay ? startCloseButton : overlay === rescueOverlay ? rescueCloseButton : resultCloseButton;
    if (typeof closeButton.focus === "function") closeButton.focus();
  }

  function closeSetupDialog() {
    if (suspendedRun) { continueSuspendedRun(); return; }
    if (game.state === "ready") closeSceneDialog(startOverlay, "查看场地中 · 尚未开始计时", "返回关卡选择");
  }

  function closeRescueDialog() {
    if (game.state === "rescue") closeSceneDialog(rescueOverlay, "现场已暂停 · 救场机会保留", "返回救场");
  }

  function closeResultDialog() {
    if (game.state !== "success" && game.state !== "failed") return;
    const contact = game.failureFx && game.failureFx.contact;
    closeSceneDialog(resultOverlay, contact ? "接触现场回看 · 红圈为首次接触点" : "本局已结束 · 正在查看现场", "查看结算");
    if (!contact || dismissedOverlay !== resultOverlay || !contact.before.length) return;
    contactTimeline.hidden = false;
    selectContactTime(2);
  }

  function selectContactTime(index) {
    const before = game.failureFx.contact.before;
    reviewPose = before[index] || null;
    contactTimes.forEach(function (button, i) {
      const frame = before[i];
      button.hidden = i < 2 && !frame;
      button.setAttribute("aria-pressed", String(i === index));
      if (frame) button.textContent = "前 " + frame.seconds + " 秒";
    });
    sceneReturnCopy.textContent = reviewPose ? "接触前 " + reviewPose.seconds + " 秒 · 观察车身间距" : "接触现场回看 · 红圈为首次接触点";
  }

  function closeRotateDialog() {
    rotateOverlay.classList.remove("is-visible");
    rotateOverlay.setAttribute("aria-hidden", "true");
  }

  function canStartInOrientation() {
    if (!orientationBlocked) return true;
    showToast("请先转回竖屏，再继续停车", 2);
    return false;
  }

  function showToast(message, duration = 1.25) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    toastTimer = duration;
  }

  function hideToast() {
    toastTimer = 0;
    toastEl.classList.remove("is-visible");
  }

  /* ---------------- HUD ---------------- */

  const hudCache = {
    stars: null,
    speed: null,
    pedalMotion: null,
    moving: null,
    timer: null,
    timerLabel: null,
    countdownNotice: null,
    urgent: null,
    guiding: null,
    mission: null,
    alignment: null,
    wheel: null,
    steer: null,
    turnWheelState: null,
    turnWheelRemaining: null,
  };

  function brakingAgainstMotion(speed) {
    return (speed > 0 && input.brake && !input.gas) || (speed < 0 && input.gas && !input.brake);
  }

  function pedalMotionText(speed, braking) {
    if (Math.abs(speed) < 0.1) return "已停稳";
    if (braking) return speed > 0 ? "向前减速" : "向后减速";
    return speed > 0 ? "正在前进" : "正在倒车";
  }

  function updateHud() {
    syncFailureActions();
    const hideDetourHint = game.state !== "playing" || game.guide.active || !game.layout || game.layout.kind !== "street-detour";
    if (detourHint.hidden !== hideDetourHint) detourHint.hidden = hideDetourHint;
    const speed = game.car.speed / (game.layout ? game.layout.scale : 1);
    const driving = game.state === "playing" && !game.guide.active && game.guide.firstDrive !== "ready";
    const braking = driving && Math.abs(speed) >= 0.1 && brakingAgainstMotion(speed);
    const motionText = driving ? pedalMotionText(speed, braking) : "右手 · 速度";
    if (hudCache.pedalMotion !== motionText) {
      hudCache.pedalMotion = motionText;
      pedalMotion.textContent = motionText;
      pedalMotion.classList.toggle("is-braking", braking);
    }
    const speedKmh = Math.round(Math.abs(speed) * SPEED_TO_KMH);
    if (hudCache.speed !== speedKmh) {
      hudCache.speed = speedKmh;
      speedValue.textContent = String(speedKmh);
      speedMeter.setAttribute("aria-valuenow", String(speedKmh));
    }
    const moving = speedKmh > 0;
    if (hudCache.moving !== moving) {
      hudCache.moving = moving;
      speedMeter.classList.toggle("is-moving", moving);
    }
    const timerText = game.timeLeft.toFixed(1);
    if (hudCache.timer !== timerText) {
      hudCache.timer = timerText;
      timerEl.textContent = timerText;
    }
    const waitingForPedal = game.guide.firstDrive === "ready";
    const guiding = game.guide.active || waitingForPedal;
    const course = currentLevel();
    const possibleStars = course && !guiding && game.state === "playing" && game.timeLeft > 0
      ? rateRun(game.elapsed, game.hits, game.scrapes, course.starTime) : 0;
    if (hudCache.stars !== possibleStars) {
      hudCache.stars = possibleStars;
      liveStars.hidden = possibleStars === 0;
      liveStars.textContent = "可拿 " + "★".repeat(possibleStars) + "☆".repeat(3 - possibleStars);
      liveStars.setAttribute("aria-label", "通关最高可得 " + possibleStars + " 星");
    }
    const labelText = waitingForPedal ? "踩下踏板计时" : guiding ? "教学中" : game.failureFx && game.failureFx.contact && (game.state === "assessment" || game.state === "failed") ? "接触时剩余" : "考核剩余";
    if (hudCache.timerLabel !== labelText) {
      hudCache.timerLabel = labelText;
      timerLabel.textContent = labelText;
    }
    if (hudCache.guiding !== guiding) {
      hudCache.guiding = guiding;
      timerBox.classList.toggle("is-practice", guiding);
    }
    // Only announce meaningful thresholds; the visual timer can update at 10 Hz.
    const remaining = Math.ceil(game.timeLeft);
    const countdownNotice = game.state !== "playing" || guiding || remaining <= 0 || remaining > 10 ? 0
      : remaining <= 1 ? 1 : remaining <= 3 ? 3 : remaining <= 5 ? 5 : 10;
    if (hudCache.countdownNotice !== countdownNotice) {
      hudCache.countdownNotice = countdownNotice;
      document.querySelector("#countdownAnnouncement").textContent = countdownNotice ? "考核还剩 " + remaining + " 秒" : "";
    }
    const urgent = game.state === "playing" && !guiding && game.timeLeft <= 8;
    if (hudCache.urgent !== urgent) {
      hudCache.urgent = urgent;
      timerBox.classList.toggle("is-urgent", urgent);
    }
    syncParkingHelp();
    missionEl.classList.toggle("is-entry-warning", invalidCompletedEntry());
    const wheelCue = firstTurnWheelState();
    if (game.guide.earlyRelease === "showing" && (wheelCue !== "turn" || input.brake)) game.guide.earlyRelease = "done";
    syncTurnWheelCue(wheelCue);
    const mission = missionMessage(wheelCue);
    missionEl.classList.toggle("is-early-release", game.guide.earlyRelease === "showing" && mission === earlyReleaseCopy());
    if (hudCache.mission !== mission) {
      hudCache.mission = mission;
      missionText.textContent = mission;
    }
    syncThumbHints();
    syncHellAlignment();
  }

  function hellAlignmentState() {
    if (!game.layout || game.state !== "playing" || game.guide.active || !parkingRules().failOnContact) return null;
    const target = game.layout.parkingTarget, layout = game.layout;
    const dx = game.car.x - target.cx, dy = game.car.y - target.cy;
    const along = Math.abs(dx * target.fx + dy * target.fy);
    const across = Math.abs(dx * target.sx + dy * target.sy);
    if (along > target.halfLength + layout.carLength * .9 || across > target.halfWidth + layout.carWidth * 2) return null;
    const signed = normalizeAngle(game.car.angle - target.angle) * 180 / Math.PI;
    const error = Math.abs(signed), limit = parkingRules().alignDegrees;
    const aligned = angleDistance(game.car.angle, target.angle) < limit * Math.PI / 180 - 1e-10;
    // Never round a passing 1.99-degree pose up to the failing 2.0-degree boundary.
    const shown = (aligned ? Math.min(error, limit - .1) : error).toFixed(1);
    const value = error > 90 ? "车头反向 " + shown + "°" : (error < .05 ? "已对齐 " : signed > 0 ? "车身右偏 " : "车身左偏 ") + shown + "°";
    const goal = !aligned ? "需小于 " + limit + "°" : !game.park.inside ? "角度达标 · 整车进框" : !game.reverseEntered ? "请让车尾先倒入" : !game.park.stopped ? "角度达标 · 松脚停稳" : "角度达标 · 保持停稳";
    return { value: value, goal: goal, aligned: aligned };
  }

  function syncHellAlignment() {
    const state = invalidCompletedEntry() ? null : hellAlignmentState(), badge = document.querySelector("#hellAlignment");
    badge.hidden = !state;
    missionEl.classList.toggle("is-aligning", Boolean(state));
    if (!state) { hudCache.alignment = null; return; }
    const signature = state.value + state.goal + state.aligned;
    if (signature === hudCache.alignment) return;
    hudCache.alignment = signature;
    document.querySelector("#hellAlignmentValue").textContent = state.value;
    document.querySelector("#hellAlignmentGoal").textContent = state.goal;
    badge.classList.toggle("is-aligned", state.aligned);
  }

  function parkingHelpAvailable() {
    if (parkingRules().failOnContact) return false;
    if (game.state !== "playing" || game.guide.active || game.car.destroyed || !game.layout || game.stage === "exit") return false;
    const crossing = game.layout.street && game.layout.street.crossing;
    if (crossing && crossing.phase !== "clear") return false;
    // Match the countdown, including collision penalties. Tutorial and pauses use no time.
    if (game.elapsed + game.penalty <= game.timeLimit / 2 || game.timeLeft <= 0) return false;
    const layout = game.layout;
    const target = layout.parkingTarget;
    writeObb(probeCar, game.car.x, game.car.y, layout.carLength, layout.carWidth, game.car.angle);
    writeObb(probeOther, target.cx, target.cy, target.halfLength * 2, target.halfWidth * 2, target.angle);
    // Reaching any part of the bay is enough; this is not the stricter win condition.
    return !obbOverlap(probeCar, probeOther);
  }

  function clearParkingHelp() {
    game.parkingHelp.timeLeft = 0;
    game.parkingHelp.highlightLeft = 0;
    game.parkingHelp.message = "";
    game.parkingHelp.stage = "";
  }

  function syncParkingHelp() {
    const available = parkingHelpAvailable();
    if (!available || game.parkingHelp.stage !== game.stage) clearParkingHelp();
    if (available && !game.parkingHelp.shown) {
      game.parkingHelp.shown = true;
      game.parkingHelp.timeLeft = PARKING_HELP_DURATION;
      game.parkingHelp.highlightLeft = PARKING_HELP_HIGHLIGHT_DURATION;
      game.parkingHelp.message = parkingHelpMessage();
      game.parkingHelp.stage = game.stage;
      playParkingHelpSound();
    }
    const active = available && game.parkingHelp.timeLeft > 0;
    missionEl.classList.toggle("is-help", active || (game.state === "playing" && Boolean(game.correction)));
  }

  function parkingHelpMessage() {
    if (game.stage === "checkpoint") return "先让车身经过绿色检查区";
    const target = game.layout.parkingTarget;
    const dx = game.car.x - target.cx, dy = game.car.y - target.cy;
    const along = dx * target.fx + dy * target.fy;
    const across = Math.abs(dx * target.sx + dy * target.sy);
    const headingError = angleDistance(game.car.angle, target.angle);
    const tolerance = parkingRules().alignDegrees * Math.PI / 180;
    if (headingError < tolerance && across < target.halfWidth && along > target.halfLength) return "车尾已对准黄框，按住后退慢慢倒入";
    const nearby = Math.hypot(dx, dy) < target.halfLength + game.layout.carLength;
    if (nearby && headingError >= tolerance) return "先摆正车身，" + requiredHeading();
    if (!currentLevel() && game.difficulty === "hell") return game.mode === "reverse"
      ? "先绕开隔离带，留出转弯空间再对准窄车位"
      : "两端空间较窄，先对准车位再分次前后微调";
    const tips = {
      parallel: "先与车位前端并排，再向黄框低速倒入",
      tight: "空间较窄，分几次前进后退微调",
      diagonal: "绕开隔离带，让车尾对准斜列车位",
      garden: "先绕开花坛，给车头留出转弯空间",
      alley: "先在巷口外摆正，再低速倒入",
      exit: "先在巷外摆正，倒进黄框停稳",
      gate: "先在院外摆正，让车尾对准窄门",
      dock: "先留出转弯空间，让车尾对准卸货口",
      final: "检查已通过，让车尾对准黄色卸货口",
      pillar: "先向外借出空间，绕过立柱再倒库",
      "street-detour": "向上绕过货车，摆正倒入",
    };
    return tips[game.layout.kind] || "先留出转弯空间，让车尾对准黄框";
  }

  function syncThumbHints() {
    const active = game.state === "playing" && !game.car.destroyed;
    const firstDrive = game.guide.firstDrive;
    const leftHidden = !active || controlHintSeen.steer || Boolean(firstDrive);
    const rightHidden = !active || controlHintSeen.pedals || firstDrive === "driving";
    rightThumbHint.classList.toggle("points-to-reverse", firstDrive === "ready");
    if ((leftThumbHint.hidden && !leftHidden) || (rightThumbHint.hidden && !rightHidden)) {
      loadPanelImages(".thumb-hint");
    }
    if (leftThumbHint.hidden !== leftHidden) leftThumbHint.hidden = leftHidden;
    if (rightThumbHint.hidden !== rightHidden) rightThumbHint.hidden = rightHidden;
  }

  function noteDrivingInput(control) {
    if (control === "pedals" && game.guide.firstDrive === "ready") {
      game.guide.firstDrive = "driving";
      markIntroSeen();
    }
    controlHintSeen[control] = true;
    syncThumbHints();
  }

  function missionMessage(wheelCue) {
    if (game.state === "rescue" || game.state === "resuming") return "现场已暂停 · 教练，再给几秒";
    if (game.state === "assessment") return game.failureFx && game.failureFx.reason === "contact" ? "地狱模式 · 碰撞或剐蹭，挑战失败" : "时间到 · 考核不通过";
    if (game.state === "tank") return "没停进去。坦克来了。";
    if (game.state === "failed") return "本次考核不通过 · 再练一把";
    if (game.state === "success") return "停车完成 · 考核通过";
    if (game.state === "paused") return "游戏已暂停";
    if (game.state === "playing") {
      if (game.guide.active) return "教学中 · 暂不计时";
      if (game.guide.firstDrive === "ready") return keyboardDriving ? "按住 ↓ 后退，倒到黄线" : "按住后退，倒到黄线";
      if (invalidCompletedEntry()) return "车头先入无效！驶出后车尾倒入";
      if (game.park.wrongDirection) return parkingHint();
      if (game.correction) return game.correction.coast ? "松开踏板，让车滑到箭头处" : game.correction.message;
      if (game.guide.firstDrive === "driving") {
        const coastHint = firstDriveCoastHint();
        if (coastHint) return coastHint;
      }
      if (game.rearEntryHintUntil > game.elapsed) return "车尾进库了，回正慢慢倒";
      const turnHint = firstTurnPathHint() || firstTurnControlHint(wheelCue);
      if (turnHint) return turnHint;
      const streetHint = streetMissionHint();
      if (streetHint) return streetHint;
      if (game.parkingHelp.timeLeft > 0) return game.parkingHelp.message;
      return parkingHint();
    }
    return MODES[game.mode].hint;
  }

  function invalidCompletedEntry() {
    return game.state === "playing" && !game.guide.active && game.stage === "park"
      && !game.reverseEntered && game.park.inside && game.park.aligned && game.park.stopped;
  }

  function parkingHint() {
    const park = game.park;
    if (game.stage === "checkpoint") return "先通过绿色检查区，再去卸货口";
    if (park.wrongDirection) return "方向反了 · " + requiredHeading();
    if (game.stage !== "exit" && currentLevel() && currentLevel().id === 11 && !game.reverseEntered && game.lastParkingOverlap) {
      return "车头不能先入！驶出后让车尾倒进黄框";
    }
    if (!park.inside && pointInTarget(game.layout.target, game.car.x, game.car.y, 0)) {
      return "车身还没完全进框 · 看描亮的车角";
    }
    if (game.stage === "exit") {
      if (park.inside && !park.aligned) return "摆正车身 · " + requiredHeading();
      if (park.inside) return park.stopped ? "停稳中…" : "松开踏板停稳";
      return "停车完成！驶到绿色出口，再停稳";
    }
    if (currentLevel() && currentLevel().id === 11 && !game.reverseEntered) {
      return "车尾先入！先借位，再倒进黄框 · 车头朝右";
    }
    if (park.inside && !game.reverseEntered) return "请驶出车位，再让车尾先倒入";
    if (park.inside && !park.aligned) return currentLevel() ? "摆正车身" : "摆正车身 · 误差需 < " + parkingRules().alignDegrees + "°";
    if (park.inside && park.aligned && !park.stopped) return "松开踏板停稳";
    if (park.inside && park.aligned && park.stopped) return "停稳中…";
    const lesson = lessonParkingHint();
    if (lesson) return lesson;
    if (game.car.speed < -5) return "倒车中";
    if (game.car.speed > 5) return "前进中";
    if (parkingRules().failOnContact) return "地狱 · 零碰撞零剐蹭 · 误差 < 2°";
    return currentLevel() ? currentLevel().hint : DIFFICULTIES[game.difficulty].label + " · " + DIFFICULTIES[game.difficulty].summary + " · 撞击罚 " + parkingRules().impactPenalty + " 秒";
  }

  // Short, pose-based advice for the first unfamiliar maneuvers. It remains in
  // the existing task line while driving and never changes the course or input.
  function lessonParkingHint() {
    const mission = currentLevel();
    if (!mission || mission.id > 3) return "";
    const layout = game.layout, target = layout.parkingTarget;
    const dx = game.car.x - target.cx, dy = game.car.y - target.cy;
    const along = dx * target.fx + dy * target.fy;
    const across = Math.abs(dx * target.sx + dy * target.sy);
    const headingError = angleDistance(game.car.angle, target.angle);
    if (mission.id === 1) {
      if (game.reverseEntered) return headingError < ALIGN_TOLERANCE
        ? "3/3 回正方向，慢慢倒入黄框" : "3/3 轻转方向摆正车身";
      const showRoute = firstApproachHelp();
      if (headingError < ALIGN_TOLERANCE && across < target.halfWidth) {
        return showRoute ? "回正方向，沿虚线倒进黄框" : "3/3 回正方向，慢慢倒入黄框";
      }
      if (showRoute) {
        const { spawn, carLength, lessonTurnX, scale } = layout;
        const farFromRoute = game.car.x < target.cx - carLength || game.car.y > spawn.y + carLength ||
          (game.car.x > lessonTurnX + carLength && (Math.abs(game.car.y - spawn.y) > 32 * scale ||
          angleDistance(game.car.angle, spawn.angle) > Math.PI / 3));
        if (farFromRoute) return "开回虚线起点，车头朝右再倒";
      }
      if (nearFirstTurnLane()) {
        const distance = (game.car.x - layout.lessonTurnX) / layout.scale;
        if (distance > FIRST_TURN_BEFORE_LINE) {
          const speed = game.car.speed / layout.scale;
          const coast = speed * speed / (2 * VEHICLES[game.vehicle].drag);
          if (speed < 0 && coast >= distance - 4) return "1/3 松开踏板，滑到黄色打方向线";
          return showRoute ? "按住后退，沿虚线倒到打方向线" : "1/3 直倒到黄色打方向线";
        }
        if (distance < -FIRST_TURN_PAST_LINE) return "1/3 向前挪回黄色打方向线";
      }
      return showRoute ? "方向盘向左打满，沿弯线后退" : "2/3 方向向左打满，慢慢倒";
    }
    if (mission.id === 2) {
      if (game.reverseEntered || (along > 0 && across < target.halfWidth && headingError < ALIGN_TOLERANCE)) {
        return headingError < ALIGN_TOLERANCE ? "3/3 回正方向，慢慢倒入黄框" : "3/3 轻转方向摆正，继续慢慢倒入";
      }
      if (across > target.halfWidth + layout.carLength * 1.6 && headingError > Math.PI / 4) {
        return "1/3 先后退靠近车位，留出转弯空间";
      }
      return "2/3 边后退边转向，让车尾对准黄框";
    }
    if (game.reverseEntered) return "3/3 反向修正车头，再回正慢慢倒入";
    if (headingError > Math.PI / 8 || across < layout.carWidth * 2.2) return "2/3 慢慢后退，让车尾斜着进入黄框";
    return "1/3 先靠近前车侧面，再回正朝右";
  }

  function nearFirstTurnLane() {
    const { lessonTurnX, spawn, scale } = game.layout;
    return Number.isFinite(lessonTurnX) && Math.abs(game.car.y - spawn.y) < 32 * scale &&
      angleDistance(game.car.angle, spawn.angle) < Math.PI / 8;
  }

  // The drawn quarter turn and the driving hint use the same car-center path.
  function firstTurnArcPoint(layout, angle) {
    const axle = layout.carLength * .30;
    const x = layout.parkingTarget.cx;
    const radius = layout.lessonTurnX - x - axle;
    return {
      x: x + radius * (1 - Math.sin(angle)) + axle * Math.cos(angle),
      y: layout.spawn.y - radius * (1 - Math.cos(angle)) + axle * Math.sin(angle),
    };
  }

  function firstTurnPathHint() {
    const { car, layout } = game;
    if (!Number.isFinite(layout.lessonTurnX) || game.lastParkingOverlap || input.gas || car.speed > 0) return "";
    const angle = normalizeAngle(car.angle - layout.spawn.angle);
    const target = layout.parkingTarget;
    const headingError = angleDistance(car.angle, target.angle);
    if (headingError < ALIGN_TOLERANCE && Math.abs(car.x - target.cx) < target.halfWidth && car.y > target.cy) {
      return "车尾已对准，回正方向继续倒";
    }
    if (angle < 3 * Math.PI / 180 || angle >= Math.PI / 2) return "";
    const path = firstTurnArcPoint(layout, angle);
    if (Math.hypot(car.x - path.x, car.y - path.y) > layout.carWidth) return "";
    if (angle < Math.PI / 4 && input.steer > -.5) return "方向盘继续向左打，慢慢后退";
    return "保持左转，慢慢后退";
  }

  function firstDriveCoastHint() {
    const { car, layout } = game;
    if (input.gas || car.speed >= -layout.scale) return "";
    const bay = layout.parkingTarget;
    const coast = car.speed * car.speed / (2 * VEHICLES.car.drag * layout.scale);
    const headingError = angleDistance(car.angle, bay.angle);
    const stopMargin = (input.brake ? 2 : 5) * layout.scale;
    if (headingError < ALIGN_TOLERANCE && Math.abs(car.x - bay.cx) < bay.halfWidth &&
        Math.abs(game.actualSteer) < .1 && car.y >= bay.cy - bay.halfLength && car.y - coast <= bay.cy + stopMargin) {
      return "松开后退，让车滑进黄框停稳";
    }
    if (game.lastParkingOverlap || game.actualSteer > -.9 || car.angle <= 0 || car.angle >= bay.angle) return "";
    const path = firstTurnArcPoint(layout, car.angle);
    if (Math.hypot(car.x - path.x, car.y - path.y) > layout.carWidth) return "";
    const end = CHALLENGES.advance(car, -coast, game.actualSteer, VEHICLES.car, layout.scale);
    return end.angle >= bay.angle - .035 ? "松开后退，保持左转滑到对准" : "";
  }

  function firstTurnWheelState() {
    if (game.state !== "playing" || game.guide.active || game.lastParkingOverlap ||
        input.gas || !nearFirstTurnLane()) return "";
    const offset = (game.car.x - game.layout.lessonTurnX) / game.layout.scale;
    if (offset < -FIRST_TURN_PAST_LINE || offset > FIRST_TURN_BEFORE_LINE) return "";
    if (angleDistance(game.car.angle, game.layout.spawn.angle) >= 3 * Math.PI / 180) return "";
    const holdingLeft = keyboardDriving ? heldSteerKeys.ArrowLeft : input.steerPointer !== null;
    return holdingLeft && input.steer <= -.99 ? "hold" : "turn";
  }

  function firstTurnControlHint(state) {
    if (!state || !game.park.stopped || input.brake) return "";
    if (state === "hold") {
      return keyboardDriving ? "按住 ← 别松，再按住 ↓ 后退" : "左手别松，右手按住后退";
    }
    if (game.guide.earlyRelease === "showing") return earlyReleaseCopy();
    if (keyboardDriving) return "按住 ←，把方向盘向左打满";
    return game.guide.firstDrive ? "左手沿轮缘向左转到头" : "左手把方向盘向左打满";
  }

  function earlyReleaseCopy() {
    return keyboardDriving ? "方向键松早了。再按住 ← 打满" : "方向盘松早了。再向左打满并按住";
  }

  function noteFirstTurnAction(nextState) {
    if (game.journey === "campaign" && game.levelId === 1 && game.guide.earlyRelease === "ready" &&
        game.park.stopped && !input.brake && firstTurnWheelState() === "hold") game.guide.earlyRelease = nextState;
  }

  function syncTurnWheelCue(state) {
    const held = state === "hold";
    if (hudCache.turnWheelState !== state) {
      hudCache.turnWheelState = state;
      turnWheelCue.hidden = !state;
      wheelPad.classList.toggle("is-turn-guided", Boolean(state));
      turnWheelCue.classList.toggle("is-held", held);
      brakeButton.classList.toggle("is-turn-target", held);
      if (!state) turnWheelLabel.textContent = "";
      hudCache.turnWheelRemaining = null;
    }
    if (!state) return;
    const remaining = held ? 0 : Math.round(360 * (1 + input.steer));
    if (hudCache.turnWheelRemaining === remaining) return;
    hudCache.turnWheelRemaining = remaining;
    turnWheelFill.setAttribute("stroke-dashoffset", String(Math.min(100, remaining / 360 * 100)));
    turnWheelLabel.textContent = held ? "保持" : remaining ? "还差 " + remaining + "°" : "按住方向盘";
  }

  function requiredHeading(target) {
    target = target || (game.layout && game.layout.target);
    if (!target) return "按任务要求摆正车头";
    const directions = ["右", "右下", "下", "左下", "左", "左上", "上", "右上"];
    const index = (Math.round(target.angle / (Math.PI / 4)) % 8 + 8) % 8;
    return "车头应朝" + directions[index] + "方";
  }

  function clearDirectionWarning() {
    game.wrongDirectionWarned = false;
    if (toastEl.textContent.indexOf("方向反了！") === 0) hideToast();
  }

  /* ---------------- 首局教学 ---------------- */

  const GUIDE_STEPS = [
    { text: "左手大拇指：沿圆周转动方向盘", check: () => Math.abs(input.steer) * 360 >= 80 },
    { text: "右手大拇指：按住「前进」往前开", check: () => game.car.speed > 14 },
    { text: "按住「后退」向后开", check: () => game.car.speed < -6 },
  ];

  function syncGuideUi() {
    const guide = game.guide;
    const active = Boolean(guide.active);
    guideTip.hidden = !active;
    wheelPad.classList.toggle("is-guide-target", active && guide.step === 0);
    gasButton.classList.toggle("is-guide-target", active && guide.step === 1);
    brakeButton.classList.toggle("is-guide-target", active && guide.step === 2);
    if (!active) return;
    const step = Math.min(guide.step, GUIDE_STEPS.length - 1);
    guideStepBadge.textContent = `教学 ${step + 1}/${GUIDE_STEPS.length}`;
    const keyboardSteps = ["键盘：← → 转动方向盘", "按住 ↑ 前进", "按住 ↓ 后退"];
    guideText.textContent = keyboardDriving ? keyboardSteps[step] : GUIDE_STEPS[step].text;
  }

  function updateGuide(dt) {
    const guide = game.guide;
    if (guide.holdTimer > 0) {
      guide.holdTimer -= dt;
      if (guide.holdTimer <= 0) {
        guide.step += 1;
        if (guide.step >= GUIDE_STEPS.length) finishGuide();
        else syncGuideUi();
      }
      return;
    }
    if (GUIDE_STEPS[guide.step].check()) {
      guide.holdTimer = 0.55;
      playTone(660, 0.12, "sine", 0.05 * HINT_SOUND_GAIN, 0, 880);
      showToast("✓ 就是这样", 0.7);
    }
  }

  function finishGuide() {
    if (!game.guide.active) return;
    game.guide.active = false;
    game.guide.holdTimer = 0;
    markIntroSeen();
    syncGuideUi();
    // 教学期开出去的碰撞和用时全部清零，正式局从这一刻干净起跑
    game.elapsed = 0;
    game.playerMarker.introLeft = PLAYER_MARKER_DELAY;
    game.playerMarker.idleTime = 0;
    game.playerMarker.bobTime = 0;
    game.stage = currentLevel() && currentLevel().layout === "final" ? "checkpoint" : "park";
    game.reverseEntered = false;
    game.lastParkingOverlap = false;
    game.firstBayReached = false;
    game.rearEntryHintUntil = null;
    game.actualSteer = 0;
    game.penalty = 0;
    game.hits = 0;
    game.scrapes = 0;
    game.stableTime = 0;
    clearDirectionWarning();
    game.timeLeft = game.timeLimit;
    lastCountdownSecond = null;
    playTone(523, 0.16, "sine", 0.05 * HINT_SOUND_GAIN, 0, 660);
    playTone(784, 0.2, "sine", 0.05 * HINT_SOUND_GAIN, 0.12, 800);
    showToast(`教学完成 · ${game.timeLimit} 秒倒计时开始！`, 1.7);
  }

  /* ---------------- 声音 ---------------- */

  function setAudioSession(active) {
    // WebKit can otherwise leave Web Audio on the host app's ambient route.
    // This enhancement is optional; older WebViews keep the normal audio path.
    try {
      const session = navigator.audioSession;
      const type = active ? "playback" : "auto";
      if (session && session.type !== type) session.type = type;
    } catch (_) { /* A host may not allow changing its audio session. */ }
  }

  function resumeAudioContext(fromGesture = false) {
    if (!soundEnabled || document.hidden || !audioCtx || typeof audioCtx.resume !== "function") return;
    if (audioCtx.state !== "suspended" && audioCtx.state !== "interrupted") return;
    // Do not queue a resume every frame. A fresh gesture must still retry when
    // an earlier WebKit resume is waiting indefinitely for user activation.
    if (audioResumePending && !fromGesture) return;
    try {
      const result = audioCtx.resume();
      if (result && typeof result.then === "function") {
        audioResumePending = result;
        const settled = function () { if (audioResumePending === result) audioResumePending = null; };
        result.then(settled, settled);
      }
    } catch (_) { /* Retry on the next gesture without changing the preference. */ }
  }

  function primeAudio() {
    if (!soundEnabled || document.hidden || !audioCtx || (audioPrimed && audioCtx.state === "running")) return;
    if (typeof audioCtx.createBuffer !== "function" || typeof audioCtx.createBufferSource !== "function") return;
    try {
      if (audioUnlockSource) {
        audioUnlockSource.stop();
        audioUnlockSource.disconnect();
        audioUnlockSource = null;
      }
      // Start a silent, one-sample buffer inside the actual touch gesture. It
      // unlocks WebKit's output without a media file, data URL or network call.
      const source = audioCtx.createBufferSource();
      source.buffer = audioCtx.createBuffer(1, 1, audioCtx.sampleRate);
      source.connect(audioCtx.destination);
      source.onended = function () {
        source.disconnect();
        if (audioUnlockSource === source) audioUnlockSource = null;
      };
      audioUnlockSource = source;
      source.start(0);
      audioPrimed = true;
    } catch (_) { /* The next gesture can try again. */ }
  }

  function discardAudioContext() {
    const previous = audioCtx;
    audioCtx = null;
    audioResumePending = null;
    audioPrimed = false;
    audioUnlockSource = null;
    engineOsc = engineGain = tankOsc = tankGain = contactBus = contactNoise = null;
    engineActive = tankActive = false;
    try {
      if (previous && previous.state !== "closed" && typeof previous.close === "function") {
        const result = previous.close();
        if (result && typeof result.catch === "function") result.catch(() => {});
      }
    } catch (_) { /* Discard partial initialization even if the host cannot close it. */ }
  }

  function initAudio(fromGesture = false) {
    if (soundEnabled && !document.hidden) setAudioSession(true);
    if (audioCtx && audioCtx.state === "closed") discardAudioContext();
    if (audioCtx) {
      resumeAudioContext(fromGesture);
      if (fromGesture) primeAudio();
      return true;
    }
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      engineOsc = audioCtx.createOscillator();
      engineGain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      engineOsc.type = "sawtooth";
      engineOsc.frequency.value = 48;
      filter.type = "lowpass";
      filter.frequency.value = 180;
      engineGain.gain.value = 0;
      engineOsc.connect(filter).connect(engineGain).connect(audioCtx.destination);
      engineOsc.start();

      tankOsc = audioCtx.createOscillator();
      tankGain = audioCtx.createGain();
      const tankFilter = audioCtx.createBiquadFilter();
      tankOsc.type = "sawtooth";
      tankOsc.frequency.value = 34;
      tankFilter.type = "lowpass";
      tankFilter.frequency.value = 105;
      tankGain.gain.value = 0;
      tankOsc.connect(tankFilter).connect(tankGain).connect(audioCtx.destination);
      tankOsc.start();
      engineActive = false;
      tankActive = false;
      resumeAudioContext(fromGesture);
      if (fromGesture) primeAudio();
      return true;
    } catch (_) {
      discardAudioContext();
      setAudioSession(false);
      return false;
    }
  }

  // 音量只在开关翻转时改一次，频率单独节流，避免每帧重排同一个 AudioParam
  function setEngine(active) {
    if (!audioCtx || !engineGain) return;
    const vehicle = VEHICLES[game.vehicle];
    const speedLimit = (game.car.speed < 0 ? vehicle.reverse : vehicle.forward) * (game.layout ? game.layout.scale : 1);
    // Normal driving is silent; only the last 2% of either speed range gets a
    // faint engine tone. Use each vehicle's directional limit at this scale.
    const want = Boolean(soundEnabled && active && game.state === "playing" && !document.hidden
      && Math.abs(game.car.speed) >= speedLimit * ENGINE_AUDIBLE_SPEED_RATIO);
    if (want === engineActive) return;
    engineActive = want;
    const now = audioCtx.currentTime;
    engineGain.gain.cancelScheduledValues(now);
    engineGain.gain.linearRampToValueAtTime(want ? ENGINE_MAX_GAIN : 0, now + 0.12);
  }

  function setTankRumble(active) {
    if (!audioCtx || !tankGain) return;
    const want = Boolean(soundEnabled && active);
    if (want === tankActive) return;
    tankActive = want;
    const now = audioCtx.currentTime;
    tankGain.gain.cancelScheduledValues(now);
    tankGain.gain.linearRampToValueAtTime(want ? 0.045 : 0, now + 0.12);
  }

  function tickEngineTone(now) {
    if (!engineActive || !audioCtx || !engineOsc || now - engineToneAt < 90) return;
    engineToneAt = now;
    engineOsc.frequency.setTargetAtTime(48 + Math.abs(game.car.speed) * 0.55, audioCtx.currentTime, 0.1);
  }

  function tickTankTone(now) {
    if (!tankActive || !audioCtx || !tankOsc || now - tankToneAt < 90) return;
    tankToneAt = now;
    tankOsc.frequency.setTargetAtTime(34 + Math.sin(now / 85) * 2.5, audioCtx.currentTime, 0.08);
  }

  function playTone(frequency, duration, type = "sine", volume = 0.04, delay = 0, endFrequency = frequency, output = null) {
    if (!soundEnabled || !audioCtx) return;
    resumeAudioContext();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const start = audioCtx.currentTime + delay;
    const end = start + duration;
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(1, frequency), start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), end);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, end);
    osc.connect(gain).connect(output || audioCtx.destination);
    osc.onended = function () { osc.disconnect(); gain.disconnect(); };
    osc.start(start);
    osc.stop(end + 0.02);
  }

  function playUiClick() {
    playTone(210, 0.055, "sine", 0.022 * HINT_SOUND_GAIN, 0, 145);
  }

  function playParkingHelpSound() {
    if (!soundEnabled || !audioCtx || document.hidden || orientationBlocked) return;
    try {
      resumeAudioContext();
      if (!contactBus) { contactBus = audioCtx.createGain(); contactBus.connect(audioCtx.destination); }
      contactBus.gain.setValueAtTime(1, audioCtx.currentTime);
      // A soft rising chime, clearly different from countdown and collision sounds.
      [[784, 0, .16, .035], [1046, .08, .22, .028]].forEach(function (note) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = audioCtx.currentTime + note[1];
        osc.type = "sine";
        osc.frequency.setValueAtTime(note[0], start);
        gain.gain.setValueAtTime(.001, start);
        gain.gain.linearRampToValueAtTime(note[3] * HINT_SOUND_GAIN, start + .006);
        gain.gain.exponentialRampToValueAtTime(.001, start + note[2]);
        osc.connect(gain).connect(contactBus);
        osc.onended = function () { osc.disconnect(); gain.disconnect(); };
        osc.start(start);
        osc.stop(start + note[2] + .02);
      });
    } catch (_) { /* The visual hint remains available if audio cannot play. */ }
  }

  function effectsOutput() {
    if (!contactBus) { contactBus = audioCtx.createGain(); contactBus.connect(audioCtx.destination); }
    contactBus.gain.setValueAtTime(1, audioCtx.currentTime);
    return contactBus;
  }

  function frictionNoise() {
    if (!contactNoise) {
      const buffer = audioCtx.createBuffer(1, Math.ceil(audioCtx.sampleRate * 0.22), audioCtx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
      contactNoise = buffer;
    }
    return contactNoise;
  }

  function playDrivingCue(kind) {
    if (!soundEnabled || !audioCtx || audioCtx.state !== "running" || document.hidden || orientationBlocked || game.state !== "playing") return;
    try {
      const output = effectsOutput();
      if (kind === "ring") {
        playTone(588, .11, "sine", .045 * HINT_SOUND_GAIN, 0, 660, output);
        return;
      }
      const buffer = frictionNoise();
      const source = audioCtx.createBufferSource();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      const now = audioCtx.currentTime;
      source.buffer = buffer;
      filter.type = "bandpass";
      filter.Q.value = 1.4;
      filter.frequency.setValueAtTime(2300, now);
      filter.frequency.exponentialRampToValueAtTime(950, now + .13);
      gain.gain.setValueAtTime(.001, now);
      gain.gain.linearRampToValueAtTime(.055, now + .014);
      gain.gain.exponentialRampToValueAtTime(.001, now + .14);
      source.connect(filter).connect(gain).connect(output);
      source.onended = function () { source.disconnect(); filter.disconnect(); gain.disconnect(); };
      source.start(now); source.stop(now + .15);
    } catch (_) { /* Driving and visual cues remain available without audio. */ }
  }

  function finishResultCue(target) {
    if (!pendingResultCues.delete(target) || !soundEnabled || !audioCtx || audioCtx.state !== "running" ||
        document.hidden || orientationBlocked || resultOverlay.inert || !resultOverlay.classList.contains("is-visible")) return;
    try {
      const output = effectsOutput();
      if (target !== rewardSeal) {
        playTone(1319, .32, "sine", .026, 0, 1319, output);
        playTone(2637, .10, "sine", .008, 0, 2637, output);
        return;
      }
      // A short low tap gives the stamp weight; filtered noise adds the paper snap.
      playTone(180, .055, "triangle", .055, 0, 78, output);
      const buffer = frictionNoise();
      const noise = audioCtx.createBufferSource();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      const now = audioCtx.currentTime;
      noise.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.value = 1850;
      filter.Q.value = .72;
      gain.gain.setValueAtTime(.08, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .045);
      noise.connect(filter).connect(gain).connect(output);
      noise.onended = function () { noise.disconnect(); filter.disconnect(); gain.disconnect(); };
      noise.start(now); noise.stop(now + .05);
    } catch (_) { /* The result card also works without Web Audio. */ }
  }

  function armResultCue(target, animationName) {
    if (!soundEnabled || !audioCtx || audioCtx.state !== "running" || document.hidden || orientationBlocked) return;
    pendingResultCues.add(target);
    // Reduced motion and older WebViews may show the finished artwork immediately.
    if (window.getComputedStyle(target).animationName !== animationName) finishResultCue(target);
  }

  resultOverlay.addEventListener("animationend", function (event) {
    if (event.animationName === "parking-stamp" || event.animationName === "earn-star") finishResultCue(event.target);
  });

  function playContactSound(scrape, strength) {
    if (!soundEnabled || !audioCtx) return;
    // A cached noise buffer adds a soft friction texture without media downloads.
    if (typeof audioCtx.createBuffer !== "function" || typeof audioCtx.createBufferSource !== "function") {
      playTone(scrape ? 158 : 105, 0.12, "triangle", 0.035, 0, scrape ? 96 : 42);
      return;
    }
    try {
      resumeAudioContext();
      const output = effectsOutput();
      const now = audioCtx.currentTime;
      const duration = scrape ? 0.15 : 0.18;
      const noise = audioCtx.createBufferSource();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      noise.buffer = frictionNoise();
      filter.type = scrape ? "bandpass" : "lowpass";
      filter.frequency.value = scrape ? 1450 : 620;
      filter.Q.value = 0.65;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime((scrape ? 0.055 : 0.1) * strength, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      noise.connect(filter).connect(gain).connect(output);
      noise.onended = function () { noise.disconnect(); filter.disconnect(); gain.disconnect(); };
      noise.start(now); noise.stop(now + duration);
      if (!scrape) {
        const thud = audioCtx.createOscillator();
        const thudGain = audioCtx.createGain();
        thud.type = "sine";
        thud.frequency.setValueAtTime(115, now);
        thud.frequency.exponentialRampToValueAtTime(42, now + 0.13);
        thudGain.gain.setValueAtTime(0.09 * strength, now);
        thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        thud.connect(thudGain).connect(contactBus);
        thud.onended = function () { thud.disconnect(); thudGain.disconnect(); };
        thud.start(now); thud.stop(now + 0.16);
      }
    } catch (_) {
      playTone(scrape ? 158 : 105, 0.12, "triangle", 0.035, 0, 48);
    }
  }

  function playCountdownTick(secondsLeft) {
    const urgent = secondsLeft <= 3;
    playTone(urgent ? 1120 : 760, urgent ? 0.085 : 0.055, "sine", (urgent ? 0.06 : 0.038) * HINT_SOUND_GAIN);
    if (urgent) playTone(840, 0.06, "sine", 0.035 * HINT_SOUND_GAIN, 0.09);
  }

  function playCrushSplat(strength) {
    if (!soundEnabled || !audioCtx) return;
    // A soft crack/thud followed by a descending rubbery "squelch".
    playContactSound(false, strength);
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(460, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + .075);
      osc.frequency.exponentialRampToValueAtTime(128, now + .13);
      osc.frequency.exponentialRampToValueAtTime(42, now + .25);
      gain.gain.setValueAtTime(.001, now);
      gain.gain.linearRampToValueAtTime(.085 * strength, now + .008);
      gain.gain.exponentialRampToValueAtTime(.001, now + .26);
      osc.connect(gain).connect(contactBus || audioCtx.destination);
      osc.onended = function () { osc.disconnect(); gain.disconnect(); };
      osc.start(now); osc.stop(now + .27);
    } catch (_) {
      playTone(280, .18, "triangle", .04 * strength, 0, 48);
    }
  }

  function playSuccessChime(isHell) {
    const notes = isHell ? [523, 659, 784, 1047] : [523, 659, 784];
    notes.forEach((note, index) => playTone(note, 0.22, "sine", 0.055, index * 0.1, note * 1.015));
  }

  function soundBurst(type = "hit") {
    if (!soundEnabled || !audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    osc.type = type === "success" ? "sine" : "square";
    osc.frequency.setValueAtTime(type === "success" ? 440 : 85, now);
    osc.frequency.exponentialRampToValueAtTime(type === "success" ? 760 : 38, now + 0.22);
    gain.gain.setValueAtTime(type === "success" ? 0.08 : 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /* ---------------- 输入 ---------------- */

  function unlockAudioFromGesture() {
    if (soundEnabled && !document.hidden) initAudio(true);
  }
  // Pedals prevent the compatibility click; touchend is a user activation on
  // iPhone, so audio recovery must not depend only on a bubbling button click.
  document.addEventListener("pointerdown", unlockAudioFromGesture, true);
  document.addEventListener("touchend", unlockAudioFromGesture, { capture: true, passive: true });
  document.addEventListener("click", unlockAudioFromGesture, true);
  document.addEventListener("keydown", unlockAudioFromGesture, true);

  function bindPedal(button, key) {
    let activePointer = null;
    const release = (event) => {
      if (event.pointerId !== activePointer) return;
      activePointer = null;
      input[key] = false;
      button.classList.remove("is-pressed");
      if (button.hasPointerCapture && button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (game.state !== "playing") return;
      if (activePointer !== null && input[key]) return;
      activePointer = event.pointerId;
      keyboardDriving = false; syncGuideUi();
      noteDrivingInput("pedals");
      if (key === "brake") noteFirstTurnAction("done");
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
      input[key] = true;
      if (key === "gas") game.driveDirection = 1;
      if (key === "brake" && Math.abs(game.car.speed) < 2) {
        game.driveDirection = -1;
      }
      button.classList.add("is-pressed");
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  }

  function getSteerPointerAngle(event) {
    const rect = wheelPad.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    return Math.atan2(event.clientY - centerY, event.clientX - centerX);
  }

  function applySteerResistance(current, delta) {
    if (delta === 0) return current;
    // Turning back toward center stays direct, even after pushing past full lock.
    if (current * delta < 0) {
      const next = current + delta;
      if (current * next >= 0) return next;
      delta = next;
      current = 0;
    }
    // Integrate resistance over the whole gesture so sparse pointer events and
    // many small moves produce the same angle. Resistance rises toward either lock.
    const magnitude = Math.abs(current);
    const cubic = STEER_OUTWARD_RESISTANCE / 3;
    const travel = magnitude + cubic * magnitude * magnitude * magnitude + Math.abs(delta);
    if (travel >= 1 + cubic) return Math.sign(delta);
    let value = Math.min(1, travel);
    for (let i = 0; i < 4; i += 1) {
      value -= (value + cubic * value * value * value - travel) / (1 + STEER_OUTWARD_RESISTANCE * value * value);
    }
    return Math.sign(delta) * clamp(value, 0, 1);
  }

  function rotateSteerFromPointer(event) {
    const nextAngle = getSteerPointerAngle(event);
    if (input.steerPointerAngle === null) {
      input.steerPointerAngle = nextAngle;
      return;
    }
    const delta = normalizeAngle(nextAngle - input.steerPointerAngle);
    input.steerDragDegrees = applySteerResistance(input.steerDragDegrees / 360, delta / (Math.PI * 2)) * 360;
    input.steerTarget = input.steerDragDegrees / 360;
    input.steer = input.steerTarget;
    input.steerPointerAngle = nextAngle;
  }

  wheelPad.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (game.state !== "playing" || input.steerPointer !== null) return;
    keyboardDriving = false; syncGuideUi();
    noteDrivingInput("steer");
    input.steerPointer = event.pointerId;
    input.steerPointerAngle = getSteerPointerAngle(event);
    input.steerDragDegrees = input.steer * 360;
    input.steerTarget = input.steer;
    if (wheelPad.setPointerCapture) wheelPad.setPointerCapture(event.pointerId);
  });
  wheelPad.addEventListener("pointermove", (event) => {
    if (event.pointerId !== input.steerPointer) return;
    event.preventDefault();
    rotateSteerFromPointer(event);
  });
  const releaseSteer = (event) => {
    if (event.pointerId !== input.steerPointer) return;
    input.steerPointer = null;
    input.steerPointerAngle = null;
    input.steerTarget = 0;
    input.steerDragDegrees = input.steer * 360;
    input.steerReturnRate = 0;
    if (wheelPad.hasPointerCapture && wheelPad.hasPointerCapture(event.pointerId)) wheelPad.releasePointerCapture(event.pointerId);
  };
  wheelPad.addEventListener("pointerup", event => {
    if (event.pointerId === input.steerPointer && !keyboardDriving) noteFirstTurnAction("showing");
    releaseSteer(event);
  });
  wheelPad.addEventListener("pointercancel", releaseSteer);
  wheelPad.addEventListener("lostpointercapture", releaseSteer);

  bindPedal(gasButton, "gas");
  bindPedal(brakeButton, "brake");

  const keyMap = {
    ArrowLeft: () => { heldSteerKeys.ArrowLeft = true; input.steerTarget = -1; },
    ArrowRight: () => { heldSteerKeys.ArrowRight = true; input.steerTarget = 1; },
    ArrowUp: () => { input.gas = true; game.driveDirection = 1; gasButton.classList.add("is-pressed"); },
    ArrowDown: () => {
      noteFirstTurnAction("done");
      input.brake = true;
      if (Math.abs(game.car.speed) < 2) {
        game.driveDirection = -1;
      }
      brakeButton.classList.add("is-pressed");
    },
  };
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (event.defaultPrevented) return;
      if (skinGiftOverlay.classList.contains("is-visible")) dismissSkinGift();
      else if (yardTrip) clearYardTrip();
      else if (skinOverlay.classList.contains("is-visible")) closeSkins();
      else if (leaderboardOverlay.classList.contains("is-visible")) closeLeaderboard();
      else if (rotateOverlay.classList.contains("is-visible")) closeRotateDialog();
      else if (drivingHelpOverlay.classList.contains("is-visible")) returnToPause();
      else if (activeRulesOverlay) closeParkingRules();
      else if (switchLevelOverlay.classList.contains("is-visible")) cancelLevelSwitch();
      else if (dismissedOverlay) reopenSceneDialog();
      else if (startOverlay.classList.contains("is-visible")) {
        if (!setupScreen.hidden) returnToClub();
        else if (suspendedRun) continueSuspendedRun();
      }
      else if (rescueOverlay.classList.contains("is-visible")) closeRescueDialog();
      else if (resultOverlay.classList.contains("is-visible")) closeResultDialog();
      else if (game.state === "playing") pauseGame();
      else if (game.state === "paused") resumeGame();
      return;
    }
    if (keyMap[event.key] && game.state === "playing") {
      event.preventDefault();
      keyboardDriving = true; syncGuideUi();
      noteDrivingInput(event.key === "ArrowLeft" || event.key === "ArrowRight" ? "steer" : "pedals");
      keyMap[event.key]();
    }
  });
  openSkinsButton.addEventListener("click", () => driveAcrossYard("garage", openSkinsButton, openSkins));
  resultSkinGift.addEventListener("click", () => {
    if (!resultSkinGift.hidden && !shareBusy && !commentSharePending && resultOverlay.classList.contains("is-visible") && canOfferSkinGift()) openSkinGift(resultOverlay);
  });
  skinGiftClose.addEventListener("click", dismissSkinGift);
  document.querySelector("#claimSkinGift").addEventListener("click", claimChampionSkin);
  document.addEventListener("focusin", function (event) {
    if (skinGiftOrigin && skinGiftOrigin.contains(event.target)) skinGiftClose.focus();
    else if (activeRulesOverlay && startOverlay.contains(event.target)) activeRulesOverlay.querySelector(".dialog-close").focus();
  });
  skinGiftOverlay.addEventListener("keydown", function (event) {
    if (event.key !== "Tab" || typeof skinGiftOverlay.querySelectorAll !== "function") return;
    const stops = [...skinGiftOverlay.querySelectorAll("button")].filter(function (element) { return !element.disabled && element.getClientRects().length; });
    const first = stops[0], last = stops[stops.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  document.querySelector("#closeSkins").addEventListener("click", closeSkins);
  Object.keys(CAR_SKINS).forEach(function (id) {
    const skin = CAR_SKINS[id];
    skin.card.addEventListener("click", function () {
      if (skin.button.disabled) return;
      if (id === "champion") claimChampionSkin();
      else equipSkin(id);
    });
  });
  skinOverlay.addEventListener("keydown", function (event) {
    if (event.key !== "Tab" || typeof skinOverlay.querySelectorAll !== "function") return;
    const stops = [...skinOverlay.querySelectorAll("button")].filter(function (element) { return !element.disabled && element.getClientRects().length; });
    const first = stops[0], last = stops[stops.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  courseRulesButton.addEventListener("click", openParkingRules);
  drivingHelpButton.addEventListener("click", openDrivingHelp);
  touchHelpButton.addEventListener("click", () => showDrivingHelpMode(false));
  keyboardHelpButton.addEventListener("click", () => showDrivingHelpMode(true));
  document.querySelector("#returnToPause").addEventListener("click", returnToPause);
  drivingHelpOverlay.addEventListener("keydown", trapOverlayFocus);
  challengeRulesButton.addEventListener("click", openParkingRules);
  document.querySelector("#closeCourseRules").addEventListener("click", closeParkingRules);
  document.querySelector("#courseRulesDone").addEventListener("click", closeParkingRules);
  document.querySelector("#closeChallengeRules").addEventListener("click", closeParkingRules);
  document.querySelector("#challengeRulesReturn").addEventListener("click", closeParkingRules);
  function trapOverlayFocus(event) {
    if (event.key !== "Tab" || typeof this.querySelectorAll !== "function") return;
    const stops = [...this.querySelectorAll("button, [tabindex='0']")].filter(function (element) { return !element.disabled && element.getClientRects().length; });
    const first = stops[0]; const last = stops[stops.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  [courseRulesOverlay, challengeRulesOverlay].forEach(function (overlay) {
    overlay.addEventListener("keydown", trapOverlayFocus);
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) closeParkingRules();
    });
  });
  document.querySelector("#openLeaderboard").addEventListener("click", function () { openLeaderboard(startOverlay, this); });
  document.querySelector("#resultLeaderboard").addEventListener("click", function () { openLeaderboard(resultOverlay, this); });
  document.querySelector("#closeLeaderboard").addEventListener("click", function () { closeLeaderboard(); });
  leaderboardOverlay.addEventListener("click", function (event) {
    if (event.target === leaderboardOverlay) closeLeaderboard();
  });
  document.querySelector("#rankVehicles").addEventListener("click", function (event) {
    const button = event.target.closest("[data-rank-vehicle]");
    if (!button || !RANK_BOARDS[button.dataset.rankVehicle]) return;
    ranking.vehicle = button.dataset.rankVehicle; loadLeaderboard();
  });
  document.querySelector("#rankPeriods").addEventListener("click", function (event) {
    const button = event.target.closest("[data-rank-period]");
    if (!button || ["all", "month", "week", "day"].indexOf(button.dataset.rankPeriod) < 0) return;
    ranking.period = button.dataset.rankPeriod; loadLeaderboard();
  });
  document.querySelector("#rankViews").addEventListener("click", function (event) {
    const button = event.target.closest("[data-rank-view]");
    if (!button || ["public", "personal"].indexOf(button.dataset.rankView) < 0) return;
    ranking.view = button.dataset.rankView; loadLeaderboard();
  });
  rankRefresh.addEventListener("click", function () { rankCache.clear(); loadLeaderboard(); });
  rankDetailsToggle.addEventListener("click", function () {
    rankDetails.hidden = !rankDetails.hidden;
    rankDetailsToggle.setAttribute("aria-expanded", String(!rankDetails.hidden));
  });
  leaderboardOverlay.addEventListener("keydown", trapOverlayFocus);
  window.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      if (event.key === "ArrowLeft" && keyboardDriving) noteFirstTurnAction("showing");
      heldSteerKeys[event.key] = false;
      input.steerTarget = heldSteerKeys.ArrowRight ? 1 : heldSteerKeys.ArrowLeft ? -1 : 0;
    }
    if (event.key === "ArrowUp") { input.gas = false; gasButton.classList.remove("is-pressed"); }
    if (event.key === "ArrowDown") { input.brake = false; brakeButton.classList.remove("is-pressed"); }
  });

  function showSetupScreen(open) {
    if (!open) setupChaseGoal = null;
    if (open && game.journey === "free") loadPanelImages("#freePanel");
    clubHome.hidden = open;
    setupScreen.hidden = !open;
    if (!open) fitYard();
    startOverlay.scrollTop = 0;
    document.querySelector(".setup-body").scrollTop = 0;
  }

  // Stops and approach curves follow the landmarks painted in the yard.
  const portraitYardStops = {
    entrance: {
      point: [33, 77.5], departure: "C 33 73.5 31 68 27 64 C 23 60 25 51 30 46",
      lead: [35, 41], heading: -90
    },
    campaign: {
      point: [40.5, 22.6], approach: [43.8, 36], bend: [45, 32], finish: [43.8, 26.6],
      exit: "C 43.8 26.6 50 41 43 44", road: [43, 44], lead: [50, 41], reverse: true
    },
    garage: {
      point: [75.85, 30.85], approach: [57.5, 45.7], bend: [65.5, 45.7], finish: [73.15, 37],
      // Follow the entry curve backwards until the car has cleared the doorway and ramp.
      exit: "C 73.15 37 65.5 45.7 57.5 45.7 C 53.5 45.7 53 43.7 48 44",
      road: [48, 44], lead: [53, 43.7], reverse: true, settle: 260
    },
    free: {
      point: [75.5, 65.65], approach: [34.5, 67], bend: [35, 71.5], finish: [71.5, 68.8],
      laneTurn: "S 38.5 79 42.5 80.5",
      fromEntrance: "M 33 77.5 C 33.2 75.5 35 74.8 36.3 75.3 S 38.5 79 42.5 80.5",
      gateRun: "C 48 82.5625 54 81.9 59 78.5 S 68 71.5 71.5 68.8 L",
      exit: "L 71.5 68.8 C 68 71.5 64 75.1 59 78.5 C 54 81.9 48 82.5625 42.5 80.5 C 39 79.19 33.5 76 38.5 77.5",
      road: [38.5, 77.5], lead: [33.5, 76], reverse: true, settle: 260
    }
  };
  // The painted bay, workshop threshold and gate feet sit at different points in the square map.
  const compactYardStops = {
    entrance: portraitYardStops.entrance,
    campaign: Object.assign({}, portraitYardStops.campaign, {
      point: [37.2, 22.5], finish: [40.8, 27.6], exit: "C 40.8 27.6 48 41 43 44"
    }),
    garage: Object.assign({}, portraitYardStops.garage, {
      point: [74.3, 29.6], finish: [72, 36], exit: "C 72 36 65.5 45.7 57.5 45.7 C 53.5 45.7 53 43.7 48 44"
    }),
    free: Object.assign({}, portraitYardStops.free, {
      point: [74, 61.6], finish: [70, 67],
      gateRun: "C 48 82.6 54 81.9 59 78.5 S 66 72.4 70 67 L",
      exit: "L 70 67 C 66 72.4 64 75.1 59 78.5 C 54 81.9 48 82.6 42.5 80.5 C 39 79.2 33.5 76 38.5 77.5"
    })
  };
  const yardScene = document.querySelector(".yard-scene");
  const yardViewport = document.querySelector(".yard-viewport");
  const yardCar = document.querySelector("#currentSkinPreview");
  const yardWorld = document.querySelector(".yard-world");
  const yardRouteLine = document.querySelector("#yardRouteLine");
  let parkedAt = "entrance";
  let yardTrip = null;
  let yardStops = portraitYardStops;
  let yardWidth = 0, yardHeight = 0;

  function fitYard() {
    const width = yardScene.clientWidth, height = yardScene.clientHeight;
    if (!width || !height || (width === yardWidth && height === yardHeight)) return;
    yardWidth = width;
    yardHeight = height;
    const compact = height / width <= (width <= 380 ? 1.39 : 1.23);
    const ratio = compact ? 1 : 2 / 3;
    // A height-limited illustration fills the scene, so keep the start sign on the map.
    const startOnMap = height <= width / ratio;
    yardScene.classList.toggle("start-on-map", startOnMap);
    const actionHeight = startOnMap ? 0 : parseFloat(getComputedStyle(quickPlay).minHeight);
    const availableHeight = Math.max(0, height - actionHeight);
    // Both paintings have scenery to spare at the edges. Keep the central 92% of
    // the width and the band from 1% to 87% height for signs, landmarks and routes.
    const coverWidth = Math.max(width, availableHeight * ratio);
    const artWidth = Math.min(coverWidth, width / 0.92, availableHeight * ratio / 0.86);
    const artHeight = artWidth / ratio;
    const viewportHeight = Math.min(availableHeight, artHeight);
    yardViewport.style.height = viewportHeight + "px";
    yardWorld.style.top = -Math.min((artHeight - viewportHeight) / 2, artHeight * 0.01) + "px";
    yardWorld.style.width = artWidth + "px";
    yardWorld.style.height = artHeight + "px";
    yardScene.classList.toggle("is-compact", compact);
    yardScene.classList.toggle("is-tight", artWidth < 300);
    document.querySelector("#compactYardArt").media = compact ? "all" : "not all";
    const stops = compact ? compactYardStops : portraitYardStops;
    if (yardStops !== stops) {
      yardStops = stops;
      document.querySelector(".yard-details").setAttribute("viewBox", compact ? "0 0 366 366" : "0 0 366 550");
      document.querySelector("#yardBayStamp").setAttribute("transform", compact
        ? "translate(136 82) matrix(.81 -.21 .43 .72 0 0)" : "translate(148 129) matrix(.94 -.28 .48 .83 0 0)");
      document.querySelector(".yard-bay-trace").setAttribute("d", compact
        ? "M132 108 166 98 136 57 109 64" : "M145 165 189 150 147 84 110 96");
      if (yardTrip) {
        // Finish the selected journey at its new landmark if the layout changes mid-drive.
        parkedAt = yardTrip.destination;
        if (yardTrip.button) {
          yardTrip.legs.length = 0;
          yardRouteLine.setAttribute("d", "");
        } else clearYardTrip();
      }
    }
    if (!yardTrip || !yardTrip.legs.length) showParkedCar();
  }

  function yardLeg(curve, reverse) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", curve);
    const length = path.getTotalLength();
    return { path, length, reverse, duration: clamp(length * 18, 280, 880) };
  }

  function placeYardCar(x, y, angle) {
    const depthScale = 0.62 + 0.38 * clamp((y - 23.5) / 41.5, 0, 1);
    const raceLane = clamp((x - 40) / 18, 0, 1) * clamp((y - 54) / 10, 0, 1);
    const scale = depthScale * (1 - 0.2 * raceLane);
    yardCar.style.left = x + "%";
    yardCar.style.top = y + "%";
    yardCar.style.transform = "translate(-50%,-50%) rotate(" + angle + "deg) scale(" + scale + ")";
  }

  function showParkedCar() {
    const stop = yardStops[parkedAt];
    const angle = stop.finish
      ? Math.atan2((stop.point[1] - stop.finish[1]) * yardWorld.clientHeight,
          (stop.point[0] - stop.finish[0]) * yardWorld.clientWidth) * 180 / Math.PI
      : stop.heading;
    placeYardCar(stop.point[0], stop.point[1], angle);
  }

  function placeYardCarOnLeg(leg, progress) {
    const distance = leg.length * progress * progress * (3 - 2 * progress);
    const point = leg.path.getPointAtLength(distance);
    const before = leg.path.getPointAtLength(Math.max(0, distance - 0.1));
    const after = leg.path.getPointAtLength(Math.min(leg.length, distance + 0.1));
    const angle = Math.atan2((after.y - before.y) * yardWorld.clientHeight,
      (after.x - before.x) * yardWorld.clientWidth) * 180 / Math.PI;
    placeYardCar(point.x, point.y, angle + (leg.reverse ? 180 : 0));
  }

  function startYardArrival() {
    if (orientationBlocked || document.hidden || !(yardWorld.clientWidth > 0)
      || (markerMotionPreference && markerMotionPreference.matches)) return;
    const entry = yardStops === compactYardStops ? "M 25 104 C 26 94 27 87 30 83" : "M 16.5 104 C 19 93 21 89 27 84";
    const leg = yardLeg(entry + " S 33 80.8 " + yardStops.entrance.point, false);
    yardTrip = { destination: "entrance", legs: [leg], since: performance.now() };
    placeYardCarOnLeg(leg, 0);
  }

  function driveAcrossYard(destination, button, enter) {
    if ((yardTrip && yardTrip.button) || clubHome.hidden || !startOverlay.classList.contains("is-visible")) return;
    const from = yardStops[parkedAt];
    const to = yardStops[destination];
    const legs = [];
    let since = performance.now();
    if (destination !== parkedAt && !(markerMotionPreference && markerMotionPreference.matches)) {
      if (yardTrip) {
        // A tap during arrival carries on from the current gate pose.
        legs.push(...yardTrip.legs);
        since = yardTrip.since;
      }
      if (from.exit) legs.push(yardLeg("M " + from.point + " " + from.exit, from.reverse));
      const approachControl = to.approach.map((value, i) => 2 * value - to.bend[i]);
      const roadStart = from.departure ? from.point + " " + from.departure : from.road;
      const approach = "M " + roadStart + " C " + from.lead + " " + approachControl + " " + to.approach;
      const arrival = to.gateRun
        ? (parkedAt === "entrance" ? to.fromEntrance : approach + " " + to.laneTurn) + " " + to.gateRun
        : approach + " S " + to.finish;
      legs.push(yardLeg(arrival + " " + to.point, false));
    }
    button.classList.add("is-target");
    yardRouteLine.setAttribute("d", legs.map(leg => leg.path.getAttribute("d")).join(" "));
    yardWorld.dataset.drivingTo = destination;
    clubHome.setAttribute("aria-busy", "true");
    yardTrip = { destination, button, enter, legs, since };
    if (!legs.length) {
      parkedAt = destination;
      showParkedCar();
    }
  }

  function clearYardTrip() {
    if (!yardTrip) return;
    if (yardTrip.button) {
      delete yardWorld.dataset.drivingTo;
      yardWorld.dataset.parkedAt = parkedAt;
      yardTrip.button.classList.remove("is-target");
      clubHome.setAttribute("aria-busy", "false");
    }
    yardTrip = null;
    showParkedCar();
  }

  function advanceYardTrip(now) {
    const trip = yardTrip;
    if (clubHome.hidden || document.hidden || !startOverlay.classList.contains("is-visible")) {
      clearYardTrip();
      return;
    }
    const elapsed = Math.max(0, now - trip.since);
    const leg = trip.legs[0];
    if (!leg) {
      if (elapsed < (yardStops[trip.destination].settle || 140)) return;
      clearYardTrip();
      trip.enter();
      return;
    }
    const t = Math.min(1, elapsed / leg.duration);
    placeYardCarOnLeg(leg, t);
    if (t === 1) {
      trip.legs.shift();
      trip.since = now;
      if (!trip.legs.length) {
        parkedAt = trip.destination;
        if (!trip.button) {
          clearYardTrip();
        }
      }
    }
  }

  // A second tap must not launch another destination behind the arriving car.
  clubHome.addEventListener("click", function (event) {
    if (yardTrip && yardTrip.button && !clubSound.contains(event.target)) event.stopImmediatePropagation();
  }, true);

  function selectJourney(journey) {
    game.journey = journey;
    if (currentLevel()) { applyLevel(game.levelId); selectedChapter = currentLevel().chapter; }
    else applyChallengePreference();
    showSetupScreen(true);
    resetGame(false);
    focusRevealedOverlay(startOverlay, document.querySelector("#setupTitle"));
  }

  function returnToClub() {
    showSetupScreen(false);
    showParkedCar();
    focusRevealedOverlay(startOverlay, document.querySelector('[data-journey="' + game.journey + '"]'));
  }

  journeyButtons.forEach(function (button) {
    button.addEventListener("click", () => driveAcrossYard(button.dataset.journey, button, () => selectJourney(button.dataset.journey)));
  });
  document.querySelector("#backToClub").addEventListener("click", returnToClub);
  passportStamps.addEventListener("click", function (event) {
    const button = event.target.closest("[data-passport-chapter]");
    if (!button) return;
    applyLevel(passportTarget(chapterRecord(Number(button.dataset.passportChapter)).levels).id);
    selectJourney("campaign");
  });
  quickPlay.addEventListener("click", function () {
    if (suspendedRun) { continueSuspendedRun(); return; }
    applyLevel(passportTarget(LEVELS).id);
    selectJourney("campaign");
    startGame();
  });
  viewGift.addEventListener("click", function () {
    if (!viewGift.hidden && skinOverlay.classList.contains("is-visible")) openSkinGift(skinOverlay);
  });
  document.querySelector("#playRankGoal").addEventListener("click", function () {
    const goal = ranking.goal;
    if (!goal || shareBusy || followBusy) return;
    const fromYard = ranking.origin === startOverlay && !clubHome.hidden;
    closeLeaderboard(false);
    if (fromYard) driveToChallengeGoal(goal);
    else prepareChallengeGoal(goal);
  });

  document.querySelector("#editRecommendation").addEventListener("click", function () {
    if (!setupChaseGoal) return;
    setupChaseGoal.editing = !setupChaseGoal.editing;
    syncSetupUi();
  });

  function prepareChallengeGoal(goal) {
    setupChaseGoal = goal.hint ? goal : null;
    game.journey = "free";
    game.vehicle = goal.vehicle;
    showSetupScreen(true);
    startOverlay.classList.add("is-visible");
    selectSetup(goal.mode, goal.difficulty, false);
    focusRevealedOverlay(startOverlay, document.querySelector("#startButton"));
  }

  function driveToChallengeGoal(goal) {
    driveAcrossYard("free", document.querySelector('[data-journey="free"]'), () => prepareChallengeGoal(goal));
  }

  document.querySelector("#refreshChaseStanding").addEventListener("click", function () {
    const run = game.lastRun;
    if (run && !run.levelId && isCurrentChaseResult(run)) refreshChaseResult(run);
  });
  const continueChase = document.querySelector("#continueChase");
  async function selectResultChallenge(run, target, button) {
    if (!run || !target || !isCurrentChaseResult(run) || shareBusy || followBusy) return;
    button.disabled = true;
    try {
      const bests = run.rank.bests || await readRankRecords();
      if (!isCurrentChaseResult(run) || !resultOverlay.classList.contains("is-visible") || shareBusy || followBusy) return;
      if (target !== run.chaseTarget && target !== run.nextTarget) return;
      const goal = chooseChaseGoal(bests, target.cents, target.rank, target.kind);
      if (goal) prepareChallengeGoal(goal);
      else {
        button.hidden = true;
        button.previousElementSibling.textContent += " · 各项已达可提升上限";
      }
    } catch (_) {
      if (isCurrentChaseResult(run)) showToast("推荐暂未读到，请再试一次", 2);
    } finally { if (isCurrentChaseResult(run)) button.disabled = false; }
  }
  continueChase.addEventListener("click", function () {
    const run = game.lastRun;
    selectResultChallenge(run, run && run.chaseTarget, this);
  });
  document.querySelector("#chaseNext").addEventListener("click", function () {
    const run = game.lastRun;
    selectResultChallenge(run, run && run.nextTarget, this);
  });
  chaseButton.addEventListener("click", function () {
    if ((yardTrip && yardTrip.button) || shareBusy || followBusy) return;
    if (!homeChaseScores) { syncHomeRank(true); return; }
    // Personal history may finish restoring after the overall board is already visible.
    const {bests, target} = homeChaseScores;
    const goal = chooseChaseGoal(bests, target.cents, target.rank, target.kind);
    if (goal) driveToChallengeGoal(goal);
  });
  document.querySelector("#headerLeaderboard").addEventListener("click", function () { openLeaderboard(startOverlay, this, "personal"); });
  document.querySelector("#homeRankBoard").addEventListener("click", function () { openLeaderboard(startOverlay, this); });
  document.querySelector("#clubRanks").addEventListener("click", function () { openLeaderboard(startOverlay, this, "personal"); });
  homeNextChallenge.addEventListener("click", function () {
    if (shareBusy || followBusy) return;
    const goal = nextChallengeGoal(personalChallengeRows(RANK_VEHICLES));
    if (goal) driveToChallengeGoal(goal);
  });
  vehicleButtons.forEach(function (button) {
    button.addEventListener("click", function () { game.vehicle = button.dataset.vehicle; rememberChallengePreference(); resetGame(false); });
  });
  chapterPicker.addEventListener("click", function (event) {
    const button = event.target.closest("[data-chapter]");
    if (!button) return;
    selectedChapter = Number(button.dataset.chapter);
    const firstMission = LEVELS.find(function (mission) { return mission.chapter === selectedChapter; });
    if (!firstMission) return;
    const first = firstMission.id;
    if (canPlayLevel(first) && currentLevel().chapter !== selectedChapter) {
      applyLevel(ALL_LEVELS_OPEN ? first : Math.min(first + LEVELS.filter(function (level) { return level.chapter === selectedChapter; }).length - 1, unlockedLevel())); resetGame(false);
    } else renderCampaign();
  });
  levelList.addEventListener("click", function (event) {
    const button = event.target.closest("[data-level]");
    if (!button || button.disabled) return;
    const id = Number(button.dataset.level);
    applyLevel(id); resetGame(false);
  });
  modeButtons.forEach((button) => {
    button.addEventListener("click", () => selectSetup(button.dataset.mode, null, false));
  });
  difficultyButtons.forEach((button) => {
    button.addEventListener("click", () => selectSetup(null, button.dataset.difficulty, false));
  });
  startButton.addEventListener("click", () => startGame());
  switchLevelConfirm.addEventListener("click", () => startGame(true));
  switchLevelCancel.addEventListener("click", continueSuspendedRun);
  switchLevelClose.addEventListener("click", cancelLevelSwitch);
  guideSkip.addEventListener("click", finishGuide);
  document.querySelector("#relearnButton").addEventListener("click", () => {
    if (game.state !== "paused" || !canStartInOrientation()) return;
    resetGame(true, true);
    if (game.state !== "playing") return;
    game.guide.firstDrive = "";
    game.guide.active = true;
    game.guide.step = 0;
    game.guide.holdTimer = 0;
    syncGuideUi();
    updateHud();
  });
  pauseButton.addEventListener("click", pauseGame);
  levelSelectButton.addEventListener("click", returnToLevelSelect);
  pauseCloseButton.addEventListener("click", resumeGame);
  startCloseButton.addEventListener("click", closeSetupDialog);
  rescueCloseButton.addEventListener("click", closeRescueDialog);
  resultCloseButton.addEventListener("click", closeResultDialog);
  rotateCloseButton.addEventListener("click", closeRotateDialog);
  sceneReturnButton.addEventListener("click", reopenSceneDialog);
  contactTimes.forEach((button, index) => button.addEventListener("click", () => selectContactTime(index)));
  skipFailureButton.addEventListener("click", skipFailureAnimation);
  retryAssessmentButton.addEventListener("click", function () {
    if (!canRetryAssessment() || shareBusy || !canStartInOrientation()) return;
    finishAssessment();
    resetGame(true, true);
    wheelPad.focus({ preventScroll: true });
  });
  continueButton.addEventListener("click", resumeGame);
  pauseRestartButton.addEventListener("click", () => resetGame(true, Boolean(parkingRules().failOnContact)));
  pauseExitButton.addEventListener("click", exitPausedGame);
  restartButton.addEventListener("click", () => resetGame(true, Boolean(parkingRules().failOnContact)));
  document.querySelector("#hellNewMapButton").addEventListener("click", () => resetGame(true));
  document.querySelector("#reviewContactButton").addEventListener("click", closeResultDialog);
  nextDifficultyButton.addEventListener("click", () => {
    if (!canStartInOrientation()) return;
    if (game.journey === "campaign") {
      const next = nextPlayableLevel(game.levelId);
      if (next) { applyLevel(next.id); selectedChapter = currentLevel().chapter; resetGame(true); }
      else { selectJourney("free"); startOverlay.classList.add("is-visible"); }
    } else selectSetup(nextDifficultyButton.dataset.mode, nextDifficultyButton.dataset.difficulty, true);
  });
  changeDifficultyButton.addEventListener("click", returnToLevelSelect);
  shareXhsButton.addEventListener("click", postShareNote);
  shareCommentButton.addEventListener("click", openCrashComment);
  authorRewardButtons.forEach(button => button.addEventListener("click", openAuthorReward));
  rescueAction.addEventListener("click", useRescue);
  rescueDecline.addEventListener("click", function () {
    if (game.state !== "rescue") return;
    rescueOverlay.classList.remove("is-visible");
    failAssessment();
  });
  resultRescueButton.addEventListener("click", function () {
    if (shareBusy || !canRescue() || !game.rescueSnapshot) return;
    restoreRescueScene();
    openRescue(false);
  });
  function toggleSound() {
    soundEnabled = !soundEnabled;
    writeSoundPref();
    syncSoundToggle();
    if (!soundEnabled) {
      pendingResultCues.clear();
      setAudioSession(false);
      if (contactBus) contactBus.gain.setValueAtTime(0, audioCtx.currentTime);
      setEngine(false);
      setTankRumble(false);
    } else {
      if (!initAudio(true)) showToast("声音暂时无法启用，请再点一次喇叭", 2);
      if (game.state === "playing") setEngine(Math.abs(game.car.speed) > 1);
      if (game.state === "tank") setTankRumble(true);
    }
  }
  soundToggle.addEventListener("click", toggleSound);
  clubSound.addEventListener("click", toggleSound);
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || button.classList.contains("pedal")) return;
    initAudio();
    playUiClick();
  });

  /* ---------------- 主循环 ---------------- */

  function updateSteer(dt) {
    if (game.state !== "playing") {
      input.steerReturnRate = 0;
      return;
    }
    if (input.steerPointer !== null) {
      input.steerReturnRate = 0;
      return;
    }
    if (input.steerTarget !== 0) {
      input.steerReturnRate = 0;
      const delta = (input.steerTarget - input.steer) * (1 - Math.pow(0.0005, dt));
      input.steer = applySteerResistance(input.steer, delta);
      return;
    }
    const remaining = Math.abs(input.steer);
    if (remaining < 0.0015) {
      input.steer = 0;
      input.steerReturnRate = 0;
      return;
    }
    const rateCap = STEER_RETURN_MAX_RATE * Math.min(1, Math.sqrt(remaining / STEER_RETURN_EASE_SPAN));
    input.steerReturnRate = Math.min(rateCap, input.steerReturnRate + STEER_RETURN_ACCEL * dt);
    const step = Math.min(remaining, input.steerReturnRate * dt);
    input.steer -= Math.sign(input.steer) * step;
  }

  function update(dt, now) {
    if (game.state === "playing" && !document.hidden && !orientationBlocked) {
      game.parkingHelp.timeLeft = Math.max(0, game.parkingHelp.timeLeft - dt);
      game.parkingHelp.highlightLeft = Math.max(0, game.parkingHelp.highlightLeft - dt);
    }
    toastTimer -= dt;
    if (toastTimer <= 0) toastEl.classList.remove("is-visible");
    game.flash = Math.max(0, game.flash - dt * 2.4);
    game.collisionCooldown = Math.max(0, game.collisionCooldown - dt);

    updateSteer(dt);
    const wheelDegrees = input.steer * 360;
    const wheelText = `${wheelDegrees.toFixed(1)}deg`;
    if (hudCache.wheel !== wheelText) {
      hudCache.wheel = wheelText;
      wheelEl.style.setProperty("--steer-angle", wheelText);
    }
    const displayedDegrees = Math.abs(wheelDegrees) < 3 ? 0 : Math.round(wheelDegrees);
    if (hudCache.steer !== displayedDegrees) {
      hudCache.steer = displayedDegrees;
      steerReadout.textContent = `${displayedDegrees}°`;
      wheelPad.setAttribute("aria-valuenow", String(displayedDegrees));
    }

    decaySkidMarks(dt);
    if (game.state !== "paused") game.contactFx.life = Math.max(0, game.contactFx.life - dt);
    if (game.state === "resuming" && !document.hidden && !orientationBlocked) {
      game.resumeCountdown = Math.max(0, game.resumeCountdown - dt);
      rescueStatus.textContent = "准备继续 · " + Math.ceil(game.resumeCountdown);
      if (game.resumeCountdown <= 0) {
        game.state = "playing";
        rescueOverlay.classList.remove("is-visible");
        controlsEl.classList.remove("is-disabled");
        pauseButton.hidden = false;
        lastFrame = performance.now();
      }
    } else if (game.state === "playing") updatePlaying(dt);
    else refreshParkStatus();
    if (game.state === "success") game.successFx = Math.min(1, game.successFx + dt * 1.5);
    if (game.state === "assessment" && !document.hidden && !orientationBlocked) updateAssessment(dt);
    if (game.state === "tank") updateTank(dt, now);
    updateParticles(dt);
    tickEngineTone(now);
    updateHud();
  }

  function updatePlaying(dt) {
    if (!game.guide.active && parkingRules().failOnContact) recordContactPose();
    if (game.guide.active) {
      // 教学期不计时也不罚时，撞了只提示
      game.penaltyGrace = Math.max(game.penaltyGrace, 0.5);
      updateGuide(dt);
    } else if (game.guide.firstDrive !== "ready") {
      game.elapsed += dt;
    }
    game.penaltyGrace = Math.max(0, game.penaltyGrace - dt);
    game.scrapeCooldown = Math.max(0, game.scrapeCooldown - dt);
    game.timeLeft = Math.max(0, (game.rescueUsed ? game.rescueDeadline : game.timeLimit) - game.elapsed - game.penalty);

    const car = game.car;
    const vehicle = VEHICLES[game.vehicle];
    const scale = game.layout.scale;
    updateStreet(dt);
    const previousPose = { x: car.x, y: car.y, angle: car.angle };
    const previousSpeed = car.speed;
    const braking = brakingAgainstMotion(previousSpeed);
    const skidSpeed = (previousSpeed > 0 ? vehicle.forward : vehicle.reverse) * BRAKE_SKID_SPEED_RATIO * scale;
    if (input.gas && !input.brake) car.speed += (car.speed < 0 ? vehicle.brake : vehicle.accel) * scale * dt;
    else if (input.brake && !input.gas) car.speed -= (car.speed > 0 ? vehicle.brake : vehicle.reverseAccel) * scale * dt;
    else {
      const drag = vehicle.drag * scale * dt;
      if (Math.abs(car.speed) <= drag) car.speed = 0;
      else car.speed -= Math.sign(car.speed) * drag;
    }
    car.speed = clamp(car.speed, -vehicle.reverse * scale, vehicle.forward * scale);
    if (car.speed > 2 * scale) game.driveDirection = 1;
    else if (car.speed < -2 * scale) game.driveDirection = -1;
    game.actualSteer = lerp(game.actualSteer, input.steer, 1 - Math.exp(-vehicle.response * dt));
    const impactSpeed = Math.abs(car.speed);
    const nextPose = CHALLENGES.advance(car, car.speed * dt, game.actualSteer, vehicle, scale);
    const nextX = nextPose.x, nextY = nextPose.y, nextAngle = nextPose.angle;
    const streetBlocked = streetSafetyBlocked(nextPose);
    const contact = streetBlocked ? CONTACT_CLEAR : moveCar(nextX, nextY, nextAngle);
    if (streetBlocked) { car.speed = 0; game.recoil.vx = 0; game.recoil.vy = 0; }

    if (contact === CONTACT_BLOCKED) {
      car.speed = -Math.sign(car.speed) * Math.min(impactSpeed * 0.1, 8 * scale);
      if (impactSpeed > 8 || (parkingRules().failOnContact && impactSpeed > 0.5 * scale)) registerImpact(impactSpeed);
    } else if (contact === CONTACT_SLIDE) {
      car.speed *= 0.62;
      if (impactSpeed > 10 || (parkingRules().failOnContact && impactSpeed > 0.5 * scale)) registerScrape(impactSpeed);
    }
    if (game.state === "assessment") return;
    updateRecoil(dt);

    if (braking && contact === CONTACT_CLEAR && previousSpeed * car.speed > 0
      && Math.abs(previousSpeed) > skidSpeed && Math.abs(car.speed) > skidSpeed) {
      if (addBrakeSkids(previousPose, car)) {
        if (game.skidCueCooldown <= 0) playDrivingCue("skid");
        game.skidCueCooldown = .3;
      }
    } else game.skidCueCooldown = Math.max(0, game.skidCueCooldown - dt);

    updatePlayerMarker(dt);
    updateMissionStage(dt);
    refreshParkStatus();
    updateFirstBayCorrection(dt);
    if (game.rearEntryHintUntil > game.elapsed &&
        (game.park.inside || game.park.wrongDirection || game.correction ||
         !game.reverseEntered || car.speed > scale)) game.rearEntryHintUntil = 0;
    const validEntry = game.stage === "exit" || game.reverseEntered;
    const crossing = game.layout.street && game.layout.street.crossing;
    const validParking = (!crossing || crossing.phase === "clear") && game.stage !== "checkpoint" && validEntry && game.park.inside && game.park.aligned && game.park.stopped;
    const ringStart = parkingRules().stableTime * RING_VISIBLE_PROGRESS;
    const previousStableTime = game.stableTime;
    game.stableTime = validParking ? previousStableTime + dt : 0;
    if (game.stableTime > ringStart) {
      if (previousStableTime <= ringStart && game.ringCueCooldown <= 0) playDrivingCue("ring");
      game.ringCueCooldown = .3;
    } else game.ringCueCooldown = Math.max(0, game.ringCueCooldown - dt);
    const wrongDirection = !game.guide.active && game.park.wrongDirection;
    if (wrongDirection && !game.wrongDirectionWarned) showToast("方向反了！" + requiredHeading() + "，驶出后调头再停", 2.5);
    if (wrongDirection) game.wrongDirectionWarned = true;
    else if (game.wrongDirectionWarned) clearDirectionWarning();

    setEngine(Math.abs(car.speed) > 1 || input.gas || input.brake);
    updateDrivingSoundCues();

    if (!game.guide.active && validParking && game.stableTime >= parkingRules().stableTime) {
      if (game.layout.exitTarget && game.stage === "park") {
        game.stage = "exit"; game.layout.target = game.layout.exitTarget; game.stableTime = 0;
        showToast(game.layout.street ? "停好了！观察来车，到绿色出口停稳" : "停好了！现在驶出窄巷，到绿色出口停稳", 2.8);
      } else completeSuccess();
      return;
    }
    if (!game.guide.active && game.timeLeft <= 0) handleTimeout();
  }

  function updateMissionStage(dt) {
    const layout = game.layout;
    if (game.stage === "checkpoint") {
      const check = layout.checkpoint;
      if (pointInTarget(check, game.car.x, game.car.y, 0)) {
        game.stage = "park"; showToast("检查通过！去左侧卸货口倒库", 2.4);
      }
      return;
    }
    if (game.stage === "exit") return;
    const target = layout.parkingTarget;
    const box = makeObb(game.car.x, game.car.y, layout.carLength * 0.96, layout.carWidth * 0.94, game.car.angle);
    const overlapping = obbOverlap(box, targetObb(target, 1));
    if (!overlapping) { game.reverseEntered = false; }
    if (overlapping && !game.guide.active) game.firstBayReached = true;
    if (overlapping && !game.lastParkingOverlap) {
      // Crossing the bay boundary backwards, with the rear facing the intended end.
      const rearTowardBay = (target.cx - game.car.x) * Math.cos(game.car.angle) + (target.cy - game.car.y) * Math.sin(game.car.angle) < 0;
      game.reverseEntered = game.car.speed < -1 * layout.scale && rearTowardBay;
      if (!game.reverseEntered && game.car.speed > 1 * layout.scale) {
        showToast("车头不能先入！驶出后让车尾倒进黄框", 3);
      }
    }
    if (game.rearEntryHintUntil === null && game.reverseEntered && !game.guide.active &&
        game.journey === "campaign" && game.levelId === 1 && game.car.speed < -layout.scale) {
      const car = game.car;
      const rear = layout.carLength * .5;
      if (angleDistance(car.angle, target.angle) < Math.PI / 2 &&
          pointInTarget(target, car.x - rear * Math.cos(car.angle), car.y - rear * Math.sin(car.angle), 0)) {
        game.rearEntryHintUntil = game.elapsed + 2;
      }
    }
    game.lastParkingOverlap = overlapping;
  }

  function updateRecoil(dt) {
    const recoil = game.recoil;
    if (Math.abs(recoil.vx) + Math.abs(recoil.vy) < 0.1) return;
    const car = game.car;
    const decay = Math.exp(-30 * dt);
    const step = (1 - decay) / 30;
    const x = car.x + recoil.vx * step, y = car.y + recoil.vy * step;
    if (carFits(x, y, car.angle)) { car.x = x; car.y = y; }
    else { recoil.vx = 0; recoil.vy = 0; return; }
    recoil.vx *= decay; recoil.vy *= decay;
  }

  function contactFeedback(scrape, speed) {
    const scale = game.layout.scale;
    const strength = clamp(speed / (100 * scale), 0.4, 1);
    const fx = game.contactFx;
    Object.assign(fx, sceneContact, { life: fx.duration, strength: strength, scrape: scrape });
    const impulse = (scrape ? 8 : 28) * strength * scale;
    game.recoil.vx = fx.nx * impulse;
    game.recoil.vy = fx.ny * impulse;
    const count = scrape ? 8 : 12;
    for (let i = 0; i < count; i += 1) {
      const spread = (Math.random() - 0.5) * 4 * scale;
      const tangent = (Math.random() - 0.5) * (scrape ? 110 : 95) * scale;
      const outward = (20 + Math.random() * 62) * strength * scale;
      const life = 0.22 + Math.random() * 0.16;
      game.particles.push({ kind: "spark", x: fx.x - fx.ny * spread, y: fx.y + fx.nx * spread,
        vx: fx.nx * outward - fx.ny * tangent, vy: fx.ny * outward + fx.nx * tangent,
        size: (scrape ? 4.5 : 6) * scale, color: i % 2 ? "#fff8d9" : "#ffb638",
        life: life, maxLife: life, angle: 0, spin: 0 });
    }
    playContactSound(scrape, strength);
  }

  function registerImpact(speed) {
    if (game.collisionCooldown > 0) return;
    game.collisionCooldown = 0.7;
    game.hits += 1;
    game.flash = 0.2;
    contactFeedback(false, speed);
    feedback("medium");
    if (parkingRules().failOnContact && !game.guide.active) { failAssessment("contact"); return; }
    if (game.penaltyGrace > 0) {
      showToast("撞到了！");
      return;
    }
    const impactPenalty = parkingRules().impactPenalty;
    game.penalty += impactPenalty;
    game.timeLeft = Math.max(0, (game.rescueUsed ? game.rescueDeadline : game.timeLimit) - game.elapsed - game.penalty);
    showToast(`撞到了！罚 ${impactPenalty} 秒`);
  }

  function registerScrape(speed) {
    if (game.scrapeCooldown > 0) return;
    game.scrapeCooldown = 0.55;
    game.scrapes += 1;
    contactFeedback(true, speed);
    feedback("light");
    if (parkingRules().failOnContact && !game.guide.active) { failAssessment("contact"); return; }
    if (game.scrapes <= 2) showToast("剐蹭一下，不罚时", 0.9);
  }

  function refreshParkStatus() {
    if (!game.layout) return;
    const { target, carLength, carWidth } = game.layout;
    const car = game.car;
    writeObb(probePark, car.x, car.y, carLength, carWidth, car.angle);
    const limitAlong = target.halfLength - 1 * game.layout.scale;
    const limitAcross = target.halfWidth - 1 * game.layout.scale;
    let outsideCorners = 0;
    for (let i = 0; i < 4; i += 1) {
      const point = probePark.points[i];
      const dx = point.x - target.cx;
      const dy = point.y - target.cy;
      if (Math.abs(dx * target.fx + dy * target.fy) > limitAlong
        || Math.abs(dx * target.sx + dy * target.sy) > limitAcross) {
        outsideCorners |= 1 << i;
      }
    }
    game.park.outsideCorners = outsideCorners;
    game.park.inside = outsideCorners === 0;
    const headingError = angleDistance(car.angle, target.angle);
    // Exclude the exact tier threshold despite rounding when angles wrap.
    game.park.aligned = headingError < parkingRules().alignDegrees * Math.PI / 180 - 1e-10;
    game.park.wrongDirection = game.stage !== "checkpoint" && pointInTarget(target, car.x, car.y, 0) && headingError > Math.PI / 2;
    game.park.stopped = Math.abs(car.speed) < STOP_SPEED * game.layout.scale;
  }

  // Compare short nudges in the same bay coordinates and with the same
  // one-unit inset as the win check. A legal pose scores zero.
  function firstBayError(pose) {
    const { target, carLength, carWidth, scale } = game.layout;
    const dx = pose.x - target.cx, dy = pose.y - target.cy;
    const angle = angleDistance(pose.angle, target.angle);
    const cos = Math.abs(Math.cos(angle)), sin = Math.abs(Math.sin(angle));
    const along = Math.abs(dx * target.fx + dy * target.fy) + (carLength * cos + carWidth * sin) / 2;
    const across = Math.abs(dx * target.sx + dy * target.sy) + (carLength * sin + carWidth * cos) / 2;
    const tilt = Math.max(0, angle - parkingRules().alignDegrees * Math.PI / 180 + 1e-8);
    return (Math.max(0, along - target.halfLength + scale) +
      Math.max(0, across - target.halfWidth + scale) + carLength * tilt) / scale;
  }

  function firstBayProblem() {
    const mask = game.park.outsideCorners;
    if (!mask) return "车身偏斜";
    // writeObb orders the corners clockwise in the vehicle's own frame.
    const names = ["右前角", "左前角", "左后角", "右后角"];
    for (let i = 0; i < 4; i++) if (mask === (1 << i)) return names[i] + "压线";
    if (mask === 3) return "车头压线";
    if (mask === 12) return "车尾压线";
    if (mask === 6) return "左侧压线";
    if (mask === 9) return "右侧压线";
    return "车身越线";
  }

  function planFirstBayNudge() {
    const { scale } = game.layout;
    let best = firstBayError(game.car);
    let choice = null;
    // Look one move ahead: a parallel offset can require pulling out a
    // little before reversing back. Only search when the car has stalled.
    function search(start, first, cost) {
      for (const dir of [1, -1]) for (const steer of [0, -1, 1]) {
        let pose = start;
        for (let step = 1; step <= 8; step++) {
          pose = CHALLENGES.advance(pose, dir * 3 * scale, steer, VEHICLES.car, scale);
          if (!carFits(pose.x, pose.y, pose.angle)) break;
          if (step % 2) continue;
          const distance = step * 3;
          const effort = cost + distance * 0.008 + Math.abs(steer) * 0.035;
          const error = firstBayError(pose);
          const score = error === 0 ? effort - 1 : error + effort;
          if (score < best) {
            best = score;
            choice = first || { dir, steer, distance };
          }
          if (!first && error > 0 && effort + 0.15 - 1 < best) search(pose, { dir, steer, distance }, effort + 0.15);
        }
      }
    }
    search(game.car, null, 0);
    const problem = firstBayProblem();
    if (!choice) return { message: problem + " · 先驶出再对准" };
    const wheel = choice.steer === 0 ? "回正" : choice.steer < 0 ? "左打" : "右打";
    choice.start = normalizedCarPos(game.layout);
    choice.angle = game.car.angle;
    choice.message = problem + " · " + wheel + (choice.dir > 0 ? "轻点前进" : "轻点后退");
    return choice;
  }

  function updateFirstBayCorrection(dt) {
    const park = game.park, car = game.car, layout = game.layout;
    const active = game.journey === "campaign" && game.levelId === 1 && !game.guide.active &&
      game.stage === "park" && !park.wrongDirection && game.reverseEntered;
    const near = active && pointInTarget(layout.target, car.x, car.y, 0);
    const moving = Math.abs(car.speed) > 0.2 * layout.scale || input.gas || input.brake;
    const move = game.correction;
    if (near && move && move.dir && moving && !((move.dir > 0 && input.brake) || (move.dir < 0 && input.gas))) {
      const traveled = Math.hypot((car.x - layout.ox) / layout.scale - move.start.u,
        (car.y - layout.oy) / layout.scale - move.start.v);
      const speed = car.speed / layout.scale;
      move.coast = traveled + speed * speed / (2 * VEHICLES.car.drag) >= move.distance;
      move.started = true;
      if (traveled < move.distance + 5) return;
    }
    if (!near || moving || (park.inside && park.aligned) || (move && move.started)) {
      game.correctionWait = 0;
      game.correction = null;
      return;
    }
    game.correctionWait += dt;
    if (!game.correction && game.correctionWait >= 1.25) game.correction = planFirstBayNudge();
  }

  function updateDrivingSoundCues() {
    const countdownSecond = Math.ceil(game.timeLeft);
    if (!game.guide.active && game.timeLeft > 0 && game.timeLeft <= 10 && countdownSecond !== lastCountdownSecond) {
      lastCountdownSecond = countdownSecond;
      playCountdownTick(countdownSecond);
    } else if (game.timeLeft > 10) {
      lastCountdownSecond = null;
    }
  }

  function skidWheelPoints(pose) {
    const layout = game.layout;
    const art = VEHICLE_ART[playerVehicleArt()];
    const points = [];
    const cos = Math.cos(pose.angle), sin = Math.sin(pose.angle);
    function wheel(x, y, width) {
      points.push({ x: pose.x + cos * x - sin * y, y: pose.y + sin * x + cos * y, width: width });
    }
    if (art && art.image && art.image.complete && art.image.naturalWidth) {
      // Use the same body frame and uniform scale as drawVehicleArt.
      const body = art.body, tires = art.tires;
      const scale = Math.min(layout.carLength / body.width, layout.carWidth / body.height);
      tires.axles.forEach(function (axle) {
        const x = (axle - body.x - body.width / 2) * scale;
        wheel(x, (tires.top - body.y - body.height / 2) * scale, tires.width * scale);
        wheel(x, (tires.bottom - body.y - body.height / 2) * scale, tires.width * scale);
      });
    } else {
      const axles = game.vehicle === "truck" ? [-.34, -.18, .32] : game.vehicle === "van" ? [-.32, .36] : [-.23, .22];
      const side = game.vehicle === "car" ? .545 : .55;
      axles.forEach(function (axle) {
        wheel(axle * layout.carLength, -side * layout.carWidth, layout.carWidth * .08);
        wheel(axle * layout.carLength, side * layout.carWidth, layout.carWidth * .08);
      });
    }
    return points;
  }

  function addBrakeSkids(from, to) {
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    if (distance < .001 * game.layout.scale) return false;
    const angle = Math.atan2(Math.sin(to.angle - from.angle), Math.cos(to.angle - from.angle));
    // Subdivide actual movement by distance so every tire follows a connected path.
    const steps = Math.max(1, Math.ceil(distance / (2 * game.layout.scale)));
    let previous = skidWheelPoints(from);
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps;
      const wheels = skidWheelPoints({ x: lerp(from.x, to.x, t), y: lerp(from.y, to.y, t), angle: from.angle + angle * t });
      game.skidMarks.push({ from: previous, to: wheels, life: 1 });
      previous = wheels;
    }
    if (game.skidMarks.length > MAX_SKID_SAMPLES) game.skidMarks.splice(0, game.skidMarks.length - MAX_SKID_SAMPLES);
    return true;
  }

  function decaySkidMarks(dt) {
    const marks = game.skidMarks;
    if (!marks.length) return;
    let write = 0;
    for (let i = 0; i < marks.length; i += 1) {
      const mark = marks[i];
      mark.life -= dt * 0.06;
      if (mark.life <= 0) continue;
      marks[write] = mark;
      write += 1;
    }
    marks.length = write;
  }

  function completeSuccess() {
    game.state = "success";
    pauseButton.hidden = true;
    game.car.speed = 0;
    controlsEl.classList.add("is-disabled");
    setEngine(false);
    setTankRumble(false);
    playSuccessChime(game.difficulty === "hell");
    feedback("medium");
    burst(game.car.x, game.car.y, "#f3df42", 34);
    showToast("稳稳入库！", 1.4);
    window.setTimeout(() => showResult(true), 1000);
  }

  function getTankSize() {
    return clamp(W * 0.36, 108, 172) * 2;
  }

  function emitTankSmoke(tank, size) {
    const life = 0.85 + Math.random() * 0.7;
    game.particles.push({
      kind: "smoke",
      x: tank.x - size * 0.58,
      y: tank.y - size * 0.08 + (Math.random() - 0.5) * size * 0.16,
      vx: -size * (0.2 + Math.random() * 0.16),
      vy: (Math.random() - 0.5) * size * 0.12,
      size: size * (0.045 + Math.random() * 0.035),
      growth: size * (0.07 + Math.random() * 0.05),
      color: Math.random() > 0.72 ? "#55584f" : "#252720",
      life,
      maxLife: life,
      spin: 0,
      angle: 0,
    });
  }

  function recordContactPose() {
    const history = game.contactHistory, at = game.elapsed;
    if (history.length && at - history[history.length - 1].at < .045) return;
    const layout = game.layout, car = game.car;
    history.push({ at: at, carX: (car.x - layout.ox) / layout.scale,
      carY: (car.y - layout.oy) / layout.scale, angle: car.angle });
    while (history.length && at - history[0].at > 1) history.shift();
  }

  function contactLeadUp() {
    const history = game.contactHistory, at = game.elapsed;
    if (!history.length) return [];
    const span = Math.min(.8, at - history[0].at), frames = [];
    [span, span / 2].forEach(function (offset) {
      const target = at - offset;
      const pose = history.reduce((best, sample) => Math.abs(sample.at - target) < Math.abs(best.at - target) ? sample : best);
      const seconds = (at - pose.at).toFixed(1);
      if (Number(seconds) > 0 && (!frames.length || seconds !== frames[0].seconds)) frames.push(Object.assign({ seconds: seconds }, pose));
    });
    return frames;
  }

  function failAssessment(reason) {
    if (game.state === "assessment" || game.state === "failed") return;
    loadSprite(ASSESSMENT_ART.weight);
    loadSprite(ASSESSMENT_ART[game.vehicle]);
    let contact = null;
    if (reason === "contact") {
      const layout = game.layout, fx = game.contactFx, car = game.car;
      const dx = fx.x - car.x, dy = fx.y - car.y;
      const along = dx * Math.cos(car.angle) + dy * Math.sin(car.angle);
      const across = -dx * Math.sin(car.angle) + dy * Math.cos(car.angle);
      const part = along > layout.carLength * .28 ? "车头" : along < -layout.carLength * .28 ? "车尾" : across < 0 ? "车身左侧" : "车身右侧";
      contact = { x: (fx.x - layout.ox) / layout.scale, y: (fx.y - layout.oy) / layout.scale,
        carX: (car.x - layout.ox) / layout.scale, carY: (car.y - layout.oy) / layout.scale, angle: car.angle,
        part: part, label: fx.label || "障碍物", scrape: fx.scrape, remaining: game.timeLeft, before: contactLeadUp() };
    }
    game.state = "assessment";
    if (!contact) game.timeLeft = 0;
    game.failureFx = { age: 0, impacted: false, hitStop: 0, reason: reason || "timeout", contact: contact, reviewLeft: contact ? .85 : 0 };
    game.contactFx.life = 0;
    clearRescueInputs();
    hideToast();
    syncFailureActions();
  }

  function syncFailureActions() {
    const skip = game.state === "assessment" && Boolean(parkingRules().failOnContact);
    const retry = canRetryAssessment();
    skipFailureButton.hidden = !skip;
    retryAssessmentButton.hidden = !retry;
    failureActions.hidden = !skip && !retry;
    gameEl.classList.toggle("is-reviewing-failure", skip || retry);
  }

  function canRetryAssessment() {
    const fx = game.failureFx;
    if (game.state !== "assessment" || !fx || fx.reason !== "timeout" || parkingRules().failOnContact) return false;
    const reducedMotion = markerMotionPreference && markerMotionPreference.matches;
    return fx.impacted && (game.journey === "campaign" || reducedMotion ||
      fx.age >= ASSESSMENT_VERDICT_START + ASSESSMENT_VERDICT_SETTLE);
  }

  function finishAssessment() {
    if (game.state !== "assessment" || !game.failureFx) return;
    const fx = game.failureFx;
    const retryFocused = document.activeElement === retryAssessmentButton;
    const reducedMotion = markerMotionPreference && markerMotionPreference.matches;
    fx.age = Math.max(fx.age, reducedMotion ? ASSESSMENT_IMPACT + ASSESSMENT_RESULT_DELAY : ASSESSMENT_DURATION);
    fx.reviewLeft = 0;
    fx.hitStop = 0;
    fx.impacted = true;
    game.car.destroyed = true;
    game.state = "failed";
    showResult(false);
    updateHud();
    if (retryFocused) restartButton.focus({ preventScroll: true });
  }

  function skipFailureAnimation() {
    if (game.state !== "assessment" || !parkingRules().failOnContact || shareBusy) return;
    // Settle the failed scene without scheduling an impact sound or a second result.
    finishAssessment();
    // The overlay needs a paint before its retry button can receive focus.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (game.state === "failed" && resultOverlay.classList.contains("is-visible") && typeof restartButton.focus === "function") restartButton.focus();
      });
    });
  }

  function updateAssessment(dt) {
    if (game.state !== "assessment" || !game.failureFx) return;
    const fx = game.failureFx;
    if (fx.reviewLeft > 0) {
      const held = Math.min(dt, fx.reviewLeft);
      fx.reviewLeft -= held;
      dt -= held;
      if (dt <= 0) return;
    }
    if (fx.hitStop > 0) {
      const held = Math.min(dt, fx.hitStop);
      fx.hitStop -= held;
      dt -= held;
    }
    fx.age += dt;
    if (!fx.impacted && fx.age >= ASSESSMENT_IMPACT) {
      fx.impacted = true;
      fx.age = ASSESSMENT_IMPACT;
      fx.hitStop = markerMotionPreference && markerMotionPreference.matches ? 0 : .085;
      game.car.destroyed = true;
      // One heavy thump, crack and low iron ring on the existing muteable bus.
      playAssessmentSound();
      feedback("heavy");
    }
    // Keep the fully visible verdict and flattened scene on screen for 3 seconds.
    // Use animation time so background/orientation suspension also pauses the hold.
    const reducedMotion = markerMotionPreference && markerMotionPreference.matches;
    const resultAt = reducedMotion ? ASSESSMENT_IMPACT + ASSESSMENT_RESULT_DELAY : ASSESSMENT_DURATION;
    if (fx.age >= resultAt) {
      finishAssessment();
    }
  }

  function playAssessmentSound() {
    if (!soundEnabled || !audioCtx) return;
    try {
      resumeAudioContext();
      if (!contactBus) { contactBus = audioCtx.createGain(); contactBus.connect(audioCtx.destination); }
      contactBus.gain.setValueAtTime(1, audioCtx.currentTime);
      const voices = [
        { type: "sine", delay: 0, duration: .30, volume: .24, pitch: [[0, 150], [.045, 58], [.30, 32]] },
        { type: "triangle", delay: 0, duration: .075, volume: .075, pitch: [[0, 1050], [.075, 145]] },
        { type: "triangle", delay: .025, duration: .34, volume: .075, pitch: [[0, 340], [.10, 190], [.21, 125], [.34, 78]] },
      ];
      voices.forEach(function (note) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = audioCtx.currentTime + note.delay;
        osc.type = note.type;
        note.pitch.forEach(function (point, index) {
          if (index === 0) osc.frequency.setValueAtTime(point[1], start);
          else osc.frequency.exponentialRampToValueAtTime(point[1], start + point[0]);
        });
        gain.gain.setValueAtTime(.001, start);
        gain.gain.linearRampToValueAtTime(note.volume, start + .004);
        if (note.type === "sine") gain.gain.linearRampToValueAtTime(note.volume * .7, start + .045);
        gain.gain.exponentialRampToValueAtTime(.001, start + note.duration);
        osc.connect(gain).connect(contactBus);
        osc.onended = function () { osc.disconnect(); gain.disconnect(); };
        osc.start(start); osc.stop(start + note.duration + .02);
      });
    } catch (_) { /* Sound is optional; assessment and rescue stay available. */ }
  }

  // Reserved animation; ordinary timeout paths use failAssessment instead.
  function summonTank() {
    game.state = "tank";
    pauseButton.hidden = true;
    game.timeLeft = 0;
    game.car.speed = 0;
    input.gas = false;
    input.brake = false;
    controlsEl.classList.add("is-disabled");
    setEngine(false);
    setTankRumble(true);
    game.tank.x = -getTankSize() * 0.82;
    game.tank.y = game.layout.roadTop + (game.layout.roadBottom - game.layout.roadTop) * 0.48;
    game.tank.endTimer = 0;
    game.tank.smokeTimer = 0;
    game.tank.pressAge = -1;
    game.tank.impactPause = 0;
    showToast("轰——坦克真的来了", 1.8);
    soundBurst("hit");
    feedback("medium");
  }

  function advanceCrushing(body, length, width, frontX, dt) {
    const halfX = (Math.abs(Math.cos(body.angle)) * length + Math.abs(Math.sin(body.angle)) * width) / 2;
    const left = body.x - halfX;
    if (!body.wreck && frontX <= left) return false;
    const started = !body.wreck;
    if (started) {
      body.wreck = { progress: 0, age: 0, splatAge: -1 };
    }
    const wreck = body.wreck;
    wreck.age += dt;
    if (wreck.splatAge >= 0) wreck.splatAge += dt;
    wreck.progress = Math.max(wreck.progress, clamp((frontX - left) / (halfX * 2), 0, 1));
    if (wreck.progress >= .3 && wreck.splatAge < 0) {
      wreck.splatAge = 0;
      emitCrushDust(body, length, width);
      const player = body === game.car;
      playCrushSplat(player ? 1 : .55);
      if (player) {
        game.tank.pressAge = 0;
        game.tank.impactPause = .06;
        game.flash = .45;
        feedback("medium");
      }
    }
    return started;
  }

  function emitCrushDust(body, length, width) {
    const scale = game.layout.scale;
    const fx = Math.cos(body.angle), fy = Math.sin(body.angle);
    for (let i = 0; i < 6; i += 1) {
      const along = (Math.random() - 0.5) * length * 0.9;
      const across = (i % 2 ? 1 : -1) * width * 0.4;
      const life = 0.35 + Math.random() * 0.3;
      game.particles.push({ kind: "smoke", x: body.x + fx * along - fy * across,
        y: body.y + fy * along + fx * across,
        vx: (Math.random() - 0.5) * 30 * scale, vy: (Math.random() - 0.5) * 30 * scale,
        size: (4 + Math.random() * 3) * scale, growth: 14 * scale,
        color: i % 3 ? "#d7cdb5" : "#8b8b7e", life: life, maxLife: life });
    }
  }

  function updateTank(dt, now) {
    const tank = game.tank;
    const size = getTankSize();
    if (tank.pressAge >= 0) tank.pressAge += dt;
    const travelTime = Math.max(0, dt - (tank.impactPause || 0));
    tank.impactPause = Math.max(0, (tank.impactPause || 0) - dt);
    tank.x += W * 0.34 * travelTime;
    tank.endTimer += dt;
    tickTankTone(now);
    const frontX = tank.x + size * 0.56;
    gameEl.classList.toggle("is-shaking", tank.x > -size * 0.82 && tank.x < W + size);

    tank.smokeTimer -= dt;
    while (tank.smokeTimer <= 0) {
      emitTankSmoke(tank, size);
      tank.smokeTimer += 0.11;
    }

    if (!tank.crushedScene && frontX > W * 0.37) {
      tank.crushedScene = true;
      game.flash = 1;
      burst(W * 0.4, tank.y, "#f3df42", 28);
      soundBurst("hit");
      feedback("medium");
    }

    game.layout.parkedCars.forEach(function (parked) {
      advanceCrushing(parked, parked.length || game.layout.carLength, parked.width || game.layout.carWidth,
        frontX, dt);
    });

    if (advanceCrushing(game.car, game.layout.carLength, game.layout.carWidth, frontX, dt)) {
      tank.crushedCar = true;
      game.car.destroyed = true;
      game.contactFx.life = 0;
    }

    if (tank.x - size * 0.56 > W) {
      gameEl.classList.remove("is-shaking");
      game.state = "failed";
      setTankRumble(false);
      // Let the flattened wreck settle in view before showing the result card.
      window.setTimeout(() => showResult(false), 700);
    }
  }





  /* ---------------- 结算 ---------------- */

  function nextChallenge(mode, difficulty) {
    const level = DIFFICULTIES[difficulty];
    if (level.next) return { mode, difficulty: level.next };
    const nextMode = MODE_ORDER[MODE_ORDER.indexOf(mode) + 1];
    return nextMode ? { mode: nextMode, difficulty: "easy" } : null;
  }

  // 按本局表现颁发称号和教练点评，规则从上往下第一条命中即生效
  function runVerdict(run) {
    if (!run.success) {
      if (run.failureReason === "contact") return { title: "地狱不留情", quip: "碰撞或剐蹭即失败。先借位摆正，再低速微调，整局必须零接触。" };
      if (run.almostIn) return { title: "差一个刹车的事", quip: "车都进框了，就差停稳。再来一次，提前收脚。" };
      if (run.hits >= 4) return { title: "碰碰车持证选手", quip: `撞了 ${run.hits} 次，你考的是拆迁资格证吧。` };
      if (run.scrapes >= 4) return { title: "贴地飞行员", quip: `剐蹭 ${run.scrapes} 次，补漆钱比学费贵。` };
      if (run.hits === 0 && run.scrapes === 0) return { title: "过分谨慎型学员", quip: "一下都没撞，就是也没停进去。" };
      return { title: "方向盘说它尽力了", quip: "时间到了，车位还空着。再练一把，这次慢打早回。" };
    }
    const level = run.levelId ? LEVELS[run.levelId - 1] : DIFFICULTIES[run.difficulty];
    const ratio = run.netTime / (run.timeLimit || level.time);
    if (run.difficulty === "hell" && run.stars === 3) return { title: "库神", quip: "地狱三星。建议直接去驾校当教练。" };
    if (run.stars === 3) return { title: "教练看了直接退休", quip: "零碰撞满分入库，这科没什么可教你的了。" };
    if (ratio <= 0.42 && run.hits > 0) return { title: "快是快，车不要了", quip: `${run.netTime.toFixed(1)} 秒是真快，撞 ${run.hits} 下也是真撞。` };
    if (run.scrapes >= 3) return { title: "全靠蹭进去的", quip: "挤进去也是进去，漆是不打算要了。" };
    if (ratio >= 0.9) return { title: "压哨入库", quip: "最后几秒进的库，心脏和车同时停稳。" };
    if (run.hits === 0 && run.scrapes === 0) return { title: "稳如老司机", quip: "干干净净，就是再快一点就三星了。" };
    return { title: "持证上路（暂定）", quip: "停进去了。过程嘛，建议不要回看。" };
  }

  // 没有后端，百分位是按难度限时标定的本地估算曲线，图个乐
  function estimateBeatPercent(run) {
    if (!run.success) return 40 + (run.seed % 36);
    const level = run.levelId ? LEVELS[run.levelId - 1] : DIFFICULTIES[run.difficulty];
    const ratio = run.netTime / (run.timeLimit || level.time);
    const beat = 95 - (ratio - 0.25) * 86 - run.hits * 5 - run.scrapes * 2;
    return Math.round(clamp(beat, 3, 98));
  }

  function renderStars(count) {
    resultStars.textContent = "";
    resultStars.hidden = count <= 0;
    if (count <= 0) return;
    for (let i = 0; i < 3; i += 1) {
      const star = document.createElement("i");
      star.textContent = i < count ? "★" : "☆";
      if (i >= count) star.className = "is-empty";
      resultStars.appendChild(star);
    }
  }

  function runCoachingAdvice(run) {
    if (run.failureReason === "contact") return "地狱档一碰即败：提前收脚，给车头和车尾都留出余量，不能贴着障碍硬挤。";
    if (run.success) {
      if (run.levelId && run.stars < 3) return courseStarGoal(run, LEVELS[run.levelId - 1].starTime, false);
      if (run.hits || run.scrapes) return "下次目标：提前松开踏板，零撞击、零剐蹭再挑战三星。";
      if (run.stars < 3) return "下次目标：保持零碰撞，把用时缩短到 " + currentRules().starTime + " 秒内。";
      return "已达三星目标，试试其他关卡或车型。";
    }
    if (game.stage === "checkpoint") return "下次先让车身经过绿色检查区，再去黄色卸货口。";
    if (game.park.wrongDirection) return "下次先调整朝向：" + requiredHeading() + "。";
    if (game.park.inside && game.stage !== "exit" && !game.reverseEntered) return "下次让车尾先倒进车位，正向开入不能通关。";
    if (game.park.inside && !game.park.aligned) return "已经进框！下次轻转方向摆正车身，再松开踏板。";
    if (game.park.inside) return "已经进框！下次提前松开踏板，留出 " + parkingRules().stableTime + " 秒停稳。";
    if (pointInTarget(game.layout.target, game.car.x, game.car.y, 0)) return "车身还有一角越线。下次看清描亮的车角，再低速微调。";
    if (run.hits || run.scrapes) return "下次在障碍前提前松开踏板，多分几次前进后退。";
    if (game.stage === "exit") return "倒库已完成！下次驶到绿色出口，按要求朝向停稳。";
    return "下次试试：" + parkingHelpMessage() + "。";
  }

  function showResult(success) {
    pendingResultCues.clear();
    setupChaseGoal = null;
    clearSceneView();
    resultOverlay.scrollTop = 0;
    document.querySelector("#runDetails").open = false;
    const mode = MODES[game.mode];
    const level = currentRules();
    const netTime = game.elapsed;
    const stars = success ? rateRun(netTime, game.hits, game.scrapes, level.starTime) : 0;
    const previous = recordFor(game.mode, game.difficulty);
    const previousBest = previous ? previous.bestTime : null;
    const firstClear = !previous || !previous.clears;
    const run = {
      levelId: currentLevel() ? game.levelId : null,
      vehicle: game.vehicle,
      mode: game.mode,
      difficulty: game.difficulty,
      timeLimit: level.time,
      bonusTime: game.bonusTime,
      countPlay: !game.resultRecorded,
      success,
      netTime,
      penalty: game.penalty,
      hits: game.hits,
      scrapes: game.scrapes,
      failureReason: !success && game.failureFx ? game.failureFx.reason : "",
      stars,
      almostIn: !success && game.park.inside,
      seed: game.map ? game.map.seed : 0,
    };
    run.departure = game.rankDeparture;
    if (run.departure) run.departure.closed = true;
    run.chaseTarget = game.chaseTarget;
    run.previousScore = previous && Number.isFinite(previous.bestScore) ? previous.bestScore : null;
    run.score = challengeScore(run);
    run.rank = game.rankSubmission || (game.rankSubmission = { state: "idle" });
    markIntroSeen();
    const improved = commitRun(run);
    game.resultRecorded = true;
    run.improved = improved;
    run.previousBest = previousBest;
    run.firstHighThreeStars = success && !run.levelId && run.difficulty !== "easy" && stars === 3 && (!previous || previous.bestStars < 3);
    const verdict = runVerdict(run);
    run.title = verdict.title;
    run.quip = verdict.quip;
    run.beat = 0;
    game.lastRun = run;
    renderChallengeResult(run);
    const chasePanel = document.querySelector("#chaseOutcome");
    focusRankResult(run, Boolean(run.chaseTarget));
    resultCard.classList.remove("has-rank-action");
    chasePanel.hidden = !run.chaseTarget;
    if (run.chaseTarget) {
      document.querySelector("#chaseBenchmark").textContent = (run.chaseTarget.kind === "lead" ? "扩大领先 · 出发时综合分 " : "追分目标 · 出发时第 " + run.chaseTarget.rank + " 名 · ") + (run.chaseTarget.cents / 100).toFixed(2) + " 分";
      document.querySelector("#chaseVerdict").textContent = run.success ? "正在核对综合成绩…" : "本局未计分";
      document.querySelector("#chaseStanding").textContent = "正在查询综合榜…";
      document.querySelector("#refreshChaseStanding").hidden = true;
      document.querySelector("#chaseAgain").hidden = true;
      continueChase.disabled = false;
      document.querySelector("#nextRankRow").hidden = true;
    }
    submitChallengeScore(run).then(() => {
      if (!run.levelId && (run.chaseTarget || rankAvailable()) && isCurrentChaseResult(run)) refreshChaseResult(run);
    });

    resultCard.classList.toggle("is-fail", !success);
    resultStarRule.textContent = `三星：零撞击、零剐蹭且 ${Number(level.starTime.toFixed(1))} 秒内`;
    resultStarRule.hidden = !success;
    resultKicker.textContent = challengeLabel(run) + (success ? " · 通关" : " · 考核不通过") + (run.bonusTime ? " · 使用续时 +" + run.bonusTime + " 秒" : "");
    resultTitle.textContent = success ? "本局通关" : run.failureReason === "contact" ? "碰撞失败" :
      run.failureReason === "timeout" ? "超时未通关" : "考核不通过";
    resultCopy.textContent = `教练点评：${run.title}。 ${run.quip}`;
    document.querySelector("#resultAdvice").textContent = runCoachingAdvice(run);
    document.querySelector("#resultAdvice").classList.toggle("has-star-goal", Boolean(success && run.levelId && stars < 3));
    const failureContact = !success && game.failureFx && game.failureFx.contact;
    document.querySelector("#contactSummary").hidden = !failureContact;
    document.querySelector("#reviewContactButton").hidden = !failureContact;
    if (failureContact) document.querySelector("#contactSummary").textContent = "接触位置：" + failureContact.part + " · " + failureContact.label;
    resultBeat.textContent = success
      ? `估算击败了全国 ${run.beat}% 的学员`
      : `据不完全统计，${run.beat}% 的学员也倒在这一关`;
    resultBeat.hidden = true;
    renderStars(stars);
    resultTime.textContent = `${netTime.toFixed(1)} 秒`;
    resultPenalty.textContent = game.penalty.toFixed(1);
    resultHits.textContent = String(game.hits);
    resultScrapes.textContent = String(game.scrapes);

    let recordText = "";
    let isBest = false;
    if (success && improved) {
      isBest = true;
      recordText = previousBest === null
        ? `首次通关，新纪录 ${netTime.toFixed(1)} 秒`
        : `新纪录！比之前快了 ${(previousBest - netTime).toFixed(1)} 秒`;
    } else if (success && previousBest !== null) {
      recordText = `最佳 ${previousBest.toFixed(1)} 秒 · 这把慢了 ${(netTime - previousBest).toFixed(1)} 秒`;
    } else if (!success && previousBest !== null) {
      recordText = `这一科最佳成绩 ${previousBest.toFixed(1)} 秒`;
    }
    resultRecord.textContent = recordText;
    resultRecord.hidden = !recordText;
    resultRecord.classList.toggle("is-best", isBest);

    const mission = currentLevel();
    const reward = document.querySelector("#stampReward");
    const chapter = success && firstClear && mission && chapterRecord(mission.chapter);
    reward.hidden = !chapter || !chapter.complete;
    authorRewardButton.hidden = reward.hidden || mission.chapter !== 0 || !authorRewardAvailable();
    authorRewardStatus.textContent = "";
    if (!reward.hidden) {
      reward.dataset.stamp = String(mission.chapter);
      rewardSeal.textContent = stampNames[mission.chapter];
      document.querySelector("#rewardTitle").textContent = "新章入册！";
      document.querySelector("#rewardProgress").textContent = CHALLENGES.chapters[mission.chapter] + " · " + chapter.clears + " / " + chapter.levels.length + " 关全通";
    }
    const graduated = success && mission && ordinaryCoursesCleared();
    const next = success && mission ? nextPlayableLevel(game.levelId) : success && !mission ? nextChallenge(game.mode, game.difficulty) : null;
    nextLevel.hidden = !next && !graduated;
    graduation.hidden = !graduated;
    if (graduated) {
      graduationKicker.textContent = "四章课程 · 全科毕业";
      graduationTitle.textContent = totalBestStars() === LEVELS.length * 3 ? "全关三星 · 库神" : LEVELS.length + " 关全通！";
      graduationCopy.textContent = LEVELS.length + " / " + LEVELS.length + " 通关 · " + totalBestStars() + " / " + LEVELS.length * 3 + " 星";
    }
    restartButton.classList.toggle("is-secondary", Boolean(next || graduated));
    restartButtonLabel.textContent = mission ? "原场地再挑战" : parkingRules().failOnContact ? "同一场地再挑战" : "换张随机场地再来";
    document.querySelector("#hellNewMapButton").hidden = !parkingRules().failOnContact;
    if (mission && (next || graduated)) {
      nextLevelTitle.textContent = next ? String(next.id).padStart(2, "0") + " " + next.title : "随机停车挑战";
      nextLevelCopy.textContent = next ? VEHICLES[next.vehicle].label + " · " + next.time + " 秒 · " + next.hint : "三种车辆随便选，继续刷新个人纪录";
      nextDifficultyButton.querySelector("span").textContent = next ? "挑战下一关" : "去停车挑战";
    } else if (next) {
      nextLevelTitle.textContent = MODES[next.mode].label + " · " + DIFFICULTIES[next.difficulty].label;
      nextLevelCopy.textContent = "随机新场地 · " + challengeTimeLimit(game.vehicle, next.difficulty) + " 秒";
      nextDifficultyButton.dataset.mode = next.mode; nextDifficultyButton.dataset.difficulty = next.difficulty;
      nextDifficultyButton.querySelector("span").textContent = "继续挑战";
    }
    resetShareActions();
    renderResultShare(run);
    resultComment.hidden = success || !game.car.destroyed || !game.failureFx || !game.failureFx.impacted ||
      !xhsCan("interactionOpenApi") || !xhsCan("writeTempFile");
    renderGrowthActions();
    hideToast();
    resultOverlay.classList.add("is-visible");
    if (!reward.hidden) armResultCue(rewardSeal, "parking-stamp");
    const beatTime = improved && Number.isFinite(previousBest);
    const beatScore = Number.isFinite(run.previousScore) && run.score > run.previousScore;
    if (success && (beatTime || beatScore)) armResultCue(resultStars.querySelector("i:nth-child(" + stars + ")"), "earn-star");
    refreshResultSkinGift();
  }

  function authorRewardAvailable() {
    return gameEl.dataset.authorRewardEnabled === "true" && xhsCan("rewardAuthor");
  }

  function isClubVisible() {
    return !clubHome.hidden && startOverlay.classList.contains("is-visible");
  }

  async function openAuthorReward(event) {
    const button = event.currentTarget;
    const fromClub = button === clubRewardButton;
    if (button.hidden || authorRewardPending || !authorRewardAvailable()) return;
    if (!(fromClub ? isClubVisible() : resultOverlay.classList.contains("is-visible"))) return;
    const run = game.lastRun;
    authorRewardPending = true;
    authorRewardButtons.forEach(entry => entry.setAttribute("aria-disabled", "true"));
    if (!fromClub) authorRewardStatus.textContent = "";
    try {
      const result = await withTimeout(callMiniTool("rewardAuthor"), 120000);
      if (!result || result.errMsg !== "rewardAuthor:ok") throw new Error("reward panel unavailable");
    } catch (_) {
      const message = "暂时无法打开赞赏";
      if (fromClub) {
        if (isClubVisible()) showToast(message, 2);
      } else if (game.lastRun === run) authorRewardStatus.textContent = message;
    } finally {
      authorRewardPending = false;
      authorRewardButtons.forEach(entry => entry.setAttribute("aria-disabled", "false"));
    }
  }

  /* ---------------- 分享 ---------------- */

  function shareSummaryText() {
    const run = game.lastRun;
    if (!run) return "";
    const mode = MODES[run.mode].label;
    const level = run.levelId ? LEVELS[run.levelId - 1] : DIFFICULTIES[run.difficulty];
    const head = "《会停车吗你》" + challengeLabel(run);
    if (!run.success) {
      return `${head}：${(run.timeLimit || level.time) + (run.bonusTime || 0)} 秒未完成停车，考核不通过，获封「${run.title}」。换你来，能一把停好吗？`;
    }
    const stars = "★".repeat(run.stars) + "☆".repeat(3 - run.stars);
    return `${head}：${Number.isFinite(run.score) ? run.score.toFixed(2) + " 分，" : ""}${run.netTime.toFixed(1)} 秒入库${run.bonusTime ? "（使用续时 +" + run.bonusTime + " 秒）" : ""}，${stars}，获封「${run.title}」。你能更快吗？`;
  }

  function clipChars(text, max) {
    return String(text || "").slice(0, max);
  }

  function shareNoteTitle(run) {
    if (run.title) return clipChars(`${run.title}｜会停车吗你`, 20);
    const mode = MODES[run.mode].label;
    const level = DIFFICULTIES[run.difficulty].label;
    return clipChars(`${challengeLabel(run)}${run.success ? "停进去了" : "考核不通过"}`, 20);
  }

  function shareAchievement(run) {
    if (!run || !run.success) return "";
    if (run.podiumRank) return "进入停车综合榜前三 · 第 " + run.podiumRank + " 名";
    if (run.firstHighThreeStars) return "首次" + DIFFICULTIES[run.difficulty].label + "三星";
    if (Number.isFinite(run.previousScore) && run.score > run.previousScore) return "挑战分刷新个人纪录";
    if (run.improved && Number.isFinite(run.previousBest)) return "用时刷新个人纪录";
    return "";
  }

  function resultNoteLabel(state) {
    if (state === "timeout" || state === "failed" || state === "cancelled") return "重新分享战绩";
    return resultShare.classList.contains("is-featured") ? "发笔记晒战绩" : "分享战绩";
  }

  function renderResultShare(run) {
    const featured = Boolean(shareAchievement(run) && xhsCan("postNote"));
    const slot = document.querySelector(featured ? "#featuredShareSlot" : "#normalShareSlot");
    resultShare.classList.toggle("is-featured", featured);
    if (resultShare.parentNode !== slot) {
      const focused = document.activeElement === shareXhsButton;
      slot.appendChild(resultShare);
      if (focused) shareXhsButton.focus();
    }
    if (!shareBusy) shareXhsLabel.textContent = resultNoteLabel(shareStatus.dataset.state);
  }

  function shareNoteBody(run) {
    const achievement = shareAchievement(run);
    return clipChars(`${achievement ? achievement + "！\n" : ""}${shareSummaryText()}\n\n#会停车吗你 #停车游戏 #倒车入库`, 1000);
  }

  function xhsMiniTool() {
    try {
      const api = window.xhs && window.xhs.miniTool;
      return api && typeof api === "object" ? api : null;
    } catch (_) {
      return null;
    }
  }

  function xhsCan(name) {
    const api = xhsMiniTool();
    return Boolean(api && typeof api[name] === "function" && platformVersion >= (MIN_CLIENT_VERSION[name] || 0));
  }

  function callMiniTool(name, options) {
    const api = xhsMiniTool();
    if (!api || typeof api[name] !== "function") {
      return Promise.reject(new Error("unavailable"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const done = (fn) => (value) => {
        if (settled) return;
        settled = true;
        fn(value);
      };
      try {
        const result = api[name](Object.assign({}, options, {
          success: done(resolve),
          fail: done(reject),
        }));
        if (result && typeof result.then === "function") {
          result.then(done(resolve), done(reject));
        }
      } catch (err) {
        done(reject)(err);
      }
    });
  }

  function withTimeout(promise, ms) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), ms);
      promise.then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (err) => {
          clearTimeout(timer);
          reject(err);
        }
      );
    });
  }

  // Keep editing time separate from the short wait after returning to the game.
  // Deadlines use wall time: suspended WebView timers must not accept late success.
  function waitForNotePublish(options, onState) {
    // The photo itself selects the legacy publishing flow before pageType was supported.
    if (platformVersion >= 9430) options.pageType = "photo_publish";
    return new Promise(function (resolve, reject) {
      const hardDeadline = Date.now() + NOTE_PUBLISH_MAX_WAIT;
      let returnDeadline = 0;
      let away = Boolean(document.hidden);
      let settled = false;
      let timer;
      function deadline() { return returnDeadline ? Math.min(hardDeadline, returnDeadline) : hardDeadline; }
      function finish(error, result) {
        if (settled) return;
        if (Date.now() >= deadline()) {
          error = new Error("publish timeout");
          error.code = "publish_timeout";
        }
        settled = true;
        clearTimeout(timer);
        document.removeEventListener("visibilitychange", visibilityChanged);
        window.removeEventListener("blur", leftGame);
        window.removeEventListener("focus", returnedToGame);
        if (error) reject(error); else resolve(result);
      }
      function tick() {
        if (settled) return;
        clearTimeout(timer);
        const remaining = deadline() - Date.now();
        if (remaining <= 0) { finish(new Error("publish timeout")); return; }
        onState(returnDeadline ? "confirming" : "publishing", Math.ceil(remaining / 1000));
        timer = setTimeout(tick, Math.min(1000, remaining));
      }
      function leftGame() { away = true; }
      function returnedToGame() {
        if (settled || document.hidden || !away) return;
        away = false;
        // Repeated focus / background events never extend either deadline.
        if (!returnDeadline) returnDeadline = Date.now() + NOTE_PUBLISH_RETURN_WAIT;
        tick();
      }
      function visibilityChanged() { if (document.hidden) leftGame(); else returnedToGame(); }
      document.addEventListener("visibilitychange", visibilityChanged);
      window.addEventListener("blur", leftGame);
      window.addEventListener("focus", returnedToGame);
      tick();
      callMiniTool("postNote", options).then(function (result) { finish(null, result); }, function (error) { finish(error || new Error("publish failed")); });
    });
  }

  function notePublishFailureState(error) {
    return error && error.code === "publish_timeout" ? "timeout" : error && error.errCode === 20002 ? "cancelled" : "failed";
  }

  function setNotePublishState(state, seconds) {
    const labels = {
      preparing: "正在准备分享…", publishing: "等待发布返回…",
      confirming: "正在确认 · " + seconds + " 秒"
    };
    const messages = {
      preparing: "正在生成分享图片，请稍候。",
      publishing: "请完成笔记发布后返回，最多等待 3 分钟。",
      confirming: "正在确认发布结果，返回后最多等待 15 秒。",
      success: "已提交笔记发布。",
      timeout: "确认超时，可重新分享。",
      cancelled: "已取消发布，可重新分享。",
      failed: "未完成发布，可重新分享。"
    };
    shareStatus.dataset.state = state;
    shareStatus.hidden = state === "idle";
    const message = messages[state] || "";
    if (shareStatus.textContent !== message) shareStatus.textContent = message;
    shareXhsLabel.textContent = labels[state] || resultNoteLabel(state);
  }

  function extractFilePath(res) {
    if (!res) return "";
    if (typeof res === "string") return res;
    if (typeof res !== "object") return "";
    const nested = res.data && typeof res.data === "object" ? res.data : null;
    return (
      res.filePath ||
      res.tempFilePath ||
      res.path ||
      res.url ||
      (nested && (nested.filePath || nested.tempFilePath || nested.path || nested.url)) ||
      ""
    );
  }

  async function writeShareTempFile(dataUrl) {
    if (!xhsCan("writeTempFile")) return "";
    const res = await withTimeout(callMiniTool("writeTempFile", { data: dataUrl }), 6000);
    return extractFilePath(res);
  }

  function resetShareActions() {
    lastShareDataUrl = "";
    commentSharePending = null;
    shareCommentButton.setAttribute("aria-busy", "false");
    shareCommentStatus.textContent = "将离开游戏并打开评论区";
    setNotePublishState("idle");
    setShareBusy(false);
  }

  function setShareBusy(busy, pendingLabel) {
    shareBusy = busy;
    shareXhsButton.disabled = busy;
    shareXhsButton.classList.toggle("is-loading", busy);
    shareXhsButton.setAttribute("aria-busy", String(busy));
    shareCommentButton.disabled = busy || Boolean(commentSharePending);
    if (busy && pendingLabel === "xhs") setNotePublishState("preparing");
    [restartButton, nextDifficultyButton, changeDifficultyButton, resultCloseButton, document.querySelector("#hellNewMapButton"), document.querySelector("#reviewContactButton")].forEach(function (button) { button.disabled = busy; });
    renderGrowthActions();
  }

  // 战绩图按需生成：结束页两个按钮点了才画，省掉一次没人看的预览渲染
  function ensureShareImage(run) {
    if (lastShareDataUrl) return lastShareDataUrl;
    try {
      lastShareDataUrl = buildShareImage(run);
    } catch (_) {
      lastShareDataUrl = "";
    }
    return lastShareDataUrl;
  }

  function shareSceneFrame(width, height) {
    if (!game.layout || !(width > 0 && height > 0)) return null;
    const layout = game.layout, bounds = layout.bounds, pad = 12 * layout.scale;
    let left = bounds.left - pad, right = bounds.right + pad;
    let top = bounds.top - pad, bottom = bounds.bottom + pad;
    if (game.car.destroyed && game.failureFx) {
      const footprint = assessmentFootprint();
      left = Math.min(left, game.car.x - footprint.extentX / 2 - pad);
      right = Math.max(right, game.car.x + footprint.extentX / 2 + pad);
      top = Math.min(top, game.car.y - footprint.extentY / 2 - pad);
      bottom = Math.max(bottom, game.car.y + footprint.extentY / 2 + pad);
    }
    const paintScale = Math.min(width / (right - left), height / (bottom - top)) * 2;
    const sourceWidth = Math.ceil((right - left) * paintScale);
    const sourceHeight = Math.ceil((bottom - top) * paintScale);
    const fit = Math.min(width / sourceWidth, height / sourceHeight);
    return {left:left, top:top, right:right, bottom:bottom, paintScale:paintScale,
      sourceWidth:sourceWidth, sourceHeight:sourceHeight,
      drawWidth:sourceWidth * fit, drawHeight:sourceHeight * fit};
  }

  function blitPlayfield(g, x, y, width, height) {
    const frame = shareSceneFrame(width, height);
    if (!frame) return false;
    const bitmap = document.createElement("canvas");
    bitmap.width = frame.sourceWidth; bitmap.height = frame.sourceHeight;
    const exportCtx = bitmap.getContext("2d");
    if (!exportCtx) return false;
    exportCtx.fillStyle = "#f5f1df"; exportCtx.fillRect(0, 0, bitmap.width, bitmap.height);
    exportCtx.setTransform(frame.paintScale, 0, 0, frame.paintScale,
      -frame.left * frame.paintScale, -frame.top * frame.paintScale);
    drawShareScene(exportCtx);
    g.drawImage(bitmap, 0, 0, bitmap.width, bitmap.height,
      x + (width - frame.drawWidth) / 2, y + (height - frame.drawHeight) / 2,
      frame.drawWidth, frame.drawHeight);
    return true;
  }

  function drawShareScene(exportCtx, options) {
    const liveCtx = ctx;
    try {
      ctx = exportCtx;
      // Keep the result pose while omitting the live camera zoom.
      draw(Object.assign({share:true}, options));
    } finally {
      ctx = liveCtx;
    }
  }

  function buildCrashSceneImage() {
    const bitmap = document.createElement("canvas");
    bitmap.width = 720;
    bitmap.height = 540;
    const g = bitmap.getContext("2d");
    if (!g) return "";
    const layout = game.layout, car = game.car, bounds = layout.bounds;
    const footprint = assessmentFootprint();
    const width = Math.max(footprint.extentX * 2.45, footprint.extentY * 3.25, 190 * layout.scale);
    const scale = bitmap.width / width;
    const height = bitmap.height / scale;
    const left = clamp(car.x - width / 2, Math.min(bounds.left, car.x - footprint.extentX), Math.max(bounds.right - width, car.x + footprint.extentX - width));
    const top = clamp(car.y - height * .58, Math.min(bounds.top, car.y - footprint.extentY), Math.max(bounds.bottom - height, car.y + footprint.extentY - height));
    g.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
    drawShareScene(g, { hideAssessmentStamp: true });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "destination-over";
    g.fillStyle = "#f5f1df";
    g.fillRect(0, 0, bitmap.width, bitmap.height);
    return bitmap.toDataURL("image/png");
  }

  function buildShareImage(run) {
    const width = 720;
    const height = 960;
    const board = document.createElement("canvas");
    board.width = width;
    board.height = height;
    const g = board.getContext("2d");
    if (!g) return "";

    const level = run.levelId ? LEVELS[run.levelId - 1] : DIFFICULTIES[run.difficulty];
    const sceneX = 36;
    const sceneY = 36;
    const sceneW = width - 72;
    const sceneH = run.success ? 420 : 476;
    function fitLine(text, left, baseline, size, maxWidth, weight) {
      do {
        g.font = weight + " " + size + "px 'PingFang SC', 'Microsoft YaHei', sans-serif";
        if (g.measureText(text).width <= maxWidth || size <= 16) break;
        size -= 1;
      } while (size >= 16);
      g.fillText(text, left, baseline);
    }

    g.fillStyle = "#f5f1df";
    g.fillRect(0, 0, width, height);
    g.strokeStyle = "#171815";
    g.lineWidth = 14;
    g.strokeRect(7, 7, width - 14, height - 14);

    // Redraw the full lot at export resolution without the live camera crop.
    blitPlayfield(g, sceneX, sceneY, sceneW, sceneH);
    g.strokeStyle = "#171815";
    g.lineWidth = 5;
    g.strokeRect(sceneX, sceneY, sceneW, sceneH);

    g.fillStyle = "#171815";
    g.fillRect(sceneX, sceneY + sceneH + 22, 292, 52);
    g.fillStyle = "#f5f1df";
    g.font = "900 34px 'Arial Black', 'PingFang SC', sans-serif";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText("会停车吗你", sceneX + 14, sceneY + sceneH + 49);

    const badge = challengeLabel(run) + (run.levelId ? " · " + VEHICLES[run.vehicle || "car"].label : "");
    g.fillStyle = run.success ? "#9ee0b0" : "#f05b32";
    g.fillRect(sceneX + 308, sceneY + sceneH + 22, sceneW - 308, 52);
    g.fillStyle = "#171815";
    g.font = "900 22px 'PingFang SC', sans-serif";
    fitLine(badge, sceneX + 322, sceneY + sceneH + 49, 22, sceneW - 336, 900);

    const title = run.title || (run.success ? "停进去了" : "路没保住");
    g.fillStyle = "#171815";
    let titleSize = 68;
    g.font = `900 ${titleSize}px 'Arial Black', 'PingFang SC', sans-serif`;
    while (titleSize > 38 && g.measureText(title).width > sceneW) {
      titleSize -= 4;
      g.font = `900 ${titleSize}px 'Arial Black', 'PingFang SC', sans-serif`;
    }
    let cursorY = sceneY + sceneH + 128;
    g.fillText(title, sceneX, cursorY);

    if (run.success) {
      g.fillStyle = "#f05b32";
      g.font = "900 48px 'PingFang SC', sans-serif";
      g.fillText("★".repeat(run.stars), sceneX, cursorY + 56);
      g.fillStyle = "rgba(23, 24, 21, 0.22)";
      g.fillText("★".repeat(3 - run.stars), sceneX + run.stars * 52, cursorY + 56);
      if (Number.isFinite(run.score)) {
        g.fillStyle = "#171815";
        g.font = "900 30px 'PingFang SC', sans-serif";
        g.textAlign = "right";
        g.fillText(run.score.toFixed(2) + " 分", sceneX + sceneW, cursorY + 56);
        g.textAlign = "left";
      }
      cursorY += 56;
    }

    const achievement = shareAchievement(run);
    if (achievement || run.quip) {
      g.fillStyle = "#4a4b45";
      fitLine(achievement || `教练点评：${run.quip}`, sceneX, cursorY + 46, 22, sceneW, 800);
    }

    if (run.beat) {
      g.fillStyle = "#f05b32";
      g.font = "900 26px 'PingFang SC', sans-serif";
      g.fillText(
        run.success ? `估算击败了全国 ${run.beat}% 的学员` : `${run.beat}% 的学员也倒在这一关`,
        sceneX,
        height - 236
      );
    }

    const rows = run.success
      ? [
          ["净用时" + (run.bonusTime ? ` · 续时 +${run.bonusTime} 秒` : ""), `${run.netTime.toFixed(1)} 秒`],
          ["撞击 / 剐蹭", `${run.hits} / ${run.scrapes}`],
        ]
      : [
          ["限时" + (run.bonusTime ? ` · 续时 +${run.bonusTime} 秒` : ""), `${(run.timeLimit || level.time) + (run.bonusTime || 0)} 秒`],
          ["撞击 / 剐蹭", `${run.hits} / ${run.scrapes}`],
        ];
    let rowX = sceneX;
    rows.forEach(([label, value]) => {
      const boxW = (sceneW - 12) / 2;
      g.strokeStyle = "#171815";
      g.lineWidth = 4;
      g.setLineDash([10, 8]);
      g.strokeRect(rowX, height - 210, boxW, 70);
      g.setLineDash([]);
      g.fillStyle = "#5f6059";
      g.font = "800 18px 'PingFang SC', sans-serif";
      g.textAlign = "left";
      g.fillText(label, rowX + 14, height - 186);
      g.fillStyle = "#171815";
      g.font = "900 30px 'Arial Black', 'PingFang SC', sans-serif";
      g.fillText(value, rowX + 14, height - 156);
      rowX += boxW + 12;
    });

    g.fillStyle = "#f3df42";
    g.fillRect(sceneX, height - 118, sceneW, 64);
    g.strokeStyle = "#171815";
    g.lineWidth = 5;
    g.strokeRect(sceneX, height - 118, sceneW, 64);
    g.fillStyle = "#171815";
    g.font = "900 22px 'PingFang SC', sans-serif";
    g.textAlign = "center";
    g.fillText(
      "倒车入库 · 侧方停车　你能几星？",
      width / 2,
      height - 84
    );

    return board.toDataURL("image/png");
  }

  async function postShareNote() {
    if (shareBusy) return;
    const run = game.lastRun;
    if (!run) return;
    setShareBusy(true, "xhs");
    try {
      if (!xhsMiniTool()) {
        setNotePublishState("idle");
        showToast("在小红书里打开才能一键发布", 1.8);
        return;
      }
      if (!xhsCan("postNote")) {
        setNotePublishState("idle");
        showToast("当前版本还不支持发笔记", 1.6);
        return;
      }
      const image = ensureShareImage(run);
      if (!image) {
        setNotePublishState("failed");
        showToast("战绩图没画出来，再试一次", 1.6);
        return;
      }
      let path = "";
      try {
        path = await writeShareTempFile(image);
      } catch (_) {
        path = "";
      }
      const url = path || image;
      await waitForNotePublish({
        title: shareNoteTitle(run),
        content: shareNoteBody(run),
        mediaInfo: {
          image_resources: [{ url }],
        },
      }, function (state, seconds) { setNotePublishState(state, seconds); });
      setNotePublishState("success");
      showToast("已提交笔记发布", 2);
    } catch (err) {
      setNotePublishState(notePublishFailureState(err));
    } finally {
      setShareBusy(false);
    }
  }

  async function openCrashComment() {
    if (resultComment.hidden || commentSharePending || shareBusy ||
        !resultOverlay.classList.contains("is-visible")) return;
    const run = game.lastRun;
    commentSharePending = run;
    shareCommentButton.disabled = true;
    shareCommentButton.setAttribute("aria-busy", "true");
    shareCommentStatus.textContent = "正在准备翻车现场…";
    const current = () => commentSharePending === run && game.lastRun === run && resultOverlay.classList.contains("is-visible");
    try {
      const image = buildCrashSceneImage();
      if (!image) throw new Error("missing crash image");
      const [path] = await Promise.all([writeShareTempFile(image), storageQueue]);
      if (!current() || shareBusy) return;
      if (!path) throw new Error("missing crash image file");
      const crash = run.failureReason === "contact" ? "碰一下就变汽车饼了" : "时间到，车也被压成饼了";
      const result = await withTimeout(callMiniTool("interactionOpenApi", {
        payload: {
          action: "post_comment",
          content: "我在《会停车吗你》玩「" + challengeLabel(run) + "」，" + crash + "。这关你们怎么停的？",
          media_bean: [{ media_type: "image", cover_image_url: path }]
        },
        saveToAlbum: false
      }), 6000);
      if (!result || result.routed !== true) throw new Error("comment route unavailable");
    } catch (error) {
      if (current() && error && error.errCode !== 20002) {
        shareCommentStatus.textContent = "没能打开评论区，点按钮可重试";
      }
    } finally {
      if (commentSharePending === run) {
        commentSharePending = null;
        shareCommentButton.disabled = shareBusy;
        shareCommentButton.setAttribute("aria-busy", "false");
        if (shareCommentStatus.textContent === "正在准备翻车现场…") {
          shareCommentStatus.textContent = "将离开游戏并打开评论区";
        }
      }
    }
  }

  /* ---------------- 粒子 ---------------- */

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 135;
      game.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: 2 + Math.random() * 6,
        color,
        life: 0.5 + Math.random() * 0.8,
        spin: (Math.random() - 0.5) * 9,
        angle: Math.random() * Math.PI,
      });
    }
  }

  function updateParticles(dt) {
    const list = game.particles;
    if (!list.length) return;
    let write = 0;
    for (let i = 0; i < list.length; i += 1) {
      const particle = list[i];
      particle.life -= dt;
      if (particle.life <= 0) continue;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      if (particle.kind === "smoke") {
        particle.vx *= Math.pow(0.42, dt);
        particle.vy *= Math.pow(0.55, dt);
        particle.size += particle.growth * dt;
      } else if (particle.kind === "spark") {
        particle.vx *= Math.exp(-8 * dt);
        particle.vy *= Math.exp(-8 * dt);
      } else {
        particle.vy += 170 * dt;
        particle.angle += particle.spin * dt;
      }
      list[write] = particle;
      write += 1;
    }
    list.length = write;
  }

  /* ---------------- 绘制 ---------------- */

  let trainingPaperPattern = null;

  function assessmentPose(age, reducedMotion) {
    const elapsed = Math.max(0, age - ASSESSMENT_IMPACT);
    const landed = age >= ASSESSMENT_IMPACT;
    if (reducedMotion) return { toolAlpha: 0, lift: 0, angle: 0, shake: 0,
      bodyX: 1, bodyY: 1, pancakeX: 1, pancakeY: 1,
      sealAlpha: landed ? 1 : 0, sealScale: 1, dust: 0, impact: 0, impactSpread: 1, toolX: 1, toolY: 1 };
    const fall = clamp((age - .18) / .40, 0, 1);
    const raise = clamp((age - 1.20) / .84, 0, 1);
    const spread = clamp(elapsed / .20, 0, 1);
    const smoothSpread = spread * spread * (3 - 2 * spread);
    const released = Math.max(0, age - 1.54);
    const bounce = age > 1.54 ? Math.sin(released * 24) * Math.exp(-released * 7) * .055 : 0;
    return {
      toolAlpha: clamp(age / .12, 0, 1) * (1 - clamp((raise - .74) / .26, 0, 1)),
      lift: 200 * (1 - Math.pow(fall, 3)) + 300 * Math.pow(raise, 1.6),
      angle: landed ? Math.sin(elapsed * 24) * .006 * Math.exp(-elapsed * 12) : -.025 * (1 - fall),
      // Cast iron stays rigid while the vehicle spreads beneath it.
      toolX: 1, toolY: 1,
      bodyX: 1, bodyY: 1,
      pancakeX: .80 + smoothSpread * .20 - bounce,
      pancakeY: .35 + smoothSpread * .65 + bounce,
      shake: landed && elapsed < .38 ? Math.sin(elapsed * 95) * 9 * Math.exp(-elapsed * 10) : 0,
      sealAlpha: clamp((age - ASSESSMENT_VERDICT_START) / .18, 0, 1),
      sealScale: 1 + Math.max(0, 1 - (age - ASSESSMENT_VERDICT_START) / ASSESSMENT_VERDICT_SETTLE) * .10,
      impact: landed ? Math.max(0, 1 - elapsed / .38) : 0,
      impactSpread: 1 + Math.min(1, elapsed / .38) * .55,
      dust: landed && elapsed < .85 ? Math.sin(Math.min(1, elapsed / .07) * Math.PI / 2) * (1 - elapsed / .85) : 0,
    };
  }

  function assessmentFootprint() {
    const art = ASSESSMENT_ART[game.vehicle] || ASSESSMENT_ART.car;
    const length = game.layout.carLength * 1.28;
    const width = length * art.ratio;
    const cos = Math.abs(Math.cos(game.car.angle)), sin = Math.abs(Math.sin(game.car.angle));
    return { length: length, width: width,
      extentX: cos * length + sin * width, extentY: sin * length + cos * width };
  }

  function drawAssessmentPancake(forShare) {
    const car = game.car, layout = game.layout;
    const pose = assessmentPose(game.failureFx.age, markerMotionPreference && markerMotionPreference.matches);
    const art = ASSESSMENT_ART[game.vehicle] || ASSESSMENT_ART.car;
    const footprint = assessmentFootprint();
    ctx.save();
    if (!forShare) {
      ctx.beginPath(); ctx.rect(0, layout.playTop, W, layout.controlTop - layout.playTop); ctx.clip();
    }
    ctx.translate(car.x, car.y); ctx.rotate(car.angle);
    ctx.scale(pose.pancakeX, pose.pancakeY);
    ctx.fillStyle = "rgba(23,24,21,.18)";
    ctx.beginPath(); ctx.ellipse(0, layout.carWidth * .12, footprint.length * .51, footprint.width * .45, 0, 0, Math.PI * 2); ctx.fill();
    if (playerVehicleArt() === game.vehicle && art.image && art.image.complete && art.image.naturalWidth > 0) {
      // Uniform scaling preserves the approved folded body and face-up tire discs.
      const height = footprint.length * art.image.naturalHeight / art.image.naturalWidth;
      ctx.drawImage(art.image, -footprint.length / 2, -height / 2, footprint.length, height);
    } else {
      // Keep the player's actual paint/cargo visible if an effect image is unavailable.
      ctx.save(); ctx.scale(1.2, .6);
      drawCar(0, 0, 0, playerVehicleColor(), "", game.vehicle, layout.carLength, layout.carWidth, playerVehicleArt());
      ctx.restore();
    }
    ctx.restore();
  }

  function drawAssessmentWeight(pose) {
    const car = game.car, layout = game.layout;
    const scale = clamp(layout.scale, .6, 1.35);
    const footprint = assessmentFootprint();
    const depth = Math.max(52 * scale, footprint.extentY + 14 * scale);
    const width = Math.max(112 * scale, footprint.extentX + 28 * scale, depth * 1.5);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, layout.playTop, W, layout.controlTop - layout.playTop); ctx.clip();
    if (pose.impact > 0) {
      ctx.save(); ctx.translate(car.x, car.y); ctx.globalAlpha = pose.impact;
      ctx.strokeStyle = "#f3df42"; ctx.lineWidth = 5 * scale;
      ctx.beginPath(); ctx.ellipse(0, 0, width * .64 * pose.impactSpread, depth * .72 * pose.impactSpread, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#171815"; ctx.lineWidth = 2 * scale;
      for (let i = 0; i < 12; i += 1) {
        const angle = i * Math.PI / 6;
        const x = Math.cos(angle) * width * .65 * pose.impactSpread;
        const y = Math.sin(angle) * depth * .72 * pose.impactSpread;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * 16 * scale, y + Math.sin(angle) * 12 * scale); ctx.stroke();
      }
      ctx.restore();
    }
    if (pose.dust > 0) {
      ctx.save(); ctx.fillStyle = "#f5e1b1"; ctx.globalAlpha = pose.dust * .9;
      const spread = 1 + (1 - pose.dust) * .3;
      for (let i = 0; i < 8; i += 1) {
        const angle = i * Math.PI / 4;
        ctx.beginPath(); ctx.ellipse(car.x + Math.cos(angle) * width * .55 * spread, car.y + Math.sin(angle) * depth * .60 * spread,
          18 * scale, 11 * scale, angle, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    const art = ASSESSMENT_ART.weight;
    if (pose.toolAlpha > 0 && art.image && art.image.complete && art.image.naturalWidth > 0) {
      const shadow = 1 - clamp(pose.lift / 300, 0, 1);
      ctx.globalAlpha = pose.toolAlpha * (.08 + shadow * .23);
      ctx.fillStyle = "#171815"; ctx.beginPath();
      ctx.ellipse(car.x, car.y + 5 * scale, width * (.4 + shadow * .12), depth * .52, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = pose.toolAlpha;
      ctx.translate(car.x, car.y + depth * .55 + 12 * scale - pose.lift * scale);
      ctx.rotate(pose.angle);
      const height = width * art.image.naturalHeight / art.image.naturalWidth;
      ctx.drawImage(art.image, -width / 2, -height, width, height);
    }
    ctx.restore();
  }

  function drawAssessmentStamp() {
    if (!game.failureFx || (game.state !== "assessment" && game.state !== "failed")) return;
    const layout = game.layout, b = layout.bounds, car = game.car;
    const pose = assessmentPose(game.failureFx.age, markerMotionPreference && markerMotionPreference.matches);
    drawAssessmentWeight(pose);
    if (pose.sealAlpha <= 0) return;
    const width = Math.min(218, (b.right - b.left) * .63), height = width * .34;
    const halfCarY = assessmentFootprint().extentY / 2;
    const gap = halfCarY + height / 2 + 26 * layout.scale;
    const above = car.y - gap - height * .65 >= b.top + 5;
    const y = clamp(car.y + (above ? -gap : gap), b.top + height * .65, b.bottom - height * .65);
    const x = clamp(car.x, b.left + width * .55, b.right - width * .55);
    ctx.save(); ctx.globalAlpha = pose.sealAlpha;
    ctx.translate(x, y); ctx.rotate(-.08); ctx.scale(pose.sealScale, pose.sealScale);
    ctx.fillStyle = "rgba(245,241,223,.94)"; ctx.fillRect(-width / 2, -height / 2, width, height);
    ctx.strokeStyle = "#c83d32"; ctx.lineWidth = 3;
    ctx.strokeRect(-width / 2, -height / 2, width, height);
    ctx.lineWidth = 1; ctx.strokeRect(-width / 2 + 4, -height / 2 + 4, width - 8, height - 8);
    ctx.fillStyle = "#c83d32";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "900 " + width * .156 + "px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    ctx.fillText("考核不通过", 0, -height * .09, width * .87);
    ctx.font = "800 " + width * .067 + "px 'PingFang SC', sans-serif";
    ctx.fillText("这下，真·平了。", 0, height * .29);
    ctx.restore();
  }

  function drawChampionUnderglow() {
    const car = game.car, layout = game.layout;
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.scale(layout.carLength * .68, layout.carWidth * .94);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, "#ffcc39");
    glow.addColorStop(.62, "rgba(255, 179, 20, .85)");
    glow.addColorStop(1, "rgba(255, 179, 20, 0)");
    ctx.globalAlpha = .55 + game.successFx * .35;
    ctx.fillStyle = glow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function draw(options) {
    const forShare = Boolean(options && options.share);
    const playerArt = playerVehicleArt();
    const contactReview = !forShare && game.failureFx && game.failureFx.contact && dismissedOverlay === resultOverlay;
    const pastPose = contactReview && reviewPose;
    ctx.clearRect(0, 0, W, H);
    const stampShake = !forShare && game.state === "assessment" && game.failureFx
      ? assessmentPose(game.failureFx.age, markerMotionPreference && markerMotionPreference.matches).shake : 0;
    ctx.save();
    ctx.translate(stampShake, -stampShake * .5);
    // 停进去之后镜头缓缓推向车位，给成功时刻一个值得截图的特写
    const zoomT = !forShare && game.state === "success" ? game.successFx : 0;
    const zoom = zoomT > 0 ? 1 + 0.18 * (1 - Math.pow(1 - zoomT, 3)) : 1;
    if (zoom > 1) {
      const focus = game.layout.target;
      ctx.save();
      ctx.translate(focus.cx, focus.cy);
      ctx.scale(zoom, zoom);
      ctx.translate(-focus.cx, -focus.cy);
    }
    drawScene();
    if (!pastPose) drawSkids();
    drawParkingTarget();
    const parkingGuidance = !forShare && game.state === "playing" && !game.guide.active && game.stage !== "checkpoint";
    if (parkingGuidance && detourGuideOn && game.layout.kind === "street-detour") drawDetourGuide();
    if (parkingGuidance && firstApproachHelp()) drawFirstApproach();
    if (parkingGuidance && nearFirstTurnLane() && !game.lastParkingOverlap) drawFirstTurnLine();
    if (!pastPose) drawSmokeParticles();
    drawParkedCars();
    drawStreetLife();
    if (game.state === "playing" && game.difficulty !== "hell" && !game.car.destroyed) {
      drawTrajectoryPrediction();
    }
    if (contactReview) {
      const contact = pastPose || game.failureFx.contact, layout = game.layout;
      drawCar(layout.ox + contact.carX * layout.scale, layout.oy + contact.carY * layout.scale, contact.angle, playerVehicleColor(), "", game.vehicle, undefined, undefined, playerVehicleArt());
      if (pastPose) { ctx.restore(); return; }
    } else if (!game.car.destroyed) {
      if (game.state === "success" && playerArt === "carChampion") drawChampionUnderglow();
      const fx = game.contactFx;
      const progress = 1 - fx.life / fx.duration;
      const wobble = fx.life > 0 ? Math.sin(progress * Math.PI * (fx.scrape ? 8 : 3)) * Math.pow(1 - progress, 1.5) * fx.strength : 0;
      // Scrapes shake only the artwork; the driving pose and collider stay stable.
      const shake = fx.scrape ? wobble * 1.3 * game.layout.scale : 0;
      ctx.save();
      ctx.translate(game.car.x + fx.nx * shake, game.car.y + fx.ny * shake);
      ctx.rotate(wobble * (fx.scrape ? 0.025 : 0.035));
      ctx.scale(1 - Math.abs(wobble) * (fx.scrape ? 0.01 : 0.035), 1 + Math.abs(wobble) * (fx.scrape ? 0.005 : 0.02));
      if (game.state === "assessment" && game.failureFx) {
        const pose = assessmentPose(game.failureFx.age, markerMotionPreference && markerMotionPreference.matches);
        ctx.rotate(game.car.angle); ctx.scale(pose.bodyX, pose.bodyY); ctx.rotate(-game.car.angle);
      }
      drawCar(0, 0, game.car.angle, playerVehicleColor(), "", game.vehicle, undefined, undefined, playerArt);
      ctx.restore();
      if (!game.correction || !parkingGuidance) drawPlayerMarker();
    } else if (game.failureFx && game.failureFx.impacted) drawAssessmentPancake(forShare);
    else drawCrushedCar(game.car, game.layout.carLength, game.layout.carWidth, playerVehicleColor(), game.vehicle, playerArt !== game.vehicle ? playerArt : undefined);
    if (parkingGuidance) {
      if (!game.correction) drawTargetHeading();
      if (pointInTarget(game.layout.target, game.car.x, game.car.y, 0)) drawOutsideCorners();
      if (game.correction && game.correction.dir) drawCorrectionArrow(game.correction);
    }
    drawStabilityRing();
    if (game.state === "tank" || (game.state === "failed" && game.car.destroyed && !game.failureFx)) drawTank();
    drawContactFx();
    drawParticles();
    if (zoom > 1) ctx.restore();
    ctx.restore();
    if (!forShare && game.flash > 0) {
      ctx.save();
      ctx.globalAlpha = game.flash * 0.38;
      ctx.fillStyle = "#fff4b0";
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (!(options && options.hideAssessmentStamp) && !contactReview &&
        (!game.failureFx || !(game.failureFx.reviewLeft > 0)) && (!forShare || game.state === "failed")) drawAssessmentStamp();
    if (!forShare) drawFailureContact();
  }

  function drawFailureContact() {
    const contact = game.failureFx && game.failureFx.contact;
    if (!contact || (game.state !== "assessment" && game.state !== "failed")) return;
    const layout = game.layout, bounds = layout.bounds, scale = clamp(layout.scale, .75, 1.2);
    const x = layout.ox + contact.x * layout.scale, y = layout.oy + contact.y * layout.scale;
    const radius = 9 * scale;
    const label = contact.part + "接触" + contact.label;
    ctx.save();
    ctx.beginPath(); ctx.rect(bounds.left, layout.playTop, bounds.right - bounds.left, layout.controlTop - layout.playTop); ctx.clip();
    ctx.fillStyle = "#fff9e8"; ctx.strokeStyle = "#bf351e"; ctx.lineWidth = 3 * scale;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 3 * scale, y - 3 * scale); ctx.lineTo(x + 3 * scale, y + 3 * scale);
    ctx.moveTo(x + 3 * scale, y - 3 * scale); ctx.lineTo(x - 3 * scale, y + 3 * scale); ctx.stroke();
    ctx.font = "800 " + (11 * scale) + "px PingFang SC,sans-serif";
    const width = Math.min(bounds.right - bounds.left - 12 * scale, ctx.measureText(label).width + 14 * scale);
    const height = 24 * scale;
    const left = clamp(x - width / 2, bounds.left + 4 * scale, bounds.right - width - 4 * scale);
    const top = y - radius - height - 5 * scale > bounds.top ? y - radius - height - 5 * scale : y + radius + 5 * scale;
    ctx.fillStyle = "#fff9e8"; ctx.lineWidth = scale;
    ctx.fillRect(left, top, width, height); ctx.strokeRect(left, top, width, height);
    ctx.fillStyle = "#8b2e1c"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, left + width / 2, top + height / 2, width - 8 * scale);
    ctx.restore();
  }

  function updatePlayerMarker(dt) {
    const hint = game.playerMarker;
    if (input.gas || input.brake || Math.abs(game.car.speed) > .1 * game.layout.scale) {
      hint.introLeft = 0;
      hint.idleTime = 0;
      hint.bobTime = 0;
      return;
    }
    hint.introLeft = Math.max(0, hint.introLeft - dt);
    hint.idleTime = Math.min(PLAYER_MARKER_DELAY, hint.idleTime + dt);
    hint.bobTime = shouldShowPlayerMarker() ? (hint.bobTime + dt) % 3.6 : 0;
  }

  function playerMarkerLift(reducedMotion) {
    if (reducedMotion) return 0;
    const phase = game.playerMarker.bobTime;
    if (phase < 2 || phase > 2.8) return 0;
    const wave = Math.sin((phase - 2) / .8 * Math.PI);
    return 3 * clamp(game.layout.scale, .75, 1.3) * wave * wave;
  }

  function shouldShowPlayerMarker() {
    return game.state === "playing" && !game.car.destroyed
      && (game.playerMarker.introLeft > 0 || game.playerMarker.idleTime >= PLAYER_MARKER_DELAY);
  }

  function drawPlayerMarker() {
    if (!shouldShowPlayerMarker()) return;
    const car = game.car;
    const layout = game.layout;
    const scale = clamp(layout.scale, .75, 1.3);
    const size = 5 * scale;
    // Include mirrors and tires, keeping the marker outside the rotated vehicle.
    const halfHeight = (Math.abs(Math.sin(car.angle)) * layout.carLength * 1.03
      + Math.abs(Math.cos(car.angle)) * layout.carWidth * 1.3) / 2;
    const gap = 5 * scale;
    const above = car.y - halfHeight - gap - size * 2 >= layout.bounds.top + 2;
    const lift = playerMarkerLift(markerMotionPreference && markerMotionPreference.matches);
    const baseY = car.y + (above ? -1 : 1) * (halfHeight + gap);
    // Lift away from the car, with enough clearance for the full arrow at edges.
    const tipY = above ? Math.max(layout.bounds.top + size * 2 + 2, baseY - lift)
      : Math.min(layout.bounds.bottom - size * 2 - 2, baseY + lift);
    const x = clamp(car.x, layout.bounds.left + size + 2, layout.bounds.right - size - 2);
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(x, tipY);
    // Stay upright in screen space; flip below the car when the upper edge is tight.
    ctx.scale(1, above ? 1 : -1);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-size, -size * 1.15);
    ctx.lineTo(-size * .38, -size * 1.15);
    ctx.lineTo(-size * .38, -size * 2);
    ctx.lineTo(size * .38, -size * 2);
    ctx.lineTo(size * .38, -size * 1.15);
    ctx.lineTo(size, -size * 1.15);
    ctx.closePath();
    ctx.fillStyle = "#f58d72";
    ctx.strokeStyle = "#171815";
    ctx.lineWidth = Math.max(1, 1.2 * scale);
    ctx.lineJoin = "round";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawTrajectoryPrediction() {
    const { car } = game;
    const { carLength, carWidth, controlTop, playTop } = game.layout;
    const direction = game.driveDirection;
    const vehicle = VEHICLES[game.vehicle];
    const startDistance = carLength * 0.5;
    const previewDistance = carLength * 1.12;
    const step = 5;
    const trackOffset = carWidth * 0.38;
    const leftTrack = [];
    const rightTrack = [];
    let x = car.x;
    let y = car.y;
    let angle = car.angle;

    for (let distance = step; distance <= startDistance + previewDistance; distance += step) {
      const signedStep = step * direction;
      const pose = CHALLENGES.advance({ x: x, y: y, angle: angle }, signedStep, game.actualSteer, vehicle, game.layout.scale);
      x = pose.x; y = pose.y; angle = pose.angle;
      if (distance < startDistance) continue;
      const sideX = -Math.sin(angle) * trackOffset;
      const sideY = Math.cos(angle) * trackOffset;
      leftTrack.push({ x: x + sideX, y: y + sideY });
      rightTrack.push({ x: x - sideX, y: y - sideY });
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, playTop, W, controlTop - playTop + 4);
    ctx.clip();
    drawTrajectoryLine(leftTrack);
    drawTrajectoryLine(rightTrack);
    ctx.restore();
  }

  function drawTrajectoryLine(points) {
    if (points.length < 2) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(255, 249, 222, 0.86)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawDetourGuide() {
    const layout = game.layout;
    ctx.save();
    ctx.translate(layout.ox, layout.oy);
    ctx.scale(layout.scale, layout.scale);
    ctx.strokeStyle = "#fff0aa";
    ctx.lineWidth = 2;
    roundedRectPath(199, 230, 90, 44, 8);
    ctx.stroke();

    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = ctx.fillStyle = "#fff";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.setLineDash([5, 13]);
    ctx.beginPath();
    ctx.moveTo(332, 233);
    ctx.bezierCurveTo(316, 227, 315, 209, 298, 197);
    ctx.bezierCurveTo(281, 185, 252, 174, 221, 174);
    ctx.lineTo(137, 174);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(129, 174);
    ctx.lineTo(142, 167);
    ctx.lineTo(142, 181);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawStreetScene() {
    const layout = game.layout, scale = layout.scale;
    const street = layout.street, lower = street.lowerCurb || 284;
    // Reuse the existing paper print, then replace only the training board.
    drawTrainingSurface();
    ctx.save(); ctx.translate(layout.ox, layout.oy); ctx.scale(scale, scale);
    ctx.fillStyle = ROAD_SURFACE; ctx.fillRect(4, 5, 382, 340);
    ctx.strokeStyle = "#171815"; ctx.lineWidth = 2;
    ctx.fillStyle = "#e4dcc2";
    ctx.fillRect(4, 5, 382, 55); ctx.fillRect(4, lower + 4, 382, Math.max(0, 341 - lower));
    ctx.save(); ctx.beginPath(); ctx.rect(4, 5, 382, 340); ctx.clip();
    ctx.strokeStyle = "rgba(23,24,21,.13)"; ctx.lineWidth = .8;
    for (let x = 10; x < 390; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, 5); ctx.lineTo(x, 60); ctx.moveTo(x, lower + 4); ctx.lineTo(x, 345); ctx.stroke();
    }
    [32, lower + 16, lower + 40].forEach(function (y) { if (y > 345) return; ctx.beginPath(); ctx.moveTo(4, y); ctx.lineTo(386, y); ctx.stroke(); });
    // Flat shop roofs / awnings keep the same overhead view as the vehicles.
    [[43, street.cargo ? "便利店" : "咖啡", "#bd7770"], [151, street.cargo ? "卸货口" : "花店", "#90a77d"], [259, street.cargo ? "仓储" : "面包", "#d4b66e"]].forEach(function (shop) {
      ctx.fillStyle = "#171815"; ctx.fillRect(shop[0] + 2, 9, 87, 20);
      ctx.fillStyle = shop[2]; ctx.fillRect(shop[0], 7, 87, 18);
      ctx.strokeStyle = "#171815"; ctx.lineWidth = 1.5; ctx.strokeRect(shop[0], 7, 87, 18);
      for (let x = shop[0]; x < shop[0] + 87; x += 12) {
        ctx.fillStyle = (x - shop[0]) % 24 ? "#f7edcf" : shop[2]; ctx.fillRect(x, 22, Math.min(12, shop[0] + 87 - x), 7);
      }
      ctx.strokeRect(shop[0], 22, 87, 7);
      ctx.fillStyle = "#171815"; ctx.font = "800 9px PingFang SC,sans-serif"; ctx.textAlign = "center";
      ctx.fillText(shop[1], shop[0] + 43, 19);
    });
    ctx.fillStyle = "#c5c6b6"; ctx.strokeStyle = "#171815"; ctx.lineWidth = 1.5;
    [64, lower].forEach(function (y) {
      ctx.fillRect(4, y - 4, 382, 8); ctx.strokeRect(4, y - 4, 382, 8);
      ctx.strokeStyle = "rgba(23,24,21,.35)";
      for (let x = 20; x < 386; x += 22) { ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.stroke(); }
      ctx.strokeStyle = "#171815";
    });
    ctx.strokeStyle = "#eddb86"; ctx.lineWidth = 2; ctx.setLineDash([18, 14]);
    const centerLine = street.cargo ? (lower + 104) / 2 : 194;
    ctx.beginPath(); ctx.moveTo(8, centerLine); ctx.lineTo(382, centerLine); ctx.stroke(); ctx.setLineDash([]);
    if (street.detour) {
      // An unloading apron, rather than a parking bay, explains the blocker.
      ctx.save(); ctx.beginPath(); ctx.rect(198, 229, 92, 47); ctx.clip();
      ctx.fillStyle = "rgba(234,185,73,.22)"; ctx.fillRect(198, 229, 92, 47);
      ctx.strokeStyle = "#dfc36e"; ctx.lineWidth = 2;
      for (let x = 155; x < 300; x += 12) {
        ctx.beginPath(); ctx.moveTo(x, 276); ctx.lineTo(x + 47, 229); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#35483f"; ctx.font = "800 10px PingFang SC,sans-serif";
      ctx.textAlign = "center"; ctx.fillText("装卸中", 244, 302);
    }
    // Small lane arrows leave most of the maneuvering space visually quiet.
    [[74,street.cargo ? centerLine - 34 : 157,0], [199,street.cargo ? lower - 61 : 237,Math.PI]].forEach(function (arrow) {
      ctx.save(); ctx.translate(arrow[0], arrow[1]); ctx.rotate(arrow[2]);
      ctx.fillStyle = "rgba(255,249,232,.58)";
      ctx.beginPath(); ctx.moveTo(-12,-2); ctx.lineTo(3,-2); ctx.lineTo(3,-7); ctx.lineTo(14,0);
      ctx.lineTo(3,7); ctx.lineTo(3,2); ctx.lineTo(-12,2); ctx.closePath(); ctx.fill(); ctx.restore();
    });
    if (layout.street.crossing) {
      ctx.fillStyle = "#f9f4de";
      for (let y = 73; y < 278; y += 17) ctx.fillRect(279, y, 34, 9);
      ctx.fillRect(325, 204, 3, 70);
      ctx.fillStyle = "#35483f"; ctx.font = "800 10px PingFang SC,sans-serif";
      ctx.textAlign = "center"; ctx.fillText("让行", 350, 268);
      // Two curb ramps make the pedestrian route explicit without opening the
      // physical curb to player vehicles.
      ctx.fillStyle = "#d8bf70"; ctx.fillRect(279, 56, 34, 6); ctx.fillRect(279, 287, 34, 6);
      const phase = layout.street.crossing.phase;
      ctx.fillStyle = "#171815"; ctx.fillRect(317, 33, 14, 22);
      ctx.fillStyle = phase === "clear" ? "#8db97d" : phase === "waiting" ? "#ebc85d" : "#ed8c5d";
      ctx.beginPath(); ctx.arc(324, 44, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Benches, street lamps and planted beds all stay on the pavement.
    [30, 361].forEach(function (x) {
      ctx.fillStyle = "rgba(23,24,21,.17)"; ctx.beginPath(); ctx.arc(x + 2, 45, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f5edcf"; ctx.strokeStyle = "#171815"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, 43, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    if (!street.cargo) [39, 233, 345].forEach(function (x) {
      ctx.save(); ctx.translate(x, 333); drawFlowerbed(39, 17, 1); ctx.restore();
    });
    if (!street.cargo) {
      ctx.fillStyle = "#b98c60"; ctx.strokeStyle = "#171815"; ctx.lineWidth = 1.5;
      ctx.fillRect(116, 327, 39, 11); ctx.strokeRect(116, 327, 39, 11);
      ctx.beginPath(); ctx.moveTo(118, 332); ctx.lineTo(153, 332); ctx.stroke();
    }
    ctx.fillStyle = "#35483f"; ctx.font = "800 9px PingFang SC,sans-serif"; ctx.textAlign = "left";
    if (!street.cargo) ctx.fillText(street.detour ? "借道绕行 · 留足车头空间" : street.crossing ? "慢行 · 礼让行人" : "生活街区 · 低速停车", 12, 315);
    ctx.restore();
    ctx.strokeStyle = "#171815"; ctx.lineWidth = 2; ctx.strokeRect(4, 5, 382, 340);
    ctx.restore();
    drawParkingBays();
    if (layout.exitTarget && game.stage !== "exit") drawZone(layout.exitTarget, "稍后驶出", "upcoming");
    if (street.dock) drawBrickWallGroups(layout);
  }

  function drawStreetWalker(walker, clock) {
    const layout = game.layout, scale = layout.scale;
    const reduced = markerMotionPreference && markerMotionPreference.matches;
    const gait = reduced || walker.waiting ? 0 : Math.sin(clock * 8) * 2;
    ctx.save(); ctx.translate(layout.ox + walker.x * scale, layout.oy + walker.y * scale);
    ctx.rotate(walker.angle); ctx.scale(scale, scale);
    ctx.strokeStyle = "#252c27"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
    if (walker.pet) {
      ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(-11, 11); ctx.stroke();
      ctx.save(); ctx.translate(-13, 11);
      ctx.fillStyle = "rgba(23,24,21,.17)"; ctx.beginPath(); ctx.ellipse(1, 2, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#725037"; ctx.lineWidth = 2;
      [-4,4].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x + gait * .5, -5); ctx.moveTo(x, 4); ctx.lineTo(x - gait * .5, 5); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-11, -2, -9, -5 + gait * .5); ctx.stroke();
      ctx.fillStyle = "#c69a62"; ctx.strokeStyle = "#252c27"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-1, 0, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e1ba82"; ctx.beginPath(); ctx.ellipse(5, 0, 4, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#725037"; ctx.fillRect(3, -4, 3, 2); ctx.fillRect(3, 2, 3, 2);
      ctx.fillStyle = "#252c27"; ctx.beginPath(); ctx.arc(8, 0, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d56953"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(2,-3); ctx.lineTo(2,3); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = "rgba(23,24,21,.17)"; ctx.beginPath(); ctx.ellipse(1, 2, 8, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#293936"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-3,-3); ctx.lineTo(-7 + gait,-3); ctx.moveTo(-3,3); ctx.lineTo(-7 - gait,3); ctx.stroke();
    ctx.fillStyle = walker.color; ctx.strokeStyle = "#252c27"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(-1,0,5,7,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#e2b58c"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-1,-6); ctx.lineTo(gait,-8); ctx.moveTo(-1,6); ctx.lineTo(-gait,8); ctx.stroke();
    ctx.fillStyle = "#e2b58c"; ctx.strokeStyle = "#252c27"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(3,0,4.4,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#594236"; ctx.beginPath(); ctx.arc(2,0,4.1,Math.PI*.4,Math.PI*1.6); ctx.fill();
    ctx.restore();
  }

  function drawStreetLife() {
    const layout = game.layout, street = layout.street;
    if (!street) return;
    ctx.save(); ctx.beginPath(); ctx.rect(layout.bounds.left, layout.bounds.top,
      layout.bounds.right - layout.bounds.left, layout.bounds.bottom - layout.bounds.top); ctx.clip();
    street.traffic.forEach(function (actor) {
      if (actor.active === false) return;
      const body = streetTrafficBody(actor, layout, 0);
      drawCar(body.x, body.y, body.angle, body.color, "", body.vehicle, body.length, body.width, body.art);
      if (actor.stopped) {
        ctx.save(); ctx.translate(body.x, body.y); ctx.rotate(body.angle); ctx.fillStyle = "#e95842";
        ctx.fillRect(-body.length / 2, -body.width * .4, 2 * layout.scale, 4 * layout.scale);
        ctx.fillRect(-body.length / 2, body.width * .4 - 4 * layout.scale, 2 * layout.scale, 4 * layout.scale); ctx.restore();
      }
    });
    // A smooth back-and-forth sidewalk walk has no teleport at either end.
    const walk = function (offset, from, distance, y, pet, color) {
      const phase = (street.clock * .17 + offset) % (Math.PI * 2);
      return { x: from + (1 - Math.cos(phase)) * distance / 2, y: y,
        angle: Math.sin(phase) >= 0 ? 0 : Math.PI, pet: pet, color: color };
    };
    drawStreetWalker(walk(.5, 72, 143, 44, true, "#709dab"), street.clock);
    if (!street.cargo) drawStreetWalker(walk(2, 157, 92, 307, false, "#ba7b71"), street.clock + 1);
    if (street.crossing) {
      const group = streetCrossingGroup(street.crossing);
      group.waiting = street.crossing.phase !== "crossing";
      drawStreetWalker(group, street.clock);
    }
    ctx.restore();
  }

  function drawScene() {
    const layout = game.layout, b = layout.bounds, scale = layout.scale;
    if (layout.street) { drawStreetScene(); return; }
    drawTrainingSurface();
    drawParkingBays();
    drawTrainingStart();
    ctx.save();
    ctx.fillStyle = "#171815";
    ctx.font = "900 " + (9 * scale) + "px PingFang SC,sans-serif";
    ctx.textAlign = "left";
    const exercise = layout.kind === "dock" || layout.kind === "final" ? "模拟装卸" : game.mode === "parallel" ? "侧方停车" : "倒车入库";
    const topClear = layout.decorBays.every(function (bay) { return bay.cy - bay.hy > b.top + 28 * scale; })
      && layout.obstacles.every(function (item) { return item.y - item.h / 2 > b.top + 28 * scale; });
    if (topClear) {
      ctx.fillRect(b.left + 12 * scale, b.top + 9 * scale, 88 * scale, 17 * scale);
      ctx.fillStyle = "#f5f1df";
      ctx.fillRect(b.left + 10 * scale, b.top + 7 * scale, 88 * scale, 17 * scale);
      ctx.strokeStyle = "#171815"; ctx.lineWidth = 1.5 * scale;
      ctx.strokeRect(b.left + 10 * scale, b.top + 7 * scale, 88 * scale, 17 * scale);
      ctx.fillStyle = "#171815";
      ctx.fillText(exercise + "训练区", b.left + 13 * scale, b.top + 18 * scale);
      ctx.textAlign = "right";
      ctx.font = "700 " + (10 * scale) + "px Arial,sans-serif";
      ctx.fillText("NO. " + (currentLevel() ? String(currentLevel().id).padStart(2, "0") : "FREE"), b.right - 13 * scale, b.top + 18 * scale);
    }
    ctx.textAlign = "left";
    ctx.font = "800 " + (9 * scale) + "px PingFang SC,sans-serif";
    ctx.fillStyle = "#263f37";
    ctx.fillText((topClear ? "低速练习" : exercise + "训练区") + " · " + VEHICLES[game.vehicle].label, b.left + 13 * scale, b.bottom - 12 * scale);
    ctx.restore();
    if (layout.checkpoint) drawZone(layout.checkpoint, "检查区", game.stage === "checkpoint" ? "active" : "inactive");
    if (layout.exitTarget && game.stage !== "exit") drawZone(layout.exitTarget, "出口", "active");
    drawBrickWallGroups(layout);
    for (const item of layout.obstacles) {
      if (item.type === "cone") { drawCone(item.x, item.y, scale * 0.7); continue; }
      ctx.save(); ctx.translate(item.x, item.y);
      if (item.type === "garden") {
        drawFlowerbed(item.w, item.h, scale);
        ctx.restore();
        continue;
      }
      if (item.type === "wall" || item.type === "dock") {
        ctx.restore();
        continue;
      }
      ctx.fillStyle = "#171815";
      ctx.fillRect(-item.w / 2 + 3 * scale, -item.h / 2 + 4 * scale, item.w, item.h);
      ctx.fillStyle = "#f05b32";
      ctx.strokeStyle = "#171815"; ctx.lineWidth = 2.5 * scale;
      ctx.fillRect(-item.w / 2, -item.h / 2, item.w, item.h); ctx.strokeRect(-item.w / 2, -item.h / 2, item.w, item.h);
      // Standalone training pillars retain their high-visibility paint.
      ctx.save();
      ctx.beginPath(); ctx.rect(-item.w / 2, -item.h / 2, item.w, item.h); ctx.clip();
      ctx.strokeStyle = "#171815"; ctx.lineWidth = 5 * scale;
      const vertical = item.h > item.w;
      const run = vertical ? item.h : item.w;
      for (let p = -run / 2; p < run / 2; p += 19 * scale) {
        ctx.beginPath();
        if (vertical) { ctx.moveTo(-item.w / 2, p); ctx.lineTo(item.w / 2, p + 10 * scale); }
        else { ctx.moveTo(p, -item.h / 2); ctx.lineTo(p + 10 * scale, item.h / 2); }
        ctx.stroke();
      }
      ctx.restore();
      if (item.type === "pillar") {
        ctx.fillStyle = "#f3df42";
        ctx.fillRect(-item.w * .3, -item.h * .3, item.w * .6, item.h * .6);
      }
      ctx.restore();
    }
  }

  function buildBrickWallGroups(obstacles, scale) {
    const pending = obstacles.filter(function (item) { return item.type === "wall" || item.type === "dock"; });
    const groups = [], epsilon = scale * .001;
    while (pending.length) {
      const walls = [pending.shift()];
      for (let i = 0; i < walls.length; i += 1) {
        for (let j = pending.length - 1; j >= 0; j -= 1) {
          const a = walls[i], b = pending[j];
          const overlapX = (a.w + b.w) / 2 - Math.abs(a.x - b.x);
          const overlapY = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
          if (overlapX >= -epsilon && overlapY >= -epsilon
            && (overlapX > epsilon || overlapY > epsilon)) walls.push(pending.splice(j, 1)[0]);
        }
      }
      if (walls.length === 1) { groups.push({ walls: walls, loops: [] }); continue; }
      // Trace the union of touching rectangles, omitting every internal edge.
      const xs = [], ys = [];
      walls.forEach(function (wall) { xs.push(wall.x - wall.w / 2, wall.x + wall.w / 2); ys.push(wall.y - wall.h / 2, wall.y + wall.h / 2); });
      function coordinates(values) {
        return values.sort(function (a, b) { return a - b; }).filter(function (value, i, sorted) { return !i || value - sorted[i - 1] > epsilon; });
      }
      const x = coordinates(xs), y = coordinates(ys), cells = [];
      for (let row = 0; row < y.length - 1; row += 1) {
        cells[row] = [];
        for (let col = 0; col < x.length - 1; col += 1) {
          const cx = (x[col] + x[col + 1]) / 2, cy = (y[row] + y[row + 1]) / 2;
          cells[row][col] = walls.some(function (wall) { return Math.abs(cx - wall.x) < wall.w / 2 + epsilon && Math.abs(cy - wall.y) < wall.h / 2 + epsilon; });
        }
      }
      const edges = new Map();
      function edge(ax, ay, bx, by) { edges.set(ax + "," + ay, { x: ax, y: ay, nextX: bx, nextY: by }); }
      function filled(col, row) { return !!(cells[row] && cells[row][col]); }
      cells.forEach(function (row, iy) { row.forEach(function (inside, ix) {
        if (!inside) return;
        if (!filled(ix, iy - 1)) edge(ix, iy, ix + 1, iy);
        if (!filled(ix + 1, iy)) edge(ix + 1, iy, ix + 1, iy + 1);
        if (!filled(ix, iy + 1)) edge(ix + 1, iy + 1, ix, iy + 1);
        if (!filled(ix - 1, iy)) edge(ix, iy + 1, ix, iy);
      }); });
      const loops = [];
      while (edges.size) {
        let key = edges.keys().next().value;
        const loop = [];
        while (edges.has(key)) {
          const segment = edges.get(key); edges.delete(key);
          loop.push({ x: x[segment.x], y: y[segment.y] });
          key = segment.nextX + "," + segment.nextY;
        }
        loops.push(loop);
      }
      groups.push({ walls: walls, loops: loops });
    }
    return groups;
  }

  function drawBrickWallGroups(layout) {
    const scale = layout.scale;
    // Layout geometry is fixed until reset/resize, so trace connected walls once.
    if (!layout.brickWallGroups) layout.brickWallGroups = buildBrickWallGroups(layout.obstacles, scale);
    layout.brickWallGroups.forEach(function (group) {
      if (group.walls.length === 1) {
        const wall = group.walls[0];
        ctx.save(); ctx.translate(wall.x, wall.y); drawBrickWall(wall.w, wall.h, scale); ctx.restore();
        return;
      }
      function outline() {
        ctx.beginPath();
        group.loops.forEach(function (loop) {
          ctx.moveTo(loop[0].x, loop[0].y);
          for (let i = 1; i < loop.length; i += 1) ctx.lineTo(loop[i].x, loop[i].y);
          ctx.closePath();
        });
      }
      ctx.save(); ctx.translate(3 * scale, 4 * scale); outline(); ctx.fillStyle = "#171815"; ctx.fill(); ctx.restore();
      group.walls.forEach(function (wall) {
        ctx.save(); ctx.translate(wall.x, wall.y); drawBrickWall(wall.w, wall.h, scale, true); ctx.restore();
      });
      // Bond the two brick courses around each elbow instead of overlapping textures.
      if (!group.corners) group.corners = buildBrickWallCorners(group.walls, scale);
      ctx.save(); outline(); ctx.clip();
      group.corners.forEach(function (corner) { drawBrickWallCorner(corner, scale); });
      ctx.restore();
      outline(); ctx.strokeStyle = "#171815"; ctx.lineWidth = 2.5 * scale; ctx.lineJoin = "miter"; ctx.stroke();
    });
  }

  function buildBrickWallCorners(walls, scale) {
    const corners = [], brick = 24 * scale;
    walls.filter(function (wall) { return wall.w > wall.h; }).forEach(function (horizontal) {
      walls.filter(function (wall) { return wall.h > wall.w; }).forEach(function (vertical) {
        const direction = horizontal.x > vertical.x ? 1 : -1;
        const x = vertical.x - direction * vertical.w / 2;
        const y = horizontal.y - horizontal.h / 2;
        const horizontalEnd = horizontal.x - direction * horizontal.w / 2;
        if (Math.abs(horizontalEnd - x) > scale
          || vertical.y - vertical.h / 2 > y + horizontal.h
          || vertical.y + vertical.h / 2 < y + horizontal.h + brick / 2) return;
        // End each corner brick on the existing arm's mortar grid.
        const rows = [];
        for (let course = 0; course < 2; course += 1) {
          const horizontalStart = horizontal.x - horizontal.w / 2 - course * brick / 2;
          const verticalRow = direction === 1 ? 1 - course : course;
          const verticalStart = vertical.y - vertical.h / 2 - verticalRow * brick / 2;
          const horizontalDistance = direction * (horizontalStart - x);
          const horizontalRun = horizontalDistance + Math.ceil((vertical.w - horizontalDistance + scale * .01) / brick) * brick;
          const verticalDistance = verticalStart - y;
          const verticalRun = verticalDistance + Math.ceil((horizontal.h - verticalDistance + scale * .01) / brick) * brick;
          rows.push({ horizontal: horizontalRun, vertical: verticalRun });
        }
        corners.push({ x: x, y: y, direction: direction, width: vertical.w, height: horizontal.h, rows: rows });
      });
    });
    return corners;
  }

  function drawBrickWallCorner(corner, scale) {
    ctx.save(); ctx.translate(corner.x, corner.y); ctx.scale(corner.direction, 1);
    const halfWidth = corner.width / 2, halfHeight = corner.height / 2;
    const colors = ["#cd7957", "#dc9068"];
    corner.rows.forEach(function (row, course) {
      const x = course * halfWidth, y = course * halfHeight;
      function brickPath() {
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(row.horizontal, y); ctx.lineTo(row.horizontal, y + halfHeight);
        ctx.lineTo(x + halfWidth, y + halfHeight); ctx.lineTo(x + halfWidth, row.vertical);
        ctx.lineTo(x, row.vertical); ctx.closePath();
      }
      brickPath();
      ctx.fillStyle = colors[course]; ctx.fill();
      ctx.strokeStyle = "#efd4ae"; ctx.lineWidth = 1.4 * scale; ctx.lineJoin = "miter";
      ctx.save(); ctx.clip();
      // Split long arms into ordinary-sized bricks, keeping a small bonded elbow.
      if (row.horizontal - x - halfWidth >= 10 * scale) {
        const jointX = (x + halfWidth + row.horizontal) / 2;
        ctx.fillStyle = colors[1 - course];
        ctx.fillRect(jointX, y, row.horizontal - jointX, halfHeight);
        ctx.beginPath(); ctx.moveTo(jointX, y); ctx.lineTo(jointX, y + halfHeight); ctx.stroke();
      }
      if (row.vertical - y - halfHeight >= 10 * scale) {
        const jointY = (y + halfHeight + row.vertical) / 2;
        ctx.fillStyle = "#bd674c";
        ctx.fillRect(x, jointY, halfWidth, row.vertical - jointY);
        ctx.beginPath(); ctx.moveTo(x, jointY); ctx.lineTo(x + halfWidth, jointY); ctx.stroke();
      }
      ctx.restore();
      brickPath(); ctx.stroke();
    });
    ctx.restore();
  }

  function drawBrickWall(width, height, scale, surfaceOnly) {
    const ink = "#171815";
    if (!surfaceOnly) {
      ctx.fillStyle = ink;
      ctx.fillRect(-width / 2 + 3 * scale, -height / 2 + 4 * scale, width, height);
    }
    ctx.save();
    // Keep the masonry courses legible along either wall orientation.
    const vertical = height > width;
    if (vertical) ctx.rotate(Math.PI / 2);
    const length = vertical ? height : width, thickness = vertical ? width : height;
    const left = -length / 2, top = -thickness / 2;
    ctx.beginPath(); ctx.rect(left, top, length, thickness); ctx.clip();
    ctx.fillStyle = "#efd4ae";
    ctx.fillRect(left, top, length, thickness);
    const brickLength = 24 * scale, course = thickness / 2, joint = 1.4 * scale;
    const colors = ["#cd7957", "#dc9068", "#bd674c"];
    for (let row = 0; row < 2; row += 1) {
      const offset = row % 2 ? brickLength / 2 : 0;
      for (let column = -1; column * brickLength - offset < length; column += 1) {
        const x = left + column * brickLength - offset;
        const y = top + row * course;
        ctx.fillStyle = colors[(column + row + colors.length) % colors.length];
        ctx.fillRect(x + joint / 2, y + joint / 2, brickLength - joint, course - joint);
      }
    }
    // A dark lower edge gives the flat brick cap a little visible thickness.
    if (!surfaceOnly) {
      ctx.fillStyle = "#944c39";
      ctx.fillRect(left, top + thickness - 2 * scale, length, 2 * scale);
    }
    ctx.restore();
    if (!surfaceOnly) {
      ctx.strokeStyle = ink; ctx.lineWidth = 2.5 * scale;
      ctx.strokeRect(-width / 2, -height / 2, width, height);
    }
  }

  const FLOWERBED_PLANTS = [[.18, .28, 1, -.22], [.50, .23, .88, .26], [.81, .34, 1.04, -.12],
    [.24, .72, .92, .15], [.58, .68, 1.08, -.25], [.83, .76, .82, .2]];
  const SMALL_FLOWERBED_PLANTS = [[.29, .45, 1, -.2], [.72, .54, .9, .3]];
  const FLOWERBED_FOLIAGE = [[.15, .23, -.3], [.44, .24, .3], [.76, .22, -.2], [.87, .53, .2],
    [.75, .77, -.4], [.43, .76, .3], [.14, .69, -.2], [.51, .49, -.1]];
  const SMALL_FLOWERBED_FOLIAGE = [[.21, .42, -.3], [.5, .28, .2], [.78, .49, -.1], [.5, .77, .3]];

  function drawFlowerbed(width, height, scale) {
    // Soft corners and staggered, varied plants keep the simple bed lively.
    const rim = 5 * scale, left = -width / 2, top = -height / 2;
    const corner = Math.min(10 * scale, height * .2);
    roundedRectPath(left + 3 * scale, top + 4 * scale, width, height, corner);
    ctx.fillStyle = "#171815"; ctx.fill();
    roundedRectPath(left, top, width, height, corner);
    ctx.fillStyle = "#edbd89"; ctx.fill();
    ctx.strokeStyle = "#171815"; ctx.lineWidth = 2.5 * scale; ctx.stroke();
    roundedRectPath(left + rim, top + rim, width - rim * 2, height - rim * 2, corner - rim * .6);
    ctx.fillStyle = "#b09b74"; ctx.fill();
    ctx.strokeStyle = "#171815"; ctx.lineWidth = 1.3 * scale;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    const large = width / scale > 110 && height / scale > 65;
    const plants = large ? FLOWERBED_PLANTS : SMALL_FLOWERBED_PLANTS;
    const foliage = large ? FLOWERBED_FOLIAGE : SMALL_FLOWERBED_FOLIAGE;
    const leafSize = Math.min(14 * scale, height * .24);
    // Pointed leaf pairs and a single midrib stay readable at game size.
    foliage.forEach(function (leaf, index) {
      ctx.save();
      ctx.translate(left + rim + leaf[0] * (width - rim * 2), top + rim + leaf[1] * (height - rim * 2));
      ctx.rotate(leaf[2]);
      ctx.translate(0, leafSize * .55);
      for (let side = 0; side < 2; side += 1) {
        ctx.save();
        ctx.rotate(side ? .85 : -.9);
        const length = leafSize * (side ? 1.9 : 1.75), breadth = leafSize * .64;
        ctx.fillStyle = (index + side) % 2 ? "#8cc878" : "#58a47b";
        ctx.strokeStyle = "#171815"; ctx.lineWidth = 1.3 * scale;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(breadth, -length * .18, breadth * .85, -length * .7, 0, -length);
        ctx.bezierCurveTo(-breadth * .85, -length * .72, -breadth, -length * .22, 0, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.lineWidth = scale;
        ctx.beginPath();
        ctx.moveTo(0, -length * .1);
        ctx.quadraticCurveTo(-breadth * .12, -length * .5, 0, -length * .88);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    });
    const radius = Math.min(10.8 * scale, height * .18);
    const colors = ["#f5aaa7", "#fff0ca", "#f4c264"];
    plants.forEach(function (plant, index) {
      const x = left + rim + plant[0] * (width - rim * 2);
      const y = top + rim + plant[1] * (height - rim * 2);
      ctx.save(); ctx.translate(x, y); ctx.rotate(plant[3]); ctx.scale(plant[2], plant[2]);
      ctx.fillStyle = colors[index % colors.length];
      ctx.strokeStyle = "#171815"; ctx.lineWidth = 1.1 * scale;
      // Rounded daisy petals and a broad center read as flowers at game size.
      const petals = index % 2 ? 8 : 6;
      for (let petal = 0; petal < petals; petal += 1) {
        const angle = petal * Math.PI * 2 / petals - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(angle) * radius * .57, Math.sin(angle) * radius * .57,
          radius * .43, radius * .29, angle, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = index % colors.length === 2 ? "#9a603b" : "#efbd44";
      ctx.beginPath(); ctx.arc(0, 0, radius * .34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawTrainingSurface() {
    const layout = game.layout, b = layout.bounds, scale = layout.scale;
    const width = b.right - b.left, height = b.bottom - b.top;
    ctx.save();
    // Printed paper surrounds a flat, ink-framed training board.
    ctx.fillStyle = "#f5edcf"; ctx.fillRect(0, 0, W, H);
    // Reuse a tiny print tile rather than rebuilding thousands of dots per frame.
    if (!trainingPaperPattern) {
      const tile = document.createElement("canvas");
      tile.width = 14; tile.height = 14;
      const ink = tile.getContext("2d");
      ink.fillStyle = "rgba(23,24,21,.19)";
      ink.beginPath(); ink.arc(9, 9, .8, 0, Math.PI * 2); ink.fill();
      trainingPaperPattern = ctx.createPattern(tile, "repeat");
    }
    ctx.fillStyle = trainingPaperPattern;
    ctx.fillRect(0, 0, W, layout.controlTop);

    const curb = 6 * scale, unit = 20 * scale;
    const outerX = b.left - curb / 2, outerY = b.top - curb / 2;
    ctx.fillStyle = "#171815";
    ctx.fillRect(outerX + 4 * scale, outerY + 5 * scale, width + curb, height + curb);
    ctx.fillStyle = ROAD_SURFACE; ctx.fillRect(b.left, b.top, width, height);
    ctx.save();
    ctx.beginPath(); ctx.rect(b.left, b.top, width, height); ctx.clip();
    // A quiet drafting grid keeps the flat color readable behind vehicles.
    ctx.strokeStyle = "rgba(23,24,21,.09)"; ctx.lineWidth = scale;
    ctx.beginPath();
    for (let x = b.left + 32 * scale; x < b.right; x += 32 * scale) { ctx.moveTo(x, b.top); ctx.lineTo(x, b.bottom); }
    for (let y = b.top + 32 * scale; y < b.bottom; y += 32 * scale) { ctx.moveTo(b.left, y); ctx.lineTo(b.right, y); }
    ctx.stroke();
    ctx.restore();
    // Yellow/ink edge blocks mark the same collision boundary as before.
    for (let x = b.left, i = 0; x < b.right; x += unit, i += 1) {
      ctx.fillStyle = i % 2 ? "#171815" : "#f3df42";
      ctx.fillRect(x, outerY, Math.min(unit, b.right - x), curb);
      ctx.fillRect(x, b.bottom - curb / 2, Math.min(unit, b.right - x), curb);
    }
    for (let y = b.top, i = 0; y < b.bottom; y += unit, i += 1) {
      ctx.fillStyle = i % 2 ? "#171815" : "#f3df42";
      ctx.fillRect(outerX, y, curb, Math.min(unit, b.bottom - y));
      ctx.fillRect(b.right - curb / 2, y, curb, Math.min(unit, b.bottom - y));
    }
    ctx.strokeStyle = "#171815"; ctx.lineWidth = 2 * scale;
    ctx.strokeRect(outerX, outerY, width + curb, height + curb);
    ctx.strokeRect(b.left + curb / 2, b.top + curb / 2, width - curb, height - curb);
    ctx.restore();
  }

  function drawTrainingStart() {
    const layout = game.layout, spawn = layout.spawn, b = layout.bounds, scale = layout.scale;
    const back = layout.carLength / 2 + 8 * scale;
    const x = spawn.x - Math.cos(spawn.angle) * back;
    const y = spawn.y - Math.sin(spawn.angle) * back;
    const halfWidth = layout.carWidth * .65;
    const reach = halfWidth + 10 * scale;
    if (x - reach < b.left + 12 * scale || x + reach > b.right - 12 * scale
      || y - reach < b.top + 28 * scale || y + reach > b.bottom - 26 * scale) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(spawn.angle);
    ctx.strokeStyle = "rgba(255,255,255,.64)"; ctx.lineWidth = 2 * scale;
    ctx.beginPath(); ctx.moveTo(0, -halfWidth); ctx.lineTo(0, halfWidth); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = "600 " + (8 * scale) + "px PingFang SC,sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.rotate(-Math.PI / 2); ctx.fillText("起点", 0, -10 * scale);
    ctx.restore();
  }
  function drawParkingBays() {
    const scale = game.layout.scale;
    ctx.save(); ctx.strokeStyle = "#fff9e8"; ctx.lineWidth = 2.5 * scale;
    ctx.lineCap = "square"; ctx.lineJoin = "miter"; ctx.setLineDash([]);
    for (const bay of game.layout.decorBays) {
      ctx.save(); ctx.translate(bay.cx, bay.cy); ctx.rotate(bay.angle);
      const hl = bay.halfLength, hw = bay.halfWidth;
      if (game.mode === "parallel") ctx.strokeRect(-hl, -hw, hl * 2, hw * 2);
      else {
        // Open end faces the lane; paint is guidance and never a collision wall.
        ctx.beginPath(); ctx.moveTo(hl, -hw); ctx.lineTo(-hl, -hw); ctx.lineTo(-hl, hw); ctx.lineTo(hl, hw); ctx.stroke();
        ctx.strokeStyle = "#fff9e8"; ctx.lineWidth = 1.5 * scale;
        ctx.beginPath(); ctx.moveTo(hl - 6 * scale, -hw); ctx.lineTo(hl, -hw); ctx.lineTo(hl, -hw + 5 * scale);
        ctx.moveTo(hl - 6 * scale, hw); ctx.lineTo(hl, hw); ctx.lineTo(hl, hw - 5 * scale); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawZone(target, label, state) {
    ctx.save(); ctx.translate(target.cx, target.cy); ctx.rotate(target.angle);
    const upcoming = state === "upcoming";
    ctx.fillStyle = upcoming ? "rgba(236,235,212,.04)" : state === "active" ? "rgba(158,224,176,.26)" : "rgba(158,224,176,.1)";
    ctx.strokeStyle = upcoming ? "rgba(41,51,47,.45)" : "#263f37";
    ctx.lineWidth = upcoming ? 1 : 2;
    ctx.setLineDash([7, 5]);
    ctx.fillRect(-target.halfLength, -target.halfWidth, target.halfLength * 2, target.halfWidth * 2);
    ctx.strokeRect(-target.halfLength, -target.halfWidth, target.halfLength * 2, target.halfWidth * 2);
    ctx.setLineDash([]); ctx.rotate(-target.angle); ctx.fillStyle = "#171815"; ctx.font = "900 11px PingFang SC,sans-serif"; ctx.textAlign = "center"; ctx.fillText(label, 0, 4); ctx.restore();
  }

  function drawParkingTarget() {
    const { target, carLength, carWidth, playTop, controlTop } = game.layout;
    const inside = game.park.inside;
    ctx.save();
    ctx.translate(target.cx, target.cy);
    ctx.rotate(target.angle);
    // Fill up to the inner edge of the 2.5-scale white bay paint.
    const inset = game.stage === "exit" ? 0 : 1.25 * game.layout.scale;
    const length = target.halfLength * 2 - inset * 2;
    const width = target.halfWidth * 2 - inset * 2;
    ctx.fillStyle = game.stage === "exit" ? "rgba(158,224,176,.18)" : "rgba(243, 223, 66, 0.30)";
    ctx.fillRect(-length / 2, -width / 2, length, width);
    const outlineInset = game.stage === "exit" ? 0 : 5 * game.layout.scale;
    ctx.strokeStyle = inside || game.stage === "exit" ? "#9ee0b0" : "rgba(243, 223, 130, 0.55)";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.strokeRect(-target.halfLength + outlineInset, -target.halfWidth + outlineInset,
      target.halfLength * 2 - outlineInset * 2, target.halfWidth * 2 - outlineInset * 2);
    ctx.setLineDash([]);
    ctx.globalAlpha = inside ? 0.18 : 0.1;
    drawCarShape(0, 0, carLength, carWidth, "#171815", "", game.vehicle, playerVehicleArt());
    ctx.restore();

    drawParkingHelpHighlight();
    const markerY = clamp(target.cy - target.hy - 19, playTop + 14, controlTop - 18);
    drawTargetMarker(target.cx, markerY, game.stage === "exit" && game.layout.street);
  }

  function drawParkingHelpHighlight() {
    if (game.state !== "playing" || game.parkingHelp.highlightLeft <= 0) return;
    const target = game.layout.parkingTarget;
    const scale = game.layout.scale;
    const inset = 5 * scale;
    const length = target.halfLength * 2 - inset * 2;
    const width = target.halfWidth * 2 - inset * 2;
    ctx.save();
    ctx.translate(target.cx, target.cy);
    ctx.rotate(target.angle);
    // A steady outline fades out; no flashing, mask or extra marker covers the scene.
    ctx.globalAlpha = Math.min(1, game.parkingHelp.highlightLeft / 0.5);
    ctx.strokeStyle = "#8d751f";
    ctx.lineWidth = 5 * scale;
    ctx.strokeRect(-length / 2, -width / 2, length, width);
    ctx.strokeStyle = "#fff1a1";
    ctx.lineWidth = 3 * scale;
    ctx.strokeRect(-length / 2, -width / 2, length, width);
    ctx.restore();
  }

  function drawTargetMarker(centerX, baseY, streetExit) {
    const arrowTop = baseY;
    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = streetExit ? "#b4ebba" : "#e6d66b";
    ctx.strokeStyle = "#171815";
    ctx.lineWidth = 1;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(centerX - 2.5, arrowTop);
    ctx.lineTo(centerX + 2.5, arrowTop);
    ctx.lineTo(centerX + 2.5, arrowTop + 7);
    ctx.lineTo(centerX + 6, arrowTop + 7);
    ctx.lineTo(centerX, arrowTop + 14);
    ctx.lineTo(centerX - 6, arrowTop + 7);
    ctx.lineTo(centerX - 2.5, arrowTop + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (streetExit) {
      const bounds = game.layout.bounds;
      const badgeX = centerX + 46 <= bounds.right ? centerX + 28 : centerX - 28;
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#d7ebcd";
      ctx.fillRect(badgeX - 16, baseY - 1, 32, 16);
      ctx.strokeStyle = "#465841";
      ctx.strokeRect(badgeX - 16, baseY - 1, 32, 16);
      ctx.font = "800 11px PingFang SC,sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#263f37";
      ctx.fillText("出口", badgeX, baseY + 11);
    }
    ctx.restore();
  }

  function firstApproachHelp() {
    return game.state === "playing" && !game.guide.active && !game.firstBayReached &&
      game.elapsed >= 12 && Number.isFinite(game.layout.lessonTurnX);
  }

  function drawFirstApproach() {
    const { spawn, lessonTurnX, parkingTarget, scale } = game.layout;
    const x = parkingTarget.cx;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(spawn.x, spawn.y);
    ctx.lineTo(lessonTurnX, spawn.y);
    // Trace the car center around the rear axle through a full-lock quarter turn.
    for (let step = 1; step <= 12; step++) {
      const point = firstTurnArcPoint(game.layout, step * Math.PI / 24);
      ctx.lineTo(point.x, point.y);
    }
    ctx.lineTo(x, parkingTarget.cy);
    ctx.setLineDash([6 * scale, 5 * scale]);
    ctx.lineWidth = 4 * scale; ctx.strokeStyle = "#24271e"; ctx.stroke();
    ctx.lineWidth = 2 * scale; ctx.strokeStyle = "#ffeb72"; ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(spawn.x, spawn.y, 4 * scale, 0, Math.PI * 2);
    ctx.fillStyle = "#24271e"; ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawFirstTurnLine() {
    const { lessonTurnX: x, spawn, scale, carWidth } = game.layout;
    const y = spawn.y;
    const half = carWidth * .85;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y - half); ctx.lineTo(x, y + half);
    ctx.lineWidth = 5; ctx.strokeStyle = "#171815"; ctx.stroke();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#f3df42";
    ctx.setLineDash([5, 3]); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = "900 " + Math.max(10, 11 * scale) + "px PingFang SC,sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const labelY = y - half - 12;
    ctx.fillStyle = "#171815"; ctx.fillRect(x - 24, labelY - 8, 48, 16);
    ctx.fillStyle = "#f3df42"; ctx.fillText("打方向", x, labelY + .5);
    ctx.restore();
  }

  function drawTargetHeading() {
    const { target, bounds } = game.layout;
    const reach = target.halfLength + 11;
    const x = clamp(target.cx + target.fx * reach, bounds.left + 12, bounds.right - 12);
    const y = clamp(target.cy + target.fy * reach, bounds.top + 12, bounds.bottom - 12);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(target.angle);
    ctx.beginPath();
    ctx.moveTo(-8, -4); ctx.lineTo(0, -4); ctx.lineTo(0, -8); ctx.lineTo(9, 0);
    ctx.lineTo(0, 8); ctx.lineTo(0, 4); ctx.lineTo(-8, 4); ctx.closePath();
    ctx.lineJoin = "round"; ctx.lineWidth = 2;
    ctx.strokeStyle = "#171815"; ctx.fillStyle = "#f3df42";
    ctx.fill(); ctx.stroke();
    ctx.restore();
    const labelOnRight = x + 34 < bounds.right;
    ctx.save();
    ctx.font = "900 10px PingFang SC,sans-serif";
    ctx.textBaseline = "middle"; ctx.textAlign = labelOnRight ? "left" : "right";
    const labelX = x + (labelOnRight ? 12 : -12);
    ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.strokeStyle = "#171815";
    ctx.strokeText("车头", labelX, y);
    ctx.fillStyle = "#f5f1df"; ctx.fillText("车头", labelX, y);
    ctx.restore();
  }

  function drawCorrectionArrow(move) {
    const scale = game.layout.scale;
    const car = {x: game.layout.ox + move.start.u * scale, y: game.layout.oy + move.start.v * scale, angle: move.angle};
    const tip = move.dir * game.layout.carLength / 2;
    const next = CHALLENGES.advance(car, move.dir * move.distance * scale, move.steer, VEHICLES.car, scale);
    const x = car.x + Math.cos(car.angle) * tip, y = car.y + Math.sin(car.angle) * tip;
    const dx = next.x + Math.cos(next.angle) * tip - x, dy = next.y + Math.sin(next.angle) * tip - y;
    const length = Math.max(8 * scale, Math.hypot(dx, dy));
    ctx.save();
    ctx.translate(x + dx, y + dy); ctx.rotate(Math.atan2(dy, dx));
    ctx.beginPath();
    ctx.moveTo(-length, 0); ctx.lineTo(0, 0);
    ctx.moveTo(-5 * scale, -4 * scale); ctx.lineTo(0, 0); ctx.lineTo(-5 * scale, 4 * scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = "#171815"; ctx.lineWidth = 6 * scale; ctx.stroke();
    ctx.strokeStyle = "#fff09a"; ctx.lineWidth = 3 * scale; ctx.stroke();
    ctx.restore();
  }

  function drawOutsideCorners() {
    const mask = game.park.outsideCorners;
    if (!mask) return;
    const points = probePark.points;
    ctx.save();
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 1) {
      if (!(mask & (1 << i))) continue;
      const point = points[i], before = points[(i + 3) % 4], after = points[(i + 1) % 4];
      ctx.moveTo(lerp(point.x, before.x, .36), lerp(point.y, before.y, .36));
      ctx.lineTo(point.x, point.y);
      ctx.lineTo(lerp(point.x, after.x, .36), lerp(point.y, after.y, .36));
    }
    ctx.lineWidth = 6; ctx.strokeStyle = "#171815"; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = "#ffc19d"; ctx.stroke();
    ctx.restore();
  }

  function drawStabilityRing() {
    const progress = clamp(game.stableTime / parkingRules().stableTime, 0, 1);
    if (progress <= RING_VISIBLE_PROGRESS) return;
    const { target } = game.layout;
    const radius = Math.max(12, Math.min(target.halfLength, target.halfWidth) * 0.6);
    const start = -Math.PI / 2;
    const end = start + progress * Math.PI * 2;
    ctx.save();
    ctx.translate(target.cx, target.cy);
    ctx.lineCap = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(23, 24, 21, 0.22)";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#f5f1df";
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, end);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#2ebd54";
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, end);
    ctx.stroke();
    ctx.restore();
  }

  function drawParkedCars() {
    for (const parked of game.layout.parkedCars) {
      if (parked.wreck) {
        drawCrushedCar(parked, parked.length || game.layout.carLength, parked.width || game.layout.carWidth,
          parked.color, parked.vehicle, parked.art);
      } else {
        drawCar(parked.x, parked.y, parked.angle, parked.color, "", parked.vehicle, parked.length, parked.width, parked.art);
        if (parked.loading) {
          const scale = game.layout.scale;
          const reduced = markerMotionPreference && markerMotionPreference.matches;
          ctx.save(); ctx.translate(parked.x, parked.y); ctx.rotate(parked.angle);
          ctx.fillStyle = "#ffbe43";
          ctx.globalAlpha = reduced || Math.sin(game.layout.street.clock * 5) > 0 ? .95 : .35;
          [-1, 1].forEach(function (end) {
            [-1, 1].forEach(function (side) {
              ctx.fillRect(end * (parked.length / 2 - 5 * scale) - 2 * scale,
                side * parked.width * .36 - 2 * scale, 4 * scale, 4 * scale);
            });
          });
          ctx.restore();
        }
      }
    }
  }

  function drawCar(x, y, angle, color, label, vehicleType, length, width, art) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    drawCarShape(0, 0, length || game.layout.carLength, width || game.layout.carWidth, color, label, vehicleType, art);
    ctx.restore();
  }

  function drawCarShape(x, y, length, width, color, label, vehicleType, art) {
    if (drawVehicleArt(x, y, length, width, label, art || vehicleType || "car")) return;
    if (vehicleType && vehicleType !== "car") { drawTruckFallback(x, y, length, width, color, label, vehicleType); return; }
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = "round";
    ctx.fillStyle = "#171815";
    ctx.fillRect(-length * 0.32, -width * 0.63, length * 0.18, width * 0.17);
    ctx.fillRect(length * 0.13, -width * 0.63, length * 0.18, width * 0.17);
    ctx.fillRect(-length * 0.32, width * 0.46, length * 0.18, width * 0.17);
    ctx.fillRect(length * 0.13, width * 0.46, length * 0.18, width * 0.17);

    ctx.beginPath();
    ctx.moveTo(-length * 0.35, -width * 0.5);
    ctx.lineTo(length * 0.27, -width * 0.5);
    ctx.bezierCurveTo(length * 0.46, -width * 0.5, length * 0.55, -width * 0.31, length * 0.55, 0);
    ctx.bezierCurveTo(length * 0.55, width * 0.31, length * 0.46, width * 0.5, length * 0.27, width * 0.5);
    ctx.lineTo(-length * 0.35, width * 0.5);
    ctx.bezierCurveTo(-length * 0.48, width * 0.5, -length * 0.52, width * 0.3, -length * 0.52, 0);
    ctx.bezierCurveTo(-length * 0.52, -width * 0.3, -length * 0.48, -width * 0.5, -length * 0.35, -width * 0.5);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#171815";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    roundedRectPath(-length * 0.2, -width * 0.39, length * 0.41, width * 0.78, 4);
    ctx.fillStyle = "#b9d8d2";
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(23, 24, 21, 0.18)";
    ctx.fillRect(length * 0.08, -width * 0.36, length * 0.055, width * 0.72);

    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.beginPath();
    ctx.moveTo(length * 0.18, -width * 0.32);
    ctx.lineTo(length * 0.26, -width * 0.23);
    ctx.lineTo(length * 0.26, width * 0.23);
    ctx.lineTo(length * 0.18, width * 0.32);
    ctx.closePath();
    ctx.fill();

    // 白色前灯是车头，红色尾灯是车尾。
    ctx.fillStyle = "#eaf5ed";
    ctx.beginPath();
    ctx.ellipse(length * 0.45, -width * 0.27, length * 0.045, width * 0.09, 0, 0, Math.PI * 2);
    ctx.ellipse(length * 0.45, width * 0.27, length * 0.045, width * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d6402f";
    ctx.fillRect(-length * 0.5, -width * 0.34, length * 0.075, width * 0.2);
    ctx.fillRect(-length * 0.5, width * 0.14, length * 0.075, width * 0.2);

    ctx.restore();
  }

  function drawVehicleArt(x, y, length, width, label, type) {
    const art = VEHICLE_ART[type];
    loadSprite(art);
    if (!art || !art.image || !art.image.complete || !art.image.naturalWidth) {
      return false;
    }
    const body = art.body;
    const scale = Math.min(length / body.width, width / body.height);
    ctx.save();
    ctx.translate(x, y);
    ctx.drawImage(art.image, -(body.x + body.width / 2) * scale, -(body.y + body.height / 2) * scale,
      art.image.naturalWidth * scale, art.image.naturalHeight * scale);
    ctx.restore();
    return true;
  }

  function drawTruckFallback(x, y, length, width, color, label, type) {
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = 2; ctx.strokeStyle = "#171815";
    const cabLength = type === "truck" ? .32 : .28;
    const cabStart = .5 - cabLength;
    const axles = type === "truck" ? [-.34, -.18, .32] : [-.32, .36];
    ctx.fillStyle = "#171815";
    axles.forEach(function (axle) { ctx.fillRect(length * axle - length * .055, -width * .6, length * .11, width * 1.2); });
    if (type === "van") {
      ctx.fillStyle = "#373735";
      ctx.fillRect(length * (cabStart - .035), -width * .38, length * .05, width * .76);
    }
    ctx.fillStyle = type === "truck" ? "#d3d8cd" : "#e2c88e";
    ctx.fillRect(-length * .49, -width * .47, length * (cabStart + .47), width * .94); ctx.strokeRect(-length * .49, -width * .47, length * (cabStart + .47), width * .94);
    ctx.fillStyle = color; roundedRectPath(length * cabStart, -width * .48, length * cabLength, width * .96, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#a4d2d0"; ctx.fillRect(length * (type === "truck" ? .35 : cabStart + cabLength * .53), -width * .35, length * (type === "truck" ? .09 : cabLength * .28), width * .7);
    ctx.strokeStyle = "rgba(23,24,21,.22)"; ctx.lineWidth = 1;
    for (let i = 0; i < 4; i += 1) { const xx = length * (-.39 + i * .14); ctx.beginPath(); ctx.moveTo(xx, -width * .4); ctx.lineTo(xx, width * .4); ctx.stroke(); }
    ctx.fillStyle = "#f1f5df"; ctx.fillRect(length * .47, -width * .36, length * .045, width * .18); ctx.fillRect(length * .47, width * .18, length * .045, width * .18);
    ctx.fillStyle = "#d6402f"; ctx.fillRect(-length * .5, -width * .37, length * .055, width * .2); ctx.fillRect(-length * .5, width * .17, length * .055, width * .2);
    ctx.restore();
  }

  const WRECK_HEAP = [[-.50,-.10],[-.43,-.34],[-.21,-.41],[.03,-.36],[.31,-.4],[.5,-.18],[.47,.12],[.5,.26],[.28,.4],[.02,.36],[-.25,.41],[-.47,.23]];
  const WRECK_PANELS = [
    [[-.47,-.19],[-.38,-.36],[-.2,-.33],[-.12,-.1],[-.25,.1],[-.45,.16]],
    [[-.44,.08],[-.24,-.02],[-.06,.1],[-.11,.34],[-.34,.37],[-.46,.23]],
    [[-.21,-.17],[-.09,-.36],[.14,-.3],[.23,-.05],[.07,.15],[-.14,.17]],
    [[-.09,.08],[.14,-.04],[.38,.1],[.3,.35],[.07,.37],[-.11,.24]],
    [[.19,-.23],[.39,-.29],[.48,-.08],[.43,.19],[.23,.2],[.13,.02]],
  ];

  function wreckPolygon(points, length, width, fill) {
    ctx.beginPath();
    points.forEach(function (point, index) {
      if (index === 0) ctx.moveTo(point[0] * length, point[1] * width);
      else ctx.lineTo(point[0] * length, point[1] * width);
    });
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
  }

  function crushVisualState(wreck) {
    const age = wreck.splatAge;
    if (age < 0) {
      const anticipation = clamp(wreck.progress / .3, 0, 1);
      return { spriteAlpha: 1, spriteX: 1 - anticipation * .04, spriteY: 1 + anticipation * .1,
        pileAlpha: 0, pileX: 1, pileY: 1, tilt: 0 };
    }
    const slam = Math.min(1, age / .075);
    const pulse = age < .4 ? Math.sin(slam * Math.PI / 2) * Math.exp(-Math.max(0, age - .075) * 15) : 0;
    const rebound = age > .075 && age < .4 ? Math.sin((age - .075) * 32) * Math.exp(-(age - .075) * 14) * .13 : 0;
    return { spriteAlpha: Math.max(0, 1 - age / .13), spriteX: 1 + slam * .28, spriteY: 1 - slam * .84,
      pileAlpha: Math.min(1, age / .09), pileX: 1 + pulse * .24 - rebound * .4,
      pileY: 1 - pulse * .38 + rebound, tilt: rebound * .15 };
  }

  function drawCrushedCar(body, length, width, color, vehicle, art) {
    const wreck = body.wreck;
    if (!wreck) return;
    const pose = crushVisualState(wreck);
    const paint = art ? color : vehicle === "van" ? "#f47d24" : vehicle === "truck" ? "#3c91c5" : color;
    const cargo = vehicle === "truck" ? "#87956e" : "#d4d5c5";
    ctx.save(); ctx.translate(body.x, body.y); ctx.rotate(body.angle);
    if (pose.spriteAlpha > 0) {
      ctx.save(); ctx.scale(pose.spriteX, pose.spriteY); ctx.globalAlpha = pose.spriteAlpha;
      drawCarShape(0, 0, length, width, color, "", vehicle, art); ctx.restore();
    }
    if (pose.pileAlpha <= 0) { ctx.restore(); return; }
    ctx.globalAlpha = pose.pileAlpha * .17; ctx.fillStyle = "#363a32";
    ctx.beginPath(); ctx.ellipse(0, width * .03, length * .52, width * .53, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = pose.pileAlpha;
    ctx.scale(pose.pileX, pose.pileY); ctx.rotate(pose.tilt);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = "#292d28"; ctx.lineWidth = Math.max(.9, width * .04);
    ctx.save(); ctx.translate(0, width * .035);
    wreckPolygon(WRECK_HEAP, length * .98, width, "#4b5545"); ctx.restore();
    WRECK_PANELS.forEach(function (points, index) {
      const fill = index === 1 ? "#9ba38e" : vehicle !== "car" && index < 4 ? cargo : paint;
      wreckPolygon(points, length * .98, width * .98, fill);
      // One broad fold per block replaces the old tiny shards and glass details.
      const a = points[0], b = points[2], c = points[4];
      ctx.strokeStyle = "#4c5644"; ctx.lineWidth = Math.max(.8, width * .035);
      ctx.beginPath(); ctx.moveTo(a[0] * length, a[1] * width);
      ctx.lineTo((a[0] + b[0]) * length * .5, (a[1] + b[1]) * width * .5);
      ctx.lineTo(c[0] * length, c[1] * width); ctx.stroke();
      ctx.strokeStyle = "#e0e4ce"; ctx.lineWidth = Math.max(.6, width * .025);
      ctx.beginPath(); ctx.moveTo((a[0] + b[0]) * length * .5, (a[1] + b[1]) * width * .5);
      ctx.lineTo(c[0] * length, c[1] * width); ctx.stroke();
      ctx.strokeStyle = "#292d28"; ctx.lineWidth = Math.max(.9, width * .04);
    });
    for (const axle of [-.31,.30]) for (const side of [-1,1]) {
      ctx.save(); ctx.translate(axle * length, side * width * .4); ctx.rotate(side * (axle < 0 ? .6 : -.48));
      ctx.fillStyle = "#292c29";
      roundedRectPath(-length * .065, -width * .055, length * .13, width * .11, width * .025); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }

  function drawCone(x, y, scale) {
    if (game.state === "tank" && game.tank.crushedScene) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(35, 31, 26, .26)";
    ctx.beginPath();
    ctx.ellipse(3, 9, 11, 4.8, -.12, 0, Math.PI * 2);
    ctx.fill();

    // Show both the top and the front lip of the rubber foot.
    ctx.save();
    ctx.translate(0, 6.6);
    ctx.rotate(-.14);
    roundedRectPath(-10, -4.8, 20, 11.4, 2.8);
    ctx.fillStyle = "#332f2b";
    ctx.fill();
    roundedRectPath(-10, -6.2, 20, 10.5, 2.8);
    ctx.fillStyle = "#696660";
    ctx.fill();
    ctx.strokeStyle = "#36332e";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();

    // The stripe edges follow the curvature of the tapered body.
    ctx.beginPath();
    ctx.moveTo(-.8, -14);
    ctx.lineTo(7.5, 5.7);
    ctx.bezierCurveTo(8.2, 10.2, -7.7, 10.4, -7.8, 5.6);
    ctx.closePath();
    ctx.fillStyle = "#fa782f";
    ctx.fill();
    ctx.strokeStyle = "#783d29";
    ctx.lineJoin = "round";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(-.8, -14);
    ctx.quadraticCurveTo(3.5, 4, 1.6, 9.4);
    ctx.lineTo(9, 11);
    ctx.lineTo(9, -14);
    ctx.closePath();
    ctx.fillStyle = "#c04e26";
    ctx.fill();
    ctx.beginPath();
    for (let band = 0; band < 2; band++) {
      const top = -7.1 + band * 7.15;
      const bottom = top + 2.8 + band * .7;
      const halfWidth = 3.8 + band * 2.8;
      const curve = 1.8 + band * 1.1;
      ctx.moveTo(-halfWidth, top);
      ctx.quadraticCurveTo(-.5, top + curve, halfWidth, top);
      ctx.lineTo(halfWidth + 1, bottom);
      ctx.quadraticCurveTo(-.5, bottom + curve + .3, -halfWidth - 1, bottom);
      ctx.closePath();
    }
    ctx.fillStyle = "#fff3d6";
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = "#d4bc99";
    ctx.fillRect(2.1, -9, 7, 18);
    ctx.restore();

    ctx.restore();
  }

  function drawObstacle(obstacle) {
    if (obstacle.type === "cone") {
      drawCone(obstacle.x, obstacle.y, obstacle.scale || 1);
      return;
    }
    if (obstacle.type === "barrier") {
      drawBarrier(obstacle);
      return;
    }
    if (obstacle.type === "tires") drawTireStack(obstacle);
  }

  function drawBarrier(obstacle) {
    if (game.state === "tank" && game.tank.crushedScene) return;
    ctx.save();
    ctx.translate(obstacle.x, obstacle.y);
    ctx.rotate(obstacle.angle || 0);
    ctx.fillStyle = "#171815";
    ctx.fillRect(-obstacle.w * 0.38, obstacle.h * 0.35, 4, 10);
    ctx.fillRect(obstacle.w * 0.31, obstacle.h * 0.35, 4, 10);
    roundedRectPath(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h, 3);
    ctx.fillStyle = "#f3df42";
    ctx.fill();
    ctx.strokeStyle = "#171815";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.save();
    roundedRectPath(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h, 3);
    ctx.clip();
    ctx.strokeStyle = "#f05b32";
    ctx.lineWidth = 6;
    for (let x = -obstacle.w; x < obstacle.w; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, obstacle.h);
      ctx.lineTo(x + 18, -obstacle.h);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawTireStack(obstacle) {
    if (game.state === "tank" && game.tank.crushedScene) return;
    ctx.save();
    ctx.translate(obstacle.x, obstacle.y);
    ctx.rotate(obstacle.angle || 0);
    const positions = [[-7, 3], [7, 3], [0, -5]];
    for (const [x, y] of positions) {
      ctx.fillStyle = "#171815";
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#74776e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSign(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#171815";
    ctx.fillRect(-2, 13, 4, 38);
    roundedRectPath(-21, -15, 42, 30, 3);
    ctx.fillStyle = "#f5f1df";
    ctx.fill();
    ctx.strokeStyle = "#171815";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#f05b32";
    ctx.font = "900 16px Arial Black, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("P?", 0, 1);
    ctx.restore();
  }

  function drawSkids() {
    if (!game.skidMarks.length) return;
    ctx.save();
    ctx.strokeStyle = "rgba(10, 10, 9, 0.25)";
    ctx.lineCap = "round";
    for (const mark of game.skidMarks) {
      ctx.globalAlpha = clamp(mark.life, 0, 1);
      ctx.lineWidth = mark.from[0].width;
      ctx.beginPath();
      for (let i = 0; i < mark.from.length; i += 1) {
        ctx.moveTo(mark.from[i].x, mark.from[i].y);
        ctx.lineTo(mark.to[i].x, mark.to[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTank() {
    const tank = game.tank;
    const size = getTankSize();
    const trackSpacing = size * 0.19;
    const trackOffset = (tank.endTimer * size * 0.48) % trackSpacing;
    ctx.save();
    ctx.translate(tank.x, tank.y);
    const press = tank.pressAge >= 0 && tank.pressAge < .24 ? Math.sin(tank.pressAge / .24 * Math.PI) : 0;
    ctx.translate(0, press * 3 * game.layout.scale);
    ctx.scale(1 + press * .025, 1 - press * .07);

    ctx.fillStyle = "rgba(23, 24, 21, 0.3)";
    ctx.beginPath();
    ctx.ellipse(0, size * 0.28, size * 0.65, size * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    for (const side of [-1, 1]) {
      const trackY = side * size * 0.29;
      ctx.fillStyle = "#171815";
      roundedRectPath(-size * 0.56, trackY - size * 0.095, size * 1.12, size * 0.19, size * 0.095);
      ctx.fill();
      ctx.fillStyle = "#b0ba70";
      roundedRectPath(-size * 0.5, trackY - size * 0.055, size, size * 0.11, size * 0.055);
      ctx.fill();
      ctx.save();
      roundedRectPath(-size * 0.5, trackY - size * 0.055, size, size * 0.11, size * 0.055);
      ctx.clip();
      ctx.fillStyle = "#596043";
      for (let x = -size * 0.7 + trackOffset; x < size * 0.7; x += trackSpacing) {
        ctx.fillRect(x, trackY - size * 0.06, size * 0.065, size * 0.12);
      }
      ctx.restore();
    }

    ctx.fillStyle = "#6d7d43";
    roundedRectPath(-size * 0.47, -size * 0.23, size * 0.94, size * 0.46, size * 0.12);
    ctx.fill();
    ctx.strokeStyle = "#171815";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#171815";
    roundedRectPath(size * 0.08, -size * 0.055, size * 0.72, size * 0.11, size * 0.025);
    ctx.fill();
    ctx.fillStyle = "#6d7d43";
    roundedRectPath(size * 0.11, -size * 0.026, size * 0.62, size * 0.052, size * 0.018);
    ctx.fill();
    ctx.fillStyle = "#171815";
    roundedRectPath(size * 0.73, -size * 0.075, size * 0.1, size * 0.15, size * 0.025);
    ctx.fill();

    ctx.fillStyle = "#829653";
    ctx.strokeStyle = "#171815";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-size * 0.02, 0, size * 0.28, size * 0.23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#b8c47a";
    ctx.strokeStyle = "#171815";
    ctx.lineWidth = Math.max(1.5, size * 0.014);
    ctx.beginPath();
    ctx.arc(-size * 0.1, 0, size * 0.072, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const side of [-1, 1]) {
      ctx.fillStyle = "#f3df42";
      ctx.strokeStyle = "#171815";
      ctx.lineWidth = Math.max(1.5, size * 0.012);
      ctx.beginPath();
      ctx.arc(size * 0.42, side * size * 0.145, size * 0.042, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSmokeParticles() {
    for (const particle of game.particles) {
      if (particle.kind !== "smoke") continue;
      const progress = 1 - particle.life / particle.maxLife;
      ctx.save();
      ctx.globalAlpha = clamp((1 - progress) * 0.46, 0, 0.46);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha *= 0.42;
      ctx.beginPath();
      ctx.arc(
        particle.x - particle.size * 0.38,
        particle.y + particle.size * 0.2,
        particle.size * 0.72,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }
  }

  function drawContactFx() {
    const fx = game.contactFx;
    if (fx.life <= 0 || game.car.destroyed) return;
    const progress = 1 - fx.life / fx.duration;
    const scale = game.layout.scale;
    const radius = (4 + progress * (fx.scrape ? 12 : 20)) * scale;
    ctx.save();
    ctx.globalAlpha = Math.pow(1 - progress, 0.7) * 0.9;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#c57524";
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    const angle = Math.atan2(fx.ny, fx.nx);
    ctx.arc(fx.x, fx.y, radius, angle - 1.15, angle + 1.15);
    ctx.stroke();
    ctx.strokeStyle = "#fff8d9";
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
    ctx.restore();
  }

  function drawParticles() {
    for (const particle of game.particles) {
      if (particle.kind === "smoke") continue;
      ctx.save();
      if (particle.kind === "spark") {
        ctx.globalAlpha = Math.pow(clamp(particle.life / particle.maxLife, 0, 1), 0.65);
        ctx.strokeStyle = "#bd762a";
        ctx.lineWidth = Math.max(2.5, game.layout.scale * 3);
        ctx.lineCap = "round";
        const angle = Math.atan2(particle.vy, particle.vx);
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x - Math.cos(angle) * particle.size, particle.y - Math.sin(angle) * particle.size);
        ctx.stroke();
        ctx.strokeStyle = particle.color;
        ctx.lineWidth = Math.max(1.4, game.layout.scale * 1.7);
        ctx.stroke();
        ctx.restore();
        continue;
      }
      ctx.globalAlpha = clamp(particle.life * 1.4, 0, 1);
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.angle);
      ctx.fillStyle = particle.color;
      ctx.strokeStyle = "#171815";
      ctx.lineWidth = 1;
      ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
      ctx.strokeRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
      ctx.restore();
    }
  }

  function roundedRectPath(x, y, width, height, radius) {
    const r = Math.min(Math.abs(radius), Math.abs(width) / 2, Math.abs(height) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  const opaqueMenus = [startOverlay, skinOverlay];
  function frame(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.034);
    lastFrame = now;
    if (yardTrip) advanceYardTrip(now);
    update(dt, now);
    if (!opaqueMenus.some(function (screen) { return screen.classList.contains("is-visible"); })) draw();
    requestAnimationFrame(frame);
  }

  // A visible window can still lose keyboard ownership (app switch, browser UI).
  window.addEventListener("blur", () => {
    if (game.state === "playing") pauseGame();
  });

  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => window.setTimeout(resize, 120));
  document.addEventListener("visibilitychange", () => {
    lastFrame = performance.now();
    syncHomeRank();
    if (resultOverlay.classList.contains("is-visible") && !skinGiftOrigin) refreshResultSkinGift();
    if (document.hidden) {
      pendingResultCues.clear();
      clearYardTrip();
      if (game.state === "playing") pauseGame();
      setEngine(false);
      setTankRumble(false);
      setAudioSession(false);
    } else {
      refreshWindowInfo();
      if (audioCtx && soundEnabled) initAudio();
      if (skinGiftOrigin || skinOverlay.classList.contains("is-visible")) skinMessage = "";
      refreshFollowStatus();
      if (game.state === "rescue") renderRescue();
      renderGrowthActions();
      if (game.state === "tank") setTankRumble(true);
    }
  });

  if (typeof MutationObserver === "function") {
    function syncDrivingSurface() {
      const covered = Boolean(document.querySelector(".overlay.is-visible"));
      gameEl.classList.toggle("has-active-screen", covered);
      syncHomeRank();
    }
    const observer = new MutationObserver(syncDrivingSurface);
    document.querySelectorAll(".overlay").forEach(function (screen) {
      observer.observe(screen, { attributes: true, attributeFilter: ["class"] });
    });
    observer.observe(clubHome, { attributes: true, attributeFilter: ["hidden"] });
    syncDrivingSurface();
  }

  progress = cleanProgress(progress);
  applyLevel(unlockedLevel()); selectedChapter = currentLevel().chapter;
  syncSoundToggle();

  gameEl.classList.toggle("has-native-chrome", Boolean(xhsMiniTool()));
  if (typeof ResizeObserver === "function") new ResizeObserver(fitYard).observe(yardScene);
  resize();
  resetGame(false);
  initializeStorage();
  requestAnimationFrame(frame);
  document.querySelectorAll("[data-startup-control]").forEach(function (button) { button.disabled = false; });
  document.querySelector("#startupStatus").hidden = true;
  document.querySelector("#homeScoreCaption").hidden = false;
  clubHome.setAttribute("aria-busy", "false");
  fitYard();
  startYardArrival();
})();
