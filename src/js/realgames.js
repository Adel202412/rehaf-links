(() => {
  "use strict";

  const LANG_KEY = "rehaf_lang";
  const BEST_PREFIX = "rehaf_rg_";

  const getLang = () => {
    const l = document.documentElement.lang;
    if (l === "ar" || l === "en") return l;
    try { return localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en"; } catch { return "en"; }
  };
  const tr = (en, ar) => (getLang() === "ar" ? ar : en);
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function getBest(key) {
    try {
      const v = Number(localStorage.getItem(BEST_PREFIX + key));
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch { return 0; }
  }
  function setBest(key, val) {
    const cur = getBest(key);
    if (val > cur) {
      try { localStorage.setItem(BEST_PREFIX + key, String(val)); } catch {}
      return val;
    }
    return cur;
  }

  let actx = null;
  const muted = () => document.getElementById("arcadeMuteBtn")?.getAttribute("aria-pressed") === "true";
  function tone(freq, dur = 0.09, type = "triangle", vol = 0.055, delay = 0) {
    if (muted()) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!actx) actx = new Ctx();
      if (actx.state === "suspended") actx.resume().catch(() => {});
      const t = actx.currentTime + delay;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch {}
  }
  const sfx = {
    ring: () => { tone(987, 0.06, "triangle", 0.06, 0); tone(1318, 0.14, "triangle", 0.06, 0.055); },
    jump: () => { tone(320, 0.07, "square", 0.035, 0); tone(560, 0.11, "square", 0.035, 0.05); },
    pop: () => tone(680, 0.06, "triangle", 0.05),
    zap: () => { tone(160, 0.12, "sawtooth", 0.05, 0); tone(95, 0.18, "sawtooth", 0.045, 0.07); },
    win: () => {
      tone(523.25, 0.11, "triangle", 0.08, 0);
      tone(659.25, 0.11, "triangle", 0.08, 0.09);
      tone(783.99, 0.12, "triangle", 0.08, 0.18);
      tone(1046.5, 0.38, "triangle", 0.09, 0.27);
      tone(783.99, 0.36, "sine", 0.05, 0.27);
    },
    lose: () => {
      tone(293.66, 0.24, "sawtooth", 0.055, 0);
      tone(277.18, 0.24, "sawtooth", 0.055, 0.26);
      tone(261.63, 0.24, "sawtooth", 0.055, 0.52);
      tone(246.94, 0.58, "sawtooth", 0.06, 0.78);
      tone(220.0, 0.52, "triangle", 0.045, 0.86);
    },
    hit: () => tone(240, 0.07, "square", 0.045),
    click: () => tone(520, 0.04, "sine", 0.03),
  };

  let activeId = null;
  let cleanups = [];
  function runCleanups() {
    while (cleanups.length) {
      try { cleanups.pop()(); } catch {}
    }
  }
  const onClean = (fn) => cleanups.push(fn);
  const stage = () => document.getElementById("realArcadeStage");

  function headHtml(g, stats = []) {
    const sh = stats.map((s) => `<div class="pro-stat"><span>${esc(s.label)}</span><strong>${esc(s.val)}</strong></div>`).join("");
    return `
      <div class="pro-head">
        <div class="min-w-0">
          <span class="pro-kicker">${esc(g.tag[getLang()])}</span>
          <h2 class="pro-title mt-1">${esc(g.title[getLang()])}</h2>
          <p class="pro-sub">${esc(g.desc[getLang()])}</p>
        </div>
        ${sh ? `<div class="pro-stats" dir="ltr">${sh}</div>` : ""}
      </div>
    `;
  }
  const msgHtml = (k, t) => (t ? `<div class="pro-msg ${k === "good" ? "is-good" : k === "bad" ? "is-bad" : "is-info"}">${esc(t)}</div>` : "");

  const INK = "#103630";

  // Exact REHAF Run Cartoon "R" mascot (teal R, orange sneakers, white gloves, expressive eyes!)
  function drawCartoonR(ctx, cx, cy, opts = {}) {
    const {
      scale = 0.72,
      facing = 1,
      phase = 0,
      moving = false,
      airborne = false,
      power = false,
      lean = 0,
      rotate = 0,
      chomp = false,
      color = null,
    } = opts;
    const swing = moving ? Math.sin(phase) * 9 : airborne ? 7 : 0;
    const bob = moving ? Math.abs(Math.sin(phase)) * 3.5 : 0;

    ctx.save();
    ctx.translate(cx, cy);
    if (rotate) ctx.rotate(rotate);
    ctx.scale(facing * scale, scale);
    ctx.translate(0, 22 - bob); // anchor around center of the R body

    if (power) {
      const pulse = 1 + Math.sin(phase * 1.8) * 0.1;
      ctx.fillStyle = "rgba(253, 224, 71, 0.36)";
      ctx.beginPath(); ctx.arc(0, -24, 31 * pulse, 0, Math.PI * 2); ctx.fill();
    }

    // Orange cartoon sneakers
    const shoe = (sx, sy) => {
      ctx.save(); ctx.translate(sx, sy);
      ctx.fillStyle = "#f97316"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-8, -7, 18, 10, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(-5, -1, 12, 3);
      ctx.restore();
    };
    shoe(-8 - swing * 0.65, -3 - Math.max(0, -swing * 0.3));
    shoe(6 + swing * 0.65, -3 - Math.max(0, swing * 0.3));

    ctx.rotate(lean);

    // Chunky glossy Cartoon "R"
    const fill = color || (power ? (Math.floor(phase * 2) % 2 === 0 ? "#fde047" : "#fb7185") : "#14b8a6");
    ctx.font = "700 49px 'Fredoka', 'Source Sans 3', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.strokeText("R", 0, -25);
    ctx.fillStyle = fill;
    ctx.fillText("R", 0, -25);

    // Swinging white cartoon gloves
    const glove = (gx, gy) => {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(gx, gy, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    };
    glove(-18 + swing * 0.5, -24 - Math.abs(swing) * 0.25);
    glove(18 - swing * 0.5, -24 + Math.abs(swing) * 0.25);

    // Expressive cartoon eyes
    const eyeY = -31;
    [-4, 7].forEach((ex) => {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(ex, eyeY, 4.8, 5.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + 1.4, eyeY + 0.4, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(ex + 2.2, eyeY - 1.2, 1.1, 0, Math.PI * 2); ctx.fill();
    });

    // Rosy blush
    ctx.fillStyle = "rgba(251, 113, 133, 0.7)";
    ctx.beginPath();
    ctx.ellipse(-9, -25, 3, 1.8, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -25, 3, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dynamic smile / chomp mouth
    if (airborne || chomp) {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(2, -22, 4.2, chomp ? 5 : 4, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(2, -25, 5, 0.25, Math.PI - 0.25); ctx.stroke();
    }
    ctx.restore();
  }

  // Bouncing cartoon letter ("E", "H", "A", "F") for Maze Chomp
  function drawLetterGhost(ctx, cx, cy, ch, color, scared, phase = 0) {
    const bob = Math.sin(phase) * 2;
    const wiggle = scared ? Math.sin(phase * 3) * 0.14 : 0;
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.rotate(wiggle);

    // Little feet
    ctx.fillStyle = scared ? "#1e3a8a" : "#ffffff";
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-5, 11, 4, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(5, 11, 4, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Chunky letter body
    ctx.font = "900 28px 'Fredoka', 'Source Sans 3', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round"; ctx.strokeStyle = scared ? "#ffffff" : INK; ctx.lineWidth = 6;
    ctx.strokeText(ch, 0, 0);
    ctx.fillStyle = scared ? "#2563eb" : color;
    ctx.fillText(ch, 0, 0);

    // Tiny eyes
    [-4, 4].forEach((ex) => {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(ex, -4, scared ? 2.8 : 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = scared ? "#fde047" : INK;
      ctx.beginPath(); ctx.arc(ex + (scared ? 0 : 0.6), -4, 1.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  const GAMES = [
    { id: "rg_circuit", icon: "⚡", tag: { en: "EveryCircuit Lab", ar: "مختبر تفاعلي" }, title: { en: "EveryCircuit Pro Lab", ar: "مختبر الدوائر التفاعلي" }, desc: { en: "Live Bench + rotary dial + scope, Spec Puzzles, Fault Hunt, Color Rush & Logic!", ar: "مخططات حية متوهجة + مؤشر دوّار + أوسيلوسكوب + ألغاز وأعطال وألوان المقاومات!" } },
    { id: "rg_sonic", icon: "R", tag: { en: "Sega 16-Bit", ar: "سيجا كلاسيك" }, title: { en: "Emerald Sprint", ar: "عدّاء الزمرد R" }, desc: { en: "Sprint with Cartoon R across Emerald Hill for rings & springs!", ar: "اركض مع حرف R واجمع الخواتم الذهبية والنوابض!" } },
    { id: "rg_tetris", icon: "🧱", tag: { en: "Arcade Classic", ar: "أركيد" }, title: { en: "Block Stack", ar: "تكديس المكعبات" }, desc: { en: "Rotate & drop falling blocks with ghost landing preview!", ar: "دوّر وأسقط المكعبات وامسح الصفوف!" } },
    { id: "rg_frogger", icon: "🐸", tag: { en: "Sega Classic", ar: "سيجا" }, title: { en: "River Crossing", ar: "عبور النهر" }, desc: { en: "Hop Cartoon R past traffic & ride logs to the lily pads!", ar: "اقفز بحرف R فوق السيارات واركب الجذوع!" } },
    { id: "rg_pacman", icon: "😋", tag: { en: "REHAF Maze", ar: "متاهة رَهَف" }, title: { en: "R Eats E·H·A·F", ar: "R يأكل E·H·A·F" }, desc: { en: "Grab power orbs & chomp letters E, H, A, F with Cartoon R!", ar: "التقط الكرات المضيئة واجعل R يأكل E و H و A و F!" } },
    { id: "rg_asteroids", icon: "☄️", tag: { en: "Vector Arcade", ar: "فضاء" }, title: { en: "Astro Drift", ar: "حطام النيازك" }, desc: { en: "Pilot Cartoon R's rocket & blast splitting space rocks!", ar: "وجّه مركبة R ودمّر النيازك المتحركة!" } },
    { id: "rg_codebot", icon: "🤖", tag: { en: "Coding Game", ar: "برمجة حية" }, title: { en: "CodeBot Factory", ar: "برمجة الروبوت R" }, desc: { en: "Program Cartoon R with commands & watch it run!", ar: "برمج حركة R وشاهده ينفّذ الأوامر!" } },
    { id: "rg_gantt", icon: "🏙️", tag: { en: "SimCity + RPG", ar: "محاكاة مدينة" }, title: { en: "Project City (SimCity)", ar: "مدينة المشاريع (SimCity)" }, desc: { en: "Isometric city builder! Roads, power, water, trucks, fires + Story RPG mode!", ar: "ابنِ مدينتك الهندسية ثلاثية الأبعاد مع الطرق والكهرباء والماء + وضع القصة RPG!" } },
    { id: "rg_bubbles", icon: "🎯", tag: { en: "Puzzle Action", ar: "تصويب" }, title: { en: "Bubble Cannon", ar: "مدفع الفقاعات" }, desc: { en: "Aim with Cartoon R & pop 3+ matching bubbles!", ar: "صوّب مع R وفرقع 3 فقاعات متشابهة!" } },
    { id: "rg_hockey", icon: "🏒", tag: { en: "Physics Duel", ar: "تحدي" }, title: { en: "Neon Air Hockey", ar: "هوكي النيون" }, desc: { en: "Fast glowing puck physics vs a smart arcade goalie!", ar: "مباراة هوكي سريعة ضد الذكاء الاصطناعي!" } },
  ];

  // =========================================================
  // 1. CIRCUIT FLOW LAB (Interactive Breadboard + Live Electrons!)
  // =========================================================
  function mountCircuitLab(g) {
    const box = stage();
    const COLS = 6, ROWS = 5, CELL = 76;
    const LEVELS = [
      {
        name: { en: "1 · Light the LED", ar: "1 · أضئ المصباح" },
        hint: { en: "Connect Battery (+) to LED and back to (−) using Wire.", ar: "اربط البطارية بالمصباح ذهاباً وإياباً بالأسلاك." },
        needR: false, needC: false, needSw: false,
        bat: [0, 2], led: [5, 2],
      },
      {
        name: { en: "2 · Protect the LED!", ar: "2 · احمِ المصباح بمقاومة!" },
        hint: { en: "Too much current! Put a RESISTOR in the path so the LED glows safely.", ar: "التيار عالٍ! ضع مقاومة (Resistor) في المسار لحماية الليد." },
        needR: true, needC: false, needSw: false,
        bat: [0, 2], led: [5, 2],
      },
      {
        name: { en: "3 · Add a Switch", ar: "3 · أضف مفتاح تحكم" },
        hint: { en: "Include both a RESISTOR and a SWITCH, then toggle the switch ON/OFF!", ar: "ضع مقاومة ومفتاحاً ثم جرّب التشغيل والإيقاف!" },
        needR: true, needC: false, needSw: true,
        bat: [0, 2], led: [5, 2],
      },
      {
        name: { en: "4 · Capacitor Hold-Up", ar: "4 · تخزين الشحنة بالمكثف" },
        hint: { en: "Place RESISTOR + SWITCH + CAPACITOR in the loop! Charge it, then flip Switch OFF to watch it keep glowing!", ar: "ضع مقاومة ومفتاحاً ومكثفاً — اشحن المكثف ثم أغلق المفتاح وشاهد الإضاءة تستمر!" },
        needR: true, needC: true, needSw: true,
        bat: [0, 2], led: [5, 2],
      },
    ];

    let lvlIdx = 0;
    let tool = "wire"; // wire | resistor | capacitor | switch | erase
    let swOn = true;
    let capCharge = 0; // 0..1
    let grid = [];
    let raf = 0, t = 0;
    let sparks = [];
    let activeLoop = []; // array of [c,r]

    function initLevel(i) {
      lvlIdx = i % LEVELS.length;
      const lv = LEVELS[lvlIdx];
      grid = Array.from({ length: ROWS }, () => Array(COLS).fill(""));
      grid[lv.bat[1]][lv.bat[0]] = "bat";
      grid[lv.led[1]][lv.led[0]] = "led";
      // Helpful starter partial wires on top & bottom so it feels inviting
      grid[1][0] = "wire"; grid[3][0] = "wire";
      grid[1][5] = "wire"; grid[3][5] = "wire";
      capCharge = 0;
      swOn = true;
      sparks = [];
      analyze();
      render();
    }

    function neighbors(c, r) {
      return [[c+1,r],[c-1,r],[c,r+1],[c,r-1]].filter(([x, y]) => x >= 0 && x < COLS && y >= 0 && y < ROWS && grid[y][x] !== "");
    }

    function findPath(start, end, forbid, requireSwOn) {
      const q = [[start]];
      const seen = new Set([start.join(",")]);
      while (q.length) {
        const path = q.shift();
        const [c, r] = path[path.length - 1];
        if (c === end[0] && r === end[1]) return path;
        for (const [nx, ny] of neighbors(c, r)) {
          const k = `${nx},${ny}`;
          if (seen.has(k)) continue;
          if (forbid && forbid.has(k)) continue;
          const cell = grid[ny][nx];
          if (requireSwOn && cell === "switch" && !swOn) continue;
          seen.add(k);
          q.push([...path, [nx, ny]]);
        }
      }
      return null;
    }

    let status = { powered: false, overload: false, hasR: false, hasC: false, hasSw: false, complete: false, msg: "" };

    function analyze() {
      const lv = LEVELS[lvlIdx];
      // Upper path: bat -> top neighbor -> led; Lower return: led -> bottom neighbor -> bat
      const topStart = [lv.bat[0], lv.bat[1] - 1];
      const topEnd = [lv.led[0], lv.led[1] - 1];
      const botStart = [lv.led[0], lv.led[1] + 1];
      const botEnd = [lv.bat[0], lv.bat[1] + 1];

      const forbidLower = new Set([`${lv.bat[0]},${lv.bat[1]}`, `${lv.led[0]},${lv.led[1]}`]);
      const pTop = findPath(topStart, topEnd, forbidLower, false);
      const topSet = new Set((pTop || []).map((p) => p.join(",")));
      const forbidUpper = new Set([...forbidLower, ...topSet]);
      const pBot = findPath(botStart, botEnd, forbidUpper, false);

      if (pTop && pBot) {
        const fullNodes = [lv.bat, ...pTop, lv.led, ...pBot];
        const parts = fullNodes.map(([c, r]) => grid[r][c]);
        const hasR = parts.includes("resistor");
        const hasC = parts.includes("capacitor");
        const hasSw = parts.includes("switch");
        const swBlocks = hasSw && !swOn;
        activeLoop = fullNodes;
        const powered = !swBlocks;
        const overload = powered && lv.needR && !hasR;
        const complete = !overload && (!lv.needR || hasR) && (!lv.needC || hasC) && (!lv.needSw || hasSw);
        status = {
          powered, overload, hasR, hasC, hasSw, complete,
          msg: overload
            ? tr("⚡ OVERCURRENT! Add a RESISTOR in the path to protect the LED!", "⚡ تيار زائد! ضع مقاومة (Resistor) في المسار لحماية الليد!")
            : swBlocks
            ? (capCharge > 0.08
              ? tr("🔋 Switch OFF — Capacitor is discharging to keep the LED dimly lit!", "🔋 المفتاح مغلق — المكثف يفرّغ شحنته لإبقاء الليد مضيئاً!")
              : tr("Switch is OFF — flip it ON to let current flow.", "المفتاح مُطفأ — شغّله ليمرّ التيار."))
            : complete
            ? tr("🎉 Circuit COMPLETE! Live electrons are flowing safely!", "🎉 الدائرة مكتملة! الإلكترونات تتدفق بأمان!")
            : lv.hint[getLang()],
        };
      } else {
        activeLoop = [];
        status = { powered: false, overload: false, hasR: false, hasC: false, hasSw: false, complete: false, msg: lv.hint[getLang()] };
      }
    }

    function render() {
      const lv = LEVELS[lvlIdx];
      box.innerHTML = `
        ${headHtml(g, [
          { label: tr("LEVEL", "المرحلة"), val: `${lvlIdx + 1}/${LEVELS.length}` },
          { label: tr("FLOW", "التيار"), val: status.overload ? "⚠️ MAX" : (status.powered || capCharge > 0.1) ? "ON" : "OFF" },
          { label: tr("CAP", "المكثف"), val: `${Math.round(capCharge * 100)}%` },
        ])}
        <div class="pro-body">
          <div class="rg-palette">
            ${[
              ["wire", "〰 Wire", "〰 سلك"],
              ["resistor", "▮ Resistor", "▮ مقاومة"],
              ["capacitor", "‖ Capacitor", "‖ مكثف"],
              ["switch", "⏻ Switch", "⏻ مفتاح"],
            ].map(([k, en, ar]) => `<button type="button" class="rg-tool ${tool === k ? "is-active" : ""}" data-tool="${k}">${esc(tr(en, ar))}</button>`).join("")}
          </div>
          <div class="pro-canvas-wrap" style="max-width:470px">
            <canvas class="pro-canvas" id="rgCvs" width="${COLS * CELL}" height="${ROWS * CELL}"></canvas>
          </div>
          <div class="text-xs opacity-80 text-center">${esc(tr("Tap/click to place · Long-press (phone/tablet) or right-click (PC) to erase", "اضغط للوضع · ضغط مطوّل (جوال/تابلت) أو كليك يمين (كمبيوتر) للمسح"))}</div>
          ${lv.needC ? `<div class="rg-meter-wrap"><div class="text-xs font-bold mb-1 text-center">${esc(tr("Capacitor Charge Tank", "شحنة المكثف"))}</div><div class="rg-meter-track"><div class="rg-meter-fill" id="capFill" style="width:${Math.round(capCharge * 100)}%"></div></div></div>` : ""}
          <div id="rgCircMsg">${msgHtml(status.overload ? "bad" : status.complete ? "good" : "info", status.msg)}</div>
          <div class="rg-pad-row">
            <button type="button" class="rg-ctrl rg-ctrl--teal" data-sw>${esc(swOn ? tr("Switch: ON", "المفتاح: تشغيل") : tr("Switch: OFF", "المفتاح: إيقاف"))}</button>
            <button type="button" class="rg-ctrl" data-clr>${esc(tr("Reset", "إعادة"))}</button>
            <button type="button" class="rg-ctrl rg-ctrl--gold" data-nxt>${esc(tr("Next Level →", "المرحلة التالية ←"))}</button>
          </div>
        </div>
      `;
      const cvs = box.querySelector("#rgCvs"), ctx = cvs.getContext("2d");

      function draw() {
        t += 0.03;
        // Charge / discharge capacitor smoothly
        if (status.powered && status.hasC && !status.overload) capCharge = clamp(capCharge + 0.012, 0, 1);
        else if (!status.powered && capCharge > 0) capCharge = clamp(capCharge - 0.008, 0, 1);
        const cf = box.querySelector("#capFill");
        if (cf) cf.style.width = `${Math.round(capCharge * 100)}%`;
        const stats = box.querySelectorAll(".pro-stat strong");
        const flowTxt = status.overload ? "⚠️ MAX" : (status.powered || capCharge > 0.1) ? "ON" : "OFF";
        const capTxt = `${Math.round(capCharge * 100)}%`;
        if (stats[1] && stats[1].textContent !== flowTxt) stats[1].textContent = flowTxt;
        if (stats[2] && stats[2].textContent !== capTxt) stats[2].textContent = capTxt;

        // PCB Background
        ctx.fillStyle = "#082d26"; ctx.fillRect(0, 0, cvs.width, cvs.height);
        ctx.strokeStyle = "rgba(94, 234, 212, 0.12)"; ctx.lineWidth = 1;
        for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, cvs.height); ctx.stroke(); }
        for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(cvs.width, y * CELL); ctx.stroke(); }
        // Pads
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          ctx.fillStyle = "rgba(253, 224, 71, 0.18)";
          ctx.beginPath(); ctx.arc(c * CELL + CELL / 2, r * CELL + CELL / 2, 4, 0, Math.PI * 2); ctx.fill();
        }
        // Top (+) and Bottom (−) guide hints
        ctx.fillStyle = "rgba(253, 224, 71, 0.55)"; ctx.font = "900 10px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("TOP (+)", 2.5 * CELL + CELL / 2, 14);
        ctx.fillText("RETURN (−)", 2.5 * CELL + CELL / 2, ROWS * CELL - 6);

        // Draw wires/connections between adjacent occupied tiles
        const litGlow = status.powered || capCharge > 0.06;
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          if (!grid[r][c]) continue;
          const cx = c * CELL + CELL / 2, cy = r * CELL + CELL / 2;
          for (const [nx, ny] of neighbors(c, r)) {
            if (nx < c || (nx === c && ny < r)) continue;
            ctx.strokeStyle = status.overload ? "#ef4444" : litGlow ? "#2dd4bf" : "#94a3b8";
            ctx.lineWidth = 7; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx * CELL + CELL / 2, ny * CELL + CELL / 2); ctx.stroke();
          }
        }

        // Draw animated electron pulses along activeLoop
        if (activeLoop.length > 2 && (status.powered || capCharge > 0.1)) {
          const total = activeLoop.length;
          const speed = status.overload ? 3.8 : status.powered ? 1.4 : 0.6;
          for (let i = 0; i < 10; i++) {
            const pos = ((t * speed + i * (total / 10)) % total);
            const idx = Math.floor(pos), nxt = (idx + 1) % total, frac = pos - idx;
            const [c1, r1] = activeLoop[idx], [c2, r2] = activeLoop[nxt];
            const px = (c1 + (c2 - c1) * frac) * CELL + CELL / 2;
            const py = (r1 + (r2 - r1) * frac) * CELL + CELL / 2;
            ctx.fillStyle = status.overload ? "#fca5a5" : "#fde047";
            ctx.shadowColor = status.overload ? "#ef4444" : "#fde047";
            ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
          }
        }

        // Draw components
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const part = grid[r][c]; if (!part) continue;
          const cx = c * CELL + CELL / 2, cy = r * CELL + CELL / 2;
          if (part === "bat") {
            ctx.fillStyle = "#1e293b"; ctx.fillRect(cx - 22, cy - 26, 44, 52);
            ctx.strokeStyle = "#fde047"; ctx.lineWidth = 3; ctx.strokeRect(cx - 22, cy - 26, 44, 52);
            ctx.fillStyle = "#ef4444"; ctx.fillRect(cx - 10, cy - 32, 20, 6);
            ctx.fillStyle = "#fde047"; ctx.font = "900 13px sans-serif"; ctx.textAlign = "center";
            ctx.fillText("9V+", cx, cy - 7); ctx.fillText("BAT", cx, cy + 8); ctx.fillText("−", cx, cy + 22);
          } else if (part === "led") {
            const bright = status.overload ? 1 : status.powered ? 1 : capCharge;
            if (bright > 0.05) {
              const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 42);
              grad.addColorStop(0, status.overload ? "rgba(239,68,68,0.95)" : `rgba(253,224,71,${0.85 * bright})`);
              grad.addColorStop(1, "rgba(0,0,0,0)");
              ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = status.overload ? "#ef4444" : bright > 0.08 ? "#fde047" : "#334155";
            ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#103630"; ctx.font = "900 12px sans-serif"; ctx.textAlign = "center";
            ctx.fillText(status.overload ? "!" : "LED", cx, cy + 4);
            if (status.overload && Math.random() < 0.35) {
              sparks.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 1 });
            }
          } else if (part === "resistor") {
            ctx.fillStyle = "#e6cfa3"; ctx.strokeStyle = "#103630"; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.roundRect(cx - 24, cy - 12, 48, 24, 8); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#78350f"; ctx.fillRect(cx - 14, cy - 11, 5, 22);
            ctx.fillStyle = "#111827"; ctx.fillRect(cx - 4, cy - 11, 5, 22);
            ctx.fillStyle = "#dc2626"; ctx.fillRect(cx + 6, cy - 11, 5, 22);
            ctx.fillStyle = "#fff"; ctx.font = "900 9px sans-serif"; ctx.textAlign = "center"; ctx.fillText("R", cx, cy + 23);
          } else if (part === "capacitor") {
            ctx.fillStyle = "#0284c7"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(cx - 16, cy - 22, 32, 44, 6); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fde047"; ctx.fillRect(cx - 12, cy + 16 - 30 * capCharge, 24, 30 * capCharge);
            ctx.fillStyle = "#fff"; ctx.font = "900 11px sans-serif"; ctx.textAlign = "center"; ctx.fillText("C", cx, cy + 4);
          } else if (part === "switch") {
            ctx.fillStyle = swOn ? "#16a34a" : "#64748b";
            ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = "#fde047"; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(cx - 10, cy + 3);
            ctx.lineTo(swOn ? cx + 10 : cx + 7, swOn ? cy + 3 : cy - 10); ctx.stroke();
            ctx.fillStyle = "#fff"; ctx.font = "900 9px sans-serif"; ctx.textAlign = "center"; ctx.fillText(swOn ? "ON" : "OFF", cx, cy + 28);
          }
        }

        // Sparks
        sparks.forEach((s) => {
          s.x += s.vx; s.y += s.vy; s.life -= 0.05;
          ctx.fillStyle = `rgba(251, 146, 60, ${s.life})`;
          ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
        });
        sparks = sparks.filter((s) => s.life > 0);
        raf = requestAnimationFrame(draw);
      }

      const cellAt = (e) => {
        const rect = cvs.getBoundingClientRect();
        const c = Math.floor(((e.clientX - rect.left) / rect.width) * COLS);
        const r = Math.floor(((e.clientY - rect.top) / rect.height) * ROWS);
        if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
        return { r, c };
      };
      const applyCircuitChange = () => {
        sfx.click();
        analyze();
        if (status.overload) sfx.zap();
        else if (status.complete) sfx.win();
        const msgBox = box.querySelector("#rgCircMsg");
        if (msgBox) msgBox.innerHTML = msgHtml(status.overload ? "bad" : status.complete ? "good" : "info", status.msg);
      };
      const eraseAt = (r, c) => {
        if (!grid[r][c] || grid[r][c] === "bat" || grid[r][c] === "led") return;
        grid[r][c] = "";
        applyCircuitChange();
      };
      let holdTimer = 0, holdStartX = 0, holdStartY = 0, pendingCell = null;
      const clearHold = () => { if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; } pendingCell = null; };

      cvs.addEventListener("pointerdown", (e) => {
        if (e.button === 2) return;
        const hit = cellAt(e);
        if (!hit) return;
        const { r, c } = hit;
        if (grid[r][c] === "bat" || grid[r][c] === "led") return;
        if ((e.pointerType === "touch" || e.pointerType === "pen") && grid[r][c]) {
          clearHold();
          holdStartX = e.clientX; holdStartY = e.clientY;
          pendingCell = { r, c };
          holdTimer = setTimeout(() => {
            holdTimer = 0;
            pendingCell = null;
            if (!cvs.isConnected) return;
            try { navigator.vibrate?.(25); } catch {}
            eraseAt(r, c);
          }, 400);
          return;
        }
        grid[r][c] = tool === "erase" ? "wire" : tool;
        applyCircuitChange();
      });
      cvs.addEventListener("pointermove", (e) => {
        if (!holdTimer) return;
        if (Math.hypot(e.clientX - holdStartX, e.clientY - holdStartY) > 10) clearHold();
      });
      cvs.addEventListener("pointerup", () => {
        if (pendingCell) {
          const { r, c } = pendingCell;
          clearHold();
          if (grid[r][c] !== "bat" && grid[r][c] !== "led") {
            grid[r][c] = tool === "erase" ? "wire" : tool;
            applyCircuitChange();
          }
          return;
        }
        clearHold();
      });
      cvs.addEventListener("pointercancel", clearHold);
      cvs.addEventListener("pointerleave", clearHold);
      cvs.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        clearHold();
        const hit = cellAt(e);
        if (hit) eraseAt(hit.r, hit.c);
      });

      box.querySelectorAll("[data-tool]").forEach((b) => b.addEventListener("click", () => {
        tool = b.getAttribute("data-tool"); sfx.click();
        box.querySelectorAll("[data-tool]").forEach((x) => x.classList.toggle("is-active", x === b));
      }));
      box.querySelector("[data-sw]")?.addEventListener("click", () => {
        swOn = !swOn; sfx.click(); analyze(); render();
      });
      box.querySelector("[data-clr]")?.addEventListener("click", () => { cancelAnimationFrame(raf); initLevel(lvlIdx); });
      box.querySelector("[data-nxt]")?.addEventListener("click", () => { cancelAnimationFrame(raf); initLevel(lvlIdx + 1); });

      runCleanups();
      onClean(() => { clearHold(); cancelAnimationFrame(raf); });
      draw();
    }
    initLevel(0);
  }

  // =========================================================
  // 2. EMERALD SPRINT (Sonic-style Green Hill Platformer!)
  // =========================================================
  function mountEmeraldSprint(g) {
    const box = stage();
    let raf = 0, running = false, score = 0, lives = 3, cam = 0, tick = 0;
    let px = 60, py = 200, vx = 0, vy = 0, ground = true, dashT = 0, invuln = 0;
    let coyoteT = 0, jumpBuf = 0, jumpHeld = false;
    let keys = { l: false, r: false };
    let rings = [], foes = [], springs = [], plats = [], particles = [];

    function buildWorld() {
      rings = []; foes = []; springs = []; plats = []; particles = [];
      for (let i = 0; i < 42; i++) {
        rings.push({ x: 180 + i * 75, y: i % 6 === 3 ? 165 : i % 6 === 4 ? 145 : 230, got: false });
      }
      for (let i = 0; i < 8; i++) {
        foes.push({ x: 460 + i * 360, baseX: 460 + i * 360, y: 242, dir: 1, alive: true });
      }
      springs = [{ x: 640, y: 248 }, { x: 1420, y: 248 }, { x: 2240, y: 248 }];
      plats = [{ x: 350, y: 185, w: 120 }, { x: 820, y: 170, w: 130 }, { x: 1220, y: 175, w: 120 }, { x: 1720, y: 165, w: 140 }, { x: 2100, y: 180, w: 120 }, { x: 2620, y: 170, w: 140 }];
    }

    function render(msg = tr("Run, spin-dash & bounce across Emerald Hill to the Goal Sign!", "اركض واقفز واجمع الخواتم الذهبية حتى لوحة النهاية!")) {
      box.innerHTML = `
        ${headHtml(g, [
          { label: tr("RINGS", "خواتم"), val: score },
          { label: tr("LIVES", "قلوب"), val: "♥".repeat(lives) },
          { label: tr("BEST", "الأفضل"), val: getBest("rg_sonic_best") },
        ])}
        <div class="pro-body">
          <div class="pro-canvas-wrap"><canvas class="pro-canvas" id="rgCvs" width="560" height="300"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="rg-pad-row">
            <button type="button" class="rg-ctrl" data-hl="l">◀</button>
            <button type="button" class="rg-ctrl" data-hl="r">▶</button>
            <button type="button" class="rg-ctrl rg-ctrl--teal" data-dash>⚡ ${esc(tr("DASH", "انطلاق"))}</button>
            <button type="button" class="rg-ctrl rg-ctrl--gold" data-jmp>${esc(tr("JUMP", "قفز"))}</button>
            <button type="button" class="rg-ctrl" data-rst>${esc(tr("Start", "ابدأ"))}</button>
          </div>
        </div>
      `;
      const cvs = box.querySelector("#rgCvs"), ctx = cvs.getContext("2d");
      if (!rings.length) buildWorld();

      function updateHud() {
        const s = box.querySelectorAll(".pro-stat strong");
        if (s[0]) s[0].textContent = String(score);
        if (s[1]) s[1].textContent = "♥".repeat(Math.max(0, lives));
        if (s[2]) s[2].textContent = String(getBest("rg_sonic_best"));
      }
      function burst(x, y, col) {
        for (let i = 0; i < 8; i++) particles.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6 - 1, col, life: 1 });
      }
      function draw() {
        // Sky gradient
        const sk = ctx.createLinearGradient(0, 0, 0, 260);
        sk.addColorStop(0, "#0284c7"); sk.addColorStop(1, "#7dd3fc");
        ctx.fillStyle = sk; ctx.fillRect(0, 0, 560, 300);
        // Parallax distant hills
        ctx.fillStyle = "#0ea5e9";
        for (let i = -1; i < 6; i++) {
          const hx = ((i * 180 - cam * 0.2) % 900 + 900) % 900 - 140;
          ctx.beginPath(); ctx.arc(hx, 265, 95, Math.PI, 0); ctx.fill();
        }
        // Checkered Sega ground!
        const tile = 32;
        const startX = Math.floor(cam / tile) * tile;
        for (let wx = startX; wx < cam + 600; wx += tile) {
          const sx = wx - cam;
          ctx.fillStyle = "#16a34a"; ctx.fillRect(sx, 258, tile + 1, 14);
          for (let row = 0; row < 2; row++) {
            const odd = ((Math.floor(wx / tile) + row) % 2) === 0;
            ctx.fillStyle = odd ? "#92400e" : "#b45309";
            ctx.fillRect(sx, 272 + row * 16, tile + 1, 16);
          }
        }
        // Floating platforms
        for (const p of plats) {
          const sx = p.x - cam; if (sx > 600 || sx + p.w < -40) continue;
          ctx.fillStyle = "#15803d"; ctx.fillRect(sx, p.y, p.w, 10);
          ctx.fillStyle = "#78350f"; ctx.fillRect(sx, p.y + 10, p.w, 10);
        }
        // Springs
        for (const sp of springs) {
          const sx = sp.x - cam;
          ctx.fillStyle = "#ef4444"; ctx.fillRect(sx - 16, sp.y, 32, 10);
          ctx.fillStyle = "#fde047"; ctx.fillRect(sx - 14, sp.y - 4, 28, 4);
        }
        // Goal signpost
        const gx = 3260 - cam;
        ctx.fillStyle = "#cbd5e1"; ctx.fillRect(gx - 4, 180, 8, 80);
        ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#103630"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(gx - 22, 155, 44, 34, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#103630"; ctx.font = "900 12px sans-serif"; ctx.textAlign = "center"; ctx.fillText("GOAL", gx, 177);

        // Spinning golden rings
        for (const r of rings) {
          if (r.got) continue;
          const sx = r.x - cam; if (sx < -20 || sx > 580) continue;
          const rx = Math.max(3, Math.abs(Math.cos(tick * 0.09 + r.x * 0.01)) * 10);
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(sx, r.y, rx, 11, 0, 0, Math.PI * 2); ctx.stroke();
        }
        // Spiked crab badniks
        for (const f of foes) {
          if (!f.alive) continue;
          const sx = f.x - cam;
          ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.roundRect(sx - 16, f.y - 8, 32, 22, 9); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.fillRect(sx - 8, f.y - 2, 5, 5); ctx.fillRect(sx + 3, f.y - 2, 5, 5);
          ctx.fillStyle = "#111"; ctx.fillRect(sx - 6, f.y, 3, 3); ctx.fillRect(sx + 5, f.y, 3, 3);
        }
        // Player: REHAF Run's Cartoon "R"!
        const psx = px - cam;
        if (dashT > 0) {
          ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
          ctx.beginPath(); ctx.arc(psx - 16, py, 16, 0, Math.PI * 2); ctx.fill();
        }
        if (invuln > 0 && Math.floor(invuln / 5) % 2 === 0) {
          ctx.globalAlpha = 0.45;
        }
        drawCartoonR(ctx, psx, py - 2, {
          scale: 0.78,
          facing: vx < -0.2 ? -1 : 1,
          phase: tick * 0.28,
          moving: ground && Math.abs(vx) > 0.3,
          airborne: !ground,
          power: dashT > 0,
          lean: clamp(vx * 0.02, -0.14, 0.14),
        });
        ctx.globalAlpha = 1;
        // Particles
        particles.forEach((pt) => {
          pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.04;
          ctx.fillStyle = pt.col; ctx.globalAlpha = Math.max(0, pt.life);
          ctx.beginPath(); ctx.arc(pt.x - cam, pt.y, 3.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1; particles = particles.filter((pt) => pt.life > 0);
      }

      function loop() {
        if (!running) return;
        tick += 1;
        if (invuln > 0) invuln -= 1;
        const speed = dashT > 0 ? 8.5 : 4.8;
        if (dashT > 0) { dashT -= 1; vx = speed; }
        else if (keys.r) vx = speed;
        else if (keys.l) vx = -speed;
        else vx *= 0.8;
        px = clamp(px + vx, 20, 3300);
        vy += 0.52; py += vy; ground = false;
        if (py >= 241) { py = 241; vy = 0; ground = true; }
        for (const p of plats) {
          if (vy >= 0 && px > p.x - 10 && px < p.x + p.w + 10 && py + 17 >= p.y && py + 17 <= p.y + 18) {
            py = p.y - 17; vy = 0; ground = true;
          }
        }
        if (ground) coyoteT = 6;
        else if (coyoteT > 0) coyoteT -= 1;
        if (jumpBuf > 0) jumpBuf -= 1;
        if (jumpBuf > 0 && coyoteT > 0) {
          vy = -10.5; ground = false; coyoteT = 0; jumpBuf = 0; sfx.jump();
        }
        if (!jumpHeld && vy < -4.2) vy += 0.38;
        for (const sp of springs) {
          if (Math.abs(px - sp.x) < 24 && Math.abs(py + 17 - sp.y) < 16 && vy >= 0) {
            vy = -13.5; sfx.jump(); burst(sp.x, sp.y, "#fde047");
          }
        }
        for (const r of rings) {
          if (!r.got && Math.hypot(px - r.x, py - r.y) < 26) {
            r.got = true; score += 1; setBest("rg_sonic_best", score); sfx.ring(); burst(r.x, r.y, "#fde047"); updateHud();
          }
        }
        for (const f of foes) {
          if (!f.alive) continue;
          f.x += f.dir * 1.4;
          if (Math.abs(f.x - f.baseX) > 70) f.dir *= -1;
          if (Math.hypot(px - f.x, py - f.y) < 28) {
            if (vy > 0 || dashT > 0) { f.alive = false; vy = -8; score += 3; setBest("rg_sonic_best", score); sfx.pop(); burst(f.x, f.y, "#fb7185"); updateHud(); }
            else if (invuln <= 0) {
              lives -= 1; invuln = 45; sfx.zap(); px = Math.max(40, px - 60); vy = -6; updateHud();
              if (lives <= 0) { running = false; sfx.lose(); render(tr(`Out of lives! Rings collected: ${score}`, `انتهت القلوب! جمعت ${score} خاتماً.`)); return; }
            }
          }
        }
        if (px >= 3240) { running = false; sfx.win(); render(tr(`🎉 GOAL! You cleared Emerald Sprint with ${score} rings!`, `🎉 وصلت للنهاية ومعك ${score} خاتماً!`)); return; }
        cam = clamp(px - 170, 0, 2760);
        draw(); raf = requestAnimationFrame(loop);
      }

      const triggerJump = () => {
        jumpHeld = true;
        if (!running) { start(); return; }
        jumpBuf = 8;
        if (coyoteT > 0) { vy = -10.5; ground = false; coyoteT = 0; jumpBuf = 0; sfx.jump(); }
      };
      const dash = () => { if (!running) start(); else { dashT = 22; sfx.ring(); } };
      const start = () => { cancelAnimationFrame(raf); px = 60; py = 200; vx = 0; vy = 0; cam = 0; tick = 0; dashT = 0; invuln = 0; coyoteT = 0; jumpBuf = 0; jumpHeld = false; keys = { l: false, r: false }; score = 0; lives = 3; buildWorld(); running = true; updateHud(); loop(); };

      const kd = (e) => {
        if (e.key === "ArrowLeft" || e.key === "a") { e.preventDefault(); keys.l = true; }
        if (e.key === "ArrowRight" || e.key === "d") { e.preventDefault(); keys.r = true; }
        if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); if (!e.repeat) triggerJump(); }
        if (e.key === "Shift") dash();
      };
      const ku = (e) => {
        if (e.key === "ArrowLeft" || e.key === "a") keys.l = false;
        if (e.key === "ArrowRight" || e.key === "d") keys.r = false;
        if (e.key === " " || e.key === "ArrowUp") jumpHeld = false;
      };
      const onBlur = () => { keys.l = false; keys.r = false; jumpHeld = false; };
      runCleanups();
      document.addEventListener("keydown", kd); document.addEventListener("keyup", ku);
      window.addEventListener("blur", onBlur);
      onClean(() => { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); document.removeEventListener("keyup", ku); window.removeEventListener("blur", onBlur); });

      const bindCtrl = (el, onDown, onUp) => {
        if (!el) return;
        const active = new Set();
        el.addEventListener("pointerdown", (e) => {
          if (e.cancelable) e.preventDefault();
          try { el.setPointerCapture(e.pointerId); } catch {}
          const wasEmpty = active.size === 0;
          active.add(e.pointerId);
          if (wasEmpty) { el.classList.add("is-pressed"); onDown(); }
        });
        const rel = (e) => {
          if (!active.has(e.pointerId)) return;
          active.delete(e.pointerId);
          if (active.size === 0) { el.classList.remove("is-pressed"); if (onUp) onUp(); }
        };
        el.addEventListener("pointerup", rel);
        el.addEventListener("pointercancel", rel);
        el.addEventListener("lostpointercapture", rel);
        el.addEventListener("contextmenu", (e) => e.preventDefault());
      };

      box.querySelectorAll("[data-hl]").forEach((b) => {
        const k = b.getAttribute("data-hl");
        bindCtrl(b, () => { keys[k] = true; }, () => { keys[k] = false; });
      });
      bindCtrl(box.querySelector("[data-jmp]"), triggerJump, () => { jumpHeld = false; });
      bindCtrl(box.querySelector("[data-dash]"), dash, null);
      box.querySelector("[data-rst]")?.addEventListener("click", start);
      draw();
    }
    render();
  }

  // =========================================================
  // 3. BLOCK STACK (Classic Tetris with Ghost Preview!)
  // =========================================================
  function mountTetris(g) {
    const box = stage();
    const W = 10, H = 18, S = 20;
    const SHAPES = [
      { c: "#38bdf8", m: [[1,1,1,1]] },
      { c: "#fde047", m: [[1,1],[1,1]] },
      { c: "#a855f7", m: [[0,1,0],[1,1,1]] },
      { c: "#22c55e", m: [[0,1,1],[1,1,0]] },
      { c: "#ef4444", m: [[1,1,0],[0,1,1]] },
      { c: "#3b82f6", m: [[1,0,0],[1,1,1]] },
      { c: "#f97316", m: [[0,0,1],[1,1,1]] },
    ];
    let board = Array.from({ length: H }, () => Array(W).fill(""));
    let cur = null, timer = 0, running = false, score = 0, lines = 0;
    const spawn = () => { const s = SHAPES[rand(0, SHAPES.length - 1)]; cur = { x: 3, y: 0, m: s.m.map((r) => r.slice()), c: s.c }; };
    const hit = (nx, ny, m) => m.some((row, ry) => row.some((v, rx) => v && (nx + rx < 0 || nx + rx >= W || ny + ry >= H || (ny + ry >= 0 && board[ny + ry][nx + rx]))));
    const rotate = (m) => m[0].map((_, i) => m.map((r) => r[i]).reverse());

    function render(msg = tr("Stack falling blocks & clear full rows! Ghost shadow shows landing.", "رتّب المكعبات الهابطة وامسح الصفوف الكاملة!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("SCORE", "نقاط"), val: score }, { label: tr("LINES", "صفوف"), val: lines }, { label: tr("BEST", "الأفضل"), val: getBest("rg_tetris_best") }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap" style="max-width:220px"><canvas class="pro-canvas" id="rgCvs" width="${W*S}" height="${H*S}"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="rg-pad-row">
            <button type="button" class="rg-ctrl" data-t="l">◀</button>
            <button type="button" class="rg-ctrl rg-ctrl--teal" data-t="rot">↻</button>
            <button type="button" class="rg-ctrl" data-t="r">▶</button>
            <button type="button" class="rg-ctrl rg-ctrl--gold" data-t="drop">▼</button>
            <button type="button" class="rg-ctrl" data-start>${esc(tr("Start", "ابدأ"))}</button>
          </div>
        </div>
      `;
      const ctx = box.querySelector("#rgCvs").getContext("2d");
      const hud = () => {
        const s = box.querySelectorAll(".pro-stat strong");
        if (s[0]) s[0].textContent = String(score);
        if (s[1]) s[1].textContent = String(lines);
        if (s[2]) s[2].textContent = String(getBest("rg_tetris_best"));
      };
      const draw = () => {
        ctx.fillStyle = "#061522"; ctx.fillRect(0, 0, W * S, H * S);
        ctx.fillStyle = "rgba(20, 184, 166, 0.07)";
        ctx.font = "900 180px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("R", (W * S) / 2, (H * S) / 2);
        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
          ctx.strokeRect(c * S, r * S, S, S);
          if (board[r][c]) { ctx.fillStyle = board[r][c]; ctx.fillRect(c * S + 1, r * S + 1, S - 2, S - 2); }
        }
        if (cur) {
          // Ghost shadow
          let gy = cur.y; while (!hit(cur.x, gy + 1, cur.m)) gy += 1;
          ctx.fillStyle = "rgba(255,255,255,0.16)";
          cur.m.forEach((row, ry) => row.forEach((v, rx) => { if (v) ctx.fillRect((cur.x + rx) * S + 1, (gy + ry) * S + 1, S - 2, S - 2); }));
          ctx.fillStyle = cur.c;
          cur.m.forEach((row, ry) => row.forEach((v, rx) => { if (v) ctx.fillRect((cur.x + rx) * S + 1, (cur.y + ry) * S + 1, S - 2, S - 2); }));
        }
      };
      const lock = () => {
        cur.m.forEach((row, ry) => row.forEach((v, rx) => { if (v && cur.y + ry >= 0) board[cur.y + ry][cur.x + rx] = cur.c; }));
        let cleared = 0;
        for (let r = H - 1; r >= 0; r--) {
          if (board[r].every(Boolean)) { board.splice(r, 1); board.unshift(Array(W).fill("")); cleared++; r++; }
        }
        if (cleared) { lines += cleared; score += cleared * 100; setBest("rg_tetris_best", score); sfx.ring(); hud(); }
        else sfx.hit();
        spawn();
        if (hit(cur.x, cur.y, cur.m)) { running = false; clearInterval(timer); sfx.lose(); render(tr(`Stacked out! Score: ${score}`, `امتلأت الشاشة! النتيجة: ${score}`)); }
      };
      const tickStep = () => { if (!running) return; if (!hit(cur.x, cur.y + 1, cur.m)) cur.y += 1; else lock(); draw(); };
      const act = (cmd) => {
        if (!running || !cur) return;
        if (cmd === "l" && !hit(cur.x - 1, cur.y, cur.m)) cur.x -= 1;
        if (cmd === "r" && !hit(cur.x + 1, cur.y, cur.m)) cur.x += 1;
        if (cmd === "rot") { const rm = rotate(cur.m); if (!hit(cur.x, cur.y, rm)) cur.m = rm; }
        if (cmd === "drop") { while (!hit(cur.x, cur.y + 1, cur.m)) cur.y += 1; lock(); }
        draw();
      };
      const kd = (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); act("l"); }
        if (e.key === "ArrowRight") { e.preventDefault(); act("r"); }
        if (e.key === "ArrowUp") { e.preventDefault(); act("rot"); }
        if (e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); act("drop"); }
      };
      runCleanups(); document.addEventListener("keydown", kd);
      onClean(() => { running = false; clearInterval(timer); document.removeEventListener("keydown", kd); });
      box.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => act(b.getAttribute("data-t"))));
      box.querySelector("[data-start]")?.addEventListener("click", () => {
        clearInterval(timer); board = Array.from({ length: H }, () => Array(W).fill("")); score = 0; lines = 0; spawn(); running = true; hud();
        timer = setInterval(tickStep, 520); draw();
      });
      if (!cur) spawn();
      draw();
    }
    render();
  }

  // =========================================================
  // 4. RIVER CROSSING (Classic Frogger!)
  // =========================================================
  function mountFrogger(g) {
    const box = stage();
    const C = 44;
    let raf = 0, running = false, score = 0, lives = 3, fx = 5, fy = 7;
    let lanes = [
      { y: 1, type: "log", sp: 1.4, objs: [40, 220, 390], w: 96 },
      { y: 2, type: "log", sp: -1.8, objs: [90, 300], w: 112 },
      { y: 3, type: "log", sp: 1.2, objs: [20, 200, 370], w: 86 },
      { y: 5, type: "car", sp: 2.3, objs: [30, 240, 420], w: 54 },
      { y: 6, type: "car", sp: -2.8, objs: [100, 330], w: 72 },
    ];
    function render(msg = tr("Hop past traffic & ride moving logs across the river!", "اقفز فوق الطريق واركب الجذوع لعبور النهر!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("SCORE", "نقاط"), val: score }, { label: tr("LIVES", "قلوب"), val: "♥".repeat(lives) }, { label: tr("BEST", "الأفضل"), val: getBest("rg_frog_best") }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap" style="max-width:484px"><canvas class="pro-canvas" id="rgCvs" width="484" height="352"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="rg-pad-row">
            <button type="button" class="rg-ctrl" data-f="l">◀</button>
            <button type="button" class="rg-ctrl rg-ctrl--gold" data-f="u">▲</button>
            <button type="button" class="rg-ctrl" data-f="d">▼</button>
            <button type="button" class="rg-ctrl" data-f="r">▶</button>
            <button type="button" class="rg-ctrl rg-ctrl--teal" data-start>${esc(tr("Play", "ابدأ"))}</button>
          </div>
        </div>
      `;
      const ctx = box.querySelector("#rgCvs").getContext("2d");
      const hud = () => {
        const s = box.querySelectorAll(".pro-stat strong");
        if (s[0]) s[0].textContent = String(score);
        if (s[1]) s[1].textContent = "♥".repeat(Math.max(0, lives));
        if (s[2]) s[2].textContent = String(getBest("rg_frog_best"));
      };
      const resetFrog = () => { fx = 5; fy = 7; };
      const draw = () => {
        ctx.fillStyle = "#16a34a"; ctx.fillRect(0, 0, 484, C); // Goal bank
        ctx.fillStyle = "#0284c7"; ctx.fillRect(0, C, 484, C * 3); // River
        ctx.fillStyle = "#15803d"; ctx.fillRect(0, C * 4, 484, C); // Median
        ctx.fillStyle = "#334155"; ctx.fillRect(0, C * 5, 484, C * 2); // Road
        ctx.fillStyle = "#15803d"; ctx.fillRect(0, C * 7, 484, C); // Start
        // Goal lily pads
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(60 + i * 120, 22, 16, 0, Math.PI * 2); ctx.fill();
        }
        // Moving logs / cars
        for (const ln of lanes) {
          for (const ox of ln.objs) {
            ctx.fillStyle = ln.type === "log" ? "#92400e" : (ln.sp > 0 ? "#ef4444" : "#f59e0b");
            ctx.beginPath(); ctx.roundRect(ox, ln.y * C + 7, ln.w, 30, 8); ctx.fill();
          }
        }
        // REHAF Run Cartoon "R" hopping across the river!
        const px = fx * C + 22, py = fy * C + 22;
        drawCartoonR(ctx, px, py - 2, {
          scale: 0.64,
          facing: 1,
          phase: Date.now() * 0.008,
          moving: running,
          airborne: false,
        });
      };
      const loop = () => {
        if (!running) return;
        for (const ln of lanes) {
          ln.objs = ln.objs.map((x) => {
            let nx = x + ln.sp;
            if (nx > 500) nx = -ln.w;
            if (nx < -ln.w) nx = 500;
            return nx;
          });
        }
        const fpx = fx * C + 22;
        const ln = lanes.find((l) => l.y === fy);
        if (ln) {
          if (ln.type === "car") {
            if (ln.objs.some((x) => fpx + 10 > x && fpx - 10 < x + ln.w)) {
              lives -= 1; sfx.zap(); resetFrog(); hud();
              if (lives <= 0) { running = false; sfx.lose(); render(tr(`Squished! Score: ${score}`, `انتهت المحاولات! النتيجة: ${score}`)); return; }
            }
          } else {
            const onLog = ln.objs.some((x) => fpx > x - 6 && fpx < x + ln.w + 6);
            if (!onLog) {
              lives -= 1; sfx.zap(); resetFrog(); hud();
              if (lives <= 0) { running = false; sfx.lose(); render(tr(`Splash! Score: ${score}`, `سقطت في النهر! النتيجة: ${score}`)); return; }
            } else {
              fx = clamp(fx + ln.sp / C, 0, 10);
            }
          }
        }
        draw(); raf = requestAnimationFrame(loop);
      };
      const move = (d) => {
        if (!running) return;
        if (d === "u") fy = Math.max(0, fy - 1);
        if (d === "d") fy = Math.min(7, fy + 1);
        if (d === "l") fx = Math.max(0, fx - 1);
        if (d === "r") fx = Math.min(10, fx + 1);
        sfx.jump();
        if (fy === 0) { score += 100; setBest("rg_frog_best", score); sfx.win(); resetFrog(); hud(); }
      };
      const kd = (e) => {
        if (e.key === "ArrowUp") { e.preventDefault(); move("u"); }
        if (e.key === "ArrowDown") { e.preventDefault(); move("d"); }
        if (e.key === "ArrowLeft") move("l");
        if (e.key === "ArrowRight") move("r");
      };
      runCleanups(); document.addEventListener("keydown", kd);
      onClean(() => { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); });
      box.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => move(b.getAttribute("data-f"))));
      box.querySelector("[data-start]")?.addEventListener("click", () => { cancelAnimationFrame(raf); score = 0; lives = 3; resetFrog(); running = true; hud(); loop(); });
      draw();
    }
    render();
  }

  // =========================================================
  // 5. R EATS E·H·A·F (REHAF Pac-Maze!)
  // =========================================================
  function mountPacman(g) {
    const box = stage();
    const MAP_RAW = [
      "###########",
      "#o...#...o#",
      "#.##.#.##.#",
      "#.........#",
      "#.#.###.#.#",
      "#....#....#",
      "#.##...##.#",
      "#o...#...o#",
      "###########",
    ];
    const WORD = ["E", "H", "A", "F"];
    const H = MAP_RAW.length, W = MAP_RAW[0].length, S = 38;
    let map = [], px = 5, py = 6, dx = 0, dy = 0, ndx = 0, ndy = 0, facing = 1;
    let score = 0, fright = 0, timer = 0, running = false, chomp = 0;
    let eatenWord = new Set();
    let ghosts = [];

    function spawnLetters() {
      ghosts = [
        { ch: "E", x: 1, y: 1, hx: 1, hy: 1, c: "#fb7185", eaten: false },
        { ch: "H", x: 9, y: 1, hx: 9, hy: 1, c: "#38bdf8", eaten: false },
        { ch: "A", x: 1, y: 7, hx: 1, hy: 7, c: "#c084fc", eaten: false },
        { ch: "F", x: 9, y: 7, hx: 9, hy: 7, c: "#f97316", eaten: false },
      ];
    }
    function resetMap() {
      map = MAP_RAW.map((r) => r.split(""));
      px = 5; py = 6; dx = 0; dy = 0; ndx = 0; ndy = 0; facing = 1; fright = 0;
      eatenWord = new Set();
      spawnLetters();
    }
    const wall = (x, y) => y < 0 || y >= H || x < 0 || x >= W || map[y][x] === "#";
    const wordProgress = () => "R" + WORD.map((ch) => (eatenWord.has(ch) ? ch : "·")).join("");

    function render(msg = tr("Grab a glowing orb so Cartoon R can eat E, H, A, F!", "التقط كرة القوة ليتمكن R من أكل حروف E و H و A و F!")) {
      box.innerHTML = `
        ${headHtml(g, [
          { label: tr("WORD", "الكلمة"), val: wordProgress() },
          { label: tr("SCORE", "نقاط"), val: score },
          { label: tr("BEST", "الأفضل"), val: getBest("rg_pac_best") },
        ])}
        <div class="pro-body">
          <div class="pro-canvas-wrap" style="max-width:${W * S}px"><canvas class="pro-canvas" id="rgCvs" width="${W*S}" height="${H*S}"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="rg-pad-row">
            <button type="button" class="rg-ctrl" data-p="-1,0">◀</button>
            <button type="button" class="rg-ctrl rg-ctrl--gold" data-p="0,-1">▲</button>
            <button type="button" class="rg-ctrl" data-p="0,1">▼</button>
            <button type="button" class="rg-ctrl" data-p="1,0">▶</button>
            <button type="button" class="rg-ctrl rg-ctrl--teal" data-start>${esc(tr("Start", "ابدأ"))}</button>
          </div>
        </div>
      `;
      const ctx = box.querySelector("#rgCvs").getContext("2d");
      if (!map.length) resetMap();
      const hud = () => {
        const s = box.querySelectorAll(".pro-stat strong");
        if (s[0]) s[0].textContent = wordProgress();
        if (s[1]) s[1].textContent = String(score);
        if (s[2]) s[2].textContent = String(getBest("rg_pac_best"));
      };
      const draw = () => {
        ctx.fillStyle = "#050b18"; ctx.fillRect(0, 0, W * S, H * S);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const ch = map[y][x];
          if (ch === "#") {
            ctx.fillStyle = "#0f3d3e"; ctx.strokeStyle = "#2dd4bf"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(x * S + 3, y * S + 3, S - 6, S - 6, 7); ctx.fill(); ctx.stroke();
          }
          if (ch === ".") { ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(x * S + S / 2, y * S + S / 2, 3.8, 0, Math.PI * 2); ctx.fill(); }
          if (ch === "o") {
            const pR = 7 + Math.sin(chomp * 0.7) * 1.6;
            ctx.fillStyle = "#5eead4"; ctx.shadowColor = "#5eead4"; ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.arc(x * S + S / 2, y * S + S / 2, pR, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
        // Letter Ghosts: E, H, A, F!
        for (const gh of ghosts) {
          if (gh.eaten) continue;
          const gx = gh.x * S + S / 2, gy = gh.y * S + S / 2;
          drawLetterGhost(ctx, gx, gy, gh.ch, gh.c, fright > 0, chomp * 0.9 + gh.x);
        }
        // Hero: REHAF Run's Cartoon "R"!
        const hx = px * S + S / 2, hy = py * S + S / 2;
        drawCartoonR(ctx, hx, hy, {
          scale: 0.62,
          facing,
          phase: chomp * 1.4,
          moving: dx !== 0 || dy !== 0,
          power: fright > 0,
          chomp: chomp % 2 === 0 && (dx !== 0 || dy !== 0),
        });
      };
      const step = () => {
        if (!running) return;
        chomp += 1;
        if (!wall(px + ndx, py + ndy)) { dx = ndx; dy = ndy; }
        if (dx !== 0) facing = dx < 0 ? -1 : 1;
        if (!wall(px + dx, py + dy)) { px += dx; py += dy; }
        const cell = map[py][px];
        if (cell === ".") { map[py][px] = " "; score += 10; sfx.click(); }
        if (cell === "o") { map[py][px] = " "; score += 50; fright = 26; sfx.ring(); }
        if (fright > 0) fright -= 1;

        const handleEat = (gh) => {
          if (fright > 0) {
            const nextNeeded = WORD.find((c) => !eatenWord.has(c));
            score += gh.ch === nextNeeded ? 250 : 100;
            eatenWord.add(gh.ch);
            gh.eaten = true;
            sfx.win();
            if (WORD.every((c) => eatenWord.has(c))) {
              score += 500;
              setBest("rg_pac_best", score);
              hud();
              running = false; clearInterval(timer);
              render(tr(`🎉 R ate all of E·H·A·F — REHAF complete! Score: ${score}`, `🎉 أكل R كل حروف E·H·A·F واكتملت رَهَف! النتيجة: ${score}`));
              return true;
            }
            return false;
          }
          running = false; clearInterval(timer); sfx.lose(); setBest("rg_pac_best", score);
          render(tr(`Caught by "${gh.ch}"! Score: ${score} — grab a teal orb to eat E·H·A·F!`, `أمسك بك الحرف "${gh.ch}"! النتيجة: ${score} — التقط كرة القوة لتأكل الحروف!`));
          return true;
        };

        for (const gh of ghosts) {
          if (gh.eaten) continue;
          if (gh.x === px && gh.y === py) {
            if (handleEat(gh)) return;
            continue;
          }
          const opts = [[1,0],[-1,0],[0,1],[0,-1]].filter(([ax, ay]) => !wall(gh.x + ax, gh.y + ay));
          if (opts.length) {
            opts.sort((a, b) => Math.hypot(gh.x + a[0] - px, gh.y + a[1] - py) - Math.hypot(gh.x + b[0] - px, gh.y + b[1] - py));
            const move = fright > 0 ? opts[opts.length - 1] : (Math.random() < 0.45 ? opts[rand(0, opts.length - 1)] : opts[0]);
            gh.x += move[0]; gh.y += move[1];
          }
          if (gh.x === px && gh.y === py && handleEat(gh)) return;
        }
        setBest("rg_pac_best", score); hud();
        if (!map.some((r) => r.includes(".") || r.includes("o"))) {
          running = false; clearInterval(timer); sfx.win();
          render(tr(`Maze cleared! Word: ${wordProgress()} · Score: ${score}`, `أنهيت المتاهة! النتيجة: ${score}`));
          return;
        }
        draw();
      };
      const kd = (e) => {
        if (e.key === "ArrowLeft") { ndx = -1; ndy = 0; }
        if (e.key === "ArrowRight") { ndx = 1; ndy = 0; }
        if (e.key === "ArrowUp") { e.preventDefault(); ndx = 0; ndy = -1; }
        if (e.key === "ArrowDown") { e.preventDefault(); ndx = 0; ndy = 1; }
      };
      runCleanups(); document.addEventListener("keydown", kd);
      onClean(() => { running = false; clearInterval(timer); document.removeEventListener("keydown", kd); });
      box.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { [ndx, ndy] = b.getAttribute("data-p").split(",").map(Number); }));
      box.querySelector("[data-start]")?.addEventListener("click", () => { clearInterval(timer); score = 0; resetMap(); running = true; hud(); timer = setInterval(step, 260); draw(); });
      draw();
    }
    render();
  }

  // =========================================================
  // 6. ASTRO DRIFT (Classic Vector Asteroids!)
  // =========================================================
  function mountAsteroids(g) {
    const box = stage();
    let raf = 0, running = false, score = 0, ship = { x: 260, y: 150, a: -Math.PI / 2, vx: 0, vy: 0 };
    let bullets = [], rocks = [], keys = { l: false, r: false, th: false };
    const spawnRocks = () => {
      rocks = Array.from({ length: 5 }, () => {
        let x = 260, y = 150;
        for (let tries = 0; tries < 20 && Math.hypot(x - 260, y - 150) < 95; tries++) {
          x = rand(24, 496); y = rand(24, 276);
        }
        return { x, y, r: 24, vx: (Math.random() - 0.5) * 2.4, vy: (Math.random() - 0.5) * 2.4 };
      });
    };

    function render(msg = tr("Rotate, thrust & blast drifting asteroids!", "دوّر السفينة وانطلق ودمّر النيازك!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("SCORE", "نقاط"), val: score }, { label: tr("BEST", "الأفضل"), val: getBest("rg_ast_best") }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap"><canvas class="pro-canvas" id="rgCvs" width="520" height="300"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="rg-pad-row">
            <button type="button" class="rg-ctrl" data-ak="l">↺</button>
            <button type="button" class="rg-ctrl" data-ak="r">↻</button>
            <button type="button" class="rg-ctrl rg-ctrl--teal" data-ak="th">▲</button>
            <button type="button" class="rg-ctrl rg-ctrl--gold" data-fire>${esc(tr("FIRE", "إطلاق"))}</button>
            <button type="button" class="rg-ctrl" data-start>${esc(tr("Launch", "ابدأ"))}</button>
          </div>
        </div>
      `;
      const ctx = box.querySelector("#rgCvs").getContext("2d");
      if (!rocks.length) spawnRocks();
      const fire = () => { if (running) { bullets.push({ x: ship.x, y: ship.y, vx: Math.cos(ship.a) * 7, vy: Math.sin(ship.a) * 7, l: 45 }); sfx.pop(); } };
      const draw = () => {
        ctx.fillStyle = "#030712"; ctx.fillRect(0, 0, 520, 300);
        // Rocks
        ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2.5;
        for (const rk of rocks) { ctx.beginPath(); ctx.arc(rk.x, rk.y, rk.r, 0, Math.PI * 2); ctx.stroke(); }
        // Bullets
        ctx.fillStyle = "#fde047"; for (const b of bullets) { ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill(); }
        // Cartoon R piloting a tiny thruster rocket!
        ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ship.a + Math.PI / 2);
        if (keys.th) {
          ctx.fillStyle = "#f97316";
          ctx.beginPath(); ctx.moveTo(-6, 16); ctx.lineTo(0, 29 + Math.random() * 6); ctx.lineTo(6, 16); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = "rgba(94, 234, 212, 0.22)"; ctx.strokeStyle = "#5eead4"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawCartoonR(ctx, 0, 1, { scale: 0.56, facing: 1, airborne: true, power: keys.th });
        ctx.restore();
      };
      const loop = () => {
        if (!running) return;
        if (keys.l) ship.a -= 0.08; if (keys.r) ship.a += 0.08;
        if (keys.th) { ship.vx += Math.cos(ship.a) * 0.14; ship.vy += Math.sin(ship.a) * 0.14; }
        ship.vx *= 0.99; ship.vy *= 0.99;
        ship.x = (ship.x + ship.vx + 520) % 520; ship.y = (ship.y + ship.vy + 300) % 300;
        bullets.forEach((b) => { b.x = (b.x + b.vx + 520) % 520; b.y = (b.y + b.vy + 300) % 300; b.l -= 1; });
        bullets = bullets.filter((b) => b.l > 0);
        const addRocks = [];
        for (const rk of rocks) {
          rk.x = (rk.x + rk.vx + 520) % 520; rk.y = (rk.y + rk.vy + 300) % 300;
          for (const b of bullets) {
            if (Math.hypot(b.x - rk.x, b.y - rk.y) < rk.r + 3) {
              rk.dead = true; b.l = 0; score += 10; setBest("rg_ast_best", score); sfx.ring();
              if (rk.r > 14) { addRocks.push({ x: rk.x, y: rk.y, r: rk.r / 2, vx: -rk.vy, vy: rk.vx }); addRocks.push({ x: rk.x, y: rk.y, r: rk.r / 2, vx: rk.vy, vy: -rk.vx }); }
              const s = box.querySelectorAll(".pro-stat strong"); if (s[0]) s[0].textContent = String(score);
              break;
            }
          }
          if (!rk.dead && Math.hypot(ship.x - rk.x, ship.y - rk.y) < rk.r + 10) {
            running = false; sfx.lose(); render(tr(`Hull hit! Final score: ${score}`, `تحطمت السفينة! النتيجة: ${score}`)); return;
          }
        }
        rocks = [...rocks.filter((r) => !r.dead), ...addRocks];
        if (!rocks.length) spawnRocks();
        draw(); raf = requestAnimationFrame(loop);
      };
      const kd = (e) => {
        if (e.key === "ArrowLeft") keys.l = true;
        if (e.key === "ArrowRight") keys.r = true;
        if (e.key === "ArrowUp") { e.preventDefault(); keys.th = true; }
        if (e.key === " ") { e.preventDefault(); fire(); }
      };
      const ku = (e) => { if (e.key === "ArrowLeft") keys.l = false; if (e.key === "ArrowRight") keys.r = false; if (e.key === "ArrowUp") keys.th = false; };
      runCleanups(); document.addEventListener("keydown", kd); document.addEventListener("keyup", ku);
      onClean(() => { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); document.removeEventListener("keyup", ku); });
      box.querySelectorAll("[data-ak]").forEach((b) => {
        const k = b.getAttribute("data-ak");
        b.addEventListener("pointerdown", () => { keys[k] = true; });
        b.addEventListener("pointerup", () => { keys[k] = false; });
        b.addEventListener("pointerleave", () => { keys[k] = false; });
      });
      box.querySelector("[data-fire]")?.addEventListener("click", fire);
      box.querySelector("[data-start]")?.addEventListener("click", () => {
        cancelAnimationFrame(raf); score = 0; ship = { x: 260, y: 150, a: -Math.PI / 2, vx: 0, vy: 0 }; bullets = []; keys = { l: false, r: false, th: false }; spawnRocks();
        const s = box.querySelectorAll(".pro-stat strong"); if (s[0]) s[0].textContent = "0"; if (s[1]) s[1].textContent = String(getBest("rg_ast_best"));
        running = true; loop();
      });
      draw();
    }
    render();
  }

  // =========================================================
  // 7. CODEBOT FACTORY (Program Commands & Watch Bot Move!)
  // =========================================================
  function mountCodeBot(g) {
    const box = stage();
    const LEVELS = [
      { grid: [".....", ".###.", ".S.G.", "....."], start: [1, 2, 0], goal: [3, 2], note: { en: "Move FWD twice to charge the bot!", ar: "تقدّم مرتين للوصول إلى منصة الشحن!" } },
      { grid: [".....", "...G.", ".S#..", "....."], start: [1, 2, 0], goal: [3, 1], note: { en: "Turn around the wall to reach the green pad.", ar: "الْتَفّ حول الجدار للوصول للهدف!" } },
      { grid: ["..#.G", ".#...", "S...#", "....."], start: [0, 2, 0], goal: [4, 0], note: { en: "Use FWD, LEFT/RIGHT, or JUMP over walls!", ar: "استخدم الأوامر والقفز لتصل للمنصة!" } },
    ];
    let lvl = 0, queue = [], bot = { x: 1, y: 2, d: 0 }, timer = 0, execIdx = -1, msg = "";
    const DIRS = [[1,0],[0,1],[-1,0],[0,-1]]; // E, S, W, N
    const load = (i) => {
      lvl = i % LEVELS.length;
      const lv = LEVELS[lvl];
      bot = { x: lv.start[0], y: lv.start[1], d: lv.start[2] };
      queue = []; execIdx = -1; msg = lv.note[getLang()]; render();
    };
    const render = () => {
      const lv = LEVELS[lvl], H = lv.grid.length, W = lv.grid[0].length, S = 56;
      const qHtml = queue.length
        ? queue.map((c, i) => `<button type="button" class="rg-chip ${execIdx === i ? "is-active" : ""}" data-rm="${i}">${c}</button>`).join("")
        : `<span class="opacity-60 text-xs">${esc(tr("Tap commands below to build your program...", "اضغط الأوامر لبناء برنامجك..."))}</span>`;
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("FLOOR", "المرحلة"), val: `${lvl + 1}/${LEVELS.length}` }, { label: tr("STEPS", "الأوامر"), val: queue.length }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap" style="max-width:${W * S}px"><canvas class="pro-canvas" id="rgCvs" width="${W * S}" height="${H * S}"></canvas></div>
          <div class="rg-queue" dir="ltr">${qHtml}</div>
          ${msgHtml("info", msg)}
          <div class="rg-palette">
            <button type="button" class="rg-tool" data-add="FWD">↑ FWD</button>
            <button type="button" class="rg-tool" data-add="LEFT">↺ LEFT</button>
            <button type="button" class="rg-tool" data-add="RIGHT">↻ RIGHT</button>
            <button type="button" class="rg-tool" data-add="JUMP">⤴ JUMP</button>
          </div>
          <div class="rg-pad-row">
            <button type="button" class="rg-ctrl rg-ctrl--gold" data-run>▶ ${esc(tr("RUN BOT", "تشغيل الروبوت"))}</button>
            <button type="button" class="rg-ctrl" data-clr>${esc(tr("Clear", "مسح"))}</button>
            <button type="button" class="rg-ctrl rg-ctrl--teal" data-nxt>${esc(tr("Next Floor", "التالي"))}</button>
          </div>
        </div>
      `;
      const ctx = box.querySelector("#rgCvs").getContext("2d");
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const ch = lv.grid[y][x];
        ctx.fillStyle = ch === "#" ? "#334155" : ch === "G" ? "#16a34a" : "#0b1f29";
        ctx.fillRect(x * S + 2, y * S + 2, S - 4, S - 4);
        if (ch === "G") { ctx.fillStyle = "#fde047"; ctx.font = "900 18px sans-serif"; ctx.textAlign = "center"; ctx.fillText("⚡", x * S + S / 2, y * S + S / 2 + 6); }
      }
      const bx = bot.x * S + S / 2, by = bot.y * S + S / 2;
      const [dx, dy] = DIRS[bot.d];
      drawCartoonR(ctx, bx, by, { scale: 0.72, facing: dx < 0 ? -1 : 1, moving: execIdx >= 0, phase: execIdx * 1.3 });
      ctx.fillStyle = "#fde047"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx + dx * 19, by + dy * 19, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      box.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => { if (queue.length < 12) { queue.push(b.getAttribute("data-add")); sfx.click(); render(); } }));
      box.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { queue.splice(Number(b.getAttribute("data-rm")), 1); render(); }));
      box.querySelector("[data-clr]")?.addEventListener("click", () => { clearInterval(timer); load(lvl); });
      box.querySelector("[data-nxt]")?.addEventListener("click", () => { clearInterval(timer); load(lvl + 1); });
      box.querySelector("[data-run]")?.addEventListener("click", () => {
        clearInterval(timer);
        bot = { x: lv.start[0], y: lv.start[1], d: lv.start[2] };
        execIdx = -1;
        let i = 0;
        timer = setInterval(() => {
          if (i >= queue.length) {
            clearInterval(timer);
            if (bot.x === lv.goal[0] && bot.y === lv.goal[1]) { setBest("rg_bot_wins", getBest("rg_bot_wins") + 1); sfx.win(); msg = tr("🎉 Goal reached! Bot fully charged!", "🎉 وصل الروبوت إلى منصة الشحن!"); }
            else { sfx.lose(); msg = tr("Almost! Adjust your program and run again.", "اقتربت! عدّل الأوامر وأعد التشغيل."); }
            render(); return;
          }
          execIdx = i; const cmd = queue[i]; i += 1;
          if (cmd === "LEFT") bot.d = (bot.d + 3) % 4;
          else if (cmd === "RIGHT") bot.d = (bot.d + 1) % 4;
          else if (cmd === "FWD" || cmd === "JUMP") {
            const stepLen = cmd === "JUMP" ? 2 : 1;
            const nx = bot.x + DIRS[bot.d][0] * stepLen, ny = bot.y + DIRS[bot.d][1] * stepLen;
            if (ny >= 0 && ny < H && nx >= 0 && nx < W && lv.grid[ny][nx] !== "#") { bot.x = nx; bot.y = ny; sfx.click(); }
            else { sfx.zap(); }
          }
          render();
        }, 420);
      });
    }
    runCleanups(); onClean(() => clearInterval(timer));
    load(0);
  }

  // =========================================================
  // 8. CRITICAL PATH BUILDER (Interactive Animated PM Gantt!)
  // =========================================================
  function mountGanttSim(g) {
    const box = stage();
    const TOTAL = 16;
    const TASKS = [
      { id: "perm", name: { en: "Permit", ar: "التصريح" }, dur: 3, dep: null, start: 0 },
      { id: "exc", name: { en: "Excavation", ar: "الحفر" }, dur: 3, dep: "perm", start: 2 },
      { id: "fnd", name: { en: "Foundation", ar: "الأساسات" }, dur: 4, dep: "exc", start: 5 },
      { id: "mep", name: { en: "MEP Rough-in", ar: "التمديدات" }, dur: 3, dep: "fnd", start: 10 },
      { id: "fin", name: { en: "Handover", ar: "التسليم" }, dur: 3, dep: "mep", start: 12 },
    ];
    let tasks = TASKS.map((t) => ({ ...t })), simDay = -1, timer = 0, msg = tr("Shift bars left/right so every dependency flows cleanly & finish by Day 16!", "حرّك الأشرطة حتى لا تتعارض التبعيات ويكتمل المشروع قبل اليوم 16!");

    const checkClashes = () => {
      const errIds = new Set();
      let maxEnd = 0;
      tasks.forEach((t) => {
        maxEnd = Math.max(maxEnd, t.start + t.dur);
        if (t.dep) {
          const p = tasks.find((x) => x.id === t.dep);
          if (t.start < p.start + p.dur) errIds.add(t.id);
        }
      });
      return { errIds, maxEnd };
    };

    const render = () => {
      const { errIds, maxEnd } = checkClashes();
      const rows = tasks.map((t, idx) => {
        const leftPct = (t.start / TOTAL) * 100;
        const wPct = (t.dur / TOTAL) * 100;
        const isDone = simDay >= t.start + t.dur;
        const cls = errIds.has(t.id) ? "is-err" : isDone ? "is-done" : "is-crit";
        return `
          <div class="rg-gantt-row">
            <span>${esc(t.name[getLang()])} (${t.dur}d)</span>
            <div class="rg-gantt-track" dir="ltr">
              <div class="rg-gantt-bar ${cls}" style="left:${leftPct}%;width:${wPct}%"></div>
              ${simDay >= 0 ? `<div class="rg-gantt-simline" style="left:${(simDay / TOTAL) * 100}%"></div>` : ""}
            </div>
            <div style="display:flex;gap:4px">
              <button type="button" class="rg-chip" data-gm="${idx},-1">◀</button>
              <button type="button" class="rg-chip" data-gm="${idx},1">▶</button>
            </div>
          </div>
        `;
      }).join("");
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("FINISH", "الانتهاء"), val: `Day ${maxEnd}` }, { label: tr("TARGET", "الهدف"), val: `Day ${TOTAL}` }, { label: tr("CLASHES", "تعارضات"), val: errIds.size }])}
        <div class="pro-body">
          <div class="pro-card"><div class="rg-gantt-list">${rows}</div></div>
          ${msgHtml(errIds.size ? "bad" : maxEnd <= TOTAL ? "good" : "info", msg)}
          <div class="rg-pad-row">
            <button type="button" class="rg-ctrl rg-ctrl--gold" data-sim>▶ ${esc(tr("SIMULATE TIMELINE", "تشغيل الجدول"))}</button>
            <button type="button" class="rg-ctrl" data-rst>${esc(tr("Reset", "إعادة"))}</button>
          </div>
        </div>
      `;
      box.querySelectorAll("[data-gm]").forEach((b) => b.addEventListener("click", () => {
        const [i, d] = b.getAttribute("data-gm").split(",").map(Number);
        tasks[i].start = clamp(tasks[i].start + d, 0, TOTAL - tasks[i].dur);
        simDay = -1; sfx.click(); render();
      }));
      box.querySelector("[data-rst]")?.addEventListener("click", () => { clearInterval(timer); tasks = TASKS.map((t) => ({ ...t })); simDay = -1; render(); });
      box.querySelector("[data-sim]")?.addEventListener("click", () => {
        clearInterval(timer); simDay = 0;
        const { errIds: e2, maxEnd: me } = checkClashes();
        timer = setInterval(() => {
          simDay += 1;
          if (simDay >= TOTAL) {
            clearInterval(timer);
            if (e2.size === 0 && me <= TOTAL) { setBest("rg_pm_wins", getBest("rg_pm_wins") + 1); sfx.win(); msg = tr("🎉 Project Delivered On Time with ZERO clashes!", "🎉 تم تسليم المشروع في موعده دون أي تعارض!"); }
            else { sfx.lose(); msg = tr(`⚠️ Fix red dependency clashes or shorten finish (${me}d > ${TOTAL}d)!`, `⚠️ عالج التعارضات الحمراء أو اضغط المدة (${me}d)!`); }
          }
          render();
        }, 160);
      });
    };
    runCleanups(); onClean(() => clearInterval(timer));
    render();
  }

  // Dedicated Soldier R seated behind an armored Bubble Cannon turret
  function drawSoldierRCannon(ctx, cx, cy, aim, recoil, nextCol, t) {
    const rec = recoil * 12; // backward barrel kick
    const bob = recoil * 3.5 + Math.sin(t * 0.05) * 1.1;
    const lookX = Math.cos(aim) * 2.2;
    const lookY = Math.sin(aim) * 1.4;
    const firing = recoil > 0.25;

    ctx.save();

    // 1. Fortified steel base plate & curved sandbag parapet (behind turret)
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 44, 78, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawSandbag = (sx, sy, rw, rh, rot, shade) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.fillStyle = shade;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-rw / 2, -rh / 2, rw, rh, rh / 2);
      ctx.fill();
      ctx.stroke();
      // soft highlight ridge
      ctx.fillStyle = "rgba(255,248,220,0.22)";
      ctx.beginPath();
      ctx.roundRect(-rw / 2 + 5, -rh / 2 + 3, rw - 10, rh * 0.34, 4);
      ctx.fill();
      ctx.restore();
    };
    drawSandbag(cx - 56, cy + 34, 42, 16, -0.14, "#a68b5b");
    drawSandbag(cx + 56, cy + 34, 42, 16, 0.14, "#a68b5b");
    drawSandbag(cx - 46, cy + 20, 38, 15, -0.22, "#bfa26d");
    drawSandbag(cx + 46, cy + 20, 38, 15, 0.22, "#bfa26d");

    // Circular armored turret platform + brass turntable ring
    const platGrad = ctx.createLinearGradient(cx, cy + 6, cx, cy + 46);
    platGrad.addColorStop(0, "#475569");
    platGrad.addColorStop(1, "#1e293b");
    ctx.fillStyle = platGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 30, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 26, 36, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Rivets around turret ring
    ctx.fillStyle = "#cbd5e1";
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI + 0.2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 39, cy + 30 + Math.sin(a) * 11.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Soldier R seated behind the cannon on the gunner's perch (clear face at every aim angle!)
    const sx = cx - 26 - Math.cos(aim) * 4;
    const sy = cy + 16 + bob;
    ctx.save();
    ctx.translate(sx, sy);

    // Boots tucked beside the gunner seat
    [-14, 14].forEach((bx) => {
      ctx.save();
      ctx.translate(bx, 13);
      ctx.fillStyle = "#4b3621";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-7, -5, 14, 9, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Subtle olive gunner seat backrest behind R
    ctx.fillStyle = "#364c33";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-21, -24, 42, 34, 9);
    ctx.fill();
    ctx.stroke();

    // Chunky Cartoon "R" body (REHAF teal with olive tactical strap)
    ctx.font = "700 44px 'Fredoka', 'Source Sans 3', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.strokeText("R", 0, -4);
    ctx.fillStyle = "#14b8a6";
    ctx.fillText("R", 0, -4);

    // Tactical ammo chest strap across R
    ctx.save();
    ctx.strokeStyle = "#4a3728";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.lineTo(10, -14);
    ctx.stroke();
    // Little brass cartridge studs on the strap
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    [[-6, 0], [0, -5], [6, -10]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.roundRect(px - 2, py - 2.5, 4, 5, 1);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();

    // Focused cartoon eyes tracking the cannon aim
    const eyeY = -12;
    [-5, 6].forEach((ex) => {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 4.4, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex + lookX * 0.55, eyeY + lookY * 0.45, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex + lookX * 0.55 + 0.8, eyeY + lookY * 0.45 - 1.1, 0.9, 0, Math.PI * 2);
      ctx.fill();
    });

    // Determined eyebrows tilted slightly inward
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-9, -18.5); ctx.lineTo(-1, -17);
    ctx.moveTo(10, -18.5); ctx.lineTo(2, -17);
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = "rgba(251, 113, 133, 0.58)";
    ctx.beginPath();
    ctx.ellipse(-10, -6, 2.6, 1.5, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -6, 2.6, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth ("O" shout on fire, confident grin while aiming)
    if (firing) {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(0.5, -2, 3.6, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0.5, -5.5, 4.2, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }

    // Olive-green Soldier Helmet with camo band, chinstrap & gold star!
    ctx.strokeStyle = "#4a3728";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.quadraticCurveTo(-13, -6, -4, -3);
    ctx.moveTo(14, -18);
    ctx.quadraticCurveTo(13, -6, 5, -3);
    ctx.stroke();

    const helmGrad = ctx.createLinearGradient(0, -35, 0, -15);
    helmGrad.addColorStop(0, "#6fa361");
    helmGrad.addColorStop(0.6, "#4c7c41");
    helmGrad.addColorStop(1, "#33572b");
    ctx.fillStyle = helmGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -19, 17, Math.PI, 0, false);
    ctx.lineTo(19.5, -17);
    ctx.quadraticCurveTo(0, -21, -19.5, -17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Helmet olive webbing band
    ctx.strokeStyle = "#2d4c26";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-15.8, -22);
    ctx.quadraticCurveTo(0, -25.5, 15.8, -22);
    ctx.stroke();

    // Gloss highlight
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.ellipse(-6, -28, 5, 2.6, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Golden star emblem on helmet front
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const angOuter = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const angInner = angOuter + Math.PI / 5;
      const ox = Math.cos(angOuter) * 4.8;
      const oy = -27.5 + Math.sin(angOuter) * 4.8;
      const ix = Math.cos(angInner) * 2.1;
      const iy = -27.5 + Math.sin(angInner) * 2.1;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // end Soldier R

    // Olive arm sleeve reaching from Soldier R's side straight to the turret grip!
    const gripWorldX = cx + Math.cos(aim) * (-20 - rec) - Math.sin(aim) * 14;
    const gripWorldY = (cy + 4) + Math.sin(aim) * (-20 - rec) + Math.cos(aim) * 14;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy - 2);
    ctx.quadraticCurveTo((sx + gripWorldX) * 0.5, sy + 4, gripWorldX, gripWorldY);
    ctx.stroke();
    ctx.strokeStyle = "#4c7c41";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy - 2);
    ctx.quadraticCurveTo((sx + gripWorldX) * 0.5, sy + 4, gripWorldX, gripWorldY);
    ctx.stroke();
    ctx.restore();

    // 3. Rotating Bubble Cannon Barrel (layered in front so Soldier R sits BEHIND the gun!)
    ctx.save();
    ctx.translate(cx, cy + 4);
    ctx.rotate(aim);

    // Barrel recoil offset along firing axis
    ctx.save();
    ctx.translate(-rec, 0);

    // Twin rear handles + Soldier R's gloved hands gripping them!
    [-16, 16].forEach((hy) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-10, hy * 0.65);
      ctx.lineTo(-22, hy);
      ctx.stroke();
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-10, hy * 0.65);
      ctx.lineTo(-22, hy);
      ctx.stroke();

      // White soldier glove holding each rear grip
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-20, hy, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Olive cuff
      ctx.fillStyle = "#4c7c41";
      ctx.beginPath();
      ctx.roundRect(-26, hy - 4, 6, 8, 2);
      ctx.fill();
      ctx.stroke();
    });

    // Armored steel breech / chamber behind barrel
    const breechGrad = ctx.createLinearGradient(0, -18, 0, 18);
    breechGrad.addColorStop(0, "#64748b");
    breechGrad.addColorStop(0.5, "#334155");
    breechGrad.addColorStop(1, "#0f172a");
    ctx.fillStyle = breechGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-14, -17, 26, 34, 8);
    ctx.fill();
    ctx.stroke();

    // Olive armored main cannon barrel
    const barrelGrad = ctx.createLinearGradient(0, -13, 0, 13);
    barrelGrad.addColorStop(0, "#6b9365");
    barrelGrad.addColorStop(0.32, "#4e7348");
    barrelGrad.addColorStop(0.85, "#2b4228");
    barrelGrad.addColorStop(1, "#1a2918");
    ctx.fillStyle = barrelGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(6, -13.5, 42, 27, 4);
    ctx.fill();
    ctx.stroke();

    // Barrel top sheen stripe
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.roundRect(10, -10.5, 34, 5, 2.5);
    ctx.fill();

    // Live color-preview window showing loaded bubble color inside barrel!
    ctx.fillStyle = "#0b1a26";
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(16, -7, 19, 14, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = nextCol;
    ctx.beginPath();
    ctx.arc(25.5, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.arc(24, -1.8, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Flared brass muzzle collar
    const muzGrad = ctx.createLinearGradient(0, -17, 0, 17);
    muzGrad.addColorStop(0, "#fef08a");
    muzGrad.addColorStop(0.45, "#eab308");
    muzGrad.addColorStop(1, "#a16207");
    ctx.fillStyle = muzGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(44, -16.5, 11, 33, 4);
    ctx.fill();
    ctx.stroke();

    // Dark bore opening
    ctx.fillStyle = "#09131c";
    ctx.beginPath();
    ctx.ellipse(54.5, 0, 3.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Loaded bubble peeking right at the muzzle tip
    if (recoil < 0.15) {
      ctx.fillStyle = nextCol;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(54, 0, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.arc(51, -4, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Muzzle flash burst when firing!
    if (recoil > 0.35) {
      const fAlpha = (recoil - 0.35) / 0.65;
      ctx.save();
      ctx.globalAlpha = fAlpha;
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(56, -8);
      ctx.lineTo(78 + recoil * 12, -14);
      ctx.lineTo(68, -2);
      ctx.lineTo(86 + recoil * 14, 0);
      ctx.lineTo(68, 2);
      ctx.lineTo(78 + recoil * 12, 14);
      ctx.lineTo(56, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(61, 0, 7 * fAlpha + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore(); // end recoil offset

    // Stationary center trunnion pivot bolt on turret side
    ctx.fillStyle = "#cbd5e1";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // end turret rotation
    ctx.restore();
  }

  // =========================================================
  // 9. BUBBLE CANNON (Soldier R Turret — Aim, Bounce & Match 3!)
  // =========================================================
  function mountBubbles(g) {
    const box = stage();
    const COLS = ["#ef4444", "#fde047", "#38bdf8", "#22c55e"];
    const CW = 520, CH = 350, CX = 260, CY = 294, MUZZLE = 58, R = 18;
    let raf = 0, aim = -Math.PI / 2, shot = null, score = 0, grid = [], nextCol = COLS[0];
    let recoil = 0, tick = 0, puffs = [];
    const init = () => {
      grid = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) {
        grid.push({ x: 34 + c * 42 + (r % 2) * 18, y: 30 + r * 34, c: COLS[rand(0, 3)] });
      }
      nextCol = COLS[rand(0, 3)]; shot = null; recoil = 0; puffs = [];
    };
    function render(msg = tr("Aim Soldier R's cannon & tap to fire! Pop 3+ matching bubbles!", "صوّب مدفع الجندي R واضغط للإطلاق وفرقعة 3 فقاعات متشابهة!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("SCORE", "نقاط"), val: score }, { label: tr("LEFT", "المتبقي"), val: grid.length }, { label: tr("BEST", "الأفضل"), val: getBest("rg_bub_best") }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap"><canvas class="pro-canvas" id="rgCvs" width="${CW}" height="${CH}"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="rg-pad-row"><button type="button" class="rg-ctrl rg-ctrl--gold" data-rst>${esc(tr("New Wall", "لوحة جديدة"))}</button></div>
        </div>
      `;
      const cvs = box.querySelector("#rgCvs"), ctx = cvs.getContext("2d");
      if (!grid.length) init();
      const hud = () => { const s = box.querySelectorAll(".pro-stat strong"); if (s[0]) s[0].textContent = String(score); if (s[1]) s[1].textContent = String(grid.length); if (s[2]) s[2].textContent = String(getBest("rg_bub_best")); };

      const drawAimGuide = () => {
        let px = CX + Math.cos(aim) * MUZZLE;
        let py = (CY + 4) + Math.sin(aim) * MUZZLE;
        let vx = Math.cos(aim), vy = Math.sin(aim);
        ctx.save();
        ctx.strokeStyle = "rgba(253,224,71,0.58)";
        ctx.lineWidth = 2.6;
        ctx.setLineDash([6, 8]);
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let step = 0; step < 38; step += 1) {
          px += vx * 8; py += vy * 8;
          if (px < R) { px = R; vx = -vx; ctx.lineTo(px, py); }
          else if (px > CW - R) { px = CW - R; vx = -vx; ctx.lineTo(px, py); }
          if (py < R + 4 || grid.some((b) => Math.hypot(b.x - px, b.y - py) < R * 1.9)) break;
        }
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      };

      const draw = () => {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, CH);
        bgGrad.addColorStop(0, "#081c2e");
        bgGrad.addColorStop(0.82, "#0d2940");
        bgGrad.addColorStop(1, "#10212b");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, CW, CH);

        // Aim guide (from barrel muzzle, with 1 wall-bounce preview)
        drawAimGuide();

        // Bubbles wall
        for (const b of grid) {
          ctx.fillStyle = b.c;
          ctx.strokeStyle = "rgba(16,54,48,0.45)";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.42)";
          ctx.beginPath(); ctx.arc(b.x - 5, b.y - 5, 5, 0, Math.PI * 2); ctx.fill();
        }

        // Flying shot bubble
        if (shot) {
          ctx.fillStyle = shot.c;
          ctx.strokeStyle = "rgba(255,255,255,0.8)";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(shot.x, shot.y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.48)";
          ctx.beginPath(); ctx.arc(shot.x - 5, shot.y - 5, 5, 0, Math.PI * 2); ctx.fill();
        }

        // Smoke puffs drifting from cannon muzzle
        for (const p of puffs) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = "#e2e8f0";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Soldier R seated behind the rotating Bubble Cannon!
        drawSoldierRCannon(ctx, CX, CY, aim, recoil, nextCol, tick);
      };

      const loop = () => {
        tick += 1;
        if (recoil > 0) recoil = Math.max(0, recoil - 0.085);
        if (puffs.length) {
          puffs.forEach((p) => { p.x += p.vx; p.y += p.vy; p.r += 0.35; p.life -= 0.045; });
          puffs = puffs.filter((p) => p.life > 0);
        }
        if (shot) {
          shot.x += shot.vx; shot.y += shot.vy;
          if (shot.x < R || shot.x > CW - R) {
            shot.vx *= -1;
            shot.x = clamp(shot.x, R, CW - R);
          }
          const hitB = grid.some((b) => Math.hypot(b.x - shot.x, b.y - shot.y) < R * 1.9);
          if (hitB || shot.y < R + 4) {
            const snapped = { x: shot.x, y: shot.y, c: shot.c };
            grid.push(snapped);
            // BFS pop same color
            const q = [snapped], same = new Set([snapped]);
            while (q.length) {
              const cur = q.shift();
              for (const b of grid) {
                if (!same.has(b) && b.c === snapped.c && Math.hypot(b.x - cur.x, b.y - cur.y) < R * 2.55) { same.add(b); q.push(b); }
              }
            }
            if (same.size >= 3) { grid = grid.filter((b) => !same.has(b)); score += same.size * 10; setBest("rg_bub_best", score); sfx.ring(); }
            else sfx.click();
            shot = null; nextCol = COLS[rand(0, 3)]; hud();
            if (!grid.length) { sfx.win(); init(); }
          }
        }
        draw(); raf = requestAnimationFrame(loop);
      };

      const aimAt = (cx, cy) => {
        const r = cvs.getBoundingClientRect();
        const x = ((cx - r.left) / r.width) * CW, y = ((cy - r.top) / r.height) * CH;
        aim = clamp(Math.atan2(y - (CY + 4), x - CX), -Math.PI + 0.22, -0.22);
      };
      cvs.addEventListener("pointermove", (e) => aimAt(e.clientX, e.clientY));
      cvs.addEventListener("pointerdown", (e) => {
        aimAt(e.clientX, e.clientY);
        if (!shot) {
          const mx = CX + Math.cos(aim) * MUZZLE;
          const my = (CY + 4) + Math.sin(aim) * MUZZLE;
          shot = { x: mx, y: my, vx: Math.cos(aim) * 9.5, vy: Math.sin(aim) * 9.5, c: nextCol };
          recoil = 1;
          for (let i = 0; i < 4; i += 1) {
            puffs.push({
              x: mx,
              y: my,
              vx: Math.cos(aim + (Math.random() - 0.5) * 0.9) * (1.2 + Math.random() * 1.4),
              vy: Math.sin(aim + (Math.random() - 0.5) * 0.9) * (1.2 + Math.random() * 1.4) - 0.4,
              r: 4 + Math.random() * 3,
              life: 0.75,
            });
          }
          sfx.pop();
        }
      });
      box.querySelector("[data-rst]")?.addEventListener("click", () => { init(); score = 0; hud(); });
      runCleanups(); onClean(() => cancelAnimationFrame(raf));
      loop();
    }
    render();
  }

  // =========================================================
  // 10. NEON AIR HOCKEY (Real Physics Table!)
  // =========================================================
  function mountAirHockey(g) {
    const box = stage();
    let raf = 0, running = false, ps = 0, as = 0;
    let p = { x: 80, y: 150 }, ai = { x: 440, y: 150 }, pk = { x: 260, y: 150, vx: 4, vy: 2 }, trail = [];
    function render(msg = tr("Drag your striker! First to 5 goals wins!", "حرّك مضربك! أول من يسجّل 5 أهداف يفوز!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("YOU", "أنت"), val: ps }, { label: "CPU", val: as }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap"><canvas class="pro-canvas" id="rgCvs" width="520" height="300"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="rg-pad-row"><button type="button" class="rg-ctrl rg-ctrl--gold" data-start>${esc(tr("Start Match", "ابدأ المباراة"))}</button></div>
        </div>
      `;
      const cvs = box.querySelector("#rgCvs"), ctx = cvs.getContext("2d");
      const hud = () => { const s = box.querySelectorAll(".pro-stat strong"); if (s[0]) s[0].textContent = String(ps); if (s[1]) s[1].textContent = String(as); };
      const resetPuck = (dir) => { pk = { x: 260, y: 150, vx: 3.5 * dir, vy: (Math.random() - 0.5) * 4 }; trail = []; };
      const collide = (m) => {
        const dx = pk.x - m.x, dy = pk.y - m.y, dist = Math.hypot(dx, dy);
        if (dist < 32 && dist > 0) {
          const nx = dx / dist, ny = dy / dist;
          pk.vx = nx * 7.2; pk.vy = ny * 7.2; pk.x = m.x + nx * 33; pk.y = m.y + ny * 33; sfx.hit();
        }
      };
      const draw = () => {
        ctx.fillStyle = "#061b29"; ctx.fillRect(0, 0, 520, 300);
        ctx.strokeStyle = "rgba(94,234,212,0.35)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(260, 0); ctx.lineTo(260, 300); ctx.stroke();
        ctx.beginPath(); ctx.arc(260, 150, 44, 0, Math.PI * 2); ctx.stroke();
        // Goals
        ctx.fillStyle = "#fde047"; ctx.fillRect(0, 102, 8, 96);
        ctx.fillStyle = "#fb7185"; ctx.fillRect(512, 102, 8, 96);
        // Trail
        trail.forEach((pt, i) => { ctx.fillStyle = `rgba(255,255,255,${i / 18})`; ctx.beginPath(); ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2); ctx.fill(); });
        // Strikers & Puck (Team R yellow striker!)
        ctx.fillStyle = "#fde047"; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.font = "900 19px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("R", p.x, p.y + 1);
        ctx.fillStyle = "#fb7185"; ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.arc(ai.x, ai.y, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(pk.x, pk.y, 12, 0, Math.PI * 2); ctx.fill();
      };
      const loop = () => {
        if (!running) return;
        pk.x += pk.vx; pk.y += pk.vy; pk.vx *= 0.996; pk.vy *= 0.996;
        if (pk.y < 12 || pk.y > 288) { pk.vy *= -1; sfx.hit(); }
        if (pk.x < 12 && (pk.y < 102 || pk.y > 198)) { pk.vx *= -1; pk.x = 13; }
        if (pk.x > 508 && (pk.y < 102 || pk.y > 198)) { pk.vx *= -1; pk.x = 507; }
        ai.y += clamp(pk.y - ai.y, -3.5, 3.5);
        collide(p); collide(ai);
        trail.push({ x: pk.x, y: pk.y }); if (trail.length > 10) trail.shift();
        if (pk.x < 0) { as += 1; sfx.zap(); hud(); resetPuck(1); }
        if (pk.x > 520) { ps += 1; sfx.ring(); hud(); resetPuck(-1); }
        if (ps >= 5 || as >= 5) {
          running = false; if (ps >= 5) { setBest("rg_hk_wins", getBest("rg_hk_wins") + 1); sfx.win(); } else { sfx.lose(); }
          render(ps >= 5 ? tr("🎉 Goal Champion! You won!", "🎉 بطل الهوكي — فزت بالمباراة!") : tr("CPU won — rematch!", "فاز الحاسوب — إعادة؟")); return;
        }
        draw(); raf = requestAnimationFrame(loop);
      };
      const mv = (cx, cy) => {
        const r = cvs.getBoundingClientRect();
        p.x = clamp(((cx - r.left) / r.width) * 520, 26, 236);
        p.y = clamp(((cy - r.top) / r.height) * 300, 26, 274);
      };
      cvs.addEventListener("pointermove", (e) => mv(e.clientX, e.clientY));
      cvs.addEventListener("touchmove", (e) => { e.preventDefault(); if (e.touches[0]) mv(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
      box.querySelector("[data-start]")?.addEventListener("click", () => { cancelAnimationFrame(raf); ps = 0; as = 0; hud(); resetPuck(-1); running = true; loop(); });
      runCleanups(); onClean(() => { running = false; cancelAnimationFrame(raf); });
      draw();
    }
    render();
  }

  function launchGame(id) {
    runCleanups();
    activeId = id;
    const g = GAMES.find((x) => x.id === id); if (!g) return;
    document.querySelectorAll("[data-game-panel]").forEach((p) => { p.hidden = p.getAttribute("data-game-panel") !== "realstage"; });
    document.querySelectorAll(".arcade-game-tile[data-game]").forEach((t) => {
      const s = t.getAttribute("data-game") === id;
      t.classList.toggle("is-selected", s); t.setAttribute("aria-pressed", s ? "true" : "false");
    });

    const helpers = { tr, esc, clamp, sfx, headHtml, msgHtml, onClean, runCleanups, setBest, getBest, getLang };
    switch (id) {
      case "rg_circuit":
        if (typeof window.REHAF_mountCircuitLab === "function") window.REHAF_mountCircuitLab(stage(), g, helpers);
        else mountCircuitLab(g);
        break;
      case "rg_sonic": mountEmeraldSprint(g); break;
      case "rg_tetris": mountTetris(g); break;
      case "rg_frogger": mountFrogger(g); break;
      case "rg_pacman": mountPacman(g); break;
      case "rg_asteroids": mountAsteroids(g); break;
      case "rg_codebot": mountCodeBot(g); break;
      case "rg_gantt":
        if (typeof window.REHAF_mountProjectCity === "function") {
          window.REHAF_mountProjectCity(stage(), g, helpers, () => {
            if (typeof window.REHAF_mountPMSim === "function") window.REHAF_mountPMSim(stage(), g, helpers);
          });
        } else if (typeof window.REHAF_mountPMSim === "function") {
          window.REHAF_mountPMSim(stage(), g, helpers);
        } else {
          mountGanttSim(g);
        }
        break;
      case "rg_bubbles": mountBubbles(g); break;
      case "rg_hockey": mountAirHockey(g); break;
    }
    document.getElementById("arcadeStageAnchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderShelf() {
    const lang = getLang();
    const t = document.getElementById("realShelfTitle"), bg = document.getElementById("realShelfBadge");
    if (t) t.textContent = lang === "ar" ? "ألعاب الأكشن والدوائر وسيجا" : "Action, Circuits & Sega Lab";
    if (bg) bg.textContent = lang === "ar" ? "10 ألعاب متحركة وتفاعلية" : "10 Animated Games";

    const grid = document.getElementById("realShelfGrid");
    if (!grid) return;
    grid.innerHTML = GAMES.map((g) => {
      const sel = activeId === g.id && !stage()?.hidden;
      return `<button type="button" class="arcade-game-tile arcade-game-tile--active ${sel ? "is-selected" : ""}" data-game="${g.id}" aria-pressed="${sel ? "true" : "false"}"><span class="rg-tile-icon" aria-hidden="true">${g.icon}</span><span class="arcade-game-tile__body"><span class="arcade-game-tile__title">${esc(g.title[lang])}</span><span class="arcade-game-tile__desc">${esc(g.desc[lang])}</span></span></button>`;
    }).join("");
    grid.querySelectorAll("[data-game]").forEach((btn) => btn.addEventListener("click", () => { sfx.click(); launchGame(btn.getAttribute("data-game")); }));
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderShelf();
    document.addEventListener("click", (e) => {
      const t = e.target.closest?.(".arcade-game-tile[data-game]");
      if (!t) return;
      if (!GAMES.some((x) => x.id === t.getAttribute("data-game"))) { runCleanups(); activeId = null; }
    });
    document.getElementById("arcadeLangBtn")?.addEventListener("click", () => {
      setTimeout(() => { renderShelf(); if (activeId && !stage()?.hidden) launchGame(activeId); }, 35);
    });
  });
})();
