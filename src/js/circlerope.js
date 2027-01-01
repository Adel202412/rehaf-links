/* =========================================================
   REHAF Circus — Classic Retro Circus Tightrope & Fire Rings
   Inspired by the nostalgic Sega / Famicom circus arcade!
   Stage 1: Tightrope Walk — jump over rushing monkeys,
            hopping red acrobats, rolling circus balls &
            through the middle of flaming rings!
   Stage 2: Fire Rings     — sprint & jump through the
            middle of rolling flaming circles and over
            burning pots on the circus arena floor!
   Cartoon R hero, big-top marquee lights, EN/AR & Web Audio.
   ========================================================= */
(() => {
  const LANG_KEY = "rehaf_lang";
  const MUTE_KEY = "rehaf_arcade_mute_v1";
  const BEST_KEY = "rehaf_circus_best_v1";
  const INK = "#103630";

  const I18N = {
    en: {
      pill: "CIRCUS",
      title: "REHAF Circus",
      sub: "Walk the tightrope, jump monkeys & balls, and leap through flaming circles!",
      score: "SCORE",
      stage: "STAGE",
      lives: "LIVES",
      best: "BEST",
      tabRope: "Tightrope",
      tabRings: "Fire Rings",
      startTitle: "REHAF Circus",
      startDesc: "Classic circus arcade! Jump over monkeys & balls on the tightrope, and leap right through the middle of flaming rings!",
      startBtn: "Start Show",
      pausedTitle: "Intermission",
      pausedDesc: "The crowd is waiting — ready to jump back on the rope?",
      resumeBtn: "Resume",
      overTitle: "Show Over!",
      overDesc: "Great circus run! Beat your high score on the tightrope & fire rings.",
      playAgain: "Play Again",
      stageClear: (n) => `Stage ${n} Clear!`,
      stageClearDesc: "Crowd goes wild! Ready for the next circus act?",
      nextStageBtn: "Next Act →",
      jumpBtn: "JUMP",
      hint: "Desktop: Arrows / A & D + Space · Mobile: ◀ ▶ & JUMP below",
      cardTitle: "REHAF Circus",
      cardDesc: "Tightrope & fire ring jump",
      ringPop: "THROUGH! +100",
      jumpPop: "+30",
      bagPop: "BONUS! +150",
      bonkPop: "OUCH!"
    },
    ar: {
      pill: "سيرك",
      title: "سيرك رَهَف",
      sub: "امشِ على الحبل المشدود واقفز فوق القرود والكرات وداخل حلقات النار!",
      score: "النقاط",
      stage: "المرحلة",
      lives: "المحاولات",
      best: "الأفضل",
      tabRope: "الحبل المشدود",
      tabRings: "حلقات النار",
      startTitle: "سيرك رَهَف",
      startDesc: "لعبة السيرك الكلاسيكية! اقفز فوق القرود والكرات على الحبل، واعبر داخل حلقات النار!",
      startBtn: "ابدأ العرض",
      pausedTitle: "استراحة",
      pausedDesc: "الجمهور بانتظارك — هل نعود إلى الحبل؟",
      resumeBtn: "متابعة",
      overTitle: "انتهى العرض!",
      overDesc: "أداء رائع! حاول كسر رقمك القياسي في السيرك.",
      playAgain: "العب مجدداً",
      stageClear: (n) => `انتهت المرحلة ${n}!`,
      stageClearDesc: "تصفيق حار! جاهز للفقرة التالية؟",
      nextStageBtn: "الفقرة التالية ←",
      jumpBtn: "اقفز",
      hint: "الكمبيوتر: الأسهم / A و D + مسافة · الجوال: الأزرار بالأسفل",
      cardTitle: "سيرك رَهَف",
      cardDesc: "الحبل المشدود وحلقات النار",
      ringPop: "رائع! +100",
      jumpPop: "+30",
      bagPop: "مكافأة! +150",
      bonkPop: "آوتش!"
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

  /* Retro Circus Organ & Arcade SFX */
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
    jump: () => { tone(290, 620, 0.13, "square", 0.045); tone(380, 740, 0.1, "triangle", 0.06, 0.02); },
    ring: () => { [587, 784, 988].forEach((f, i) => tone(f, f, 0.09, "triangle", 0.07, i * 0.045)); },
    bag: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.1, "triangle", 0.07, i * 0.05)); },
    clear: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.16, "triangle", 0.07, i * 0.08)); },
    hurt: () => { tone(220, 70, 0.25, "sawtooth", 0.08); tone(130, 48, 0.22, "square", 0.05, 0.04); },
    lose: () => {
      tone(293.66, 293.66, 0.24, "sawtooth", 0.06, 0.08);
      tone(277.18, 277.18, 0.24, "sawtooth", 0.06, 0.34);
      tone(261.63, 261.63, 0.24, "sawtooth", 0.06, 0.6);
      tone(246.94, 212, 0.62, "sawtooth", 0.065, 0.86);
    }
  };

  /* =========================================================
     Arena Geometry (virtual 800×460)
     ========================================================= */
  const W = 800;
  const H = 460;
  const ROPE_Y = 326;
  const FLOOR_Y = 372;
  const FINISH_DIST = 1800; // meters-ish per circus act!

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTs = 0;
  let worldTime = 0;

  let mode = "title"; // title | playing | paused | stageClear | gameover
  let stageIdx = 0; // 0 = Tightrope, 1 = Fire Rings
  let score = 0;
  let best = getBest();
  let lives = 3;
  let dist = 0;

  const keys = { left: false, right: false, jump: false };
  let jumpBuffer = 0;
  let invuln = 0;
  let shake = 0;
  let blinkTimer = 2.1;

  // Player Cartoon R (walks along the rope / arena floor!)
  const p = {
    x: 170,
    y: 0, // height above surface (0 = standing)
    vy: 0,
    facing: 1,
    walkPhase: 0,
    squashX: 1,
    squashY: 1
  };

  let obstacles = []; // monkeys, red hopping monkeys, circus balls, flaming pots
  let rings = [];     // flaming vertical circles to jump THROUGH the middle!
  let bags = [];      // bonus golden star/money bags
  let spawnTimer = 0.8;
  let ringTimer = 2.4;
  let bagTimer = 3.2;

  let particles = [];
  let popups = [];

  const surfaceY = () => (stageIdx === 0 ? ROPE_Y : FLOOR_Y);

  function addPop(x, y, text, color = "#fde047") {
    popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function burst(x, y, colors, count = 12, spd = 190) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = spd * (0.4 + Math.random() * 0.75);
      particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 50,
        r: 4 + Math.random() * 4.5,
        color: colors[i % colors.length],
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  function updateHud() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("ropeScore", String(score));
    set("ropeJumps", `${stageIdx + 1}/2`);
    set("ropeLives", "♥".repeat(Math.max(0, lives)) || "—");
    set("ropeBest", String(best));

    const fill = document.getElementById("circusProgFill");
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, (dist / FINISH_DIST) * 100))}%`;

    document.querySelectorAll("#circusTabs [data-cstage]").forEach((btn) => {
      const s = Number(btn.getAttribute("data-cstage"));
      btn.classList.toggle("is-active", s === stageIdx);
    });
  }

  function showOverlay() {
    const d = I18N[getLang()];
    const ov = document.getElementById("ropeOverlay");
    const title = document.getElementById("ropeOvTitle");
    const desc = document.getElementById("ropeOvDesc");
    const btn = document.getElementById("ropeOvBtn");
    const pauseBtn = document.getElementById("ropePauseBtn");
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
    } else if (mode === "stageClear") {
      if (title) title.textContent = d.stageClear(stageIdx + 1);
      if (desc) desc.textContent = d.stageClearDesc;
      if (btn) btn.textContent = d.nextStageBtn;
    } else {
      if (title) title.textContent = `${d.overTitle} (${score})`;
      if (desc) desc.textContent = d.overDesc;
      if (btn) btn.textContent = d.playAgain;
    }
  }

  function loadStage(idx, resetScore = false) {
    stageIdx = idx % 2;
    dist = 0;
    if (resetScore) {
      score = 0;
      lives = 3;
    }
    p.x = 175;
    p.y = 0;
    p.vy = 0;
    p.facing = 1;
    p.squashX = 1;
    p.squashY = 1;
    jumpBuffer = 0;
    invuln = 0.8;
    shake = 0;
    obstacles = [];
    rings = [];
    bags = [];
    particles = [];
    popups = [];
    spawnTimer = 0.7;
    ringTimer = stageIdx === 0 ? 2.4 : 1.0;
    bagTimer = 2.8;
    updateHud();
  }

  function triggerJump() {
    if (mode !== "playing") return;
    keys.jump = true;
    jumpBuffer = 0.14;
  }

  function pauseGame() {
    keys.left = false;
    keys.right = false;
    keys.jump = false;
    if (mode === "playing") {
      mode = "paused";
      showOverlay();
    }
  }

  function startLoop() {
    if (rafId) return;
    lastTs = 0;
    rafId = requestAnimationFrame(loop);
  }

  function takeHit() {
    if (invuln > 0) return;
    lives -= 1;
    invuln = 1.35;
    shake = 0.3;
    SFX.hurt();
    burst(p.x, surfaceY() - p.y - 26, ["#fb7185", "#fde047", "#ffffff"], 18, 220);
    addPop(p.x, surfaceY() - p.y - 76, I18N[getLang()].bonkPop, "#fb7185");
    updateHud();
    if (lives <= 0) {
      SFX.lose();
      if (score > best) { best = score; setBest(best); }
      mode = "gameover";
      updateHud();
      showOverlay();
    }
  }

  function spawnObstacle() {
    if (stageIdx === 0) {
      // Tightrope: blue monkey, faster jumping red monkey, or rolling striped ball!
      const r = Math.random();
      if (r < 0.45) {
        obstacles.push({ kind: "monkey", x: W + 45, y: 0, vy: 0, speed: 195 + Math.random() * 45, cleared: false, phase: 0 });
      } else if (r < 0.76) {
        obstacles.push({ kind: "ball", x: W + 45, y: 0, vy: 0, speed: 235 + Math.random() * 35, cleared: false, phase: 0 });
      } else {
        obstacles.push({ kind: "redMonkey", x: W + 45, y: 0, vy: 0, speed: 215, jumpCd: 0.7 + Math.random() * 0.5, cleared: false, phase: 0 });
      }
    } else {
      // Fire Rings stage: flaming pots sitting on the circus floor
      obstacles.push({ kind: "pot", x: W + 50, y: 0, vy: 0, speed: 185, cleared: false, phase: 0 });
    }
  }

  function spawnRing() {
    // Classic vertical flaming hoop — jump cleanly through the open middle!
    rings.push({
      x: W + 85,
      centerY: stageIdx === 0 ? ROPE_Y - 78 : FLOOR_Y - 88,
      rx: 26,
      ry: 68,
      speed: stageIdx === 0 ? 170 : 185,
      passed: false,
      hit: false
    });
  }

  function spawnBag() {
    bags.push({
      x: W + 50,
      y: surfaceY() - 108 - Math.random() * 30,
      speed: 175
    });
  }

  function update(dt) {
    worldTime += dt;
    blinkTimer -= dt;
    if (blinkTimer < -0.14) blinkTimer = 2.2 + Math.random() * 2.2;
    if (shake > 0) shake = Math.max(0, shake - dt);

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
      else { pt.vy += 420 * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; }
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.life -= dt;
      if (pp.life <= 0) popups.splice(i, 1);
      else pp.y -= 48 * dt;
    }

    if (mode !== "playing") return;

    if (invuln > 0) invuln = Math.max(0, invuln - dt);
    if (jumpBuffer > 0) jumpBuffer = Math.max(0, jumpBuffer - dt);

    // Classic tightrope walking + responsive arcade horizontal control
    const scrollSpd = 128;
    const moveSpd = 240;
    if (keys.left && !keys.right) { p.x -= moveSpd * dt; p.facing = -1; }
    else if (keys.right && !keys.left) { p.x += moveSpd * dt; p.facing = 1; }
    p.x = Math.max(70, Math.min(370, p.x));
    p.walkPhase += dt * (keys.right ? 14 : keys.left ? 6 : 9.5);

    dist += scrollSpd * dt * (keys.right ? 1.2 : 1);
    updateHud();

    if (dist >= FINISH_DIST) {
      score += 300;
      if (score > best) { best = score; setBest(best); }
      SFX.clear();
      burst(p.x, surfaceY() - 60, ["#fde047", "#fb7185", "#5eead4", "#ffffff"], 28, 260);
      mode = "stageClear";
      updateHud();
      showOverlay();
      return;
    }

    // Crisp classic circus jump physics
    if (jumpBuffer > 0 && p.y <= 0.5) {
      p.vy = 540;
      jumpBuffer = 0;
      p.squashX = 0.78;
      p.squashY = 1.25;
      SFX.jump();
    }
    if (!keys.jump && p.vy > 280) p.vy -= 900 * dt;
    if (p.y > 0 || p.vy > 0) {
      p.vy -= 1280 * dt;
      p.y += p.vy * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        p.squashX = 1.22;
        p.squashY = 0.8;
      }
    }
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 13);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 13);

    // Spawners
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnObstacle();
      spawnTimer = stageIdx === 0 ? (1.35 + Math.random() * 0.95) : (1.75 + Math.random() * 0.9);
    }
    ringTimer -= dt;
    if (ringTimer <= 0) {
      spawnRing();
      ringTimer = stageIdx === 0 ? (4.4 + Math.random() * 1.4) : (2.35 + Math.random() * 0.75);
    }
    bagTimer -= dt;
    if (bagTimer <= 0) {
      spawnBag();
      bagTimer = 4.2 + Math.random() * 2.0;
    }

    const sy = surfaceY();
    const dict = I18N[getLang()];

    // Player body box
    const pTop = sy - p.y - 52;
    const pBot = sy - p.y;
    const pLeft = p.x - 16;
    const pRight = p.x + 16;

    // Obstacles (monkeys, red acrobats, rolling balls, fire pots)
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.x -= o.speed * dt;
      o.phase += dt * 11;
      if (o.kind === "redMonkey") {
        o.jumpCd -= dt;
        if (o.jumpCd <= 0 && o.y <= 0) {
          o.vy = 320;
          o.jumpCd = 1.15;
        }
        if (o.y > 0 || o.vy > 0) {
          o.vy -= 1100 * dt;
          o.y = Math.max(0, o.y + o.vy * dt);
        }
      }
      if (o.x < -70) { obstacles.splice(i, 1); continue; }

      const oW = o.kind === "ball" ? 30 : 34;
      const oH = o.kind === "pot" ? 36 : o.kind === "ball" ? 30 : 38;
      const oLeft = o.x - oW / 2 + 4;
      const oRight = o.x + oW / 2 - 4;
      const oTop = sy - o.y - oH + 6;
      const oBot = sy - o.y;

      const hit = pLeft < oRight && pRight > oLeft && pTop < oBot && pBot > oTop;
      if (hit) {
        obstacles.splice(i, 1);
        takeHit();
        if (mode !== "playing") return;
      } else if (!o.cleared && o.x + oW / 2 < pLeft) {
        o.cleared = true;
        score += 30;
        if (score > best) { best = score; setBest(best); }
        addPop(o.x, sy - o.y - 54, dict.jumpPop, "#5eead4");
        updateHud();
      }
    }

    // Flaming Circles (Rings!) — Jump cleanly through the middle!
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.x -= rg.speed * dt;
      if (rg.x < -90) { rings.splice(i, 1); continue; }

      const dx = Math.abs(rg.x - p.x);
      if (dx < 18 && !rg.hit) {
        const ringTop = rg.centerY - rg.ry;
        const ringBot = rg.centerY + rg.ry;
        // Player passes inside the vertical opening of the hoop!
        const hitBottomFire = pBot > ringBot - 16 && pTop < ringBot + 10;
        const hitTopFire = pTop < ringTop + 14 && pBot > ringTop - 10;

        if (hitBottomFire || hitTopFire) {
          rg.hit = true;
          takeHit();
          if (mode !== "playing") return;
        } else if (!rg.passed && pTop >= ringTop - 4 && pBot <= ringBot + 4) {
          rg.passed = true;
          score += 100;
          if (score > best) { best = score; setBest(best); }
          SFX.ring();
          burst(rg.x, rg.centerY, ["#fde047", "#fb923c", "#ffffff"], 12, 180);
          addPop(rg.x, ringTop - 14, dict.ringPop, "#fde047");
          updateHud();
        }
      }
    }

    // Bonus golden money bags / stars
    for (let i = bags.length - 1; i >= 0; i--) {
      const b = bags[i];
      b.x -= b.speed * dt;
      if (b.x < -50) { bags.splice(i, 1); continue; }
      const hit = Math.abs(b.x - p.x) < 28 && Math.abs(b.y - (sy - p.y - 28)) < 36;
      if (hit) {
        bags.splice(i, 1);
        score += 150;
        if (score > best) { best = score; setBest(best); }
        SFX.bag();
        burst(b.x, b.y, ["#fde047", "#ffffff"], 12, 170);
        addPop(b.x, b.y - 18, dict.bagPop, "#fde047");
        updateHud();
      }
    }
  }

  /* =========================================================
     Big-Top Cartoon Circus Renderer
     ========================================================= */
  function drawBigTop() {
    // Classic red & cream circus tent stripes!
    const stripeW = 80;
    for (let i = 0; i < Math.ceil(W / stripeW) + 1; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#be123c" : "#9f1239";
      ctx.fillRect(i * stripeW, 0, stripeW, H);
    }

    // Warm golden spotlight cones beaming down on Cartoon R
    const spotGrad = ctx.createLinearGradient(p.x, 0, p.x, H);
    spotGrad.addColorStop(0, "rgba(254, 240, 138, 0.36)");
    spotGrad.addColorStop(1, "rgba(254, 240, 138, 0.04)");
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.moveTo(p.x - 42, 0);
    ctx.lineTo(p.x + 42, 0);
    ctx.lineTo(p.x + 150, H);
    ctx.lineTo(p.x - 150, H);
    ctx.closePath();
    ctx.fill();

    // Scalloped cream/gold marquee canopy at top with blinking bulbs
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    for (let x = 0; x < W; x += 64) {
      ctx.beginPath();
      ctx.arc(x + 32, 0, 34, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
      const lit = (Math.floor(worldTime * 4) + x / 64) % 2 === 0;
      ctx.fillStyle = lit ? "#ffffff" : "#f59e0b";
      ctx.beginPath(); ctx.arc(x + 32, 20, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde047";
    }

    // Cheering silhouetted cartoon crowd along lower stands
    const crowdY = stageIdx === 0 ? 404 : 395;
    ctx.fillStyle = "#4c0519";
    ctx.fillRect(0, crowdY - 24, W, H - crowdY + 40);
    for (let i = 0; i < 24; i++) {
      const cx = i * 36 + 12;
      const bounce = Math.abs(Math.sin(worldTime * 4.5 + i * 0.9)) * 4;
      ctx.fillStyle = i % 3 === 0 ? "#881337" : "#6b0d2c";
      ctx.beginPath(); ctx.arc(cx, crowdY - 12 - bounce, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(cx - 12, crowdY - 2 - bounce, 24, 24, 8); ctx.fill();
    }

    if (stageIdx === 0) {
      // Classic High Tightrope!
      // Wooden support poles off-sides scrolling subtly
      const postShift = -(dist * 1.1) % 340;
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.fillRect(36, ROPE_Y - 12, 16, H - ROPE_Y + 20);
      ctx.strokeRect(36, ROPE_Y - 12, 16, H - ROPE_Y + 20);
      ctx.fillRect(W - 52, ROPE_Y - 12, 16, H - ROPE_Y + 20);
      ctx.strokeRect(W - 52, ROPE_Y - 12, 16, H - ROPE_Y + 20);

      // Thick braided golden tightrope
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(0, ROPE_Y + 2); ctx.lineTo(W, ROPE_Y + 2); ctx.stroke();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, ROPE_Y + 1); ctx.lineTo(W, ROPE_Y + 1); ctx.stroke();
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 10]);
      ctx.lineDashOffset = -postShift;
      ctx.beginPath(); ctx.moveTo(0, ROPE_Y + 1); ctx.lineTo(W, ROPE_Y + 1); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Circus Arena Sawdust Ring Floor for Fire Rings Act!
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
      ctx.beginPath(); ctx.moveTo(0, FLOOR_Y); ctx.lineTo(W, FLOOR_Y); ctx.stroke();

      // Scrolling carpet stripes
      const off = (dist * 1.45) % 90;
      ctx.fillStyle = "#14b8a6";
      for (let x = -off; x < W + 90; x += 90) {
        ctx.fillRect(x, FLOOR_Y + 6, 44, 14);
      }
      ctx.fillStyle = "#fde047";
      ctx.fillRect(0, FLOOR_Y + 20, W, 6);
    }

    // Finish podium banner approaching at the end of the act!
    const remaining = FINISH_DIST - dist;
    if (remaining < 620) {
      const fx = p.x + remaining * 1.1;
      ctx.fillStyle = "#14b8a6";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(fx - 26, surfaceY() - 28, 52, 32, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.font = "700 13px 'Fredoka', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("WIN!", fx, surfaceY() - 8);
    }
  }

  function drawRingBack(rg) {
    // Left (back) half of flaming vertical hoop
    const flick = Math.sin(worldTime * 22 + rg.x) * 3;
    ctx.save();
    ctx.translate(rg.x, rg.centerY);
    ctx.strokeStyle = "#ea580c";
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.ellipse(0, 0, rg.rx, rg.ry, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(0, 0, rg.rx, rg.ry, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    // Cute flame licks top & bottom
    [[-6, -rg.ry - 6 - flick], [0, -rg.ry - 10 + flick], [4, rg.ry + 6 + flick]].forEach(([fx, fy]) => {
      ctx.fillStyle = "#fb923c";
      ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawRingFront(rg) {
    // Right (front) half so Cartoon R visibly leaps RIGHT THROUGH the circle!
    ctx.save();
    ctx.translate(rg.x, rg.centerY);
    ctx.strokeStyle = "#ea580c";
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.ellipse(0, 0, rg.rx, rg.ry, 0, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(0, 0, rg.rx, rg.ry, 0, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.restore();
  }

  function drawObstacle(o) {
    const sy = surfaceY();
    ctx.save();
    ctx.translate(o.x, sy - o.y);

    if (o.kind === "ball") {
      // Rolling colorful striped circus ball
      ctx.translate(0, -16);
      ctx.rotate(-o.phase * 0.6);
      ctx.fillStyle = "#38bdf8";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(0, 0, 16, -0.5, 1.3); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fb7185";
      ctx.beginPath(); ctx.arc(0, 0, 16, 2.2, 3.8); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
    } else if (o.kind === "pot") {
      // Classic burning circus fire pot!
      const flick = Math.sin(worldTime * 20 + o.x) * 4;
      // Flames
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.quadraticCurveTo(-8, -50 - flick, 0, -34);
      ctx.quadraticCurveTo(8, -56 + flick, 14, -22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(0, -30, 8 + flick * 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Iron pot
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-16, -24, 32, 24, [4, 4, 12, 12]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(-14, -18, 28, 4);
    } else {
      // Classic Circus Monkey (blue runner or faster hopping red monkey!)
      const isRed = o.kind === "redMonkey";
      const hop = Math.abs(Math.sin(o.phase)) * 5;
      ctx.translate(0, -hop);
      const bodyCol = isRed ? "#ef4444" : "#3b82f6";

      // Curly tail
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(14, -14, 8, Math.PI * 1.1, Math.PI * 0.3); ctx.stroke();

      // Feet
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.ellipse(-7, -3, 6, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(7, -3, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Round monkey body
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -18, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Ears
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.arc(-13, -24, 5, 0, Math.PI * 2); ctx.arc(13, -24, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Face mask
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.ellipse(-2, -18, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-5, -20, 2, 0, Math.PI * 2); ctx.arc(1, -20, 2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-2, -15, 4, 0.2, Math.PI - 0.2); ctx.stroke();
    }

    ctx.restore();
  }

  function drawBag(b) {
    ctx.save();
    ctx.translate(b.x, b.y + Math.sin(worldTime * 5 + b.x * 0.03) * 5);
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 4, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(7, -7); ctx.lineTo(4, -14); ctx.lineTo(-4, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#b45309";
    ctx.font = "700 13px 'Fredoka', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("★", 0, 5);
    ctx.restore();
  }

  function drawCartoonR() {
    const sy = surfaceY();
    // Contact shadow on the tightrope / floor
    const shScale = Math.max(0.35, 1 - p.y / 170);
    ctx.fillStyle = "rgba(16, 54, 48, 0.3)";
    ctx.beginPath(); ctx.ellipse(p.x, sy + 2, 18 * shScale, 5 * shScale, 0, 0, Math.PI * 2); ctx.fill();

    if (invuln > 0 && Math.floor(invuln * 14) % 2 === 0) return;

    const blinking = blinkTimer < 0;
    const inAir = p.y > 3;
    const swing = Math.sin(p.walkPhase) * 8;

    ctx.save();
    ctx.translate(p.x, sy - p.y);
    ctx.scale(p.facing * p.squashX, p.squashY);

    // Orange sneakers
    const shoe = (sx, sy2) => {
      ctx.fillStyle = "#f97316";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(sx - 8, sy2 - 7, 17, 10, 5); ctx.fill(); ctx.stroke();
    };
    shoe(-7 - swing * 0.5, -2 - (inAir ? 6 : 0));
    shoe(6 + swing * 0.5, -2 - (inAir ? 6 : 0));

    // Cartoon "R" body
    ctx.font = "700 50px 'Fredoka', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.strokeText("R", 0, -25);
    ctx.fillStyle = "#14b8a6";
    ctx.fillText("R", 0, -25);

    // White gloves balancing wide on the tightrope!
    const armY = inAir ? -38 : -26;
    [[-21, armY + swing * 0.25], [21, armY - swing * 0.25]].forEach(([gx, gy]) => {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(gx, gy, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Expressive eyes
    const ey = -31;
    if (blinking) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-7, ey); ctx.lineTo(-1, ey); ctx.moveTo(4, ey); ctx.lineTo(10, ey); ctx.stroke();
    } else {
      [-4, 7].forEach((ex) => {
        ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(ex, ey, 4.6, 5.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(ex + 1.2, ey + 0.5, 2.4, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Little yellow circus/safety cap!
    ctx.save();
    ctx.translate(0, -45);
    ctx.rotate(-0.12);
    ctx.fillStyle = "#facc15"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 12.5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.roundRect(-14, -2, 29, 5, 2.5); ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function draw() {
    if (!ctx) return;
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);

    drawBigTop();
    for (const rg of rings) drawRingBack(rg);
    for (const b of bags) drawBag(b);
    for (const o of obstacles) drawObstacle(o);
    drawCartoonR();
    for (const rg of rings) drawRingFront(rg);

    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const pp of popups) {
      ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
      ctx.font = "700 20px 'Fredoka', sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = "round";
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function loop(ts) {
    const panel = document.querySelector('[data-game-panel="rope"]');
    if (panel && panel.hidden) { rafId = null; return; }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.034, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function bindHold(el, onDown, onUp) {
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
    const rel = (e) => {
      if (!active.has(e.pointerId)) return;
      active.delete(e.pointerId);
      if (active.size === 0) {
        el.classList.remove("is-pressed");
        onUp();
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", rel);
    el.addEventListener("pointercancel", rel);
    el.addEventListener("lostpointercapture", rel);
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  function applyLang() {
    const d = I18N[getLang()];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("ropePill", d.pill);
    set("ropeTitle", d.title);
    set("ropeSub", d.sub);
    set("ropeScoreLbl", d.score);
    set("ropeJumpsLbl", d.stage);
    set("ropeLivesLbl", d.lives);
    set("ropeBestLbl", d.best);
    set("circusTabRope", d.tabRope);
    set("circusTabRings", d.tabRings);
    set("ropeJumpBtn", d.jumpBtn);
    set("ropeHint", d.hint);
    set("tileRopeTitle", d.cardTitle);
    set("tileRopeDesc", d.cardDesc);
    updateHud();
    showOverlay();
  }

  function init() {
    canvas = document.getElementById("ropeCanvas");
    ctx = canvas ? canvas.getContext("2d") : null;
    if (!canvas || !ctx) return;

    loadStage(0, true);

    document.querySelectorAll("#circusTabs [data-cstage]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = Number(btn.getAttribute("data-cstage")) || 0;
        loadStage(s, false);
        mode = "playing";
        showOverlay();
        startLoop();
      });
    });

    document.getElementById("ropeOvBtn")?.addEventListener("click", () => {
      if (mode === "title" || mode === "gameover") loadStage(stageIdx, true);
      else if (mode === "stageClear") loadStage((stageIdx + 1) % 2, false);
      mode = "playing";
      showOverlay();
      startLoop();
    });
    document.getElementById("ropePauseBtn")?.addEventListener("click", pauseGame);

    bindHold(document.getElementById("circusLeft"), () => { keys.left = true; }, () => { keys.left = false; });
    bindHold(document.getElementById("circusRight"), () => { keys.right = true; }, () => { keys.right = false; });
    bindHold(document.getElementById("ropeJumpBtn"), triggerJump, () => { keys.jump = false; });

    canvas.addEventListener("pointerdown", (e) => {
      if (mode !== "playing") return;
      e.preventDefault();
      triggerJump();
    });

    document.addEventListener("keydown", (e) => {
      const panel = document.querySelector('[data-game-panel="rope"]');
      if (!panel || panel.hidden) return;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
      if ((e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") && !e.repeat) {
        triggerJump();
      }
      if ((e.key === "p" || e.key === "P" || e.key === "Escape") && !e.repeat) {
        if (mode === "playing") pauseGame();
        else if (mode === "paused") { mode = "playing"; showOverlay(); startLoop(); }
      }
    });
    document.addEventListener("keyup", (e) => {
      const panel = document.querySelector('[data-game-panel="rope"]');
      if (!panel || panel.hidden) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") keys.jump = false;
    });

    document.querySelectorAll(".arcade-game-tile[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-game") === "rope") {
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
