/* =========================================================
   REHAF Run — Full Cartoon Side-Scrolling Platformer
   Hero: Original expressive Cartoon "R" with hard-hat cap,
   animated sneakers, gloved hands, blinking eyes, squash &
   stretch, comic dust clouds, smiling clouds & hills, and
   bold ink-outlined cartoon worlds!
   ========================================================= */
(() => {
  const BEST_KEY = "rehaf_run_best_v1";
  const MUTE_KEY = "rehaf_arcade_mute_v1";
  const LANG_KEY = "rehaf_lang";

  const INK = "#103630";

  const I18N = {
    en: {
      back: "Home",
      headerTitle: "REHAF Arcade",
      pill: "PLAY",
      title: "REHAF Run",
      subtitle: "Bounce, run & dash with Cartoon R to the finish flag!",
      score: "SCORE",
      level: "LVL",
      lives: "LIVES",
      best: "BEST",
      startTitle: "REHAF Run",
      startDesc: "Bounce across 3 bright cartoon worlds, stomp silly cones, bonk ? blocks & reach the flag!",
      startBtn: "Start Game",
      pausedTitle: "Paused",
      pausedDesc: "Cartoon R is catching her breath!",
      resumeBtn: "Resume",
      restartBtn: "Restart",
      levelClearTitle: (n) => `Level ${n} Clear!`,
      levelClearDesc: "Awesome jumping! Ready for the next world?",
      nextLevelBtn: "Next Level →",
      winTitle: "You Won It All!",
      winDesc: "Cartoon R cleared every single level!",
      gameOverTitle: "Oops! Try Again",
      gameOverDesc: "Dodge those waddling cones & tricky gaps!",
      playAgainBtn: "Play Again",
      hint: "Desktop: Arrows / WASD + Space · Mobile: Touch buttons below",
      jump: "JUMP",
      shelfTitle: "More in the Arcade",
      shelfBadge: "Secret Hub",
      sudokuTitle: "Sudoku Break",
      sudokuDesc: "Easy · Medium · Difficult",
      play: "Play",
      soon: "Soon",
      soon1Title: "Tower Stacker",
      soon1Desc: "Drop floors neatly",
      soon2Title: "R Memory Match",
      soon2Desc: "Match the cartoon pairs",
      footer: "🤫 Secret REHAF Arcade! Tap the Sudoku icon 3 times anytime on the homepage to return.",
      statScore: "Score",
      statCoins: "Coins",
      statBest: "Best"
    },
    ar: {
      back: "الرئيسية",
      headerTitle: "ألعاب رَهَف",
      pill: "العب",
      title: "سباق حرف R",
      subtitle: "اركض واقفز مع حرف R الكرتوني حتى علم النهاية!",
      score: "النقاط",
      level: "المرحلة",
      lives: "المحاولات",
      best: "الأفضل",
      startTitle: "سباق حرف R",
      startDesc: "اقفز في 3 عوالم كرتونية مرحة، واضرب مربعات ؟، وتجنب الأقماع حتى العلم!",
      startBtn: "ابدأ اللعب",
      pausedTitle: "إيقاف مؤقت",
      pausedDesc: "حرف R يأخذ استراحة قصيرة!",
      resumeBtn: "متابعة",
      restartBtn: "إعادة",
      levelClearTitle: (n) => `أنهيت المرحلة ${n}!`,
      levelClearDesc: "قفزات رائعة! جاهز للمرحلة التالية؟",
      nextLevelBtn: "المرحلة التالية ←",
      winTitle: "مبروك! فزت بكل المراحل",
      winDesc: "أنت بطل عالم رَهَف الكرتوني!",
      gameOverTitle: "حاول مجدداً!",
      gameOverDesc: "انتبه للأقماع المرحة والفجوات!",
      playAgainBtn: "العب مجدداً",
      hint: "الكمبيوتر: الأسهم / WASD + مسافة · الجوال: أزرار التحكم بالأسفل",
      jump: "اقفز",
      shelfTitle: "المزيد في قسم الألعاب",
      shelfBadge: "صفحة سرية",
      sudokuTitle: "استراحة سودوكو",
      sudokuDesc: "سهل · متوسط · صعب",
      play: "العب",
      soon: "قريباً",
      soon1Title: "برج البناء",
      soon1Desc: "رصّ الطوابق بدقة",
      soon2Title: "ذاكرة R",
      soon2Desc: "طابق البطاقات الكرتونية",
      footer: "🤫 صفحة ألعاب رَهَف السرية! اضغط أيقونة السودوكو 3 مرات في الرئيسية للعودة.",
      statScore: "النقاط",
      statCoins: "العملات",
      statBest: "الأفضل"
    }
  };

  let lang = (() => {
    try { return localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en"; }
    catch { return "en"; }
  })();
  let muted = (() => {
    try { return localStorage.getItem(MUTE_KEY) === "1"; }
    catch { return false; }
  })();
  let bestScore = (() => {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; }
    catch { return 0; }
  })();

  function saveBest(val) {
    if (val > bestScore) {
      bestScore = val;
      try { localStorage.setItem(BEST_KEY, String(bestScore)); } catch {}
    }
  }

  /* =========================================================
     Bouncy Retro Cartoon Audio FX (Web Audio API)
     ========================================================= */
  let audioCtx = null;
  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, endFreq, dur, type = "square", gain = 0.06, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  const SFX = {
    jump: () => {
      tone(310, 690, 0.14, "sine", 0.1, 0);
      tone(420, 760, 0.11, "triangle", 0.06, 0.02);
    },
    spring: () => {
      tone(220, 920, 0.24, "sine", 0.12, 0);
      tone(440, 1180, 0.2, "triangle", 0.06, 0.04);
    },
    coin: () => {
      tone(988, 988, 0.06, "triangle", 0.09, 0);
      tone(1319, 1319, 0.14, "triangle", 0.09, 0.055);
    },
    bonk: () => tone(210, 95, 0.1, "triangle", 0.1),
    stomp: () => {
      tone(460, 150, 0.11, "sawtooth", 0.07, 0);
      tone(260, 520, 0.09, "sine", 0.07, 0.06);
    },
    star: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.05, 0.11, "triangle", 0.08, i * 0.055)),
    hurt: () => {
      tone(250, 120, 0.15, "sawtooth", 0.07, 0);
      tone(170, 70, 0.22, "sawtooth", 0.07, 0.12);
    },
    lose: () => {
      tone(293.66, 293.66, 0.24, "sawtooth", 0.06, 0);
      tone(277.18, 277.18, 0.24, "sawtooth", 0.06, 0.26);
      tone(261.63, 261.63, 0.24, "sawtooth", 0.06, 0.52);
      tone(246.94, 212, 0.62, "sawtooth", 0.065, 0.78);
    },
    clear: () => [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.16, "triangle", 0.09, i * 0.085))
  };

  /* =========================================================
     3 Handcrafted Cartoon Worlds (virtual 800×450, ground y=380)
     ========================================================= */
  const W = 800;
  const H = 450;
  const GROUND_Y = 380;

  function coinArc(cx, baseY, count, radiusX = 90, arcH = 56) {
    return Array.from({ length: count }, (_, i) => {
      const t = count === 1 ? 0.5 : i / (count - 1);
      return { x: cx - radiusX + t * radiusX * 2, y: baseY - Math.sin(t * Math.PI) * arcH };
    });
  }

  function coinLine(x0, y, count, step = 36) {
    return Array.from({ length: count }, (_, i) => ({ x: x0 + i * step, y }));
  }

  function buildLevel(idx) {
    if (idx === 0) {
      // 1-1: Sunny Meadow World
      return {
        label: "1-1",
        width: 2450,
        theme: {
          skyTop: "#38bdf8",
          skyMid: "#7dd3fc",
          skyBot: "#fef9c3",
          hillA: "#4ade80",
          hillB: "#22c55e",
          grassTop: "#4ade80",
          grassEdge: "#16a34a",
          dirtA: "#f59e0b",
          dirtB: "#d97706",
          sunColor: "#fde047"
        },
        ground: [
          { x: 0, w: 680 },
          { x: 770, w: 560 },
          { x: 1420, w: 1030 }
        ],
        platforms: [
          { x: 250, y: 295, w: 132, h: 24, kind: "grass" },
          { x: 470, y: 255, w: 124, h: 24, kind: "grass" },
          { x: 910, y: 295, w: 140, h: 24, kind: "grass" },
          { x: 1120, y: 235, w: 140, h: 24, kind: "grass" },
          { x: 1580, y: 300, w: 112, h: 24, kind: "grass" },
          { x: 1760, y: 250, w: 124, h: 24, kind: "grass" },
          { x: 1940, y: 300, w: 124, h: 24, kind: "grass" }
        ],
        moving: [],
        springs: [{ x: 1680, y: GROUND_Y - 16, w: 50, h: 16 }],
        blocks: [
          { x: 300, y: 185, kind: "coin", used: false },
          { x: 510, y: 145, kind: "coin", used: false },
          { x: 960, y: 185, kind: "star", used: false },
          { x: 1800, y: 140, kind: "coin", used: false }
        ],
        coins: [
          ...coinLine(145, 342, 3),
          ...coinArc(725, 325, 3, 62, 50),
          ...coinLine(1145, 198, 3),
          ...coinArc(1375, 320, 3, 60, 50),
          ...coinLine(1960, 260, 3),
          ...coinLine(2090, 342, 3)
        ],
        enemies: [
          { x: 500, minX: 390, maxX: 630, y: GROUND_Y - 36, vx: 66, kind: "cone" },
          { x: 1020, minX: 830, maxX: 1240, y: GROUND_Y - 36, vx: -78, kind: "cone" },
          { x: 1860, minX: 1740, maxX: 2080, y: GROUND_Y - 34, vx: 82, kind: "bot" }
        ],
        trees: [95, 610, 840, 1280, 1510, 2190],
        flagX: 2290
      };
    }

    if (idx === 1) {
      // 1-2: Candy Cloud Skyway
      return {
        label: "1-2",
        width: 2700,
        theme: {
          skyTop: "#2dd4bf",
          skyMid: "#67e8f9",
          skyBot: "#fce7f3",
          hillA: "#5eead4",
          hillB: "#14b8a6",
          grassTop: "#34d399",
          grassEdge: "#059669",
          dirtA: "#fb923c",
          dirtB: "#ea580c",
          sunColor: "#fef08a"
        },
        ground: [
          { x: 0, w: 500 },
          { x: 640, w: 460 },
          { x: 1460, w: 420 },
          { x: 2120, w: 580 }
        ],
        platforms: [
          { x: 240, y: 285, w: 124, h: 24, kind: "wood" },
          { x: 760, y: 280, w: 132, h: 24, kind: "wood" },
          { x: 930, y: 220, w: 112, h: 24, kind: "wood" },
          { x: 1580, y: 280, w: 122, h: 24, kind: "wood" },
          { x: 1730, y: 215, w: 122, h: 24, kind: "wood" },
          { x: 2220, y: 295, w: 124, h: 24, kind: "wood" }
        ],
        moving: [
          { x: 1140, y: 285, w: 112, h: 22, minX: 1110, maxX: 1320, vx: 78, dir: 1 },
          { x: 1920, y: 265, w: 112, h: 22, minX: 1890, maxX: 2030, vx: 90, dir: 1 }
        ],
        springs: [
          { x: 430, y: GROUND_Y - 16, w: 50, h: 16 },
          { x: 1500, y: GROUND_Y - 16, w: 50, h: 16 }
        ],
        blocks: [
          { x: 280, y: 175, kind: "coin", used: false },
          { x: 805, y: 170, kind: "star", used: false },
          { x: 1620, y: 170, kind: "coin", used: false },
          { x: 2260, y: 185, kind: "coin", used: false }
        ],
        coins: [
          ...coinArc(570, 270, 4, 80, 65),
          ...coinLine(945, 182, 3),
          ...coinLine(1165, 240, 4, 38),
          ...coinLine(1748, 178, 3),
          ...coinArc(2000, 225, 3, 60, 45),
          ...coinLine(2290, 342, 4)
        ],
        enemies: [
          { x: 320, minX: 200, maxX: 400, y: GROUND_Y - 36, vx: 78, kind: "cone" },
          { x: 830, minX: 690, maxX: 1030, y: GROUND_Y - 34, vx: -92, kind: "bot" },
          { x: 1700, minX: 1570, maxX: 1830, y: GROUND_Y - 36, vx: 88, kind: "cone" },
          { x: 2320, minX: 2170, maxX: 2470, y: GROUND_Y - 34, vx: -100, kind: "bot" }
        ],
        trees: [110, 720, 1650, 2440],
        flagX: 2540
      };
    }

    // 1-3: Sunset Carnival Tower
    return {
      label: "1-3",
      width: 2950,
      theme: {
        skyTop: "#fb7185",
        skyMid: "#fdba74",
        skyBot: "#fef08a",
        hillA: "#a78bfa",
        hillB: "#7c3aed",
        grassTop: "#facc15",
        grassEdge: "#d97706",
        dirtA: "#c084fc",
        dirtB: "#9333ea",
        sunColor: "#fff7ed"
      },
      ground: [
        { x: 0, w: 460 },
        { x: 590, w: 340 },
        { x: 1320, w: 360 },
        { x: 2060, w: 320 },
        { x: 2500, w: 450 }
      ],
      platforms: [
        { x: 230, y: 290, w: 112, h: 24, kind: "wood" },
        { x: 670, y: 270, w: 122, h: 24, kind: "wood" },
        { x: 1410, y: 280, w: 116, h: 24, kind: "wood" },
        { x: 1550, y: 210, w: 112, h: 24, kind: "wood" },
        { x: 2150, y: 265, w: 112, h: 24, kind: "wood" },
        { x: 2580, y: 300, w: 112, h: 24, kind: "wood" }
      ],
      moving: [
        { x: 960, y: 290, w: 108, h: 22, minX: 950, maxX: 1170, vx: 98, dir: 1 },
        { x: 1710, y: 250, w: 108, h: 22, minX: 1700, maxX: 1920, vx: 108, dir: -1 },
        { x: 2390, y: 305, w: 88, h: 22, minX: 2380, maxX: 2440, vx: 60, dir: 1 }
      ],
      springs: [
        { x: 390, y: GROUND_Y - 16, w: 50, h: 16 },
        { x: 855, y: GROUND_Y - 16, w: 50, h: 16 },
        { x: 2085, y: GROUND_Y - 16, w: 50, h: 16 }
      ],
      blocks: [
        { x: 265, y: 180, kind: "coin", used: false },
        { x: 710, y: 160, kind: "star", used: false },
        { x: 1450, y: 170, kind: "coin", used: false },
        { x: 1588, y: 100, kind: "coin", used: false },
        { x: 2188, y: 155, kind: "star", used: false }
      ],
      coins: [
        ...coinArc(525, 255, 4, 70, 62),
        ...coinLine(1000, 240, 4, 38),
        ...coinLine(1568, 175, 3),
        ...coinLine(1760, 200, 4, 38),
        ...coinArc(2440, 250, 3, 55, 48),
        ...coinLine(2595, 260, 3)
      ],
      enemies: [
        { x: 290, minX: 170, maxX: 360, y: GROUND_Y - 34, vx: 90, kind: "bot" },
        { x: 720, minX: 620, maxX: 830, y: GROUND_Y - 36, vx: -95, kind: "cone" },
        { x: 1470, minX: 1350, maxX: 1640, y: GROUND_Y - 34, vx: 105, kind: "bot" },
        { x: 2220, minX: 2135, maxX: 2340, y: GROUND_Y - 36, vx: -102, kind: "cone" },
        { x: 2630, minX: 2530, maxX: 2740, y: GROUND_Y - 34, vx: 100, kind: "bot" }
      ],
      trees: [80, 635, 1385, 2295, 2700],
      flagX: 2810
    };
  }

  /* =========================================================
     Canvas + Game State
     ========================================================= */
  const canvas = document.getElementById("runnerCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  let mode = "title";
  let levelIdx = 0;
  let level = buildLevel(0);
  let score = 0;
  let coinsCollected = 0;
  let lives = 3;
  let camX = 0;
  let worldTime = 0;

  let particles = [];
  let puffs = [];
  let popups = [];

  const keys = { left: false, right: false, jump: false };
  let jumpBufferTimer = 0;
  let coyoteTimer = 0;
  let hurtInvuln = 0;
  let starTimer = 0;
  let screenShake = 0;

  const player = {
    x: 64,
    y: GROUND_Y - 54,
    w: 36,
    h: 54,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    runPhase: 0,
    squashX: 1,
    squashY: 1,
    blinkTimer: 2.5
  };

  function spawnParticles(x, y, colors, count = 9, speed = 170) {
    const arr = Array.isArray(colors) ? colors : [colors];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.45 + Math.random() * 0.75);
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 80,
        size: 4 + Math.random() * 5,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        color: arr[i % arr.length],
        shape: i % 2 === 0 ? "star" : "dot"
      });
    }
  }

  function spawnDust(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      puffs.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y - Math.random() * 6,
        vx: (Math.random() - 0.5) * 55,
        vy: -18 - Math.random() * 35,
        r: 5 + Math.random() * 6,
        life: 0.32 + Math.random() * 0.16,
        maxLife: 0.48
      });
    }
  }

  function addPopup(x, y, text, color = "#fef08a") {
    popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function resetPlayerToStart() {
    player.x = 64;
    player.y = GROUND_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = false;
    player.squashX = 1;
    player.squashY = 1;
    camX = 0;
    coyoteTimer = 0;
    jumpBufferTimer = 0;
    hurtInvuln = 1.0;
  }

  function loadLevel(idx, keepScore = true) {
    levelIdx = idx;
    level = buildLevel(idx);
    particles = [];
    puffs = [];
    popups = [];
    starTimer = 0;
    screenShake = 0;
    if (!keepScore) {
      score = 0;
      coinsCollected = 0;
      lives = 3;
    }
    resetPlayerToStart();
    updateHud();
  }

  function updateHud() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("hudScore", String(score));
    set("hudLevel", level.label);
    set("hudLives", "♥".repeat(Math.max(0, lives)) || "—");
    set("hudBest", String(bestScore));
  }

  function showOverlay() {
    const dict = I18N[lang];
    const overlay = document.getElementById("runnerOverlay");
    const titleEl = document.getElementById("overlayTitle");
    const descEl = document.getElementById("overlayDesc");
    const statsEl = document.getElementById("overlayStats");
    const primaryBtn = document.getElementById("overlayPrimaryBtn");
    const secondaryBtn = document.getElementById("overlaySecondaryBtn");
    const pauseBtn = document.getElementById("runnerPauseBtn");

    if (!overlay) return;
    if (mode === "playing") {
      overlay.hidden = true;
      if (pauseBtn) pauseBtn.hidden = false;
      return;
    }
    overlay.hidden = false;
    if (pauseBtn) pauseBtn.hidden = true;
    if (statsEl) statsEl.hidden = true;
    if (secondaryBtn) secondaryBtn.hidden = true;

    if (mode === "title") {
      if (titleEl) titleEl.textContent = dict.startTitle;
      if (descEl) descEl.textContent = dict.startDesc;
      if (primaryBtn) primaryBtn.textContent = dict.startBtn;
    } else if (mode === "paused") {
      if (titleEl) titleEl.textContent = dict.pausedTitle;
      if (descEl) descEl.textContent = dict.pausedDesc;
      if (primaryBtn) primaryBtn.textContent = dict.resumeBtn;
      if (secondaryBtn) {
        secondaryBtn.textContent = dict.restartBtn;
        secondaryBtn.hidden = false;
      }
    } else if (mode === "levelClear") {
      if (titleEl) titleEl.textContent = dict.levelClearTitle(levelIdx + 1);
      if (descEl) descEl.textContent = dict.levelClearDesc;
      if (statsEl) {
        statsEl.hidden = false;
        statsEl.innerHTML = `<span>${dict.statScore}: <strong>${score}</strong></span><span>${dict.statCoins}: <strong>${coinsCollected}</strong></span>`;
      }
      if (primaryBtn) primaryBtn.textContent = dict.nextLevelBtn;
    } else if (mode === "win") {
      if (titleEl) titleEl.textContent = dict.winTitle;
      if (descEl) descEl.textContent = dict.winDesc;
      if (statsEl) {
        statsEl.hidden = false;
        statsEl.innerHTML = `<span>${dict.statScore}: <strong>${score}</strong></span><span>${dict.statCoins}: <strong>${coinsCollected}</strong></span><span>${dict.statBest}: <strong>${bestScore}</strong></span>`;
      }
      if (primaryBtn) primaryBtn.textContent = dict.playAgainBtn;
    } else if (mode === "gameover") {
      if (titleEl) titleEl.textContent = dict.gameOverTitle;
      if (descEl) descEl.textContent = dict.gameOverDesc;
      if (statsEl) {
        statsEl.hidden = false;
        statsEl.innerHTML = `<span>${dict.statScore}: <strong>${score}</strong></span><span>${dict.statBest}: <strong>${bestScore}</strong></span>`;
      }
      if (primaryBtn) primaryBtn.textContent = dict.playAgainBtn;
    }
  }

  function applyLocale() {
    const dict = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("arcadeBackText", dict.back);
    set("arcadeBackArrow", lang === "ar" ? "→" : "←");
    set("arcadeHeaderTitle", dict.headerTitle);
    set("runnerPill", dict.pill);
    set("runnerTitle", dict.title);
    set("runnerSubtitle", dict.subtitle);
    set("hudScoreLabel", dict.score);
    set("hudLevelLabel", dict.level);
    set("hudLivesLabel", dict.lives);
    set("hudBestLabel", dict.best);
    set("overlayHint", dict.hint);
    set("touchJump", dict.jump);
    set("shelfTitle", dict.shelfTitle);
    set("shelfBadge", dict.shelfBadge);
    set("tileSudokuTitle", dict.sudokuTitle);
    set("tileSudokuDesc", dict.sudokuDesc);
    set("tileSudokuAction", dict.play);
    set("tileSoon1Title", dict.soon1Title);
    set("tileSoon1Desc", dict.soon1Desc);
    set("tileSoon1Tag", dict.soon);
    set("tileSoon2Title", dict.soon2Title);
    set("tileSoon2Desc", dict.soon2Desc);
    set("tileSoon2Tag", dict.soon);
    set("arcadeFooterNote", dict.footer);

    const muteBtn = document.getElementById("arcadeMuteBtn");
    if (muteBtn) {
      muteBtn.textContent = muted ? "🔇" : "🔊";
      muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    }
    updateHud();
    showOverlay();
  }

  /* =========================================================
     Physics & Collision
     ========================================================= */
  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function loseLife() {
    if (hurtInvuln > 0) return;
    SFX.hurt();
    screenShake = 0.28;
    lives -= 1;
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, ["#fb7185", "#fde047", "#ffffff"], 16, 210);
    if (lives <= 0) {
      SFX.lose();
      saveBest(score);
      mode = "gameover";
      updateHud();
      showOverlay();
    } else {
      resetPlayerToStart();
      updateHud();
    }
  }

  function getSolids() {
    const solids = [];
    for (const g of level.ground) solids.push({ x: g.x, y: GROUND_Y, w: g.w, h: H - GROUND_Y + 40, oneWay: false });
    for (const p of level.platforms) solids.push({ x: p.x, y: p.y, w: p.w, h: p.h, oneWay: true });
    for (const m of level.moving) solids.push({ x: m.x, y: m.y, w: m.w, h: m.h, oneWay: true, carryVx: m.vx * m.dir });
    for (const b of level.blocks) solids.push({ x: b.x, y: b.y, w: 36, h: 36, oneWay: false, block: b });
    return solids;
  }

  function update(dt) {
    worldTime += dt;
    player.blinkTimer -= dt;
    if (player.blinkTimer < -0.14) player.blinkTimer = 2.4 + Math.random() * 2.2;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);

    // Keep animating particles/puffs even right after win so confetti pops!
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += 470 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const pf = puffs[i];
      pf.life -= dt;
      if (pf.life <= 0) { puffs.splice(i, 1); continue; }
      pf.x += pf.vx * dt;
      pf.y += pf.vy * dt;
      pf.r += dt * 10;
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.life -= dt;
      if (pp.life <= 0) { popups.splice(i, 1); continue; }
      pp.y -= 44 * dt;
    }

    if (mode !== "playing") return;

    if (hurtInvuln > 0) hurtInvuln = Math.max(0, hurtInvuln - dt);
    if (starTimer > 0) starTimer = Math.max(0, starTimer - dt);
    if (jumpBufferTimer > 0) jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);

    // Move girders
    for (const m of level.moving) {
      m.x += m.vx * m.dir * dt;
      if (m.x <= m.minX) { m.x = m.minX; m.dir = 1; }
      else if (m.x >= m.maxX) { m.x = m.maxX; m.dir = -1; }
    }

    const speedBoost = starTimer > 0 ? 1.2 : 1;
    const maxVx = 262 * speedBoost;
    const accel = player.onGround ? 1950 : 1280;
    const friction = player.onGround ? 1750 : 340;
    const prevFacing = player.facing;

    if (keys.left && !keys.right) {
      player.vx = Math.max(-maxVx, player.vx - accel * dt);
      player.facing = -1;
    } else if (keys.right && !keys.left) {
      player.vx = Math.min(maxVx, player.vx + accel * dt);
      player.facing = 1;
    } else {
      if (Math.abs(player.vx) <= friction * dt) player.vx = 0;
      else player.vx -= Math.sign(player.vx) * friction * dt;
    }

    if (player.onGround && prevFacing !== player.facing && Math.abs(player.vx) > 70) {
      spawnDust(player.x + player.w / 2, player.y + player.h, 3);
    }

    if (player.onGround) {
      coyoteTimer = 0.11;
      if (Math.abs(player.vx) > 25) {
        const prevStep = Math.floor(player.runPhase / Math.PI);
        player.runPhase += dt * Math.abs(player.vx) * 0.06;
        if (Math.floor(player.runPhase / Math.PI) !== prevStep) {
          spawnDust(player.x + player.w / 2, player.y + player.h, 1);
        }
      }
    } else {
      coyoteTimer = Math.max(0, coyoteTimer - dt);
    }

    // Jump
    if (jumpBufferTimer > 0 && coyoteTimer > 0) {
      player.vy = -575;
      player.onGround = false;
      coyoteTimer = 0;
      jumpBufferTimer = 0;
      player.squashX = 0.76;
      player.squashY = 1.28;
      spawnDust(player.x + player.w / 2, player.y + player.h, 5);
      SFX.jump();
    }

    if (!keys.jump && player.vy < -250) player.vy += 1250 * dt;
    player.vy = Math.min(790, player.vy + 1410 * dt);

    const solids = getSolids();

    player.x += player.vx * dt;
    if (player.x < 0) { player.x = 0; player.vx = 0; }
    if (player.x + player.w > level.width) { player.x = level.width - player.w; player.vx = 0; }
    for (const s of solids) {
      if (s.oneWay) continue;
      if (aabb(player, s)) {
        if (player.vx > 0) player.x = s.x - player.w;
        else if (player.vx < 0) player.x = s.x + s.w;
        player.vx = 0;
      }
    }

    const prevBottom = player.y + player.h;
    const prevTop = player.y;
    const wasOnGround = player.onGround;
    player.y += player.vy * dt;
    player.onGround = false;
    let carryVx = 0;

    for (const s of solids) {
      if (player.x + player.w <= s.x + 2 || player.x >= s.x + s.w - 2) continue;
      if (s.oneWay) {
        if (player.vy >= 0 && prevBottom <= s.y + 10 && player.y + player.h >= s.y) {
          player.y = s.y - player.h;
          player.vy = 0;
          player.onGround = true;
          if (s.carryVx) carryVx = s.carryVx;
        }
      } else {
        if (player.vy >= 0 && prevBottom <= s.y + 14 && player.y + player.h >= s.y) {
          player.y = s.y - player.h;
          player.vy = 0;
          player.onGround = true;
        } else if (player.vy < 0 && prevTop >= s.y + s.h - 14 && player.y <= s.y + s.h) {
          player.y = s.y + s.h;
          player.vy = 70;
          if (s.block) {
            if (!s.block.used) {
              s.block.used = true;
              s.block.bump = 1;
              screenShake = 0.08;
              if (s.block.kind === "star") {
                starTimer = 6.5;
                score += 250;
                spawnParticles(s.block.x + 18, s.block.y, ["#fde047", "#f472b6", "#38bdf8"], 18, 220);
                addPopup(s.block.x + 18, s.block.y - 14, "WOW! +250", "#fde047");
                SFX.star();
              } else {
                coinsCollected += 1;
                score += 50;
                spawnParticles(s.block.x + 18, s.block.y, ["#fde047", "#fb923c", "#ffffff"], 12, 180);
                addPopup(s.block.x + 18, s.block.y - 12, "BONK! +50", "#fffbeb");
                SFX.coin();
              }
              updateHud();
            } else {
              SFX.bonk();
            }
          }
        }
      }
    }

    if (carryVx) player.x = Math.max(0, Math.min(level.width - player.w, player.x + carryVx * dt));
    if (!wasOnGround && player.onGround) {
      player.squashX = 1.24;
      player.squashY = 0.78;
      spawnDust(player.x + player.w / 2, player.y + player.h, 4);
    }
    player.squashX += (1 - player.squashX) * Math.min(1, dt * 13);
    player.squashY += (1 - player.squashY) * Math.min(1, dt * 13);

    for (const b of level.blocks) {
      if (b.bump > 0) b.bump = Math.max(0, b.bump - dt * 5);
    }

    // Spring pads
    for (const sp of level.springs) {
      if (sp.anim > 0) sp.anim = Math.max(0, sp.anim - dt * 3.8);
      if (player.vy >= 0 && aabb(player, { x: sp.x, y: sp.y - 5, w: sp.w, h: sp.h + 5 })) {
        player.vy = -720;
        player.onGround = false;
        player.squashX = 0.7;
        player.squashY = 1.38;
        sp.anim = 1;
        screenShake = 0.1;
        spawnParticles(sp.x + sp.w / 2, sp.y, ["#5eead4", "#fde047", "#ffffff"], 12, 190);
        addPopup(sp.x + sp.w / 2, sp.y - 18, "BOING!", "#5eead4");
        SFX.spring();
      }
    }

    // Coins
    for (let i = level.coins.length - 1; i >= 0; i--) {
      const c = level.coins[i];
      const dx = player.x + player.w / 2 - c.x;
      const dy = player.y + player.h / 2 - c.y;
      if (dx * dx + dy * dy < 30 * 30) {
        level.coins.splice(i, 1);
        coinsCollected += 1;
        score += 20;
        spawnParticles(c.x, c.y, ["#fde047", "#ffffff"], 7, 130);
        addPopup(c.x, c.y - 8, "+20", "#fde047");
        SFX.coin();
        updateHud();
      }
    }

    // Enemies
    for (let i = level.enemies.length - 1; i >= 0; i--) {
      const e = level.enemies[i];
      e.x += e.vx * dt;
      if (e.x <= e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
      else if (e.x >= e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
      const box = { x: e.x, y: e.y, w: 32, h: 36 };
      if (aabb(player, box)) {
        const stomping = player.vy > 0 && prevBottom <= e.y + 20;
        if (starTimer > 0) {
          level.enemies.splice(i, 1);
          score += 150;
          screenShake = 0.1;
          spawnParticles(e.x + 16, e.y + 18, ["#fde047", "#fb7185", "#ffffff"], 14, 210);
          addPopup(e.x + 16, e.y - 10, "POW! +150", "#fde047");
          SFX.stomp();
          updateHud();
        } else if (stomping) {
          level.enemies.splice(i, 1);
          player.vy = -445;
          player.squashX = 1.28;
          player.squashY = 0.74;
          score += 100;
          screenShake = 0.08;
          spawnParticles(e.x + 16, e.y + 18, ["#fb923c", "#fde047", "#ffffff"], 14, 190);
          addPopup(e.x + 16, e.y - 10, "BONK! +100", "#ffffff");
          SFX.stomp();
          updateHud();
        } else {
          loseLife();
          return;
        }
      }
    }

    if (player.y > H + 60) {
      loseLife();
      return;
    }

    // Finish flag
    if (player.x + player.w >= level.flagX && player.x <= level.flagX + 32) {
      score += 500;
      saveBest(score);
      spawnParticles(level.flagX + 10, GROUND_Y - 125, ["#fde047", "#14b8a6", "#fb7185", "#38bdf8"], 32, 290);
      addPopup(level.flagX + 10, GROUND_Y - 160, "YAY! +500", "#fde047");
      SFX.clear();
      mode = levelIdx < 2 ? "levelClear" : "win";
      updateHud();
      showOverlay();
    }

    const targetCam = Math.max(0, Math.min(level.width - W, player.x - W * 0.34));
    camX += (targetCam - camX) * Math.min(1, dt * 8);
  }

  /* =========================================================
     Cartoon Rendering (Thick ink outlines, smiling props,
     bouncy Cartoon "R" hero!)
     ========================================================= */
  function drawBackground() {
    const t = level.theme;
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, t.skyTop);
    grad.addColorStop(0.58, t.skyMid);
    grad.addColorStop(1, t.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Spinning Cartoon Sun with chunky rays & cute smile
    const sx = 665 - camX * 0.03;
    const sy = 76;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.save();
    ctx.rotate(worldTime * 0.35);
    ctx.fillStyle = "#fde047";
    for (let i = 0; i < 10; i++) {
      ctx.rotate((Math.PI * 2) / 10);
      ctx.beginPath();
      ctx.roundRect(38, -5, 16, 10, 5);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = t.sunColor;
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute sun face
    ctx.fillStyle = "#92400e";
    ctx.beginPath();
    ctx.arc(-9, -4, 3, 0, Math.PI * 2);
    ctx.arc(9, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 1, 9, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.restore();

    // Smiling fluffy cartoon clouds with dark-soft ink outlines
    for (let i = 0; i < 7; i++) {
      const cx = ((i * 225 + worldTime * 12 - camX * 0.14) % (W + 240) + (W + 240)) % (W + 240) - 120;
      const cy = 62 + (i % 3) * 34 + Math.sin(worldTime * 1.6 + i) * 3;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(16, 54, 48, 0.22)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-20, 4, 18, 0, Math.PI * 2);
      ctx.arc(2, -6, 24, 0, Math.PI * 2);
      ctx.arc(25, 4, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-24, 4, 52, 18, 9);
      ctx.fill();
      // Cute sleepy eyes on every other cloud
      if (i % 2 === 0) {
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.arc(-4, 4, 2.2, 0, Math.PI * 2);
        ctx.arc(8, 4, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(251, 113, 133, 0.45)";
        ctx.beginPath();
        ctx.ellipse(-9, 8, 3.5, 2, 0, 0, Math.PI * 2);
        ctx.ellipse(13, 8, 3.5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Back smiling cartoon hills
    for (let i = 0; i < 8; i++) {
      const hx = i * 260 - ((camX * 0.22) % 260) - 100;
      const hr = 115 + (i % 2) * 28;
      ctx.fillStyle = t.hillB;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hx + 100, GROUND_Y + 34, hr, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }

    // Front brighter cartoon hills with cute rounded eyes
    for (let i = 0; i < 10; i++) {
      const hx = i * 210 - ((camX * 0.36) % 210) - 70;
      const hr = 78 + ((i * 23) % 30);
      ctx.fillStyle = t.hillA;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hx + 70, GROUND_Y + 28, hr, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      // Cute oval cartoon eyes on big hills
      if (i % 2 === 0) {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(hx + 56, GROUND_Y - 14, 4, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(hx + 84, GROUND_Y - 14, 4, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(hx + 57, GROUND_Y - 17, 1.8, 0, Math.PI * 2);
        ctx.arc(hx + 85, GROUND_Y - 17, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawPalmTree(x) {
    const sway = Math.sin(worldTime * 2.2 + x * 0.02) * 5;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    // Curved chunky trunk
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8 + sway * 0.3, -38, sway, -76);
    ctx.stroke();
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 9;
    ctx.stroke();
    // Big goofy fronds
    ctx.translate(sway, -76);
    [-1.9, -1.1, -0.35, 0.35, 1.1].forEach((ang, idx) => {
      ctx.save();
      ctx.rotate(ang + Math.sin(worldTime * 2.5 + idx) * 0.06);
      ctx.fillStyle = idx % 2 === 0 ? "#22c55e" : "#4ade80";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(18, 0, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawWorld() {
    const t = level.theme;
    ctx.save();
    if (screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }
    ctx.translate(-Math.round(camX), 0);

    // Decorative swaying cartoon palms behind ground lip
    for (const tx of level.trees || []) drawPalmTree(tx);

    // Chunky Cartoon Ground with rounded grass cap & brick checks
    for (const g of level.ground) {
      ctx.fillStyle = t.dirtA;
      ctx.fillRect(g.x, GROUND_Y + 12, g.w, H - GROUND_Y);
      // Playful checkered brick pattern
      ctx.fillStyle = t.dirtB;
      for (let by = GROUND_Y + 22; by < H; by += 26) {
        const offset = Math.floor((by - GROUND_Y) / 26) % 2 === 0 ? 0 : 22;
        for (let bx = g.x + offset; bx < g.x + g.w - 18; bx += 44) {
          ctx.beginPath();
          ctx.roundRect(bx + 2, by, 38, 18, 5);
          ctx.fill();
        }
      }
      // Thick grass cap
      ctx.fillStyle = t.grassTop;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(g.x, GROUND_Y, g.w, 19, [10, 10, 6, 6]);
      ctx.fill();
      ctx.stroke();
      // Glossy lime stripe
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.roundRect(g.x + 8, GROUND_Y + 4, Math.max(0, g.w - 16), 4, 2);
      ctx.fill();
      // Cute side flowers
      for (let fx = g.x + 42; fx < g.x + g.w - 40; fx += 145) {
        ctx.fillStyle = fx % 2 === 0 ? "#fb7185" : "#fef08a";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(fx, GROUND_Y - 5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Floating chunky cartoon platforms
    for (const p of level.platforms) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = p.kind === "wood" ? "#f59e0b" : t.dirtA;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.kind === "wood" ? "#fef08a" : t.grassTop;
      ctx.beginPath();
      ctx.roundRect(p.x + 2, p.y + 2, p.w - 4, 9, [7, 7, 3, 3]);
      ctx.fill();
      // Big cartoon rivets
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(p.x + 14, p.y + 16, 2.5, 0, Math.PI * 2);
      ctx.arc(p.x + p.w - 14, p.y + 16, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bouncy Moving Platforms
    for (const m of level.moving) {
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(m.x, m.y, m.w, m.h, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f97316";
      for (let sx = m.x + 12; sx < m.x + m.w - 14; sx += 24) {
        ctx.beginPath();
        ctx.roundRect(sx, m.y + 5, 11, 11, 3);
        ctx.fill();
      }
    }

    // Boingy Accordion Spring Pads
    for (const sp of level.springs) {
      const lift = (sp.anim || 0) * 10;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(sp.x + 12, sp.y + 4 - lift * 0.5, sp.w - 24, 12 + lift * 0.5);
      ctx.strokeRect(sp.x + 12, sp.y + 4 - lift * 0.5, sp.w - 24, 12 + lift * 0.5);
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.roundRect(sp.x, sp.y - lift, sp.w, 10, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe4e6";
      ctx.fillRect(sp.x + 8, sp.y + 2 - lift, sp.w - 16, 2.5);
    }

    // Chunky ? Surprise Blocks
    for (const b of level.blocks) {
      const by = b.y - (b.bump ? Math.sin(b.bump * Math.PI) * 11 : 0);
      const bob = !b.used ? Math.sin(worldTime * 4 + b.x * 0.05) * 1.6 : 0;
      ctx.save();
      ctx.translate(b.x + 18, by + 18 + bob);
      ctx.fillStyle = b.used ? "#94a3b8" : "#facc15";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-18, -18, 36, 36, 9);
      ctx.fill();
      ctx.stroke();
      if (!b.used) {
        ctx.fillStyle = "#fef9c3";
        ctx.fillRect(-13, -13, 26, 5);
        ctx.fillStyle = INK;
        ctx.font = "700 24px 'Fredoka', 'Source Sans 3', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", 0, 2);
      } else {
        // Corner bolts
        ctx.fillStyle = "#475569";
        [[-11, -11], [11, -11], [-11, 11], [11, 11]].forEach(([rx, ry]) => {
          ctx.beginPath();
          ctx.arc(rx, ry, 2, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    }

    // Chunky Cartoon Spinning Coins
    for (const c of level.coins) {
      const sx = 0.65 + Math.abs(Math.cos(worldTime * 4.2 + c.x * 0.03)) * 0.35;
      const bob = Math.sin(worldTime * 5 + c.x * 0.05) * 4;
      ctx.save();
      ctx.translate(c.x, c.y + bob);
      ctx.scale(sx, 1);
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.roundRect(-3, -6, 6, 12, 3);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-4, -5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Goofy Waddling Cartoon Enemies
    for (const e of level.enemies) {
      const waddle = Math.sin(worldTime * 11 + e.x * 0.05) * 4;
      const hop = Math.abs(Math.sin(worldTime * 7 + e.x * 0.04)) * 3.5;
      ctx.save();
      ctx.translate(e.x + 16, e.y + 36 - hop);
      ctx.scale(e.vx >= 0 ? 1 : -1, 1);

      // Tiny cartoon shoes waddling
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(-7 + waddle, -2, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.ellipse(7 - waddle, -2, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (e.kind === "cone") {
        // Silly orange traffic cone monster
        ctx.fillStyle = "#fb923c";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-14, -6);
        ctx.lineTo(14, -6);
        ctx.quadraticCurveTo(8, -22, 4, -34);
        ctx.quadraticCurveTo(0, -39, -4, -34);
        ctx.quadraticCurveTo(-8, -22, -14, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Reflective stripe
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-9, -18, 18, 5);
        // Goofy eyes + grumpy brows
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-4, -24, 4.5, 0, Math.PI * 2);
        ctx.arc(5, -24, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(-2.5, -24, 2.2, 0, Math.PI * 2);
        ctx.arc(6.5, -24, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Round hard-hat bot
        ctx.fillStyle = "#64748b";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-15, -22, 30, 18, 8);
        ctx.fill();
        ctx.stroke();
        // Bright yellow helmet dome
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(0, -18, 15, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Eyes
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-5, -13, 4, 0, Math.PI * 2);
        ctx.arc(6, -13, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(-3.8, -13, 2, 0, Math.PI * 2);
        ctx.arc(7.2, -13, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Finish Flagpole & Festive Banner
    const fx = level.flagX;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.fillRect(fx, GROUND_Y - 178, 10, 178);
    ctx.strokeRect(fx, GROUND_Y - 178, 10, 178);
    // Big golden ball finial
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(fx + 5, GROUND_Y - 183, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Waving cartoon pennant
    const wave = Math.sin(worldTime * 5.5) * 6;
    ctx.fillStyle = "#14b8a6";
    ctx.beginPath();
    ctx.moveTo(fx + 10, GROUND_Y - 174);
    ctx.quadraticCurveTo(fx + 44, GROUND_Y - 166 + wave, fx + 78, GROUND_Y - 150 + wave);
    ctx.quadraticCurveTo(fx + 44, GROUND_Y - 134 + wave * 0.5, fx + 10, GROUND_Y - 122);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.font = "700 13px 'Fredoka', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("WIN!", fx + 17, GROUND_Y - 144 + wave * 0.35);

    // Dust puffs behind hero
    for (const pf of puffs) {
      ctx.globalAlpha = Math.max(0, (pf.life / pf.maxLife) * 0.85);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(16, 54, 48, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // HERO: Cartoon "R"!
    drawCartoonRPlayer();

    // Comic Star & Dot Particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Outlined Comic Popups (BOING!, BONK!, +50!)
    for (const pp of popups) {
      ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
      ctx.font = "700 18px 'Fredoka', 'Source Sans 3', sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.lineJoin = "round";
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function drawCartoonRPlayer() {
    if (hurtInvuln > 0 && Math.floor(hurtInvuln * 14) % 2 === 0) return;

    const px = player.x + player.w / 2;
    const py = player.y + player.h;
    const running = player.onGround && Math.abs(player.vx) > 25;
    const swing = running ? Math.sin(player.runPhase) * 9 : player.onGround ? 0 : 8;
    const bob = running ? Math.abs(Math.sin(player.runPhase)) * 3.5 : 0;
    const blinking = player.blinkTimer < 0;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(player.facing * player.squashX, player.squashY);

    // Ground contact shadow
    if (player.onGround) {
      ctx.fillStyle = "rgba(16, 54, 48, 0.25)";
      ctx.beginPath();
      ctx.ellipse(0, 1, 18, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Star Power-Up glowing rainbow halo
    if (starTimer > 0) {
      const pulse = 1 + Math.sin(worldTime * 16) * 0.1;
      ctx.fillStyle = `rgba(253, 224, 71, 0.35)`;
      ctx.beginPath();
      ctx.arc(0, -28, 34 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Oversized cartoon orange sneakers doing real stride cycles!
    const drawShoe = (sx, sy) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = "#f97316";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-8, -7, 18, 10, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-5, -1, 12, 3);
      ctx.restore();
    };
    drawShoe(-8 - swing * 0.7, -3 - Math.max(0, -swing * 0.35));
    drawShoe(6 + swing * 0.7, -3 - Math.max(0, swing * 0.35));

    // Subtle lean forward when sprinting
    const lean = Math.max(-0.14, Math.min(0.14, player.vx * 0.0005 * player.facing));
    ctx.translate(0, -bob);
    ctx.rotate(lean);

    // Big Chunky Glossy Cartoon "R" body!
    const rFill = starTimer > 0
      ? (Math.floor(worldTime * 12) % 2 === 0 ? "#fde047" : "#fb7185")
      : "#14b8a6";
    ctx.font = "700 49px 'Fredoka', 'Source Sans 3', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.strokeText("R", 0, -25);
    ctx.fillStyle = rFill;
    ctx.fillText("R", 0, -25);

    // Cute swinging white cartoon gloves
    const drawGlove = (gx, gy) => {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(gx, gy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    drawGlove(-18 + swing * 0.5, -24 - Math.abs(swing) * 0.25);
    drawGlove(18 - swing * 0.5, -24 + Math.abs(swing) * 0.25);

    // Expressive Cartoon Eyes!
    const eyeY = -31;
    if (blinking) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-7, eyeY); ctx.lineTo(-1, eyeY);
      ctx.moveTo(4, eyeY); ctx.lineTo(10, eyeY);
      ctx.stroke();
    } else {
      [-4, 7].forEach((ex) => {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 4.8, 5.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(ex + 1.4, eyeY + 0.4, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex + 2.2, eyeY - 1.2, 1.1, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Cheeky rosy blush & dynamic mouth (happy smile or O when jumping!)
    ctx.fillStyle = "rgba(251, 113, 133, 0.7)";
    ctx.beginPath();
    ctx.ellipse(-9, -25, 3, 1.8, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -25, 3, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!player.onGround) {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(2, -23, 3.2, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(2, -25, 5, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }

    // Cute tilted yellow cartoon safety cap on top of R!
    ctx.save();
    ctx.translate(0, -45);
    ctx.rotate(-0.14);
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.roundRect(-14, -2, 30, 5.5, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.034, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    if (ctx) {
      drawBackground();
      drawWorld();
    }
    requestAnimationFrame(loop);
  }

  /* =========================================================
     Input Binding (Keyboard + Touch)
     ========================================================= */
  function triggerJump() {
    ensureAudio();
    if (mode === "playing") {
      keys.jump = true;
      jumpBufferTimer = 0.12;
    }
  }

  function bindHoldButton(el, onDown, onUp) {
    if (!el) return;
    const active = new Set();
    const down = (e) => {
      if (e.cancelable) e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch {}
      const wasEmpty = active.size === 0;
      active.add(e.pointerId);
      if (wasEmpty) {
        el.classList.add("is-pressed");
        onDown();
      }
    };
    const release = (e) => {
      if (!active.has(e.pointerId)) return;
      active.delete(e.pointerId);
      if (active.size === 0) {
        el.classList.remove("is-pressed");
        onUp();
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("lostpointercapture", release);
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  function init() {
    applyLocale();
    loadLevel(0, false);

    document.getElementById("arcadeLangBtn")?.addEventListener("click", () => {
      lang = lang === "en" ? "ar" : "en";
      try { localStorage.setItem(LANG_KEY, lang); } catch {}
      applyLocale();
    });

    document.getElementById("arcadeMuteBtn")?.addEventListener("click", () => {
      muted = !muted;
      try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch {}
      applyLocale();
    });

    document.getElementById("overlayPrimaryBtn")?.addEventListener("click", () => {
      ensureAudio();
      if (mode === "title" || mode === "win" || mode === "gameover") {
        loadLevel(0, false);
        mode = "playing";
      } else if (mode === "paused") {
        mode = "playing";
      } else if (mode === "levelClear") {
        loadLevel(levelIdx + 1, true);
        mode = "playing";
      }
      showOverlay();
    });

    document.getElementById("overlaySecondaryBtn")?.addEventListener("click", () => {
      ensureAudio();
      loadLevel(0, false);
      mode = "playing";
      showOverlay();
    });

    document.getElementById("runnerPauseBtn")?.addEventListener("click", () => {
      if (mode === "playing") {
        mode = "paused";
        showOverlay();
      }
    });

    bindHoldButton(document.getElementById("touchLeft"), () => { ensureAudio(); keys.left = true; }, () => { keys.left = false; });
    bindHoldButton(document.getElementById("touchRight"), () => { ensureAudio(); keys.right = true; }, () => { keys.right = false; });
    bindHoldButton(document.getElementById("touchJump"), triggerJump, () => { keys.jump = false; });

    const isRunVisible = () => {
      const p = document.querySelector('[data-game-panel="run"]');
      return !p || !p.hidden;
    };

    window.rehafRunPause = () => {
      keys.left = false;
      keys.right = false;
      keys.jump = false;
      if (mode === "playing") {
        mode = "paused";
        showOverlay();
      }
    };

    document.addEventListener("keydown", (e) => {
      if (!isRunVisible()) return;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
      if ((e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") && !e.repeat) {
        if (mode === "playing") triggerJump();
      }
      if ((e.key === "p" || e.key === "P" || e.key === "Escape") && !e.repeat) {
        if (mode === "playing") { mode = "paused"; showOverlay(); }
        else if (mode === "paused") { mode = "playing"; showOverlay(); }
      }
    });
    document.addEventListener("keyup", (e) => {
      if (!isRunVisible()) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") keys.jump = false;
    });

    requestAnimationFrame(loop);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
