/* =========================================================
   Project City — Isometric 2.5D SimCity-Style PM Builder
   Build roads, substations, solar farms, factories, water
   pumps, parks, QA towers & build sites on a living 9x9
   isometric island with flowing river, moving trucks,
   power/water/morale simulation, live disasters & fireworks!
   ========================================================= */
(() => {
  "use strict";

  const N = 9;
  const TW = 76;
  const TH = 38;
  const OX = 400;
  const OY = 88;

  const TOOLS = [
    { id: "road",     icon: "🛣️", cost: 10, power: 0,   water: 0,  rev: 0,  prog: 0, en: "Road",        ar: "طريق",        hint: { en: "Connects sites & spawns trucks", ar: "يربط المباني ويطلق الشاحنات" } },
    { id: "site",     icon: "🏗️", cost: 50, power: -10, water: -8, rev: 6,  prog: 4, en: "Build Site",  ar: "موقع مشروع",  hint: { en: "+4% Progress/mo (needs Power+Water+Road)", ar: "+4% تقدم شهرياً (يحتاج كهرباء وماء وطريق)" } },
    { id: "sub",      icon: "⚡", cost: 60, power: 40,  water: -5, rev: -2, prog: 0, en: "Substation",  ar: "محطة كهرباء", hint: { en: "+40 MW Power for your city", ar: "+40 MW كهرباء للمدينة" } },
    { id: "solar",    icon: "☀️", cost: 45, power: 26,  water: 0,  rev: 0,  prog: 0, en: "Solar Array", ar: "طاقة شمسية",  hint: { en: "Clean +26 MW Power · +Morale", ar: "+26 MW نظيفة · ترفع المعنويات" } },
    { id: "water",    icon: "💧", cost: 35, power: -6,  water: 38, rev: -1, prog: 0, en: "Water Pump",  ar: "مضخة ماء",    hint: { en: "+38 Water supply (great near river)", ar: "+38 ماء للمواقع والمصانع" } },
    { id: "factory",  icon: "🏭", cost: 55, power: -14, water: -10,rev: 20, prog: 1, en: "Relay Plant", ar: "مصنع مرحلات", hint: { en: "+$20K/mo revenue & materials", ar: "+20K$ شهرياً ومواد للمشروع" } },
    { id: "qa",       icon: "🛡️", cost: 40, power: -6,  water: 0,  rev: -1, prog: 1, en: "QA Tower",    ar: "برج الجودة",  hint: { en: "Cuts disaster & defect risk!", ar: "يحمي المدينة من الأعطال والتدقيق" } },
    { id: "park",     icon: "🌳", cost: 20, power: 0,   water: -2, rev: 0,  prog: 0, en: "Eco Park",    ar: "حديقة بيئية", hint: { en: "+8% Morale & calms risk heat", ar: "+8% معنويات ويخفض المخاطر" } },
    { id: "fix",      icon: "🚒", cost: 0,  power: 0,   water: 0,  rev: 0,  prog: 0, en: "Repair Crew", ar: "فريق إصلاح",  hint: { en: "Click burning/faulty tile ($20K)", ar: "اضغط على مبنى مشتعل لإصلاحه (20K$)" } },
  ];
  const TOOL_MAP = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

  const TIERS = [
    { lv: 1, prog: 0,   en: "Starter Site",     ar: "موقع ناشئ" },
    { lv: 2, prog: 25,  en: "Smart Grid Town",  ar: "مدينة ذكية" },
    { lv: 3, prog: 60,  en: "Industrial Hub",   ar: "مركز صناعي" },
    { lv: 4, prog: 100, en: "Mega Metropolis!", ar: "مدينة عملاقة!" },
  ];

  function toScreen(r, c) {
    return { x: OX + (c - r) * (TW / 2), y: OY + (c + r) * (TH / 2) };
  }
  function toTile(mx, my) {
    const fx = (mx - OX) / (TW / 2);
    const fy = (my - OY) / (TH / 2);
    return { c: Math.floor((fy + fx) / 2), r: Math.floor((fy - fx) / 2) };
  }

  function mountProjectCity(box, g, h, onSwitchRpg) {
    const { tr, esc, clamp, sfx, headHtml, onClean, runCleanups, setBest, getBest } = h;
    const L = () => (typeof h.getLang === "function" ? h.getLang() : "en");

    let grid = []; // { terrain: 'grass'|'water', type: null|string, pop: 0..1, fire: false, pulse: 0 }
    let tool = "road";
    let hover = null;
    let painting = false;
    let cash = 320;
    let progress = 0;
    let month = 1;
    let speed = 1; // 0=paused, 1=normal, 2=fast
    let morale = 84;
    let risk = 18;
    let powerSup = 0, powerDem = 0;
    let waterSup = 0, waterDem = 0;
    let netIncome = 0;
    let won = false;
    let stormT = 0;
    let disasterMsg = "";
    let trucks = [];
    let floaters = [];
    let puffs = [];
    let fireworks = [];
    let clouds = Array.from({ length: 4 }, (_, i) => ({ x: i * 240 - 40, y: 38 + (i % 2) * 85, s: 0.7 + (i % 3) * 0.25 }));
    let raf = 0;
    let tickAcc = 0;
    let animT = 0;
    let log = [];

    function addLog(t, kind = "info") {
      log.unshift({ m: month, t, kind });
      if (log.length > 6) log.pop();
    }

    function addFloater(r, c, text, color) {
      const p = toScreen(r, c);
      floaters.push({ x: p.x, y: p.y - 12, text, color, life: 1.0 });
    }

    function spawnPuff(r, c, color = "#fef08a", count = 8) {
      const p = toScreen(r, c);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 0.8 + Math.random() * 2.2;
        puffs.push({ x: p.x, y: p.y + TH / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.4, r: 3 + Math.random() * 4, color, life: 1 });
      }
    }

    function spawnFirework() {
      const fx = 160 + Math.random() * 480;
      const fy = 60 + Math.random() * 140;
      const col = ["#fde047", "#4ade80", "#38bdf8", "#f472b6", "#fb923c"][Math.floor(Math.random() * 5)];
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        fireworks.push({ x: fx, y: fy, vx: Math.cos(a) * (1.8 + Math.random() * 2), vy: Math.sin(a) * (1.8 + Math.random() * 2), c: col, life: 1 });
      }
    }

    function initCity() {
      grid = Array.from({ length: N }, (_, r) =>
        Array.from({ length: N }, (_, c) => ({
          terrain: (c === 7 && r >= 0) || (c === 6 && r >= 6) ? "water" : "grass",
          type: null,
          pop: 1,
          fire: false,
          pulse: 0,
        }))
      );
      // Charming starter PM town!
      grid[3][3].type = "hq";
      grid[3][4].type = "road";
      grid[4][4].type = "road";
      grid[4][3].type = "road";
      grid[4][2].type = "road";
      grid[2][3].type = "road";
      grid[2][2].type = "solar";
      grid[5][4].type = "water";
      grid[3][5].type = "factory";
      grid[5][2].type = "park";
      grid[2][4].type = "site";

      cash = 340;
      progress = 0;
      month = 1;
      speed = 1;
      morale = 84;
      risk = 16;
      won = false;
      stormT = 0;
      disasterMsg = "";
      floaters = [];
      puffs = [];
      fireworks = [];
      log = [];
      recalc();
      respawnTrucks();
      addLog(tr("PM HQ online! Expand roads, power, water & sites to hit 100%.", "تم تشغيل مقر المشروع! طوّر الطرق والكهرباء والماء والمواقع للوصول إلى 100%."), "good");
      renderUI();
    }

    function hasRoad(r, c) {
      return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].some(
        ([nr, nc]) => nr >= 0 && nr < N && nc >= 0 && nc < N && (grid[nr][nc].type === "road" || grid[nr][nc].type === "hq")
      );
    }

    function recalc() {
      let ps = 0, pd = 0, ws = 0, wd = 0, inc = 0, parks = 0, solar = 0, qa = 0, fires = 0, sites = 0, factories = 0;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const cell = grid[r][c];
        if (cell.fire) fires++;
        if (!cell.type || cell.type === "road") continue;
        if (cell.type === "hq") { ps += 10; ws += 10; inc += 8; continue; }
        const def = TOOL_MAP[cell.type];
        if (!def) continue;
        if (def.power > 0) ps += def.power; else pd += Math.abs(def.power);
        if (def.water > 0) ws += def.water; else wd += Math.abs(def.water);
        if (cell.type === "park") parks++;
        if (cell.type === "solar") solar++;
        if (cell.type === "qa") qa++;
        if (cell.type === "site") sites++;
        if (cell.type === "factory") factories++;
        const boost = cell.fire ? 0 : hasRoad(r, c) ? 1.0 : 0.45;
        inc += def.rev > 0 ? Math.round(def.rev * boost) : def.rev;
      }
      powerSup = ps; powerDem = pd;
      waterSup = ws; waterDem = wd;
      netIncome = inc;
      const utilPenalty = (ps < pd ? 18 : 0) + (ws < wd ? 16 : 0) + fires * 14;
      morale = clamp(72 + parks * 7 + solar * 4 + qa * 3 - factories * 3 - utilPenalty, 15, 100);
      risk = clamp(24 + factories * 5 + sites * 3 - qa * 11 - parks * 4 + fires * 15 + (ps < pd ? 14 : 0), 5, 95);
    }

    function respawnTrucks() {
      const roads = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (grid[r][c].type === "road") roads.push([r, c]);
      }
      const want = clamp(Math.floor(roads.length / 3), 1, 7);
      while (trucks.length < want && roads.length) {
        const [r, c] = roads[Math.floor(Math.random() * roads.length)];
        trucks.push({ r, c, tr: r, tc: c, t: 1, col: ["#fde047", "#38bdf8", "#f97316", "#4ade80"][Math.floor(Math.random() * 4)] });
      }
      if (trucks.length > want) trucks.length = want;
    }

    function updateTrucks() {
      trucks.forEach((tk) => {
        tk.t += 0.018 * Math.max(1, speed);
        if (tk.t >= 1) {
          tk.r = tk.tr; tk.c = tk.tc; tk.t = 0;
          const opts = [[tk.r - 1, tk.c], [tk.r + 1, tk.c], [tk.r, tk.c - 1], [tk.r, tk.c + 1]]
            .filter(([nr, nc]) => nr >= 0 && nr < N && nc >= 0 && nc < N && grid[nr][nc].type === "road");
          if (opts.length) {
            const pick = opts[Math.floor(Math.random() * opts.length)];
            tk.tr = pick[0]; tk.tc = pick[1];
          }
        }
      });
    }

    function stepMonth() {
      month += 1;
      recalc();
      const powerOk = powerSup >= powerDem;
      const waterOk = waterSup >= waterDem;
      let progGain = 0;

      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const cell = grid[r][c];
        if (!cell.type || cell.fire) continue;
        const connected = hasRoad(r, c);
        if (cell.type === "factory" && powerOk && waterOk && connected) {
          addFloater(r, c, `+$20K`, "#fde047");
          progGain += 1;
        } else if (cell.type === "site" && powerOk && waterOk && connected) {
          const gVal = morale >= 80 ? 5 : 4;
          progGain += gVal;
          addFloater(r, c, `+${gVal}%`, "#4ade80");
        } else if (cell.type === "qa" && powerOk) {
          progGain += 1;
        }
      }

      cash = Math.max(0, cash + netIncome);
      if (progGain > 0 && !won) {
        progress = clamp(progress + progGain, 0, 100);
        if (progress >= 100) {
          won = true;
          setBest("pm_city_wins", getBest("pm_city_wins") + 1);
          sfx.win();
          for (let i = 0; i < 4; i++) setTimeout(spawnFirework, i * 280);
          addLog(tr("🎉 CITY PROJECT 100% DELIVERED! Keep expanding in Sandbox!", "🎉 تم إنجاز المشروع بنسبة 100%! واصل التوسّع!"), "good");
        }
      }

      // Dynamic SimCity Disasters scaled by Risk Heat!
      if (!won && month >= 3 && Math.random() < clamp((risk - 12) / 210, 0.05, 0.28)) {
        const targets = [];
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const t = grid[r][c].type;
          if ((t === "factory" || t === "sub" || t === "site") && !grid[r][c].fire) targets.push([r, c]);
        }
        if (targets.length && Math.random() < 0.72) {
          const [fr, fc] = targets[Math.floor(Math.random() * targets.length)];
          grid[fr][fc].fire = true;
          sfx.zap();
          disasterMsg = tr("🔥 FIRE / FAULT! Select Repair Crew & click the burning building ($20K)!", "🔥 حريق/عطل! اختر فريق الإصلاح واضغط على المبنى ($20K)!");
          addLog(tr(`Fault outbreak at (${fr + 1},${fc + 1})! Dispatch Repair Crew.`, `عطل مفاجئ في (${fr + 1},${fc + 1})! أرسل فريق الإصلاح.`), "bad");
        } else {
          stormT = 220;
          sfx.hit();
          disasterMsg = tr("🌧️ Flash Storm sweeping the city! Keep Water & QA strong.", "🌧️ عاصفة مطرية تضرب المدينة!");
          addLog(tr("Flash storm passed across the grid.", "عاصفة مطرية تعبر المدينة."), "info");
        }
      } else if (stormT <= 0 && !grid.some((row) => row.some((x) => x.fire))) {
        disasterMsg = "";
      }

      recalc();
      updateHud();
    }

    function dozeAt(r, c) {
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      const cell = grid[r][c];
      if (!cell.type || cell.type === "hq") return;
      const refund = Math.round((TOOL_MAP[cell.type]?.cost || 10) * 0.5);
      cell.type = null; cell.fire = false;
      cash += refund;
      spawnPuff(r, c, "#cbd5e1", 9);
      addFloater(r, c, `+$${refund}K`, "#fde047");
      sfx.click(); recalc(); respawnTrucks(); updateHud();
    }

    function placeAt(r, c) {
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      const cell = grid[r][c];
      if (cell.terrain === "water" && tool !== "road") {
        sfx.zap(); addFloater(r, c, tr("WATER!", "ماء!"), "#38bdf8"); return;
      }
      if (tool === "fix") {
        if (!cell.fire) return;
        if (cash < 20) { sfx.zap(); addFloater(r, c, "LOW $!", "#fb7185"); return; }
        cash -= 20; cell.fire = false;
        spawnPuff(r, c, "#38bdf8", 12);
        addFloater(r, c, tr("FIXED!", "تم الإصلاح!"), "#4ade80");
        sfx.ring();
        disasterMsg = "";
        recalc(); updateHud(); return;
      }
      if (cell.type) return;
      const def = TOOL_MAP[tool];
      if (!def) return;
      if (cash < def.cost) { sfx.zap(); addFloater(r, c, "LOW $!", "#fb7185"); return; }

      cash -= def.cost;
      cell.type = tool;
      cell.pop = 0.05;
      cell.fire = false;
      spawnPuff(r, c, tool === "solar" || tool === "sub" ? "#fde047" : "#86efac", 10);
      addFloater(r, c, `-$${def.cost}K`, "#fbbf24");
      sfx.pop();
      recalc(); respawnTrucks(); updateHud();
    }

    // =========================================================
    // 2.5D ISOMETRIC RENDERER
    // =========================================================
    function drawDiamond(ctx, x, y, fill, stroke, lw = 1) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + TW / 2, y + TH / 2);
      ctx.lineTo(x, y + TH);
      ctx.lineTo(x - TW / 2, y + TH / 2);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }

    function drawBox(ctx, x, y, h, topCol, leftCol, rightCol, scale = 1) {
      const hh = h * scale;
      const dx = TW / 2 - 7, dy = TH / 2 - 3.5;
      const cy = y + TH / 2;
      // Left wall
      ctx.fillStyle = leftCol;
      ctx.beginPath(); ctx.moveTo(x - dx, cy); ctx.lineTo(x, cy + dy); ctx.lineTo(x, cy + dy - hh); ctx.lineTo(x - dx, cy - hh); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(16,54,48,0.65)"; ctx.lineWidth = 1.2; ctx.stroke();
      // Right wall
      ctx.fillStyle = rightCol;
      ctx.beginPath(); ctx.moveTo(x + dx, cy); ctx.lineTo(x, cy + dy); ctx.lineTo(x, cy + dy - hh); ctx.lineTo(x + dx, cy - hh); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Roof
      ctx.fillStyle = topCol;
      ctx.beginPath(); ctx.moveTo(x, cy - dy - hh); ctx.lineTo(x + dx, cy - hh); ctx.lineTo(x, cy + dy - hh); ctx.lineTo(x - dx, cy - hh); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    function drawBuilding(ctx, r, c, cell) {
      const { x, y } = toScreen(r, c);
      const cy = y + TH / 2;
      cell.pop = Math.min(1, cell.pop + 0.14);
      const s = cell.pop;
      const t = cell.type;
      const powered = powerSup >= powerDem;
      const watered = waterSup >= waterDem;

      if (t === "road") {
        // Road / Bridge if over water!
        drawDiamond(ctx, x, y, cell.terrain === "water" ? "#78350f" : "#334155", "#1e293b", 1.2);
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(x - 16, cy); ctx.lineTo(x + 16, cy); ctx.stroke();
        ctx.setLineDash([]);
        return;
      }

      if (t === "hq") {
        drawBox(ctx, x, y, 56, "#fef08a", "#0d9488", "#0f766e", s);
        // Glowing R rooftop badge!
        ctx.fillStyle = "#103630"; ctx.font = "900 18px Fredoka, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("R", x, cy - 56 * s + 6);
        // Windows
        ctx.fillStyle = "#fef9c3";
        [-14, -4, 6].forEach((wy) => {
          ctx.fillRect(x - 18, cy + wy - 20, 6, 5);
          ctx.fillRect(x + 12, cy + wy - 20, 6, 5);
        });
      } else if (t === "site") {
        drawBox(ctx, x, y, 22, "#fbbf24", "#d97706", "#b45309", s);
        // Animated yellow tower crane!
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, cy - 20 * s); ctx.lineTo(x, cy - 54 * s); ctx.lineTo(x + 24 * Math.cos(animT * 0.6), cy - 50 * s); ctx.stroke();
      } else if (t === "sub") {
        drawBox(ctx, x, y, 30, "#475569", "#334155", "#1e293b", s);
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(x - 9, cy - 30 * s); ctx.lineTo(x - 9, cy - 46 * s); ctx.moveTo(x + 9, cy - 30 * s); ctx.lineTo(x + 9, cy - 46 * s); ctx.stroke();
        ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(x, cy - 38 * s + Math.sin(animT * 8) * 1.5, 4.5, 0, Math.PI * 2); ctx.fill();
      } else if (t === "solar") {
        drawBox(ctx, x, y, 10, "#0284c7", "#0369a1", "#075985", s);
        // Shimmering sunlight glint
        ctx.strokeStyle = `rgba(254,249,195,${0.4 + 0.4 * Math.sin(animT * 3 + r + c)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - 14, cy - 10 * s); ctx.lineTo(x + 14, cy - 10 * s); ctx.stroke();
      } else if (t === "water") {
        drawBox(ctx, x, y, 28, "#38bdf8", "#0284c7", "#0369a1", s);
        ctx.fillStyle = "#e0f2fe"; ctx.beginPath(); ctx.arc(x, cy - 28 * s, 9, 0, Math.PI * 2); ctx.fill();
      } else if (t === "factory") {
        drawBox(ctx, x, y, 34, "#cbd5e1", "#94a3b8", "#64748b", s);
        // Smokestack
        ctx.fillStyle = "#475569"; ctx.fillRect(x + 8, cy - 52 * s, 8, 22 * s);
        ctx.fillStyle = `rgba(226,232,240,${0.35 + 0.2 * Math.sin(animT * 3)})`;
        ctx.beginPath(); ctx.arc(x + 12 + Math.sin(animT * 2) * 3, cy - 58 * s - (animT * 10 % 14), 5, 0, Math.PI * 2); ctx.fill();
      } else if (t === "qa") {
        drawBox(ctx, x, y, 48, "#5eead4", "#0f766e", "#115e59", s);
        // Spinning radar dish
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.6;
        const ang = animT * 2.5;
        ctx.beginPath(); ctx.arc(x, cy - 52 * s, 8, ang, ang + Math.PI); ctx.stroke();
      } else if (t === "park") {
        drawDiamond(ctx, x, y, "#16a34a", "#14532d", 1);
        [[-10, -2], [9, 2], [0, -8]].forEach(([ox, oy], i) => {
          ctx.fillStyle = "#78350f"; ctx.fillRect(x + ox - 2, cy + oy - 8 * s, 4, 8 * s);
          ctx.fillStyle = i % 2 ? "#22c55e" : "#4ade80";
          ctx.beginPath(); ctx.arc(x + ox, cy + oy - 13 * s, 8.5 * s, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Shortage pulsing alert icon
      if (t !== "park" && t !== "road" && t !== "hq" && (t === "site" || t === "factory")) {
        if (!powered || !watered) {
          ctx.fillStyle = "#ef4444";
          ctx.beginPath(); ctx.arc(x, cy - 48 + Math.sin(animT * 8) * 3, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(!powered ? "⚡" : "💧", x, cy - 44 + Math.sin(animT * 8) * 3);
        }
      }

      // Animated Fire / Fault Plume!
      if (cell.fire) {
        const fl = Math.sin(animT * 14) * 4;
        ctx.font = "28px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("🔥", x, cy - 28 + fl);
        ctx.fillStyle = "rgba(239,68,68,0.28)";
        ctx.beginPath(); ctx.arc(x, cy - 16, 26 + fl, 0, Math.PI * 2); ctx.fill();
      }
    }

    function drawCity(canvas) {
      const ctx = canvas.getContext("2d");
      const W = canvas.width, H = canvas.height;
      animT += 0.032;

      // Rich sky-to-island gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, stormT > 0 ? "#1e293b" : "#0ea5e9");
      sky.addColorStop(0.45, stormT > 0 ? "#0f172a" : "#0f766e");
      sky.addColorStop(1, "#042f2e");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      // Soft drifting clouds behind city
      clouds.forEach((cl) => {
        cl.x += 0.22; if (cl.x > W + 120) cl.x = -120;
        ctx.fillStyle = stormT > 0 ? "rgba(100,116,139,0.28)" : "rgba(255,255,255,0.2)";
        ctx.beginPath();
        ctx.ellipse(cl.x, cl.y, 46 * cl.s, 16 * cl.s, 0, 0, Math.PI * 2);
        ctx.ellipse(cl.x + 28 * cl.s, cl.y - 6 * cl.s, 30 * cl.s, 14 * cl.s, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Island thick earth base lip
      const bot = toScreen(N - 1, N - 1);
      const left = toScreen(N - 1, 0);
      const right = toScreen(0, N - 1);
      ctx.fillStyle = "#57534e";
      ctx.beginPath(); ctx.moveTo(left.x - TW / 2, left.y + TH / 2); ctx.lineTo(bot.x, bot.y + TH); ctx.lineTo(bot.x, bot.y + TH + 22); ctx.lineTo(left.x - TW / 2, left.y + TH / 2 + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#44403c";
      ctx.beginPath(); ctx.moveTo(right.x + TW / 2, right.y + TH / 2); ctx.lineTo(bot.x, bot.y + TH); ctx.lineTo(bot.x, bot.y + TH + 22); ctx.lineTo(right.x + TW / 2, right.y + TH / 2 + 22); ctx.closePath(); ctx.fill();

      // Draw Isometric Tiles & Buildings back-to-front (painter's algorithm!)
      for (let sum = 0; sum <= (N - 1) * 2; sum++) {
        for (let r = 0; r < N; r++) {
          const c = sum - r;
          if (c < 0 || c >= N) continue;
          const cell = grid[r][c];
          const { x, y } = toScreen(r, c);
          if (cell.terrain === "water") {
            const wave = Math.sin(animT * 3 + r + c) * 0.1;
            drawDiamond(ctx, x, y, `rgba(14,165,233,${0.86 + wave})`, "rgba(186,230,253,0.45)", 1);
          } else {
            const checker = (r + c) % 2 === 0;
            drawDiamond(ctx, x, y, checker ? "#22c55e" : "#16a34a", "rgba(16,54,48,0.28)", 1);
          }

          // Hover placement preview ghost!
          if (hover && hover.r === r && hover.c === c) {
            const ok = tool === "doze" || tool === "fix" || (!cell.type && (cell.terrain !== "water" || tool === "road") && cash >= (TOOL_MAP[tool]?.cost || 0));
            drawDiamond(ctx, x, y, ok ? "rgba(253,224,71,0.36)" : "rgba(239,68,68,0.45)", ok ? "#fde047" : "#ef4444", 2.5);
          }

          if (cell.type) drawBuilding(ctx, r, c, cell);
        }
      }

      // Draw tiny moving delivery trucks on roads!
      trucks.forEach((tk) => {
        const rr = tk.r + (tk.tr - tk.r) * tk.t;
        const cc = tk.c + (tk.tc - tk.c) * tk.t;
        const p = toScreen(rr, cc);
        ctx.fillStyle = tk.col; ctx.strokeStyle = "#103630"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(p.x - 6, p.y + TH / 2 - 8, 12, 8, 2); ctx.fill(); ctx.stroke();
      });

      // Rain overlay during storm
      if (stormT > 0) {
        stormT--;
        ctx.strokeStyle = "rgba(186,230,253,0.45)"; ctx.lineWidth = 1.4;
        for (let i = 0; i < 40; i++) {
          const rx = ((i * 37 + animT * 180) % (W + 60)) - 30;
          const ry = (i * 53 + animT * 420) % H;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
        }
      }

      // Dust puffs & Fireworks
      puffs.forEach((pf) => { pf.x += pf.vx; pf.y += pf.vy; pf.vy += 0.08; pf.life -= 0.03; ctx.globalAlpha = Math.max(0, pf.life); ctx.fillStyle = pf.color; ctx.beginPath(); ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2); ctx.fill(); });
      puffs = puffs.filter((pf) => pf.life > 0);
      fireworks.forEach((fw) => { fw.x += fw.vx; fw.y += fw.vy; fw.vy += 0.06; fw.life -= 0.022; ctx.globalAlpha = Math.max(0, fw.life); ctx.fillStyle = fw.c; ctx.beginPath(); ctx.arc(fw.x, fw.y, 3.2, 0, Math.PI * 2); ctx.fill(); });
      fireworks = fireworks.filter((fw) => fw.life > 0);
      ctx.globalAlpha = 1;

      // Floating cash/progress popups
      floaters.forEach((f) => {
        f.y -= 0.65; f.life -= 0.014;
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.font = "900 13px monospace"; ctx.textAlign = "center";
        ctx.strokeStyle = "#103630"; ctx.lineWidth = 4; ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
      });
      floaters = floaters.filter((f) => f.life > 0);
      ctx.globalAlpha = 1;

      // Simulation Tick!
      updateTrucks();
      if (speed > 0) {
        tickAcc += speed;
        if (tickAcc >= 145) { tickAcc = 0; stepMonth(); }
      }
      raf = requestAnimationFrame(() => drawCity(canvas));
    }

    function updateHud() {
      const set = (id, v) => { const el = box.querySelector("#" + id); if (el) el.textContent = v; };
      set("scCash", `$${cash}K`);
      set("scInc", `${netIncome >= 0 ? "+" : ""}$${netIncome}K`);
      set("scPow", `${powerSup}/${powerDem}`);
      set("scWat", `${waterSup}/${waterDem}`);
      set("scMor", `${morale}%`);
      set("scProg", `${progress}%`);
      set("scMo", `M${month}`);
      const pEl = box.querySelector("#scProgBar");
      if (pEl) pEl.style.width = `${progress}%`;
      const tier = [...TIERS].reverse().find((t) => progress >= t.prog) || TIERS[0];
      set("scTier", tier[L()]);
      const dEl = box.querySelector("#scAlert");
      if (dEl) { dEl.textContent = disasterMsg; dEl.hidden = !disasterMsg; }
      const logEl = box.querySelector("#scLog");
      if (logEl) logEl.innerHTML = log.map((x) => `<div class="pm-log-item is-${x.kind}"><span dir="ltr">M${x.m}</span> ${esc(x.t)}</div>`).join("");
      const st = box.querySelectorAll(".pro-stat strong");
      if (st[0]) st[0].textContent = `$${cash}K`;
      if (st[1]) st[1].textContent = `${progress}%`;
    }

    function renderUI() {
      const lang = L();
      const tier = [...TIERS].reverse().find((t) => progress >= t.prog) || TIERS[0];
      const toolsHtml = TOOLS.map((t) => `
        <button type="button" class="sc-tool ${tool === t.id ? "is-active" : ""}" data-sc-tool="${t.id}" title="${esc(t.hint[lang])}">
          <span class="sc-tool-ic">${t.icon}</span>
          <strong>${esc(t[lang])}</strong>
          <small>${t.cost > 0 ? `$${t.cost}K` : t.id === "fix" ? "$20K" : "50%"}</small>
        </button>
      `).join("");

      box.innerHTML = `
        ${headHtml(g, [
          { label: "TREASURY", val: `$${cash}K` },
          { label: "PROJECT", val: `${progress}%` },
          { label: "WINS", val: getBest("pm_city_wins") },
        ])}
        <div class="pro-body">
          <div class="sc-mode-switch">
            <button type="button" class="sc-mode-btn is-active">🏙️ ${esc(tr("Project City (SimCity)", "مدينة المشاريع (SimCity)"))}</button>
            <button type="button" class="sc-mode-btn" data-sc-rpg>📖 ${esc(tr("Story RPG Mode", "وضع القصة RPG"))}</button>
          </div>

          <div class="sc-ticker" dir="ltr">
            <div class="sc-met"><span>TREASURY</span><strong id="scCash">$${cash}K</strong></div>
            <div class="sc-met"><span>INCOME</span><strong id="scInc">${netIncome >= 0 ? "+" : ""}$${netIncome}K</strong></div>
            <div class="sc-met"><span>POWER MW</span><strong id="scPow">${powerSup}/${powerDem}</strong></div>
            <div class="sc-met"><span>WATER</span><strong id="scWat">${waterSup}/${waterDem}</strong></div>
            <div class="sc-met"><span>MORALE</span><strong id="scMor">${morale}%</strong></div>
            <div class="sc-met"><span>MONTH</span><strong id="scMo">M${month}</strong></div>
          </div>

          <div class="sc-prog-wrap">
            <div class="sc-prog-hdr">
              <strong id="scTier">${esc(tier[lang])}</strong>
              <span id="scProg">${progress}%</span>
            </div>
            <div class="sc-prog-track"><div class="sc-prog-fill" id="scProgBar" style="width:${progress}%"></div></div>
          </div>

          <div id="scAlert" class="sc-alert" ${disasterMsg ? "" : "hidden"}>${esc(disasterMsg)}</div>

          <div class="sc-canvas-wrap">
            <canvas id="scCanvas" width="800" height="475"></canvas>
          </div>
          <div class="text-xs opacity-80 text-center">${esc(tr("Tap/click to build · Long-press (phone/tablet) or right-click (PC) to demolish (50% refund)", "اضغط للبناء · ضغط مطوّل (جوال/تابلت) أو كليك يمين (كمبيوتر) للهدم واسترداد 50%"))}</div>

          <div class="sc-tools">${toolsHtml}</div>

          <div class="sc-foot">
            <div class="rg-pad-row">
              <button type="button" class="rg-ctrl ${speed === 0 ? "rg-ctrl--gold" : ""}" data-sc-spd="0">⏸</button>
              <button type="button" class="rg-ctrl ${speed === 1 ? "rg-ctrl--teal" : ""}" data-sc-spd="1">▶ 1×</button>
              <button type="button" class="rg-ctrl ${speed === 2 ? "rg-ctrl--gold" : ""}" data-sc-spd="2">⏩ 2×</button>
              <button type="button" class="rg-ctrl" data-sc-fw>🎆 ${esc(tr("Reset City", "مدينة جديدة"))}</button>
            </div>
            <div class="pm-log-box" id="scLog">${log.map((x) => `<div class="pm-log-item is-${x.kind}"><span dir="ltr">M${x.m}</span> ${esc(x.t)}</div>`).join("")}</div>
          </div>
        </div>
      `;

      const cvs = box.querySelector("#scCanvas");
      const pick = (e) => {
        const rect = cvs.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width) * cvs.width;
        const my = ((e.clientY - rect.top) / rect.height) * cvs.height;
        return toTile(mx, my);
      };
      let holdTimer = 0, holdStartX = 0, holdStartY = 0;
      const clearHold = () => { if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; } };

      cvs.addEventListener("pointermove", (e) => {
        hover = pick(e);
        if (holdTimer && Math.hypot(e.clientX - holdStartX, e.clientY - holdStartY) > 10) clearHold();
        if (painting && tool === "road") placeAt(hover.r, hover.c);
      });
      cvs.addEventListener("pointerdown", (e) => {
        if (e.button === 2) return;
        hover = pick(e);
        const { r, c } = hover;
        const occupied = r >= 0 && r < N && c >= 0 && c < N && grid[r][c]?.type && grid[r][c].type !== "hq";
        if ((e.pointerType === "touch" || e.pointerType === "pen") && occupied && tool !== "fix") {
          clearHold();
          holdStartX = e.clientX; holdStartY = e.clientY;
          holdTimer = setTimeout(() => {
            holdTimer = 0;
            if (!cvs.isConnected) return;
            try { navigator.vibrate?.(25); } catch {}
            dozeAt(r, c);
          }, 420);
          return;
        }
        painting = true;
        placeAt(r, c);
      });
      cvs.addEventListener("pointerup", () => {
        painting = false;
        if (holdTimer) {
          clearHold();
          if (hover) placeAt(hover.r, hover.c);
        }
      });
      cvs.addEventListener("pointercancel", () => { painting = false; clearHold(); });
      cvs.addEventListener("pointerleave", () => { painting = false; hover = null; clearHold(); });
      cvs.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        clearHold();
        const t = pick(e);
        dozeAt(t.r, t.c);
      });

      box.querySelectorAll("[data-sc-tool]").forEach((b) => b.addEventListener("click", () => {
        tool = b.getAttribute("data-sc-tool"); sfx.click();
        box.querySelectorAll("[data-sc-tool]").forEach((x) => x.classList.toggle("is-active", x === b));
      }));
      box.querySelectorAll("[data-sc-spd]").forEach((b) => b.addEventListener("click", () => {
        speed = Number(b.getAttribute("data-sc-spd")); sfx.click();
        box.querySelectorAll("[data-sc-spd]").forEach((x) => {
          const sv = Number(x.getAttribute("data-sc-spd"));
          x.className = `rg-ctrl ${sv === speed ? (sv === 1 ? "rg-ctrl--teal" : "rg-ctrl--gold") : ""}`;
        });
      }));
      box.querySelector("[data-sc-fw]")?.addEventListener("click", () => { cancelAnimationFrame(raf); initCity(); });
      box.querySelector("[data-sc-rpg]")?.addEventListener("click", () => { cancelAnimationFrame(raf); onSwitchRpg(); });

      runCleanups();
      onClean(() => { clearHold(); cancelAnimationFrame(raf); });
      drawCity(cvs);
    }

    initCity();
  }

  window.REHAF_mountProjectCity = mountProjectCity;
})();
