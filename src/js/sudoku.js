/* =========================================================
   REHAF Sudoku — Clean 9×9 Game (Easy / Medium / Difficult)
   Bilingual (EN / AR), localStorage save & best times.
   ========================================================= */
(() => {
  const STATE_KEY = "rehaf_sudoku_state_v1";
  const BEST_KEY = "rehaf_sudoku_best_v1";

  const LEVELS = {
    easy: { remove: 36, label: { en: "Easy", ar: "سهل" } },
    medium: { remove: 46, label: { en: "Medium", ar: "متوسط" } },
    difficult: { remove: 54, label: { en: "Difficult", ar: "صعب" } }
  };

  const I18N = {
    en: {
      title: "Sudoku Break",
      mistakes: "Mistakes",
      best: "Best",
      none: "—",
      notes: "Notes",
      undo: "Undo",
      hint: "Hint",
      erase: "Erase",
      newGame: "New",
      winTitle: "Puzzle Solved!",
      winSub: (lvl, time, mistakes) =>
        `${lvl} · ${time} · ${mistakes} ${mistakes === 1 ? "mistake" : "mistakes"}`,
      newBest: "New Best Time!",
      playAgain: "Play Again",
      levelsLabel: "Sudoku difficulty",
      boardLabel: "Sudoku 9 by 9 grid",
      padLabel: "Number pad",
      noBest: "—"
    },
    ar: {
      title: "استراحة سودوكو",
      mistakes: "أخطاء",
      best: "الأفضل",
      none: "—",
      notes: "ملاحظات",
      undo: "تراجع",
      hint: "تلميح",
      erase: "مسح",
      newGame: "جديدة",
      winTitle: "أحسنت! تم الحل",
      winSub: (lvl, time, mistakes) => `${lvl} · ${time} · ${mistakes} أخطاء`,
      newBest: "رقم قياسي جديد!",
      playAgain: "العب مجدداً",
      levelsLabel: "مستوى الصعوبة",
      boardLabel: "لوحة سودوكو 9 في 9",
      padLabel: "لوحة الأرقام",
      noBest: "—"
    }
  };

  function getLang() {
    const htmlLang = document.documentElement.lang;
    return htmlLang === "ar" ? "ar" : "en";
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function isSafe(grid, r, c, num) {
    for (let i = 0; i < 9; i++) {
      if (grid[r * 9 + i] === num) return false;
      if (grid[i * 9 + c] === num) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        if (grid[(br + dr) * 9 + (bc + dc)] === num) return false;
      }
    }
    return true;
  }

  function fillGrid(grid) {
    const idx = grid.indexOf(0);
    if (idx === -1) return true;
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const d of digits) {
      if (isSafe(grid, r, c, d)) {
        grid[idx] = d;
        if (fillGrid(grid)) return true;
        grid[idx] = 0;
      }
    }
    return false;
  }

  function countSolutions(grid, limit = 2) {
    let bestIdx = -1;
    let bestCandidates = null;

    for (let i = 0; i < 81; i++) {
      if (grid[i] !== 0) continue;
      const r = Math.floor(i / 9);
      const c = i % 9;
      const cands = [];
      for (let d = 1; d <= 9; d++) {
        if (isSafe(grid, r, c, d)) cands.push(d);
      }
      if (cands.length === 0) return 0;
      if (!bestCandidates || cands.length < bestCandidates.length) {
        bestCandidates = cands;
        bestIdx = i;
        if (cands.length === 1) break;
      }
    }

    if (bestIdx === -1) return 1;

    let count = 0;
    for (const d of bestCandidates) {
      grid[bestIdx] = d;
      count += countSolutions(grid, limit - count);
      grid[bestIdx] = 0;
      if (count >= limit) return count;
    }
    return count;
  }

  function generatePuzzle(difficulty) {
    const targetRemove = (LEVELS[difficulty] || LEVELS.easy).remove;
    const solution = new Array(81).fill(0);
    fillGrid(solution);

    const puzzle = solution.slice();
    const order = shuffle(Array.from({ length: 81 }, (_, i) => i));
    let removed = 0;

    for (const idx of order) {
      if (removed >= targetRemove) break;
      const backup = puzzle[idx];
      puzzle[idx] = 0;
      // Keep puzzle uniquely solvable (fast MRV solver)
      const check = puzzle.slice();
      if (countSolutions(check, 2) !== 1) {
        puzzle[idx] = backup;
      } else {
        removed++;
      }
    }

    return { solution, puzzle };
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function loadBestTimes() {
    try {
      const raw = JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
      return typeof raw === "object" && raw ? raw : {};
    } catch {
      return {};
    }
  }

  function saveBestTime(difficulty, seconds) {
    const best = loadBestTimes();
    const prev = Number(best[difficulty]);
    const isNew = !Number.isFinite(prev) || prev <= 0 || seconds < prev;
    if (isNew) {
      best[difficulty] = seconds;
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(best));
      } catch {
        /* ignore storage quota */
      }
    }
    return { isNew, bestSeconds: isNew ? seconds : prev };
  }

  function emptyNotes() {
    return Array.from({ length: 81 }, () => []);
  }

  let game = null;
  let history = [];
  let selectedIdx = -1;
  let notesMode = false;
  let timerId = null;
  let timerStarted = false;
  let isNewBest = false;
  let lastWrongIdx = -1;
  let lastWrongTimer = null;

  function loadSavedGame() {
    try {
      const raw = JSON.parse(localStorage.getItem(STATE_KEY) || "null");
      if (
        raw &&
        LEVELS[raw.difficulty] &&
        Array.isArray(raw.solution) &&
        raw.solution.length === 81 &&
        Array.isArray(raw.given) &&
        raw.given.length === 81 &&
        Array.isArray(raw.board) &&
        raw.board.length === 81
      ) {
        return {
          difficulty: raw.difficulty,
          solution: raw.solution,
          given: raw.given,
          board: raw.board,
          notes:
            Array.isArray(raw.notes) && raw.notes.length === 81
              ? raw.notes.map((n) => (Array.isArray(n) ? n : []))
              : emptyNotes(),
          mistakes: Number(raw.mistakes) || 0,
          elapsed: Number(raw.elapsed) || 0,
          solved: Boolean(raw.solved)
        };
      }
    } catch {
      /* ignore corrupt storage */
    }
    return null;
  }

  function saveGame() {
    if (!game) return;
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(game));
    } catch {
      /* ignore storage errors */
    }
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    if (timerId || !game || game.solved) return;
    timerStarted = true;
    timerId = setInterval(() => {
      if (!game || game.solved || document.hidden) return;
      game.elapsed += 1;
      const timerEl = document.getElementById("sudokuTimer");
      if (timerEl) timerEl.textContent = formatTime(game.elapsed);
      if (game.elapsed % 5 === 0) saveGame();
    }, 1000);
  }

  function startNewGame(difficulty = game?.difficulty || "easy") {
    const level = LEVELS[difficulty] ? difficulty : "easy";
    stopTimer();
    timerStarted = false;
    isNewBest = false;
    history = [];
    selectedIdx = -1;
    notesMode = false;
    const { solution, puzzle } = generatePuzzle(level);
    game = {
      difficulty: level,
      solution,
      given: puzzle.slice(),
      board: puzzle.slice(),
      notes: emptyNotes(),
      mistakes: 0,
      elapsed: 0,
      solved: false
    };
    saveGame();
    renderAll();
  }

  function pushHistory() {
    if (!game) return;
    history.push({
      board: game.board.slice(),
      notes: game.notes.map((n) => n.slice())
    });
    if (history.length > 60) history.shift();
  }

  function clearPeerNotes(idx, num) {
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    const removeNote = (cellIdx) => {
      const arr = game.notes[cellIdx];
      if (!arr || !arr.length) return;
      const pos = arr.indexOf(num);
      if (pos !== -1) arr.splice(pos, 1);
    };
    for (let i = 0; i < 9; i++) {
      removeNote(r * 9 + i);
      removeNote(i * 9 + c);
    }
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        removeNote((br + dr) * 9 + (bc + dc));
      }
    }
  }

  function checkSolved() {
    for (let i = 0; i < 81; i++) {
      if (game.board[i] !== game.solution[i]) return false;
    }
    return true;
  }

  function toggleNote(num) {
    if (!game || game.solved || selectedIdx < 0) return;
    if (game.given[selectedIdx] !== 0) return;
    if (game.board[selectedIdx] !== 0) return;
    startTimer();
    pushHistory();
    const notes = game.notes[selectedIdx];
    const pos = notes.indexOf(num);
    if (pos !== -1) notes.splice(pos, 1);
    else {
      notes.push(num);
      notes.sort((a, b) => a - b);
    }
    saveGame();
    renderBoard();
    renderControls();
  }

  function handleNumberInput(num) {
    if (!game || game.solved || selectedIdx < 0) return;
    if (game.given[selectedIdx] !== 0) return;

    startTimer();

    if (notesMode) {
      toggleNote(num);
      return;
    }

    if (game.board[selectedIdx] === num) return;

    pushHistory();
    game.notes[selectedIdx] = [];
    game.board[selectedIdx] = num;

    if (num !== game.solution[selectedIdx]) {
      game.mistakes += 1;
      lastWrongIdx = selectedIdx;
      if (lastWrongTimer) clearTimeout(lastWrongTimer);
      lastWrongTimer = setTimeout(() => {
        lastWrongIdx = -1;
        renderBoard();
      }, 450);
    } else {
      clearPeerNotes(selectedIdx, num);
      if (checkSolved()) {
        game.solved = true;
        stopTimer();
        const res = saveBestTime(game.difficulty, game.elapsed);
        isNewBest = res.isNew;
      }
    }

    saveGame();
    renderAll();
  }

  function handleErase() {
    if (!game || game.solved || selectedIdx < 0) return;
    if (game.given[selectedIdx] !== 0) return;
    if (game.board[selectedIdx] === 0 && game.notes[selectedIdx].length === 0) return;

    startTimer();
    pushHistory();
    game.board[selectedIdx] = 0;
    game.notes[selectedIdx] = [];
    saveGame();
    renderBoard();
    renderControls();
  }

  function handleUndo() {
    if (!game || game.solved || history.length === 0) return;
    const prev = history.pop();
    game.board = prev.board;
    game.notes = prev.notes;
    saveGame();
    renderBoard();
    renderControls();
  }

  function handleHint() {
    if (!game || game.solved) return;
    startTimer();

    let target = -1;
    if (
      selectedIdx >= 0 &&
      game.given[selectedIdx] === 0 &&
      game.board[selectedIdx] !== game.solution[selectedIdx]
    ) {
      target = selectedIdx;
    } else {
      const empties = [];
      for (let i = 0; i < 81; i++) {
        if (game.board[i] !== game.solution[i]) empties.push(i);
      }
      if (!empties.length) return;
      target = empties[Math.floor(Math.random() * empties.length)];
    }

    pushHistory();
    selectedIdx = target;
    game.notes[target] = [];
    game.board[target] = game.solution[target];
    clearPeerNotes(target, game.solution[target]);

    if (checkSolved()) {
      game.solved = true;
      stopTimer();
      const res = saveBestTime(game.difficulty, game.elapsed);
      isNewBest = res.isNew;
    }

    saveGame();
    renderAll();
  }

  function renderLocaleAndStats() {
    const lang = getLang();
    const dict = I18N[lang];
    const best = loadBestTimes();
    const bestVal = best[game.difficulty];

    const titleEl = document.getElementById("sudokuTitle");
    const mistakesLabelEl = document.getElementById("sudokuMistakesLabel");
    const mistakesEl = document.getElementById("sudokuMistakes");
    const bestLabelEl = document.getElementById("sudokuBestLabel");
    const bestEl = document.getElementById("sudokuBest");
    const timerEl = document.getElementById("sudokuTimer");
    const levelsWrap = document.getElementById("sudokuLevels");
    const boardEl = document.getElementById("sudokuBoard");
    const padEl = document.getElementById("sudokuPad");

    if (titleEl) titleEl.textContent = dict.title;
    if (mistakesLabelEl) mistakesLabelEl.textContent = dict.mistakes;
    if (mistakesEl) mistakesEl.textContent = String(game.mistakes);
    if (bestLabelEl) bestLabelEl.textContent = dict.best;
    if (bestEl) bestEl.textContent = bestVal > 0 ? formatTime(bestVal) : dict.noBest;
    if (timerEl) timerEl.textContent = formatTime(game.elapsed);
    if (boardEl) boardEl.setAttribute("aria-label", dict.boardLabel);
    if (padEl) padEl.setAttribute("aria-label", dict.padLabel);

    if (levelsWrap) {
      levelsWrap.setAttribute("aria-label", dict.levelsLabel);
      levelsWrap.querySelectorAll(".sudoku-level-btn[data-level]").forEach((btn) => {
        const lvl = btn.getAttribute("data-level");
        if (LEVELS[lvl]) btn.textContent = LEVELS[lvl].label[lang];
        const active = lvl === game.difficulty;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setText("sudokuNotesLabel", dict.notes);
    setText("sudokuUndoLabel", dict.undo);
    setText("sudokuHintLabel", dict.hint);
    setText("sudokuEraseLabel", dict.erase);
    setText("sudokuNewLabel", dict.newGame);
    setText("sudokuWinTitle", dict.winTitle);
    setText(
      "sudokuWinSub",
      dict.winSub(LEVELS[game.difficulty].label[lang], formatTime(game.elapsed), game.mistakes)
    );
    const newBestEl = document.getElementById("sudokuNewBest");
    if (newBestEl) {
      newBestEl.textContent = dict.newBest;
      newBestEl.hidden = !isNewBest;
    }
    setText("sudokuPlayAgainBtn", dict.playAgain);

    const winOverlay = document.getElementById("sudokuWinOverlay");
    if (winOverlay) winOverlay.hidden = !game.solved;
  }

  function renderBoard() {
    const boardEl = document.getElementById("sudokuBoard");
    if (!boardEl || !game) return;

    const selRow = selectedIdx >= 0 ? Math.floor(selectedIdx / 9) : -1;
    const selCol = selectedIdx >= 0 ? selectedIdx % 9 : -1;
    const selBoxR = selRow >= 0 ? Math.floor(selRow / 3) : -1;
    const selBoxC = selCol >= 0 ? Math.floor(selCol / 3) : -1;
    const selVal = selectedIdx >= 0 ? game.board[selectedIdx] : 0;

    if (boardEl.children.length !== 81) {
      boardEl.innerHTML = "";
      for (let i = 0; i < 81; i++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "sudoku-cell";
        cell.dataset.idx = String(i);
        const r = Math.floor(i / 9);
        const c = i % 9;
        if (c === 2 || c === 5) cell.classList.add("is-box-right");
        if (r === 2 || r === 5) cell.classList.add("is-box-bottom");
        let cellHold = 0, cellX = 0, cellY = 0, cellSup = 0;
        const clearCellHold = () => { if (cellHold) { clearTimeout(cellHold); cellHold = 0; } };
        const quickEraseCell = () => {
          if (game.solved || game.given[i] !== 0) return;
          selectedIdx = i;
          handleErase();
        };
        cell.addEventListener("pointerdown", (e) => {
          if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
          if (game.solved || game.given[i] !== 0) return;
          clearCellHold();
          cellX = e.clientX; cellY = e.clientY;
          cellHold = setTimeout(() => {
            cellHold = 0;
            if (!cell.isConnected) return;
            cellSup = Date.now();
            try { navigator.vibrate?.(25); } catch {}
            quickEraseCell();
          }, 400);
        });
        cell.addEventListener("pointermove", (e) => {
          if (cellHold && Math.hypot(e.clientX - cellX, e.clientY - cellY) > 10) clearCellHold();
        });
        cell.addEventListener("pointerup", clearCellHold);
        cell.addEventListener("pointercancel", clearCellHold);
        cell.addEventListener("pointerleave", clearCellHold);
        cell.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          if (Date.now() - cellSup < 800) return;
          quickEraseCell();
        });
        cell.addEventListener("click", () => {
          if (Date.now() - cellSup < 800) { cellSup = 0; return; }
          if (game.solved) return;
          selectedIdx = i;
          renderBoard();
        });
        boardEl.appendChild(cell);
      }
    }

    for (let i = 0; i < 81; i++) {
      const cell = boardEl.children[i];
      const r = Math.floor(i / 9);
      const c = i % 9;
      const val = game.board[i];
      const isGiven = game.given[i] !== 0;
      const isWrong = val !== 0 && !isGiven && val !== game.solution[i];
      const isSelected = i === selectedIdx;
      const isPeer =
        selectedIdx >= 0 &&
        !isSelected &&
        (r === selRow ||
          c === selCol ||
          (Math.floor(r / 3) === selBoxR && Math.floor(c / 3) === selBoxC));
      const isSame = selVal !== 0 && val === selVal && !isSelected;

      cell.classList.toggle("is-given", isGiven);
      cell.classList.toggle("is-user", !isGiven && val !== 0 && !isWrong);
      cell.classList.toggle("is-wrong", isWrong);
      cell.classList.toggle("is-shake", i === lastWrongIdx);
      cell.classList.toggle("is-selected", isSelected);
      cell.classList.toggle("is-peer", isPeer);
      cell.classList.toggle("is-same", isSame);
      cell.setAttribute("aria-label", `Row ${r + 1}, Column ${c + 1}${val ? `, ${val}` : ""}`);

      if (val !== 0) {
        cell.textContent = String(val);
      } else {
        const notes = game.notes[i];
        if (notes && notes.length) {
          let html = '<span class="sudoku-notes-grid">';
          for (let d = 1; d <= 9; d++) {
            html += `<span>${notes.includes(d) ? d : ""}</span>`;
          }
          html += "</span>";
          cell.innerHTML = html;
        } else {
          cell.textContent = "";
        }
      }
    }
  }

  function renderControls() {
    const notesBtn = document.getElementById("sudokuNotesBtn");
    const undoBtn = document.getElementById("sudokuUndoBtn");
    if (notesBtn) {
      notesBtn.classList.toggle("is-active", notesMode);
      notesBtn.setAttribute("aria-pressed", notesMode ? "true" : "false");
    }
    if (undoBtn) {
      undoBtn.disabled = history.length === 0 || game.solved;
    }

    const padEl = document.getElementById("sudokuPad");
    if (!padEl || !game) return;
    const placedCounts = new Array(10).fill(0);
    for (let i = 0; i < 81; i++) {
      const v = game.board[i];
      if (v !== 0 && v === game.solution[i]) placedCounts[v]++;
    }
    padEl.querySelectorAll(".sudoku-num-btn[data-num]").forEach((btn) => {
      const d = Number(btn.getAttribute("data-num"));
      const left = Math.max(0, 9 - placedCounts[d]);
      btn.classList.toggle("is-done", left === 0);
      const countEl = btn.querySelector(".sudoku-num-left");
      if (countEl) countEl.textContent = left > 0 ? String(left) : "";
    });
  }

  function renderAll() {
    if (!game) return;
    renderLocaleAndStats();
    renderBoard();
    renderControls();
  }

  function init() {
    const section = document.getElementById("sudokuSection");
    if (!section) return;

    game = loadSavedGame();
    if (!game) startNewGame("easy");
    else renderAll();

    // Difficulty buttons
    document.querySelectorAll(".sudoku-level-btn[data-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const level = btn.getAttribute("data-level");
        if (!level || !LEVELS[level]) return;
        startNewGame(level);
      });
    });

    // Number pad (tap/click = place digit; long-press/right-click = toggle pencil note)
    document.querySelectorAll(".sudoku-num-btn[data-num]").forEach((btn) => {
      const num = Number(btn.getAttribute("data-num"));
      let hold = 0, sx = 0, sy = 0, supAt = 0;
      const clr = () => { if (hold) { clearTimeout(hold); hold = 0; } };
      btn.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
        if (!(num >= 1 && num <= 9)) return;
        clr();
        sx = e.clientX; sy = e.clientY;
        hold = setTimeout(() => {
          hold = 0;
          if (!btn.isConnected) return;
          supAt = Date.now();
          try { navigator.vibrate?.(25); } catch {}
          toggleNote(num);
        }, 380);
      });
      btn.addEventListener("pointermove", (e) => {
        if (hold && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clr();
      });
      btn.addEventListener("pointerup", clr);
      btn.addEventListener("pointercancel", clr);
      btn.addEventListener("pointerleave", clr);
      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (Date.now() - supAt < 800) return;
        if (num >= 1 && num <= 9) toggleNote(num);
      });
      btn.addEventListener("click", () => {
        if (Date.now() - supAt < 800) { supAt = 0; return; }
        if (num >= 1 && num <= 9) handleNumberInput(num);
      });
    });

    // Tool buttons
    document.getElementById("sudokuNotesBtn")?.addEventListener("click", () => {
      notesMode = !notesMode;
      renderControls();
    });
    document.getElementById("sudokuUndoBtn")?.addEventListener("click", handleUndo);
    document.getElementById("sudokuHintBtn")?.addEventListener("click", handleHint);
    document.getElementById("sudokuEraseBtn")?.addEventListener("click", handleErase);
    document.getElementById("sudokuNewBtn")?.addEventListener("click", () => {
      startNewGame(game.difficulty);
    });
    document.getElementById("sudokuPlayAgainBtn")?.addEventListener("click", () => {
      startNewGame(game.difficulty);
    });

    // Keyboard navigation & input when no modal/input is focused
    document.addEventListener("keydown", (e) => {
      if (document.documentElement.classList.contains("modal-open")) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (selectedIdx < 0 || !game || game.solved) return;

      if (e.key >= "1" && e.key <= "9") {
        e.preventDefault();
        handleNumberInput(Number(e.key));
      } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        e.preventDefault();
        handleErase();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIdx = (selectedIdx - 9 + 81) % 81;
        renderBoard();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIdx = (selectedIdx + 9) % 81;
        renderBoard();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const r = Math.floor(selectedIdx / 9);
        const c = (selectedIdx % 9 + 8) % 9;
        selectedIdx = r * 9 + c;
        renderBoard();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        const r = Math.floor(selectedIdx / 9);
        const c = (selectedIdx % 9 + 1) % 9;
        selectedIdx = r * 9 + c;
        renderBoard();
      } else if (e.key === "n" || e.key === "N") {
        notesMode = !notesMode;
        renderControls();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        handleUndo();
      }
    });

    // Resume timer quietly if a mid-game save existed
    if (game && !game.solved && game.elapsed > 0 && !timerStarted) {
      startTimer();
    }

    // Secret 3-tap trigger on the Sudoku icon (invisible Easter egg -> /games)
    const secretIcon = section.querySelector(".sudoku-icon");
    if (secretIcon) {
      let secretTaps = 0;
      let secretReset = null;
      secretIcon.addEventListener("click", () => {
        secretTaps += 1;
        secretIcon.classList.remove("is-secret-tap");
        void secretIcon.offsetWidth;
        secretIcon.classList.add("is-secret-tap");
        if (secretReset) clearTimeout(secretReset);
        if (secretTaps >= 3) {
          secretTaps = 0;
          window.location.href = "/games";
          return;
        }
        secretReset = setTimeout(() => {
          secretTaps = 0;
        }, 1400);
      });
    }

    // Hook for language switcher in app.js
    window.rehafSudokuRender = renderLocaleAndStats;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
