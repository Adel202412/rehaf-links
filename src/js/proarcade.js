(() => {
  "use strict";

  const LANG_KEY = "rehaf_lang";
  const BEST_PREFIX = "rehaf_pro_";

  const getLang = () => {
    const l = document.documentElement.lang;
    if (l === "ar" || l === "en") return l;
    try { return localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en"; } catch { return "en"; }
  };
  const isAr = () => getLang() === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const gcd = (a, b) => {
    let x = Math.abs(a), y = Math.abs(b);
    while (y) [x, y] = [y, x % y];
    return x || 1;
  };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const isPrime = (n) => {
    if (n < 2) return false;
    if (n % 2 === 0) return n === 2;
    for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
    return true;
  };
  const toRoman = (num) => {
    const map = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
    let n = num, out = "";
    for (const [v, s] of map) { while (n >= v) { out += s; n -= v; } }
    return out;
  };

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

  // Gentle retro Web Audio
  let actx = null;
  const muted = () => document.getElementById("arcadeMuteBtn")?.getAttribute("aria-pressed") === "true";
  function tone(freq, dur = 0.09, type = "square", vol = 0.045, delay = 0) {
    if (muted()) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!actx) actx = new Ctx();
      if (actx.state === "suspended") actx.resume().catch(() => {});
      const t = actx.currentTime + delay;
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(actx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch {}
  }
  const sfx = {
    ring: () => { tone(987, 0.06, "triangle", 0.06, 0); tone(1318, 0.14, "triangle", 0.06, 0.055); },
    hit: () => tone(240, 0.07, "square", 0.04),
    good: () => { tone(523, 0.09, "triangle", 0.06, 0); tone(784, 0.14, "triangle", 0.06, 0.08); },
    bad: () => { tone(190, 0.14, "sawtooth", 0.04, 0); tone(140, 0.18, "sawtooth", 0.04, 0.1); },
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
    click: () => tone(520, 0.04, "sine", 0.03),
  };

  let activeCat = "sega";
  let activeGameId = null;
  let cleanupFns = [];
  function runCleanups() {
    while (cleanupFns.length) {
      const fn = cleanupFns.pop();
      try { fn(); } catch {}
    }
  }
  function onClean(fn) { cleanupFns.push(fn); }

  const stageEl = () => document.getElementById("proArcadeStage");

  function headHtml(g, stats = []) {
    const sh = stats.map((s) => `<div class="pro-stat"><span>${esc(s.label)}</span><strong>${esc(s.val)}</strong></div>`).join("");
    return `
      <div class="pro-head">
        <div class="min-w-0">
          <span class="pro-kicker">${esc(g.badge[getLang()])}</span>
          <h2 class="pro-title mt-1">${esc(g.title[getLang()])}</h2>
          <p class="pro-sub">${esc(g.desc[getLang()])}</p>
        </div>
        ${sh ? `<div class="pro-stats" dir="ltr">${sh}</div>` : ""}
      </div>
    `;
  }

  function msgHtml(kind, text) {
    if (!text) return "";
    const cls = kind === "good" ? "is-good" : kind === "bad" ? "is-bad" : "is-info";
    return `<div class="pro-msg ${cls}" role="status" aria-live="polite">${esc(text)}</div>`;
  }

  function drawCartoonR(ctx, cx, cy, opts = {}) {
    const INK = "#103630";
    const { scale = 0.72, facing = 1, phase = 0, moving = false, airborne = false, power = false } = opts;
    const swing = moving ? Math.sin(phase) * 9 : airborne ? 7 : 0;
    const bob = moving ? Math.abs(Math.sin(phase)) * 3 : 0;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(facing * scale, scale);
    ctx.translate(0, 22 - bob);
    if (power) {
      ctx.fillStyle = "rgba(253, 224, 71, 0.35)";
      ctx.beginPath(); ctx.arc(0, -24, 30, 0, Math.PI * 2); ctx.fill();
    }
    [[-8 - swing * 0.65, -3], [6 + swing * 0.65, -3]].forEach(([sx, sy]) => {
      ctx.save(); ctx.translate(sx, sy);
      ctx.fillStyle = "#f97316"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-8, -7, 18, 10, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(-5, -1, 12, 3);
      ctx.restore();
    });
    ctx.font = "700 49px 'Fredoka', 'Source Sans 3', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.strokeText("R", 0, -25);
    ctx.fillStyle = power ? "#fde047" : "#14b8a6";
    ctx.fillText("R", 0, -25);
    [[-18 + swing * 0.4, -24], [18 - swing * 0.4, -24]].forEach(([gx, gy]) => {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(gx, gy, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    [-4, 7].forEach((ex) => {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(ex, -31, 4.8, 5.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + 1.4, -30.6, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(ex + 2.2, -32.2, 1.1, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "rgba(251, 113, 133, 0.7)";
    ctx.beginPath(); ctx.ellipse(-9, -25, 3, 1.8, 0, 0, Math.PI * 2); ctx.ellipse(11, -25, 3, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(2, -25, 5, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.restore();
  }

  // Categories (5 × 10 = 50 games!)
  const CATS = [
    { id: "sega", icon: "🎮", en: "Sega Retro (10)", ar: "سيجا كلاسيك (10)" },
    { id: "math", icon: "➕", en: "Math Arena (10)", ar: "الرياضيات (10)" },
    { id: "code", icon: "💻", en: "Coding Lab (10)", ar: "البرمجة (10)" },
    { id: "pm", icon: "📊", en: "PM Mastery (10)", ar: "إدارة المشاريع (10)" },
    { id: "ee", icon: "⚡", en: "Electronics (10)", ar: "الإلكترونيات (10)" },
  ];

  const GAMES = [
    // --- 10 SEGA RETRO ---
    { id: "sega_rings", cat: "sega", icon: "💍", badge: { en: "Sega 16-Bit", ar: "سيجا" }, title: { en: "Ring Runner", ar: "عدّاء الخواتم" }, desc: { en: "Collect golden rings, dodge spikes", ar: "اجمع الخواتم الذهبية وتفادَ الأشواك" } },
    { id: "sega_brick", cat: "sega", icon: "🧱", badge: { en: "Sega Arcade", ar: "أركيد" }, title: { en: "Brick Breaker", ar: "محطّم الطوب" }, desc: { en: "Bounce the ball & clear neon bricks", ar: "ارتد الكرة وحطّم القوالب" } },
    { id: "sega_snake", cat: "sega", icon: "🐍", badge: { en: "Retro Classic", ar: "كلاسيك" }, title: { en: "Turbo Snake", ar: "الأفعى السريعة" }, desc: { en: "Eat energy orbs & grow longer", ar: "كل الكرات المضيئة وطوّل الأفعى" } },
    { id: "sega_pong", cat: "sega", icon: "🏓", badge: { en: "Duel", ar: "تحدي" }, title: { en: "Retro Pong", ar: "بونج الكلاسيكية" }, desc: { en: "Beat the bot paddle to 5 points", ar: "اهزم الحاسوب حتى 5 نقاط" } },
    { id: "sega_space", cat: "sega", icon: "🚀", badge: { en: "Shooter", ar: "فضاء" }, title: { en: "Star Blaster", ar: "مدمّر النجوم" }, desc: { en: "Blast descending arcade waves", ar: "دمّر سفن الفضاء القادمة" } },
    { id: "sega_flappy", cat: "sega", icon: "🕊️", badge: { en: "Reflex", ar: "سرعة" }, title: { en: "Jet Hop", ar: "القفز النفاث" }, desc: { en: "Tap through emerald gates", ar: "اقفز بين البوابات الخضراء" } },
    { id: "sega_mole", cat: "sega", icon: "🤖", badge: { en: "Arcade", ar: "أركيد" }, title: { en: "Whack-a-Bot", ar: "اضرب الروبوت" }, desc: { en: "Tap popping bots for combos", ar: "اضغط على الروبوتات بسرعة" } },
    { id: "sega_connect", cat: "sega", icon: "🟡", badge: { en: "Strategy", ar: "تخطيط" }, title: { en: "Four in a Row", ar: "أربعة في صف" }, desc: { en: "Connect 4 discs vs smart bot", ar: "كوّن 4 قطع متتالية ضد البوت" } },
    { id: "sega_ttt", cat: "sega", icon: "❌", badge: { en: "Classic", ar: "كلاسيك" }, title: { en: "Super Tic-Tac-Toe", ar: "إكس أو الذكية" }, desc: { en: "Outsmart the minimax CPU", ar: "تحدَّ الذكاء في إكس أو" } },
    { id: "sega_mines", cat: "sega", icon: "💣", badge: { en: "Puzzle", ar: "ألغاز" }, title: { en: "Mine Sweeper", ar: "كاسحة الألغام" }, desc: { en: "Clear 7×7 grid with flag mode", ar: "اكشف الشبكة وتجنّب الألغام" } },

    // --- 10 MATH ARENA ---
    { id: "math_prime", cat: "math", icon: "🔢", badge: { en: "Number Theory", ar: "أعداد" }, title: { en: "Prime Hunter", ar: "صائد الأعداد الأولية" }, desc: { en: "Is it Prime or Composite?", ar: "هل العدد أولي أم مركب؟" } },
    { id: "math_factor", cat: "math", icon: "✂️", badge: { en: "Math", ar: "رياضيات" }, title: { en: "GCD Match", ar: "القاسم المشترك" }, desc: { en: "Find the Greatest Common Divisor", ar: "أوجد القاسم المشترك الأكبر" } },
    { id: "math_lcm", cat: "math", icon: "✖️", badge: { en: "Math", ar: "رياضيات" }, title: { en: "LCM Express", ar: "المضاعف المشترك" }, desc: { en: "Spot the Least Common Multiple", ar: "أوجد المضاعف المشترك الأصغر" } },
    { id: "math_percent", cat: "math", icon: "💯", badge: { en: "Real Math", ar: "نسب" }, title: { en: "Percent Sprint", ar: "سباق النسب" }, desc: { en: "Fast % of numbers & discounts", ar: "احسب النسب والخصومات بسرعة" } },
    { id: "math_roman", cat: "math", icon: "🏛️", badge: { en: "Classics", ar: "أرقام" }, title: { en: "Roman Numerals", ar: "الأرقام الرومانية" }, desc: { en: "Convert XIV, XLII, LXXXIV…", ar: "حوّل الأرقام الرومانية" } },
    { id: "math_power", cat: "math", icon: "²", badge: { en: "Algebra", ar: "قوى" }, title: { en: "Powers & Roots", ar: "القوى والجذور" }, desc: { en: "Squares, cubes & exact roots", ar: "مربعات ومكعبات وجذور" } },
    { id: "math_angle", cat: "math", icon: "📐", badge: { en: "Geometry", ar: "هندسة" }, title: { en: "Trig & Angles", ar: "الزوايا والمثلثات" }, desc: { en: "Special angles, sin/cos & sums", ar: "زوايا المثلث والدوال المثلثية" } },
    { id: "math_ratio", cat: "math", icon: "⚖️", badge: { en: "Math", ar: "نسبة" }, title: { en: "Ratio Balance", ar: "توازن النسب" }, desc: { en: "Solve a : b = c : ?", ar: "أوجد الحد الناقص في التناسب" } },
    { id: "math_mod", cat: "math", icon: "🕒", badge: { en: "Modular", ar: "باقي" }, title: { en: "Clock Math (Mod)", ar: "حساب الباقي" }, desc: { en: "Remainder & modulo sprint", ar: "مسائل باقي القسمة (mod)" } },
    { id: "math_est", cat: "math", icon: "🎯", badge: { en: "Mental", ar: "تقدير" }, title: { en: "Quick Estimate", ar: "التقدير السريع" }, desc: { en: "Pick the closest answer fast", ar: "اختر أقرب ناتج بدون آلة حاسبة" } },

    // --- 10 CODING LAB ---
    { id: "code_bin", cat: "code", icon: "01", badge: { en: "Interactive", ar: "تفاعلي" }, title: { en: "Binary Decoder", ar: "مفاتيح الثنائي" }, desc: { en: "Flip 8-bit switches to hit target", ar: "بدّل 8 بتات للوصول للرقم" } },
    { id: "code_hex", cat: "code", icon: "🎨", badge: { en: "CSS / Hex", ar: "ألوان" }, title: { en: "Hex Color Match", ar: "ألوان Hex" }, desc: { en: "Match the live swatch to its hex", ar: "طابق اللون مع كود Hex" } },
    { id: "code_gates", cat: "code", icon: "🔌", badge: { en: "Interactive", ar: "بوابات" }, title: { en: "Logic Gate Sim", ar: "محاكي البوابات" }, desc: { en: "Toggle A/B to make output = 1", ar: "اضبط A وB ليصبح الخرج 1" } },
    { id: "code_trace", cat: "code", icon: "▶️", badge: { en: "Code Trace", ar: "تتبع" }, title: { en: "Output Tracer", ar: "تتبع المخرجات" }, desc: { en: "Predict what short code prints", ar: "توقّع ناتج الكود القصير" } },
    { id: "code_bigo", cat: "code", icon: "📈", badge: { en: "Algorithms", ar: "تعقيد" }, title: { en: "Big-O Time Lab", ar: "تعقيد الخوارزميات" }, desc: { en: "O(1), O(log n), O(n), O(n²)", ar: "حدد سرعة وتعقيد الكود" } },
    { id: "code_http", cat: "code", icon: "🌐", badge: { en: "Web Dev", ar: "ويب" }, title: { en: "HTTP Status Hero", ar: "رموز HTTP" }, desc: { en: "Match 200, 401, 404, 429, 500…", ar: "رموز استجابة الخادم" } },
    { id: "code_git", cat: "code", icon: "🌿", badge: { en: "Git", ar: "جيت" }, title: { en: "Git Rescue", ar: "إنقاذ Git" }, desc: { en: "Pick the exact Git command", ar: "اختر أمر Git الصحيح" } },
    { id: "code_sql", cat: "code", icon: "🗄️", badge: { en: "SQL", ar: "قواعد" }, title: { en: "SQL Query Pick", ar: "استعلامات SQL" }, desc: { en: "Choose the right query clause", ar: "اختر استعلام SQL الصحيح" } },
    { id: "code_bitwise", cat: "code", icon: "⚙️", badge: { en: "Low-Level", ar: "بتات" }, title: { en: "Bitwise Ops", ar: "العمليات البتية" }, desc: { en: "Solve &, |, ^, <<, >>", ar: "مسائل العمليات المنطقية للبتات" } },
    { id: "code_ascii", cat: "code", icon: "📚", badge: { en: "Data Struct", ar: "هياكل" }, title: { en: "Stack & Queue", ar: "المكدس والطابور" }, desc: { en: "Trace LIFO vs FIFO outputs", ar: "تتبع LIFO وFIFO بدقة" } },

    // --- 10 PM MASTERY ---
    { id: "pm_evm", cat: "pm", icon: "💰", badge: { en: "PMP Formula", ar: "قيمة مكتسبة" }, title: { en: "EVM Calculator", ar: "حاسبة EVM" }, desc: { en: "SPI, CPI, CV & SV status check", ar: "تحليل أداء التكلفة والجدول" } },
    { id: "pm_comm", cat: "pm", icon: "💬", badge: { en: "PMP Formula", ar: "تواصل" }, title: { en: "Comm Channels", ar: "قنوات التواصل" }, desc: { en: "Apply n(n−1)/2 with team changes", ar: "احسب قنوات التواصل بالفريق" } },
    { id: "pm_pert", cat: "pm", icon: "⏱️", badge: { en: "PMP Formula", ar: "تقدير" }, title: { en: "PERT Estimator", ar: "تقدير PERT" }, desc: { en: "Compute (O + 4M + P) / 6", ar: "احسب المدة المتوقعة بالمعادلة" } },
    { id: "pm_cpm", cat: "pm", icon: "🗺️", badge: { en: "Schedule", ar: "جدولة" }, title: { en: "Critical Path", ar: "المسار الحرج" }, desc: { en: "Spot critical tasks & float", ar: "حدد المسار الحرج والمرونة" } },
    { id: "pm_risk", cat: "pm", icon: "🛡️", badge: { en: "Risk", ar: "مخاطر" }, title: { en: "Risk Response", ar: "الاستجابة للمخاطر" }, desc: { en: "Avoid, Mitigate, Transfer, Share", ar: "تجنب، تخفيف، نقل أو قبول الخطر" } },
    { id: "pm_agile", cat: "pm", icon: "🔄", badge: { en: "Agile/Scrum", ar: "أجايل" }, title: { en: "Agile & Scrum", ar: "أجايل وسكرم" }, desc: { en: "Ceremonies, velocity & WIP", ar: "الاجتماعات والأدوار والسرعة" } },
    { id: "pm_raci", cat: "pm", icon: "👥", badge: { en: "Team", ar: "مسؤوليات" }, title: { en: "RACI Matcher", ar: "مصفوفة RACI" }, desc: { en: "Who is R, A, C, or I?", ar: "من المسؤول والمحاسب والمستشار؟" } },
    { id: "pm_contract", cat: "pm", icon: "📝", badge: { en: "Procurement", ar: "عقود" }, title: { en: "Contract Picker", ar: "أنواع العقود" }, desc: { en: "FFP, T&M, CPFF & risk sharing", ar: "مخاطر العقود بين المالك والمقاول" } },
    { id: "pm_tuckman", cat: "pm", icon: "🏆", badge: { en: "Leadership", ar: "قيادة" }, title: { en: "Team Stages", ar: "مراحل الفريق" }, desc: { en: "Forming → Performing ladder", ar: "نموذج تاكمان لبناء الفرق" } },
    { id: "pm_scope", cat: "pm", icon: "📋", badge: { en: "Governance", ar: "نطاق" }, title: { en: "Change Control", ar: "ضبط التغيير" }, desc: { en: "Scope creep, CCB & baselines", ar: "إدارة التغيير وزحف النطاق" } },

    // --- 10 ELECTRONICS LAB ---
    { id: "ee_resistor", cat: "ee", icon: "🎚️", badge: { en: "Live SVG", ar: "مقاومة" }, title: { en: "Resistor Colors", ar: "ألوان المقاومات" }, desc: { en: "Read 4-band color codes live", ar: "اقرأ كود ألوان المقاومة" } },
    { id: "ee_ohm", cat: "ee", icon: "⚡", badge: { en: "Circuit Lab", ar: "أوم" }, title: { en: "Ohm's Law Dash", ar: "قانون أوم" }, desc: { en: "Solve V, I or R with mA & kΩ", ar: "احسب الجهد أو التيار أو المقاومة" } },
    { id: "ee_power", cat: "ee", icon: "💡", badge: { en: "Circuit Lab", ar: "قدرة" }, title: { en: "Power & Wattage", ar: "القدرة الكهربائية" }, desc: { en: "P = V·I, I²R & V²/R", ar: "حسابات الواط والفقد الحراري" } },
    { id: "ee_series", cat: "ee", icon: "🔗", badge: { en: "Live SVG", ar: "دوائر" }, title: { en: "Series & Parallel", ar: "توالي وتوازي" }, desc: { en: "Find equivalent R_eq from diagram", ar: "احسب المقاومة المكافئة" } },
    { id: "ee_div", cat: "ee", icon: "➗", badge: { en: "Analog", ar: "مقسّم جهد" }, title: { en: "Voltage Divider", ar: "مقسّم الجهد" }, desc: { en: "Compute Vout = Vin·R2/(R1+R2)", ar: "احسب جهد الخرج للدائرة" } },
    { id: "ee_led", cat: "ee", icon: "🔴", badge: { en: "Practical", ar: "LED" }, title: { en: "LED Resistor", ar: "مقاومة الليد" }, desc: { en: "Size the safe limiting resistor", ar: "احسب مقاومة حماية LED" } },
    { id: "ee_rc", cat: "ee", icon: "🔋", badge: { en: "Transients", ar: "مكثفات" }, title: { en: "RC Time Constant", ar: "ثابت الزمن RC" }, desc: { en: "Calculate τ = R·C & 5τ charge", ar: "احسب ثابت الزمن وشحن المكثف" } },
    { id: "ee_freq", cat: "ee", icon: "〰️", badge: { en: "Signals", ar: "إشارات" }, title: { en: "Freq & Nyquist", ar: "التردد ونايكست" }, desc: { en: "f = 1/T & minimum sample rate", ar: "التردد والدور ومعدل العيّنات" } },
    { id: "ee_db", cat: "ee", icon: "📶", badge: { en: "RF / Audio", ar: "ديسيبل" }, title: { en: "Decibels & Gain", ar: "الكسب بالديسيبل" }, desc: { en: "Power 10log vs Voltage 20log", ar: "نسبة الكسب للقدرة والجهد" } },
    { id: "ee_comp", cat: "ee", icon: "🔬", badge: { en: "EE Core", ar: "أساسيات" }, title: { en: "Op-Amp & Core EE", ar: "المكبرات والعناصر" }, desc: { en: "MOSFET, BJT, RMS, ADC & KVL", ar: "ترانزستور، RMS، محول ADC" } },
  ];

  // =========================================================
  // GENERIC PROCEDURAL / QUIZ ENGINE (used by Math, Code, PM, EE)
  // =========================================================
  function runQuiz(g, nextFn) {
    let score = 0, streak = 0, bestKey = `${g.id}_best`;
    let q = nextFn();
    let answered = false, picked = null;

    function render() {
      const box = stageEl();
      if (!box) return;
      const lang = getLang();
      const opts = q.opts.map((o, i) => {
        let cls = "";
        if (answered) {
          if (i === q.ans) cls = "is-correct";
          else if (i === picked) cls = "is-wrong";
        }
        return `<button type="button" class="pro-opt ${cls}" data-pq="${i}" ${answered ? "disabled" : ""}>${esc(typeof o === "object" ? o[lang] : o)}</button>`;
      }).join("");

      const fb = answered
        ? msgHtml(picked === q.ans ? "good" : "bad", (picked === q.ans ? tr("✓ Spot on! ", "✓ إجابة ممتازة! ") : tr("✕ Correct answer highlighted. ", "✕ الإجابة الصحيحة مظلّلة. ")) + (typeof q.why === "object" ? q.why[lang] : q.why || ""))
        : "";

      box.innerHTML = `
        ${headHtml(g, [
          { label: tr("SCORE", "النقاط"), val: score },
          { label: tr("STREAK", "متتالية"), val: streak },
          { label: tr("BEST", "الأفضل"), val: getBest(bestKey) },
        ])}
        <div class="pro-body">
          <div class="pro-card">
            <div class="pro-prompt">${esc(typeof q.prompt === "object" ? q.prompt[lang] : q.prompt)}</div>
            ${q.code ? `<pre class="pro-code" dir="ltr">${esc(q.code)}</pre>` : ""}
            ${q.html || ""}
          </div>
          ${fb}
          <div class="pro-options">${opts}</div>
          <div class="pro-btn-row">
            <button type="button" class="pro-btn pro-btn--gold" data-pq-next>${esc(answered ? tr("Next →", "التالي ←") : tr("Skip", "تخطّي"))}</button>
          </div>
        </div>
      `;

      box.querySelectorAll("[data-pq]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          picked = Number(btn.getAttribute("data-pq"));
          answered = true;
          if (picked === q.ans) {
            score += 1;
            streak += 1;
            setBest(bestKey, streak);
            sfx.good();
          } else {
            streak = 0;
            sfx.bad();
          }
          render();
        });
      });
      box.querySelector("[data-pq-next]")?.addEventListener("click", () => {
        sfx.click();
        q = nextFn();
        answered = false;
        picked = null;
        render();
      });
    }
    render();
    return render;
  }

  function makeNumericOpts(ans, deltas, suffix = "") {
    const vals = new Set([ans]);
    for (const d of shuffle(deltas)) {
      if (vals.size >= 4) break;
      const cand = ans + d;
      if (cand !== ans && cand >= 0) vals.add(cand);
    }
    while (vals.size < 4) vals.add(ans + rand(2, 15));
    const arr = shuffle([...vals]);
    return { opts: arr.map((v) => `${v}${suffix}`), ans: arr.indexOf(ans) };
  }

  function mcqFromBank(bank) {
    let last = -1;
    return () => {
      let i = Math.floor(Math.random() * bank.length);
      if (bank.length > 1 && i === last) i = (i + 1) % bank.length;
      last = i;
      const it = bank[i];
      const lang = getLang();
      const idxOrder = shuffle([0, 1, 2, 3]);
      return {
        prompt: it.q,
        code: it.code,
        opts: idxOrder.map((k) => ({ en: it.o.en[k], ar: it.o.ar[k] })),
        ans: idxOrder.indexOf(0),
        why: it.why,
        html: it.html,
      };
    };
  }

  // =========================================================
  // SEGA RETRO GAMES (10 genuinely playable interactive games)
  // =========================================================
  function mountRingRunner(g) {
    const box = stageEl();
    let raf = 0, running = false, score = 0, lives = 3, speed = 4, lane = 1, objs = [], tick = 0;
    const lanes = [120, 260, 400];

    function renderShell(msg = tr("Arrows / A-D or tap left/right lane to grab golden rings!", "استخدم الأسهم أو المس المسارات لجمع الخواتم الذهبية!")) {
      box.innerHTML = `
        ${headHtml(g, [
          { label: tr("RINGS", "خواتم"), val: score },
          { label: tr("LIVES", "قلوب"), val: "♥".repeat(lives) },
          { label: tr("BEST", "الأفضل"), val: getBest("sega_rings_best") },
        ])}
        <div class="pro-body">
          <div class="pro-canvas-wrap"><canvas class="pro-canvas" id="proCvs" width="520" height="320"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row">
            <button type="button" class="pro-btn" data-mv="-1">◀</button>
            <button type="button" class="pro-btn pro-btn--gold" data-start>${esc(running ? tr("Restart", "إعادة") : tr("Start!", "ابدأ!"))}</button>
            <button type="button" class="pro-btn" data-mv="1">▶</button>
          </div>
        </div>
      `;
      const cvs = box.querySelector("#proCvs");
      const ctx = cvs.getContext("2d");

      function updateHud() {
        const s = box.querySelectorAll(".pro-stat strong");
        if (s[0]) s[0].textContent = String(score);
        if (s[1]) s[1].textContent = "♥".repeat(Math.max(0, lives));
        if (s[2]) s[2].textContent = String(getBest("sega_rings_best"));
      }

      function draw() {
        ctx.fillStyle = "#0b3b5c";
        ctx.fillRect(0, 0, 520, 320);
        // Classic Sega checkerboard green hill strip on sides
        for (let y = (tick * speed) % 40 - 40; y < 320; y += 40) {
          ctx.fillStyle = "#14532d";
          ctx.fillRect(0, y, 58, 20);
          ctx.fillRect(462, y, 58, 20);
          ctx.fillStyle = "#15803d";
          ctx.fillRect(0, y + 20, 58, 20);
          ctx.fillRect(462, y + 20, 58, 20);
        }
        // Lanes
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.setLineDash([12, 12]);
        ctx.lineDashOffset = -(tick * speed);
        for (const lx of [190, 330]) {
          ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 320); ctx.stroke();
        }
        ctx.setLineDash([]);

        // Objects
        for (const o of objs) {
          const x = lanes[o.lane];
          if (o.type === "ring") {
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(x, o.y, 16, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(x, o.y, 12, 0, Math.PI * 2); ctx.stroke();
          } else {
            ctx.fillStyle = "#ef4444";
            ctx.beginPath(); ctx.moveTo(x, o.y - 16); ctx.lineTo(x - 16, o.y + 14); ctx.lineTo(x + 16, o.y + 14); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
          }
        }
        // Player: REHAF Run Cartoon "R"!
        const px = lanes[lane], py = 262;
        drawCartoonR(ctx, px, py, { scale: 0.85, facing: 1, phase: tick * 0.28, moving: running });
      }

      function loop() {
        if (!running) return;
        tick += 1;
        if (tick % Math.max(18, 36 - Math.floor(score / 8)) === 0) {
          objs.push({ lane: rand(0, 2), y: -24, type: Math.random() < 0.64 ? "ring" : "spike" });
        }
        speed = 4 + Math.min(5, score / 15);
        for (const o of objs) o.y += speed;
        objs = objs.filter((o) => {
          if (Math.abs(o.y - 264) < 28 && o.lane === lane) {
            if (o.type === "ring") {
              score += 1;
              setBest("sega_rings_best", score);
              sfx.ring();
            } else {
              lives -= 1;
              sfx.bad();
              if (lives <= 0) {
                running = false;
                sfx.lose();
                renderShell(tr(`Game Over! Collected ${score} rings.`, `انتهت اللعبة! جمعت ${score} خاتماً.`));
                return false;
              }
            }
            updateHud();
            return false;
          }
          return o.y < 350;
        });
        draw();
        raf = requestAnimationFrame(loop);
      }

      const start = () => {
        cancelAnimationFrame(raf);
        score = 0; lives = 3; lane = 1; objs = []; tick = 0; speed = 4; running = true;
        updateHud();
        loop();
      };
      const move = (d) => { lane = Math.max(0, Math.min(2, lane + d)); sfx.click(); draw(); };
      const kd = (e) => {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") move(-1);
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") move(1);
      };
      runCleanups();
      document.addEventListener("keydown", kd);
      onClean(() => { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); });

      cvs.addEventListener("click", (e) => {
        const rect = cvs.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        lane = x < 0.34 ? 0 : x < 0.67 ? 1 : 2;
        if (!running) start(); else draw();
      });
      box.querySelectorAll("[data-mv]").forEach((b) => b.addEventListener("click", () => move(Number(b.getAttribute("data-mv")))));
      box.querySelector("[data-start]")?.addEventListener("click", start);
      draw();
    }
    renderShell();
  }

  function mountBrickBreaker(g) {
    const box = stageEl();
    let raf = 0, running = false, score = 0, px = 210, bx = 260, by = 220, vx = 3.6, vy = -3.8, bricks = [];
    const colors = ["#fb7185", "#fbbf24", "#34d399", "#38bdf8"];

    function resetBricks() {
      bricks = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 8; c++) {
          bricks.push({ x: 18 + c * 61, y: 34 + r * 24, w: 55, h: 18, color: colors[r], alive: true });
        }
      }
    }

    function render(msg = tr("Drag mouse/finger or use arrows to break every brick!", "حرّك المضرب بالماوس أو الإصبع أو الأسهم لتحطيم القوالب!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("SCORE", "النقاط"), val: score }, { label: tr("BEST", "الأفضل"), val: getBest("sega_brick_best") }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap"><canvas class="pro-canvas" id="proCvs" width="520" height="320"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row"><button type="button" class="pro-btn pro-btn--gold" data-start>${esc(tr("Start / Reset", "ابدأ / إعادة"))}</button></div>
        </div>
      `;
      const cvs = box.querySelector("#proCvs"), ctx = cvs.getContext("2d");
      if (!bricks.length) resetBricks();

      function updateHud() {
        const s = box.querySelectorAll(".pro-stat strong");
        if (s[0]) s[0].textContent = String(score);
        if (s[1]) s[1].textContent = String(getBest("sega_brick_best"));
      }
      function draw() {
        ctx.fillStyle = "#081726"; ctx.fillRect(0, 0, 520, 320);
        ctx.fillStyle = "rgba(20, 184, 166, 0.08)";
        ctx.font = "900 170px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("R", 260, 185);
        for (const b of bricks) if (b.alive) { ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h); }
        ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#103630"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(px, 284, 100, 16, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#103630"; ctx.font = "900 13px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("R", px + 50, 293);
        ctx.fillStyle = "#5eead4"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      function loop() {
        if (!running) return;
        bx += vx; by += vy;
        if (bx < 8 || bx > 512) { vx = -vx; sfx.hit(); }
        if (by < 8) { vy = -vy; sfx.hit(); }
        if (by >= 278 && by <= 296 && bx >= px - 6 && bx <= px + 106 && vy > 0) {
          vy = -Math.abs(vy);
          vx = ((bx - (px + 50)) / 50) * 5;
          sfx.hit();
        }
        for (const b of bricks) {
          if (b.alive && bx > b.x && bx < b.x + b.w && by > b.y && by < b.y + b.h) {
            b.alive = false; vy = -vy; score += 10; setBest("sega_brick_best", score); sfx.ring(); updateHud(); break;
          }
        }
        if (bricks.every((b) => !b.alive)) { resetBricks(); by = 220; vy = -4.2; }
        if (by > 325) {
          running = false; sfx.lose();
          render(tr(`Ball dropped! Score: ${score}`, `سقطت الكرة! النتيجة: ${score}`));
          return;
        }
        draw(); raf = requestAnimationFrame(loop);
      }
      const start = () => {
        cancelAnimationFrame(raf);
        score = 0; px = 210; bx = 260; by = 220; vx = 3.5; vy = -3.8; resetBricks(); running = true; updateHud(); loop();
      };
      const movePointer = (clientX) => {
        const rect = cvs.getBoundingClientRect();
        px = Math.max(0, Math.min(420, ((clientX - rect.left) / rect.width) * 520 - 50));
      };
      cvs.addEventListener("mousemove", (e) => movePointer(e.clientX));
      cvs.addEventListener("touchmove", (e) => { e.preventDefault(); if (e.touches[0]) movePointer(e.touches[0].clientX); }, { passive: false });
      const kd = (e) => {
        if (e.key === "ArrowLeft") px = Math.max(0, px - 28);
        if (e.key === "ArrowRight") px = Math.min(420, px + 28);
      };
      runCleanups();
      document.addEventListener("keydown", kd);
      onClean(() => { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); });
      box.querySelector("[data-start]")?.addEventListener("click", start);
      draw();
    }
    render();
  }

  function mountSnake(g) {
    const box = stageEl();
    const N = 16;
    let timer = 0, snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }], dir = { x: 1, y: 0 }, food = { x: 12, y: 8 }, score = 0, running = false;

    function spawnFood() {
      let fx, fy;
      do { fx = rand(0, N - 1); fy = rand(0, N - 1); } while (snake.some((s) => s.x === fx && s.y === fy));
      food = { x: fx, y: fy };
    }

    function render(msg = tr("Use arrows or buttons below to eat golden orbs!", "استخدم الأسهم أو الأزرار لجمع الكرات الذهبية!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("SCORE", "النقاط"), val: score }, { label: tr("BEST", "الأفضل"), val: getBest("sega_snake_best") }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap" style="max-width:340px"><canvas class="pro-canvas" id="proCvs" width="320" height="320"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row">
            <button type="button" class="pro-btn" data-sd="0,-1">▲</button>
            <button type="button" class="pro-btn" data-sd="-1,0">◀</button>
            <button type="button" class="pro-btn pro-btn--gold" data-start>${esc(tr("Start", "ابدأ"))}</button>
            <button type="button" class="pro-btn" data-sd="1,0">▶</button>
            <button type="button" class="pro-btn" data-sd="0,1">▼</button>
          </div>
        </div>
      `;
      const ctx = box.querySelector("#proCvs").getContext("2d");
      function draw() {
        ctx.fillStyle = "#06201d"; ctx.fillRect(0, 0, 320, 320);
        // Subtle grid
        ctx.strokeStyle = "rgba(94,234,212,0.06)"; ctx.lineWidth = 1;
        for (let k = 0; k <= N; k++) { ctx.beginPath(); ctx.moveTo(k * 20, 0); ctx.lineTo(k * 20, 320); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, k * 20); ctx.lineTo(320, k * 20); ctx.stroke(); }
        // Golden next letter food!
        const letters = ["E", "H", "A", "F"];
        const colors = ["#fb7185", "#38bdf8", "#c084fc", "#f97316"];
        const nextIdx = (snake.length - 1) % 4;
        ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#103630"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(food.x * 20 + 10, food.y * 20 + 10, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#103630"; ctx.font = "900 11px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(letters[nextIdx], food.x * 20 + 10, food.y * 20 + 11);
        // Body segments spelling E-H-A-F behind Cartoon R head!
        for (let i = snake.length - 1; i >= 1; i--) {
          const s = snake[i];
          const li = (i - 1) % 4;
          ctx.fillStyle = colors[li]; ctx.strokeStyle = "#103630"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.roundRect(s.x * 20 + 1, s.y * 20 + 1, 18, 18, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#103630"; ctx.font = "900 12px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(letters[li], s.x * 20 + 10, s.y * 20 + 11);
        }
        // Cartoon R head!
        const h = snake[0];
        drawCartoonR(ctx, h.x * 20 + 10, h.y * 20 + 10, { scale: 0.44, facing: dir.x < 0 ? -1 : 1, moving: running, phase: Date.now() * 0.015 });
      }
      function step() {
        if (!running) return;
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        if (head.x < 0 || head.x >= N || head.y < 0 || head.y >= N || snake.some((s) => s.x === head.x && s.y === head.y)) {
          running = false; clearInterval(timer); sfx.lose();
          render(tr(`Crashed! Length score: ${score}`, `انتهت الجولة! النتيجة: ${score}`));
          return;
        }
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score += 1; setBest("sega_snake_best", score); sfx.ring(); spawnFood();
          const st = box.querySelectorAll(".pro-stat strong");
          if (st[0]) st[0].textContent = String(score);
          if (st[1]) st[1].textContent = String(getBest("sega_snake_best"));
        } else {
          snake.pop();
        }
        draw();
      }
      const setDir = (dx, dy) => { if (dx !== -dir.x || dy !== -dir.y) dir = { x: dx, y: dy }; };
      const kd = (e) => {
        if (e.key === "ArrowUp") setDir(0, -1);
        if (e.key === "ArrowDown") setDir(0, 1);
        if (e.key === "ArrowLeft") setDir(-1, 0);
        if (e.key === "ArrowRight") setDir(1, 0);
      };
      runCleanups();
      document.addEventListener("keydown", kd);
      onClean(() => { running = false; clearInterval(timer); document.removeEventListener("keydown", kd); });
      box.querySelectorAll("[data-sd]").forEach((b) => b.addEventListener("click", () => {
        const [x, y] = b.getAttribute("data-sd").split(",").map(Number); setDir(x, y);
      }));
      box.querySelector("[data-start]")?.addEventListener("click", () => {
        clearInterval(timer); score = 0; snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }]; dir = { x: 1, y: 0 }; spawnFood(); running = true;
        timer = setInterval(step, 145);
      });
      draw();
    }
    render();
  }

  function mountPong(g) {
    const box = stageEl();
    let raf = 0, running = false, py = 120, ay = 120, bx = 260, by = 160, vx = 4, vy = 2.8, ps = 0, as = 0;
    function render(msg = tr("First to 5 wins! Drag up/down or use Arrow keys.", "أول من يصل إلى 5 نقاط يفوز!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("YOU", "أنت"), val: ps }, { label: "CPU", val: as }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap"><canvas class="pro-canvas" id="proCvs" width="520" height="300"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row"><button type="button" class="pro-btn pro-btn--gold" data-start>${esc(tr("Start Match", "ابدأ المباراة"))}</button></div>
        </div>
      `;
      const cvs = box.querySelector("#proCvs"), ctx = cvs.getContext("2d");
      const hud = () => {
        const s = box.querySelectorAll(".pro-stat strong");
        if (s[0]) s[0].textContent = String(ps);
        if (s[1]) s[1].textContent = String(as);
      };
      const draw = () => {
        ctx.fillStyle = "#081c1a"; ctx.fillRect(0, 0, 520, 300);
        ctx.fillStyle = "rgba(20, 184, 166, 0.09)";
        ctx.font = "900 140px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("R", 260, 152);
        ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(260, 0); ctx.lineTo(260, 300); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#103630"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(12, py, 18, 68, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#103630"; ctx.font = "900 13px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("R", 21, py + 35);
        ctx.fillStyle = "#fb7185"; ctx.fillRect(494, ay, 12, 68);
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
      };
      const resetBall = (d) => { bx = 260; by = 150; vx = 4.2 * d; vy = (Math.random() - 0.5) * 5; };
      const loop = () => {
        if (!running) return;
        bx += vx; by += vy;
        if (by < 8 || by > 292) { vy = -vy; sfx.hit(); }
        ay += Math.max(-3.1, Math.min(3.1, by - (ay + 34)));
        if (bx <= 32 && by >= py && by <= py + 68 && vx < 0) { vx = -vx * 1.04; sfx.hit(); }
        if (bx >= 488 && by >= ay && by <= ay + 68 && vx > 0) { vx = -vx * 1.04; sfx.hit(); }
        if (bx < 0) { as += 1; sfx.bad(); hud(); resetBall(1); }
        if (bx > 520) { ps += 1; sfx.ring(); hud(); resetBall(-1); }
        if (ps >= 5 || as >= 5) {
          running = false;
          if (ps >= 5) { setBest("sega_pong_wins", getBest("sega_pong_wins") + 1); sfx.win(); } else { sfx.lose(); }
          render(ps >= 5 ? tr("You beat the CPU!", "فزت على الحاسوب!") : tr("CPU won this round — rematch?", "فاز الحاسوب — إعادة؟"));
          return;
        }
        draw(); raf = requestAnimationFrame(loop);
      };
      const move = (cy) => {
        const r = cvs.getBoundingClientRect();
        py = Math.max(0, Math.min(232, ((cy - r.top) / r.height) * 300 - 34));
      };
      cvs.addEventListener("mousemove", (e) => move(e.clientY));
      cvs.addEventListener("touchmove", (e) => { e.preventDefault(); if (e.touches[0]) move(e.touches[0].clientY); }, { passive: false });
      const kd = (e) => { if (e.key === "ArrowUp") py = Math.max(0, py - 24); if (e.key === "ArrowDown") py = Math.min(232, py + 24); };
      runCleanups();
      document.addEventListener("keydown", kd);
      onClean(() => { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); });
      box.querySelector("[data-start]")?.addEventListener("click", () => { cancelAnimationFrame(raf); ps = 0; as = 0; hud(); resetBall(-1); running = true; loop(); });
      draw();
    }
    render();
  }

  function mountSpace(g) {
    const box = stageEl();
    let raf = 0, running = false, sx = 260, score = 0, bullets = [], foes = [], tick = 0;
    function render(msg = tr("Drag/move to aim — auto-fire destroys incoming waves!", "حرّك السفينة للتصويب — إطلاق تلقائي ضد الأعداء!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("SCORE", "النقاط"), val: score }, { label: tr("BEST", "الأفضل"), val: getBest("sega_space_best") }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap"><canvas class="pro-canvas" id="proCvs" width="520" height="320"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row"><button type="button" class="pro-btn pro-btn--gold" data-start>${esc(tr("Launch!", "انطلاق!"))}</button></div>
        </div>
      `;
      const cvs = box.querySelector("#proCvs"), ctx = cvs.getContext("2d");
      const hud = () => {
        const s = box.querySelectorAll(".pro-stat strong");
        if (s[0]) s[0].textContent = String(score);
        if (s[1]) s[1].textContent = String(getBest("sega_space_best"));
      };
      const draw = () => {
        ctx.fillStyle = "#040d1a"; ctx.fillRect(0, 0, 520, 320);
        ctx.fillStyle = "#fde047"; for (const b of bullets) ctx.fillRect(b.x - 2, b.y, 4, 12);
        for (const f of foes) {
          ctx.fillStyle = "#fb7185"; ctx.fillRect(f.x - 16, f.y - 10, 32, 20);
          ctx.fillStyle = "#040d1a"; ctx.fillRect(f.x - 9, f.y - 4, 5, 5); ctx.fillRect(f.x + 4, f.y - 4, 5, 5);
        }
        drawCartoonR(ctx, sx, 280, { scale: 0.72, facing: 1, airborne: true });
      };
      const loop = () => {
        if (!running) return;
        tick += 1;
        if (tick % 13 === 0) bullets.push({ x: sx, y: 266 });
        if (tick % Math.max(20, 44 - Math.floor(score / 10)) === 0) foes.push({ x: rand(28, 492), y: -16, sp: 1.4 + Math.min(2.5, score / 40) });
        bullets.forEach((b) => { b.y -= 7; }); bullets = bullets.filter((b) => b.y > -20);
        foes.forEach((f) => { f.y += f.sp; });
        for (const f of foes) {
          for (const b of bullets) {
            if (Math.abs(b.x - f.x) < 18 && Math.abs(b.y - f.y) < 14) {
              f.dead = true; b.dead = true; score += 1; setBest("sega_space_best", score); sfx.ring(); hud();
            }
          }
          if (!f.dead && f.y > 304) { running = false; sfx.lose(); render(tr(`Breached! Final score: ${score}`, `اخترقوا الدفاع! النتيجة: ${score}`)); return; }
        }
        foes = foes.filter((f) => !f.dead); bullets = bullets.filter((b) => !b.dead);
        draw(); raf = requestAnimationFrame(loop);
      };
      const mv = (cx) => { const r = cvs.getBoundingClientRect(); sx = Math.max(20, Math.min(500, ((cx - r.left) / r.width) * 520)); };
      cvs.addEventListener("mousemove", (e) => mv(e.clientX));
      cvs.addEventListener("touchmove", (e) => { e.preventDefault(); if (e.touches[0]) mv(e.touches[0].clientX); }, { passive: false });
      onClean(() => { running = false; cancelAnimationFrame(raf); });
      box.querySelector("[data-start]")?.addEventListener("click", () => { cancelAnimationFrame(raf); score = 0; bullets = []; foes = []; tick = 0; running = true; hud(); loop(); });
      draw();
    }
    render();
  }

  function mountFlappy(g) {
    const box = stageEl();
    let raf = 0, running = false, y = 140, vy = 0, score = 0, pipes = [], tick = 0;
    function render(msg = tr("Tap canvas or press Space to hop through emerald gates!", "اضغط الشاشة أو مسافة للقفز بين البوابات!")) {
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("GATES", "بوابات"), val: score }, { label: tr("BEST", "الأفضل"), val: getBest("sega_flappy_best") }])}
        <div class="pro-body">
          <div class="pro-canvas-wrap"><canvas class="pro-canvas" id="proCvs" width="520" height="300"></canvas></div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row"><button type="button" class="pro-btn pro-btn--gold" data-start>${esc(tr("Fly!", "انطلق!"))}</button></div>
        </div>
      `;
      const cvs = box.querySelector("#proCvs"), ctx = cvs.getContext("2d");
      const hud = () => {
        const s = box.querySelectorAll(".pro-stat strong");
        if (s[0]) s[0].textContent = String(score);
        if (s[1]) s[1].textContent = String(getBest("sega_flappy_best"));
      };
      const draw = () => {
        ctx.fillStyle = "#0b3b4a"; ctx.fillRect(0, 0, 520, 300);
        for (const p of pipes) {
          ctx.fillStyle = "#10b981";
          ctx.fillRect(p.x, 0, 44, p.top);
          ctx.fillRect(p.x, p.top + 106, 44, 300);
        }
        drawCartoonR(ctx, 110, y, { scale: 0.62, facing: 1, airborne: vy < 0, power: vy < -3 });
      };
      const hop = () => { if (!running) start(); else { vy = -5.9; sfx.click(); } };
      const start = () => { cancelAnimationFrame(raf); y = 140; vy = -2; score = 0; pipes = []; tick = 0; running = true; hud(); loop(); };
      const loop = () => {
        if (!running) return;
        tick += 1; vy += 0.28; y += vy;
        if (tick % 92 === 0) pipes.push({ x: 540, top: rand(42, 150), pass: false });
        for (const p of pipes) {
          p.x -= 2.8;
          if (!p.pass && p.x + 44 < 96) { p.pass = true; score += 1; setBest("sega_flappy_best", score); sfx.ring(); hud(); }
          if (124 > p.x && 96 < p.x + 44 && (y - 12 < p.top || y + 12 > p.top + 106)) {
            running = false; sfx.lose(); render(tr(`Bumped a gate! Cleared: ${score}`, `اصطدمت بالبوابة! النتيجة: ${score}`)); return;
          }
        }
        pipes = pipes.filter((p) => p.x > -60);
        if (y < 0 || y > 300) { running = false; sfx.lose(); render(tr(`Out of bounds! Cleared: ${score}`, `خارج المسار! النتيجة: ${score}`)); return; }
        draw(); raf = requestAnimationFrame(loop);
      };
      cvs.addEventListener("pointerdown", hop);
      const kd = (e) => { if (e.code === "Space") { e.preventDefault(); hop(); } };
      runCleanups();
      document.addEventListener("keydown", kd);
      onClean(() => { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", kd); });
      box.querySelector("[data-start]")?.addEventListener("click", start);
      draw();
    }
    render();
  }

  function mountWhack(g) {
    const box = stageEl();
    let timer = 0, popTimer = 0, active = -1, score = 0, left = 25, running = false;
    function render(msg = tr("High-five Cartoon R whenever it pops up! 25 seconds.", "اضغط على حرف R كلما ظهر بسرعة! 25 ثانية.")) {
      const rBadge = `<span style="display:inline-grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#14b8a6;border:3px solid #103630;color:#fff;font:900 28px/1 'Fredoka',sans-serif;box-shadow:0 3px 0 #103630;">R</span>`;
      const holes = Array.from({ length: 9 }, (_, i) =>
        `<button type="button" class="pro-mole-hole ${active === i ? "is-up" : ""}" data-mh="${i}">${active === i ? rBadge : ""}</button>`
      ).join("");
      box.innerHTML = `
        ${headHtml(g, [
          { label: tr("SCORE", "النقاط"), val: score },
          { label: tr("TIME", "الوقت"), val: `${left}s` },
          { label: tr("BEST", "الأفضل"), val: getBest("sega_mole_best") },
        ])}
        <div class="pro-body">
          <div class="pro-mole-grid">${holes}</div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row"><button type="button" class="pro-btn pro-btn--gold" data-start>${esc(tr("Start 25s", "ابدأ 25 ث"))}</button></div>
        </div>
      `;
      box.querySelectorAll("[data-mh]").forEach((b) => b.addEventListener("click", () => {
        if (!running) return;
        const i = Number(b.getAttribute("data-mh"));
        if (i === active) { score += 1; active = -1; setBest("sega_mole_best", score); sfx.ring(); render(tr("Nice hit!", "ضربة ممتازة!")); }
      }));
      box.querySelector("[data-start]")?.addEventListener("click", () => {
        clearInterval(timer); clearInterval(popTimer); score = 0; left = 25; running = true; active = rand(0, 8);
        timer = setInterval(() => {
          left -= 1;
          if (left <= 0) { running = false; active = -1; clearInterval(timer); clearInterval(popTimer); if (score >= 10) sfx.win(); else sfx.lose(); render(tr(`Time up! Bots bonked: ${score}`, `انتهى الوقت! النتيجة: ${score}`)); }
          else { const s = box.querySelectorAll(".pro-stat strong"); if (s[1]) s[1].textContent = `${left}s`; }
        }, 1000);
        popTimer = setInterval(() => { active = rand(0, 8); render(tr("Bonk fast!", "اضغط بسرعة!")); }, 740);
        render(tr("Go!", "انطلق!"));
      });
    }
    onClean(() => { running = false; clearInterval(timer); clearInterval(popTimer); });
    render();
  }

  function mountConnect4(g) {
    const box = stageEl();
    const R = 6, C = 7;
    let board = Array.from({ length: R }, () => Array(C).fill(0)), over = false, msg = tr("Tap any column to drop a yellow disc!", "اضغط على أي عمود لإسقاط قرص أصفر!");
    function checkWin(b, p) {
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (c + 3 < C && [0,1,2,3].every((k) => b[r][c+k] === p)) return true;
        if (r + 3 < R && [0,1,2,3].every((k) => b[r+k][c] === p)) return true;
        if (r + 3 < R && c + 3 < C && [0,1,2,3].every((k) => b[r+k][c+k] === p)) return true;
        if (r + 3 < R && c - 3 >= 0 && [0,1,2,3].every((k) => b[r+k][c-k] === p)) return true;
      }
      return false;
    }
    function dropRow(b, col) { for (let r = R - 1; r >= 0; r--) if (b[r][col] === 0) return r; return -1; }
    function cpuMove() {
      const valid = []; for (let c = 0; c < C; c++) if (dropRow(board, c) !== -1) valid.push(c);
      if (!valid.length) return -1;
      for (const c of valid) { const r = dropRow(board, c); board[r][c] = 2; const w = checkWin(board, 2); board[r][c] = 0; if (w) return c; }
      for (const c of valid) { const r = dropRow(board, c); board[r][c] = 1; const w = checkWin(board, 1); board[r][c] = 0; if (w) return c; }
      return pick(valid);
    }
    function render() {
      const cells = board.flatMap((row, r) => row.map((v, c) => `<button type="button" class="pro-c4-cell ${v === 1 ? "is-p1" : v === 2 ? "is-p2" : ""}" data-c4="${c}" aria-label="Column ${c+1}">${v === 1 ? "R" : v === 2 ? "●" : ""}</button>`)).join("");
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("WINS", "فوز"), val: getBest("sega_c4_wins") }])}
        <div class="pro-body">
          <div class="pro-c4-board" dir="ltr">${cells}</div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row"><button type="button" class="pro-btn pro-btn--gold" data-rst>${esc(tr("New Board", "لوحة جديدة"))}</button></div>
        </div>
      `;
      box.querySelectorAll("[data-c4]").forEach((btn) => btn.addEventListener("click", () => {
        if (over) return;
        const c = Number(btn.getAttribute("data-c4")), r = dropRow(board, c);
        if (r === -1) return;
        board[r][c] = 1; sfx.click();
        if (checkWin(board, 1)) { over = true; setBest("sega_c4_wins", getBest("sega_c4_wins") + 1); sfx.win(); msg = tr("Four in a row — you win!", "أربعة في صف — فزت!"); render(); return; }
        const cc = cpuMove();
        if (cc !== -1) { const cr = dropRow(board, cc); board[cr][cc] = 2; if (checkWin(board, 2)) { over = true; sfx.lose(); msg = tr("Bot got 4 in a row!", "فاز البوت هذه المرة!"); } }
        render();
      }));
      box.querySelector("[data-rst]")?.addEventListener("click", () => { board = Array.from({ length: R }, () => Array(C).fill(0)); over = false; msg = tr("Your turn!", "دورك!"); render(); });
    }
    render();
  }

  function mountTTT(g) {
    const box = stageEl();
    let b = Array(9).fill(""), over = false, msg = tr("You are R — tap a square to start!", "أنت R — اضغط على مربع للبدء!");
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const winner = (arr) => { for (const [x,y,z] of lines) if (arr[x] && arr[x]===arr[y] && arr[x]===arr[z]) return arr[x]; return arr.includes("") ? "" : "D"; };
    function cpu() {
      const empties = b.map((v, i) => (v === "" ? i : -1)).filter((i) => i >= 0);
      for (const i of empties) { b[i] = "O"; if (winner(b) === "O") return i; b[i] = ""; }
      for (const i of empties) { b[i] = "X"; if (winner(b) === "X") { b[i] = ""; return i; } b[i] = ""; }
      if (b[4] === "") return 4;
      return pick(empties);
    }
    function render() {
      const cells = b.map((v, i) => `<button type="button" class="pro-ttt-cell ${v === "X" ? "is-x" : v === "O" ? "is-o" : ""}" data-t="${i}">${v === "X" ? "R" : v}</button>`).join("");
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("WINS", "فوز"), val: getBest("sega_ttt_wins") }])}
        <div class="pro-body">
          <div class="pro-ttt-board" dir="ltr">${cells}</div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row"><button type="button" class="pro-btn pro-btn--gold" data-rst>${esc(tr("New Match", "مباراة جديدة"))}</button></div>
        </div>
      `;
      box.querySelectorAll("[data-t]").forEach((btn) => btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-t"));
        if (over || b[i]) return;
        b[i] = "X"; sfx.click();
        let w = winner(b);
        if (!w) { const c = cpu(); if (c !== undefined) b[c] = "O"; w = winner(b); }
        if (w) {
          over = true;
          if (w === "X") { setBest("sega_ttt_wins", getBest("sega_ttt_wins") + 1); sfx.win(); msg = tr("You win!", "أحسنت — فزت!"); }
          else if (w === "O") { sfx.lose(); msg = tr("CPU wins this round!", "فاز الحاسوب هذه المرة!"); }
          else { msg = tr("Draw!", "تعادل!"); }
        }
        render();
      }));
      box.querySelector("[data-rst]")?.addEventListener("click", () => { b = Array(9).fill(""); over = false; msg = tr("Your turn!", "دورك!"); render(); });
    }
    render();
  }

  function mountMines(g) {
    const box = stageEl();
    const N = 7, MINES = 7, LONG_MS = 400;
    let grid = [], open = new Set(), flag = new Set(), seeded = false, over = false;
    let holdTimer = 0, suppressKey = "", suppressAt = 0;
    let msg = tr(
      "Tap to reveal · Long-press (phone/tablet) or right-click (PC) to flag.",
      "اضغط للكشف · ضغط مطوّل (جوال/تابلت) أو كليك يمين (كمبيوتر) لوضع العلم."
    );

    function key(r, c) { return `${r},${c}`; }
    function clearHold() { if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; } }
    function seed(sr, sc) {
      grid = Array.from({ length: N }, () => Array(N).fill(0));
      let placed = 0;
      while (placed < MINES) {
        const r = rand(0, N - 1), c = rand(0, N - 1);
        if ((r === sr && c === sc) || grid[r][c] === -1) continue;
        grid[r][c] = -1; placed += 1;
      }
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (grid[r][c] === -1) continue;
        let cnt = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N && grid[nr][nc] === -1) cnt += 1;
        }
        grid[r][c] = cnt;
      }
      seeded = true;
    }
    function reveal(r, c) {
      const k = key(r, c);
      if (open.has(k) || flag.has(k)) return;
      open.add(k);
      if (grid[r][c] === 0) {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N) reveal(nr, nc);
        }
      }
    }
    function toggleFlag(r, c) {
      if (over) return;
      const k = key(r, c);
      if (open.has(k)) return;
      if (flag.has(k)) flag.delete(k); else flag.add(k);
      sfx.click();
      render();
    }
    function dig(r, c) {
      if (over) return;
      const k = key(r, c);
      if (open.has(k) || flag.has(k)) return;
      if (!seeded) seed(r, c);
      if (grid[r][c] === -1) {
        over = true;
        sfx.lose();
        msg = tr("Boom! Try a fresh grid.", "انفجر لغم! جرّب شبكة جديدة.");
        render();
        return;
      }
      reveal(r, c);
      sfx.click();
      if (open.size >= N * N - MINES) {
        over = true;
        setBest("sega_mines_wins", getBest("sega_mines_wins") + 1);
        sfx.win();
        msg = tr("Field cleared!", "تم تطهير الشبكة بنجاح!");
      }
      render();
    }
    function reset() {
      clearHold();
      open = new Set(); flag = new Set(); seeded = false; over = false;
      suppressKey = ""; suppressAt = 0;
      msg = tr(
        "Tap to reveal · Long-press (phone/tablet) or right-click (PC) to flag.",
        "اضغط للكشف · ضغط مطوّل (جوال/تابلت) أو كليك يمين (كمبيوتر) لوضع العلم."
      );
      render();
    }
    function render() {
      const cells = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => {
        const k = key(r, c), isOpen = open.has(k), isFlag = flag.has(k), isBoom = over && seeded && grid[r][c] === -1;
        const txt = isBoom ? "💣" : isOpen ? (grid[r][c] > 0 ? grid[r][c] : "") : isFlag ? "🚩" : "";
        return `<button type="button" class="pro-mine-cell ${isBoom ? "is-boom" : isOpen ? "is-open" : ""}" data-mr="${r}" data-mc="${c}">${txt}</button>`;
      }).join("")).join("");
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("MINES", "ألغام"), val: MINES - flag.size }, { label: tr("WINS", "فوز"), val: getBest("sega_mines_wins") }])}
        <div class="pro-body">
          <div class="pro-mine-grid" dir="ltr">${cells}</div>
          ${msgHtml("info", msg)}
          <div class="pro-btn-row">
            <button type="button" class="pro-btn pro-btn--gold" data-rst>${esc(tr("New Grid", "شبكة جديدة"))}</button>
          </div>
        </div>
      `;
      box.querySelector("[data-rst]")?.addEventListener("click", reset);
      box.querySelector(".pro-mine-grid")?.addEventListener("contextmenu", (e) => e.preventDefault());
      box.querySelectorAll("[data-mr]").forEach((btn) => {
        const r = Number(btn.getAttribute("data-mr"));
        const c = Number(btn.getAttribute("data-mc"));
        const k = key(r, c);
        let sx = 0, sy = 0;

        btn.addEventListener("pointerdown", (e) => {
          if (over || open.has(k)) return;
          if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
          clearHold();
          sx = e.clientX; sy = e.clientY;
          holdTimer = setTimeout(() => {
            holdTimer = 0;
            if (!btn.isConnected) return;
            suppressKey = k;
            suppressAt = Date.now();
            try { navigator.vibrate?.(25); } catch {}
            toggleFlag(r, c);
          }, LONG_MS);
        });
        btn.addEventListener("pointermove", (e) => {
          if (!holdTimer) return;
          if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearHold();
        });
        btn.addEventListener("pointerup", clearHold);
        btn.addEventListener("pointercancel", clearHold);
        btn.addEventListener("pointerleave", clearHold);

        btn.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          if (suppressKey === k && Date.now() - suppressAt < 800) return;
          toggleFlag(r, c);
        });

        btn.addEventListener("click", (e) => {
          if (e.button && e.button !== 0) return;
          if (suppressKey === k && Date.now() - suppressAt < 800) {
            suppressKey = "";
            return;
          }
          dig(r, c);
        });
      });
    }
    render();
  }

  // =========================================================
  // INTERACTIVE CODING SIMULATORS (Binary Switches, Gates, Hex)
  // =========================================================
  function mountBinarySim(g) {
    const box = stageEl();
    let target = rand(15, 240), bits = Array(8).fill(0), score = 0;
    const val = () => bits.reduce((acc, b, i) => acc + (b ? (1 << (7 - i)) : 0), 0);
    function render(msg = tr("Toggle the 8 switches to match the decimal number.", "بدّل المفاتيح الثمانية للوصول إلى الرقم العشري.")) {
      const cur = val();
      const sw = bits.map((b, i) => `<button type="button" class="pro-bit-btn ${b ? "is-on" : ""}" data-bit="${i}">${b}<small>${1 << (7 - i)}</small></button>`).join("");
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("TARGET", "الهدف"), val: target }, { label: tr("NOW", "الحالي"), val: cur }, { label: tr("SCORE", "النقاط"), val: score }])}
        <div class="pro-body">
          <div class="pro-card">
            <div class="pro-prompt">${esc(tr(`Build decimal ${target} in 8-bit binary`, `كوّن الرقم ${target} بالنظام الثنائي (8-bit)`))}</div>
            <div class="pro-bits" dir="ltr">${sw}</div>
          </div>
          ${msgHtml(cur === target ? "good" : "info", msg)}
          <div class="pro-btn-row">
            <button type="button" class="pro-btn" data-clr>${esc(tr("Clear", "تصفير"))}</button>
            <button type="button" class="pro-btn pro-btn--gold" data-nxt>${esc(tr("New Target", "رقم جديد"))}</button>
          </div>
        </div>
      `;
      box.querySelectorAll("[data-bit]").forEach((b) => b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-bit"));
        bits[i] = bits[i] ? 0 : 1; sfx.click();
        if (val() === target) { score += 1; setBest("code_bin_best", score); sfx.ring(); render(tr(`Exact match! 0b${bits.join("")} = ${target}`, `مطابقة تامة! 0b${bits.join("")} = ${target}`)); }
        else render();
      }));
      box.querySelector("[data-clr]")?.addEventListener("click", () => { bits = Array(8).fill(0); render(); });
      box.querySelector("[data-nxt]")?.addEventListener("click", () => { target = rand(12, 250); bits = Array(8).fill(0); render(); });
    }
    render();
  }

  function mountLogicGates(g) {
    const box = stageEl();
    const defs = [
      { name: "AND", fn: (a, b) => a & b, desc: "1 only when both A and B are 1" },
      { name: "OR", fn: (a, b) => a | b, desc: "1 when A or B (or both) is 1" },
      { name: "XOR", fn: (a, b) => a ^ b, desc: "1 when A and B are different" },
      { name: "NAND", fn: (a, b) => (a & b ? 0 : 1), desc: "0 only when both inputs are 1" },
      { name: "NOR", fn: (a, b) => (a | b ? 0 : 1), desc: "1 only when both inputs are 0" },
    ];
    let gate = pick(defs), A = 0, B = 0, want = 1, score = 0;
    const out = () => gate.fn(A, B);
    function render(msg = "") {
      const ok = out() === want;
      box.innerHTML = `
        ${headHtml(g, [{ label: tr("GATE", "البوابة"), val: gate.name }, { label: tr("OUT", "الخرج"), val: out() }, { label: tr("SCORE", "النقاط"), val: score }])}
        <div class="pro-body">
          <div class="pro-card">
            <div class="pro-prompt">${esc(tr(`Set A and B so ${gate.name}(A, B) = ${want}`, `اضبط A وB ليصبح ${gate.name}(A, B) = ${want}`))}</div>
            <div class="pro-svg-box" dir="ltr">
              <svg viewBox="0 0 260 95" width="260" height="95" aria-hidden="true">
                <line x1="15" y1="28" x2="88" y2="28" stroke="${A ? "#fde047" : "#64748b"}" stroke-width="5"/>
                <line x1="15" y1="67" x2="88" y2="67" stroke="${B ? "#fde047" : "#64748b"}" stroke-width="5"/>
                <rect x="88" y="14" width="88" height="67" rx="16" fill="#0f172a" stroke="#5eead4" stroke-width="3"/>
                <text x="132" y="54" text-anchor="middle" fill="#fde047" font-weight="900" font-size="18">${gate.name}</text>
                <line x1="176" y1="47" x2="245" y2="47" stroke="${out() ? "#4ade80" : "#64748b"}" stroke-width="5"/>
                <circle cx="242" cy="47" r="9" fill="${out() ? "#4ade80" : "#334155"}" stroke="#ffffff" stroke-width="2"/>
              </svg>
            </div>
            <div class="pro-btn-row mt-2">
              <button type="button" class="pro-btn ${A ? "pro-btn--gold" : ""}" data-ta>A = ${A}</button>
              <button type="button" class="pro-btn ${B ? "pro-btn--gold" : ""}" data-tb>B = ${B}</button>
            </div>
          </div>
          ${msgHtml(ok ? "good" : "info", msg || (ok ? tr(`✓ Matched! (${gate.desc})`, `✓ صحيح! (${gate.name})`) : tr(`Current output: ${out()} — aim for ${want}.`, `الخرج الحالي: ${out()} — المطلوب ${want}.`)))}
          <div class="pro-btn-row"><button type="button" class="pro-btn pro-btn--gold" data-nxt>${esc(tr("Next Gate →", "البوابة التالية ←"))}</button></div>
        </div>
      `;
      box.querySelector("[data-ta]")?.addEventListener("click", () => { A = A ? 0 : 1; sfx.click(); if (out() === want) { score++; setBest("code_gates_best", score); sfx.good(); } render(); });
      box.querySelector("[data-tb]")?.addEventListener("click", () => { B = B ? 0 : 1; sfx.click(); if (out() === want) { score++; setBest("code_gates_best", score); sfx.good(); } render(); });
      box.querySelector("[data-nxt]")?.addEventListener("click", () => {
        gate = pick(defs); want = rand(0, 1); A = 0; B = 0;
        if (out() === want) A = 1;
        if (out() === want) B = 1;
        render();
      });
    }
    A = 0; B = 0; want = gate.fn(0, 0) ? 0 : 1;
    render();
  }

  // SVG Resistor Helper
  const R_COLORS = [
    { name: "Black", hex: "#111827", v: 0 },
    { name: "Brown", hex: "#78350f", v: 1 },
    { name: "Red", hex: "#dc2626", v: 2 },
    { name: "Orange", hex: "#f97316", v: 3 },
    { name: "Yellow", hex: "#eab308", v: 4 },
    { name: "Green", hex: "#16a34a", v: 5 },
    { name: "Blue", hex: "#2563eb", v: 6 },
    { name: "Violet", hex: "#7c3aed", v: 7 },
    { name: "Grey", hex: "#6b7280", v: 8 },
    { name: "White", hex: "#f8fafc", v: 9 },
  ];
  function fmtOhm(ohms) {
    if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(ohms % 1e6 ? 1 : 0)} MΩ`;
    if (ohms >= 1e3) return `${(ohms / 1e3).toFixed(ohms % 1e3 ? 1 : 0)} kΩ`;
    return `${ohms} Ω`;
  }
  function resistorSvg(b1, b2, b3) {
    return `<div class="pro-svg-box" dir="ltr"><svg viewBox="0 0 280 78" width="270" height="75" aria-hidden="true">
      <line x1="8" y1="39" x2="272" y2="39" stroke="#cbd5e1" stroke-width="6"/>
      <rect x="52" y="14" width="176" height="50" rx="22" fill="#e6cfa3" stroke="#103630" stroke-width="3"/>
      <rect x="86" y="15" width="18" height="48" fill="${b1.hex}" stroke="rgba(0,0,0,0.25)"/>
      <rect x="118" y="15" width="18" height="48" fill="${b2.hex}" stroke="rgba(0,0,0,0.25)"/>
      <rect x="150" y="15" width="18" height="48" fill="${b3.hex}" stroke="rgba(0,0,0,0.25)"/>
      <rect x="194" y="15" width="12" height="48" fill="#d97706" stroke="rgba(0,0,0,0.25)"/>
    </svg></div>`;
  }

  // =========================================================
  // QUIZ BANKS (PM, Coding, Electronics)
  // =========================================================
  const BANK_TRACE = [
    { q: { en: "What does this print?", ar: "ماذا يطبع هذا الكود؟" }, code: "let s = 0;\nfor (let i = 1; i <= 4; i++) s += i;\nconsole.log(s);", o: { en: ["10", "6", "12", "4"], ar: ["10", "6", "12", "4"] }, why: { en: "1 + 2 + 3 + 4 = 10.", ar: "مجموع 1+2+3+4 يساوي 10." } },
    { q: { en: "What does this print?", ar: "ماذا يطبع هذا الكود؟" }, code: "const a = [2, 4, 6];\nconsole.log(a.map(x => x * 2)[1]);", o: { en: ["8", "4", "12", "6"], ar: ["8", "4", "12", "6"] }, why: { en: "Mapped array is [4, 8, 12]; index 1 is 8.", ar: "المصفوفة تصبح [4,8,12] والعنصر رقم 1 هو 8." } },
    { q: { en: "What is the output?", ar: "ما هو الناتج؟" }, code: "console.log('5' + 3 - 1);", o: { en: ["52", "7", "53", "NaN"], ar: ["52", "7", "53", "NaN"] }, why: { en: "'5'+3 → '53', then '53'-1 coerces to number 52.", ar: "الجمع ينتج نصاً '53' ثم الطرح يحوله إلى 52." } },
    { q: { en: "What does this return?", ar: "ماذا تُعيد الدالة؟" }, code: "let x = 10;\nif (x % 3 === 1) x *= 2;\nconsole.log(x);", o: { en: ["20", "10", "30", "11"], ar: ["20", "10", "30", "11"] }, why: { en: "10 mod 3 is 1, so x doubles to 20.", ar: "باقي قسمة 10 على 3 هو 1، لذا تتضاعف القيمة إلى 20." } },
    { q: { en: "What is printed?", ar: "ماذا يُطبع؟" }, code: "const s = 'REHAF';\nconsole.log(s.slice(1, 4));", o: { en: ["EHA", "REH", "HAF", "EHAF"], ar: ["EHA", "REH", "HAF", "EHAF"] }, why: { en: "slice(1, 4) returns indices 1, 2, and 3.", ar: "الدالة تأخذ الحروف من الفهرس 1 حتى قبل 4." } },
  ];

  const BANK_BIGO = [
    { q: { en: "Time complexity of Binary Search on a sorted array?", ar: "تعقيد البحث الثنائي (Binary Search)؟" }, o: { en: ["O(log n)", "O(n)", "O(1)", "O(n²)"], ar: ["O(log n)", "O(n)", "O(1)", "O(n²)"] }, why: { en: "Halves the search space every step.", ar: "يقسم مساحة البحث للنصف في كل خطوة." } },
    { q: { en: "Accessing array[i] by index?", ar: "الوصول لعنصر في مصفوفة عبر الفهرس؟" }, o: { en: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], ar: ["O(1)", "O(log n)", "O(n)", "O(n log n)"] }, why: { en: "Direct memory offset takes constant time.", ar: "وصول مباشر بزمن ثابت." } },
    { q: { en: "Two nested loops each running n times?", ar: "حلقتان متداخلتان كل منهما تدور n مرة؟" }, o: { en: ["O(n²)", "O(2n)", "O(log n)", "O(n³)"], ar: ["O(n²)", "O(2n)", "O(log n)", "O(n³)"] }, why: { en: "n × n iterations equals quadratic time.", ar: "n × n تعني تعقيداً تربيعياً." } },
    { q: { en: "Average time complexity of Merge Sort?", ar: "التعقيد الزمني لـ Merge Sort؟" }, o: { en: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"], ar: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"] }, why: { en: "Divide-and-conquer consistently splits and merges.", ar: "تقسيم ودمج متوازن يعطي O(n log n)." } },
    { q: { en: "Hash table average lookup?", ar: "متوسط زمن البحث في Hash Table؟" }, o: { en: ["O(1)", "O(n)", "O(n²)", "O(log n)"], ar: ["O(1)", "O(n)", "O(n²)", "O(log n)"] }, why: { en: "Hash function maps key directly to bucket.", ar: "دالة التجزئة تقود مباشرة إلى الخانة." } },
  ];

  const BANK_HTTP = [
    { q: { en: "Resource was NOT found on the server:", ar: "المورد المطلوب غير موجود على الخادم:" }, o: { en: ["404 Not Found", "401 Unauthorized", "500 Server Error", "301 Moved"], ar: ["404 Not Found", "401 Unauthorized", "500 Server Error", "301 Moved"] }, why: { en: "404 means the requested URL doesn't exist.", ar: "404 تعني أن المسار غير موجود." } },
    { q: { en: "Too many requests — rate limited:", ar: "عدد طلبات أكثر من الحد المسموح:" }, o: { en: ["429 Too Many Requests", "403 Forbidden", "201 Created", "502 Bad Gateway"], ar: ["429 Too Many Requests", "403 Forbidden", "201 Created", "502 Bad Gateway"] }, why: { en: "429 protects APIs from burst traffic.", ar: "429 يُستخدم لتحديد معدل الطلبات." } },
    { q: { en: "User is logged in, yet lacks permission:", ar: "المستخدم مسجّل دخول لكن ليس لديه صلاحية:" }, o: { en: ["403 Forbidden", "401 Unauthorized", "204 No Content", "400 Bad Request"], ar: ["403 Forbidden", "401 Unauthorized", "204 No Content", "400 Bad Request"] }, why: { en: "401 = who are you?; 403 = you can't enter.", ar: "401 للمصادقة، و403 لعدم الصلاحية." } },
    { q: { en: "New record successfully created via POST:", ar: "تم إنشاء عنصر جديد بنجاح عبر POST:" }, o: { en: ["201 Created", "200 OK", "304 Not Modified", "202 Accepted"], ar: ["201 Created", "200 OK", "304 Not Modified", "202 Accepted"] }, why: { en: "201 specifically signals resource creation.", ar: "201 يعني نجاح إنشاء المورد." } },
    { q: { en: "Permanent redirect to a new URL:", ar: "إعادة توجيه دائمة إلى رابط جديد:" }, o: { en: ["301 Moved Permanently", "302 Found", "410 Gone", "503 Unavailable"], ar: ["301 Moved Permanently", "302 Found", "410 Gone", "503 Unavailable"] }, why: { en: "301 transfers SEO weight to the new link.", ar: "301 تحويل دائم ينقل الترتيب للرابط الجديد." } },
  ];

  const BANK_GIT = [
    { q: { en: "Switch to a new branch called feat/login:", ar: "إنشاء فرع جديد feat/login والانتقال إليه:" }, o: { en: ["git checkout -b feat/login", "git init feat/login", "git merge feat/login", "git tag feat/login"], ar: ["git checkout -b feat/login", "git init feat/login", "git merge feat/login", "git tag feat/login"] }, why: { en: "Or modern: git switch -c feat/login.", ar: "أو الأمر الحديث: git switch -c feat/login." } },
    { q: { en: "Save uncommitted edits temporarily on a shelf:", ar: "حفظ التعديلات مؤقتاً بدون commit:" }, o: { en: ["git stash", "git clean", "git revert", "git push --force"], ar: ["git stash", "git clean", "git revert", "git push --force"] }, why: { en: "Restore them later with git stash pop.", ar: "استعدها لاحقاً عبر git stash pop." } },
    { q: { en: "Undo a public commit safely by creating a new inverse commit:", ar: "التراجع عن commit منشور بأمان عبر commit جديد:" }, o: { en: ["git revert <id>", "git reset --hard", "git rm -f", "git prune"], ar: ["git revert <id>", "git reset --hard", "git rm -f", "git prune"] }, why: { en: "git revert preserves shared history cleanly.", ar: "يحفظ تاريخ المستودع المشترك بأمان." } },
    { q: { en: "Show short one-line commit history:", ar: "عرض سجل التعديلات بسطر واحد مختصر:" }, o: { en: ["git log --oneline", "git diff --stat", "git status -v", "git show --all"], ar: ["git log --oneline", "git diff --stat", "git status -v", "git show --all"] }, why: { en: "Quick readable snapshot of recent commits.", ar: "ملخص سريع وواضح للـ commits." } },
  ];

  const BANK_SQL = [
    { q: { en: "Filter grouped totals (e.g. sum > 1000):", ar: "تصفية نتائج التجميع GROUP BY:" }, o: { en: ["HAVING", "WHERE", "ORDER BY", "DISTINCT"], ar: ["HAVING", "WHERE", "ORDER BY", "DISTINCT"] }, why: { en: "WHERE filters rows; HAVING filters groups.", ar: "WHERE للصفوف، وHAVING للمجموعات." } },
    { q: { en: "Remove duplicate values from query output:", ar: "إزالة القيم المكررة من نتيجة الاستعلام:" }, o: { en: ["SELECT DISTINCT", "SELECT UNIQUE", "SELECT ONLY", "SELECT FILTER"], ar: ["SELECT DISTINCT", "SELECT UNIQUE", "SELECT ONLY", "SELECT FILTER"] }, why: { en: "DISTINCT returns unique rows.", ar: "DISTINCT يعرض الصفوف الفريدة فقط." } },
    { q: { en: "Return all rows from left table plus matched right rows:", ar: "عرض كل صفوف الجدول الأيسر وما يطابقها من الأيمن:" }, o: { en: ["LEFT JOIN", "INNER JOIN", "CROSS JOIN", "UNION"], ar: ["LEFT JOIN", "INNER JOIN", "CROSS JOIN", "UNION"] }, why: { en: "Unmatched right columns appear as NULL.", ar: "القيم غير المطابقة تظهر NULL." } },
    { q: { en: "Keep only the top 5 highest-priced items:", ar: "عرض أعلى 5 منتجات سعراً فقط:" }, o: { en: ["ORDER BY price DESC LIMIT 5", "GROUP BY price ASC 5", "TOP 5 UNIQUE price", "WHERE price <= 5"], ar: ["ORDER BY price DESC LIMIT 5", "GROUP BY price ASC 5", "TOP 5 UNIQUE price", "WHERE price <= 5"] }, why: { en: "DESC puts highest first; LIMIT caps at 5.", ar: "DESC يرتب تنازلياً وLIMIT يحدد 5 صفوف." } },
  ];

  const BANK_PM_CPM = [
    { q: { en: "What is the Total Float of every task on the Critical Path?", ar: "كم تبلغ المرونة (Float) لأي مهمة على المسار الحرج؟" }, o: { en: ["0 days", "5 days", "Equal to PERT", "Always negative"], ar: ["0 يوم", "5 أيام", "تساوي PERT", "سالبة دائماً"] }, why: { en: "Any delay on a zero-float task delays the whole project.", ar: "أي تأخير فيها يؤخر نهاية المشروع." } },
    { q: { en: "Path A: 12 days · Path B: 18 days · Path C: 15 days. Which is critical?", ar: "مسار A=12 يوم، B=18 يوم، C=15 يوم. أيهما المسار الحرج؟" }, o: { en: ["Path B (18 days)", "Path A (12 days)", "Path C (15 days)", "Average (15 days)"], ar: ["المسار B (18 يوماً)", "المسار A (12 يوماً)", "المسار C (15 يوماً)", "المتوسط"] }, why: { en: "The critical path is the LONGEST path through the network.", ar: "المسار الحرج هو أطول مسار في الشبكة." } },
    { q: { en: "Adding extra crew to shorten a critical task is called:", ar: "إضافة عمال لتقليل مدة مهمة حرجة يسمى:" }, o: { en: ["Crashing", "Fast Tracking", "Leveling", "Smoothing"], ar: ["Crashing (الضغط)", "Fast Tracking", "Leveling", "Smoothing"] }, why: { en: "Crashing trades extra cost for schedule speed.", ar: "الضغط يزيد التكلفة لتقليص الزمن." } },
    { q: { en: "Running sequential tasks in parallel to save time is:", ar: "تنفيذ مهمتين متتاليتين بالتوازي لتوفير الوقت:" }, o: { en: ["Fast Tracking", "Crashing", "Gold Plating", "Rolling Wave"], ar: ["Fast Tracking (المسار السريع)", "Crashing", "Gold Plating", "Rolling Wave"] }, why: { en: "Fast tracking lowers duration without extra crew, adding risk.", ar: "يوفر الوقت لكنه يرفع المخاطر." } },
  ];

  const BANK_PM_RISK = [
    { q: { en: "Buying insurance for a fire risk is which strategy?", ar: "شراء تأمين ضد خطر الحريق يُعد استراتيجية:" }, o: { en: ["Transfer", "Avoid", "Mitigate", "Accept"], ar: ["Transfer (نقل)", "Avoid (تجنب)", "Mitigate (تخفيف)", "Accept (قبول)"] }, why: { en: "Insurance transfers financial impact to a third party.", ar: "التأمين ينقل الأثر المالي لطرف ثالث." } },
    { q: { en: "Changing the design completely to remove a hazard is:", ar: "تغيير التصميم بالكامل لإزالة الخطر تماماً:" }, o: { en: ["Avoid", "Mitigate", "Transfer", "Share"], ar: ["Avoid (تجنب)", "Mitigate (تخفيف)", "Transfer (نقل)", "Share (مشاركة)"] }, why: { en: "Avoidance eliminates the threat or its root cause.", ar: "التجنب يزيل التهديد من جذوره." } },
    { q: { en: "Forming a joint venture to capture a huge positive opportunity:", ar: "إنشاء شراكة للاستفادة من فرصة إيجابية كبرى:" }, o: { en: ["Share", "Exploit", "Avoid", "Transfer"], ar: ["Share (مشاركة)", "Exploit (استغلال)", "Avoid (تجنب)", "Transfer (نقل)"] }, why: { en: "Share partners with another party for upside gain.", ar: "المشاركة لتوزيع الفائدة والموارد." } },
    { q: { en: "Setting aside a contingency reserve without changing the plan:", ar: "تخصيص احتياطي طوارئ دون تغيير الخطة:" }, o: { en: ["Active Accept", "Mitigate", "Avoid", "Enhance"], ar: ["قبول فعّال (Active Accept)", "تخفيف", "تجنب", "تعزيز"] }, why: { en: "Active acceptance prepares a reserve or fallback.", ar: "القبول الفعّال يتضمن احتياطياً جاهزاً." } },
  ];

  const BANK_PM_AGILE = [
    { q: { en: "Who owns and prioritizes the Product Backlog in Scrum?", ar: "من المسؤول عن ترتيب Product Backlog في سكرم؟" }, o: { en: ["Product Owner", "Scrum Master", "Project Sponsor", "QA Lead"], ar: ["مالك المنتج (PO)", "Scrum Master", "راعي المشروع", "مسؤول الجودة"] }, why: { en: "PO maximizes product value and orders priorities.", ar: "مالك المنتج يحدد الأولويات والقيمة." } },
    { q: { en: "Inspecting HOW the team worked to improve next sprint:", ar: "مراجعة طريقة عمل الفريق للتحسين في السبرنت القادم:" }, o: { en: ["Sprint Retrospective", "Sprint Review", "Daily Standup", "Backlog Refinement"], ar: ["Sprint Retrospective", "Sprint Review", "Daily Standup", "Refinement"] }, why: { en: "Review inspects the product; Retro improves the process.", ar: "الـ Review للمنتج، والـ Retro للعملية." } },
    { q: { en: "Kanban primarily improves flow by limiting:", ar: "يركّز Kanban على تحسين التدفق عبر تقليل:" }, o: { en: ["WIP (Work In Progress)", "Daily hours", "Team size", "Customer feedback"], ar: ["العمل الجاري (WIP)", "ساعات العمل", "حجم الفريق", "رأي العميل"] }, why: { en: "WIP limits expose bottlenecks quickly.", ar: "تحديد WIP يكشف الاختناقات مبكراً." } },
    { q: { en: "Typical timebox for a Daily Scrum (Standup)?", ar: "المدة المعتادة لاجتماع Daily Scrum اليومي؟" }, o: { en: ["15 minutes", "60 minutes", "45 minutes", "2 hours"], ar: ["15 دقيقة", "60 دقيقة", "45 دقيقة", "ساعتان"] }, why: { en: "Short sync to align today's plan & blockers.", ar: "مزامنة سريعة لتحديد الخطة والعوائق." } },
  ];

  const BANK_PM_RACI = [
    { q: { en: "How many people can be Accountable (A) for a single task?", ar: "كم شخصاً يجب أن يكون Accountable (A) لمهمة واحدة؟" }, o: { en: ["Exactly 1", "At least 3", "Every team member", "0"], ar: ["شخص واحد فقط", "ثلاثة على الأقل", "كل الفريق", "صفر"] }, why: { en: "Single ownership prevents confusion over final sign-off.", ar: "مساءلة واحدة واضحة تمنع تشتت القرار." } },
    { q: { en: "Two-way input before a decision is made belongs to:", ar: "التواصل ثنائي الاتجاه قبل اتخاذ القرار يخص:" }, o: { en: ["C (Consulted)", "I (Informed)", "R (Responsible)", "S (Sponsor)"], ar: ["C (المستشار)", "I (المُبلَّغ)", "R (المنفّذ)", "S (الراعي)"] }, why: { en: "Consulted = two-way; Informed = one-way update.", ar: "المستشار حوار ثنائي، والمُبلَّغ إعلام فقط." } },
    { q: { en: "The person actually doing the task work is:", ar: "الشخص الذي ينفّذ العمل فعلياً هو:" }, o: { en: ["R (Responsible)", "A (Accountable)", "I (Informed)", "C (Consulted)"], ar: ["R (المنفّذ)", "A (المساءَل)", "I (المُبلَّغ)", "C (المستشار)"] }, why: { en: "R executes the deliverable.", ar: "R يقوم بتنفيذ المهمة." } },
  ];

  const BANK_PM_CONTRACT = [
    { q: { en: "Which contract carries the LOWEST cost risk for the Buyer?", ar: "أي عقد يحمل أقل مخاطرة مالية على المالك (المشتري)؟" }, o: { en: ["FFP (Firm Fixed Price)", "CPFF", "T&M", "Cost Plus %"], ar: ["سعر ثابت (FFP)", "CPFF", "T&M", "التكلفة + نسبة"] }, why: { en: "Seller absorbs cost overruns under FFP.", ar: "المقاول يتحمل الزيادة في السعر الثابت." } },
    { q: { en: "Scope is unclear and quick staff augmentation is needed:", ar: "النطاق غير واضح ونحتاج بدء العمل فوراً:" }, o: { en: ["T&M (Time & Materials)", "FFP", "FPEPA", "Turnkey"], ar: ["T&M (الوقت والمواد)", "FFP", "FPEPA", "تسليم مفتاح"] }, why: { en: "T&M allows flexible hours with a capped NTE budget.", ar: "مناسب للأعمال المرنة وسريعة البدء." } },
    { q: { en: "Which contract puts the HIGHEST cost risk on the Buyer?", ar: "أي عقد يحمّل المشتري أعلى مخاطرة تكلفة؟" }, o: { en: ["Cost Reimbursable (CPFF)", "FFP", "FPIF", "Lump Sum"], ar: ["تعويض التكلفة (CPFF)", "FFP", "FPIF", "مقطوعية"] }, why: { en: "Buyer pays all actual allowable costs.", ar: "المشتري يدفع التكاليف الفعلية بالكامل." } },
  ];

  const BANK_PM_TUCKMAN = [
    { q: { en: "Teammates disagree on roles and feel friction — which stage?", ar: "خلافات حول الأدوار وطريقة العمل — في أي مرحلة؟" }, o: { en: ["Storming", "Forming", "Norming", "Performing"], ar: ["Storming (العصف)", "Forming", "Norming", "Performing"] }, why: { en: "Needs calm facilitation to reach shared norms.", ar: "تحتاج توجيهاً هادئاً للوصول للانسجام." } },
    { q: { en: "Team meets politely for the first time & learns ground rules:", ar: "الفريق يتعرف لأول مرة بأدب وهدوء:" }, o: { en: ["Forming", "Norming", "Performing", "Adjourning"], ar: ["Forming (التشكيل)", "Norming", "Performing", "Adjourning"] }, why: { en: "Forming starts with orientation and high dependence.", ar: "بداية التعارف وتحديد القواعد." } },
    { q: { en: "High trust, autonomous delivery, smooth conflict handling:", ar: "ثقة عالية وأداء متميز واستقلالية كاملة:" }, o: { en: ["Performing", "Norming", "Storming", "Forming"], ar: ["Performing (الأداء)", "Norming", "Storming", "Forming"] }, why: { en: "The peak productive stage of Tuckman's model.", ar: "قمة الإنتاجية في نموذج تاكمان." } },
  ];

  const BANK_PM_SCOPE = [
    { q: { en: "Uncontrolled feature additions without formal approval:", ar: "إضافة ميزات دون موافقة رسمية على التغيير:" }, o: { en: ["Scope Creep", "Gold Plating", "Variance", "Crashing"], ar: ["زحف النطاق (Scope Creep)", "Gold Plating", "Variance", "Crashing"] }, why: { en: "Always route changes through formal change control.", ar: "مرّر أي تغيير عبر لجنة ضبط التغيير." } },
    { q: { en: "Developer adds unrequested extras thinking it will impress:", ar: "إضافة مزايا غير مطلوبة لإبهار العميل:" }, o: { en: ["Gold Plating", "Scope Creep", "Fast Tracking", "Benchmarks"], ar: ["Gold Plating", "Scope Creep", "Fast Tracking", "Benchmarks"] }, why: { en: "Even helpful extras create unapproved cost/risk.", ar: "الإضافات غير المطلوبة تضيف مخاطرة وتكلفة." } },
    { q: { en: "Who approves/rejects formal baseline change requests?", ar: "من يوافق أو يرفض طلبات تغيير خط الأساس؟" }, o: { en: ["CCB (Change Control Board)", "Any Developer", "Scrum Timer", "Vendor Sales"], ar: ["لجنة CCB", "أي مطور", "المؤقت", "مندوب المورد"] }, why: { en: "CCB assesses impact on scope, time, cost & risk.", ar: "CCB تقيّم الأثر على النطاق والوقت والتكلفة." } },
  ];

  const BANK_EE_DB = [
    { q: { en: "Doubling POWER (×2) equals approximately:", ar: "مضاعفة القدرة (×2) تعادل تقريباً:" }, o: { en: ["+3 dB", "+6 dB", "+10 dB", "+20 dB"], ar: ["+3 dB", "+6 dB", "+10 dB", "+20 dB"] }, why: { en: "10·log10(2) ≈ +3.01 dB.", ar: "10·log10(2) ≈ 3 dB." } },
    { q: { en: "Doubling VOLTAGE (×2) across the same load equals:", ar: "مضاعفة الجهد (×2) على نفس الحمل تعادل:" }, o: { en: ["+6 dB", "+3 dB", "+12 dB", "+2 dB"], ar: ["+6 dB", "+3 dB", "+12 dB", "+2 dB"] }, why: { en: "20·log10(2) ≈ +6.02 dB.", ar: "20·log10(2) ≈ 6 dB." } },
    { q: { en: "A 100× power gain corresponds to:", ar: "كسب قدرة مقداره 100 ضعف يعادل:" }, o: { en: ["+20 dB", "+10 dB", "+40 dB", "+100 dB"], ar: ["+20 dB", "+10 dB", "+40 dB", "+100 dB"] }, why: { en: "10·log10(100) = 20 dB.", ar: "10·log10(100) = 20 dB." } },
    { q: { en: "The -3 dB cutoff frequency of an RC filter has gain:", ar: "عند تردد القطع -3 dB للفلتر تكون القدرة:" }, o: { en: ["50% of max power", "0% power", "10% power", "100% power"], ar: ["50% من القدرة", "0%", "10%", "100%"] }, why: { en: "Called the half-power point (V ≈ 0.707·Vmax).", ar: "تُسمى نقطة نصف القدرة." } },
  ];

  const BANK_EE_COMP = [
    { q: { en: "Gain of an ideal non-inverting op-amp:", ar: "معادلة الكسب لمكبر العمليات غير العاكس:" }, o: { en: ["1 + Rf / Rin", "-Rf / Rin", "Rin / Rf", "Rf × Rin"], ar: ["1 + Rf / Rin", "-Rf / Rin", "Rin / Rf", "Rf × Rin"] }, why: { en: "Always >= 1, phase stays in-sync with input.", ar: "دائماً أكبر من أو يساوي 1 وبنفس الطور." } },
    { q: { en: "If peak sine voltage is 10V, RMS voltage is roughly:", ar: "إذا كان الجهد الأعظم (Peak) 10V، فكم RMS؟" }, o: { en: ["7.07 V", "5.0 V", "14.1 V", "8.66 V"], ar: ["7.07 V", "5.0 V", "14.1 V", "8.66 V"] }, why: { en: "Vrms = Vpeak / √2 ≈ 0.707 × Vpeak.", ar: "Vrms = Vpeak / √2 ≈ 7.07 V." } },
    { q: { en: "Which transistor input is controlled by Voltage (high impedance)?", ar: "أي ترانزستور يُتحكم فيه عبر الجهد (ممانعة دخل عالية)؟" }, o: { en: ["MOSFET", "BJT (NPN)", "BJT (PNP)", "Diode"], ar: ["MOSFET", "BJT (NPN)", "BJT (PNP)", "ثنائي"] }, why: { en: "MOSFET gate draws virtually zero steady DC current.", ar: "بوابة MOSFET لا تسحب تياراً مستمراً تقريباً." } },
    { q: { en: "How many discrete levels does a 10-bit ADC produce?", ar: "كم مستوى رقمي ينتجه محول ADC بدقة 10-bit؟" }, o: { en: ["1024", "512", "256", "2048"], ar: ["1024", "512", "256", "2048"] }, why: { en: "2^10 = 1024 levels (0 to 1023).", ar: "2 أس 10 يساوي 1024 مستوى." } },
    { q: { en: "Kirchhoff's Current Law (KCL) states that at any node:", ar: "قانون كيرشوف للتيار (KCL) ينص على أن:" }, o: { en: ["Current in = Current out", "Voltage sum = 1", "R adds in parallel", "Power is zero"], ar: ["مجموع التيار الداخل = الخارج", "مجموع الجهد = 1", "المقاومة تُجمع بالتوازي", "القدرة صفر"] }, why: { en: "Conservation of electric charge at every junction.", ar: "مبدأ حفظ الشحنة الكهربائية." } },
  ];

  // =========================================================
  // DISPATCHER FOR ALL 50 GAMES
  // =========================================================
  function launchGame(id) {
    runCleanups();
    activeGameId = id;
    const g = GAMES.find((x) => x.id === id);
    if (!g) return;

    // Show top pro stage, hide all other panels
    document.querySelectorAll("[data-game-panel]").forEach((p) => {
      p.hidden = p.getAttribute("data-game-panel") !== "prostage";
    });
    document.querySelectorAll(".arcade-game-tile[data-game]").forEach((t) => {
      const sel = t.getAttribute("data-game") === id;
      t.classList.toggle("is-selected", sel);
      t.setAttribute("aria-pressed", sel ? "true" : "false");
    });

    // Dispatch exact game
    switch (id) {
      case "sega_rings": mountRingRunner(g); break;
      case "sega_brick": mountBrickBreaker(g); break;
      case "sega_snake": mountSnake(g); break;
      case "sega_pong": mountPong(g); break;
      case "sega_space": mountSpace(g); break;
      case "sega_flappy": mountFlappy(g); break;
      case "sega_mole": mountWhack(g); break;
      case "sega_connect": mountConnect4(g); break;
      case "sega_ttt": mountTTT(g); break;
      case "sega_mines": mountMines(g); break;

      case "math_prime": runQuiz(g, () => {
        const n = pick([7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 9, 15, 21, 27, 33, 35, 39, 49, 51, 57, 63, 65]);
        const p = isPrime(n);
        return {
          prompt: { en: `Is ${n} a Prime number?`, ar: `هل العدد ${n} عدد أولي؟` },
          opts: [{ en: "Prime (only ÷ 1 & itself)", ar: "أولي (يقبل على 1 ونفسه)" }, { en: "Composite", ar: "مركّب (له قواسم أخرى)" }],
          ans: p ? 0 : 1,
          why: { en: p ? `${n} has no extra factors.` : `${n} can be divided evenly by smaller numbers.`, ar: p ? `${n} عدد أولي.` : `${n} ليس أولياً.` },
        };
      }); break;
      case "math_factor": runQuiz(g, () => {
        const base = rand(2, 9), a = base * rand(2, 6), b = base * rand(3, 8);
        const ans = gcd(a, b);
        const o = makeNumericOpts(ans, [-2, -1, 1, 2, 3, 4]);
        return { prompt: { en: `Find GCD(${a}, ${b})`, ar: `أوجد القاسم المشترك الأكبر للعددين ${a} و ${b}` }, opts: o.opts, ans: o.ans, why: { en: `Largest integer dividing both ${a} and ${b} is ${ans}.`, ar: `أكبر عدد يقسمهما هو ${ans}.` } };
      }); break;
      case "math_lcm": runQuiz(g, () => {
        const a = rand(3, 9), b = rand(4, 12);
        const ans = lcm(a, b);
        const o = makeNumericOpts(ans, [-a, -b, a, b, 6, 12]);
        return { prompt: { en: `Find LCM(${a}, ${b})`, ar: `أوجد المضاعف المشترك الأصغر للعددين ${a} و ${b}` }, opts: o.opts, ans: o.ans, why: { en: `LCM = (${a}×${b}) / GCD = ${ans}.`, ar: `الناتج الصحيح هو ${ans}.` } };
      }); break;
      case "math_percent": runQuiz(g, () => {
        const p = pick([10, 15, 20, 25, 30, 40, 50, 75]);
        const base = pick([40, 60, 80, 120, 160, 200, 240, 300, 400]);
        const ans = (p * base) / 100;
        const o = makeNumericOpts(ans, [-20, -10, -5, 5, 10, 15, 20]);
        return { prompt: { en: `What is ${p}% of ${base}?`, ar: `كم يساوي ${p}% من ${base}؟` }, opts: o.opts, ans: o.ans, why: { en: `${p}/100 × ${base} = ${ans}.`, ar: `الجواب هو ${ans}.` } };
      }); break;
      case "math_roman": runQuiz(g, () => {
        const n = rand(14, 189);
        const r = toRoman(n);
        const o = makeNumericOpts(n, [-10, -4, 4, 6, 10, 15]);
        return { prompt: { en: `Convert Roman numeral ${r} to decimal:`, ar: `حوّل الرقم الروماني ${r} إلى عشري:` }, opts: o.opts, ans: o.ans, why: { en: `${r} = ${n}.`, ar: `${r} يساوي ${n}.` } };
      }); break;
      case "math_power": runQuiz(g, () => {
        const isCube = Math.random() < 0.35;
        const b = isCube ? rand(3, 7) : rand(6, 19);
        const ans = isCube ? b ** 3 : b ** 2;
        const o = makeNumericOpts(ans, [-b, -2, 2, b, 10, -10]);
        return { prompt: { en: `Calculate ${b}${isCube ? "³" : "²"}`, ar: `احسب ${b}${isCube ? "³" : "²"}` }, opts: o.opts, ans: o.ans, why: { en: `Result is ${ans}.`, ar: `الناتج هو ${ans}.` } };
      }); break;
      case "math_angle": runQuiz(g, () => {
        const list = [
          { q: { en: "sin(30°) = ?", ar: "sin(30°) = ؟" }, o: ["0.5", "0.866", "1", "0"], a: 0, w: "Exact value is 1/2." },
          { q: { en: "cos(60°) = ?", ar: "cos(60°) = ؟" }, o: ["0.5", "0.707", "0", "1"], a: 0, w: "cos(60°) = sin(30°) = 0.5." },
          { q: { en: "tan(45°) = ?", ar: "tan(45°) = ؟" }, o: ["1", "0.5", "0", "√2"], a: 0, w: "Opposite = Adjacent at 45°." },
          { q: { en: "Triangle angles: 48° and 62°. Third angle?", ar: "زاويتا مثلث 48° و62°. ما الثالثة؟" }, o: ["70°", "60°", "80°", "75°"], a: 0, w: "180° - 48° - 62° = 70°." },
        ];
        const it = pick(list);
        const idx = shuffle([0,1,2,3]);
        return { prompt: it.q, opts: idx.map((i) => it.o[i]), ans: idx.indexOf(it.a), why: it.w };
      }); break;
      case "math_ratio": runQuiz(g, () => {
        const a = rand(2, 6), b = rand(3, 9), m = rand(2, 6);
        const c = a * m, ans = b * m;
        const o = makeNumericOpts(ans, [-m, -2, 2, m, 6]);
        return { prompt: { en: `Solve ${a} : ${b} = ${c} : ?`, ar: `حل التناسب: ${a} : ${b} = ${c} : ؟` }, opts: o.opts, ans: o.ans, why: { en: `Scaled by ×${m}: ${b} × ${m} = ${ans}.`, ar: `ضربنا في ${m} فالناتج ${ans}.` } };
      }); break;
      case "math_mod": runQuiz(g, () => {
        const m = pick([4, 5, 6, 7, 8, 9, 12]), n = rand(18, 95), ans = n % m;
        const o = makeNumericOpts(ans, [-2, -1, 1, 2, 3]);
        return { prompt: { en: `What is ${n} mod ${m}? (remainder)`, ar: `ما باقي قسمة ${n} على ${m}؟` }, opts: o.opts, ans: o.ans, why: { en: `${Math.floor(n/m)} × ${m} = ${Math.floor(n/m)*m}, remainder ${ans}.`, ar: `الباقي هو ${ans}.` } };
      }); break;
      case "math_est": runQuiz(g, () => {
        const a = rand(19, 89), b = rand(11, 49), exact = a * b;
        const roundAns = Math.round(exact / 100) * 100 || 100;
        const o = makeNumericOpts(roundAns, [-300, -200, 200, 300, 400]);
        return { prompt: { en: `Closest estimate for ${a} × ${b}?`, ar: `أقرب تقدير لناتج ${a} × ${b}؟` }, opts: o.opts, ans: o.ans, why: { en: `Exact is ${exact}, closest hundred is ${roundAns}.`, ar: `الدقيق ${exact} وأقرب مئة ${roundAns}.` } };
      }); break;

      case "code_bin": mountBinarySim(g); break;
      case "code_hex": runQuiz(g, () => {
        const pal = [
          { hex: "#ef4444", name: "Red" }, { hex: "#22c55e", name: "Green" }, { hex: "#3b82f6", name: "Blue" },
          { hex: "#eab308", name: "Gold" }, { hex: "#a855f7", name: "Purple" }, { hex: "#06b6d4", name: "Cyan" },
          { hex: "#f97316", name: "Orange" }, { hex: "#111827", name: "Near-Black" },
        ];
        const choices = shuffle(pal).slice(0, 4), ans = rand(0, 3);
        return {
          prompt: { en: "Which Hex code creates this swatch?", ar: "أي كود Hex يمثّل هذا اللون؟" },
          html: `<div class="pro-swatch" style="background:${choices[ans].hex}"></div>`,
          opts: choices.map((c) => c.hex.toUpperCase()),
          ans,
          why: { en: `That color is ${choices[ans].hex.toUpperCase()} (${choices[ans].name}).`, ar: `الكود الصحيح هو ${choices[ans].hex.toUpperCase()}.` },
        };
      }); break;
      case "code_gates": mountLogicGates(g); break;
      case "code_trace": runQuiz(g, mcqFromBank(BANK_TRACE)); break;
      case "code_bigo": runQuiz(g, mcqFromBank(BANK_BIGO)); break;
      case "code_http": runQuiz(g, mcqFromBank(BANK_HTTP)); break;
      case "code_git": runQuiz(g, mcqFromBank(BANK_GIT)); break;
      case "code_sql": runQuiz(g, mcqFromBank(BANK_SQL)); break;
      case "code_bitwise": runQuiz(g, () => {
        const a = rand(3, 14), b = rand(2, 13), op = pick(["&", "|", "^"]);
        const ans = op === "&" ? (a & b) : op === "|" ? (a | b) : (a ^ b);
        const o = makeNumericOpts(ans, [-3, -1, 1, 2, 4]);
        return {
          prompt: { en: `Compute ${a} ${op} ${b}`, ar: `احسب ${a} ${op} ${b}` },
          code: `${a.toString(2).padStart(4,"0")} ${op} ${b.toString(2).padStart(4,"0")}`,
          opts: o.opts, ans: o.ans,
          why: { en: `Result = ${ans} (${ans.toString(2).padStart(4,"0")}).`, ar: `الناتج = ${ans}.` },
        };
      }); break;
      case "code_ascii": runQuiz(g, () => {
        const isStack = Math.random() < 0.5;
        const vals = [rand(1,9), rand(10,19), rand(20,29)];
        const ans = isStack ? vals[2] : vals[0];
        const o = makeNumericOpts(ans, [vals[1] - ans, (isStack ? vals[0] : vals[2]) - ans, 3, 5]);
        return {
          prompt: { en: isStack ? "Stack (LIFO): what does pop() return?" : "Queue (FIFO): what does dequeue() return?", ar: isStack ? "مكدس (LIFO): ماذا يُرجع pop()؟" : "طابور (FIFO): ماذا يُرجع dequeue()؟" },
          code: `${isStack ? "push" : "enqueue"}(${vals[0]});\n${isStack ? "push" : "enqueue"}(${vals[1]});\n${isStack ? "push" : "enqueue"}(${vals[2]});\n${isStack ? "pop()" : "dequeue()"};`,
          opts: o.opts, ans: o.ans,
          why: isStack ? "LIFO removes the most recently pushed item." : "FIFO removes the first item that entered.",
        };
      }); break;

      case "pm_evm": runQuiz(g, () => {
        const ev = pick([80, 90, 100, 110, 120]), pv = pick([80, 100, 120]), ac = pick([80, 100, 120]);
        const spi = +(ev / pv).toFixed(2), cpi = +(ev / ac).toFixed(2);
        const sched = spi >= 1 ? (spi > 1 ? "Ahead" : "On schedule") : "Behind";
        const bud = cpi >= 1 ? (cpi > 1 ? "Under budget" : "On budget") : "Over budget";
        const correct = `${sched} & ${bud}`;
        const all = ["Ahead & Under budget", "Ahead & Over budget", "Behind & Under budget", "Behind & Over budget", "On schedule & On budget"];
        const pool = shuffle([correct, ...all.filter((x) => x !== correct).slice(0, 3)]);
        return {
          prompt: { en: `EV = $${ev}k · PV = $${pv}k · AC = $${ac}k. Project status?`, ar: `EV=${ev}k · PV=${pv}k · AC=${ac}k. ما حالة المشروع؟` },
          opts: pool, ans: pool.indexOf(correct),
          why: { en: `SPI = EV/PV = ${spi}, CPI = EV/AC = ${cpi}.`, ar: `SPI = ${spi} و CPI = ${cpi}.` },
        };
      }); break;
      case "pm_comm": runQuiz(g, () => {
        const n = rand(4, 15), ans = (n * (n - 1)) / 2;
        const o = makeNumericOpts(ans, [-n, -5, 5, n, 10]);
        return { prompt: { en: `How many communication channels with ${n} stakeholders?`, ar: `كم عدد قنوات التواصل بين ${n} من أصحاب المصلحة؟` }, opts: o.opts, ans: o.ans, why: { en: `n(n−1)/2 = ${n}×${n-1}/2 = ${ans}.`, ar: `حسب المعادلة n(n−1)/2 = ${ans}.` } };
      }); break;
      case "pm_pert": runQuiz(g, () => {
        const oVal = rand(2, 6), mVal = oVal + rand(2, 6), pVal = mVal + rand(2, 8);
        const ans = +((oVal + 4 * mVal + pVal) / 6).toFixed(1);
        const opts = shuffle([ans, +(ans + 1).toFixed(1), +(ans - 1).toFixed(1), +((oVal + mVal + pVal) / 3).toFixed(1)]);
        return {
          prompt: { en: `PERT estimate: O=${oVal}d, M=${mVal}d, P=${pVal}d`, ar: `تقدير PERT: O=${oVal} ، M=${mVal} ، P=${pVal}` },
          opts: opts.map((x) => `${x} days`), ans: opts.indexOf(ans),
          why: { en: `(O + 4M + P) / 6 = (${oVal}+${4*mVal}+${pVal})/6 = ${ans}d.`, ar: `الناتج = ${ans} يوم.` },
        };
      }); break;
      case "pm_cpm": runQuiz(g, mcqFromBank(BANK_PM_CPM)); break;
      case "pm_risk": runQuiz(g, mcqFromBank(BANK_PM_RISK)); break;
      case "pm_agile": runQuiz(g, mcqFromBank(BANK_PM_AGILE)); break;
      case "pm_raci": runQuiz(g, mcqFromBank(BANK_PM_RACI)); break;
      case "pm_contract": runQuiz(g, mcqFromBank(BANK_PM_CONTRACT)); break;
      case "pm_tuckman": runQuiz(g, mcqFromBank(BANK_PM_TUCKMAN)); break;
      case "pm_scope": runQuiz(g, mcqFromBank(BANK_PM_SCOPE)); break;

      case "ee_resistor": runQuiz(g, () => {
        const d1 = rand(1, 9), d2 = rand(0, 9), mult = rand(1, 4);
        const ohms = (d1 * 10 + d2) * Math.pow(10, mult);
        const o = shuffle([ohms, ohms * 10, Math.max(10, ohms / 10), (d2 * 10 + d1) * Math.pow(10, mult) || ohms * 2]);
        const uniq = [...new Set(o)]; while (uniq.length < 4) uniq.push(ohms + uniq.length * 100);
        const finalOpts = shuffle(uniq.slice(0, 4));
        return {
          prompt: { en: "Read this 4-band resistor value:", ar: "اقرأ قيمة هذه المقاومة ذات الأربع ألوان:" },
          html: resistorSvg(R_COLORS[d1], R_COLORS[d2], R_COLORS[mult]),
          opts: finalOpts.map(fmtOhm), ans: finalOpts.indexOf(ohms),
          why: { en: `${R_COLORS[d1].name}(${d1}) · ${R_COLORS[d2].name}(${d2}) × 10^${mult} = ${fmtOhm(ohms)}.`, ar: `القيمة الصحيحة: ${fmtOhm(ohms)}.` },
        };
      }); break;
      case "ee_ohm": runQuiz(g, () => {
        const i = pick([2, 4, 5, 10, 20]), rK = pick([0.5, 1, 2, 3, 5]);
        const v = i * rK; // mA * kΩ = V!
        const o = makeNumericOpts(v, [-5, -2, 2, 4, 5, 10], " V");
        return { prompt: { en: `I = ${i} mA across R = ${rK} kΩ. Find V:`, ar: `تيار ${i} mA خلال مقاومة ${rK} kΩ. احسب الجهد V:` }, opts: o.opts, ans: o.ans, why: { en: `V = I × R (mA × kΩ cancels cleanly) = ${v} V.`, ar: `V = I × R = ${v} V.` } };
      }); break;
      case "ee_power": runQuiz(g, () => {
        const v = pick([5, 9, 12, 24]), i = pick([0.5, 1, 2, 3]);
        const p = v * i;
        const o = makeNumericOpts(p, [-6, -3, 3, 6, 12], " W");
        return { prompt: { en: `Supply ${v} V delivering ${i} A. Power P?`, ar: `مصدر ${v}V يعطي ${i}A. احسب القدرة P:` }, opts: o.opts, ans: o.ans, why: { en: `P = V × I = ${p} W.`, ar: `P = V × I = ${p} W.` } };
      }); break;
      case "ee_series": runQuiz(g, () => {
        const isPar = Math.random() < 0.5;
        const r1 = pick([100, 200, 300, 600, 1000]), r2 = pick([100, 200, 300, 600, 1000]);
        const ans = isPar ? Math.round((r1 * r2) / (r1 + r2)) : r1 + r2;
        const o = makeNumericOpts(ans, [-150, -50, 50, 100, 200], " Ω");
        return {
          prompt: { en: isPar ? `PARALLEL: ${fmtOhm(r1)} ∥ ${fmtOhm(r2)} = ?` : `SERIES: ${fmtOhm(r1)} + ${fmtOhm(r2)} = ?`, ar: isPar ? `توازي: ${fmtOhm(r1)} ∥ ${fmtOhm(r2)} = ؟` : `توالي: ${fmtOhm(r1)} + ${fmtOhm(r2)} = ؟` },
          opts: o.opts, ans: o.ans,
          why: isPar ? `Req = (R1·R2)/(R1+R2) ≈ ${ans} Ω.` : `Req = R1 + R2 = ${ans} Ω.`,
        };
      }); break;
      case "ee_div": runQuiz(g, () => {
        const vin = pick([10, 12, 15, 20]);
        const r1 = pick([1, 2, 3]), r2 = pick([1, 2, 3, 4]);
        const vout = +((vin * r2) / (r1 + r2)).toFixed(1);
        const opts = shuffle([vout, +((vin * r1) / (r1 + r2)).toFixed(1), +(vin / 2).toFixed(1), +(vout + 2).toFixed(1)]);
        const uniq = [...new Set(opts)]; while (uniq.length < 4) uniq.push(+(vout + uniq.length).toFixed(1));
        const final = shuffle(uniq.slice(0, 4));
        return { prompt: { en: `Voltage Divider: Vin=${vin}V, R1=${r1}kΩ (top), R2=${r2}kΩ (bottom). Vout?`, ar: `مقسّم جهد: Vin=${vin}V، R1=${r1}kΩ، R2=${r2}kΩ. احسب Vout:` }, opts: final.map((x) => `${x} V`), ans: final.indexOf(vout), why: { en: `Vout = Vin × R2/(R1+R2) = ${vout} V.`, ar: `Vout = ${vout} V.` } };
      }); break;
      case "ee_led": runQuiz(g, () => {
        const vs = pick([5, 9, 12]), vf = 2, i = 20; // mA
        const r = Math.round(((vs - vf) / (i / 1000)));
        const o = makeNumericOpts(r, [-100, -50, 50, 100, 150], " Ω");
        return { prompt: { en: `LED (Vf=2V, I=20mA) on ${vs}V supply. Resistor R?`, ar: `ليد (Vf=2V, I=20mA) على مصدر ${vs}V. قيمة المقاومة؟` }, opts: o.opts, ans: o.ans, why: { en: `R = (Vs − Vf) / I = (${vs}-2)/0.02 = ${r} Ω.`, ar: `R = (${vs}-2)/0.02 = ${r} Ω.` } };
      }); break;
      case "ee_rc": runQuiz(g, () => {
        const rK = pick([1, 2, 5, 10, 20]), cUf = pick([10, 22, 47, 100]);
        const tauMs = rK * cUf; // kΩ * µF = ms!
        const o = makeNumericOpts(tauMs, [-20, -10, 10, 20, 50], " ms");
        return { prompt: { en: `RC circuit: R = ${rK} kΩ, C = ${cUf} µF. Time constant τ?`, ar: `دائرة RC: مقاومة ${rK}kΩ ومكثف ${cUf}µF. ثابت الزمن τ؟` }, opts: o.opts, ans: o.ans, why: { en: `τ = R·C (kΩ × µF = ms) = ${tauMs} ms (~63% charged).`, ar: `τ = R·C = ${tauMs} ms.` } };
      }); break;
      case "ee_freq": runQuiz(g, () => {
        const isNyq = Math.random() < 0.5;
        if (isNyq) {
          const f = pick([4, 8, 12, 20, 22]);
          const ans = f * 2;
          const o = makeNumericOpts(ans, [-8, -4, 4, 8, 10], " kHz");
          return { prompt: { en: `Signal max frequency = ${f} kHz. Minimum Nyquist sample rate?`, ar: `أعلى تردد للإشارة ${f} kHz. أقل معدل أخذ عيّنات؟` }, opts: o.opts, ans: o.ans, why: { en: `fs ≥ 2·fmax = ${ans} kHz.`, ar: `يجب أن يكون ضعف التردد: ${ans} kHz.` } };
        }
        const f = pick([50, 100, 200, 250, 500]);
        const tMs = +(1000 / f).toFixed(1);
        const opts = shuffle([tMs, +(tMs * 2).toFixed(1), +(tMs / 2).toFixed(1), +(tMs + 5).toFixed(1)]);
        return { prompt: { en: `Frequency f = ${f} Hz. Period T in ms?`, ar: `تردد ${f} Hz. كم يساوي الدور T بالملي ثانية؟` }, opts: opts.map((x) => `${x} ms`), ans: opts.indexOf(tMs), why: { en: `T = 1/f = ${tMs} ms.`, ar: `T = 1/f = ${tMs} ms.` } };
      }); break;
      case "ee_db": runQuiz(g, mcqFromBank(BANK_EE_DB)); break;
      case "ee_comp": runQuiz(g, mcqFromBank(BANK_EE_COMP)); break;
    }

    document.getElementById("arcadeStageAnchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const PLAYABLE_IDS = new Set([
    "sega_rings", "sega_brick", "sega_snake", "sega_pong", "sega_space",
    "sega_flappy", "sega_mole", "sega_connect", "sega_ttt", "sega_mines",
    "code_bin", "code_gates",
  ]);

  function renderShelf() {
    const lang = getLang();
    const titleEl = document.getElementById("proShelfTitle");
    const badgeEl = document.getElementById("proShelfBadge");
    if (titleEl) titleEl.textContent = lang === "ar" ? "سيجا الكلاسيكية والمحاكيات" : "Sega Retro & Live Simulators";
    if (badgeEl) badgeEl.textContent = lang === "ar" ? "12 لعبة تفاعلية" : "12 Interactive Games";

    const tabs = document.getElementById("proShelfTabs");
    if (tabs) {
      tabs.innerHTML = "";
      tabs.hidden = true;
    }

    const grid = document.getElementById("proShelfGrid");
    if (grid) {
      const list = GAMES.filter((x) => PLAYABLE_IDS.has(x.id));
      grid.innerHTML = list.map((g) => {
        const sel = activeGameId === g.id && !stageEl()?.hidden;
        return `
          <button type="button" class="arcade-game-tile arcade-game-tile--active ${sel ? "is-selected" : ""}" data-game="${g.id}" aria-pressed="${sel ? "true" : "false"}">
            <span class="pro-tile-icon" aria-hidden="true">${g.icon}</span>
            <span class="arcade-game-tile__body">
              <span class="arcade-game-tile__title">${esc(g.title[lang])}</span>
              <span class="arcade-game-tile__desc">${esc(g.desc[lang])}</span>
            </span>
          </button>
        `;
      }).join("");
      grid.querySelectorAll("[data-game]").forEach((btn) => btn.addEventListener("click", () => {
        sfx.click();
        launchGame(btn.getAttribute("data-game"));
      }));
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderShelf();

    // Stop any running Sega canvas loop if another game shelf tile is clicked
    document.addEventListener("click", (e) => {
      const t = e.target.closest?.(".arcade-game-tile[data-game]");
      if (!t) return;
      const gid = t.getAttribute("data-game");
      if (!GAMES.some((x) => x.id === gid)) {
        runCleanups();
        activeGameId = null;
      }
    });

    document.getElementById("arcadeLangBtn")?.addEventListener("click", () => {
      setTimeout(() => {
        renderShelf();
        if (activeGameId && !stageEl()?.hidden) launchGame(activeGameId);
      }, 30);
    });
  });
})();
