/* =========================================================
   EveryCircuit Pro Lab — Advanced Engineering Suite
   5 Interactive Modes:
     1. Live Bench   — 10 real circuits (LED, Divider, RC, RLC, Rectifier,
                       Bridge, NPN BJT, Inverting Op-Amp, Zener, Fuse)
                       + Live Scope (Timebase + Hold) + Bode Plot + Phasor Triangle
                       + Rotary Dial Knob + RMS / |Z| / φ° / Power DMM
     2. Spec Puzzles — 7 real engineering design targets
     3. Fault Hunt   — Diagnose & repair broken live schematics
     4. Color Rush   — 4-Band (±5%) & 5-Band Precision (±1%) speed game
     5. Logic Lab    — AND/OR/NAND/XOR/NOR + Half Adder + SR Latch
   ========================================================= */
(() => {
  "use strict";

  const BG = "#050b0a";
  const DOT = "rgba(94, 234, 212, 0.13)";
  const GND_COL = "#475569";

  function vColor(v, vMax = 12) {
    if (Math.abs(v) <= 0.15) return GND_COL;
    if (v < -0.15) return "#38bdf8";
    const r = Math.min(1, v / Math.max(vMax, 1));
    if (r < 0.45) return "#4ade80";
    if (r < 0.78) return "#a3e635";
    return "#fb923c";
  }

  function fmtVal(n, unit) {
    if (unit === "Ω") return n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)} kΩ` : `${Math.round(n)} Ω`;
    if (unit === "µF") return `${Math.round(n)} µF`;
    if (unit === "mH") return `${Math.round(n)} mH`;
    if (unit === "Hz") return `${Math.round(n)} Hz`;
    if (unit === "V") return `${n.toFixed(1)} V`;
    if (unit === "β") return `β=${Math.round(n)}`;
    return `${n} ${unit}`;
  }

  // =========================================================
  // SCHEMATIC PRIMITIVES (EveryCircuit style!)
  // =========================================================
  function drawWire(ctx, x1, y1, x2, y2, v, iMa, phase, acDir = 1) {
    const col = vColor(v, 12);
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.abs(iMa) > 0.2 ? 3.8 : 2.5;
    ctx.lineCap = "round";
    if (Math.abs(iMa) > 0.2) { ctx.shadowColor = col; ctx.shadowBlur = 9; }
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.shadowBlur = 0;

    if (Math.abs(iMa) > 0.25) {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const count = Math.max(1, Math.floor(len / 34));
      const spd = Math.min(4.2, Math.max(0.4, Math.abs(iMa) / 14)) * acDir;
      for (let i = 0; i < count; i++) {
        let u = ((i / count) + phase * spd * 0.14) % 1;
        if (u < 0) u += 1;
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, 3.1, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawSelRing(ctx, x, y, r = 30) {
    ctx.save(); ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }

  function drawSource(ctx, x, y, v, isAC, selected) {
    ctx.save();
    if (selected) drawSelRing(ctx, x, y, 32);
    ctx.fillStyle = BG; ctx.strokeStyle = isAC ? "#38bdf8" : "#fb923c"; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (isAC) {
      ctx.beginPath();
      for (let i = -11; i <= 11; i++) {
        const px = x + i, py = y + Math.sin(i * 0.34) * 7;
        if (i === -11) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 10, y - 5); ctx.lineTo(x + 10, y - 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 5, y + 5); ctx.lineTo(x + 5, y + 5); ctx.stroke();
      ctx.fillStyle = "#fb923c"; ctx.font = "900 11px monospace"; ctx.textAlign = "center"; ctx.fillText("+", x, y - 10);
    }
    ctx.fillStyle = "#fde047"; ctx.font = "900 11px monospace"; ctx.textAlign = "right";
    ctx.fillText(`${v.toFixed(1)}V`, x - 27, y + 4);
    ctx.restore();
  }

  function drawResistor(ctx, x, y, rVal, label, selected, hot = false, horiz = true) {
    ctx.save();
    ctx.translate(x, y); if (!horiz) ctx.rotate(Math.PI / 2);
    if (selected) drawSelRing(ctx, 0, 0, 30);
    ctx.fillStyle = BG; ctx.fillRect(-26, -11, 52, 22);
    ctx.strokeStyle = hot ? "#ef4444" : "#4ade80"; ctx.lineWidth = 2.8; ctx.lineJoin = "round";
    if (hot) { ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 12; }
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-20, -8); ctx.lineTo(-12, 8); ctx.lineTo(-4, -8);
    ctx.lineTo(4, 8); ctx.lineTo(12, -8); ctx.lineTo(20, 8); ctx.lineTo(26, 0);
    ctx.stroke(); ctx.shadowBlur = 0; ctx.restore();
    ctx.fillStyle = hot ? "#fca5a5" : "#ccfbf1"; ctx.font = "900 11px monospace";
    ctx.textAlign = horiz ? "center" : "left";
    ctx.fillText(label || fmtVal(rVal, "Ω"), horiz ? x : x + 15, horiz ? y - 16 : y + 4);
  }

  function drawCap(ctx, x, y, cVal, chargeFrac, selected, horiz = true) {
    ctx.save();
    ctx.translate(x, y); if (!horiz) ctx.rotate(Math.PI / 2);
    if (selected) drawSelRing(ctx, 0, 0, 28);
    ctx.fillStyle = BG; ctx.fillRect(-10, -18, 20, 36);
    ctx.fillStyle = `rgba(56,189,248,${0.14 + 0.7 * clamp01(chargeFrac)})`;
    ctx.fillRect(-5, -13, 10, 26);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-6, -15); ctx.lineTo(-6, 15); ctx.moveTo(6, -15); ctx.lineTo(6, 15); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#7dd3fc"; ctx.font = "900 11px monospace";
    ctx.textAlign = horiz ? "center" : "left";
    ctx.fillText(fmtVal(cVal, "µF"), horiz ? x : x + 22, horiz ? y - 22 : y + 4);
  }
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function drawInductor(ctx, x, y, lVal, iMa, selected) {
    ctx.save();
    if (selected) drawSelRing(ctx, x, y, 32);
    ctx.fillStyle = BG; ctx.fillRect(x - 28, y - 14, 56, 22);
    ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 2.8;
    if (Math.abs(iMa) > 1) { ctx.shadowColor = "#c084fc"; ctx.shadowBlur = 10; }
    ctx.beginPath();
    for (let i = 0; i < 4; i++) ctx.arc(x - 19 + i * 12.5, y, 6.3, Math.PI, 0, false);
    ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = "#e9d5ff"; ctx.font = "900 11px monospace"; ctx.textAlign = "center";
    ctx.fillText(fmtVal(lVal, "mH"), x, y - 17); ctx.restore();
  }

  function drawDiode(ctx, x, y, ang, isLed, bright, burned, zener = false, litCol = "#4ade80") {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    if (isLed && bright > 0.04) {
      const gr = ctx.createRadialGradient(0, 0, 4, 0, 0, 44);
      gr.addColorStop(0, burned ? "rgba(239,68,68,0.9)" : `rgba(253,224,71,${0.88 * bright})`);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = burned ? "#ef4444" : isLed ? (bright > 0.05 ? "#fde047" : "#334155") : "#0f172a";
    ctx.strokeStyle = burned ? "#fca5a5" : litCol; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-11, -12); ctx.lineTo(11, 0); ctx.lineTo(-11, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, -12); ctx.lineTo(11, 12);
    if (zener) { ctx.moveTo(11, -12); ctx.lineTo(5, -17); ctx.moveTo(11, 12); ctx.lineTo(17, 17); }
    ctx.stroke();
    if (isLed) {
      ctx.strokeStyle = bright > 0.05 ? "#fde047" : "#64748b"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(2, -16); ctx.lineTo(8, -24); ctx.moveTo(10, -13); ctx.lineTo(16, -21); ctx.stroke();
    }
    ctx.restore();
  }

  function drawSwitch(ctx, x, y, on) {
    ctx.save(); ctx.fillStyle = BG; ctx.fillRect(x - 24, y - 14, 48, 28);
    ctx.fillStyle = "#fde047";
    ctx.beginPath(); ctx.arc(x - 16, y, 4, 0, Math.PI * 2); ctx.arc(x + 16, y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = on ? "#4ade80" : "#f87171"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(on ? x + 16 : x + 11, on ? y : y - 16); ctx.stroke();
    ctx.fillStyle = on ? "#4ade80" : "#fca5a5"; ctx.font = "900 10px monospace"; ctx.textAlign = "center";
    ctx.fillText(on ? "ON" : "OFF", x, y + 20); ctx.restore();
  }

  function drawFuse(ctx, x, y, blown) {
    ctx.save();
    ctx.fillStyle = blown ? "#450a0a" : BG;
    ctx.strokeStyle = blown ? "#ef4444" : "#e2e8f0"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(x - 22, y - 10, 44, 20, 8); ctx.fill(); ctx.stroke();
    if (!blown) {
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.quadraticCurveTo(x - 6, y - 6, x, y); ctx.quadraticCurveTo(x + 6, y + 6, x + 16, y); ctx.stroke();
    } else {
      ctx.fillStyle = "#ef4444"; ctx.font = "900 9px monospace"; ctx.textAlign = "center"; ctx.fillText("BLOWN", x, y + 3);
    }
    ctx.fillStyle = "#cbd5e1"; ctx.font = "900 10px monospace"; ctx.textAlign = "center"; ctx.fillText("250mA", x, y - 15);
    ctx.restore();
  }

  function drawGround(ctx, x, y) {
    ctx.save(); ctx.strokeStyle = GND_COL; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x, y + 9);
    ctx.moveTo(x - 12, y + 9); ctx.lineTo(x + 12, y + 9);
    ctx.moveTo(x - 7, y + 15); ctx.lineTo(x + 7, y + 15);
    ctx.moveTo(x - 3, y + 21); ctx.lineTo(x + 3, y + 21);
    ctx.stroke(); ctx.restore();
  }

  function drawDots(ctx, W, H) {
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = DOT;
    for (let x = 20; x < W; x += 26) for (let y = 20; y < H; y += 26) ctx.fillRect(x, y, 2, 2);
  }

  function drawBadge(ctx, x, y, text, col = "#fde047") {
    ctx.save();
    ctx.font = "900 11px monospace";
    const w = Math.max(82, ctx.measureText(text).width + 18);
    ctx.fillStyle = "rgba(5,15,13,0.9)"; ctx.strokeStyle = col; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 13, w, 24, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.textAlign = "center"; ctx.fillText(text, x, y + 3);
    ctx.restore();
  }

  // =========================================================
  // 10 REAL ENGINEERING PRESET CIRCUITS
  // =========================================================
  const PRESETS = [
    { id: "led",     en: "LED Limiter",    ar: "محدّد تيار الليد", isAC: false, v: 9,  r1: 330,  r2: 470,  c: 470,  l: 25, f: 60,  vb: 2.5, beta: 100, diodeDir: 1, swOn: true, fuse: true  },
    { id: "divider", en: "Volt Divider",   ar: "مجزّئ الجهد",      isAC: false, v: 12, r1: 1000, r2: 1000, c: 100,  l: 20, f: 60,  vb: 2.5, beta: 100, diodeDir: 1, swOn: true, fuse: false },
    { id: "rc",      en: "RC Low-Pass",    ar: "مرشّح RC",         isAC: true,  v: 9,  r1: 330,  r2: 1000, c: 470,  l: 20, f: 120, vb: 2.5, beta: 100, diodeDir: 1, swOn: true, fuse: false },
    { id: "rlc",     en: "RLC Resonator",  ar: "رنّان RLC",        isAC: true,  v: 10, r1: 120,  r2: 470,  c: 220,  l: 20, f: 80,  vb: 2.5, beta: 100, diodeDir: 1, swOn: true, fuse: false },
    { id: "bridge",  en: "Bridge Rect",    ar: "مقوّم قنطري",      isAC: true,  v: 12, r1: 470,  r2: 470,  c: 1000, l: 15, f: 50,  vb: 2.5, beta: 100, diodeDir: 1, swOn: true, fuse: true  },
    { id: "npn",     en: "NPN BJT Amp",    ar: "ترانزستور NPN",    isAC: false, v: 12, r1: 1500, r2: 330,  c: 100,  l: 20, f: 60,  vb: 2.0, beta: 100, diodeDir: 1, swOn: true, fuse: false },
    { id: "opamp",   en: "Inv Op-Amp",     ar: "مكبّر Op-Amp",     isAC: true,  v: 3,  r1: 1000, r2: 2200, c: 100,  l: 20, f: 60,  vb: 2.5, beta: 100, diodeDir: 1, swOn: true, fuse: false },
    { id: "zener",   en: "Zener 5.1V",     ar: "منظّم زينر",       isAC: false, v: 12, r1: 220,  r2: 1000, c: 100,  l: 20, f: 60,  vb: 2.5, beta: 100, diodeDir: 1, swOn: true, fuse: false },
    { id: "rect",    en: "Half-Wave",      ar: "مقوّم نصف موجة",   isAC: true,  v: 12, r1: 330,  r2: 1000, c: 1000, l: 15, f: 50,  vb: 2.5, beta: 100, diodeDir: 1, swOn: true, fuse: true  },
    { id: "surge",   en: "Fuse Surge",     ar: "حماية الفيوز",     isAC: false, v: 12, r1: 20,   r2: 470,  c: 100,  l: 10, f: 60,  vb: 2.5, beta: 100, diodeDir: 1, swOn: true, fuse: true  },
  ];

  // =========================================================
  // 7 ADVANCED SPEC PUZZLES
  // =========================================================
  const PUZZLES = [
    { preset: "led",     title: { en: "1 · LED Current Bias (18–23 mA)", ar: "1 · انحياز الليد (18–23mA)" }, spec: { en: "Tune R1 at 9V so LED current stays between 18 and 23 mA.", ar: "اضبط R1 عند 9V ليكون التيار بين 18 و23 ملي أمبير." }, check: (s) => !s.blown && !s.burned && s.iMa >= 18 && s.iMa <= 23 },
    { preset: "divider", title: { en: "2 · 5.0V Precision Divider", ar: "2 · مجزّئ جهد 5.0V" }, spec: { en: "Tune R1 & R2 from 12V so Vout lands in 4.8 V – 5.2 V.", ar: "اضبط R1 وR2 من 12V ليصبح Vout بين 4.8V و5.2V." }, check: (s) => s.vOut >= 4.8 && s.vOut <= 5.2 },
    { preset: "rc",      title: { en: "3 · RC Cutoff τ (120–180 ms)", ar: "3 · ثابت الزمن RC (120–180ms)" }, spec: { en: "Adjust R1 & C until τ = R1·C hits 120 ms – 180 ms.", ar: "اضبط R1 وC ليصبح τ بين 120 و180 ملّي ثانية." }, check: (s) => s.tauMs >= 120 && s.tauMs <= 180 },
    { preset: "rlc",     title: { en: "4 · RLC Resonance (70–90 Hz)", ar: "4 · رنين RLC (70–90Hz)" }, spec: { en: "Tune L & C so f0 = 1/(2π√LC) locks between 70 and 90 Hz.", ar: "اضبط L وC ليكون الرنين بين 70 و90 هرتز." }, check: (s) => s.f0 >= 70 && s.f0 <= 90 },
    { preset: "npn",     title: { en: "5 · Saturate the NPN Switch!", ar: "5 · إشباع ترانزستور NPN" }, spec: { en: "Drive Vb, Rb, or β until the BJT enters SATURATION cleanly (Vce ≈ 0.2V)!", ar: "اضبط Vb أو Rb أو β حتى يصل الترانزستور لحالة الإشباع SATURATION!" }, check: (s) => s.bjtMode === "SAT" },
    { preset: "opamp",   title: { en: "6 · Op-Amp Gain = −3.0 (±0.3)", ar: "6 · مكاسب Op-Amp = −3.0" }, spec: { en: "Tune Rin (R1) & Rf (R2) for Gain = −Rf/Rin between −2.7 and −3.3 without clipping!", ar: "اضبط R1 وR2 ليكون الكسب بين −2.7 و−3.3 بدون تشوّه Clipping!" }, check: (s) => !s.clipped && s.gain >= 2.7 && s.gain <= 3.3 },
    { preset: "zener",   title: { en: "7 · Safe Zener 5.1V Clamp", ar: "7 · تنظيم زينر آمن 5.1V" }, spec: { en: "Keep Vout regulated at 5.1V with Zener power Pz under 400 mW!", ar: "حافظ على تنظيم 5.1V مع قدرة أقل من 400mW!" }, check: (s) => s.zReg && s.pMw > 10 && s.pMw < 400 },
  ];

  const FAULTS = [
    { id: "blown", desc: { en: "LED is dark — find & replace the blown protection device!", ar: "الليد مطفأ — أصلح عنصر الحماية المحترق!" }, fixPart: "fuse" },
    { id: "rev",   desc: { en: "0.0 mA with Switch ON — check diode polarity!", ar: "التيار صفر والمفتاح مغلق — افحص قطبية الدايود!" }, fixPart: "diode" },
    { id: "sw",    desc: { en: "Everything reads fine but zero current flows!", ar: "كل القيم سليمة لكن التيار صفر!" }, fixPart: "sw" },
    { id: "overr", desc: { en: "Thermal overload (>40 mA)! Fix the limiting resistor!", ar: "تيار زائد يحرق الليد! ارفع المقاومة!" }, fixPart: "r1" },
  ];

  const EIA = [
    { name: "BLK", hex: "#111827", d: 0 }, { name: "BRN", hex: "#78350f", d: 1 },
    { name: "RED", hex: "#dc2626", d: 2 }, { name: "ORG", hex: "#ea580c", d: 3 },
    { name: "YEL", hex: "#eab308", d: 4 }, { name: "GRN", hex: "#16a34a", d: 5 },
    { name: "BLU", hex: "#2563eb", d: 6 }, { name: "VIO", hex: "#7c3aed", d: 7 },
    { name: "GRY", hex: "#64748b", d: 8 }, { name: "WHT", hex: "#f8fafc", d: 9 },
  ];
  const RES_4 = [
    { oh: 100, b: [1, 0, 1] }, { oh: 220, b: [2, 2, 1] }, { oh: 330, b: [3, 3, 1] },
    { oh: 470, b: [4, 7, 1] }, { oh: 1000, b: [1, 0, 2] }, { oh: 2200, b: [2, 2, 2] },
    { oh: 4700, b: [4, 7, 2] }, { oh: 10000, b: [1, 0, 3] }, { oh: 47000, b: [4, 7, 3] },
    { oh: 100000, b: [1, 0, 4] },
  ];
  const RES_5 = [
    { oh: 100, b: [1, 0, 0, 0] }, { oh: 220, b: [2, 2, 0, 0] }, { oh: 332, b: [3, 3, 2, 0] },
    { oh: 475, b: [4, 7, 5, 0] }, { oh: 1000, b: [1, 0, 0, 1] }, { oh: 2490, b: [2, 4, 9, 1] },
    { oh: 4700, b: [4, 7, 0, 1] }, { oh: 10000, b: [1, 0, 0, 2] }, { oh: 49900, b: [4, 9, 9, 2] },
  ];

  const LOGIC_LEVELS = [
    { gate: "AND",       a: 0, b: 0, target: "1",   en: "AND = 1 (both HIGH)", ar: "اجعل خرج AND = 1" },
    { gate: "OR",        a: 0, b: 0, target: "1",   en: "OR = 1 (any HIGH)", ar: "اجعل خرج OR = 1" },
    { gate: "NAND",      a: 1, b: 1, target: "1",   en: "NAND = 1 (not both HIGH)", ar: "اجعل خرج NAND = 1" },
    { gate: "XOR",       a: 1, b: 1, target: "1",   en: "XOR = 1 (different inputs)", ar: "اجعل خرج XOR = 1" },
    { gate: "NOR",       a: 1, b: 0, target: "1",   en: "NOR = 1 (both LOW)", ar: "اجعل خرج NOR = 1" },
    { gate: "HALF-ADD",  a: 0, b: 0, target: "C=1", en: "Half Adder: trigger Carry = 1 (1+1 = 10₂)!", ar: "نصف الجامع: فعّل الحمل Carry = 1!" },
    { gate: "SR-LATCH",  a: 0, b: 0, target: "SET", en: "SR Latch: assert S=1, R=0 to SET Q = 1!", ar: "قلاب SR: فعّل S=1 و R=0 لضبط Q = 1!" },
  ];

  function evalLogic(lv, a, b) {
    if (lv.gate === "AND") return { out: a & b, txt: `OUT=${a & b}`, win: (a & b) === 1 };
    if (lv.gate === "OR") return { out: a | b, txt: `OUT=${a | b}`, win: (a | b) === 1 };
    if (lv.gate === "NAND") return { out: (a & b) ? 0 : 1, txt: `OUT=${(a & b) ? 0 : 1}`, win: (a & b) === 0 };
    if (lv.gate === "NOR") return { out: (a | b) ? 0 : 1, txt: `OUT=${(a | b) ? 0 : 1}`, win: (a | b) === 0 };
    if (lv.gate === "XOR") return { out: a ^ b, txt: `OUT=${a ^ b}`, win: (a ^ b) === 1 };
    if (lv.gate === "HALF-ADD") return { out: a & b, txt: `SUM=${a ^ b} · CARRY=${a & b}`, win: (a & b) === 1 };
    // SR-LATCH
    if (a === 1 && b === 1) return { out: 0, txt: "INVALID (S=R=1!)", win: false };
    return { out: a === 1 ? 1 : 0, txt: `Q=${a === 1 ? 1 : 0} · Q̄=${a === 1 ? 0 : 1}`, win: a === 1 && b === 0 };
  }

  // =========================================================
  // MAIN MOUNT
  // =========================================================
  function mountCircuitLab(box, g, h) {
    const { tr, esc, clamp, sfx, headHtml, onClean, runCleanups, setBest, getBest } = h;
    const L = () => (typeof h.getLang === "function" ? h.getLang() : "en");

    let mode = "bench"; // bench | puzzle | fault | color | logic
    let presetId = "led";
    let puzzleIdx = 0;
    let faultIdx = 0;
    let logicIdx = 0;

    let p = { ...PRESETS[0] };
    let blown = false;
    let selParam = "r1";
    let running = true;
    let timebase = 1; // 1x | 2x | 0.5x
    let phase = 0;
    let scopeHist = [];
    let puzzlePassed = false;
    let faultFixed = false;
    let faultScore = 0;

    // Color Rush
    let band5 = false;
    let crScore = 0, crTime = 60, crStreak = 0, crQ = RES_4[2], crOpts = [], crMsg = "", crTimer = 0, crActive = false;
    // Logic
    let lgA = 0, lgB = 0, lgWin = false;
    let raf = 0;

    function loadPreset(id) {
      const found = PRESETS.find((x) => x.id === id) || PRESETS[0];
      presetId = found.id;
      p = { ...found };
      blown = found.id === "surge";
      scopeHist = [];
      puzzlePassed = false;
      selParam = found.id === "npn" ? "vb" : found.id === "opamp" ? "r2" : found.id === "rlc" ? "l" : found.id === "rc" ? "c" : "r1";
    }

    function loadFault(idx) {
      faultIdx = idx % FAULTS.length;
      const fl = FAULTS[faultIdx];
      p = { ...PRESETS[0], v: 9, r1: 330, swOn: true, diodeDir: 1, fuse: true };
      blown = false; faultFixed = false;
      if (fl.id === "blown") blown = true;
      if (fl.id === "rev") p.diodeDir = -1;
      if (fl.id === "sw") p.swOn = false;
      if (fl.id === "overr") p.r1 = 40;
      scopeHist = [];
    }

    function loadLogic(idx) {
      logicIdx = idx % LOGIC_LEVELS.length;
      const lv = LOGIC_LEVELS[logicIdx];
      lgA = lv.a; lgB = lv.b; lgWin = false;
    }

    function nextColorQ() {
      const pool = band5 ? RES_5 : RES_4;
      crQ = pool[Math.floor(Math.random() * pool.length)];
      const wrongs = pool.filter((x) => x.oh !== crQ.oh).sort(() => Math.random() - 0.5).slice(0, 3);
      crOpts = [crQ, ...wrongs].sort(() => Math.random() - 0.5);
    }

    function calcState() {
      const acWave = p.isAC ? Math.sin(phase * 1.7 * (p.f / 60)) : 1;
      const vSrc = p.isAC ? p.v * acWave : p.v;
      const r1 = Math.max(10, p.r1);
      const r2 = Math.max(50, p.r2);
      const id = mode === "fault" ? "led" : presetId;

      let iMa = 0, vOut = 0, burned = false, zImp = r1, degPhi = 0, pMw = 0;
      let bjtMode = "OFF", ibUa = 0, vce = p.v, gain = 1, clipped = false, zReg = false, vRipple = 0;

      if (!p.swOn || blown) {
        iMa = 0; vOut = 0;
      } else if (id === "divider") {
        zImp = r1 + r2;
        iMa = (vSrc / zImp) * 1000;
        vOut = vSrc * (r2 / zImp);
        pMw = vSrc * iMa;
      } else if (id === "rc") {
        const w = 2 * Math.PI * p.f;
        const xc = 1 / Math.max(0.0001, w * (p.c / 1e6));
        zImp = Math.hypot(r1, xc);
        degPhi = -Math.atan2(xc, r1) * (180 / Math.PI);
        iMa = (vSrc / zImp) * 1000;
        vOut = (p.v * Math.sin(phase * 1.7 * (p.f / 60) + (degPhi * Math.PI) / 180)) * (xc / zImp);
        pMw = Math.abs(vSrc * iMa);
      } else if (id === "rlc") {
        const w = 2 * Math.PI * p.f;
        const xl = w * (p.l / 1000);
        const xc = 1 / Math.max(0.0001, w * (p.c / 1e6));
        zImp = Math.hypot(r1, xl - xc);
        degPhi = Math.atan2(xl - xc, r1) * (180 / Math.PI);
        iMa = (vSrc / Math.max(10, zImp)) * 1000;
        vOut = vSrc * (r1 / Math.max(10, zImp));
        pMw = Math.abs(vSrc * iMa);
      } else if (id === "bridge") {
        const peakOut = Math.max(0, p.v - 1.4);
        const iLoad = (peakOut / r1) * 1000;
        vRipple = Math.min(peakOut, (iLoad / 1000) / Math.max(0.0001, 2 * p.f * (p.c / 1e6)));
        vOut = Math.max(0, peakOut - (vRipple * 0.5) * (0.5 - 0.5 * Math.cos(phase * 3.4 * (p.f / 60))));
        iMa = (Math.max(0, Math.abs(vSrc) - 1.4) / r1) * 1000 * Math.sign(acWave || 1);
        zImp = r1; pMw = vOut * Math.abs(iMa);
      } else if (id === "npn") {
        if (p.vb < 0.7) { bjtMode = "CUTOFF"; ibUa = 0; iMa = 0; vce = p.v; vOut = p.v; }
        else {
          const ib = (p.vb - 0.7) / r1;
          ibUa = ib * 1e6;
          const icSat = (p.v - 0.2) / r2;
          const icRaw = p.beta * ib;
          if (icRaw >= icSat) { bjtMode = "SAT"; iMa = icSat * 1000; vce = 0.2; }
          else { bjtMode = "ACTIVE"; iMa = icRaw * 1000; vce = Math.max(0.2, p.v - icRaw * r2); }
          vOut = vce; pMw = vce * iMa;
        }
        zImp = r2;
      } else if (id === "opamp") {
        gain = r2 / r1;
        const vIdeal = -gain * vSrc;
        clipped = Math.abs(vIdeal) > 12;
        vOut = clamp(vIdeal, -12, 12);
        iMa = (Math.abs(vSrc) / r1) * 1000 * Math.sign(vSrc || 1);
        zImp = r1; pMw = Math.abs(vOut * iMa);
      } else if (id === "zener") {
        const vTh = p.v * (r2 / (r1 + r2));
        if (vTh > 5.1) {
          zReg = true; vOut = 5.1;
          const iTot = (p.v - 5.1) / r1;
          const iLoad = 5.1 / r2;
          const iz = Math.max(0, iTot - iLoad);
          iMa = iTot * 1000;
          pMw = 5.1 * iz * 1000; // Zener power!
          if (pMw > 500) burned = true;
        } else {
          zReg = false; vOut = vTh; iMa = (p.v / (r1 + r2)) * 1000; pMw = 0;
        }
        zImp = r1;
      } else if (id === "rect") {
        if (acWave < 0 || p.diodeDir < 0) { iMa = 0; vOut = p.v * 0.65 * (p.c / 1000); }
        else { iMa = (Math.max(0, vSrc - 0.7) / r1) * 1000; vOut = Math.max(0, vSrc - 0.7); }
        zImp = r1; pMw = Math.abs(vOut * iMa);
      } else {
        // LED Limiter / Fuse Surge / Fault Hunt
        if (p.diodeDir < 0) { iMa = 0; vOut = 0; }
        else {
          const vNet = Math.max(0, Math.abs(vSrc) - 2.0);
          iMa = (vNet / r1) * 1000;
          vOut = 2.0;
          if (iMa > 250 && p.fuse) { blown = true; iMa = 0; sfx.lose(); }
          if (iMa > 36) burned = true;
          pMw = vOut * iMa;
        }
        zImp = r1;
      }

      const tauMs = Math.round(r1 * (p.c / 1000));
      const f0 = Math.round(1 / (2 * Math.PI * Math.sqrt((p.l / 1000) * (p.c / 1e6))));
      const fc = Math.round(1 / (2 * Math.PI * r1 * (p.c / 1e6)));
      const iRms = p.isAC ? Math.abs(iMa) * 0.707 : Math.abs(iMa);
      return { vSrc, iMa, iRms, vOut, burned, blown, tauMs, f0, fc, zImp, degPhi, pMw, bjtMode, ibUa, vce, gain, clipped, zReg, vRipple, acWave };
    }

    function getKnobMeta() {
      if (selParam === "v") return { min: 0.5, max: 24, step: 0.5, val: p.v, unit: "V", label: presetId === "opamp" ? "Vin Peak" : "Source V" };
      if (selParam === "r1") return { min: 20, max: 3300, step: 10, val: p.r1, unit: "Ω", label: presetId === "npn" ? "Rb Base Ω" : presetId === "opamp" ? "Rin Ω" : "R1 Ω" };
      if (selParam === "r2") return { min: 100, max: 4700, step: 50, val: p.r2, unit: "Ω", label: presetId === "npn" ? "Rc Load Ω" : presetId === "opamp" ? "Rf Gain Ω" : "R2 Load Ω" };
      if (selParam === "c") return { min: 20, max: 1000, step: 10, val: p.c, unit: "µF", label: "Cap C µF" };
      if (selParam === "l") return { min: 5, max: 120, step: 1, val: p.l, unit: "mH", label: "Inductor L" };
      if (selParam === "vb") return { min: 0, max: 5, step: 0.1, val: p.vb, unit: "V", label: "Base Vb" };
      if (selParam === "beta") return { min: 20, max: 250, step: 5, val: p.beta, unit: "β", label: "BJT Gain β" };
      return { min: 10, max: 300, step: 5, val: p.f, unit: "Hz", label: "AC Freq Hz" };
    }

    // =========================================================
    // LIVE OSCILLOSCOPE + BODE PLOT + PHASOR TRIANGLE
    // =========================================================
    function drawScope() {
      const cvs = box.querySelector("#ecScope");
      if (!cvs) return;
      const ctx = cvs.getContext("2d");
      const W = cvs.width, H = cvs.height;
      ctx.fillStyle = "#030908"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(94,234,212,0.12)"; ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      if (scopeHist.length < 2) return;
      const plot = (k, scale, col) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2.3; ctx.shadowColor = col; ctx.shadowBlur = 5; ctx.beginPath();
        scopeHist.forEach((pt, idx) => {
          const x = (idx / 130) * W;
          const y = H / 2 - clamp(pt[k] / scale, -0.92, 0.92) * (H / 2 - 8);
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke(); ctx.shadowBlur = 0;
      };
      const vScale = presetId === "opamp" ? 14 : Math.max(12, p.v);
      plot("v", vScale, "#38bdf8");
      plot("vo", vScale, "#fde047");
      plot("i", 45, "#4ade80");
    }

    function drawBodeOrPhasor(s) {
      const cvs = box.querySelector("#ecAuxPlot");
      if (!cvs) return;
      const ctx = cvs.getContext("2d");
      const W = cvs.width, H = cvs.height;
      ctx.fillStyle = "#030908"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(94,234,212,0.12)"; ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      if (presetId === "rlc" || presetId === "rc") {
        // Live Bode Magnitude Curve (10Hz → 300Hz)
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.4; ctx.beginPath();
        for (let f = 10; f <= 300; f += 4) {
          const w = 2 * Math.PI * f;
          const xc = 1 / Math.max(0.0001, w * (p.c / 1e6));
          let mag = 1;
          if (presetId === "rc") mag = xc / Math.hypot(p.r1, xc);
          else { const xl = w * (p.l / 1000); mag = p.r1 / Math.hypot(p.r1, xl - xc); }
          const db = clamp(20 * Math.log10(Math.max(0.01, mag)), -26, 2);
          const x = ((f - 10) / 290) * (W - 18) + 9;
          const y = 14 + ((-db) / 28) * (H - 28);
          if (f === 10) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        // Current operating point marker
        const wCur = 2 * Math.PI * p.f;
        const xcCur = 1 / Math.max(0.0001, wCur * (p.c / 1e6));
        const magCur = presetId === "rc" ? xcCur / Math.hypot(p.r1, xcCur) : p.r1 / Math.hypot(p.r1, wCur * (p.l / 1000) - xcCur);
        const dbCur = clamp(20 * Math.log10(Math.max(0.01, magCur)), -26, 2);
        const mx = ((clamp(p.f, 10, 300) - 10) / 290) * (W - 18) + 9;
        const my = 14 + ((-dbCur) / 28) * (H - 28);
        ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(mx, my, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde047"; ctx.font = "900 10px monospace"; ctx.textAlign = "left";
        ctx.fillText(`BODE dB @ ${p.f}Hz (${dbCur.toFixed(1)}dB)`, 8, 12);
      } else {
        // Live Vector / Phasor Summary
        const cx = W / 2, cy = H / 2 + 6;
        ctx.strokeStyle = "rgba(94,234,212,0.28)"; ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.stroke();
        const ang = (s.degPhi * Math.PI) / 180;
        ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 36, cy); ctx.stroke();
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang + phase * (p.isAC ? 1 : 0)) * 36, cy + Math.sin(ang + phase * (p.isAC ? 1 : 0)) * 36); ctx.stroke();
        ctx.fillStyle = "#5eead4"; ctx.font = "900 10px monospace"; ctx.textAlign = "center";
        ctx.fillText(`|Z|=${Math.round(s.zImp)}Ω  φ=${Math.round(s.degPhi)}°  P=${Math.round(s.pMw)}mW`, cx, 13);
      }
    }

    // =========================================================
    // MAIN SCHEMATIC RENDERER (All 10 Real Circuits!)
    // =========================================================
    function drawSchematicCanvas(cvs) {
      const ctx = cvs.getContext("2d");
      const W = cvs.width, H = cvs.height;
      drawDots(ctx, W, H);
      const s = calcState();
      if (running) phase += 0.08 * timebase;
      const dir = s.iMa >= 0 ? 1 : -1;
      const id = mode === "fault" ? "led" : presetId;

      if (mode === "bench" || mode === "puzzle" || mode === "fault") {
        const X0 = 104, X1 = 264, X2 = 424, X3 = 560, YT = 68, YB = 248;

        if (id === "bridge") {
          // True 4-Diode Full-Wave Bridge Rectifier Schematic!
          const BX = 285, BY = 158, R = 64;
          drawWire(ctx, 100, BY - 46, 100, BY + 46, s.vSrc, s.iMa, phase, dir);
          drawWire(ctx, 100, BY - 46, BX, BY - R, s.vSrc, s.iMa, phase, dir);
          drawWire(ctx, 100, BY + 46, BX, BY + R, -s.vSrc, s.iMa, phase, -dir);
          drawSource(ctx, 100, BY, p.v, true, selParam === "v");
          // Bridge legs
          const pos = s.acWave >= 0;
          drawWire(ctx, BX - R, BY, BX, BY - R, pos ? s.vSrc : 0, pos ? s.iMa : 0, phase);
          drawWire(ctx, BX, BY - R, BX + R, BY, pos ? s.vOut : 0, pos ? s.iMa : 0, phase);
          drawWire(ctx, BX - R, BY, BX, BY + R, !pos ? -s.vSrc : 0, !pos ? -s.iMa : 0, phase);
          drawWire(ctx, BX, BY + R, BX + R, BY, !pos ? s.vOut : 0, !pos ? -s.iMa : 0, phase);
          drawDiode(ctx, BX - R / 2, BY - R / 2, -Math.PI / 4, false, 0, false, false, pos ? "#4ade80" : "#475569");
          drawDiode(ctx, BX + R / 2, BY - R / 2, Math.PI / 4, false, 0, false, false, pos ? "#4ade80" : "#475569");
          drawDiode(ctx, BX - R / 2, BY + R / 2, Math.PI / 4, false, 0, false, false, !pos ? "#38bdf8" : "#475569");
          drawDiode(ctx, BX + R / 2, BY + R / 2, -Math.PI / 4, false, 0, false, false, !pos ? "#38bdf8" : "#475569");
          // Output cap & load resistor
          drawWire(ctx, BX + R, BY - 0, 560, 74, s.vOut, s.iMa, phase);
          drawWire(ctx, 560, 74, 560, 240, s.vOut, s.iMa, phase);
          drawWire(ctx, 560, 240, BX, BY + R, 0, s.iMa, phase);
          drawCap(ctx, 455, 158, p.c, 0.85, selParam === "c", false);
          drawWire(ctx, 455, 92, 455, 224, s.vOut, s.iMa * 0.4, phase);
          drawResistor(ctx, 560, 158, p.r1, `RL ${fmtVal(p.r1, "Ω")}`, selParam === "r1", false, false);
          drawBadge(ctx, 460, 40, `Vripple ${s.vRipple.toFixed(2)} V`, "#38bdf8");
        } else if (id === "npn") {
          // NPN BJT Common-Emitter Stage!
          const TX = 370, TY = 160;
          drawWire(ctx, 130, TY, TX - 26, TY, p.vb, s.ibUa / 1000, phase);
          drawResistor(ctx, 230, TY, p.r1, `Rb ${fmtVal(p.r1, "Ω")}`, selParam === "r1", false, true);
          drawBadge(ctx, 130, TY - 28, `Vb ${p.vb.toFixed(1)}V`, "#38bdf8");
          drawWire(ctx, TX, 50, TX, TY - 26, p.v, s.iMa, phase);
          drawResistor(ctx, TX, 95, p.r2, `Rc ${fmtVal(p.r2, "Ω")}`, selParam === "r2", false, false);
          drawWire(ctx, TX, TY + 26, TX, 250, 0, s.iMa, phase);
          drawGround(ctx, TX, 250);
          // Transistor Symbol
          ctx.save();
          ctx.fillStyle = BG; ctx.strokeStyle = s.bjtMode === "SAT" ? "#4ade80" : s.bjtMode === "ACTIVE" ? "#fde047" : "#64748b";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(TX, TY, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(TX - 10, TY - 14); ctx.lineTo(TX - 10, TY + 14);
          ctx.moveTo(TX - 26, TY); ctx.lineTo(TX - 10, TY);
          ctx.moveTo(TX - 10, TY - 7); ctx.lineTo(TX + 12, TY - 22);
          ctx.moveTo(TX - 10, TY + 7); ctx.lineTo(TX + 12, TY + 22);
          ctx.stroke(); ctx.restore();
          drawBadge(ctx, 515, 72, `${s.bjtMode}`, s.bjtMode === "SAT" ? "#4ade80" : s.bjtMode === "ACTIVE" ? "#fde047" : "#fb7185");
          drawBadge(ctx, 515, 112, `Ib ${Math.round(s.ibUa)} µA`, "#38bdf8");
          drawBadge(ctx, 515, 152, `Ic ${s.iMa.toFixed(1)} mA`, "#4ade80");
          drawBadge(ctx, 515, 192, `Vce ${s.vce.toFixed(2)} V`, "#fde047");
        } else if (id === "opamp") {
          // Inverting Op-Amp with ±12V Rails & Live Clipping!
          const OX = 345, OY = 165;
          drawWire(ctx, 90, OY - 20, OX - 48, OY - 20, s.vSrc, s.iMa, phase, dir);
          drawResistor(ctx, 185, OY - 20, p.r1, `Rin ${fmtVal(p.r1, "Ω")}`, selParam === "r1", false, true);
          // Feedback loop Rf
          drawWire(ctx, OX - 70, OY - 20, OX - 70, 74, 0, s.iMa, phase);
          drawWire(ctx, OX - 70, 74, OX + 92, 74, s.vOut, s.iMa, phase);
          drawWire(ctx, OX + 92, 74, OX + 92, OY, s.vOut, s.iMa, phase);
          drawResistor(ctx, OX + 12, 74, p.r2, `Rf ${fmtVal(p.r2, "Ω")}`, selParam === "r2", false, true);
          // + Input Grounded
          drawWire(ctx, OX - 48, OY + 22, OX - 90, OY + 22, 0, 0, phase);
          drawGround(ctx, OX - 90, OY + 22);
          // Output wire
          drawWire(ctx, OX + 48, OY, 575, OY, s.vOut, s.iMa, phase, dir);
          // Op-Amp Triangle
          ctx.save(); ctx.fillStyle = "#0b2c26"; ctx.strokeStyle = s.clipped ? "#ef4444" : "#5eead4"; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(OX - 48, OY - 50); ctx.lineTo(OX - 48, OY + 50); ctx.lineTo(OX + 48, OY); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fde047"; ctx.font = "900 18px monospace"; ctx.textAlign = "left";
          ctx.fillText("−", OX - 38, OY - 15); ctx.fillText("+", OX - 38, OY + 28); ctx.restore();
          drawBadge(ctx, 540, 68, `Av = −${s.gain.toFixed(1)}`, "#fde047");
          drawBadge(ctx, 540, 108, s.clipped ? "CLIPPED ±12V!" : `Vout ${s.vOut.toFixed(1)}V`, s.clipped ? "#ef4444" : "#4ade80");
        } else {
          // Standard Loop (LED, Divider, RC, RLC, Rect, Zener, Surge, Fault Hunt)
          drawWire(ctx, X0, YT, X1, YT, s.vSrc, s.iMa, phase, dir);
          drawWire(ctx, X1, YT, X2, YT, s.vSrc * 0.85, s.iMa, phase, dir);
          drawWire(ctx, X2, YT, X3, YT, s.vOut, s.iMa, phase, dir);
          drawWire(ctx, X3, YB, X0, YB, 0, s.iMa, phase, dir);
          drawWire(ctx, X0, YB, X0, YT, s.vSrc, s.iMa, phase, dir);
          drawWire(ctx, X3, YT, X3, YB, s.vOut, s.iMa, phase, dir);
          drawGround(ctx, X0, YB);
          drawSource(ctx, X0, (YT + YB) / 2, p.v, p.isAC, selParam === "v");
          if (id === "rlc") drawInductor(ctx, X1 - 80, YT, p.l, s.iMa, selParam === "l");
          else drawSwitch(ctx, X1 - 80, YT, p.swOn);
          drawResistor(ctx, X1 + 80, YT, p.r1, `R1 ${fmtVal(p.r1, "Ω")}`, selParam === "r1", s.burned, true);
          if (mode === "fault" || (p.fuse && (id === "led" || id === "surge" || id === "rect"))) drawFuse(ctx, X2 + 65, YT, blown);
          if (id === "divider") drawResistor(ctx, X3, (YT + YB) / 2, p.r2, `R2 ${fmtVal(p.r2, "Ω")}`, selParam === "r2", false, false);
          else if (id === "rc" || id === "rlc") drawCap(ctx, X3, (YT + YB) / 2, p.c, 0.5 + 0.45 * Math.sin(phase * 1.4), selParam === "c", false);
          else if (id === "zener") {
            drawDiode(ctx, X2 + 55, (YT + YB) / 2, -Math.PI / 2, false, 0, s.burned, true, s.zReg ? "#4ade80" : "#64748b");
            drawWire(ctx, X2 + 55, YT, X2 + 55, YB, s.vOut, s.zReg ? s.iMa * 0.5 : 0, phase);
            drawResistor(ctx, X3, (YT + YB) / 2, p.r2, `RL ${fmtVal(p.r2, "Ω")}`, selParam === "r2", false, false);
            drawBadge(ctx, X2 + 55, YT - 26, s.zReg ? "CLAMP 5.1V" : "BELOW Vz", s.zReg ? "#4ade80" : "#94a3b8");
          } else {
            drawDiode(ctx, X3, (YT + YB) / 2, p.diodeDir > 0 ? Math.PI / 2 : -Math.PI / 2, true, clamp(Math.abs(s.iMa) / 20, 0, 1), s.burned);
          }
          if (mode === "fault") drawDiode(ctx, X1 + 80, YB, p.diodeDir > 0 ? 0 : Math.PI, false, 0, false, false, "#38bdf8");
          drawBadge(ctx, X3, YT - 28, `Vout ${s.vOut.toFixed(2)}V`, "#fde047");
        }

        if (running) { scopeHist.push({ v: s.vSrc, vo: s.vOut, i: s.iMa }); if (scopeHist.length > 130) scopeHist.shift(); }
        drawScope(); drawBodeOrPhasor(s);

        const set = (id, v) => { const el = box.querySelector("#" + id); if (el && el.textContent !== v) el.textContent = v; };
        set("ecI", `${s.iMa.toFixed(1)} mA`);
        set("ecV", `${s.vOut.toFixed(2)} V`);
        set("ecT", id === "npn" ? `${Math.round(s.ibUa)} µA` : id === "opamp" ? `−${s.gain.toFixed(1)}×` : `${s.tauMs} ms`);
        set("ecF0", id === "zener" ? `${Math.round(s.pMw)} mW` : `${id === "rc" ? s.fc : s.f0} Hz`);

        if (mode === "puzzle" && !puzzlePassed && PUZZLES[puzzleIdx].check(s)) {
          puzzlePassed = true; setBest("ee_puzzles_done", getBest("ee_puzzles_done") + 1); sfx.win();
          const st = box.querySelector("#ecPzStatus");
          if (st) st.innerHTML = `<div class="pro-msg is-good">✅ ${esc(tr("SPEC LOCKED! Real physics target achieved!", "تم تحقيق المواصفات الهندسية بدقة!"))}</div>`;
        }
      } else if (mode === "color") {
        const cx = W / 2, cy = H / 2 - 6;
        drawWire(ctx, cx - 230, cy, cx - 115, cy, 5, 10, phase);
        drawWire(ctx, cx + 115, cy, cx + 230, cy, 2, 10, phase);
        ctx.fillStyle = band5 ? "#60a5fa" : "#e6cfa3"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(cx - 118, cy - 42, 236, 84, 24); ctx.fill(); ctx.stroke();
        const pos = band5 ? [-82, -42, -2, 38, 82] : [-70, -22, 26, 72];
        const cols = [...crQ.b.map((bi) => EIA[bi].hex), band5 ? "#78350f" : "#eab308"];
        pos.forEach((ox, i) => { ctx.fillStyle = cols[i]; ctx.fillRect(cx + ox - 9, cy - 41, 18, 82); });
        ctx.fillStyle = "#5eead4"; ctx.font = "900 12px monospace"; ctx.textAlign = "center";
        ctx.fillText(band5 ? "EIA 5-BAND PRECISION (±1% BROWN)" : "EIA 4-BAND STANDARD (±5% GOLD)", cx, cy + 72);
      } else if (mode === "logic") {
        const lv = LOGIC_LEVELS[logicIdx];
        const ev = evalLogic(lv, lgA, lgB);
        drawWire(ctx, 130, 106, 285, 106, lgA ? 5 : 0, lgA ? 18 : 0, phase);
        drawWire(ctx, 130, 204, 285, 204, lgB ? 5 : 0, lgB ? 18 : 0, phase);
        drawWire(ctx, 435, 155, 575, 155, ev.out ? 5 : 0, ev.out ? 22 : 0, phase);
        [[110, 106, lgA, lv.gate === "SR-LATCH" ? "S" : "A"], [110, 204, lgB, lv.gate === "SR-LATCH" ? "R" : "B"]].forEach(([x, y, val, nm]) => {
          ctx.fillStyle = val ? "#16a34a" : "#1e293b"; ctx.strokeStyle = val ? "#fde047" : "#64748b"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(x - 36, y - 22, 72, 44, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.font = "900 16px monospace"; ctx.textAlign = "center"; ctx.fillText(`${nm}=${val}`, x, y + 6);
        });
        ctx.fillStyle = "#0b2c26"; ctx.strokeStyle = "#5eead4"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(285, 88, 150, 134, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fde047"; ctx.font = "900 20px monospace"; ctx.textAlign = "center"; ctx.fillText(lv.gate, 360, 162);
        drawDiode(ctx, 600, 155, 0, true, ev.out ? 1 : 0, false);
        drawBadge(ctx, 565, 212, ev.txt, ev.win ? "#4ade80" : "#94a3b8");
      }
    }

    function render() {
      const lang = L();
      const modes = [
        ["bench",  "⚡", "Live Bench",  "المختبر الحي"],
        ["puzzle", "🎯", "7 Puzzles",   "7 ألغاز"],
        ["fault",  "🔧", "Fault Hunt",  "صيد الأعطال"],
        ["color",  "🎨", "Color Rush",  "ألوان المقاومات"],
        ["logic",  "🔀", "Logic Lab",   "البوابات"],
      ].map(([id, ic, en, ar]) => `<button type="button" class="ec-tab ${mode === id ? "is-active" : ""}" data-ec-mode="${id}">${ic} ${esc(tr(en, ar))}</button>`).join("");

      const km = getKnobMeta();
      const deg = -135 + (((km.val - km.min) / (km.max - km.min)) * 270);
      const id = mode === "fault" ? "led" : presetId;

      let subUi = "";
      if (mode === "bench" || mode === "puzzle") {
        const presetBar = mode === "bench"
          ? `<div class="ec-presets">${PRESETS.map((pr) => `<button type="button" class="ee-pill ${presetId === pr.id ? "is-active" : ""}" data-ec-pre="${pr.id}">${esc(pr[lang])}</button>`).join("")}</div>`
          : `<div class="ee-spec-box"><strong>${esc(PUZZLES[puzzleIdx].title[lang])}</strong><p>${esc(PUZZLES[puzzleIdx].spec[lang])}</p></div><div id="ecPzStatus"></div>`;

        subUi = `
          ${presetBar}
          <div class="ec-metrics" dir="ltr">
            <div class="ee-dmm"><span>I_LOOP</span><strong id="ecI">0.0 mA</strong></div>
            <div class="ee-dmm"><span>V_OUT</span><strong id="ecV">0.00 V</strong></div>
            <div class="ee-dmm"><span>${id === "npn" ? "I_BASE" : id === "opamp" ? "GAIN" : "τ = RC"}</span><strong id="ecT">0</strong></div>
            <div class="ee-dmm"><span>${id === "zener" ? "P_ZENER" : id === "rc" ? "f_c (-3dB)" : "f₀ (RLC)"}</span><strong id="ecF0">0</strong></div>
          </div>
          <div class="ec-plots-2">
            <div class="ec-scope-box">
              <div class="ee-scope-hdr" dir="ltr"><span>OSCILLOSCOPE</span><span style="color:#38bdf8">■ Vsrc</span><span style="color:#fde047">■ Vout</span><span style="color:#4ade80">■ I</span></div>
              <canvas id="ecScope" width="380" height="108"></canvas>
            </div>
            <div class="ec-scope-box">
              <div class="ee-scope-hdr" dir="ltr"><span>${id === "rc" || id === "rlc" ? "BODE PLOT (dB)" : "PHASOR / |Z|"}</span><span style="color:#fde047">● LIVE</span></div>
              <canvas id="ecAuxPlot" width="240" height="108"></canvas>
            </div>
          </div>
          <div class="ec-knob-deck">
            <div class="ec-param-btns">
              ${[["v","V"],["r1","R1 Ω"],["r2","R2 Ω"],["c","C µF"],["l","L mH"],["f","Hz"],["vb","Vb"],["beta","β"]].map(([k, lbl]) => `<button type="button" class="ee-pill ${selParam === k ? "is-active" : ""}" data-ec-sel="${k}">${lbl}</button>`).join("")}
            </div>
            <div class="ec-dial-row">
              <div class="ec-dial"><div class="ec-dial-needle" style="transform:rotate(${deg}deg)"></div></div>
              <div class="flex-1">
                <div class="flex justify-between text-xs font-black text-amber-300 mb-1"><span>${esc(km.label)}</span><span id="ecKnobVal">${fmtVal(km.val, km.unit)}</span></div>
                <input type="range" id="ecSlider" class="ec-slider" min="${km.min}" max="${km.max}" step="${km.step}" value="${km.val}" />
              </div>
              <button type="button" class="ee-action ${p.swOn ? "is-on" : ""}" data-ec-sw>${p.swOn ? "ON" : "OFF"}</button>
              <button type="button" class="ee-action" data-ec-tb>${timebase}×</button>
              <button type="button" class="ee-action" data-ec-run>${running ? "⏸" : "▶"}</button>
              <button type="button" class="ee-action" data-ec-fix>${esc(tr("Fuse", "فيوز"))}</button>
            </div>
          </div>
          ${mode === "puzzle" ? `<div class="rg-pad-row"><button type="button" class="rg-ctrl rg-ctrl--gold" data-ec-pnxt>${esc(tr("Next Puzzle →", "التحدي التالي ←"))}</button></div>` : ""}
        `;
      } else if (mode === "fault") {
        const fl = FAULTS[faultIdx];
        subUi = `
          <div class="ee-spec-box"><strong>${esc(tr(`Fault Case #${faultIdx + 1}`, `العطل رقم ${faultIdx + 1}`))} · Score: ${faultScore}</strong><p>${esc(fl.desc[lang])}</p></div>
          <div class="ec-metrics" dir="ltr">
            <div class="ee-dmm"><span>I_LOOP</span><strong id="ecI">0.0 mA</strong></div>
            <div class="ee-dmm"><span>V_OUT</span><strong id="ecV">0.00 V</strong></div>
            <div class="ee-dmm"><span>τ = RC</span><strong id="ecT">0 ms</strong></div>
            <div class="ee-dmm"><span>f₀</span><strong id="ecF0">0 Hz</strong></div>
          </div>
          <div class="ec-param-btns" style="justify-content:center;">
            <button type="button" class="rg-ctrl" data-ec-ff="fuse">⏦ ${esc(tr("Replace Fuse", "استبدال الفيوز"))}</button>
            <button type="button" class="rg-ctrl" data-ec-ff="diode">▷| ${esc(tr("Flip Diode", "عكس الدايود"))}</button>
            <button type="button" class="rg-ctrl" data-ec-ff="sw">⏻ ${esc(tr("Close Switch", "إغلاق المفتاح"))}</button>
            <button type="button" class="rg-ctrl" data-ec-ff="r1">▮ ${esc(tr("Raise R1 → 330Ω", "رفع المقاومة"))}</button>
          </div>
          <div id="ecFaultMsg"></div>
          <div class="rg-pad-row"><button type="button" class="rg-ctrl rg-ctrl--gold" data-ec-fnxt>${esc(tr("Next Fault →", "العطل التالي ←"))}</button></div>
        `;
      } else if (mode === "color") {
        subUi = `
          <div class="ec-param-btns" style="justify-content:center;">
            <button type="button" class="ee-pill ${!band5 ? "is-active" : ""}" data-cr-b="4">4-Band (±5%)</button>
            <button type="button" class="ee-pill ${band5 ? "is-active" : ""}" data-cr-b="5">5-Band Precision (±1%)</button>
          </div>
          <div class="ec-metrics" dir="ltr">
            <div class="ee-dmm"><span>TIME</span><strong id="crT">${crTime}s</strong></div>
            <div class="ee-dmm"><span>SCORE</span><strong id="crS">${crScore}</strong></div>
            <div class="ee-dmm"><span>STREAK</span><strong id="crSt">${crStreak}🔥</strong></div>
            <div class="ee-dmm"><span>BEST</span><strong>${getBest("ee_color_best")}</strong></div>
          </div>
          <div class="ec-color-opts">${crOpts.map((o) => `<button type="button" class="rg-ctrl ec-opt" data-cr-ans="${o.oh}">${fmtVal(o.oh, "Ω")}</button>`).join("")}</div>
          ${crMsg ? `<div class="pro-msg is-info">${esc(crMsg)}</div>` : ""}
          <div class="rg-pad-row"><button type="button" class="rg-ctrl rg-ctrl--gold" data-cr-start>${esc(crActive ? tr("Restart 60s", "إعادة") : tr("▶ Start 60s Rush!", "▶ ابدأ تحدي 60 ثانية!"))}</button></div>
        `;
      } else if (mode === "logic") {
        const lv = LOGIC_LEVELS[logicIdx];
        const ev = evalLogic(lv, lgA, lgB);
        subUi = `
          <div class="ee-spec-box"><strong>${esc(tr(`Level ${logicIdx + 1}/${LOGIC_LEVELS.length}: ${lv.gate}`, `المستوى ${logicIdx + 1}: ${lv.gate}`))}</strong><p>${esc(lv[lang])}</p></div>
          <div class="rg-pad-row">
            <button type="button" class="rg-ctrl ${lgA ? "rg-ctrl--teal" : ""}" data-lg-a>${lv.gate === "SR-LATCH" ? "S" : "A"} = ${lgA}</button>
            <button type="button" class="rg-ctrl ${lgB ? "rg-ctrl--teal" : ""}" data-lg-b>${lv.gate === "SR-LATCH" ? "R" : "B"} = ${lgB}</button>
            <button type="button" class="rg-ctrl rg-ctrl--gold" data-lg-nxt>${esc(tr("Next Gate →", "البوابة التالية ←"))}</button>
          </div>
          <div class="pro-msg ${ev.win ? "is-good" : "is-info"}">${ev.win ? `✅ ${esc(ev.txt)} — ${esc(tr("Target Matched!", "تم تحقيق الهدف!"))}` : esc(ev.txt)}</div>
        `;
      }

      box.innerHTML = `
        ${headHtml(g, [
          { label: "MODE", val: mode.toUpperCase() },
          { label: "SOLVED", val: getBest("ee_puzzles_done") },
          { label: "BEST", val: getBest("ee_color_best") },
        ])}
        <div class="pro-body">
          <div class="ec-tab-bar">${modes}</div>
          <div class="ec-canvas-frame"><canvas id="ecCanvas" width="660" height="300"></canvas></div>
          ${subUi}
        </div>
      `;

      box.querySelectorAll("[data-ec-mode]").forEach((b) => b.addEventListener("click", () => {
        clearInterval(crTimer); crActive = false; mode = b.getAttribute("data-ec-mode"); sfx.click();
        if (mode === "puzzle") loadPreset(PUZZLES[puzzleIdx].preset);
        if (mode === "fault") loadFault(faultIdx);
        if (mode === "color") nextColorQ();
        if (mode === "logic") loadLogic(logicIdx);
        cancelAnimationFrame(raf); render();
      }));
      box.querySelectorAll("[data-ec-pre]").forEach((b) => b.addEventListener("click", () => { loadPreset(b.getAttribute("data-ec-pre")); sfx.click(); cancelAnimationFrame(raf); render(); }));
      box.querySelectorAll("[data-ec-sel]").forEach((b) => b.addEventListener("click", () => { selParam = b.getAttribute("data-ec-sel"); sfx.click(); cancelAnimationFrame(raf); render(); }));
      box.querySelector("#ecSlider")?.addEventListener("input", (e) => {
        const val = Number(e.target.value); p[selParam] = val;
        if (selParam === "r1" && val >= 200) blown = false;
        const lbl = box.querySelector("#ecKnobVal"); if (lbl) lbl.textContent = fmtVal(val, getKnobMeta().unit);
        const nd = box.querySelector(".ec-dial-needle");
        if (nd) nd.style.transform = `rotate(${-135 + ((val - km.min) / (km.max - km.min)) * 270}deg)`;
      });
      box.querySelector("[data-ec-sw]")?.addEventListener("click", () => { p.swOn = !p.swOn; sfx.click(); cancelAnimationFrame(raf); render(); });
      box.querySelector("[data-ec-tb]")?.addEventListener("click", () => { timebase = timebase === 1 ? 2 : timebase === 2 ? 0.5 : 1; sfx.click(); cancelAnimationFrame(raf); render(); });
      box.querySelector("[data-ec-run]")?.addEventListener("click", () => { running = !running; sfx.click(); cancelAnimationFrame(raf); render(); });
      box.querySelector("[data-ec-fix]")?.addEventListener("click", () => { blown = false; sfx.click(); });
      box.querySelector("[data-ec-pnxt]")?.addEventListener("click", () => { puzzleIdx = (puzzleIdx + 1) % PUZZLES.length; loadPreset(PUZZLES[puzzleIdx].preset); sfx.click(); cancelAnimationFrame(raf); render(); });

      box.querySelectorAll("[data-ec-ff]").forEach((b) => b.addEventListener("click", () => {
        const act = b.getAttribute("data-ec-ff"); const fl = FAULTS[faultIdx];
        if (act === "fuse") blown = false;
        if (act === "diode") p.diodeDir *= -1;
        if (act === "sw") p.swOn = true;
        if (act === "r1") p.r1 = 330;
        const mb = box.querySelector("#ecFaultMsg");
        if (act === fl.fixPart && !faultFixed) { faultFixed = true; faultScore += 100; sfx.win(); if (mb) mb.innerHTML = `<div class="pro-msg is-good">✅ ${esc(tr("FAULT FIXED! +100 pts!", "تم إصلاح العطل! +100 نقطة!"))}</div>`; }
        else { sfx.zap(); if (mb) mb.innerHTML = `<div class="pro-msg is-bad">${esc(tr("Not the root fault — keep diagnosing!", "واصل الفحص!"))}</div>`; }
      }));
      box.querySelector("[data-ec-fnxt]")?.addEventListener("click", () => { loadFault(faultIdx + 1); sfx.click(); cancelAnimationFrame(raf); render(); });

      box.querySelectorAll("[data-cr-b]").forEach((b) => b.addEventListener("click", () => { band5 = b.getAttribute("data-cr-b") === "5"; nextColorQ(); sfx.click(); cancelAnimationFrame(raf); render(); }));
      box.querySelector("[data-cr-start]")?.addEventListener("click", () => {
        clearInterval(crTimer); crScore = 0; crStreak = 0; crTime = 60; crActive = true; crMsg = ""; nextColorQ(); sfx.ring();
        crTimer = setInterval(() => {
          crTime -= 1; const el = box.querySelector("#crT"); if (el) el.textContent = `${crTime}s`;
          if (crTime <= 0) { clearInterval(crTimer); crActive = false; setBest("ee_color_best", crScore); sfx.win(); crMsg = `Done! ${crScore}`; cancelAnimationFrame(raf); render(); }
        }, 1000);
        cancelAnimationFrame(raf); render();
      });
      box.querySelectorAll("[data-cr-ans]").forEach((b) => b.addEventListener("click", () => {
        if (Number(b.getAttribute("data-cr-ans")) === crQ.oh) { crStreak++; crScore += 10 + crStreak * 2; sfx.ring(); crMsg = `✅ ${fmtVal(crQ.oh, "Ω")}!`; }
        else { crStreak = 0; sfx.zap(); crMsg = `❌ ${fmtVal(crQ.oh, "Ω")}`; }
        nextColorQ(); cancelAnimationFrame(raf); render();
      }));

      box.querySelector("[data-lg-a]")?.addEventListener("click", () => { lgA = lgA ? 0 : 1; sfx.click(); if (evalLogic(LOGIC_LEVELS[logicIdx], lgA, lgB).win && !lgWin) { lgWin = true; sfx.win(); } cancelAnimationFrame(raf); render(); });
      box.querySelector("[data-lg-b]")?.addEventListener("click", () => { lgB = lgB ? 0 : 1; sfx.click(); if (evalLogic(LOGIC_LEVELS[logicIdx], lgA, lgB).win && !lgWin) { lgWin = true; sfx.win(); } cancelAnimationFrame(raf); render(); });
      box.querySelector("[data-lg-nxt]")?.addEventListener("click", () => { loadLogic(logicIdx + 1); sfx.click(); cancelAnimationFrame(raf); render(); });

      runCleanups();
      onClean(() => { cancelAnimationFrame(raf); clearInterval(crTimer); });
      const cvs = box.querySelector("#ecCanvas");
      if (cvs) {
        const tick = () => { drawSchematicCanvas(cvs); raf = requestAnimationFrame(tick); };
        tick();
      }
    }

    loadPreset("led");
    nextColorQ();
    render();
  }

  window.REHAF_mountCircuitLab = mountCircuitLab;
})();
