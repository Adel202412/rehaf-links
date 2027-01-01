/* =========================================================
   REHAF Secret Arcade — 5 Cartoon Math Games
   1. Speed Math Dash   (60s mental math + streaks)
   2. 2048 Slide        (bouncy tile merge + swipe + undo)
   3. Make the Target   (combine numbers with + - × ÷)
   4. Cross-Sums        (mini Kakuro across/down clues)
   5. Math Gate Runner  (endless Cartoon R equation gates)
   Bilingual EN/AR, localStorage high scores, Web Audio FX.
   ========================================================= */
(() => {
  const LANG_KEY = "rehaf_lang";
  const MUTE_KEY = "rehaf_arcade_mute_v1";
  const INK = "#103630";

  const I18N = {
    en: {
      speedTitle: "Speed Math Dash",
      speedSub: "Answer fast for 60s! Build streaks for bonus points & time.",
      easy: "Easy", medium: "Medium", hard: "Hard",
      start: "Start!", playAgain: "Play Again", score: "SCORE", streak: "STREAK", time: "TIME", best: "BEST",
      correct: "AWESOME!", wrong: "Oops!", timeUp: "Time's Up!",
      slideTitle: "2048 Slide",
      slideSub: "Swipe or use arrows to merge matching numbers into 2048!",
      undo: "Undo", newBtn: "New", win2048: "You hit 2048!", keepGoing: "Keep Going", gameOver: "No More Moves!",
      targetTitle: "Make the Target",
      targetSub: "Tap a number, pick an operator, tap another number to match the target!",
      goal: "TARGET", hint: "Hint", reset: "Reset", next: "Next", solved: "Solved!", skip: "New",
      hintPrefix: "Try:", pickHint: "Tap 2 numbers with an operator",
      kakuroTitle: "Cross-Sums",
      kakuroSub: "Fill empty cells with 1–9 (no repeats in a run) so each clue adds up!",
      puzzle: "Puzzle", check: "Check", clear: "Clear", solvedAll: "Puzzle Complete!",
      keepTrying: "Check red clues or duplicates",
      gateTitle: "Math Gate Runner",
      gateSub: "Tap / Space to switch lanes and jump Cartoon R through the right answer!",
      gateStart: "Run!", gateHint: "Tap canvas / Up & Down / Space to switch lanes",
      gateOver: "Crash! Try Again", lives: "LIVES",
      shelfTitle: "Choose a Game",
      cardRun: "REHAF Run", cardRunDesc: "3-level cartoon jump",
      cardSpeed: "Speed Math", cardSpeedDesc: "60s mental math dash",
      card2048: "2048 Slide", card2048Desc: "Merge to 2048",
      cardTarget: "Make Target", cardTargetDesc: "Combine with + − × ÷",
      cardKakuro: "Cross-Sums", cardKakuroDesc: "Mini Kakuro sums",
      cardGate: "Math Gates", cardGateDesc: "Endless R runner",
      cardSudoku: "Sudoku Break", cardSudokuDesc: "Easy · Medium · Hard",
      play: "Play", open: "Active",
      footer: "🤫 Secret REHAF Arcade! Tap the Sudoku icon 3 times anytime on the homepage to return."
    },
    ar: {
      speedTitle: "تحدي الحساب السريع",
      speedSub: "أجب بسرعة خلال 60 ثانية! كوّن سلسلة إجابات صحيحة لنقاط ووقت إضافي.",
      easy: "سهل", medium: "متوسط", hard: "صعب",
      start: "ابدأ!", playAgain: "العب مجدداً", score: "النقاط", streak: "السلسلة", time: "الوقت", best: "الأفضل",
      correct: "ممتاز!", wrong: "خطأ!", timeUp: "انتهى الوقت!",
      slideTitle: "تجميع 2048",
      slideSub: "اسحب أو استخدم الأسهم لدمج الأرقام المتشابهة والوصول إلى 2048!",
      undo: "تراجع", newBtn: "جديد", win2048: "وصلت إلى 2048!", keepGoing: "أكمل", gameOver: "انتهت الحركات!",
      targetTitle: "اصنع الرقم المطلوب",
      targetSub: "اختر رقماً ثم عملية ثم رقماً آخر لتصل إلى الرقم المستهدف!",
      goal: "الهدف", hint: "تلميح", reset: "إعادة", next: "التالي", solved: "رائع! تم الحل", skip: "جديد",
      hintPrefix: "جرّب:", pickHint: "اختر رقمين مع عملية حسابية",
      kakuroTitle: "مربعات الجمع",
      kakuroSub: "املأ الخانات بأرقام 1–9 دون تكرار ليطابق المجموع كل تلميح!",
      puzzle: "لغز", check: "تحقق", clear: "مسح", solvedAll: "أحسنت! تم الحل",
      keepTrying: "راجع الخانات الحمراء أو المكررة",
      gateTitle: "بوابات الرياضيات",
      gateSub: "اضغط لتبديل المسار وتمرير حرف R من الإجابة الصحيحة!",
      gateStart: "انطلق!", gateHint: "اضغط على الشاشة أو السهم العلوي/السفلي أو المسافة",
      gateOver: "حاول مجدداً!", lives: "المحاولات",
      shelfTitle: "اختر لعبة",
      cardRun: "سباق حرف R", cardRunDesc: "3 مراحل كرتونية",
      cardSpeed: "الحساب السريع", cardSpeedDesc: "تحدي 60 ثانية",
      card2048: "تجميع 2048", card2048Desc: "ادمج الأرقام",
      cardTarget: "الرقم الهدف", cardTargetDesc: "استخدم + − × ÷",
      cardKakuro: "مربعات الجمع", cardKakuroDesc: "كاكورو مبسّط",
      cardGate: "بوابات الحساب", cardGateDesc: "جري لا نهائي",
      cardSudoku: "سودوكو", cardSudokuDesc: "سهل · متوسط · صعب",
      play: "العب", open: "نشط",
      footer: "🤫 صفحة ألعاب رَهَف السرية! اضغط أيقونة السودوكو 3 مرات في الرئيسية للعودة."
    }
  };

  function getLang() {
    try { return localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en"; }
    catch { return "en"; }
  }
  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === "1"; }
    catch { return false; }
  }

  let audioCtx = null;
  function beep(freq, endFreq, dur, type = "triangle", gain = 0.08, delay = 0) {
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
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  const SFX = {
    good: () => { beep(523, 523, 0.07, "triangle", 0.08, 0); beep(784, 784, 0.13, "triangle", 0.08, 0.06); },
    bad: () => beep(210, 120, 0.16, "sawtooth", 0.06),
    pop: () => beep(360, 560, 0.08, "sine", 0.07),
    win: () => {
      beep(523.25, 523.25, 0.11, "triangle", 0.08, 0);
      beep(659.25, 659.25, 0.11, "triangle", 0.08, 0.09);
      beep(783.99, 783.99, 0.12, "triangle", 0.08, 0.18);
      beep(1046.5, 1046.5, 0.36, "triangle", 0.09, 0.27);
    },
    lose: () => {
      beep(293.66, 293.66, 0.24, "sawtooth", 0.055, 0);
      beep(277.18, 277.18, 0.24, "sawtooth", 0.055, 0.26);
      beep(261.63, 261.63, 0.24, "sawtooth", 0.055, 0.52);
      beep(246.94, 212, 0.62, "sawtooth", 0.06, 0.78);
    }
  };

  function getNum(key) {
    try { return Number(localStorage.getItem(key)) || 0; } catch { return 0; }
  }
  function setNum(key, val) {
    try { localStorage.setItem(key, String(val)); } catch {}
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let activeGameId = "run";

  /* =========================================================
     GAME 1: SPEED MATH DASH
     ========================================================= */
  const SpeedMath = (() => {
    let diff = "easy";
    let running = false;
    let score = 0;
    let streak = 0;
    let timeLeft = 60;
    let timerId = null;
    let current = null;
    let bestKey = () => `rehaf_speed_best_${diff}`;

    function makeQuestion() {
      let a, b, op, ans;
      if (diff === "easy") {
        op = Math.random() < 0.5 ? "+" : "−";
        a = randInt(2, 18);
        b = randInt(1, 15);
        if (op === "−" && b > a) [a, b] = [b, a];
        ans = op === "+" ? a + b : a - b;
      } else if (diff === "medium") {
        const r = Math.random();
        if (r < 0.36) { op = "+"; a = randInt(12, 48); b = randInt(8, 39); ans = a + b; }
        else if (r < 0.7) { op = "−"; a = randInt(25, 79); b = randInt(8, 39); if (b > a) [a, b] = [b, a]; ans = a - b; }
        else { op = "×"; a = randInt(2, 12); b = randInt(2, 12); ans = a * b; }
      } else {
        const r = Math.random();
        if (r < 0.28) { op = "+"; a = randInt(45, 190); b = randInt(25, 140); ans = a + b; }
        else if (r < 0.54) { op = "−"; a = randInt(80, 220); b = randInt(25, 110); ans = a - b; }
        else if (r < 0.78) { op = "×"; a = randInt(6, 16); b = randInt(4, 12); ans = a * b; }
        else { op = "÷"; b = randInt(3, 12); ans = randInt(4, 15); a = b * ans; }
      }
      const opts = new Set([ans]);
      while (opts.size < 4) {
        const delta = randInt(1, Math.max(4, Math.round(Math.abs(ans) * 0.22))) * (Math.random() < 0.5 ? -1 : 1);
        const cand = ans + delta;
        if (cand >= 0 && cand !== ans) opts.add(cand);
      }
      return { text: `${a} ${op} ${b} = ?`, ans, options: shuffle([...opts]) };
    }

    function stop() {
      running = false;
      if (timerId) { clearInterval(timerId); timerId = null; }
    }

    function renderStats() {
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("speedScore", String(score));
      set("speedStreak", streak > 1 ? `×${Math.min(4, 1 + Math.floor(streak / 3))} (${streak})` : String(streak));
      set("speedTime", `${Math.max(0, timeLeft)}s`);
      set("speedBest", String(getNum(bestKey())));
    }

    function showFeedback(text, kind) {
      const el = document.getElementById("speedFeedback");
      const rEl = document.getElementById("speedRBadge");
      if (el) {
        el.textContent = text;
        el.className = `mg-feedback is-${kind}`;
      }
      if (rEl) {
        rEl.classList.remove("is-cheer", "is-oops");
        void rEl.offsetWidth;
        rEl.classList.add(kind === "good" ? "is-cheer" : "is-oops");
      }
    }

    function renderQuestion() {
      const qEl = document.getElementById("speedQuestion");
      const grid = document.getElementById("speedOptions");
      if (!current || !qEl || !grid) return;
      qEl.textContent = current.text;
      grid.innerHTML = "";
      current.options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "speed-opt-btn";
        btn.textContent = String(opt);
        btn.addEventListener("click", () => {
          if (!running) return;
          const dict = I18N[getLang()];
          if (opt === current.ans) {
            streak += 1;
            const mult = Math.min(4, 1 + Math.floor(streak / 3));
            score += 10 * mult;
            if (streak % 5 === 0) timeLeft += 2;
            SFX.good();
            showFeedback(streak % 5 === 0 ? `${dict.correct} +2s` : dict.correct, "good");
          } else {
            streak = 0;
            timeLeft = Math.max(0, timeLeft - 2);
            SFX.bad();
            showFeedback(`${dict.wrong} ${current.ans}`, "bad");
          }
          if (score > getNum(bestKey())) setNum(bestKey(), score);
          renderStats();
          if (timeLeft <= 0) { finish(); return; }
          current = makeQuestion();
          renderQuestion();
        });
        grid.appendChild(btn);
      });
    }

    function finish() {
      stop();
      SFX.win();
      if (score > getNum(bestKey())) setNum(bestKey(), score);
      renderStats();
      const startWrap = document.getElementById("speedStartWrap");
      const playWrap = document.getElementById("speedPlayWrap");
      const titleEl = document.getElementById("speedStartTitle");
      const btn = document.getElementById("speedStartBtn");
      const dict = I18N[getLang()];
      if (titleEl) titleEl.textContent = `${dict.timeUp} — ${score}`;
      if (btn) btn.textContent = dict.playAgain;
      if (playWrap) playWrap.hidden = true;
      if (startWrap) startWrap.hidden = false;
    }

    function start() {
      stop();
      score = 0;
      streak = 0;
      timeLeft = 60;
      running = true;
      current = makeQuestion();
      document.getElementById("speedStartWrap").hidden = true;
      document.getElementById("speedPlayWrap").hidden = false;
      const fb = document.getElementById("speedFeedback");
      if (fb) fb.textContent = "";
      renderStats();
      renderQuestion();
      timerId = setInterval(() => {
        if (!running || activeGameId !== "speed" || document.hidden) return;
        timeLeft -= 1;
        renderStats();
        if (timeLeft <= 0) finish();
      }, 1000);
    }

    function applyLang() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("speedTitle", d.speedTitle);
      set("speedSub", d.speedSub);
      set("speedScoreLbl", d.score);
      set("speedStreakLbl", d.streak);
      set("speedTimeLbl", d.time);
      set("speedBestLbl", d.best);
      if (!running) {
        set("speedStartTitle", d.speedTitle);
        set("speedStartBtn", d.start);
      }
      document.querySelectorAll("#speedLevels [data-diff]").forEach((b) => {
        const k = b.getAttribute("data-diff");
        b.textContent = d[k] || k;
        b.classList.toggle("is-active", k === diff);
      });
      renderStats();
    }

    function init() {
      document.querySelectorAll("#speedLevels [data-diff]").forEach((b) => {
        b.addEventListener("click", () => {
          diff = b.getAttribute("data-diff") || "easy";
          stop();
          document.getElementById("speedPlayWrap").hidden = true;
          document.getElementById("speedStartWrap").hidden = false;
          applyLang();
        });
      });
      document.getElementById("speedStartBtn")?.addEventListener("click", start);
      applyLang();
    }

    return { init, applyLang, pause: stop };
  })();

  /* =========================================================
     GAME 2: 2048 SLIDE (Bouncy cartoon tile merge)
     ========================================================= */
  const Game2048 = (() => {
    const BEST_KEY = "rehaf_2048_best_v1";
    let grid = [];
    let score = 0;
    let prev = null;
    let wonShown = false;
    let status = "playing"; // playing | win | over
    let mergedIndices = new Set();
    let newIdx = -1;

    function emptyCells(g) {
      const out = [];
      for (let i = 0; i < 16; i++) if (g[i] === 0) out.push(i);
      return out;
    }

    function spawn(g) {
      const empties = emptyCells(g);
      if (!empties.length) return -1;
      const idx = empties[Math.floor(Math.random() * empties.length)];
      g[idx] = Math.random() < 0.88 ? 2 : 4;
      return idx;
    }

    function reset() {
      grid = new Array(16).fill(0);
      score = 0;
      prev = null;
      wonShown = false;
      status = "playing";
      mergedIndices.clear();
      spawn(grid);
      newIdx = spawn(grid);
      render();
    }

    function slideLine(line) {
      const vals = line.filter((v) => v !== 0);
      const out = [];
      const mergedPos = [];
      let gain = 0;
      for (let i = 0; i < vals.length; i++) {
        if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
          const v = vals[i] * 2;
          out.push(v);
          mergedPos.push(out.length - 1);
          gain += v;
          i++;
        } else {
          out.push(vals[i]);
        }
      }
      while (out.length < 4) out.push(0);
      return { out, gain, mergedPos };
    }

    function canMove(g) {
      if (emptyCells(g).length > 0) return true;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const v = g[r * 4 + c];
          if (c < 3 && v === g[r * 4 + c + 1]) return true;
          if (r < 3 && v === g[(r + 1) * 4 + c]) return true;
        }
      }
      return false;
    }

    function move(dir) {
      if (status !== "playing") return;
      const next = grid.slice();
      let gained = 0;
      let changed = false;
      const mSet = new Set();

      for (let i = 0; i < 4; i++) {
        let idxs = [];
        for (let j = 0; j < 4; j++) {
          if (dir === "left") idxs.push(i * 4 + j);
          else if (dir === "right") idxs.push(i * 4 + (3 - j));
          else if (dir === "up") idxs.push(j * 4 + i);
          else idxs.push((3 - j) * 4 + i);
        }
        const orig = idxs.map((k) => grid[k]);
        const { out, gain, mergedPos } = slideLine(orig);
        gained += gain;
        mergedPos.forEach((p) => mSet.add(idxs[p]));
        idxs.forEach((k, p) => {
          if (orig[p] !== out[p]) changed = true;
          next[k] = out[p];
        });
      }

      if (!changed) return;
      prev = { grid: grid.slice(), score };
      grid = next;
      score += gained;
      if (score > getNum(BEST_KEY)) setNum(BEST_KEY, score);
      mergedIndices = mSet;
      newIdx = spawn(grid);
      if (gained > 0) SFX.pop();

      if (!wonShown && grid.includes(2048)) {
        wonShown = true;
        status = "win";
        SFX.win();
      } else if (!canMove(grid)) {
        status = "over";
        SFX.lose();
      }
      render();
    }

    function render() {
      const board = document.getElementById("g2048Board");
      const scoreEl = document.getElementById("g2048Score");
      const bestEl = document.getElementById("g2048Best");
      const undoBtn = document.getElementById("g2048UndoBtn");
      const overlay = document.getElementById("g2048Overlay");
      const ovTitle = document.getElementById("g2048OvTitle");
      const ovBtn = document.getElementById("g2048OvBtn");
      const d = I18N[getLang()];

      if (scoreEl) scoreEl.textContent = String(score);
      if (bestEl) bestEl.textContent = String(getNum(BEST_KEY));
      if (undoBtn) undoBtn.disabled = !prev;

      if (board) {
        board.innerHTML = "";
        for (let i = 0; i < 16; i++) {
          const v = grid[i];
          const tile = document.createElement("div");
          tile.className = "g2048-cell" + (v ? ` val-${Math.min(2048, v)}` : "");
          if (v && i === newIdx) tile.classList.add("is-new");
          if (v && mergedIndices.has(i)) tile.classList.add("is-merged");
          tile.textContent = v ? String(v) : "";
          board.appendChild(tile);
        }
      }

      if (overlay) {
        if (status === "playing") overlay.hidden = true;
        else {
          overlay.hidden = false;
          if (ovTitle) ovTitle.textContent = status === "win" ? d.win2048 : d.gameOver;
          if (ovBtn) ovBtn.textContent = status === "win" ? d.keepGoing : d.playAgain;
        }
      }
    }

    function applyLang() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("g2048Title", d.slideTitle);
      set("g2048Sub", d.slideSub);
      set("g2048ScoreLbl", d.score);
      set("g2048BestLbl", d.best);
      set("g2048UndoBtn", d.undo);
      set("g2048NewBtn", d.newBtn);
      render();
    }

    function init() {
      reset();
      document.getElementById("g2048UndoBtn")?.addEventListener("click", () => {
        if (!prev) return;
        grid = prev.grid;
        score = prev.score;
        prev = null;
        status = "playing";
        mergedIndices.clear();
        newIdx = -1;
        render();
      });
      document.getElementById("g2048NewBtn")?.addEventListener("click", reset);
      document.getElementById("g2048OvBtn")?.addEventListener("click", () => {
        if (status === "win") { status = "playing"; render(); }
        else reset();
      });
      document.querySelectorAll("#g2048Pad [data-dir]").forEach((btn) => {
        btn.addEventListener("click", () => move(btn.getAttribute("data-dir")));
      });

      // Touch swipe
      const board = document.getElementById("g2048Board");
      let sx = 0, sy = 0;
      board?.addEventListener("touchstart", (e) => {
        const t = e.touches[0]; sx = t.clientX; sy = t.clientY;
      }, { passive: true });
      board?.addEventListener("touchend", (e) => {
        const t = e.changedTouches[0];
        const dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
        else move(dy > 0 ? "down" : "up");
      }, { passive: true });

      document.addEventListener("keydown", (e) => {
        if (activeGameId !== "slide") return;
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") move("left");
        else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") move("right");
        else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") move("up");
        else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") move("down");
      });

      applyLang();
    }

    return { init, applyLang };
  })();

  /* =========================================================
     GAME 3: MAKE THE TARGET (Always solvable integer math!)
     ========================================================= */
  const TargetGame = (() => {
    const BEST_KEY = "rehaf_target_streak_v1";
    let startNums = [];
    let nums = [];
    let target = 24;
    let solutionStep = "";
    let selectedIdx = -1;
    let selectedOp = null;
    let history = [];
    let streak = 0;
    let solved = false;
    let idSeq = 1;

    function applyOp(a, b, op) {
      if (op === "+") return a + b;
      if (op === "−") return a - b;
      if (op === "×") return a * b;
      if (op === "÷") return b !== 0 && a % b === 0 ? a / b : null;
      return null;
    }

    function generate() {
      for (let attempt = 0; attempt < 40; attempt++) {
        const base = [randInt(2, 9), randInt(2, 9), randInt(2, 9), randInt(2, 10)];
        let work = base.slice();
        const steps = [];
        let ok = true;
        for (let s = 0; s < 3; s++) {
          const i = randInt(0, work.length - 1);
          const a = work.splice(i, 1)[0];
          const j = randInt(0, work.length - 1);
          const b = work.splice(j, 1)[0];
          const ops = ["+", "−", "×"];
          if (b > 1 && a % b === 0) ops.push("÷");
          const op = ops[Math.floor(Math.random() * ops.length)];
          let x = a, y = b;
          if (op === "−" && x < y) [x, y] = [y, x];
          const res = applyOp(x, y, op);
          if (res === null || res <= 0 || res > 160) { ok = false; break; }
          if (s === 0) solutionStep = `${x} ${op} ${y} = ${res}`;
          work.push(res);
          steps.push(`${x} ${op} ${y} = ${res}`);
        }
        const t = work[0];
        if (ok && t >= 10 && t <= 99 && !base.includes(t)) {
          startNums = base;
          target = t;
          resetBoard();
          return;
        }
      }
      startNums = [3, 4, 5, 6];
      target = 24;
      solutionStep = "6 × 4 = 24";
      resetBoard();
    }

    function resetBoard() {
      nums = startNums.map((v) => ({ id: idSeq++, val: v }));
      selectedIdx = -1;
      selectedOp = null;
      history = [];
      solved = false;
      const msg = document.getElementById("targetMsg");
      if (msg) { msg.textContent = I18N[getLang()].pickHint; msg.className = "mg-feedback"; }
      render();
    }

    function render() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("targetGoalVal", String(target));
      set("targetStreak", String(streak));
      set("targetBest", String(getNum(BEST_KEY)));
      const undoBtn = document.getElementById("targetUndoBtn");
      if (undoBtn) undoBtn.disabled = history.length === 0 || solved;

      const wrap = document.getElementById("targetTiles");
      if (wrap) {
        wrap.innerHTML = "";
        nums.forEach((item, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "target-tile" + (idx === selectedIdx ? " is-selected" : "") + (solved && item.val === target ? " is-win" : "");
          btn.textContent = String(item.val);
          btn.disabled = solved;
          btn.addEventListener("click", () => onTileClick(idx));
          wrap.appendChild(btn);
        });
      }
      document.querySelectorAll("#targetOps [data-op]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-op") === selectedOp);
      });
      const nextBtn = document.getElementById("targetNextBtn");
      if (nextBtn) nextBtn.textContent = solved ? d.next : d.skip;
    }

    function onTileClick(idx) {
      if (solved) return;
      if (selectedIdx === -1) {
        selectedIdx = idx;
        SFX.pop();
        render();
        return;
      }
      if (selectedIdx === idx) {
        selectedIdx = -1;
        selectedOp = null;
        render();
        return;
      }
      if (!selectedOp) {
        selectedIdx = idx;
        SFX.pop();
        render();
        return;
      }
      const a = nums[selectedIdx].val;
      const b = nums[idx].val;
      const opUsed = selectedOp;
      const res = applyOp(a, b, opUsed);
      const msg = document.getElementById("targetMsg");
      if (res === null || res < 0) {
        SFX.bad();
        if (msg) { msg.textContent = I18N[getLang()].wrong; msg.className = "mg-feedback is-bad"; }
        selectedOp = null;
        render();
        return;
      }
      history.push(nums.map((x) => ({ ...x })));
      const nextNums = nums.filter((_, i) => i !== selectedIdx && i !== idx);
      nextNums.push({ id: idSeq++, val: res });
      nums = nextNums;
      selectedIdx = -1;
      selectedOp = null;

      if (res === target && nums.length === 1) {
        solved = true;
        streak += 1;
        if (streak > getNum(BEST_KEY)) setNum(BEST_KEY, streak);
        SFX.win();
        if (msg) { msg.textContent = I18N[getLang()].solved; msg.className = "mg-feedback is-good"; }
      } else {
        SFX.pop();
        if (msg) { msg.textContent = `${a} ${opUsed} ${b} = ${res}`; msg.className = "mg-feedback"; }
      }
      render();
    }

    function applyLang() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("targetTitle", d.targetTitle);
      set("targetSub", d.targetSub);
      set("targetGoalLbl", d.goal);
      set("targetStreakLbl", d.streak);
      set("targetBestLbl", d.best);
      set("targetUndoBtn", d.undo);
      set("targetResetBtn", d.reset);
      set("targetHintBtn", d.hint);
      render();
    }

    function init() {
      generate();
      document.querySelectorAll("#targetOps [data-op]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (selectedIdx === -1 || solved) return;
          selectedOp = btn.getAttribute("data-op");
          SFX.pop();
          render();
        });
      });
      document.getElementById("targetUndoBtn")?.addEventListener("click", () => {
        if (!history.length || solved) return;
        nums = history.pop();
        selectedIdx = -1;
        selectedOp = null;
        render();
      });
      document.getElementById("targetResetBtn")?.addEventListener("click", resetBoard);
      document.getElementById("targetHintBtn")?.addEventListener("click", () => {
        const msg = document.getElementById("targetMsg");
        if (msg) { msg.textContent = `${I18N[getLang()].hintPrefix} ${solutionStep}`; msg.className = "mg-feedback is-hint"; }
      });
      document.getElementById("targetNextBtn")?.addEventListener("click", () => {
        if (!solved) streak = 0;
        generate();
      });
      applyLang();
    }

    return { init, applyLang };
  })();

  /* =========================================================
     GAME 4: CROSS-SUMS (Mini Kakuro — 6 verified puzzles!)
     ========================================================= */
  const CrossSums = (() => {
    const DONE_KEY = "rehaf_kakuro_done_v1";
    // Each puzzle is a verified solution grid; 0 = solid clue/wall cell
    const PUZZLES = [
      [
        [0, 0, 0, 0],
        [0, 3, 1, 0],
        [0, 4, 2, 0],
        [0, 0, 0, 0]
      ].slice(0, 3).map((r) => r.slice(0, 3)),
      [
        [0, 0, 0, 0],
        [0, 4, 2, 1],
        [0, 1, 3, 2],
        [0, 2, 1, 4]
      ],
      [
        [0, 0, 0, 0],
        [0, 6, 3, 0],
        [0, 4, 1, 5],
        [0, 0, 2, 7]
      ],
      [
        [0, 0, 0, 0],
        [0, 7, 2, 4],
        [0, 3, 5, 1],
        [0, 8, 6, 0]
      ],
      [
        [0, 0, 0, 0, 0],
        [0, 8, 1, 3, 0],
        [0, 2, 6, 4, 1],
        [0, 0, 9, 2, 5],
        [0, 0, 0, 7, 3]
      ],
      [
        [0, 0, 0, 0, 0],
        [0, 5, 9, 2, 0],
        [0, 3, 7, 6, 1],
        [0, 4, 1, 8, 3],
        [0, 0, 4, 5, 2]
      ]
    ];

    function buildClues(sol) {
      const N = sol.length;
      const acrossRuns = [];
      const downRuns = [];
      const clues = Array.from({ length: N }, () => Array.from({ length: N }, () => ({})));

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (sol[r][c] !== 0) continue;
          // Across run
          const cellsA = [];
          let sumA = 0;
          for (let cc = c + 1; cc < N && sol[r][cc] !== 0; cc++) {
            cellsA.push([r, cc]);
            sumA += sol[r][cc];
          }
          if (cellsA.length > 0) {
            clues[r][c].across = sumA;
            acrossRuns.push({ r, c, sum: sumA, cells: cellsA });
          }
          // Down run
          const cellsD = [];
          let sumD = 0;
          for (let rr = r + 1; rr < N && sol[rr][c] !== 0; rr++) {
            cellsD.push([rr, c]);
            sumD += sol[rr][c];
          }
          if (cellsD.length > 0) {
            clues[r][c].down = sumD;
            downRuns.push({ r, c, sum: sumD, cells: cellsD });
          }
        }
      }
      return { clues, acrossRuns, downRuns };
    }

    let pIdx = 0;
    let user = [];
    let meta = null;
    let sel = null;

    function loadDone() {
      try { return JSON.parse(localStorage.getItem(DONE_KEY) || "[]"); } catch { return []; }
    }
    function markDone(idx) {
      const arr = new Set(loadDone());
      arr.add(idx);
      try { localStorage.setItem(DONE_KEY, JSON.stringify([...arr])); } catch {}
    }

    function loadPuzzle(idx) {
      pIdx = idx;
      const sol = PUZZLES[pIdx];
      meta = buildClues(sol);
      user = sol.map((row) => row.map(() => 0));
      sel = null;
      const msg = document.getElementById("kakuroMsg");
      if (msg) { msg.textContent = ""; msg.className = "mg-feedback"; }
      render();
    }

    function checkRuns() {
      const badCells = new Set();
      let allFilled = true;
      const sol = PUZZLES[pIdx];
      for (let r = 0; r < sol.length; r++) {
        for (let c = 0; c < sol.length; c++) {
          if (sol[r][c] !== 0 && user[r][c] === 0) allFilled = false;
        }
      }
      const inspect = (run) => {
        const vals = run.cells.map(([r, c]) => user[r][c]).filter((v) => v > 0);
        const sum = vals.reduce((a, b) => a + b, 0);
        const hasDup = new Set(vals).size !== vals.length;
        const full = vals.length === run.cells.length;
        const bad = hasDup || sum > run.sum || (full && sum !== run.sum);
        if (bad) run.cells.forEach(([r, c]) => badCells.add(`${r},${c}`));
        return !bad && full;
      };
      const okA = meta.acrossRuns.every(inspect);
      const okD = meta.downRuns.every(inspect);
      return { badCells, solved: allFilled && okA && okD };
    }

    function render() {
      const sol = PUZZLES[pIdx];
      const N = sol.length;
      const board = document.getElementById("kakuroBoard");
      const selector = document.getElementById("kakuroSelector");
      const done = loadDone();
      const d = I18N[getLang()];

      if (selector) {
        selector.innerHTML = "";
        PUZZLES.forEach((_, i) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "kakuro-puz-btn" + (i === pIdx ? " is-active" : "") + (done.includes(i) ? " is-done" : "");
          btn.textContent = done.includes(i) ? `${i + 1} ✓` : `${i + 1}`;
          btn.addEventListener("click", () => loadPuzzle(i));
          selector.appendChild(btn);
        });
      }

      if (!board) return;
      board.style.gridTemplateColumns = `repeat(${N}, minmax(0, 1fr))`;
      board.innerHTML = "";
      const { badCells } = checkRuns();

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (sol[r][c] === 0) {
            const cl = meta.clues[r][c];
            const el = document.createElement("div");
            el.className = "kakuro-clue" + (cl.across || cl.down ? " has-clue" : "");
            if (cl.across || cl.down) {
              el.innerHTML = `${cl.across ? `<span class="kc-a">${cl.across}</span>` : ""}${cl.down ? `<span class="kc-d">${cl.down}</span>` : ""}`;
            }
            board.appendChild(el);
          } else {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "kakuro-cell";
            if (sel && sel[0] === r && sel[1] === c) btn.classList.add("is-selected");
            if (badCells.has(`${r},${c}`)) btn.classList.add("is-bad");
            btn.textContent = user[r][c] ? String(user[r][c]) : "";
            let cHold = 0, cx = 0, cy = 0, cSup = 0;
            const cClr = () => { if (cHold) { clearTimeout(cHold); cHold = 0; } };
            const cErase = () => { sel = [r, c]; setDigit(0); };
            btn.addEventListener("pointerdown", (e) => {
              if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
              if (!user[r][c]) return;
              cClr();
              cx = e.clientX; cy = e.clientY;
              cHold = setTimeout(() => {
                cHold = 0;
                if (!btn.isConnected) return;
                cSup = Date.now();
                try { navigator.vibrate?.(25); } catch {}
                cErase();
              }, 400);
            });
            btn.addEventListener("pointermove", (e) => {
              if (cHold && Math.hypot(e.clientX - cx, e.clientY - cy) > 10) cClr();
            });
            btn.addEventListener("pointerup", cClr);
            btn.addEventListener("pointercancel", cClr);
            btn.addEventListener("pointerleave", cClr);
            btn.addEventListener("contextmenu", (e) => {
              e.preventDefault();
              if (Date.now() - cSup < 800) return;
              cErase();
            });
            btn.addEventListener("click", () => {
              if (Date.now() - cSup < 800) { cSup = 0; return; }
              sel = [r, c];
              render();
            });
            board.appendChild(btn);
          }
        }
      }
      const lbl = document.getElementById("kakuroPuzLabel");
      if (lbl) lbl.textContent = `${d.puzzle} ${pIdx + 1}/${PUZZLES.length}`;
    }

    function setDigit(v) {
      if (!sel) return;
      const [r, c] = sel;
      user[r][c] = v;
      SFX.pop();
      const { solved } = checkRuns();
      const msg = document.getElementById("kakuroMsg");
      if (solved) {
        markDone(pIdx);
        SFX.win();
        if (msg) { msg.textContent = I18N[getLang()].solvedAll; msg.className = "mg-feedback is-good"; }
      } else if (msg) {
        msg.textContent = "";
      }
      render();
    }

    function applyLang() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("kakuroTitle", d.kakuroTitle);
      set("kakuroSub", d.kakuroSub);
      set("kakuroCheckBtn", d.check);
      set("kakuroHintBtn", d.hint);
      set("kakuroClearBtn", d.clear);
      render();
    }

    function init() {
      loadPuzzle(0);
      document.querySelectorAll("#kakuroPad [data-knum]").forEach((btn) => {
        btn.addEventListener("click", () => setDigit(Number(btn.getAttribute("data-knum"))));
      });
      document.getElementById("kakuroCheckBtn")?.addEventListener("click", () => {
        const { solved } = checkRuns();
        const msg = document.getElementById("kakuroMsg");
        const d = I18N[getLang()];
        if (solved) {
          markDone(pIdx);
          SFX.win();
          if (msg) { msg.textContent = d.solvedAll; msg.className = "mg-feedback is-good"; }
        } else {
          SFX.bad();
          if (msg) { msg.textContent = d.keepTrying; msg.className = "mg-feedback is-bad"; }
        }
        render();
      });
      document.getElementById("kakuroHintBtn")?.addEventListener("click", () => {
        const sol = PUZZLES[pIdx];
        const empties = [];
        for (let r = 0; r < sol.length; r++) {
          for (let c = 0; c < sol.length; c++) {
            if (sol[r][c] !== 0 && user[r][c] !== sol[r][c]) empties.push([r, c]);
          }
        }
        if (!empties.length) return;
        const [r, c] = empties[Math.floor(Math.random() * empties.length)];
        sel = [r, c];
        setDigit(sol[r][c]);
      });
      document.getElementById("kakuroClearBtn")?.addEventListener("click", () => loadPuzzle(pIdx));
      document.addEventListener("keydown", (e) => {
        if (activeGameId !== "kakuro" || !sel) return;
        if (e.key >= "1" && e.key <= "9") setDigit(Number(e.key));
        else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") setDigit(0);
      });
      applyLang();
    }

    return { init, applyLang };
  })();

  /* =========================================================
     GAME 5: MATH GATE RUNNER (Endless Cartoon R Equation Gates)
     ========================================================= */
  const GateRunner = (() => {
    const BEST_KEY = "rehaf_gate_best_v1";
    const W = 800, H = 380;
    const LANE_TOP = 138;
    const LANE_BOT = 278;

    let canvas, ctx;
    let running = false;
    let rafId = null;
    let lastTs = 0;
    let score = 0;
    let lives = 3;
    let lane = 1; // 0 = top, 1 = bottom
    let heroY = LANE_BOT;
    let speed = 220;
    let gate = null;
    let t = 0;
    let bursts = [];
    let shake = 0;

    function makeGate() {
      const tier = Math.min(3, Math.floor(score / 40));
      let a, b, op, ans;
      if (tier === 0) {
        op = Math.random() < 0.5 ? "+" : "−";
        a = randInt(2, 12); b = randInt(1, 9);
        if (op === "−" && b > a) [a, b] = [b, a];
        ans = op === "+" ? a + b : a - b;
      } else if (tier === 1) {
        const r = Math.random();
        if (r < 0.5) { op = "×"; a = randInt(2, 9); b = randInt(2, 9); ans = a * b; }
        else { op = "+"; a = randInt(11, 35); b = randInt(7, 25); ans = a + b; }
      } else {
        const r = Math.random();
        if (r < 0.45) { op = "×"; a = randInt(4, 12); b = randInt(3, 12); ans = a * b; }
        else if (r < 0.72) { op = "÷"; b = randInt(2, 10); ans = randInt(3, 12); a = b * ans; }
        else { op = "−"; a = randInt(30, 88); b = randInt(12, 42); ans = a - b; }
      }
      const delta = randInt(1, Math.max(3, Math.round(ans * 0.2))) * (Math.random() < 0.5 ? -1 : 1);
      const wrong = Math.max(0, ans + delta === ans ? ans + 2 : ans + delta);
      const topCorrect = Math.random() < 0.5;
      return {
        x: W + 90,
        eq: `${a} ${op} ${b}`,
        topVal: topCorrect ? ans : wrong,
        botVal: topCorrect ? wrong : ans,
        correctLane: topCorrect ? 0 : 1,
        passed: false
      };
    }

    function updateHud() {
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("gateScore", String(score));
      set("gateLives", "♥".repeat(Math.max(0, lives)) || "—");
      set("gateBest", String(getNum(BEST_KEY)));
    }

    function pause() {
      running = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }

    function start() {
      pause();
      running = true;
      score = 0;
      lives = 3;
      lane = 1;
      heroY = LANE_BOT;
      speed = 225;
      bursts = [];
      gate = makeGate();
      updateHud();
      document.getElementById("gateOverlay").hidden = true;
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    }

    function gameOver() {
      pause();
      SFX.lose();
      if (score > getNum(BEST_KEY)) setNum(BEST_KEY, score);
      updateHud();
      const d = I18N[getLang()];
      document.getElementById("gateOvTitle").textContent = `${d.gateOver} (${score})`;
      document.getElementById("gateStartBtn").textContent = d.playAgain;
      document.getElementById("gateOverlay").hidden = false;
    }

    function drawFrame() {
      if (!ctx) return;
      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);

      // Sunny cartoon sky
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#38bdf8");
      g.addColorStop(0.65, "#bae6fd");
      g.addColorStop(1, "#dcfce7");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Two crisp dashed cartoon lanes
      ctx.fillStyle = "#4ade80";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.fillRect(0, 86, W, H - 86);
      ctx.beginPath(); ctx.moveTo(0, 86); ctx.lineTo(W, 86); ctx.stroke();

      // Middle divider dashes scrolling
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 6;
      ctx.setLineDash([28, 22]);
      ctx.lineDashOffset = t * speed * 0.9;
      ctx.beginPath();
      ctx.moveTo(0, (LANE_TOP + LANE_BOT) / 2);
      ctx.lineTo(W, (LANE_TOP + LANE_BOT) / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Bold equation banner at top
      if (gate) {
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(W / 2 - 125, 16, 250, 56, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = "700 32px 'Fredoka', 'Source Sans 3', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${gate.eq} = ?`, W / 2, 45);

        // Two chunky cartoon answer gates!
        const drawGate = (gy, val, isTop) => {
          ctx.fillStyle = isTop ? "#f472b6" : "#60a5fa";
          ctx.strokeStyle = INK;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.roundRect(gate.x, gy - 44, 92, 88, 18);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.font = "700 32px 'Fredoka', 'Source Sans 3', sans-serif";
          ctx.fillText(String(val), gate.x + 46, gy + 2);
        };
        drawGate(LANE_TOP + 12, gate.topVal, true);
        drawGate(LANE_BOT + 12, gate.botVal, false);
      }

      // Cartoon R Hero!
      const bob = Math.sin(t * 14) * 4;
      ctx.save();
      ctx.translate(150, heroY + 12 + bob);
      // Sneakers
      const sw = Math.sin(t * 16) * 8;
      ctx.fillStyle = "#f97316";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-14 - sw * 0.5, 14, 16, 10, 5);
      ctx.roundRect(2 + sw * 0.5, 14, 16, 10, 5);
      ctx.fill(); ctx.stroke();
      // Body R
      ctx.font = "700 54px 'Fredoka', 'Source Sans 3', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.strokeText("R", 0, -4);
      ctx.fillStyle = "#14b8a6";
      ctx.fillText("R", 0, -4);
      // Eyes
      [-4, 8].forEach((ex) => {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(ex, -11, 5, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(ex + 1.5, -10.5, 2.5, 0, Math.PI * 2); ctx.fill();
      });
      // Safety cap
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -28, 13, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Bursts
      for (const b of bursts) {
        ctx.globalAlpha = Math.max(0, b.life / 0.55);
        ctx.fillStyle = b.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    function loop(ts) {
      if (!running) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.034, (ts - lastTs) / 1000);
      lastTs = ts;
      t += dt;
      if (shake > 0) shake = Math.max(0, shake - dt);

      const targetY = lane === 0 ? LANE_TOP : LANE_BOT;
      heroY += (targetY - heroY) * Math.min(1, dt * 15);

      if (gate) {
        gate.x -= speed * dt;
        if (!gate.passed && gate.x <= 178 && gate.x + 92 >= 126) {
          gate.passed = true;
          if (lane === gate.correctLane) {
            score += 10;
            speed = Math.min(460, speed + 14);
            if (score > getNum(BEST_KEY)) setNum(BEST_KEY, score);
            SFX.good();
            for (let i = 0; i < 12; i++) {
              bursts.push({ x: 170, y: heroY + 8, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, r: 5 + Math.random() * 4, life: 0.55, color: i % 2 ? "#fde047" : "#ffffff" });
            }
          } else {
            lives -= 1;
            shake = 0.25;
            SFX.bad();
            if (lives <= 0) { gameOver(); return; }
          }
          updateHud();
        }
        if (gate.x < -120) gate = makeGate();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life -= dt;
        if (b.life <= 0) bursts.splice(i, 1);
        else { b.x += b.vx * dt; b.y += b.vy * dt; }
      }

      drawFrame();
      rafId = requestAnimationFrame(loop);
    }

    function applyLang() {
      const d = I18N[getLang()];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("gateTitle", d.gateTitle);
      set("gateSub", d.gateSub);
      set("gateScoreLbl", d.score);
      set("gateLivesLbl", d.lives);
      set("gateBestLbl", d.best);
      set("gateHint", d.gateHint);
      if (!running) {
        set("gateOvTitle", d.gateTitle);
        set("gateStartBtn", d.gateStart);
      }
      updateHud();
    }

    function init() {
      canvas = document.getElementById("gateCanvas");
      ctx = canvas ? canvas.getContext("2d") : null;
      gate = makeGate();
      drawFrame();
      document.getElementById("gateStartBtn")?.addEventListener("click", start);
      canvas?.addEventListener("pointerdown", () => {
        if (!running) return;
        lane = lane === 0 ? 1 : 0;
        SFX.pop();
      });
      document.addEventListener("keydown", (e) => {
        if (activeGameId !== "gate" || !running) return;
        if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") { e.preventDefault(); lane = 0; SFX.pop(); }
        else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") { e.preventDefault(); lane = 1; SFX.pop(); }
        else if (e.key === " ") { e.preventDefault(); lane = lane === 0 ? 1 : 0; SFX.pop(); }
      });
      applyLang();
    }

    return { init, applyLang, pause };
  })();

  /* =========================================================
     Arcade Switcher + Locale Sync
     ========================================================= */
  function switchGame(id) {
    activeGameId = id;
    if (id !== "run") window.rehafRunPause?.();
    if (id !== "speed") SpeedMath.pause();
    if (id !== "gate") GateRunner.pause();

    document.querySelectorAll("[data-game-panel]").forEach((panel) => {
      panel.hidden = panel.getAttribute("data-game-panel") !== id;
    });
    document.querySelectorAll(".arcade-game-tile[data-game]").forEach((tile) => {
      const active = tile.getAttribute("data-game") === id;
      tile.classList.toggle("is-selected", active);
      tile.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const stageTop = document.getElementById("arcadeStageAnchor");
    if (stageTop && id !== "run") {
      stageTop.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function applyShelfLang() {
    const d = I18N[getLang()];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("shelfTitle", d.shelfTitle);
    set("tileRunTitle", d.cardRun); set("tileRunDesc", d.cardRunDesc);
    set("tileSpeedTitle", d.cardSpeed); set("tileSpeedDesc", d.cardSpeedDesc);
    set("tile2048Title", d.card2048); set("tile2048Desc", d.card2048Desc);
    set("tileTargetTitle", d.cardTarget); set("tileTargetDesc", d.cardTargetDesc);
    set("tileKakuroTitle", d.cardKakuro); set("tileKakuroDesc", d.cardKakuroDesc);
    set("tileGateTitle", d.cardGate); set("tileGateDesc", d.cardGateDesc);
    set("tileSudokuTitle", d.cardSudoku); set("tileSudokuDesc", d.cardSudokuDesc);
    set("tileSudokuAction", d.play);
    set("arcadeFooterNote", d.footer);

    SpeedMath.applyLang();
    Game2048.applyLang();
    TargetGame.applyLang();
    CrossSums.applyLang();
    GateRunner.applyLang();
  }

  document.addEventListener("DOMContentLoaded", () => {
    SpeedMath.init();
    Game2048.init();
    TargetGame.init();
    CrossSums.init();
    GateRunner.init();

    document.querySelectorAll(".arcade-game-tile[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchGame(btn.getAttribute("data-game") || "run");
      });
    });

    // Sync whenever the header EN/AR button is pressed
    document.getElementById("arcadeLangBtn")?.addEventListener("click", () => {
      setTimeout(applyShelfLang, 10);
    });

    applyShelfLang();
    switchGame("run");
  });
})();
