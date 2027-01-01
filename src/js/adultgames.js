/* =========================================================
   REHAF Secret Arcade — Adult Brain Lab (4 Serious Math Games)
   1. KenKen (Calcudoku) — 4×4 & 5×5 arithmetic cages
   2. Nerdle             — 8-char equation deduction (6 tries)
   3. Number Sequences   — Pattern logic with rule explanations
   4. Magic Square       — 3×3 & 4×4 live row/col/diag sum grids
   Bilingual EN/AR, zero eval(), localStorage progress & stats.
   ========================================================= */
(() => {
  const LANG_KEY = "rehaf_lang";
  const MUTE_KEY = "rehaf_arcade_mute_v1";

  const I18N = {
    en: {
      sectionTitle: "Adult Brain Lab",
      sectionBadge: "4 Pro Puzzles",
      // Cards
      cardKenTitle: "KenKen", cardKenDesc: "4×4 & 5×5 arithmetic cages",
      cardNerdTitle: "Nerdle", cardNerdDesc: "Guess the hidden equation",
      cardSeqTitle: "Sequences", cardSeqDesc: "IQ pattern recognition",
      cardMagTitle: "Magic Square", cardMagDesc: "Balance every row & diagonal",
      // Shared
      check: "Check", hint: "Hint", clear: "Clear", reset: "Reset", newBtn: "New",
      next: "Next", solved: "Solved!", puzzle: "Puzzle", streak: "STREAK", best: "BEST",
      wins: "WINS", tries: "TRIES", score: "SCORE", sum: "SUM",
      // KenKen
      kenTitle: "KenKen",
      kenSub: "Fill each row & column with 1–N (no repeats). Every bold cage must hit its target!",
      kenBad: "Check highlighted cells or cage targets",
      kenWin: "Brilliant! KenKen Solved!",
      // Nerdle
      nerdTitle: "Nerdle — Equation Lab",
      nerdSub: "Guess the hidden 8-character equation in 6 tries. Standard × ÷ precedence applies.",
      nerdNeed8: "Enter all 8 characters first",
      nerdInvalid: "Equation must be mathematically true (exact integer)",
      nerdWin: "Sharp! Solved in",
      nerdTriesWord: "tries!",
      nerdLose: "Answer:",
      nerdBadKey: "Use digits and + − × ÷ =",
      nerdGuess: "ENTER",
      nerdDel: "⌫",
      // Sequences
      seqTitle: "Number Sequences",
      seqSub: "Spot the mathematical rule behind each sequence — explanations revealed after every answer.",
      seqWarm: "Warm-Up", seqSharp: "Sharp", seqGenius: "Genius",
      seqGood: "Exact!", seqBad: "Not quite — answer:", seqRule: "Rule:",
      // Magic Square
      magTitle: "Magic Square",
      magSub: "Fill the missing numbers so every row, column & main diagonal equals the target sum.",
      magEasy: "3×3", magHard: "4×4",
      magTarget: "MAGIC SUM",
      magWin: "Perfect balance! Square solved!",
      magBad: "Keep balancing the red sums",
      magNoDup: "No duplicate numbers allowed in the square"
    },
    ar: {
      sectionTitle: "مختبر العقل للكبار",
      sectionBadge: "4 ألغاز متقدمة",
      cardKenTitle: "كين كين", cardKenDesc: "أقفاص حسابية 4×4 و5×5",
      cardNerdTitle: "نيردل الحساب", cardNerdDesc: "خمّن المعادلة المخفية",
      cardSeqTitle: "المتتاليات", cardSeqDesc: "تحدي أنماط الذكاء",
      cardMagTitle: "المربع السحري", cardMagDesc: "وازن الصفوف والأقطار",
      check: "تحقق", hint: "تلميح", clear: "مسح", reset: "إعادة", newBtn: "جديد",
      next: "التالي", solved: "أحسنت! تم الحل", puzzle: "لغز", streak: "السلسلة", best: "الأفضل",
      wins: "الفوز", tries: "المحاولات", score: "النقاط", sum: "المجموع",
      kenTitle: "كين كين (Calcudoku)",
      kenSub: "املأ كل صف وعمود بأرقام 1–N دون تكرار، ويجب أن يحقق كل قفص ناتجه الحسابي!",
      kenBad: "راجع الخانات المظللة أو نواتج الأقفاص",
      kenWin: "مذهل! تم حل اللغز بنجاح!",
      nerdTitle: "نيردل — تخمين المعادلة",
      nerdSub: "خمّن المعادلة الصحيحة المكوّنة من 8 خانات خلال 6 محاولات (أولوية × و ÷ أولاً).",
      nerdNeed8: "أدخل 8 خانات كاملة أولاً",
      nerdInvalid: "يجب أن تكون المعادلة صحيحة حسابياً",
      nerdWin: "رائع! حللتها في",
      nerdTriesWord: "محاولات!",
      nerdLose: "الإجابة:",
      nerdBadKey: "استخدم الأرقام و + − × ÷ =",
      nerdGuess: "تحقق",
      nerdDel: "⌫",
      seqTitle: "المتتاليات العددية",
      seqSub: "اكتشف القاعدة الرياضية خلف كل متتالية — يظهر الشرح بعد كل إجابة.",
      seqWarm: "إحماء", seqSharp: "ذكي", seqGenius: "عبقري",
      seqGood: "إجابة دقيقة!", seqBad: "ليست هذه — الإجابة:", seqRule: "القاعدة:",
      magTitle: "المربع السحري",
      magSub: "أكمل الأرقام الناقصة ليتساوى مجموع كل صف وعمود وقطر رئيسي مع الرقم السحري.",
      magEasy: "3×3", magHard: "4×4",
      magTarget: "المجموع السحري",
      magWin: "توازن مثالي! تم حل المربع!",
      magBad: "واصل موازنة المجاميع الحمراء",
      magNoDup: "يمنع تكرار الأرقام داخل المربع"
    }
  };

  let activeId = "run";
  const getLang = () => {
    try { return localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en"; }
    catch { return "en"; }
  };
  const isMuted = () => {
    try { return localStorage.getItem(MUTE_KEY) === "1"; }
    catch { return false; }
  };
  const getNum = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } };
  const setNum = (k, v) => { try { localStorage.setItem(k, String(v)); } catch {} };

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
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  const SFX = {
    tap: () => tone(380, 480, 0.06, "sine", 0.05),
    good: () => { tone(523, 523, 0.07, "triangle", 0.07, 0); tone(784, 784, 0.12, "triangle", 0.07, 0.06); },
    bad: () => tone(210, 125, 0.15, "sawtooth", 0.05),
    win: () => {
      tone(523.25, 523.25, 0.11, "triangle", 0.08, 0);
      tone(659.25, 659.25, 0.11, "triangle", 0.08, 0.09);
      tone(783.99, 783.99, 0.12, "triangle", 0.08, 0.18);
      tone(1046.5, 1046.5, 0.36, "triangle", 0.09, 0.27);
    },
    lose: () => {
      tone(293.66, 293.66, 0.24, "sawtooth", 0.055, 0);
      tone(277.18, 277.18, 0.24, "sawtooth", 0.055, 0.26);
      tone(261.63, 261.63, 0.24, "sawtooth", 0.055, 0.52);
      tone(246.94, 212, 0.62, "sawtooth", 0.06, 0.78);
    }
  };

  function randInt(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  }

  /* =========================================================
     1. KENKEN (Calcudoku — 6 Verified 4×4 & 5×5 Puzzles)
     ========================================================= */
  const KenKen = (() => {
    const DONE_KEY = "rehaf_kenken_done_v1";
    const CAGE_COLORS = [
      "#fef9c3", "#dcfce7", "#e0f2fe", "#fce7f3", "#ede9fe", "#ffedd5"
    ];

    // Each puzzle has a verified Latin-square solution and exact non-overlapping cages
    const PUZZLES = [
      {
        n: 4,
        sol: [[1,2,3,4],[3,4,1,2],[4,3,2,1],[2,1,4,3]],
        cages: [
          { target: 3, op: "+", cells: [[0,0],[0,1]] },
          { target: 1, op: "−", cells: [[0,2],[0,3]] },
          { target: 12, op: "×", cells: [[1,0],[2,0]] },
          { target: 4, op: "÷", cells: [[1,1],[1,2]] },
          { target: 2, op: "÷", cells: [[1,3],[2,3]] },
          { target: 1, op: "−", cells: [[2,1],[2,2]] },
          { target: 3, op: "+", cells: [[3,0],[3,1]] },
          { target: 7, op: "+", cells: [[3,2],[3,3]] }
        ]
      },
      {
        n: 4,
        sol: [[2,1,4,3],[4,3,2,1],[1,4,3,2],[3,2,1,4]],
        cages: [
          { target: 2, op: "÷", cells: [[0,0],[1,0]] },
          { target: 5, op: "+", cells: [[0,1],[0,2]] },
          { target: 2, op: "−", cells: [[0,3],[1,3]] },
          { target: 6, op: "×", cells: [[1,1],[1,2]] },
          { target: 3, op: "×", cells: [[2,0],[3,0]] },
          { target: 2, op: "−", cells: [[2,1],[3,1]] },
          { target: 5, op: "+", cells: [[2,2],[2,3]] },
          { target: 4, op: "×", cells: [[3,2],[3,3]] }
        ]
      },
      {
        n: 4,
        sol: [[4,2,1,3],[1,3,4,2],[2,4,3,1],[3,1,2,4]],
        cages: [
          { target: 7, op: "+", cells: [[0,0],[0,1],[1,0]] },
          { target: 3, op: "×", cells: [[0,2],[0,3]] },
          { target: 12, op: "×", cells: [[1,1],[2,1]] },
          { target: 2, op: "÷", cells: [[1,2],[1,3]] },
          { target: 1, op: "−", cells: [[2,0],[3,0]] },
          { target: 12, op: "×", cells: [[2,2],[2,3],[3,3]] },
          { target: 3, op: "+", cells: [[3,1],[3,2]] }
        ]
      },
      {
        n: 5,
        sol: [[1,2,3,4,5],[2,3,4,5,1],[3,4,5,1,2],[4,5,1,2,3],[5,1,2,3,4]],
        cages: [
          { target: 3, op: "+", cells: [[0,0],[0,1]] },
          { target: 12, op: "+", cells: [[0,2],[0,3],[0,4]] },
          { target: 6, op: "×", cells: [[1,0],[2,0]] },
          { target: 1, op: "−", cells: [[1,1],[1,2]] },
          { target: 5, op: "÷", cells: [[1,3],[1,4]] },
          { target: 20, op: "×", cells: [[2,1],[2,2]] },
          { target: 3, op: "+", cells: [[2,3],[2,4]] },
          { target: 9, op: "+", cells: [[3,0],[4,0]] },
          { target: 4, op: "−", cells: [[3,1],[3,2]] },
          { target: 6, op: "×", cells: [[3,3],[3,4]] },
          { target: 2, op: "÷", cells: [[4,1],[4,2]] },
          { target: 12, op: "×", cells: [[4,3],[4,4]] }
        ]
      },
      {
        n: 5,
        sol: [[3,5,1,4,2],[1,4,2,5,3],[4,2,5,3,1],[5,1,3,2,4],[2,3,4,1,5]],
        cages: [
          { target: 8, op: "+", cells: [[0,0],[0,1]] },
          { target: 20, op: "×", cells: [[0,2],[0,3],[1,3]] },
          { target: 1, op: "−", cells: [[0,4],[1,4]] },
          { target: 4, op: "÷", cells: [[1,0],[2,0]] },
          { target: 2, op: "÷", cells: [[1,1],[1,2]] },
          { target: 10, op: "×", cells: [[2,1],[2,2]] },
          { target: 2, op: "−", cells: [[2,3],[2,4]] },
          { target: 3, op: "−", cells: [[3,0],[4,0]] },
          { target: 4, op: "+", cells: [[3,1],[4,1]] },
          { target: 6, op: "×", cells: [[3,2],[3,3]] },
          { target: 9, op: "+", cells: [[3,4],[4,4]] },
          { target: 4, op: "÷", cells: [[4,2],[4,3]] }
        ]
      },
      {
        n: 5,
        sol: [[4,2,5,1,3],[5,1,3,4,2],[3,4,2,5,1],[2,5,1,3,4],[1,3,4,2,5]],
        cages: [
          { target: 11, op: "+", cells: [[0,0],[0,1],[0,2]] },
          { target: 3, op: "×", cells: [[0,3],[0,4]] },
          { target: 4, op: "−", cells: [[1,0],[1,1]] },
          { target: 6, op: "×", cells: [[1,2],[2,2]] },
          { target: 2, op: "÷", cells: [[1,3],[1,4]] },
          { target: 1, op: "−", cells: [[2,0],[3,0]] },
          { target: 9, op: "+", cells: [[2,1],[3,1]] },
          { target: 5, op: "÷", cells: [[2,3],[2,4]] },
          { target: 5, op: "+", cells: [[3,2],[4,2]] },
          { target: 12, op: "×", cells: [[3,3],[3,4]] },
          { target: 4, op: "+", cells: [[4,0],[4,1]] },
          { target: 10, op: "×", cells: [[4,3],[4,4]] }
        ]
      }
    ];

    let pIdx = 0;
    let user = [];
    let sel = null;
    let cageMap = [];

    function loadDone() {
      try { return JSON.parse(localStorage.getItem(DONE_KEY) || "[]"); } catch { return []; }
    }
    function markDone(i) {
      const s = new Set(loadDone());
      s.add(i);
      try { localStorage.setItem(DONE_KEY, JSON.stringify([...s])); } catch {}
    }

    function cageMatches(cage, vals) {
      if (cage.op === "+") return vals.reduce((a, b) => a + b, 0) === cage.target;
      if (cage.op === "×") return vals.reduce((a, b) => a * b, 1) === cage.target;
      if (cage.op === "−" && vals.length === 2) return Math.abs(vals[0] - vals[1]) === cage.target;
      if (cage.op === "÷" && vals.length === 2) {
        const hi = Math.max(vals[0], vals[1]);
        const lo = Math.min(vals[0], vals[1]);
        return lo > 0 && hi / lo === cage.target;
      }
      return vals[0] === cage.target;
    }

    function evaluate() {
      const p = PUZZLES[pIdx];
      const N = p.n;
      const bad = new Set();
      let allFilled = true;

      for (let r = 0; r < N; r++) {
        const seen = {};
        for (let c = 0; c < N; c++) {
          const v = user[r][c];
          if (!v) { allFilled = false; continue; }
          if (seen[v] !== undefined) { bad.add(`${r},${c}`); bad.add(`${r},${seen[v]}`); }
          seen[v] = c;
        }
      }
      for (let c = 0; c < N; c++) {
        const seen = {};
        for (let r = 0; r < N; r++) {
          const v = user[r][c];
          if (!v) continue;
          if (seen[v] !== undefined) { bad.add(`${r},${c}`); bad.add(`${seen[v]},${c}`); }
          seen[v] = r;
        }
      }
      let cagesOk = true;
      for (const cg of p.cages) {
        const vals = cg.cells.map(([r, c]) => user[r][c]);
        if (vals.every((v) => v > 0)) {
          if (!cageMatches(cg, vals)) {
            cagesOk = false;
            cg.cells.forEach(([r, c]) => bad.add(`${r},${c}`));
          }
        } else {
          cagesOk = false;
        }
      }
      return { bad, solved: allFilled && cagesOk && bad.size === 0 };
    }

    function loadPuzzle(idx) {
      pIdx = idx;
      const p = PUZZLES[pIdx];
      user = Array.from({ length: p.n }, () => Array(p.n).fill(0));
      cageMap = Array.from({ length: p.n }, () => Array(p.n).fill(-1));
      p.cages.forEach((cg, ci) => cg.cells.forEach(([r, c]) => { cageMap[r][c] = ci; }));
      sel = null;
      const msg = document.getElementById("kenMsg");
      if (msg) { msg.textContent = ""; msg.className = "mg-feedback"; }
      render();
    }

    function render() {
      const p = PUZZLES[pIdx];
      const N = p.n;
      const d = I18N[getLang()];
      const selWrap = document.getElementById("kenSelector");
      const board = document.getElementById("kenBoard");
      const pad = document.getElementById("kenPad");
      const lbl = document.getElementById("kenPuzLabel");
      const done = loadDone();

      if (lbl) lbl.textContent = `${N}×${N} · ${d.puzzle} ${pIdx + 1}/${PUZZLES.length}`;
      if (selWrap) {
        selWrap.innerHTML = "";
        PUZZLES.forEach((pz, i) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "kakuro-puz-btn" + (i === pIdx ? " is-active" : "") + (done.includes(i) ? " is-done" : "");
          btn.textContent = `${pz.n}×${pz.n}${done.includes(i) ? " ✓" : ""}`;
          btn.addEventListener("click", () => loadPuzzle(i));
          selWrap.appendChild(btn);
        });
      }

      if (board) {
        board.style.gridTemplateColumns = `repeat(${N}, minmax(0, 1fr))`;
        board.innerHTML = "";
        const { bad } = evaluate();

        // Find top-left cell of each cage to display the target label
        const labelAt = {};
        p.cages.forEach((cg) => {
          const sorted = cg.cells.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
          labelAt[`${sorted[0][0]},${sorted[0][1]}`] = `${cg.target}${cg.op}`;
        });

        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            const ci = cageMap[r][c];
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ken-cell";
            btn.style.backgroundColor = CAGE_COLORS[ci % CAGE_COLORS.length];

            // Bold outer cage borders where neighbor belongs to a different cage
            const thick = "3px solid #103630";
            const thin = "1px dashed rgba(16,54,48,0.28)";
            btn.style.borderTop = (r === 0 || cageMap[r - 1][c] !== ci) ? thick : thin;
            btn.style.borderBottom = (r === N - 1 || cageMap[r + 1][c] !== ci) ? thick : thin;
            btn.style.borderLeft = (c === 0 || cageMap[r][c - 1] !== ci) ? thick : thin;
            btn.style.borderRight = (c === N - 1 || cageMap[r][c + 1] !== ci) ? thick : thin;

            if (sel && sel[0] === r && sel[1] === c) btn.classList.add("is-selected");
            if (bad.has(`${r},${c}`)) btn.classList.add("is-bad");

            const tag = labelAt[`${r},${c}`];
            if (tag) {
              const s = document.createElement("span");
              s.className = "ken-clue";
              s.textContent = tag;
              btn.appendChild(s);
            }
            const val = document.createElement("span");
            val.className = "ken-val";
            val.textContent = user[r][c] ? String(user[r][c]) : "";
            btn.appendChild(val);

            let kHold = 0, kx = 0, ky = 0, kSup = 0;
            const kClr = () => { if (kHold) { clearTimeout(kHold); kHold = 0; } };
            const kErase = () => { sel = [r, c]; setVal(0); };
            btn.addEventListener("pointerdown", (e) => {
              if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
              if (!user[r][c]) return;
              kClr();
              kx = e.clientX; ky = e.clientY;
              kHold = setTimeout(() => {
                kHold = 0;
                if (!btn.isConnected) return;
                kSup = Date.now();
                try { navigator.vibrate?.(25); } catch {}
                kErase();
              }, 400);
            });
            btn.addEventListener("pointermove", (e) => {
              if (kHold && Math.hypot(e.clientX - kx, e.clientY - ky) > 10) kClr();
            });
            btn.addEventListener("pointerup", kClr);
            btn.addEventListener("pointercancel", kClr);
            btn.addEventListener("pointerleave", kClr);
            btn.addEventListener("contextmenu", (e) => {
              e.preventDefault();
              if (Date.now() - kSup < 800) return;
              kErase();
            });
            btn.addEventListener("click", () => {
              if (Date.now() - kSup < 800) { kSup = 0; return; }
              sel = [r, c];
              render();
            });
            board.appendChild(btn);
          }
        }
      }

      if (pad) {
        pad.innerHTML = "";
        for (let k = 1; k <= N; k++) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "kakuro-key";
          b.textContent = String(k);
          b.addEventListener("click", () => setVal(k));
          pad.appendChild(b);
        }
        const er = document.createElement("button");
        er.type = "button";
        er.className = "kakuro-key kakuro-key--erase";
        er.textContent = "⌫";
        er.addEventListener("click", () => setVal(0));
        pad.appendChild(er);
      }
    }

    function setVal(v) {
      if (!sel) return;
      const [r, c] = sel;
      if (v > PUZZLES[pIdx].n) return;
      user[r][c] = v;
      SFX.tap();
      const { solved } = evaluate();
      const msg = document.getElementById("kenMsg");
      if (solved) {
        markDone(pIdx);
        SFX.win();
        if (msg) { msg.textContent = I18N[getLang()].kenWin; msg.className = "mg-feedback is-good"; }
      } else if (msg) {
        msg.textContent = "";
      }
      render();
    }

    function applyLang() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("kenTitle", d.kenTitle);
      set("kenSub", d.kenSub);
      set("kenCheckBtn", d.check);
      set("kenHintBtn", d.hint);
      set("kenClearBtn", d.clear);
      render();
    }

    function init() {
      loadPuzzle(0);
      document.getElementById("kenCheckBtn")?.addEventListener("click", () => {
        const { solved } = evaluate();
        const msg = document.getElementById("kenMsg");
        const d = I18N[getLang()];
        if (solved) {
          markDone(pIdx);
          SFX.win();
          if (msg) { msg.textContent = d.kenWin; msg.className = "mg-feedback is-good"; }
        } else {
          SFX.bad();
          if (msg) { msg.textContent = d.kenBad; msg.className = "mg-feedback is-bad"; }
        }
        render();
      });
      document.getElementById("kenHintBtn")?.addEventListener("click", () => {
        const p = PUZZLES[pIdx];
        const empties = [];
        for (let r = 0; r < p.n; r++) {
          for (let c = 0; c < p.n; c++) {
            if (user[r][c] !== p.sol[r][c]) empties.push([r, c]);
          }
        }
        if (!empties.length) return;
        const [r, c] = empties[randInt(0, empties.length - 1)];
        sel = [r, c];
        setVal(p.sol[r][c]);
      });
      document.getElementById("kenClearBtn")?.addEventListener("click", () => loadPuzzle(pIdx));
      document.addEventListener("keydown", (e) => {
        if (activeId !== "kenken" || !sel) return;
        if (e.key >= "1" && e.key <= "5") setVal(Number(e.key));
        else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") setVal(0);
      });
      applyLang();
    }

    return { init, applyLang };
  })();

  /* =========================================================
     2. NERDLE (8-char Equation Deduction — Safe Zero-eval Parser)
     ========================================================= */
  const Nerdle = (() => {
    const WINS_KEY = "rehaf_nerdle_wins_v1";
    const STREAK_KEY = "rehaf_nerdle_streak_v1";
    const MAX_ROWS = 6;
    const COLS = 8;

    // Curated guaranteed 8-character equations (verified on load)
    const BANK = [
      "12+34=46", "25+17=42", "38-19=19", "64-27=37", "48+15=63",
      "72-35=37", "19+28=47", "56-18=38", "81-46=35", "34+29=63",
      "120/6=20", "144/9=16", "108/4=27", "135/5=27", "112/7=16",
      "8+9*2=26", "7*8-6=50", "6*9-4=50", "9*4-7=29", "8*5-9=31",
      "7*5+8=43", "6*7+9=51", "4*9+8=44", "5*8+7=47", "9*3+8=35",
      "9+6-3=12", "8+7-2=13", "45-18=27", "23+19=42", "74-28=46",
      "36+49=85", "91-37=54", "28+54=82", "63-29=34", "17+68=85",
      "3*7+9=30", "8*6-5=43", "4*8-7=25", "5*9-8=37", "7*6-9=33",
      "9*9-7=74", "8*8-6=58", "7*7-5=44", "6*6+8=44", "5*5+9=34"
    ];

    // Safe zero-eval arithmetic parser with exact * / precedence
    function evalExpr(expr) {
      if (!/^[0-9+\-*/]+$/.test(expr)) return null;
      const tokens = expr.match(/\d+|[+\-*/]/g);
      if (!tokens || tokens.length % 2 === 0) return null;
      const nums = [];
      const ops = [];
      for (let i = 0; i < tokens.length; i++) {
        const tk = tokens[i];
        if (i % 2 === 0) {
          if (!/^\d+$/.test(tk)) return null;
          if (tk.length > 1 && tk.startsWith("0")) return null;
          nums.push(Number(tk));
        } else {
          if (!/^[+\-*/]$/.test(tk)) return null;
          ops.push(tk);
        }
      }
      // First pass: * and /
      const nums2 = [nums[0]];
      const ops2 = [];
      for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        const rhs = nums[i + 1];
        if (op === "*" || op === "/") {
          const lhs = nums2.pop();
          if (op === "*") nums2.push(lhs * rhs);
          else {
            if (rhs === 0 || lhs % rhs !== 0) return null;
            nums2.push(lhs / rhs);
          }
        } else {
          ops2.push(op);
          nums2.push(rhs);
        }
      }
      // Second pass: + and -
      let acc = nums2[0];
      for (let i = 0; i < ops2.length; i++) {
        acc = ops2[i] === "+" ? acc + nums2[i + 1] : acc - nums2[i + 1];
      }
      return Number.isSafeInteger(acc) ? acc : null;
    }

    function isValidEquation(str) {
      if (str.length !== COLS) return false;
      const parts = str.split("=");
      if (parts.length !== 2) return false;
      const [lhs, rhs] = parts;
      if (!lhs || !/^\d+$/.test(rhs)) return false;
      if (rhs.length > 1 && rhs.startsWith("0")) return false;
      const val = evalExpr(lhs);
      return val !== null && val === Number(rhs);
    }

    function scoreGuess(guess, target) {
      const res = Array(COLS).fill("absent");
      const rem = {};
      for (let i = 0; i < COLS; i++) {
        if (guess[i] === target[i]) res[i] = "correct";
        else rem[target[i]] = (rem[target[i]] || 0) + 1;
      }
      for (let i = 0; i < COLS; i++) {
        if (res[i] === "correct") continue;
        if (rem[guess[i]] > 0) {
          res[i] = "present";
          rem[guess[i]] -= 1;
        }
      }
      return res;
    }

    const dispChar = (c) => (c === "*" ? "×" : c === "/" ? "÷" : c === "-" ? "−" : c);

    // Combine curated valid bank with randomly generated valid 8-char equations
    function pickEquation() {
      const clean = BANK.filter((e) => e.length === 8 && isValidEquation(e));
      for (let t = 0; t < 60; t++) {
        const mode = randInt(0, 2);
        let cand = "";
        if (mode === 0) {
          const a = randInt(11, 69), b = randInt(11, 69);
          const s = a + b;
          if (s <= 99) cand = `${a}+${b}=${s}`;
        } else if (mode === 1) {
          const a = randInt(32, 98), b = randInt(11, a - 10);
          cand = `${a}-${b}=${a - b}`;
        } else {
          const a = randInt(3, 9), b = randInt(3, 9), c = randInt(1, 9);
          const op = Math.random() < 0.5 ? "+" : "-";
          const v = op === "+" ? a * b + c : a * b - c;
          if (v >= 10 && v <= 99) cand = `${a}*${b}${op}${c}=${v}`;
        }
        if (cand.length === 8 && isValidEquation(cand)) return cand;
      }
      return clean[randInt(0, clean.length - 1)] || "12+34=46";
    }

    let secret = "";
    let rows = [];
    let current = "";
    let keyStates = {};
    let state = "playing"; // playing | win | lose
    let streak = getNum(STREAK_KEY);

    function newGame() {
      secret = pickEquation();
      rows = [];
      current = "";
      keyStates = {};
      state = "playing";
      const msg = document.getElementById("nerdMsg");
      if (msg) { msg.textContent = ""; msg.className = "mg-feedback"; }
      render();
    }

    function pressKey(ch) {
      if (state !== "playing") return;
      const d = I18N[getLang()];
      const msg = document.getElementById("nerdMsg");
      if (ch === "DEL") {
        current = current.slice(0, -1);
        render();
        return;
      }
      if (ch === "ENTER") {
        if (current.length < COLS) {
          SFX.bad();
          if (msg) { msg.textContent = d.nerdNeed8; msg.className = "mg-feedback is-bad"; }
          return;
        }
        if (!isValidEquation(current)) {
          SFX.bad();
          if (msg) { msg.textContent = d.nerdInvalid; msg.className = "mg-feedback is-bad"; }
          return;
        }
        const marks = scoreGuess(current, secret);
        rows.push({ text: current, marks });
        for (let i = 0; i < COLS; i++) {
          const k = current[i];
          const prev = keyStates[k];
          const next = marks[i];
          if (next === "correct" || (next === "present" && prev !== "correct") || !prev) {
            keyStates[k] = next;
          }
        }
        if (current === secret) {
          state = "win";
          streak += 1;
          setNum(STREAK_KEY, streak);
          setNum(WINS_KEY, getNum(WINS_KEY) + 1);
          SFX.win();
          if (msg) { msg.textContent = `${d.nerdWin} ${rows.length} ${d.nerdTriesWord}`; msg.className = "mg-feedback is-good"; }
        } else if (rows.length >= MAX_ROWS) {
          state = "lose";
          streak = 0;
          setNum(STREAK_KEY, 0);
          SFX.bad();
          const pretty = secret.split("").map(dispChar).join("");
          if (msg) { msg.textContent = `${d.nerdLose} ${pretty}`; msg.className = "mg-feedback is-bad"; }
        } else {
          SFX.tap();
          if (msg) { msg.textContent = ""; msg.className = "mg-feedback"; }
        }
        current = "";
        render();
        return;
      }
      if (current.length < COLS && /^[0-9+\-*/=]$/.test(ch)) {
        current += ch;
        SFX.tap();
        render();
      }
    }

    function render() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("nerdWins", String(getNum(WINS_KEY)));
      set("nerdStreak", String(streak));
      set("nerdTries", `${rows.length}/${MAX_ROWS}`);

      const grid = document.getElementById("nerdGrid");
      if (grid) {
        grid.innerHTML = "";
        for (let r = 0; r < MAX_ROWS; r++) {
          const rowEl = document.createElement("div");
          rowEl.className = "nerd-row";
          const entry = rows[r];
          const isCur = r === rows.length && state === "playing";
          for (let c = 0; c < COLS; c++) {
            const cell = document.createElement("div");
            let cls = "nerd-cell";
            let txt = "";
            if (entry) {
              txt = dispChar(entry.text[c]);
              cls += ` is-${entry.marks[c]}`;
            } else if (isCur && c < current.length) {
              txt = dispChar(current[c]);
              cls += " is-filled";
            }
            cell.className = cls;
            cell.textContent = txt;
            rowEl.appendChild(cell);
          }
          grid.appendChild(rowEl);
        }
      }

      document.querySelectorAll("#nerdKeys [data-nk]").forEach((btn) => {
        const k = btn.getAttribute("data-nk");
        btn.classList.remove("is-correct", "is-present", "is-absent");
        if (k && keyStates[k]) btn.classList.add(`is-${keyStates[k]}`);
        if (k === "ENTER") btn.textContent = d.nerdGuess;
      });
    }

    function applyLang() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("nerdTitle", d.nerdTitle);
      set("nerdSub", d.nerdSub);
      set("nerdWinsLbl", d.wins);
      set("nerdStreakLbl", d.streak);
      set("nerdTriesLbl", d.tries);
      set("nerdNewBtn", d.newBtn);
      render();
    }

    function init() {
      newGame();
      document.querySelectorAll("#nerdKeys [data-nk]").forEach((btn) => {
        btn.addEventListener("click", () => pressKey(btn.getAttribute("data-nk")));
      });
      document.getElementById("nerdNewBtn")?.addEventListener("click", newGame);
      document.addEventListener("keydown", (e) => {
        if (activeId !== "nerdle") return;
        if (e.key === "Enter") { e.preventDefault(); pressKey("ENTER"); }
        else if (e.key === "Backspace" || e.key === "Delete") pressKey("DEL");
        else if (/^[0-9+\-*/=]$/.test(e.key)) pressKey(e.key);
      });
      applyLang();
    }

    return { init, applyLang };
  })();

  /* =========================================================
     3. NUMBER SEQUENCES (Adult IQ Pattern Lab)
     ========================================================= */
  const Sequences = (() => {
    const BEST_KEY = "rehaf_seq_best_v1";
    let tier = "warm"; // warm | sharp | genius
    let streak = 0;
    let current = null;
    let answered = false;

    function buildQuestion() {
      const pool = [];

      if (tier === "warm") {
        // Linear arithmetic
        const s = randInt(3, 19), d = randInt(4, 13);
        pool.push({
          terms: [s, s + d, s + 2 * d, s + 3 * d, s + 4 * d],
          ans: s + 5 * d,
          en: `Add ${d} each step`,
          ar: `أضف ${d} في كل خطوة`
        });
        // Geometric ×2 or ×3
        const g0 = randInt(2, 6), r = Math.random() < 0.6 ? 2 : 3;
        pool.push({
          terms: [g0, g0 * r, g0 * r * r, g0 * r ** 3],
          ans: g0 * r ** 4,
          en: `Multiply by ${r} each step`,
          ar: `اضرب في ${r} في كل خطوة`
        });
        // Perfect squares shifted
        const off = randInt(0, 7);
        const k0 = randInt(2, 5);
        pool.push({
          terms: [0, 1, 2, 3, 4].map((i) => (k0 + i) ** 2 + off),
          ans: (k0 + 5) ** 2 + off,
          en: off ? `n² + ${off}` : "Consecutive squares (n²)",
          ar: off ? `مربع العدد + ${off}` : "مربعات الأعداد المتتالية"
        });
      } else if (tier === "sharp") {
        // Increasing differences: +2, +4, +6, +8...
        const s = randInt(2, 12), step = randInt(2, 4);
        const seq = [s];
        for (let i = 1; i <= 5; i++) seq.push(seq[i - 1] + step * i);
        pool.push({
          terms: seq.slice(0, 5),
          ans: seq[5],
          en: `Differences grow by +${step} (+${step}, +${step * 2}, +${step * 3}...)`,
          ar: `تزداد الفروق بمقدار +${step} في كل مرة`
        });
        // Fibonacci variant
        const a = randInt(1, 5), b = randInt(2, 7);
        const f = [a, b];
        for (let i = 2; i <= 5; i++) f.push(f[i - 1] + f[i - 2]);
        pool.push({
          terms: f.slice(0, 5),
          ans: f[5],
          en: "Sum of the previous two numbers",
          ar: "مجموع الرقمين السابقين"
        });
        // ×2 + c
        const x0 = randInt(2, 6), c = randInt(1, 4);
        const m = [x0];
        for (let i = 1; i <= 4; i++) m.push(m[i - 1] * 2 + c);
        pool.push({
          terms: m.slice(0, 4),
          ans: m[4],
          en: `Double and add ${c} (×2 + ${c})`,
          ar: `اضرب في 2 ثم أضف ${c}`
        });
      } else {
        // Primes
        const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];
        const pi = randInt(0, primes.length - 6);
        pool.push({
          terms: primes.slice(pi, pi + 5),
          ans: primes[pi + 5],
          en: "Consecutive prime numbers",
          ar: "أعداد أولية متتالية"
        });
        // Cubes - n or n³
        const c0 = randInt(1, 3);
        const sub = Math.random() < 0.5;
        pool.push({
          terms: [0, 1, 2, 3, 4].map((i) => { const n = c0 + i; return sub ? n ** 3 - n : n ** 3; }),
          ans: (() => { const n = c0 + 5; return sub ? n ** 3 - n : n ** 3; })(),
          en: sub ? "n³ − n" : "Consecutive cubes (n³)",
          ar: sub ? "مكعب العدد − العدد" : "مكعبات الأعداد المتتالية"
        });
        // Alternating ×2, +3
        const a0 = randInt(2, 6), add = randInt(3, 7);
        const alt = [a0];
        for (let i = 1; i <= 5; i++) alt.push(i % 2 === 1 ? alt[i - 1] * 2 : alt[i - 1] + add);
        pool.push({
          terms: alt.slice(0, 5),
          ans: alt[5],
          en: `Alternating rule: ×2, then +${add}`,
          ar: `قاعدة متناوبة: ×2 ثم +${add}`
        });
        // Quadratic n² + n
        const q0 = randInt(1, 4);
        pool.push({
          terms: [0, 1, 2, 3, 4].map((i) => { const n = q0 + i; return n * n + n; }),
          ans: (q0 + 5) ** 2 + (q0 + 5),
          en: "n × (n + 1) — oblong numbers",
          ar: "ن × (ن + 1) — متتالية الأعداد المستطيلة"
        });
      }

      const pick = pool[randInt(0, pool.length - 1)];
      const opts = new Set([pick.ans]);
      while (opts.size < 4) {
        const delta = randInt(1, Math.max(4, Math.round(Math.abs(pick.ans) * 0.16))) * (Math.random() < 0.5 ? -1 : 1);
        const cand = pick.ans + delta;
        if (cand !== pick.ans && cand > 0) opts.add(cand);
      }
      return { ...pick, options: [...opts].sort(() => Math.random() - 0.5) };
    }

    function nextQ() {
      current = buildQuestion();
      answered = false;
      const msg = document.getElementById("seqMsg");
      if (msg) { msg.textContent = ""; msg.className = "mg-feedback"; }
      render();
    }

    function render() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("seqStreak", String(streak));
      set("seqBest", String(getNum(BEST_KEY)));
      set("seqNextBtn", d.next);

      const strip = document.getElementById("seqTerms");
      if (strip && current) {
        strip.innerHTML = "";
        current.terms.forEach((t) => {
          const s = document.createElement("span");
          s.className = "seq-term";
          s.textContent = String(t);
          strip.appendChild(s);
        });
        const q = document.createElement("span");
        q.className = "seq-term seq-term--blank";
        q.textContent = answered ? String(current.ans) : "?";
        strip.appendChild(q);
      }

      const optWrap = document.getElementById("seqOptions");
      if (optWrap && current) {
        optWrap.innerHTML = "";
        current.options.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "speed-opt-btn";
          btn.textContent = String(opt);
          btn.disabled = answered;
          btn.addEventListener("click", () => {
            if (answered) return;
            answered = true;
            const lang = getLang();
            const msg = document.getElementById("seqMsg");
            const ruleTxt = lang === "ar" ? current.ar : current.en;
            if (opt === current.ans) {
              streak += 1;
              if (streak > getNum(BEST_KEY)) setNum(BEST_KEY, streak);
              SFX.good();
              if (msg) {
                msg.textContent = `${d.seqGood} ${d.seqRule} ${ruleTxt}`;
                msg.className = "mg-feedback is-good";
              }
            } else {
              streak = 0;
              SFX.bad();
              if (msg) {
                msg.textContent = `${d.seqBad} ${current.ans} · ${ruleTxt}`;
                msg.className = "mg-feedback is-bad";
              }
            }
            render();
          });
          optWrap.appendChild(btn);
        });
      }

      document.querySelectorAll("#seqLevels [data-tier]").forEach((b) => {
        const k = b.getAttribute("data-tier");
        b.classList.toggle("is-active", k === tier);
        b.textContent = k === "warm" ? d.seqWarm : k === "sharp" ? d.seqSharp : d.seqGenius;
      });
    }

    function applyLang() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("seqTitle", d.seqTitle);
      set("seqSub", d.seqSub);
      set("seqStreakLbl", d.streak);
      set("seqBestLbl", d.best);
      render();
    }

    function init() {
      document.querySelectorAll("#seqLevels [data-tier]").forEach((b) => {
        b.addEventListener("click", () => {
          tier = b.getAttribute("data-tier") || "warm";
          nextQ();
        });
      });
      document.getElementById("seqNextBtn")?.addEventListener("click", nextQ);
      nextQ();
      applyLang();
    }

    return { init, applyLang };
  })();

  /* =========================================================
     4. MAGIC SQUARE (3×3 & 4×4 with Live Sum Guides)
     ========================================================= */
  const MagicSquare = (() => {
    const WINS_KEY = "rehaf_magic_wins_v1";
    const BASE3 = [[8, 1, 6], [3, 5, 7], [4, 9, 2]];
    const BASE4 = [
      [16, 3, 2, 13],
      [5, 10, 11, 8],
      [9, 6, 7, 12],
      [4, 15, 14, 1]
    ];

    let size = 3;
    let sol = [];
    let given = [];
    let user = [];
    let targetSum = 15;
    let sel = null;
    let minVal = 1;
    let maxVal = 9;

    function transform(mat) {
      let m = mat.map((r) => r.slice());
      const rot = randInt(0, 3);
      for (let k = 0; k < rot; k++) {
        m = m[0].map((_, c) => m.map((row) => row[c]).reverse());
      }
      if (Math.random() < 0.5) m.reverse();
      const shift = size === 3 ? randInt(0, 6) : randInt(0, 4);
      return { mat: m.map((r) => r.map((v) => v + shift)), shift };
    }

    function generate() {
      const { mat, shift } = transform(size === 3 ? BASE3 : BASE4);
      sol = mat;
      minVal = 1 + shift;
      maxVal = size * size + shift;
      targetSum = (size === 3 ? 15 : 34) + size * shift;
      const keep = size === 3 ? 3 : 6;
      const coords = [];
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) coords.push([r, c]);
      coords.sort(() => Math.random() - 0.5);
      given = Array.from({ length: size }, () => Array(size).fill(false));
      user = Array.from({ length: size }, () => Array(size).fill(0));
      coords.slice(0, keep).forEach(([r, c]) => {
        given[r][c] = true;
        user[r][c] = sol[r][c];
      });
      sel = null;
      const msg = document.getElementById("magMsg");
      if (msg) { msg.textContent = ""; msg.className = "mg-feedback"; }
      render();
    }

    function sumStats() {
      const rows = user.map((r) => r.reduce((a, b) => a + b, 0));
      const cols = Array.from({ length: size }, (_, c) => user.reduce((a, r) => a + r[c], 0));
      const d1 = user.reduce((a, r, i) => a + r[i], 0);
      const d2 = user.reduce((a, r, i) => a + r[size - 1 - i], 0);
      const all = user.flat();
      const filled = all.every((v) => v > 0);
      const uniq = new Set(all.filter((v) => v > 0)).size === all.filter((v) => v > 0).length;
      const solved = filled && uniq && rows.every((s) => s === targetSum) && cols.every((s) => s === targetSum) && d1 === targetSum && d2 === targetSum;
      return { rows, cols, d1, d2, uniq, solved };
    }

    function render() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("magTargetVal", String(targetSum));
      set("magWins", String(getNum(WINS_KEY)));
      set("magRangeLbl", `${minVal}–${maxVal}`);

      const board = document.getElementById("magBoard");
      if (board) {
        const { rows, cols, d1, d2 } = sumStats();
        board.style.gridTemplateColumns = `repeat(${size + 1}, minmax(0, 1fr))`;
        board.innerHTML = "";

        const makeSum = (val) => {
          const el = document.createElement("div");
          el.className = "mag-sum" + (val === targetSum ? " is-ok" : val > targetSum ? " is-over" : "");
          el.textContent = val ? String(val) : "·";
          return el;
        };

        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "mag-cell" + (given[r][c] ? " is-given" : "") + (sel && sel[0] === r && sel[1] === c ? " is-selected" : "");
            btn.textContent = user[r][c] ? String(user[r][c]) : "";
            btn.disabled = given[r][c];
            btn.addEventListener("click", () => { sel = [r, c]; render(); });
            board.appendChild(btn);
          }
          board.appendChild(makeSum(rows[r]));
        }
        // Bottom row: col sums + main diagonal indicator
        for (let c = 0; c < size; c++) board.appendChild(makeSum(cols[c]));
        const diagEl = document.createElement("div");
        diagEl.className = "mag-sum mag-sum--diag" + (d1 === targetSum && d2 === targetSum ? " is-ok" : "");
        diagEl.textContent = `↘${d1} ↙${d2}`;
        board.appendChild(diagEl);
      }

      document.querySelectorAll("#magSizes [data-msize]").forEach((b) => {
        const s = Number(b.getAttribute("data-msize"));
        b.classList.toggle("is-active", s === size);
        b.textContent = s === 3 ? d.magEasy : d.magHard;
      });
    }

    function applyInput() {
      const inp = document.getElementById("magNumInput");
      if (!sel || !inp) return;
      const val = Math.round(Number(inp.value));
      const [r, c] = sel;
      if (!val || val < minVal || val > maxVal) return;
      user[r][c] = val;
      inp.value = "";
      SFX.tap();
      const { solved, uniq } = sumStats();
      const msg = document.getElementById("magMsg");
      if (solved) {
        setNum(WINS_KEY, getNum(WINS_KEY) + 1);
        SFX.win();
        if (msg) { msg.textContent = I18N[getLang()].magWin; msg.className = "mg-feedback is-good"; }
      } else if (!uniq && msg) {
        msg.textContent = I18N[getLang()].magNoDup;
        msg.className = "mg-feedback is-bad";
      } else if (msg) {
        msg.textContent = "";
      }
      render();
    }

    function applyLang() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("magTitle", d.magTitle);
      set("magSub", d.magSub);
      set("magTargetLbl", d.magTarget);
      set("magWinsLbl", d.wins);
      set("magCheckBtn", d.check);
      set("magHintBtn", d.hint);
      set("magNewBtn", d.newBtn);
      render();
    }

    function init() {
      document.querySelectorAll("#magSizes [data-msize]").forEach((b) => {
        b.addEventListener("click", () => {
          size = Number(b.getAttribute("data-msize")) || 3;
          generate();
        });
      });
      document.getElementById("magSetBtn")?.addEventListener("click", applyInput);
      document.getElementById("magNumInput")?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); applyInput(); }
      });
      document.getElementById("magEraseBtn")?.addEventListener("click", () => {
        if (!sel || given[sel[0]][sel[1]]) return;
        user[sel[0]][sel[1]] = 0;
        render();
      });
      document.getElementById("magCheckBtn")?.addEventListener("click", () => {
        const { solved, uniq } = sumStats();
        const msg = document.getElementById("magMsg");
        const d = I18N[getLang()];
        if (solved) {
          setNum(WINS_KEY, getNum(WINS_KEY) + 1);
          SFX.win();
          if (msg) { msg.textContent = d.magWin; msg.className = "mg-feedback is-good"; }
        } else {
          SFX.bad();
          if (msg) { msg.textContent = uniq ? d.magBad : d.magNoDup; msg.className = "mg-feedback is-bad"; }
        }
        render();
      });
      document.getElementById("magHintBtn")?.addEventListener("click", () => {
        const empties = [];
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (!given[r][c] && user[r][c] !== sol[r][c]) empties.push([r, c]);
          }
        }
        if (!empties.length) return;
        const [r, c] = empties[randInt(0, empties.length - 1)];
        user[r][c] = sol[r][c];
        sel = [r, c];
        SFX.tap();
        const { solved } = sumStats();
        if (solved) {
          setNum(WINS_KEY, getNum(WINS_KEY) + 1);
          SFX.win();
          const msg = document.getElementById("magMsg");
          if (msg) { msg.textContent = I18N[getLang()].magWin; msg.className = "mg-feedback is-good"; }
        }
        render();
      });
      document.getElementById("magNewBtn")?.addEventListener("click", generate);
      generate();
      applyLang();
    }

    return { init, applyLang };
  })();

  function applyAllLang() {
    const d = I18N[getLang()];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("adultShelfTitle", d.sectionTitle);
    set("adultShelfBadge", d.sectionBadge);
    set("tileKenTitle", d.cardKenTitle); set("tileKenDesc", d.cardKenDesc);
    set("tileNerdTitle", d.cardNerdTitle); set("tileNerdDesc", d.cardNerdDesc);
    set("tileSeqTitle", d.cardSeqTitle); set("tileSeqDesc", d.cardSeqDesc);
    set("tileMagTitle", d.cardMagTitle); set("tileMagDesc", d.cardMagDesc);
    KenKen.applyLang();
    Nerdle.applyLang();
    Sequences.applyLang();
    MagicSquare.applyLang();
  }

  document.addEventListener("DOMContentLoaded", () => {
    KenKen.init();
    Nerdle.init();
    Sequences.init();
    MagicSquare.init();

    document.querySelectorAll(".arcade-game-tile[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeId = btn.getAttribute("data-game") || "run";
      });
    });

    document.getElementById("arcadeLangBtn")?.addEventListener("click", () => {
      setTimeout(applyAllLang, 15);
    });

    applyAllLang();
  });
})();
