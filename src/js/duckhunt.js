/* =========================================================
   REHAF Hunt — Classic Duck Hunter with Laughing Dog
   Features:
   - 2 modes: 1 Duck & 2 Ducks
   - Iconic retro hunting dog: intro sniff & leap, trophy hold,
     and the hilarious bouncing LAUGHING DOG with "HEH! HEH!" SFX
   - 3 duck varieties (Emerald, Cobalt, Crimson Gold)
   - 3 shells per turn, 10-duck round tracker, pass quota & PERFECT bonus
   - Mouse crosshair & instant mobile tap shooting with generous hitbox
   - EN/AR bilingual UI + localStorage best score (rehaf_hunt_best_v1)
   ========================================================= */
(() => {
  "use strict";

  const W = 800;
  const H = 460;
  const GRASS_Y = 326;
  const BEST_KEY = "rehaf_hunt_best_v1";
  const DUCKS_PER_ROUND = 10;

  const I18N = {
    en: {
      pill: "HUNT",
      title: "REHAF Hunt",
      sub: "Aim, blast the flying ducks & try not to let the dog laugh at you!",
      score: "SCORE",
      round: "ROUND",
      shots: "SHOTS",
      best: "BEST",
      tabOne: "1 Duck",
      tabTwo: "2 Ducks",
      startTitle: "REHAF Hunt",
      startDesc: "Tap or click the ducks before they fly away! Miss and you'll hear the famous laughing dog!",
      startBtn: "Pull!",
      pausedTitle: "Paused",
      pausedDesc: "Take a breath — the ducks are waiting.",
      resumeBtn: "Resume",
      roundClear: (r, hit) => `Round ${r} Clear! (${hit}/10)`,
      roundClearDesc: "Nice shooting! Ready for faster ducks?",
      perfectDesc: "PERFECT 10/10! Bonus +3000 points!",
      nextRoundBtn: "Next Round",
      overTitle: "Game Over",
      overDesc: "Hehehe! The dog got the last laugh. Try again!",
      playAgain: "Hunt Again",
      flyAway: "FLY AWAY!",
      perfect: "PERFECT! +3000",
      noFair: "HEY! NO FAIR!",
      laughWords: ["HEH! HEH!", "HAHAHA!", "SNICKER!"],
      hint: "Desktop: Move mouse to aim & click · Mobile: Tap ducks directly!",
      cardTitle: "REHAF Hunt",
      cardDesc: "Duck hunter & laughing dog",
      passLbl: "PASS"
    },
    ar: {
      pill: "صيد",
      title: "صيد رَهَف",
      sub: "صوّب على البط الطائر ولا تدع الكلب يضحك عليك!",
      score: "النقاط",
      round: "الجولة",
      shots: "الطلقات",
      best: "الأفضل",
      tabOne: "بطة واحدة",
      tabTwo: "بطتان",
      startTitle: "صيد رَهَف",
      startDesc: "اضغط أو انقر على البط قبل أن يهرب! إذا أخطأت سيضحك عليك الكلب المشهور!",
      startBtn: "ابدأ الصيد!",
      pausedTitle: "إيقاف مؤقت",
      pausedDesc: "خذ نفساً — البط بانتظارك.",
      resumeBtn: "متابعة",
      roundClear: (r, hit) => `انتهت الجولة ${r}! (${hit}/10)`,
      roundClearDesc: "تصويب رائع! مستعد لبط أسرع؟",
      perfectDesc: "مثالي 10/10! مكافأة +3000 نقطة!",
      nextRoundBtn: "الجولة التالية",
      overTitle: "انتهت اللعبة",
      overDesc: "ههههه! الكلب ضحك أخيراً. حاول مجدداً!",
      playAgain: "العب مجدداً",
      flyAway: "طارت البطّة!",
      perfect: "مثالي! +3000",
      noFair: "لا تغش!",
      laughWords: ["هههه!", "هاهاها!", "هيهي!"],
      hint: "كمبيوتر: حرّك الفأرة وانقر · جوال: المس البط مباشرة!",
      cardTitle: "صيد رَهَف",
      cardDesc: "صيد البط والكلب الضاحك",
      passLbl: "النجاح"
    }
  };

  const DUCK_SPECIES = [
    { id: "emerald", pts: 500, head: "#065f46", headHi: "#10b981", body: "#78350f", wing: "#374151", wingHi: "#6b7280", spec: "#2563eb", spdMul: 1.0 },
    { id: "cobalt", pts: 1000, head: "#1e3a8a", headHi: "#3b82f6", body: "#334155", wing: "#1e293b", wingHi: "#475569", spec: "#38bdf8", spdMul: 1.18 },
    { id: "crimson", pts: 1500, head: "#991b1b", headHi: "#ef4444", body: "#92400e", wing: "#78350f", wingHi: "#f59e0b", spec: "#fde047", spdMul: 1.32 }
  ];

  // State
  let canvas = null;
  let ctx = null;
  let rafId = 0;
  let lastTs = 0;
  let worldTime = 0;

  let mode = "title"; // title | intro | playing | dogShow | roundClear | paused | gameOver
  let ducksPerTurn = 1;
  let round = 1;
  let score = 0;
  let best = loadBest();
  let shells = 3;
  let turnDucksHit = 0;
  let turnDucksTotal = 0;
  let turnMissedFlag = false;
  let turnTimer = 0;
  let maxTurnTime = 6.2;
  let flightResults = []; // Array of 'hit' | 'miss' | 'active' | 'pending'

  let ducks = [];
  let clouds = [];
  let feathers = [];
  let popups = [];
  let shotMarks = [];

  // Visual juice
  let flashTimer = 0;
  let shakeTimer = 0;
  let flyAwayTimer = 0;
  let dogPokeCooldown = 0;

  // Crosshair
  let aim = { x: W / 2, y: H * 0.44, active: false };

  // Dog actor
  let dog = {
    state: "peek", // hidden | sniff | alert | leap | hold | laugh | ducked
    x: 110,
    y: GRASS_Y + 60,
    targetX: 280,
    timer: 0,
    frame: 0,
    caughtCount: 0,
    caughtColors: [],
    laughIdx: 0,
    laughSfxTimer: 0,
    jumpT: 0,
    jumpStartX: 0
  };

  // Audio
  let audioCtx = null;

  function getLang() {
    return document.documentElement.lang === "ar" ? "ar" : "en";
  }

  function loadBest() {
    try {
      return Number(localStorage.getItem(BEST_KEY) || "0") || 0;
    } catch {
      return 0;
    }
  }

  function saveBest(val) {
    if (val > best) {
      best = val;
      try {
        localStorage.setItem(BEST_KEY, String(best));
      } catch {
        // ignore storage errors
      }
    }
  }

  function ensureAudio() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    return audioCtx;
  }

  function playTone(freq, dur, type = "square", vol = 0.08, delay = 0, slideTo = null) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playGunshot() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    // White noise burst
    const len = Math.floor(ac.sampleRate * 0.16);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2100, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.15);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    // Low punch
    playTone(150, 0.11, "triangle", 0.18, 0, 42);
  }

  function playQuack() {
    playTone(540, 0.09, "sawtooth", 0.045, 0, 390);
    playTone(460, 0.07, "sawtooth", 0.035, 0.07, 340);
  }

  function playDuckFall() {
    playTone(620, 0.36, "sine", 0.07, 0.08, 170);
  }

  function playThud() {
    playTone(110, 0.12, "triangle", 0.14, 0, 50);
  }

  function playDogBark() {
    playTone(420, 0.08, "square", 0.06, 0, 290);
    playTone(480, 0.09, "square", 0.06, 0.12, 330);
  }

  function playTrophy() {
    playTone(523, 0.1, "square", 0.055, 0);
    playTone(659, 0.1, "square", 0.055, 0.1);
    playTone(784, 0.18, "square", 0.06, 0.2);
  }

  // Cheeky mocking cartoon dog laugh ("heh-heh-heh-heh, haw-haw!")
  // Uses formant-filtered vocal bursts + breathy 'H' puffs + pitch smirks
  function playDogLaugh(short = false) {
    const ac = ensureAudio();
    if (!ac) return;
    const base = ac.currentTime;
    const pattern = short
      ? [
          { f1: 520, f2: 430, d: 0.085, g: 0.14 },
          { f1: 545, f2: 440, d: 0.085, g: 0.15 },
          { f1: 580, f2: 460, d: 0.09, g: 0.16 },
          { f1: 610, f2: 420, d: 0.13, g: 0.16 }
        ]
      : [
          { f1: 495, f2: 410, d: 0.085, g: 0.14 },
          { f1: 515, f2: 420, d: 0.085, g: 0.15 },
          { f1: 545, f2: 435, d: 0.085, g: 0.15 },
          { f1: 575, f2: 445, d: 0.09, g: 0.16 },
          { f1: 615, f2: 470, d: 0.085, g: 0.16 },
          { f1: 585, f2: 455, d: 0.085, g: 0.15 },
          { f1: 650, f2: 390, d: 0.14, g: 0.17 },
          { f1: 520, f2: 350, d: 0.15, g: 0.14 }
        ];

    // Pre-build a tiny breathy noise buffer for the "H-" consonant on each laugh syllable
    const puffLen = Math.floor(ac.sampleRate * 0.045);
    const puffBuf = ac.createBuffer(1, puffLen, ac.sampleRate);
    const pd = puffBuf.getChannelData(0);
    for (let i = 0; i < puffLen; i++) {
      pd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / puffLen, 1.5);
    }

    let t = 0;
    pattern.forEach((step, idx) => {
      const start = base + t;
      // Vocal sawtooth through dual vowel-formant bandpass ("eh / aw")
      const osc = ac.createOscillator();
      const osc2 = ac.createOscillator();
      osc.type = "sawtooth";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(step.f1, start);
      osc.frequency.exponentialRampToValueAtTime(step.f2, start + step.d);
      osc2.frequency.setValueAtTime(step.f1 * 0.5, start);
      osc2.frequency.exponentialRampToValueAtTime(step.f2 * 0.5, start + step.d);

      const fLow = ac.createBiquadFilter();
      fLow.type = "bandpass";
      fLow.frequency.setValueAtTime(idx % 2 === 0 ? 740 : 660, start);
      fLow.Q.setValueAtTime(2.6, start);

      const fHigh = ac.createBiquadFilter();
      fHigh.type = "bandpass";
      fHigh.frequency.setValueAtTime(1680, start);
      fHigh.Q.setValueAtTime(3.2, start);

      const vGain = ac.createGain();
      vGain.gain.setValueAtTime(0.0001, start);
      vGain.gain.linearRampToValueAtTime(step.g, start + 0.015);
      vGain.gain.exponentialRampToValueAtTime(0.0001, start + step.d);

      osc.connect(fLow);
      osc.connect(fHigh);
      osc2.connect(fLow);
      fLow.connect(vGain);
      fHigh.connect(vGain);
      vGain.connect(ac.destination);

      osc.start(start);
      osc2.start(start);
      osc.stop(start + step.d + 0.02);
      osc2.stop(start + step.d + 0.02);

      // Breathy "H-" puff
      const noise = ac.createBufferSource();
      noise.buffer = puffBuf;
      const nFilter = ac.createBiquadFilter();
      nFilter.type = "bandpass";
      nFilter.frequency.setValueAtTime(1400, start);
      nFilter.Q.setValueAtTime(1.4, start);
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.075, start);
      nGain.gain.exponentialRampToValueAtTime(0.001, start + 0.042);
      noise.connect(nFilter);
      nFilter.connect(nGain);
      nGain.connect(ac.destination);
      noise.start(start);

      t += step.d + (idx === 3 ? 0.055 : 0.028);
    });
  }

  function playNoFair() {
    playTone(780, 0.07, "square", 0.06, 0, 420);
    playTone(520, 0.1, "triangle", 0.07, 0.06, 220);
  }

  function playRoundClear() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => {
      playTone(f, i === 5 ? 0.34 : 0.1, "triangle", 0.075, i * 0.095);
    });
  }

  function playGameOver() {
    playTone(293.66, 0.24, "sawtooth", 0.055, 0.65);
    playTone(277.18, 0.24, "sawtooth", 0.055, 0.91);
    playTone(261.63, 0.24, "sawtooth", 0.055, 1.17);
    playTone(246.94, 0.6, "sawtooth", 0.06, 1.43, 212);
  }

  function getPassQuota(r) {
    return Math.min(9, 5 + r);
  }

  function getHitRadius(r) {
    // Difficulty comes primarily from faster ducks; keep touch hitbox fair
    return Math.max(36, 46 - (r - 1) * 2);
  }

  function initClouds() {
    clouds = [
      { x: 110, y: 74, s: 1.0, spd: 12 },
      { x: 430, y: 54, s: 1.25, spd: 9 },
      { x: 690, y: 92, s: 0.85, spd: 15 }
    ];
  }

  function spawnFeathers(x, y, c1, c2, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 60 + Math.random() * 145;
      feathers.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 40,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 8,
        c: i % 2 === 0 ? c1 : c2,
        life: 0.75 + Math.random() * 0.45,
        maxLife: 1.2
      });
    }
  }

  function addPop(x, y, text, color = "#fde047", big = false) {
    popups.push({ x, y, text, color, big, life: big ? 1.5 : 1.0, maxLife: big ? 1.5 : 1.0 });
  }

  function pickSpecies() {
    const roll = Math.random();
    const emeraldCut = Math.max(0.12, 0.68 - (round - 1) * 0.11);
    const cobaltCut = Math.max(0.45, 0.9 - (round - 1) * 0.07);
    if (roll < emeraldCut) return DUCK_SPECIES[0];
    if (roll < cobaltCut) return DUCK_SPECIES[1];
    return DUCK_SPECIES[2];
  }

  function spawnDuck(slotIndex) {
    const sp = pickSpecies();
    // Clear, noticeable speed ramp every round (capped so always playable)
    const roundBase = Math.min(520, 165 + (round - 1) * 55);
    const baseSpd = roundBase * sp.spdMul;
    const startX = 160 + Math.random() * (W - 320);
    const angle = -Math.PI * (0.2 + Math.random() * 0.6);
    const d = {
      slot: slotIndex,
      sp,
      x: startX,
      y: GRASS_Y - 12,
      vx: Math.cos(angle) * baseSpd,
      vy: Math.sin(angle) * baseSpd,
      speed: baseSpd,
      state: "fly", // fly | shock | fall | done | escaped
      wingPhase: Math.random() * Math.PI * 2,
      stateTimer: 0,
      turnTimer: Math.max(0.35, 0.95 - (round - 1) * 0.08) + Math.random() * 0.4,
      flyAway: false
    };
    if (Math.abs(d.vx) < baseSpd * 0.45) {
      d.vx = (Math.random() < 0.5 ? -1 : 1) * baseSpd * 0.55;
    }
    if (d.vy > -baseSpd * 0.4) d.vy = -baseSpd * 0.55;
    return d;
  }

  function spawnTitleDucks() {
    ducks = [spawnDuck(0), spawnDuck(1)];
    ducks.forEach((d, i) => {
      d.x = 200 + i * 320;
      d.y = 120 + i * 48;
      d.vx = (i === 0 ? 1 : -1) * 110;
      d.vy = -25;
    });
  }

  function startNewGame() {
    ensureAudio();
    round = 1;
    score = 0;
    startRound(true);
  }

  function startRound(withIntro = true) {
    flightResults = Array(DUCKS_PER_ROUND).fill("pending");
    shells = 3;
    ducks = [];
    feathers = [];
    popups = [];
    shotMarks = [];
    flyAwayTimer = 0;
    turnDucksHit = 0;
    turnDucksTotal = 0;
    maxTurnTime = Math.max(3.6, 6.6 - (round - 1) * 0.45);

    if (round >= 2) {
      const ar = getLang() === "ar";
      const msg =
        round === 2
          ? (ar ? `الجولة ${round} — أسرع!` : `ROUND ${round} — FASTER!`)
          : round === 3
          ? (ar ? `الجولة ${round} — مراوغة سريعة!` : `ROUND ${round} — ZIG-ZAG!`)
          : (ar ? `الجولة ${round} — بط توربو!` : `ROUND ${round} — TURBO DUCKS!`);
      addPop(W / 2, 138, msg, "#fde047", true);
    }

    if (withIntro) {
      mode = "intro";
      dog.state = "sniff";
      dog.x = 70;
      dog.y = GRASS_Y + 32;
      dog.timer = 0;
      dog.frame = 0;
      dog.sniffPause = 0;
      dog.sniffStopIdx = 0;
      dog.leapBehind = false;
      dog.dir = 1;
    } else {
      beginNextTurn();
    }
    updateHud();
    showOverlay();
  }

  function beginNextTurn() {
    const remaining = flightResults.filter((r) => r === "pending").length;
    if (remaining === 0) {
      finishRound();
      return;
    }
    const count = Math.min(ducksPerTurn, remaining);
    const pendingIdx = [];
    flightResults.forEach((r, idx) => {
      if (r === "pending" && pendingIdx.length < count) pendingIdx.push(idx);
    });
    pendingIdx.forEach((idx) => { flightResults[idx] = "active"; });

    ducks = pendingIdx.map((slot) => spawnDuck(slot));
    shells = 3;
    turnDucksHit = 0;
    turnDucksTotal = count;
    turnMissedFlag = false;
    turnTimer = 0;
    flyAwayTimer = 0;
    shotMarks = [];
    dog.state = "hidden";
    mode = "playing";
    playQuack();
    updateHud();
    showOverlay();
  }

  function finishRound() {
    const hits = flightResults.filter((r) => r === "hit").length;
    const quota = getPassQuota(round);
    if (hits === DUCKS_PER_ROUND) {
      score += 3000;
      saveBest(score);
      addPop(W / 2, 160, I18N[getLang()].perfect, "#fde047", true);
    }
    if (hits >= quota) {
      mode = "roundClear";
      playRoundClear();
    } else {
      mode = "gameOver";
      dog.state = "laugh";
      dog.x = W / 2;
      dog.y = GRASS_Y + 30;
      dog.timer = 0;
      dog.laughSfxTimer = 0.9;
      playDogLaugh(false);
      playGameOver();
    }
    updateHud();
    showOverlay();
  }

  function handleShot(tx, ty) {
    if (mode === "dogShow" && dog.state === "laugh" && dogPokeCooldown <= 0) {
      const dx = Math.abs(tx - dog.x);
      const dy = Math.abs(ty - (dog.y - 34));
      if (dx < 58 && dy < 66) {
        dog.state = "ducked";
        dog.timer = 0;
        dogPokeCooldown = 1.0;
        playNoFair();
        addPop(dog.x, GRASS_Y - 72, I18N[getLang()].noFair, "#fef08a", true);
      }
      return;
    }

    if (mode !== "playing") return;
    if (shells <= 0) return;

    shells -= 1;
    flashTimer = 0.09;
    shakeTimer = 0.14;
    playGunshot();
    shotMarks.push({ x: tx, y: ty, life: 0.45 });

    // Hit radius tightens smoothly as difficulty climbs (still fair on mobile!)
    const hitRadius = getHitRadius(round);
    let hitAny = false;

    for (const d of ducks) {
      if (d.state !== "fly") continue;
      const dist = Math.hypot(tx - d.x, ty - d.y);
      if (dist <= hitRadius) {
        d.state = "shock";
        d.stateTimer = 0.34;
        d.vx = 0;
        d.vy = 0;
        hitAny = true;
        turnDucksHit += 1;
        flightResults[d.slot] = "hit";
        score += d.sp.pts;
        saveBest(score);
        spawnFeathers(d.x, d.y, d.sp.headHi, d.sp.body, 16);
        addPop(d.x, d.y - 16, `+${d.sp.pts}`, d.sp.pts >= 1500 ? "#fde047" : "#ffffff");
        break; // Classic single-shell-one-duck (unless double hit within very tight overlap)
      }
    }

    // If zero shells remain and some ducks are still flying, trigger fly away
    if (!hitAny && shells <= 0) {
      const stillFlying = ducks.filter((d) => d.state === "fly");
      if (stillFlying.length > 0) {
        triggerFlyAway();
      }
    } else if (shells <= 0) {
      const stillFlying = ducks.filter((d) => d.state === "fly");
      if (stillFlying.length > 0) {
        triggerFlyAway();
      }
    }

    updateHud();
  }

  function triggerFlyAway() {
    if (flyAwayTimer > 0) return;
    flyAwayTimer = 1.6;
    turnMissedFlag = true;
    for (const d of ducks) {
      if (d.state === "fly") {
        d.flyAway = true;
        d.vy = -310;
        d.vx = d.vx * 0.45;
      }
    }
    addPop(W / 2, 130, I18N[getLang()].flyAway, "#fb7185", true);
    playQuack();
  }

  function triggerDogShow() {
    mode = "dogShow";
    dog.timer = 0;
    dog.leapBehind = true;
    dog.y = GRASS_Y + 52;
    const hitDucks = ducks.filter((d) => d.state === "done");
    if (hitDucks.length > 0) {
      const lastHit = hitDucks[hitDucks.length - 1];
      dog.x = Math.max(125, Math.min(W - 125, lastHit.x));
      dog.state = "hold";
      dog.caughtCount = hitDucks.length;
      dog.caughtColors = hitDucks.map((d) => d.sp);
      playTrophy();
    } else {
      dog.x = W / 2 + (Math.random() - 0.5) * 90;
      dog.state = "laugh";
      dog.laughIdx = Math.floor(Math.random() * I18N[getLang()].laughWords.length);
      dog.laughSfxTimer = 0.92;
      playDogLaugh(false);
    }
    updateHud();
  }

  function updateHud() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("huntScore", String(score));
    set("huntRound", String(round));
    set("huntShots", "●".repeat(shells) + "○".repeat(Math.max(0, 3 - shells)));
    set("huntBest", String(best));

    document.querySelectorAll("#huntTabs [data-hmode]").forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.getAttribute("data-hmode")) === ducksPerTurn);
    });
  }

  function showOverlay() {
    const d = I18N[getLang()];
    const ov = document.getElementById("huntOverlay");
    const title = document.getElementById("huntOvTitle");
    const desc = document.getElementById("huntOvDesc");
    const btn = document.getElementById("huntOvBtn");
    const pauseBtn = document.getElementById("huntPauseBtn");
    if (!ov) return;

    const show = mode === "title" || mode === "paused" || mode === "roundClear" || mode === "gameOver";
    ov.hidden = !show;
    if (pauseBtn) pauseBtn.hidden = show;
    if (!show) return;

    if (mode === "title") {
      if (title) title.textContent = d.startTitle;
      if (desc) desc.textContent = d.startDesc;
      if (btn) btn.textContent = d.startBtn;
    } else if (mode === "paused") {
      if (title) title.textContent = d.pausedTitle;
      if (desc) desc.textContent = d.pausedDesc;
      if (btn) btn.textContent = d.resumeBtn;
    } else if (mode === "roundClear") {
      const hits = flightResults.filter((r) => r === "hit").length;
      if (title) title.textContent = d.roundClear(round, hits);
      if (desc) desc.textContent = hits === DUCKS_PER_ROUND ? d.perfectDesc : d.roundClearDesc;
      if (btn) btn.textContent = d.nextRoundBtn;
    } else {
      if (title) title.textContent = `${d.overTitle} (${score})`;
      if (desc) desc.textContent = d.overDesc;
      if (btn) btn.textContent = d.playAgain;
    }
  }

  function update(dt) {
    worldTime += dt;
    if (flashTimer > 0) flashTimer = Math.max(0, flashTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (dogPokeCooldown > 0) dogPokeCooldown = Math.max(0, dogPokeCooldown - dt);
    if (flyAwayTimer > 0) flyAwayTimer = Math.max(0, flyAwayTimer - dt);

    clouds.forEach((c) => {
      c.x += c.spd * dt;
      if (c.x > W + 110) c.x = -110;
    });

    for (let i = feathers.length - 1; i >= 0; i--) {
      const f = feathers[i];
      f.life -= dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 210 * dt;
      f.vx *= 0.96;
      f.rot += f.vr * dt;
      if (f.life <= 0) feathers.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.life -= dt;
      p.y -= 28 * dt;
      if (p.life <= 0) popups.splice(i, 1);
    }

    for (let i = shotMarks.length - 1; i >= 0; i--) {
      shotMarks[i].life -= dt;
      if (shotMarks[i].life <= 0) shotMarks.splice(i, 1);
    }

    if (mode === "title") {
      ducks.forEach((d) => {
        d.wingPhase += dt * 13;
        d.x += d.vx * dt;
        d.y += Math.sin(worldTime * 2 + d.slot * 2) * 28 * dt;
        if (d.x < 50 || d.x > W - 50) d.vx *= -1;
      });
      // Classic photo-style dog trotting along the dirt path watching the ducks!
      dog.state = "sniff";
      dog.leapBehind = false;
      dog.dir = dog.dir || 1;
      dog.frame += dt * 8.5;
      dog.x += dog.dir * 68 * dt;
      if (dog.x > W - 130) dog.dir = -1;
      if (dog.x < 130) dog.dir = 1;
      dog.y = GRASS_Y + 32 - Math.abs(Math.sin(dog.frame)) * 4.5;
      return;
    }

    if (mode === "paused" || mode === "roundClear") return;

    if (mode === "gameOver") {
      dog.timer += dt;
      dog.frame += dt * 15;
      dog.y = GRASS_Y - 52 - Math.abs(Math.sin(dog.frame)) * 10;
      return;
    }

    if (mode === "intro") {
      dog.timer += dt;
      if (dog.state === "sniff") {
        // Two playful sniff stops along the dirt path before spotting the ducks!
        const stops = [185, 290];
        if (dog.sniffPause > 0) {
          dog.sniffPause -= dt;
          dog.frame += dt * 4;
          dog.y = GRASS_Y + 32;
        } else {
          dog.dir = 1;
          dog.frame += dt * 11;
          dog.x += 108 * dt;
          dog.y = GRASS_Y + 32 - Math.abs(Math.sin(dog.frame)) * 5.5;
          if (dog.sniffStopIdx < stops.length && dog.x >= stops[dog.sniffStopIdx]) {
            dog.sniffStopIdx += 1;
            dog.sniffPause = 0.42;
          }
          if (dog.x >= 355) {
            dog.state = "alert";
            dog.timer = 0;
            dog.y = GRASS_Y + 32;
            playDogBark();
          }
        }
      } else if (dog.state === "alert") {
        // Quick crouch before springing!
        dog.y = GRASS_Y + 32 + Math.min(1, dog.timer / 0.25) * 6;
        if (dog.timer >= 0.52) {
          dog.state = "leap";
          dog.jumpT = 0;
          dog.jumpStartX = dog.x;
          dog.leapBehind = false;
        }
      } else if (dog.state === "leap") {
        dog.jumpT += dt * 1.38;
        const t = Math.min(1, dog.jumpT);
        dog.x = dog.jumpStartX + t * 120;
        dog.y = GRASS_Y + 36 - Math.sin(t * Math.PI) * 138;
        // Dive BEHIND the swaying grass blades past the apex!
        dog.leapBehind = t > 0.52;
        if (t >= 1) {
          dog.leapBehind = true;
          beginNextTurn();
        }
      }
      return;
    }

    if (mode === "dogShow") {
      dog.timer += dt;
      dog.frame += dt * (dog.state === "laugh" ? 19 : 6);
      if (dog.state === "laugh" && dog.laughSfxTimer > 0) {
        dog.laughSfxTimer -= dt;
        if (dog.laughSfxTimer <= 0 && dog.timer < 1.35) {
          playDogLaugh(true);
        }
      }
      const peakY = GRASS_Y - 56;
      const startY = GRASS_Y + 52;
      if (dog.state === "ducked") {
        dog.y = Math.min(startY + 12, dog.y + 340 * dt);
        if (dog.timer >= 0.65) {
          beginNextTurn();
        }
        return;
      }
      if (dog.timer < 0.28) {
        // Smooth ease-out rise from behind the grass
        const p = dog.timer / 0.28;
        const ease = 1 - Math.pow(1 - p, 3);
        dog.y = startY + (peakY - startY) * ease;
      } else if (dog.timer < 1.72) {
        dog.y = peakY + (dog.state === "laugh" ? -Math.abs(Math.sin(dog.frame)) * 12 : Math.sin(dog.timer * 5) * 3);
      } else if (dog.timer < 2.08) {
        const p = (dog.timer - 1.72) / 0.36;
        const ease = p * p;
        dog.y = peakY + (startY + 12 - peakY) * ease;
      } else {
        beginNextTurn();
      }
      return;
    }

    // mode === "playing"
    turnTimer += dt;
    if (turnTimer >= maxTurnTime && flyAwayTimer <= 0) {
      const anyFlying = ducks.some((d) => d.state === "fly");
      if (anyFlying) triggerFlyAway();
    }

    let activeCount = 0;
    for (const d of ducks) {
      // Flap faster as duck speed increases each round!
      const flapMul = Math.min(1.9, d.speed / 165);
      d.wingPhase += dt * (d.flyAway ? 22 : 12 * flapMul);
      if (d.state === "fly") {
        activeCount += 1;
        if (d.flyAway) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          if (d.y < -60) {
            d.state = "escaped";
            flightResults[d.slot] = "miss";
          }
        } else {
          d.turnTimer -= dt;
          if (d.turnTimer <= 0) {
            const minInterval = Math.max(0.28, 0.78 - (round - 1) * 0.08);
            d.turnTimer = minInterval + Math.random() * Math.max(0.35, 0.85 - round * 0.07);
            const dashMul = round >= 3 && Math.random() < 0.4 ? 1.24 : 1.0;
            const ang = (Math.random() - 0.5) * Math.PI * 1.45;
            d.vx = Math.cos(ang) * d.speed * dashMul * (Math.random() < 0.5 ? -1 : 1);
            d.vy = Math.sin(ang) * d.speed * dashMul;
            if (Math.abs(d.vx) < 70) d.vx = (d.vx >= 0 ? 1 : -1) * (88 + round * 10);
            if (Math.abs(d.vy) < 46) d.vy = (Math.random() < 0.5 ? -1 : 1) * (72 + round * 8);
          }
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          if (d.x < 46) { d.x = 46; d.vx = Math.abs(d.vx); }
          if (d.x > W - 46) { d.x = W - 46; d.vx = -Math.abs(d.vx); }
          if (d.y < 44) { d.y = 44; d.vy = Math.abs(d.vy); }
          if (d.y > GRASS_Y - 38) { d.y = GRASS_Y - 38; d.vy = -Math.abs(d.vy); }
        }
      } else if (d.state === "shock") {
        activeCount += 1;
        d.stateTimer -= dt;
        if (d.stateTimer <= 0) {
          d.state = "fall";
          d.vy = 290;
          playDuckFall();
        }
      } else if (d.state === "fall") {
        activeCount += 1;
        d.y += d.vy * dt;
        d.vy += 180 * dt;
        if (d.y > GRASS_Y + 34) {
          d.state = "done";
          playThud();
        }
      }
    }

    if (activeCount === 0) {
      triggerDogShow();
    }
  }

  /* =========================================================
     Cartoon Rendering Helpers
     ========================================================= */
  function drawStarShape(x, y, spikes, outerR, innerR, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rot + (i * Math.PI) / spikes;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawSkyAndScenery() {
    const pal = (round - 1) % 3;
    const sky = ctx.createLinearGradient(0, 0, 0, GRASS_Y);
    if (flyAwayTimer > 0) {
      sky.addColorStop(0, "#fb7185");
      sky.addColorStop(0.55, "#fda4af");
      sky.addColorStop(1, "#ffe4e6");
    } else if (pal === 0) {
      sky.addColorStop(0, "#1d4ed8");
      sky.addColorStop(0.5, "#38bdf8");
      sky.addColorStop(1, "#dcfce7");
    } else if (pal === 1) {
      sky.addColorStop(0, "#c2410c");
      sky.addColorStop(0.5, "#fb923c");
      sky.addColorStop(1, "#fef08a");
    } else {
      sky.addColorStop(0, "#312e81");
      sky.addColorStop(0.55, "#6366f1");
      sky.addColorStop(1, "#fbcfe8");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GRASS_Y + 24);

    // Subtle halftone comic sunbeams in upper sky
    const sunX = 648;
    const sunY = pal === 1 ? 185 : 88;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(worldTime * 0.22);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.fillStyle = pal === 2 ? "rgba(255,255,255,0.06)" : "rgba(254,240,138,0.22)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-14, -76);
      ctx.lineTo(14, -76);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Smiling cartoon Sun / sleepy Moon
    ctx.save();
    ctx.translate(sunX, sunY);
    if (pal !== 2) {
      // Chunky rays
      drawStarShape(0, 0, 12, 46 + Math.sin(worldTime * 3) * 3, 33, worldTime * 0.25);
      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 3.5;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(0, 0, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute glossy cheek shine
      ctx.fillStyle = "#fb7185";
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(-14, 6, 5.5, 3.5, 0, 0, Math.PI * 2);
      ctx.ellipse(14, 6, 5.5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Smiling eyes (occasional cute blink)
      const blink = Math.sin(worldTime * 1.1) > 0.96;
      ctx.strokeStyle = "#78350f";
      ctx.fillStyle = "#78350f";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      if (blink) {
        ctx.beginPath();
        ctx.moveTo(-14, -4); ctx.lineTo(-6, -4);
        ctx.moveTo(6, -4); ctx.lineTo(14, -4);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-9, -4, 3.2, 0, Math.PI * 2);
        ctx.arc(9, -4, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-10, -5, 1.2, 0, Math.PI * 2);
        ctx.arc(8, -5, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 1, 9, 0.25, Math.PI - 0.25);
      ctx.stroke();
    } else {
      // Twinkling cartoon stars
      for (let i = 0; i < 10; i++) {
        const sx = (i * 87 + 45) % (W - 60);
        const sy = 26 + ((i * 53) % 120);
        const tw = 0.6 + 0.4 * Math.sin(worldTime * 4 + i * 1.7);
        drawStarShape(sx, sy, 4, 6 * tw, 2 * tw, i);
        ctx.fillStyle = "#fef08a";
        ctx.fill();
      }
      ctx.fillStyle = "#fef9c3";
      ctx.strokeStyle = "#312e81";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#312e81";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(-9, -3, 5, Math.PI, 0);
      ctx.arc(9, -3, 5, Math.PI, 0);
      ctx.moveTo(-6, 9);
      ctx.quadraticCurveTo(0, 15, 6, 9);
      ctx.stroke();
    }
    ctx.restore();

    // Puffy marshmallow cartoon clouds with thick ink outlines
    clouds.forEach((c) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.s, c.s);
      const drawCloudPath = () => {
        ctx.beginPath();
        ctx.moveTo(-20, 14);
        ctx.arc(-10, 2, 18, Math.PI * 0.7, Math.PI * 1.75);
        ctx.arc(14, -12, 23, Math.PI * 0.95, Math.PI * 1.95);
        ctx.arc(38, -2, 19, Math.PI * 1.2, Math.PI * 0.35);
        ctx.arc(46, 8, 12, Math.PI * 1.5, Math.PI * 0.5);
        ctx.lineTo(-20, 14);
        ctx.closePath();
      };
      ctx.fillStyle = pal === 1 ? "#fed7aa" : "#e0f2fe";
      drawCloudPath();
      ctx.lineWidth = 4;
      ctx.strokeStyle = pal === 2 ? "#312e81" : "#1e3a8a";
      ctx.stroke();
      ctx.fill();
      // White fluffy top puff
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(16, -8, 42, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
    });

    // Distant bouncy rolling hills with comic outlines
    ctx.fillStyle = pal === 1 ? "#84cc16" : "#4ade80";
    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-10, GRASS_Y + 6);
    ctx.quadraticCurveTo(175, 212, 375, 282);
    ctx.quadraticCurveTo(585, 198, W + 10, 276);
    ctx.lineTo(W + 10, GRASS_Y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute white cartoon picket fence along back ridge
    ctx.fillStyle = "#fefce8";
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 2.5;
    // Horizontal rails
    ctx.fillRect(195, GRASS_Y - 38, 250, 7);
    ctx.strokeRect(195, GRASS_Y - 38, 250, 7);
    ctx.fillRect(195, GRASS_Y - 22, 250, 7);
    ctx.strokeRect(195, GRASS_Y - 22, 250, 7);
    for (let fx = 200; fx <= 430; fx += 23) {
      ctx.beginPath();
      ctx.moveTo(fx, GRASS_Y + 4);
      ctx.lineTo(fx, GRASS_Y - 46);
      ctx.lineTo(fx + 6, GRASS_Y - 54);
      ctx.lineTo(fx + 12, GRASS_Y - 46);
      ctx.lineTo(fx + 12, GRASS_Y + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Mid-tone meadow band
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(0, GRASS_Y - 12, W, 30);

    // Chunky Storybook Oak Tree on left
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // Trunk
    ctx.fillStyle = "#92400e";
    ctx.strokeStyle = "#3b1d0c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(74, GRASS_Y + 12);
    ctx.quadraticCurveTo(88, 270, 86, 206);
    ctx.lineTo(124, 206);
    ctx.quadraticCurveTo(122, 270, 140, GRASS_Y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bark highlight stripe
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(100, 224);
    ctx.quadraticCurveTo(96, 265, 92, 304);
    ctx.stroke();

    // Branches
    ctx.strokeStyle = "#3b1d0c";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(104, 232); ctx.lineTo(62, 204);
    ctx.moveTo(108, 220); ctx.lineTo(154, 198);
    ctx.stroke();
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Cute hanging birdhouse!
    const swing = Math.sin(worldTime * 2.2) * 0.08;
    ctx.save();
    ctx.translate(152, 204);
    ctx.rotate(swing);
    ctx.strokeStyle = "#3b1d0c";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-11, 16, 22, 20);
    ctx.strokeRect(-11, 16, 22, 20);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(-15, 18); ctx.lineTo(0, 6); ctx.lineTo(15, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#3b1d0c";
    ctx.beginPath();
    ctx.arc(0, 25, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Tree knot-hole with blinking sneaky eyes!
    ctx.fillStyle = "#3b1d0c";
    ctx.beginPath();
    ctx.ellipse(106, 268, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    if (Math.sin(worldTime * 0.85) > -0.2) {
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(102, 267, 2.5, 0, Math.PI * 2);
      ctx.arc(110, 267, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thick-outlined bubbly canopy
    const puffs = [[104, 150, 56], [56, 178, 39], [152, 174, 41], [78, 118, 36], [134, 120, 38]];
    ctx.fillStyle = "#3b1d0c";
    puffs.forEach(([px, py, pr]) => {
      ctx.beginPath();
      ctx.arc(px, py, pr + 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#16a34a";
    puffs.forEach(([px, py, pr]) => {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#4ade80";
    puffs.forEach(([px, py, pr]) => {
      ctx.beginPath();
      ctx.arc(px - 6, py - 8, pr * 0.62, 0, Math.PI * 2);
      ctx.fill();
    });
    // Tiny red apples in the oak tree!
    [[74, 154], [128, 162], [102, 116]].forEach(([ax, ay]) => {
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = "#3b1d0c";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ax, ay, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ax - 2.5, ay - 2.5, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Chunky cartoon bush on right
    const bush = [[692, 294, 31], [728, 282, 36], [764, 296, 28]];
    ctx.fillStyle = "#14532d";
    bush.forEach(([bx, by, br]) => {
      ctx.beginPath();
      ctx.arc(bx, by, br + 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#22c55e";
    bush.forEach(([bx, by, br]) => {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#86efac";
    bush.forEach(([bx, by, br]) => {
      ctx.beginPath();
      ctx.arc(bx - 5, by - 8, br * 0.45, 0, Math.PI * 2);
      ctx.fill();
    });
    // Pink berries on bush
    [[705, 286], [734, 272], [755, 290]].forEach(([bx, by]) => {
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawDuck(d) {
    ctx.save();
    ctx.translate(d.x, d.y);

    // Subtle speed puff while zipping across!
    if (d.state === "fly" && !d.flyAway) {
      const dir = d.vx >= 0 ? -1 : 1;
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      const off = (worldTime * 90) % 18;
      ctx.beginPath();
      ctx.arc(dir * (30 + off), 6, 4.5, 0, Math.PI * 2);
      ctx.arc(dir * (42 + off), 1, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Comic "POW!" starburst behind shocked duck!
    if (d.state === "shock") {
      drawStarShape(0, 0, 10, 56, 30, worldTime * 14);
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#b91c1c";
      ctx.lineWidth = 4;
      ctx.fill();
      ctx.stroke();

      drawStarShape(0, 0, 10, 38, 22, -worldTime * 10);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    }

    if (d.state === "shock") {
      ctx.rotate(Math.sin(worldTime * 48) * 0.24);
      ctx.scale(1.18, 1.18);
    } else if (d.state === "fall") {
      ctx.rotate(Math.PI * 0.5 + Math.sin(worldTime * 24) * 0.35);
    } else {
      // Bouncy cartoon squash-and-stretch while flapping!
      const bob = Math.sin(d.wingPhase) * 0.06;
      if (d.vx < 0) ctx.scale(-1 - bob, 1 + bob);
      else ctx.scale(1 + bob, 1 - bob);
    }

    const sp = d.sp;
    const flap = Math.sin(d.wingPhase);
    ctx.strokeStyle = "#1f2937";
    ctx.lineWidth = 3.5;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Cute dangling orange webbed feet kicking!
    const kick = Math.sin(d.wingPhase * 1.3) * 5;
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.ellipse(-14, 17 + kick * 0.4, 8, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Back wing
    ctx.fillStyle = sp.wing;
    ctx.beginPath();
    ctx.ellipse(-6, -10 + flap * 14, 19, 9.5, -0.5 + flap * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Plump curly tail
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-17, -2);
    ctx.quadraticCurveTo(-34, -14, -30, 0);
    ctx.quadraticCurveTo(-37, 8, -19, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chubby body
    ctx.fillStyle = sp.body;
    ctx.beginPath();
    ctx.ellipse(0, 4, 23, 15, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream belly highlight
    ctx.fillStyle = "#fef3c7";
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(3, 10, 14, 6, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Bright white collar
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(13, -3, 9, 0.15, 2.55);
    ctx.stroke();

    // Head tuft (adorable cartoon hair curl!)
    ctx.fillStyle = sp.head;
    ctx.strokeStyle = "#1f2937";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(10, -21);
    ctx.quadraticCurveTo(6, -34, 16, -26);
    ctx.quadraticCurveTo(18, -33, 21, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Big round cartoon head
    ctx.fillStyle = sp.head;
    ctx.beginPath();
    ctx.arc(16, -10, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glossy head bubble shine
    ctx.fillStyle = sp.headHi;
    ctx.beginPath();
    ctx.ellipse(14, -16, 7, 4, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Chunky cartoon bill (opens screaming when shocked!)
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    if (d.state === "shock" || d.state === "fall") {
      ctx.moveTo(26, -13); ctx.lineTo(42, -16); ctx.lineTo(28, -6);
      ctx.lineTo(41, 0); ctx.lineTo(25, -1);
    } else {
      ctx.moveTo(25, -12);
      ctx.quadraticCurveTo(43, -10, 41, -4);
      ctx.quadraticCurveTo(36, 0, 25, -2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rosy cartoon cheek
    ctx.fillStyle = "#fb7185";
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(22, -4, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // HUGE expressive cartoon eye
    if (d.state === "shock") {
      // Popped-out googly shock eyes!
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(20, -13, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(22, -13, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.state === "fall") {
      // Dizzy X eye
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(19, -12, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#b91c1c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(15, -16); ctx.lineTo(23, -8);
      ctx.moveTo(23, -16); ctx.lineTo(15, -8);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(19, -12, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(21, -12, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(22, -13.5, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Front wing with bright comic stripe
    ctx.strokeStyle = "#1f2937";
    ctx.lineWidth = 3.5;
    ctx.fillStyle = sp.wingHi;
    ctx.beginPath();
    ctx.ellipse(-3, 4 - flap * 16, 18.5, 9.5, 0.25 - flap * 0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = sp.spec;
    ctx.beginPath();
    ctx.ellipse(-6, 4 - flap * 16, 7.5, 4, 0.25 - flap * 0.58, 0, Math.PI * 2);
    ctx.fill();

    // Spinning dizzy stars on falling ducks!
    if (d.state === "fall") {
      for (let i = 0; i < 3; i++) {
        const a = worldTime * 11 + i * ((Math.PI * 2) / 3);
        drawStarShape(16 + Math.cos(a) * 16, -30 + Math.sin(a) * 6, 5, 6.5, 2.8, a);
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawDogActor() {
    if (dog.state === "hidden") return;
    ctx.save();
    ctx.translate(dog.x, dog.y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Classic iconic hunting dog palette from reference photos!
    const outline = "#1a0d05";
    const fur = "#d45314";       // rich russet orange-brown coat
    const furHi = "#ea6d24";     // warm cartoon highlight
    const furShade = "#a33a0b";
    const snoutWhite = "#ffffff"; // bright pure-white freckled cheeks!
    const earBlack = "#141414";   // jet-black boomerang ears & eyebrows!

    // Helper: draw the iconic pure-white puffy freckled double-cheek snout
    const drawClassicMuzzle = (mx, my, scale = 1, openLaugh = false, openTrophy = false) => {
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(scale, scale);

      if (openTrophy || openLaugh) {
        // Huge open happy/mocking jaw behind the white cheeks
        ctx.fillStyle = "#5c0b0b";
        ctx.strokeStyle = outline;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(-17, 2, 34, openTrophy ? 26 : 19, [4, 4, 15, 15]);
        ctx.fill();
        ctx.stroke();

        // Pink cartoon tongue
        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.ellipse(0, openTrophy ? 21 : 16 + Math.abs(Math.sin(dog.frame * 1.5)) * 2, 9.5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Puffy double white cheeks (heart/cloud shape just like classic Duck Hunt!)
      ctx.fillStyle = snoutWhite;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(-11, 2, 13.5, 0, Math.PI * 2);
      ctx.arc(11, 2, 13.5, 0, Math.PI * 2);
      ctx.ellipse(0, -1, 15, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Clean white interior merge over overlapping circles
      ctx.fillStyle = snoutWhite;
      ctx.beginPath();
      ctx.arc(-11, 2, 11.4, 0, Math.PI * 2);
      ctx.arc(11, 2, 11.4, 0, Math.PI * 2);
      ctx.ellipse(0, -1, 13, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute black whisker freckle dots (3 per side!)
      ctx.fillStyle = "#111827";
      [[-15, 2], [-10, 6], [-18, 7], [15, 2], [10, 6], [18, 7]].forEach(([fx, fy]) => {
        ctx.beginPath();
        ctx.arc(fx, fy, 1.9, 0, Math.PI * 2);
        ctx.fill();
      });

      // Glossy big rounded black button nose
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.ellipse(0, -7, 8.8, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-3, -9, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    // Helper: draw the iconic jet-black boomerang floppy ear sticking out & up!
    const drawBoomerangEar = (ex, ey, side, flapAng = 0) => {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(side, 1);
      ctx.rotate(flapAng);
      ctx.fillStyle = earBlack;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(18, -14, 31, -4);
      ctx.quadraticCurveTo(38, 6, 30, 15);
      ctx.quadraticCurveTo(22, 17, 20, 8);
      ctx.quadraticCurveTo(14, 1, 2, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle glossy sheen on black ear
      ctx.strokeStyle = "#4b5563";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(10, -5);
      ctx.quadraticCurveTo(21, -7, 26, -1);
      ctx.stroke();
      ctx.restore();
    };

    // Helper: classic tall side-by-side white oval cartoon eyes touching!
    const drawClassicEyes = (squint = false) => {
      if (squint) {
        // Squeezed mocking laugh squints + thick angled black eyebrows!
        ctx.strokeStyle = earBlack;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        // Thick mischievous eyebrows bouncing
        ctx.beginPath();
        ctx.moveTo(-20, -39); ctx.lineTo(-5, -34);
        ctx.moveTo(20, -39); ctx.lineTo(5, -34);
        ctx.stroke();
        // Squeezed curved laugh eyes (^ ^ / > <)
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-16, -24); ctx.quadraticCurveTo(-9, -31, -3, -24);
        ctx.moveTo(3, -24); ctx.quadraticCurveTo(9, -31, 16, -24);
        ctx.stroke();
      } else {
        // Thick black raised eyebrows
        ctx.fillStyle = earBlack;
        ctx.beginPath();
        ctx.roundRect(-18, -42, 13, 5, 2.5);
        ctx.roundRect(5, -42, 13, 5, 2.5);
        ctx.fill();
        // Iconic tall touching white ovals!
        [-8.5, 8.5].forEach((ex, i) => {
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = outline;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(ex, -25, 8.5, 11.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Big dark pupils
          ctx.fillStyle = "#111827";
          ctx.beginPath();
          ctx.ellipse(ex + (dog.state === "peek" ? 1.5 : i === 0 ? 2 : -2), -24, 3.6, 5.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex - 1, -27, 1.6, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    };

    // Helper: draw a dangling caught duck held by the neck (like photo #2!)
    const drawHeldDuck = (sp, x, y, tilt = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      // Hanging neck + green/blue/red head
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.8;
      ctx.fillRect(-4, 0, 8, 14);
      ctx.fillStyle = sp.head;
      ctx.beginPath();
      ctx.arc(0, -2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Orange bill
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(8, -5); ctx.lineTo(19, -2); ctx.lineTo(8, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Dangling body + tail
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.ellipse(0, 26, 13, 18, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(2, 26, 6, 12, 0.15, 0, Math.PI * 2);
      ctx.fill();
      // Little dangling wing & feet
      ctx.fillStyle = sp.wingHi;
      ctx.beginPath();
      ctx.ellipse(-9, 28, 7, 13, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(-4, 46, 4.5, 0, Math.PI * 2);
      ctx.arc(5, 45, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sparkle!
      drawStarShape(-18, -8, 4, 7 + Math.sin(worldTime * 11) * 2, 2.5, 0);
      ctx.fillStyle = "#fef08a";
      ctx.fill();
      ctx.restore();
    };

    /* ----------- POSE 1: LEAP INTO GRASS (Photo #1!) ----------- */
    if (dog.state === "leap") {
      ctx.rotate(-0.18 + dog.jumpT * 0.42);
      // Upraised russet tail
      ctx.save();
      ctx.translate(-34, -8);
      ctx.rotate(-0.75 + Math.sin(worldTime * 22) * 0.15);
      ctx.fillStyle = fur;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(-12, 0, 17, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Hind legs kicked far back
      ctx.fillStyle = furShade;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-34, 4, 15, 28, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.roundRect(-18, 8, 15, 27, 7);
      ctx.fill();
      ctx.stroke();

      // Round leaping back body
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.ellipse(0, -4, 30, 22, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = furHi;
      ctx.beginPath();
      ctx.ellipse(-4, -12, 16, 8, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Reaching front paws!
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.ellipse(26, -12, 13, 8, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head turned slightly right showing white cheek
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.arc(16, -24, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = snoutWhite;
      ctx.beginPath();
      ctx.ellipse(30, -19, 8, 11, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Classic jet-black flying ears shooting straight up!
      drawBoomerangEar(2, -36, -1, 0.85);
      drawBoomerangEar(24, -36, 1, -0.65);

      ctx.restore();
      return;
    }

    /* ----------- POSE 2: CLASSIC PANTING STALK / SNIFF & ALERT (images_92d6bb67.png!) ----------- */
    if (dog.state === "sniff" || dog.state === "alert") {
      if (dog.dir < 0) ctx.scale(-1, 1);
      const isSniffing = dog.state === "sniff" && dog.sniffPause > 0;
      const stride = dog.state === "sniff" && !isSniffing ? Math.sin(dog.frame) : 0;
      const tailWag = Math.sin(worldTime * (isSniffing ? 26 : 16)) * 0.22;

      // Ground contact shadow on the dirt path
      ctx.fillStyle = "rgba(38, 16, 4, 0.35)";
      ctx.beginPath();
      ctx.ellipse(2, 24, 42, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Straight upright russet tail (just like the photo!)
      ctx.save();
      ctx.translate(-30, -14);
      ctx.rotate(-0.08 + tailWag);
      ctx.fillStyle = fur;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(-4.5, -36, 9, 36, 4.5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Bent hind legs (back pair slightly darker for depth)
      const drawLeg = (lx, ly, ang, col) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(-6.5, 0, 13, 27, 6);
        ctx.fill();
        ctx.stroke();
        // Cute paw resting on dirt
        ctx.beginPath();
        ctx.ellipse(4, 25, 9, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      drawLeg(-28, -4, -0.35 - stride * 0.35, furShade);
      drawLeg(14, -4, 0.22 + stride * 0.35, furShade);

      // Sleek leaning stalking torso (matches the photo silhouette!)
      ctx.fillStyle = fur;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-32, -14);
      ctx.quadraticCurveTo(-8, -22, 18, -16);
      ctx.quadraticCurveTo(32, -8, 28, 6);
      ctx.quadraticCurveTo(2, 12, -26, 8);
      ctx.quadraticCurveTo(-36, 2, -32, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Foreground paws
      drawLeg(-16, -2, -0.18 + stride * 0.38, fur);
      drawLeg(22, -2, 0.38 - stride * 0.38, fur);

      // Classic dark brown/black collar band
      ctx.strokeStyle = outline;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(16, -20);
      ctx.lineTo(28, -6);
      ctx.stroke();

      // Expressive head (tilts down when sniffing, looks UP happily when trotting/alert!)
      const headY = isSniffing ? -14 : dog.state === "alert" ? -34 : -26;
      const headTilt = isSniffing ? 0.34 : dog.state === "alert" ? -0.18 : -0.05;
      ctx.save();
      ctx.translate(31, headY);
      ctx.rotate(headTilt);

      // Iconic back black-tipped ear raised UP!
      ctx.save();
      ctx.translate(-8, -14);
      ctx.rotate(-0.18 + (dog.state === "alert" ? -0.18 : 0));
      ctx.fillStyle = earBlack;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -13, 7, 17, -0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Open happy panting jaw + hanging tongue (exactly like the photo!)
      if (!isSniffing) {
        ctx.fillStyle = "#450a0a";
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(4, 1);
        ctx.lineTo(24, 1);
        ctx.quadraticCurveTo(22, 22, 7, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Dangling happy tongue!
        const tongueBob = Math.sin(worldTime * 14) * 1.6;
        ctx.fillStyle = "#fb7185";
        ctx.strokeStyle = "#881337";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(13, 18 + tongueBob, 5.5, 9.5, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Russet cranium
      ctx.fillStyle = fur;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, -4, 16, 17, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pure-white puffy freckled snout!
      ctx.fillStyle = snoutWhite;
      ctx.beginPath();
      ctx.ellipse(17, 0, 14, 10.5, 0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#111827";
      [[12, 1], [18, 4], [22, 0]].forEach(([fx, fy]) => {
        ctx.beginPath();
        ctx.arc(fx, fy, 1.7, 0, Math.PI * 2);
        ctx.fill();
      });
      // Glossy black nose
      ctx.beginPath();
      ctx.ellipse(29, -2, 5.8, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sniff puff rings when paused sniffing
      if (isSniffing) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(38, 6 + Math.sin(worldTime * 18) * 3, 5, 0, Math.PI * 1.4);
        ctx.stroke();
      }

      // Front iconic ear (orange base + jet-black floppy rounded tip pointing UP-forward!)
      ctx.save();
      ctx.translate(-12, -12);
      ctx.rotate(dog.state === "alert" ? -0.08 : 0.2);
      ctx.fillStyle = fur;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.quadraticCurveTo(-12, -16, -2, -26);
      ctx.quadraticCurveTo(9, -26, 6, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = earBlack;
      ctx.beginPath();
      ctx.ellipse(0, -22, 7.5, 6.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Thick black eyebrow + tall white cartoon eye gazing UP at ducks!
      ctx.fillStyle = earBlack;
      ctx.beginPath();
      ctx.roundRect(1, -21, 12, 4.2, 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(7, -8, 6.2, dog.state === "alert" ? 9.5 : 8.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(9.5, -10.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (dog.state === "alert") {
        drawStarShape(58, -76, 8, 30, 17, worldTime * 4);
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#b91c1c";
        ctx.lineWidth = 3.5;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#b91c1c";
        ctx.font = "900 32px Fredoka, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", 58, -65);
      }

      ctx.restore();
      return;
    }

    /* ----------- POSE 3: TROPHY HOLD (Photo #2!) ----------- */
    if (dog.state === "hold") {
      // Arms raised high holding dangling duck(s)!
      const count = dog.caughtColors.length;
      if (count >= 1) {
        // Right arm raised high holding duck #1
        ctx.fillStyle = fur;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(28, 18);
        ctx.lineTo(54, -18);
        ctx.lineTo(42, -26);
        ctx.lineTo(20, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawHeldDuck(dog.caughtColors[0], 54, -18, 0.1 + Math.sin(worldTime * 8) * 0.06);
      }
      if (count >= 2) {
        // Left arm raised high holding duck #2!
        ctx.fillStyle = fur;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-28, 18);
        ctx.lineTo(-54, -18);
        ctx.lineTo(-42, -26);
        ctx.lineTo(-20, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawHeldDuck(dog.caughtColors[1], -54, -18, -0.1 - Math.sin(worldTime * 8) * 0.06);
      } else {
        // Other relaxed arm resting down at side
        ctx.fillStyle = fur;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-48, 16, 18, 52, 9);
        ctx.fill();
        ctx.stroke();
      }

      // Broad russet shoulders/torso
      ctx.fillStyle = fur;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-34, 8, 68, 72, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = furHi;
      ctx.beginPath();
      ctx.ellipse(-14, 34, 9, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Jet-black boomerang ears out to sides!
      drawBoomerangEar(-26, -34, -1, -0.12);
      drawBoomerangEar(26, -34, 1, -0.12);

      // Russet cartoon head
      ctx.fillStyle = fur;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-27, -50, 54, 62, 24);
      ctx.fill();
      ctx.stroke();

      drawClassicEyes(false);
      drawClassicMuzzle(0, -10, 1.04, false, true);
      ctx.restore();
      return;
    }

    /* ----------- POSE 4: THE ICONIC LAUGHING DOG (Photo #3!) ----------- */
    if (dog.state === "laugh") {
      // Hilarious mocking bounce & shoulder squash!
      const sq = Math.sin(dog.frame * 1.6) * 0.085;
      ctx.scale(1 + sq, 1 - sq);
      ctx.rotate(Math.sin(dog.frame * 0.85) * 0.065);

      // Broad hunched russet shoulders
      ctx.fillStyle = fur;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-42, 4, 84, 76, 30);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = furShade;
      ctx.beginPath();
      ctx.ellipse(-30, 38, 9, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(30, 38, 9, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wildly bouncing jet-black boomerang ears!
      const earFlap = Math.sin(dog.frame * 1.8) * 0.35;
      drawBoomerangEar(-25, -34, -1, -0.18 + earFlap);
      drawBoomerangEar(25, -34, 1, -0.18 + earFlap);

      // Head
      ctx.fillStyle = fur;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-27, -50, 54, 62, 24);
      ctx.fill();
      ctx.stroke();

      // Rosy mocking cheeks + squinted laughing eyes + black brows
      ctx.fillStyle = "#fb7185";
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.ellipse(-20, -16, 6.5, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(20, -16, 6.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      drawClassicEyes(true);

      // Flying cartoon laugh tears!
      const tearT = (dog.frame * 0.28) % 1;
      [-1, 1].forEach((side) => {
        const tx = side * (22 + tearT * 26);
        const ty = -26 - Math.sin(tearT * Math.PI) * 18 + tearT * 9;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(side * 0.72);
        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = "#0369a1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.quadraticCurveTo(6.5, 2, 0, 6);
        ctx.quadraticCurveTo(-6.5, 2, 0, -7);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      drawClassicMuzzle(0, -10, 1.08, true, false);

      // BOTH iconic curled arms & paws clamped up RIGHT OVER his mouth snickering (Photo #3!)
      const pawBob = Math.sin(dog.frame * 1.9) * 4;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.fillStyle = fur;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(side * 40, 28);
        ctx.quadraticCurveTo(side * 48, 8, side * 22, 6 + pawBob);
        ctx.lineTo(side * 16, 22 + pawBob);
        ctx.quadraticCurveTo(side * 34, 24, side * 32, 36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Puffy shaking russet paw covering mouth!
        ctx.fillStyle = furHi;
        ctx.beginPath();
        ctx.ellipse(side * 13, 12 + pawBob, 11, 8.5, side * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Spiky comic mocking laugh bubble!
      const word = I18N[getLang()].laughWords[dog.laughIdx % 3];
      const bx = 72;
      const by = -66 - Math.abs(Math.sin(dog.frame * 1.25)) * 7;
      ctx.save();
      ctx.translate(bx, by);
      drawStarShape(0, 0, 11, 56, 39, Math.sin(dog.frame * 0.5) * 0.08);
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = "#b91c1c";
      ctx.lineWidth = 3.5;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#991b1b";
      ctx.font = "900 14px Fredoka, Zain, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(word, 0, 5);
      ctx.restore();

      ctx.restore();
      return;
    }

    /* ----------- POSE 5: TITLE PEEK / DUCKED ----------- */
    ctx.fillStyle = fur;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-36, 8, 72, 66, 26);
    ctx.fill();
    ctx.stroke();

    drawBoomerangEar(-26, -34, -1, Math.sin(worldTime * 3.5) * 0.08);
    drawBoomerangEar(26, -34, 1, Math.sin(worldTime * 3.5) * 0.08);

    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.roundRect(-27, -50, 54, 62, 24);
    ctx.fill();
    ctx.stroke();

    drawClassicEyes(false);
    drawClassicMuzzle(0, -10, 1.0, false, false);
    ctx.restore();
  }

  function drawForegroundGrassAndHUD() {
    // Plump swaying cartoon grass tufts with thick outlines!
    for (let x = -14; x < W + 24; x += 26) {
      const sway = Math.sin(worldTime * 2.4 + x * 0.05) * 4.5;
      const gh = 44 + ((x * 19) % 20);
      ctx.fillStyle = x % 52 === 0 ? "#4ade80" : "#22c55e";
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, GRASS_Y + 46);
      ctx.quadraticCurveTo(x + 8, GRASS_Y + 34 - gh * 0.5, x + 14 + sway, GRASS_Y + 46 - gh);
      ctx.quadraticCurveTo(x + 22, GRASS_Y + 36 - gh * 0.5, x + 30, GRASS_Y + 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Little bobbing cartoon daisies tucked in the grass!
    const daisyXs = [68, 192, 344, 512, 650, 742];
    const daisyColors = ["#fb7185", "#fde047", "#ffffff", "#f472b6", "#fde047", "#fb7185"];
    daisyXs.forEach((dx, i) => {
      const sway = Math.sin(worldTime * 2.4 + i) * 3;
      const dy = GRASS_Y + 12 + (i % 2) * 8;
      ctx.save();
      ctx.translate(dx + sway, dy);
      ctx.fillStyle = daisyColors[i];
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 2;
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5 + worldTime * 0.3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 6, Math.sin(a) * 6, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Warm cartoon soil bar
    const dirt = ctx.createLinearGradient(0, GRASS_Y + 34, 0, H);
    dirt.addColorStop(0, "#92400e");
    dirt.addColorStop(1, "#451a03");
    ctx.fillStyle = dirt;
    ctx.fillRect(0, GRASS_Y + 34, W, H - (GRASS_Y + 34));

    // Rounded thick-outlined grass trim
    ctx.fillStyle = "#16a34a";
    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 3.5;
    ctx.fillRect(-4, GRASS_Y + 29, W + 8, 12);
    ctx.strokeRect(-4, GRASS_Y + 29, W + 8, 12);

    // Glossy chunky cartoon HUD plaques
    const drawPlaque = (x, y, w, h, border) => {
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = border;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 14);
      ctx.fill();
      ctx.stroke();
      // Glossy top shine strip
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath();
      ctx.roundRect(x + 5, y + 4, w - 10, 14, 7);
      ctx.fill();
    };

    // Classic R=1 round indicator badge tucked right above SHOT plaque!
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#a3e635";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(24, GRASS_Y + 26, 64, 22, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#bef264";
    ctx.font = "900 13px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`R=${round}`, 56, GRASS_Y + 42);

    // 1. SHOT plaque
    drawPlaque(24, GRASS_Y + 52, 132, 66, "#a3e635");
    for (let i = 0; i < 3; i++) {
      const sx = 52 + i * 38;
      const sy = GRASS_Y + 64;
      if (i < shells) {
        ctx.fillStyle = "#ef4444";
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(sx - 8, sy, 16, 18, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.roundRect(sx - 9, sy + 16, 18, 9, 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(148,163,184,0.22)";
        ctx.beginPath();
        ctx.roundRect(sx - 8, sy, 16, 25, 3);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#fef08a";
    ctx.font = "900 11px Fredoka, Zain, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(I18N[getLang()].shots, 90, GRASS_Y + 109);

    // 2. HIT plaque
    drawPlaque(174, GRASS_Y + 52, 452, 66, "#a3e635");
    const quota = getPassQuota(round);
    ctx.fillStyle = "#bef264";
    ctx.font = "900 13px Fredoka, Zain, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("HIT", 190, GRASS_Y + 89);

    for (let i = 0; i < DUCKS_PER_ROUND; i++) {
      const ix = 238 + i * 37;
      const iy = GRASS_Y + 76;
      const st = flightResults[i] || "pending";
      const blink = st === "active" && Math.floor(worldTime * 6) % 2 === 0;
      ctx.fillStyle = st === "hit" ? "#fb7185" : st === "miss" ? "#94a3b8" : blink ? "#fde047" : "#334155";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ix, iy, 10.5, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ix + 7.5, iy - 5, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (i < quota) {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.roundRect(ix - 11, GRASS_Y + 95, 22, 5, 3);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#38bdf8";
    ctx.font = "900 10.5px Fredoka, Zain, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`${I18N[getLang()].passLbl} ${quota}/10`, 612, GRASS_Y + 111);

    // 3. SCORE plaque
    drawPlaque(644, GRASS_Y + 52, 132, 66, "#facc15");
    ctx.fillStyle = "#fde047";
    ctx.font = "900 23px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(score), 710, GRASS_Y + 86);
    ctx.fillStyle = "#bae6fd";
    ctx.font = "900 11px Fredoka, Zain, sans-serif";
    ctx.fillText(I18N[getLang()].score, 710, GRASS_Y + 109);
  }

  function drawCrosshair() {
    if (mode !== "playing" && mode !== "dogShow") return;
    if (!aim.active) return;
    ctx.save();
    ctx.translate(aim.x, aim.y);
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.moveTo(-26, 0); ctx.lineTo(-9, 0);
    ctx.moveTo(9, 0); ctx.lineTo(26, 0);
    ctx.moveTo(0, -26); ctx.lineTo(0, -9);
    ctx.moveTo(0, 9); ctx.lineTo(0, 26);
    ctx.stroke();

    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 11, (Math.random() - 0.5) * 11);
    }

    drawSkyAndScenery();

    ducks.forEach((d) => {
      if (d.state !== "done" && d.state !== "escaped") drawDuck(d);
    });

    const dogInFront =
      dog.state === "sniff" ||
      dog.state === "alert" ||
      (dog.state === "leap" && !dog.leapBehind);

    if (!dogInFront) {
      drawDogActor();
    }

    // Real plump cartoon feathers with quill line!
    feathers.forEach((f) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.fillStyle = f.c;
      ctx.strokeStyle = "#1f2937";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.quadraticCurveTo(0, -7, 10, 0);
      ctx.quadraticCurveTo(0, 7, -10, 0);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-9, 0); ctx.lineTo(9, 0);
      ctx.stroke();
      ctx.restore();
    });

    drawForegroundGrassAndHUD();

    if (dogInFront) {
      drawDogActor();
    }

    // Comic starburst muzzle shot pops!
    shotMarks.forEach((s) => {
      const a = Math.max(0, s.life / 0.45);
      ctx.save();
      ctx.globalAlpha = a;
      drawStarShape(s.x, s.y, 9, 26 * (1.2 - a * 0.4), 10 * (1.2 - a * 0.4), a * 2);
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2.8;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Bouncy comic popups
    popups.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.font = p.big ? "900 32px Fredoka, Zain, sans-serif" : "900 22px Fredoka, Zain, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = p.big ? 7 : 5;
      ctx.lineJoin = "round";
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });

    drawCrosshair();

    if (flashTimer > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(flashTimer / 0.09) * 0.5})`;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function pauseGame() {
    if (mode === "playing" || mode === "intro" || mode === "dogShow") {
      mode = "paused";
      showOverlay();
    }
  }

  function isActive() {
    const panel = document.querySelector('[data-game-panel="hunt"]');
    return panel && !panel.hidden;
  }

  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  function applyLang() {
    const d = I18N[getLang()];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("huntPill", d.pill);
    set("huntTitle", d.title);
    set("huntSub", d.sub);
    set("huntScoreLbl", d.score);
    set("huntRoundLbl", d.round);
    set("huntShotsLbl", d.shots);
    set("huntBestLbl", d.best);
    set("huntTabOne", d.tabOne);
    set("huntTabTwo", d.tabTwo);
    set("huntHint", d.hint);
    set("tileHuntTitle", d.cardTitle);
    set("tileHuntDesc", d.cardDesc);
    showOverlay();
  }

  function init() {
    canvas = document.getElementById("huntCanvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    initClouds();
    spawnTitleDucks();
    updateHud();
    applyLang();

    document.querySelectorAll("#huntTabs [data-hmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ducksPerTurn = Number(btn.getAttribute("data-hmode")) === 2 ? 2 : 1;
        updateHud();
        if (mode !== "title") startNewGame();
      });
    });

    document.getElementById("huntOvBtn")?.addEventListener("click", () => {
      ensureAudio();
      if (mode === "paused") {
        mode = ducks.some((d) => d.state === "fly" || d.state === "shock" || d.state === "fall") ? "playing" : "intro";
        showOverlay();
      } else if (mode === "roundClear") {
        round += 1;
        startRound(false);
      } else {
        startNewGame();
      }
    });

    document.getElementById("huntPauseBtn")?.addEventListener("click", pauseGame);

    canvas.addEventListener("pointermove", (e) => {
      const pt = toCanvasCoords(e.clientX, e.clientY);
      aim.x = pt.x;
      aim.y = pt.y;
      aim.active = true;
    });

    canvas.addEventListener("pointerleave", () => {
      aim.active = false;
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (mode !== "playing" && mode !== "dogShow") return;
      e.preventDefault();
      const pt = toCanvasCoords(e.clientX, e.clientY);
      aim.x = pt.x;
      aim.y = pt.y;
      aim.active = true;
      handleShot(pt.x, pt.y);
    });

    window.addEventListener("keydown", (e) => {
      if (!isActive()) return;
      if (e.code === "KeyP" || e.code === "Escape") {
        if (mode === "playing") pauseGame();
      } else if (e.code === "Space" && mode === "playing") {
        e.preventDefault();
        handleShot(aim.x, aim.y);
      }
    });

    document.querySelectorAll(".arcade-game-tile[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-game") === "hunt") {
          startLoop();
        } else {
          pauseGame();
          stopLoop();
        }
      });
    });

    document.getElementById("arcadeLangBtn")?.addEventListener("click", () => {
      setTimeout(applyLang, 0);
    });

    if (isActive()) startLoop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
