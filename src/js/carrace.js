/* =========================================================
   REHAF Turbo — Cartoon Coastal Highway Car Arcade Game
   4-lane overhead arcade racer with smooth lane tilting,
   near-miss combos, fair traffic spawner, Nitro Boost,
   Shield pickups, coins, Web Audio FX & EN/AR support.
   ========================================================= */
(() => {
  const LANG_KEY = "rehaf_lang";
  const MUTE_KEY = "rehaf_arcade_mute_v1";
  const BEST_KEY = "rehaf_car_best_v1";
  const INK = "#103630";

  const I18N = {
    en: {
      pill: "DRIVE",
      title: "REHAF Turbo",
      sub: "Weave traffic, snag coins, trigger Nitro & dodge road cones!",
      score: "SCORE",
      speed: "KM/H",
      lives: "LIVES",
      best: "BEST",
      startTitle: "REHAF Turbo",
      startDesc: "Switch lanes to dodge traffic, catch near-misses for bonus points & blast through with Nitro!",
      startBtn: "Start Race",
      pausedTitle: "Pit Stop",
      pausedDesc: "Engine idling — ready to hit the highway?",
      resumeBtn: "Resume",
      overTitle: "Wrecked!",
      overDesc: "Solid run! Try beating your highway record.",
      playAgain: "Race Again",
      nitro: "NITRO",
      hint: "Desktop: Arrows / A & D · Space for Nitro · Mobile: Buttons below or tap road",
      cardTitle: "REHAF Turbo",
      cardDesc: "Highway dodge racer",
      nearMiss: "CLOSE! +50",
      shielded: "SHIELD!",
      boostPop: "TURBO!",
      smashPop: "SMASH! +75"
    },
    ar: {
      pill: "سباق",
      title: "تيربو رَهَف",
      sub: "راوغ السيارات، اجمع العملات، فعّل النيترو وتجنب الأقماع!",
      score: "النقاط",
      speed: "كم/س",
      lives: "المحاولات",
      best: "الأفضل",
      startTitle: "تيربو رَهَف",
      startDesc: "بدّل المسارات لتفادي الزحام، واحصل على نقاط إضافية عند التجاوز القريب وتفعيل النيترو!",
      startBtn: "ابدأ السباق",
      pausedTitle: "استراحة سريعة",
      pausedDesc: "المحرك جاهز — هل نعود إلى الطريق؟",
      resumeBtn: "متابعة",
      overTitle: "تصادم!",
      overDesc: "أداء رائع! حاول كسر رقمك القياسي.",
      playAgain: "تسابق مجدداً",
      nitro: "نيترو",
      hint: "الكمبيوتر: الأسهم / A و D · المسافة للنيترو · الجوال: الأزرار بالأسفل",
      cardTitle: "تيربو رَهَف",
      cardDesc: "سباق مراوغة على الطريق",
      nearMiss: "قريب جداً! +50",
      shielded: "درع!",
      boostPop: "تيربو!",
      smashPop: "تحطيم! +75"
    }
  };

  const getLang = () => {
    try { return localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en"; }
    catch { return "en"; }
  };
  const isMuted = () => {
    try { return localStorage.getItem(MUTE_KEY) === "1"; }
    catch { return false; }
  };
  const getBest = () => {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; }
    catch { return 0; }
  };
  const setBest = (v) => {
    try { localStorage.setItem(BEST_KEY, String(v)); } catch {}
  };

  let audioCtx = null;
  function tone(f, endF, dur, type = "triangle", gain = 0.06, delay = 0) {
    if (isMuted()) return;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t0);
    if (endF !== f) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endF), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  const SFX = {
    steer: () => tone(260, 340, 0.055, "sine", 0.045),
    coin: () => { tone(880, 880, 0.05, "triangle", 0.07); tone(1320, 1320, 0.11, "triangle", 0.07, 0.05); },
    near: () => tone(520, 920, 0.1, "sine", 0.05),
    nitro: () => { tone(180, 680, 0.28, "sawtooth", 0.06); tone(320, 940, 0.25, "triangle", 0.05, 0.04); },
    shield: () => [440, 660, 880].forEach((f, i) => tone(f, f, 0.1, "triangle", 0.06, i * 0.05)),
    smash: () => tone(190, 60, 0.16, "square", 0.08),
    crash: () => { tone(160, 48, 0.28, "sawtooth", 0.1); tone(110, 40, 0.24, "square", 0.07, 0.04); },
    lose: () => {
      tone(293.66, 293.66, 0.24, "sawtooth", 0.06, 0.08);
      tone(277.18, 277.18, 0.24, "sawtooth", 0.06, 0.34);
      tone(261.63, 261.63, 0.24, "sawtooth", 0.06, 0.6);
      tone(246.94, 212, 0.62, "sawtooth", 0.065, 0.86);
    }
  };

  /* =========================================================
     Road Geometry (virtual 800×460)
     ========================================================= */
  const W = 800;
  const H = 460;
  const ROAD_X = 180;
  const ROAD_W = 440;
  const LANES = 4;
  const LANE_W = ROAD_W / LANES;
  const PLAYER_Y = H - 102;
  const laneCenter = (lane) => ROAD_X + lane * LANE_W + LANE_W / 2;

  const CAR_COLORS = [
    { body: "#fb7185", roof: "#fda4af", stripe: "#ffe4e6" }, // coral sedan
    { body: "#facc15", roof: "#fef08a", stripe: "#713f12" }, // taxi yellow
    { body: "#818cf8", roof: "#c7d2fe", stripe: "#eef2ff" }, // indigo coupe
    { body: "#fb923c", roof: "#fed7aa", stripe: "#fff7ed" }, // orange suv
    { body: "#a78bfa", roof: "#ddd6fe", stripe: "#f5f3ff" }  // lavender compact
  ];

  let canvas = null;
  let ctx = null;
  let mode = "title"; // title | playing | paused | gameover
  let rafId = null;
  let lastTs = 0;

  let score = 0;
  let best = getBest();
  let lives = 3;
  let roadScroll = 0;
  let worldTime = 0;
  let baseSpeed = 290;
  let speed = 290;
  let distAccum = 0;

  let playerLane = 1;
  let playerX = laneCenter(1);
  let playerTilt = 0;
  let invuln = 0;
  let shield = false;
  let nitroCharge = 60; // 0..100
  let nitroTimer = 0;
  let shake = 0;

  let spawnTimer = 0.6;
  let pickupTimer = 1.4;
  let enemies = [];
  let pickups = [];
  let particles = [];
  let popups = [];

  function randInt(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  }

  function addPop(x, y, text, color = "#fde047") {
    popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function burst(x, y, colors, count = 12, spd = 210) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const v = spd * (0.35 + Math.random() * 0.8);
      particles.push({
        x, y,
        vx: Math.cos(ang) * v,
        vy: Math.sin(ang) * v,
        r: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  function updateHud() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("carScore", String(Math.floor(score)));
    const kmh = Math.round(90 + (speed - 260) * 0.36 + (nitroTimer > 0 ? 55 : 0));
    set("carSpeed", String(Math.max(85, kmh)));
    set("carLives", "♥".repeat(Math.max(0, lives)) || "—");
    set("carBest", String(best));

    const fill = document.getElementById("carNitroFill");
    if (fill) {
      const pct = nitroTimer > 0 ? (nitroTimer / 3.2) * 100 : nitroCharge;
      fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
      fill.classList.toggle("is-active", nitroTimer > 0);
      fill.classList.toggle("is-ready", nitroTimer <= 0 && nitroCharge >= 100);
    }
    const nitroBtn = document.getElementById("carTouchNitro");
    if (nitroBtn) {
      nitroBtn.classList.toggle("is-ready", nitroTimer <= 0 && nitroCharge >= 100);
      nitroBtn.classList.toggle("is-active", nitroTimer > 0);
    }
  }

  function showOverlay() {
    const d = I18N[getLang()];
    const ov = document.getElementById("carOverlay");
    const title = document.getElementById("carOvTitle");
    const desc = document.getElementById("carOvDesc");
    const btn = document.getElementById("carOvBtn");
    const pauseBtn = document.getElementById("carPauseBtn");
    if (!ov) return;

    if (mode === "playing") {
      ov.hidden = true;
      if (pauseBtn) pauseBtn.hidden = false;
      return;
    }
    ov.hidden = false;
    if (pauseBtn) pauseBtn.hidden = true;

    if (mode === "title") {
      if (title) title.textContent = d.startTitle;
      if (desc) desc.textContent = d.startDesc;
      if (btn) btn.textContent = d.startBtn;
    } else if (mode === "paused") {
      if (title) title.textContent = d.pausedTitle;
      if (desc) desc.textContent = d.pausedDesc;
      if (btn) btn.textContent = d.resumeBtn;
    } else {
      if (title) title.textContent = `${d.overTitle} (${Math.floor(score)})`;
      if (desc) desc.textContent = d.overDesc;
      if (btn) btn.textContent = d.playAgain;
    }
  }

  function resetGame() {
    score = 0;
    lives = 3;
    roadScroll = 0;
    baseSpeed = 290;
    speed = 290;
    distAccum = 0;
    playerLane = 1;
    playerX = laneCenter(1);
    playerTilt = 0;
    invuln = 0;
    shield = false;
    nitroCharge = 60;
    nitroTimer = 0;
    shake = 0;
    spawnTimer = 0.55;
    pickupTimer = 1.25;
    enemies = [];
    pickups = [];
    particles = [];
    popups = [];
    updateHud();
  }

  function startLoop() {
    if (rafId) return;
    lastTs = 0;
    rafId = requestAnimationFrame(loop);
  }

  function pauseGame() {
    if (mode === "playing") {
      mode = "paused";
      showOverlay();
    }
  }

  function moveLane(dir) {
    if (mode !== "playing") return;
    const next = Math.max(0, Math.min(LANES - 1, playerLane + dir));
    if (next !== playerLane) {
      playerLane = next;
      SFX.steer();
    }
  }

  function triggerNitro() {
    if (mode !== "playing" || nitroTimer > 0 || nitroCharge < 100) return;
    nitroCharge = 0;
    nitroTimer = 3.2;
    shake = 0.14;
    SFX.nitro();
    addPop(playerX, PLAYER_Y - 38, I18N[getLang()].boostPop, "#38bdf8");
    burst(playerX, PLAYER_Y + 34, ["#38bdf8", "#fde047", "#ffffff"], 14, 190);
    updateHud();
  }

  // Fair wave spawner: always leaves at least 1 lane completely open!
  function spawnTrafficWave() {
    const lanePool = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    const difficulty = Math.min(3, Math.floor(score / 450));
    const maxCars = difficulty >= 2 ? 3 : 2;
    const count = Math.random() < 0.35 + difficulty * 0.14 ? maxCars : 1;
    // Guarantee at least 1 lane free from this wave
    const chosen = lanePool.slice(0, Math.min(3, count));

    chosen.forEach((lane, i) => {
      const isCone = Math.random() < 0.16;
      const isTruck = !isCone && Math.random() < 0.24;
      const pal = CAR_COLORS[randInt(0, CAR_COLORS.length - 1)];
      enemies.push({
        lane,
        x: laneCenter(lane),
        y: -110 - i * randInt(40, 105),
        w: isCone ? 36 : isTruck ? 58 : 52,
        h: isCone ? 36 : isTruck ? 112 : 84,
        kind: isCone ? "cone" : isTruck ? "truck" : "car",
        relSpeed: isCone ? 1.0 : isTruck ? 0.42 : 0.48 + Math.random() * 0.18,
        pal,
        nearGiven: false
      });
    });
  }

  function spawnPickup() {
    const lane = randInt(0, LANES - 1);
    const r = Math.random();
    let kind = "coin";
    if (r < 0.14 && !shield) kind = "shield";
    else if (r < 0.32 && nitroCharge < 100 && nitroTimer <= 0) kind = "nitro";

    pickups.push({
      lane,
      x: laneCenter(lane),
      y: -50,
      kind,
      bob: Math.random() * Math.PI * 2
    });
  }

  function update(dt) {
    worldTime += dt;
    if (shake > 0) shake = Math.max(0, shake - dt);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
      else { p.x += p.vx * dt; p.y += p.vy * dt; }
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.life -= dt;
      if (pp.life <= 0) popups.splice(i, 1);
      else pp.y -= 52 * dt;
    }

    if (mode !== "playing") {
      roadScroll += 150 * dt;
      return;
    }

    if (invuln > 0) invuln = Math.max(0, invuln - dt);
    if (nitroTimer > 0) {
      nitroTimer = Math.max(0, nitroTimer - dt);
      if (Math.random() < 0.65) {
        particles.push({
          x: playerX + (Math.random() - 0.5) * 20,
          y: PLAYER_Y + 42,
          vx: (Math.random() - 0.5) * 40,
          vy: 180 + Math.random() * 90,
          r: 5 + Math.random() * 5,
          color: Math.random() < 0.5 ? "#38bdf8" : "#fde047",
          life: 0.25,
          maxLife: 0.25
        });
      }
    } else {
      nitroCharge = Math.min(100, nitroCharge + dt * 6.5);
    }

    baseSpeed = Math.min(590, 290 + score * 0.14);
    const targetSpeed = nitroTimer > 0 ? baseSpeed + 220 : baseSpeed;
    speed += (targetSpeed - speed) * Math.min(1, dt * 6);
    roadScroll += speed * dt;

    distAccum += speed * dt;
    if (distAccum >= 48) {
      const pts = Math.floor(distAccum / 48);
      score += pts;
      distAccum -= pts * 48;
      if (score > best) { best = Math.floor(score); setBest(best); }
      updateHud();
    }

    // Smooth spring steering + lane bank tilt
    const targetX = laneCenter(playerLane);
    const dx = targetX - playerX;
    playerX += dx * Math.min(1, dt * 15);
    const targetTilt = Math.max(-0.22, Math.min(0.22, dx * 0.0045));
    playerTilt += (targetTilt - playerTilt) * Math.min(1, dt * 14);

    // Spawn traffic & pickups
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTrafficWave();
      const gapScale = nitroTimer > 0 ? 0.62 : 1;
      spawnTimer = Math.max(0.55, (1.28 - score * 0.00038) * gapScale) + Math.random() * 0.28;
    }

    pickupTimer -= dt;
    if (pickupTimer <= 0) {
      spawnPickup();
      pickupTimer = 1.15 + Math.random() * 0.9;
    }

    const pBox = { x: playerX - 24, y: PLAYER_Y - 38, w: 48, h: 76 };
    const dict = I18N[getLang()];

    // Move & collide pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i];
      pk.y += speed * 0.85 * dt;
      pk.bob += dt * 6;
      if (pk.y > H + 50) { pickups.splice(i, 1); continue; }
      const hit = Math.abs(pk.x - playerX) < 38 && Math.abs(pk.y - PLAYER_Y) < 48;
      if (hit) {
        pickups.splice(i, 1);
        if (pk.kind === "coin") {
          score += 25;
          nitroCharge = Math.min(100, nitroCharge + 8);
          SFX.coin();
          burst(pk.x, pk.y, ["#fde047", "#ffffff"], 7, 130);
          addPop(pk.x, pk.y - 12, "+25", "#fde047");
        } else if (pk.kind === "nitro") {
          nitroCharge = Math.min(100, nitroCharge + 40);
          SFX.coin();
          burst(pk.x, pk.y, ["#38bdf8", "#fde047"], 9, 150);
          addPop(pk.x, pk.y - 12, "+NITRO", "#38bdf8");
        } else {
          shield = true;
          SFX.shield();
          burst(pk.x, pk.y, ["#5eead4", "#ffffff"], 10, 150);
          addPop(pk.x, pk.y - 12, dict.shielded, "#5eead4");
        }
        if (score > best) { best = Math.floor(score); setBest(best); }
        updateHud();
      }
    }

    // Move & collide enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.y += speed * e.relSpeed * dt;
      if (e.y > H + 120) { enemies.splice(i, 1); continue; }

      const eBox = { x: e.x - e.w / 2 + 4, y: e.y - e.h / 2 + 5, w: e.w - 8, h: e.h - 10 };
      const overlap = pBox.x < eBox.x + eBox.w && pBox.x + pBox.w > eBox.x &&
                      pBox.y < eBox.y + eBox.h && pBox.y + pBox.h > eBox.y;

      if (overlap) {
        if (nitroTimer > 0) {
          // Turbo SMASH through traffic!
          enemies.splice(i, 1);
          score += 75;
          shake = 0.14;
          SFX.smash();
          burst(e.x, e.y, ["#fde047", e.pal.body, "#ffffff"], 16, 260);
          addPop(e.x, e.y - 16, dict.smashPop, "#fde047");
          if (score > best) { best = Math.floor(score); setBest(best); }
          updateHud();
        } else if (shield) {
          shield = false;
          enemies.splice(i, 1);
          invuln = 0.9;
          shake = 0.2;
          SFX.smash();
          burst(e.x, e.y, ["#5eead4", "#ffffff"], 16, 230);
          addPop(playerX, PLAYER_Y - 28, dict.shielded, "#5eead4");
        } else if (invuln <= 0) {
          enemies.splice(i, 1);
          lives -= 1;
          invuln = 1.6;
          shake = 0.34;
          SFX.crash();
          burst(playerX, PLAYER_Y, ["#fb7185", "#fde047", "#ffffff"], 22, 260);
          if (lives <= 0) {
            SFX.lose();
            if (score > best) { best = Math.floor(score); setBest(best); }
            mode = "gameover";
            updateHud();
            showOverlay();
            return;
          }
          updateHud();
        }
      } else if (!e.nearGiven && e.y > PLAYER_Y + 24 && e.y < PLAYER_Y + 75 && Math.abs(e.x - playerX) < LANE_W * 1.25) {
        e.nearGiven = true;
        score += 50;
        nitroCharge = Math.min(100, nitroCharge + 10);
        SFX.near();
        addPop(playerX, PLAYER_Y - 40, dict.nearMiss, "#86efac");
        if (score > best) { best = Math.floor(score); setBest(best); }
        updateHud();
      }
    }
  }

  /* =========================================================
     Cartoon Coastal Highway Renderer
     ========================================================= */
  function drawPalm(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#b45309";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5 + Math.sin(worldTime * 2 + y * 0.02) * 0.08);
      ctx.fillStyle = i % 2 === 0 ? "#22c55e" : "#4ade80";
      ctx.beginPath();
      ctx.ellipse(18, 0, 20, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawRoad() {
    // Left side: turquoise coast with sandy beach
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(0, 0, 122, H);
    // Gentle scrolling wave foam lines
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 7; i++) {
      const wy = ((i * 80 + roadScroll * 0.4) % (H + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(22, wy);
      ctx.quadraticCurveTo(58, wy - 10, 95, wy + 4);
      ctx.stroke();
    }
    // Sand strip
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(112, 0, 68, H);
    // Right side: warm desert dunes + grass border
    ctx.fillStyle = "#4ade80";
    ctx.fillRect(ROAD_X + ROAD_W, 0, 38, H);
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(ROAD_X + ROAD_W + 38, 0, W, H);

    // Asphalt highway
    ctx.fillStyle = "#334155";
    ctx.fillRect(ROAD_X, 0, ROAD_W, H);

    // Guardrail kerbs (red/white alternating cartoon blocks!)
    const kerbH = 38;
    const kerbOff = roadScroll % (kerbH * 2);
    for (let y = -kerbH * 2; y < H + kerbH; y += kerbH) {
      const idx = Math.round((y - kerbOff) / kerbH);
      const col = Math.abs(idx) % 2 === 0 ? "#fb7185" : "#ffffff";
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.fillRect(ROAD_X - 10, y + kerbOff, 10, kerbH);
      ctx.fillRect(ROAD_X + ROAD_W, y + kerbOff, 10, kerbH);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(ROAD_X, 0); ctx.lineTo(ROAD_X, H);
    ctx.moveTo(ROAD_X + ROAD_W, 0); ctx.lineTo(ROAD_X + ROAD_W, H);
    ctx.stroke();

    // Crisp dashed lane dividers
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 5;
    ctx.setLineDash([34, 34]);
    ctx.lineDashOffset = -roadScroll;
    for (let i = 1; i < LANES; i++) {
      const lx = ROAD_X + i * LANE_W;
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, H); ctx.stroke();
    }
    ctx.setLineDash([]);

    // Scrolling roadside palms
    for (let i = 0; i < 4; i++) {
      const py = ((i * 155 + roadScroll) % (H + 120)) - 60;
      drawPalm(142, py);
      drawPalm(ROAD_X + ROAD_W + 76, (py + 75) % (H + 120) - 60);
    }

    // Turbo speed lines
    if (nitroTimer > 0) {
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 12; i++) {
        const sx = ROAD_X + ((i * 97 + worldTime * 13) % ROAD_W);
        const sy = (i * 120 + roadScroll * 2.1) % H;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 52); ctx.stroke();
      }
    }
  }

  function drawEnemy(e) {
    ctx.save();
    ctx.translate(e.x, e.y);

    if (e.kind === "cone") {
      ctx.fillStyle = "rgba(15,23,42,0.28)";
      ctx.beginPath(); ctx.ellipse(2, 5, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fb923c";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-15, -15, 30, 30, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }

    const hw = e.w / 2;
    const hh = e.h / 2;

    // Shadow
    ctx.fillStyle = "rgba(15,23,42,0.32)";
    ctx.beginPath(); ctx.roundRect(-hw + 5, -hh + 6, e.w, e.h, 12); ctx.fill();

    // Wheels
    ctx.fillStyle = "#0f172a";
    [[-hw - 3, -hh + 14], [hw - 4, -hh + 14], [-hw - 3, hh - 26], [hw - 4, hh - 26]].forEach(([wx, wy]) => {
      ctx.beginPath(); ctx.roundRect(wx, wy, 7, 16, 3); ctx.fill();
    });

    // Body
    ctx.fillStyle = e.pal.body;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-hw, -hh, e.w, e.h, 12); ctx.fill(); ctx.stroke();

    if (e.kind === "truck") {
      // Cargo bed
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath(); ctx.roundRect(-hw + 5, -hh + 6, e.w - 10, e.h - 38, 7); ctx.fill(); ctx.stroke();
      // Cab roof
      ctx.fillStyle = e.pal.roof;
      ctx.beginPath(); ctx.roundRect(-hw + 6, hh - 28, e.w - 12, 20, 6); ctx.fill(); ctx.stroke();
    } else {
      // Center stripe
      ctx.fillStyle = e.pal.stripe;
      ctx.fillRect(-4, -hh + 2, 8, e.h - 4);
      // Windshield + roof
      ctx.fillStyle = "#1e293b";
      ctx.beginPath(); ctx.roundRect(-hw + 7, hh - 32, e.w - 14, 15, 5); ctx.fill();
      ctx.fillStyle = e.pal.roof;
      ctx.beginPath(); ctx.roundRect(-hw + 7, -hh + 18, e.w - 14, e.h - 50, 7); ctx.fill(); ctx.stroke();
    }

    // Headlights facing downward toward player
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(-hw + 6, hh - 5, 10, 5);
    ctx.fillRect(hw - 16, hh - 5, 10, 5);

    ctx.restore();
  }

  function drawPlayer() {
    if (invuln > 0 && Math.floor(invuln * 14) % 2 === 0) return;

    ctx.save();
    ctx.translate(playerX, PLAYER_Y);
    ctx.rotate(playerTilt);

    // Shield bubble
    if (shield) {
      ctx.fillStyle = "rgba(94, 234, 212, 0.25)";
      ctx.strokeStyle = "#5eead4";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Nitro exhaust flame!
    if (nitroTimer > 0) {
      const fLen = 18 + Math.sin(worldTime * 40) * 10;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(-12, 40); ctx.lineTo(-6, 40 + fLen + 10); ctx.lineTo(0, 40);
      ctx.moveTo(0, 40); ctx.lineTo(6, 40 + fLen + 10); ctx.lineTo(12, 40);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(-8, 40); ctx.lineTo(-4, 40 + fLen); ctx.lineTo(0, 40);
      ctx.moveTo(0, 40); ctx.lineTo(4, 40 + fLen); ctx.lineTo(8, 40);
      ctx.fill();
    }

    // Shadow
    ctx.fillStyle = "rgba(15,23,42,0.34)";
    ctx.beginPath(); ctx.roundRect(-24, -36, 54, 84, 14); ctx.fill();

    // Chunky Tires
    ctx.fillStyle = "#0f172a";
    [[-30, -28], [23, -28], [-30, 14], [23, 14]].forEach(([wx, wy]) => {
      ctx.beginPath(); ctx.roundRect(wx, wy, 7, 17, 3); ctx.fill();
    });

    // Teal REHAF GT body
    ctx.fillStyle = nitroTimer > 0 ? "#0ea5e9" : "#14b8a6";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-27, -42, 54, 84, 14); ctx.fill(); ctx.stroke();

    // Twin sunny yellow racing stripes
    ctx.fillStyle = "#fde047";
    ctx.fillRect(-7, -40, 5, 80);
    ctx.fillRect(2, -40, 5, 80);

    // Windshield & Cabin
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.roundRect(-19, -20, 38, 16, 5); ctx.fill();
    ctx.fillStyle = "#5eead4";
    ctx.beginPath(); ctx.roundRect(-18, -4, 36, 26, 7); ctx.fill(); ctx.stroke();

    // Cute bold "R" on the roof
    ctx.fillStyle = INK;
    ctx.font = "700 18px 'Fredoka', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("R", 0, 10);

    // Yellow rear spoiler
    ctx.fillStyle = "#facc15";
    ctx.beginPath(); ctx.roundRect(-28, 32, 56, 8, 4); ctx.fill(); ctx.stroke();

    // Bright headlights
    ctx.fillStyle = "#fef9c3";
    ctx.fillRect(-20, -42, 11, 5);
    ctx.fillRect(9, -42, 11, 5);

    ctx.restore();
  }

  function drawPickup(pk) {
    ctx.save();
    ctx.translate(pk.x, pk.y + Math.sin(pk.bob) * 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;

    if (pk.kind === "coin") {
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath(); ctx.roundRect(-4, -7, 8, 14, 3); ctx.fill();
    } else if (pk.kind === "nitro") {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.font = "700 18px 'Fredoka', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("⚡", 0, 1);
    } else {
      ctx.fillStyle = "#5eead4";
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = "700 16px 'Fredoka', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🛡", 0, 1);
    }
    ctx.restore();
  }

  function draw() {
    if (!ctx) return;
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);

    drawRoad();
    for (const pk of pickups) drawPickup(pk);
    for (const e of enemies) drawEnemy(e);
    drawPlayer();

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const pp of popups) {
      ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
      ctx.font = "700 20px 'Fredoka', sans-serif";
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

  function loop(ts) {
    const p = document.querySelector('[data-game-panel="car"]');
    if (p && p.hidden) {
      rafId = null;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.034, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function applyLang() {
    const d = I18N[getLang()];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("carPill", d.pill);
    set("carTitle", d.title);
    set("carSub", d.sub);
    set("carScoreLbl", d.score);
    set("carSpeedLbl", d.speed);
    set("carLivesLbl", d.lives);
    set("carBestLbl", d.best);
    set("carTouchNitro", d.nitro);
    set("carHint", d.hint);
    set("tileCarTitle", d.cardTitle);
    set("tileCarDesc", d.cardDesc);
    updateHud();
    showOverlay();
  }

  function init() {
    canvas = document.getElementById("carCanvas");
    ctx = canvas ? canvas.getContext("2d") : null;
    if (!canvas || !ctx) return;

    document.getElementById("carOvBtn")?.addEventListener("click", () => {
      if (mode === "title" || mode === "gameover") resetGame();
      mode = "playing";
      showOverlay();
      startLoop();
    });
    document.getElementById("carPauseBtn")?.addEventListener("click", pauseGame);

    document.getElementById("carTouchLeft")?.addEventListener("pointerdown", (e) => { e.preventDefault(); moveLane(-1); });
    document.getElementById("carTouchRight")?.addEventListener("pointerdown", (e) => { e.preventDefault(); moveLane(1); });
    document.getElementById("carTouchNitro")?.addEventListener("pointerdown", (e) => { e.preventDefault(); triggerNitro(); });

    // Tap left/right half of road to steer
    canvas.addEventListener("pointerdown", (e) => {
      if (mode !== "playing") return;
      const rect = canvas.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      moveLane(relX < 0.5 ? -1 : 1);
    });

    document.addEventListener("keydown", (e) => {
      const panel = document.querySelector('[data-game-panel="car"]');
      if (!panel || panel.hidden) return;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveLane(-1);
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveLane(1);
      else if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") triggerNitro();
      else if ((e.key === "p" || e.key === "P" || e.key === "Escape") && !e.repeat) {
        if (mode === "playing") pauseGame();
        else if (mode === "paused") { mode = "playing"; showOverlay(); startLoop(); }
      }
    });

    document.querySelectorAll(".arcade-game-tile[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-game");
        if (id === "car") {
          draw();
          startLoop();
        } else {
          pauseGame();
        }
      });
    });

    document.getElementById("arcadeLangBtn")?.addEventListener("click", () => {
      setTimeout(applyLang, 15);
    });

    applyLang();
    draw();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
