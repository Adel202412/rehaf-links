(() => {
  "use strict";

  const LANG_KEY = "rehaf_lang";
  const BEST_PREFIX = "rehaf_mem_";

  function getLang() {
    const docLang = document.documentElement.lang;
    if (docLang === "ar" || docLang === "en") return docLang;
    try {
      return localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en";
    } catch {
      return "en";
    }
  }

  function isAr() {
    return getLang() === "ar";
  }

  function tr(en, ar) {
    return isAr() ? ar : en;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function getBest(key) {
    try {
      const val = Number(localStorage.getItem(BEST_PREFIX + key));
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  }

  function setBest(key, val, lowerIsBetter = false) {
    const cur = getBest(key);
    const shouldUpdate = lowerIsBetter
      ? val > 0 && (cur === 0 || val < cur)
      : val > cur;
    if (shouldUpdate) {
      try {
        localStorage.setItem(BEST_PREFIX + key, String(val));
      } catch {
        // ignore storage errors
      }
      return val;
    }
    return cur;
  }

  // Gentle Web Audio chimes respecting #arcadeMuteBtn
  let audioCtx = null;
  function isMuted() {
    const btn = document.getElementById("arcadeMuteBtn");
    return Boolean(btn && btn.getAttribute("aria-pressed") === "true");
  }

  function tone(freq, dur = 0.14, type = "sine", vol = 0.08, delay = 0) {
    if (isMuted()) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {
      // silent fallback
    }
  }

  const sfx = {
    tap: () => tone(520, 0.06, "sine", 0.04),
    good: () => {
      tone(523.25, 0.14, "triangle", 0.07, 0);
      tone(659.25, 0.18, "triangle", 0.07, 0.09);
    },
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
    bad: () => {
      tone(280, 0.16, "sine", 0.06, 0);
      tone(220, 0.2, "sine", 0.05, 0.12);
    },
    pad: (idx) => {
      const notes = [261.63, 329.63, 392.0, 523.25];
      tone(notes[idx % 4], 0.34, "triangle", 0.09);
    },
  };

  function getPanel(id) {
    return document.querySelector(`[data-game-panel="${id}"]`);
  }

  function renderHeader(cfg) {
    const statsHtml = (cfg.stats || [])
      .map(
        (s) =>
          `<div class="mem-stat"><span>${esc(s.label)}</span><strong>${esc(s.value)}</strong></div>`
      )
      .join("");
    return `
      <div class="mem-head">
        <div class="min-w-0">
          <div class="mem-title-row">
            <span class="mem-tag">${esc(cfg.tag)}</span>
            <h2 class="mem-title">${esc(cfg.title)}</h2>
          </div>
          <p class="mem-sub">${esc(cfg.sub)}</p>
        </div>
        ${statsHtml ? `<div class="mem-stats" dir="ltr">${statsHtml}</div>` : ""}
      </div>
    `;
  }

  function feedbackHtml(kind, text) {
    if (!text) return "";
    const cls = kind === "good" ? "is-good" : kind === "bad" ? "is-bad" : "is-info";
    const icon = kind === "good" ? "✓ " : kind === "bad" ? "✕ " : "💡 ";
    return `<div class="mem-feedback ${cls}" role="status" aria-live="polite">${icon}${esc(text)}</div>`;
  }

  // Shelf metadata (all 12 games)
  const GAMES_META = [
    {
      id: "hangman",
      icon: "🎯",
      tag: { en: "Favorite", ar: "مفضّلة" },
      title: { en: "Hangman", ar: "المشنقة" },
      desc: { en: "Guess the hidden word letter by letter", ar: "خمّن الكلمة المخفية حرفاً حرفاً" },
    },
    {
      id: "guesswho",
      icon: "🕵️",
      tag: { en: "Favorite", ar: "مفضّلة" },
      title: { en: "Guess Who's the Person", ar: "من هذه الشخصية؟" },
      desc: { en: "Identify legends using 5 warm clues", ar: "تعرّف على المشاهير من 5 تلميحات" },
    },
    {
      id: "memmatch",
      icon: "🃏",
      tag: { en: "Memory", ar: "ذاكرة" },
      title: { en: "Flip & Match", ar: "تطابق البطاقات" },
      desc: { en: "Find matching classic picture pairs", ar: "اعثر على أزواج الصور المتشابهة" },
    },
    {
      id: "memseq",
      icon: "🔔",
      tag: { en: "Memory", ar: "ذاكرة" },
      title: { en: "Remember Sequence", ar: "تذكّر التسلسل" },
      desc: { en: "Watch and repeat gentle chimes", ar: "شاهد الألوان وكرّر النغمات الهادئة" },
    },
    {
      id: "capitals",
      icon: "🌍",
      tag: { en: "Knowledge", ar: "ثقافة" },
      title: { en: "World Capitals", ar: "عواصم العالم" },
      desc: { en: "Match countries with a fun fact", ar: "عواصم عربية وعالمية مع معلومة جميلة" },
    },
    {
      id: "history",
      icon: "🕰️",
      tag: { en: "Past", ar: "ذكريات" },
      title: { en: "Years & Inventions", ar: "سنوات واختراعات" },
      desc: { en: "Remember classic historic milestones", ar: "استرجع أعوام الاختراعات والأحداث" },
    },
    {
      id: "proverbs",
      icon: "📜",
      tag: { en: "Wisdom", ar: "أمثال" },
      title: { en: "Classic Proverbs", ar: "أمثال خالدة" },
      desc: { en: "Finish timeless EN & AR sayings", ar: "أكمل أشهر الأمثال العربية والعالمية" },
    },
    {
      id: "wordsearch",
      icon: "🔎",
      tag: { en: "Words", ar: "كلمات" },
      title: { en: "Word Search", ar: "البحث عن الكلمات" },
      desc: { en: "Large-print 8×8 cozy word grids", ar: "شبكة كبيرة واضحة للبحث عن الكلمات" },
    },
    {
      id: "scramble",
      icon: "🔤",
      tag: { en: "Words", ar: "كلمات" },
      title: { en: "Word Scramble", ar: "ترتيب الحروف" },
      desc: { en: "Rearrange big tiles into a word", ar: "رتّب الحروف الكبيرة لتكوين الكلمة" },
    },
    {
      id: "oddone",
      icon: "🧩",
      tag: { en: "Logic", ar: "ذكاء" },
      title: { en: "Odd One Out", ar: "المختلف بينهم" },
      desc: { en: "Pick the one card that doesn't belong", ar: "اختر البطاقة التي لا تنتمي للمجموعة" },
    },
    {
      id: "missing",
      icon: "✏️",
      tag: { en: "Trivia", ar: "معرفة" },
      title: { en: "Missing Word", ar: "الكلمة الناقصة" },
      desc: { en: "Complete familiar facts & phrases", ar: "أكمل الجملة بالكلمة المناسبة" },
    },
    {
      id: "grocery",
      icon: "🧺",
      tag: { en: "Memory", ar: "ذاكرة" },
      title: { en: "Grocery List Recall", ar: "قائمة التسوق" },
      desc: { en: "Study items calmly, then recall them", ar: "احفظ الطلبات ثم تذكّرها من السوق" },
    },
  ];

  // =========================================================
  // 1. HANGMAN
  // =========================================================
  const HM_EN_KBD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const HM_AR_KBD = [
    "ا", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص",
    "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي", "ة", "ى",
  ];
  const HM_WORDS = {
    en: [
      { word: "TEAPOT", cat: "Home & Kitchen", hint: "A vessel with a spout used to steep and pour warm tea." },
      { word: "GARDEN", cat: "Nature", hint: "A peaceful outdoor space full of flowers, herbs, or fruit trees." },
      { word: "LANTERN", cat: "Memories", hint: "A portable warm light once carried at night or hung in courtyards." },
      { word: "COMPASS", cat: "Travel", hint: "A trusty navigation tool whose needle always points north." },
      { word: "DESERT", cat: "UAE & Heritage", hint: "Golden rolling sand dunes stretching under a wide bright sky." },
      { word: "FALCON", cat: "UAE & Heritage", hint: "A swift, proud bird of prey deeply loved in Gulf heritage." },
      { word: "LIBRARY", cat: "Reading", hint: "A quiet place lined with shelves of books waiting to be read." },
      { word: "POSTCARD", cat: "Memories", hint: "A small picture card mailed home from a memorable trip." },
      { word: "CINNAMON", cat: "Kitchen", hint: "A fragrant warm brown spice curled into sticks for baking and tea." },
      { word: "MOUNTAIN", cat: "Nature", hint: "A tall rocky peak rising high above valleys and clouds." },
      { word: "HARBOR", cat: "Places", hint: "Sheltered coastal waters where wooden dhows and boats rest safely." },
      { word: "MORNING COFFEE", cat: "Daily Joy", hint: "A comforting warm cup enjoyed at sunrise to begin the day." },
      { word: "GOLDEN SUNSET", cat: "Nature", hint: "The glowing amber sky each evening as the sun dips below the horizon." },
      { word: "FAMILY HOME", cat: "Warmth", hint: "The cherished house where loved ones gather, laugh, and share meals." },
      { word: "POCKET WATCH", cat: "Classics", hint: "A classic chained timepiece kept neatly inside a coat pocket." },
      { word: "PEARL DIVER", cat: "UAE & Heritage", hint: "A brave seafarer who dove deep into the Gulf for gleaming treasures." },
      { word: "OLIVE TREE", cat: "Nature", hint: "A hardy, silver-leafed tree treasured for its oil and longevity." },
      { word: "RADIO SONG", cat: "Memories", hint: "A nostalgic tune crackling warmly out of an old broadcast dial." },
      { word: "PHOTO ALBUM", cat: "Memories", hint: "A keepsake book filled with printed snapshots of cherished years." },
      { word: "SEA BREEZE", cat: "Nature", hint: "A cool gentle wind blowing softly off the water on a warm afternoon." },
      { word: "FRESH BREAD", cat: "Kitchen", hint: "Warm golden loaves straight out of the oven smelling delicious." },
      { word: "DATE PALM", cat: "UAE & Heritage", hint: "A tall desert oasis tree bearing sweet, nourishing fruit." },
      { word: "SILVER MOON", cat: "Sky", hint: "A luminous crescent or full glow lighting up the quiet night sky." },
      { word: "NOTEBOOK", cat: "Reading", hint: "Bound blank pages for jotting down recipes, thoughts, or lists." },
    ],
    ar: [
      { word: "فنجان قهوة", cat: "البيت والضيافة", hint: "كوب صغير دافئ يُقدَّم للضيوف رمزاً للكرم والضيافة." },
      { word: "نخلة", cat: "تراث الإمارات", hint: "شجرة باسقة في الواحات والصحراء تعطينا الرطب والتمر." },
      { word: "صقر", cat: "تراث الإمارات", hint: "طائر جارح سريع وشجاع يُعدّ رمزاً عريقاً للتراث العربي." },
      { word: "صحراء", cat: "الطبيعة", hint: "كثبان رملية ذهبية واسعة تحت سماء صافية ومشرقة." },
      { word: "بستان", cat: "الطبيعة", hint: "أرض خضراء مليئة بالأشجار المثمرة والزهور العطرة." },
      { word: "مكتبة", cat: "القراءة", hint: "مكان هادئ تصطفّ فيه أرفف الكتب والقصص والمعرفة." },
      { word: "زيتون", cat: "الطبيعة", hint: "شجرة مباركة معمرة يُعصر من ثمارها زيت ذهبي مفيد." },
      { word: "مذياع", cat: "ذكريات زمان", hint: "جهاز كلاسيكي نستمع عبره للأخبار والأغاني القديمة." },
      { word: "ساعة جيب", cat: "كلاسيكيات", hint: "ساعة أنيقة ذات سلسلة كانت تُحفظ قديماً داخل الجيب." },
      { word: "غواص لؤلؤ", cat: "تراث الإمارات", hint: "بحّار شجاع كان يغوص في أعماق الخليج بحثاً عن اللآلئ." },
      { word: "خبز طازج", cat: "المطبخ", hint: "أرغفة ساخنة خارجة للتو من الفرن برائحة شهية." },
      { word: "شروق الشمس", cat: "الطبيعة", hint: "بداية الصباح الجميلة عندما تشرق الأشعة الذهبية." },
      { word: "بوصلة", cat: "السفر", hint: "أداة ملاحية تشير إبرتها دائماً نحو جهة الشمال." },
      { word: "نسيم البحر", cat: "الطبيعة", hint: "هواء عليل لطيف يهبّ من جهة الشاطئ وقت العصر." },
      { word: "حديقة", cat: "الطبيعة", hint: "مساحة مريحة للجلوس بين الورود والأشجار الخضراء." },
      { word: "ياسمين", cat: "الزهور", hint: "زهرة بيضاء رقيقة معروفة برائحتها العطرة الهادئة." },
      { word: "فانوس", cat: "ذكريات زمان", hint: "مصباح تراثي دافئ ينير الليالي والمجالس القديمة." },
      { word: "دفتر ذكريات", cat: "ذكريات زمان", hint: "صفحات ندوّن فيها أجمل القصص واللحظات التي لا تُنسى." },
      { word: "قهوة عربية", cat: "البيت والضيافة", hint: "مشروب تقليدي أصيل بالهيل يُقدَّم في الدلّة والفنجان." },
      { word: "تمر", cat: "المطبخ", hint: "ثمرة حلوة ومغذية تُجنى من النخيل وتُقدَّم مع القهوة." },
      { word: "قمر منير", cat: "السماء", hint: "نور فضي هادئ يضيء سماء الليل الصافية." },
      { word: "صداقة", cat: "القيم", hint: "علاقة مودة ووفاء تدوم طويلاً بين الناس." },
      { word: "رسالة", cat: "ذكريات زمان", hint: "كلمات مكتوبة بخط اليد تُرسَل عبر البريد للأحباب." },
      { word: "خيمة", cat: "تراث الإمارات", hint: "مأوى تقليدي يجمع الأهل في رحلات البر والمناسبات." },
    ],
  };

  function hangmanSvg(wrong) {
    const stroke = "#00453e";
    const body = "#7c2d12";
    const headFace =
      wrong >= 6
        ? `<path d="M119 67l5 5M124 67l-5 5M131 67l5 5M136 67l-5 5" stroke="${body}" stroke-width="2.2" stroke-linecap="round"/><path d="M121 82q6-5 12 0" stroke="${body}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
        : wrong >= 1
        ? `<circle cx="122" cy="70" r="2" fill="${body}"/><circle cx="132" cy="70" r="2" fill="${body}"/><path d="M122 80q5 4 10 0" stroke="${body}" stroke-width="2" fill="none" stroke-linecap="round"/>`
        : "";
    return `
      <svg viewBox="0 0 180 185" width="168" height="172" aria-label="${esc(tr("Hangman drawing", "رسم المشنقة"))}">
        <path d="M20 170h140M48 170V24h79v22" stroke="${stroke}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M48 52l26-28" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"/>
        ${wrong >= 1 ? `<circle cx="127" cy="72" r="21" stroke="${body}" stroke-width="4.5" fill="#fff7ed"/>${headFace}` : ""}
        ${wrong >= 2 ? `<path d="M127 93v40" stroke="${body}" stroke-width="4.5" stroke-linecap="round"/>` : ""}
        ${wrong >= 3 ? `<path d="M127 104l-22 18" stroke="${body}" stroke-width="4.5" stroke-linecap="round"/>` : ""}
        ${wrong >= 4 ? `<path d="M127 104l22 18" stroke="${body}" stroke-width="4.5" stroke-linecap="round"/>` : ""}
        ${wrong >= 5 ? `<path d="M127 133l-18 26" stroke="${body}" stroke-width="4.5" stroke-linecap="round"/>` : ""}
        ${wrong >= 6 ? `<path d="M127 133l18 26" stroke="${body}" stroke-width="4.5" stroke-linecap="round"/>` : ""}
      </svg>
    `;
  }

  const HangmanGame = (() => {
    const MAX_WRONG = 6;
    const state = {
      lang: "en",
      item: null,
      guessed: new Set(),
      wrong: 0,
      hintsLeft: 2,
      showClue: false,
      streak: 0,
      status: "playing", // playing | won | lost
      msg: null,
    };

    function targetLetters() {
      return [...new Set(state.item.word.replace(/\s+/g, "").split(""))];
    }

    function newWord(keepLang = true) {
      if (!keepLang || state.lang !== getLang()) state.lang = getLang();
      const list = HM_WORDS[state.lang];
      const next = pickOne(list.filter((w) => !state.item || w.word !== state.item.word)) || list[0];
      state.item = next;
      state.guessed = new Set();
      state.wrong = 0;
      state.hintsLeft = 2;
      state.showClue = false;
      state.status = "playing";
      state.msg = null;
      render();
    }

    function guess(ch) {
      if (state.status !== "playing" || state.guessed.has(ch)) return;
      state.guessed.add(ch);
      if (state.item.word.includes(ch)) {
        sfx.good();
        const done = targetLetters().every((l) => state.guessed.has(l));
        if (done) {
          state.status = "won";
          state.streak += 1;
          setBest("hangman_best", state.streak);
          state.msg = {
            kind: "good",
            text: tr("Wonderful! You solved the word!", "أحسنت! اكتشفت الكلمة كاملة!"),
          };
          sfx.win();
        } else {
          state.msg = { kind: "info", text: tr("Nice letter!", "حرف صحيح!") };
        }
      } else {
        state.wrong += 1;
        if (state.wrong >= MAX_WRONG) {
          sfx.lose();
          state.status = "lost";
          state.streak = 0;
          state.msg = {
            kind: "bad",
            text: tr(
              `So close! The word was: ${state.item.word}`,
              `قريب جداً! الكلمة كانت: ${state.item.word}`
            ),
          };
        } else {
          sfx.bad();
          const left = MAX_WRONG - state.wrong;
          state.msg = {
            kind: "bad",
            text: tr(`Not in this word — ${left} tries left.`, `هذا الحرف غير موجود — بقي ${left} محاولات.`),
          };
        }
      }
      render();
    }

    function useHint() {
      if (state.status !== "playing" || state.hintsLeft <= 0) return;
      const missing = targetLetters().filter((l) => !state.guessed.has(l));
      if (!missing.length) return;
      state.hintsLeft -= 1;
      const reveal = pickOne(missing);
      guess(reveal);
    }

    function toggleClue() {
      state.showClue = !state.showClue;
      sfx.tap();
      render();
    }

    function render() {
      const panel = getPanel("hangman");
      if (!panel) return;
      if (!state.item || state.lang !== getLang()) {
        state.lang = getLang();
        state.item = pickOne(HM_WORDS[state.lang]);
        state.guessed = new Set();
        state.wrong = 0;
        state.hintsLeft = 2;
        state.showClue = false;
        state.status = "playing";
        state.msg = null;
      }

      const wordSlots = state.item.word
        .split("")
        .map((ch) => {
          if (ch === " ") return `<span class="mem-hm-slot is-space" aria-hidden="true"></span>`;
          const show = state.guessed.has(ch) || state.status === "lost";
          return `<span class="mem-hm-slot">${show ? esc(ch) : ""}</span>`;
        })
        .join("");

      const kbd = state.lang === "ar" ? HM_AR_KBD : HM_EN_KBD;
      const keysHtml = kbd
        .map((ch) => {
          const used = state.guessed.has(ch);
          const hit = used && state.item.word.includes(ch);
          const cls = used ? (hit ? "is-hit" : "is-miss") : "";
          const dis = used || state.status !== "playing" ? "disabled" : "";
          return `<button type="button" class="mem-key ${cls}" data-hm-key="${esc(ch)}" ${dis}>${esc(ch)}</button>`;
        })
        .join("");

      panel.innerHTML = `
        ${renderHeader({
          tag: tr("Word Classic", "كلمات كلاسيكية"),
          title: tr("Hangman", "المشنقة"),
          sub: tr("Take your time and guess the hidden word, one letter at a time.", "خذ وقتك وخمّن الكلمة المخفية حرفاً حرفاً بدون استعجال."),
          stats: [
            { label: tr("TRIES", "المحاولات"), value: `${MAX_WRONG - state.wrong}/${MAX_WRONG}` },
            { label: tr("STREAK", "متتالية"), value: state.streak },
            { label: tr("BEST", "الأفضل"), value: getBest("hangman_best") },
          ],
        })}
        <div class="mem-body">
          <div class="mem-card-box">
            <div class="mem-kicker">${esc(tr("Category", "الفئة"))}: ${esc(state.item.cat)}</div>
            ${state.showClue || state.status !== "playing" ? `<div class="mem-feedback is-info" style="margin:0.5rem auto 0.25rem;max-width:460px;">📝 <strong>${esc(tr("Clue", "الوصف"))}:</strong> ${esc(state.item.hint || "")}</div>` : ""}
            <div class="mem-hm-layout">
              <div class="mem-hm-svg-wrap">${hangmanSvg(state.wrong)}</div>
              <div>
                <div class="mem-hm-word" dir="${state.lang === "ar" ? "rtl" : "ltr"}">${wordSlots}</div>
                ${state.msg ? feedbackHtml(state.msg.kind, state.msg.text) : ""}
              </div>
            </div>
          </div>
          <div class="mem-kbd" dir="${state.lang === "ar" ? "rtl" : "ltr"}">${keysHtml}</div>
          <div class="mem-toolbar">
            <div class="mem-btn-row">
              <button type="button" class="mem-btn mem-btn--amber" data-hm-clue>
                📝 ${esc(state.showClue ? tr("Hide Description", "إخفاء الوصف") : tr("Show Description", "وصف الكلمة"))}
              </button>
              <button type="button" class="mem-btn mem-btn--amber" data-hm-hint ${state.status !== "playing" || state.hintsLeft <= 0 ? "disabled" : ""}>
                💡 ${esc(tr(`Reveal Letter (${state.hintsLeft})`, `كشف حرف (${state.hintsLeft})`))}
              </button>
              <button type="button" class="mem-btn mem-btn--primary" data-hm-new>
                ${esc(state.status === "playing" ? tr("New Word", "كلمة جديدة") : tr("Play Next Word", "الكلمة التالية"))}
              </button>
            </div>
          </div>
        </div>
      `;

      panel.querySelectorAll("[data-hm-key]").forEach((btn) => {
        btn.addEventListener("click", () => guess(btn.getAttribute("data-hm-key")));
      });
      panel.querySelector("[data-hm-clue]")?.addEventListener("click", toggleClue);
      panel.querySelector("[data-hm-hint]")?.addEventListener("click", useHint);
      panel.querySelector("[data-hm-new]")?.addEventListener("click", () => {
        sfx.tap();
        newWord(true);
      });
    }

    function init() {
      render();
      document.addEventListener("keydown", (e) => {
        const panel = getPanel("hangman");
        if (!panel || panel.hidden || state.status !== "playing") return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (state.lang === "en" && /^[a-zA-Z]$/.test(e.key)) {
          guess(e.key.toUpperCase());
        } else if (state.lang === "ar" && HM_AR_KBD.includes(e.key)) {
          guess(e.key);
        }
      });
    }

    return { init, render };
  })();

  // =========================================================
  // 2. GUESS WHO'S THE PERSON
  // =========================================================
  const PEOPLE = [
    {
      name: { en: "Sheikh Zayed bin Sultan Al Nahyan", ar: "الشيخ زايد بن سلطان آل نهيان" },
      clues: {
        en: [
          "Known warmly as the Founding Father of a Gulf nation formed in 1971.",
          "Deeply loved for turning desert sands into green palms, parks, and schools.",
          "Served for many years as ruler of Abu Dhabi before uniting seven emirates.",
          "A magnificent white marble Grand Mosque bears his honored name.",
          "His wisdom emphasized kindness, tolerance, and care for future generations.",
        ],
        ar: [
          "يُعرف بمحبة باسم الأب المؤسس لدولة خليجية تأسست عام 1971.",
          "أحبّ الزراعة وحوّل الصحراء إلى واحات خضراء ومدارس وحدائق.",
          "حكم أبوظبي سنوات طويلة قبل أن يقود اتحاد سبع إمارات.",
          "يحمل اسمه واحد من أجمل المساجد البيضاء في العالم.",
          "اشتهر بحكمته وكرمه وتسامحه وحرصه على الأجيال القادمة.",
        ],
      },
      note: {
        en: "Sheikh Zayed united the UAE in December 1971 and built its enduring spirit of generosity.",
        ar: "وحّد الشيخ زايد دولة الإمارات في ديسمبر 1971 وأرسى قيم العطاء والتسامح.",
      },
    },
    {
      name: { en: "Umm Kulthum", ar: "أم كلثوم" },
      clues: {
        en: [
          "Nicknamed the 'Star of the East' across the Arab world.",
          "Her iconic live concerts were broadcast every first Thursday of the month.",
          "She always held a silk handkerchief while singing on stage.",
          "Born in a small village in Egypt's Nile Delta around 1898–1904.",
          "Sang timeless classics like 'Enta Omri' and 'Al-Atlal'.",
        ],
        ar: [
          "لُقّبت بكوكب الشرق في جميع أنحاء العالم العربي.",
          "كانت حفلاتها تُذاع مباشرة في أول خميس من كل شهر.",
          "اشتهرت بحمل منديل حريري بيدها أثناء الغناء على المسرح.",
          "وُلدت في قرية صغيرة بدلتا النيل في مصر.",
          "غنت روائع خالدة مثل «أنت عمري» و«الأطلال».",
        ],
      },
      note: {
        en: "Umm Kulthum's powerful voice brought millions of families together around the radio.",
        ar: "جمع صوت أم كلثوم ملايين العائلات العربية حول المذياع في ليالي الخميس.",
      },
    },
    {
      name: { en: "Fairuz", ar: "فيروز" },
      clues: {
        en: [
          "Her voice is woven into peaceful mornings across the Middle East.",
          "Born Nouhad Haddad in Lebanon in the 1930s.",
          "Collaborated for decades with the famous Rahbani brothers.",
          "Sang unforgettable songs about Jerusalem, Beirut, and mountain villages.",
          "Her stage name means 'turquoise' in Arabic.",
        ],
        ar: [
          "صوتها مرتبط بأجمل الصباحات الهادئة في العالم العربي.",
          "اسمها الحقيقي نهاد حداد ووُلدت في لبنان.",
          "تعاونت عقوداً طويلة مع الأخوين رحباني.",
          "غنت للقدس وبيروت والقرى الجبلية أغاني خالدة.",
          "اسمها الفني يدل على حجر كريم أزرق.",
        ],
      },
      note: {
        en: "Fairuz remains one of the most beloved singers in modern Arabic history.",
        ar: "تبقى فيروز رمزاً للذوق الرفيع والصباحات الجميلة في الذاكرة العربية.",
      },
    },
    {
      name: { en: "Ibn Battuta", ar: "ابن بطوطة" },
      clues: {
        en: [
          "Born in Tangier, Morocco, in 1304.",
          "Traveled more than 115,000 kilometers over nearly 30 years.",
          "Visited North Africa, the Middle East, India, and even China.",
          "Dictated his famous travel book known as 'Al-Rihla'.",
          "One of the greatest explorers in human history.",
        ],
        ar: [
          "وُلد في مدينة طنجة بالمغرب عام 1304.",
          "قطع أكثر من 115 ألف كيلومتر خلال نحو 30 عاماً من السفر.",
          "زار شمال أفريقيا والشرق الأوسط والهند وحتى الصين.",
          "دوّن مغامراته في كتابه الشهير «الرحلة».",
          "يُعد من أعظم الرحالة في تاريخ البشرية.",
        ],
      },
      note: {
        en: "Ibn Battuta's journals remain a priceless window into the 14th-century world.",
        ar: "تُعد رحلات ابن بطوطة نافذة تاريخية فريدة على العالم في القرن الرابع عشر.",
      },
    },
    {
      name: { en: "Ibn Sina (Avicenna)", ar: "ابن سينا" },
      clues: {
        en: [
          "A brilliant medieval physician, philosopher, and scholar.",
          "Wrote 'The Canon of Medicine', taught in Europe for centuries.",
          "Born near Bukhara in the year 980.",
          "Memorized vast libraries as a teenager and treated rulers at age 18.",
          "Often honored as one of the fathers of modern medicine.",
        ],
        ar: [
          "طبيب وفيلسوف وعالم موسوعي عظيم من العصر الذهبي.",
          "ألّف كتاب «القانون في الطب» الذي دُرّس في أوروبا لقرون.",
          "وُلد قرب بخارى عام 980 ميلادي.",
          "نبغ في القراءة والعلم صغيراً وعالج الملوك وهو في الثامنة عشرة.",
          "يُلقّب بالشيخ الرئيس ومن رواد الطب الحديث.",
        ],
      },
      note: {
        en: "Ibn Sina's 'Canon of Medicine' shaped medical study for over 600 years.",
        ar: "شكّل كتاب «القانون في الطب» مرجعاً أساسياً للطب لأكثر من ستمئة عام.",
      },
    },
    {
      name: { en: "Al-Khwarizmi", ar: "الخوارزمي" },
      clues: {
        en: [
          "Worked in Baghdad's famous House of Wisdom in the 9th century.",
          "His name gave the world the modern word 'algorithm'.",
          "Wrote the foundational book that introduced 'algebra' (al-jabr).",
          "Helped spread the decimal number system used everywhere today.",
          "A towering figure in mathematics and astronomy.",
        ],
        ar: [
          "عاش وعمل في بيت الحكمة الشهير ببغداد في القرن التاسع.",
          "مشتق من اسمه مصطلح «الخوارزميات» المستعمل في كل حاسوب.",
          "وضع أسس علم الجبر في كتابه التاريخي الشهير.",
          "ساهم في نشر الأرقام والنظام العشري في العالم.",
          "يُعد من أعظم علماء الرياضيات والفلك عبر التاريخ.",
        ],
      },
      note: {
        en: "Every smartphone and calculator today still relies on Al-Khwarizmi's algorithms.",
        ar: "ما زالت الحواسيب والهواتف اليوم تعتمد على الخوارزميات التي سمّيت باسمه.",
      },
    },
    {
      name: { en: "Naguib Mahfouz", ar: "نجيب محفوظ" },
      clues: {
        en: [
          "Born in Cairo's historic Gamaliya neighborhood in 1911.",
          "Wrote vividly about everyday Egyptian family life and old cafés.",
          "Famous for the Cairo Trilogy: Palace Walk, Palace of Desire, Sugar Street.",
          "In 1988, he became the first Arab writer to win the Nobel Prize in Literature.",
          "Many of his novels were turned into classic films.",
        ],
        ar: [
          "وُلد في حي الجمالية العريق بالقاهرة عام 1911.",
          "كتب بصدق عن حياة الأسرة المصرية والأحياء القديمة والمقاهي.",
          "اشتهر بثلاثيته الخالدة: بين القصرين وقصر الشوق والسكرية.",
          "فاز عام 1988 بجائزة نوبل في الأدب كأول كاتب عربي.",
          "تحوّلت كثير من رواياته إلى أفلام عربية كلاسيكية.",
        ],
      },
      note: {
        en: "Naguib Mahfouz brought the warmth and humor of Cairo's streets to readers worldwide.",
        ar: "نقل نجيب محفوظ دفء حواري القاهرة وأدبها الرفيع إلى قرّاء العالم أجمع.",
      },
    },
    {
      name: { en: "Albert Einstein", ar: "ألبرت أينشتاين" },
      clues: {
        en: [
          "Born in Ulm, Germany, in 1879.",
          "Loved playing the violin to help him think clearly.",
          "Instantly recognizable by his playful white hair and mustache.",
          "Won the Nobel Prize in Physics in 1921.",
          "Formulated the famous equation E = mc².",
        ],
        ar: [
          "وُلد في مدينة أولم بألمانيا عام 1879.",
          "كان يحب العزف على الكمان أثناء التفكير في مسائله العلمية.",
          "يشتهر بشعره الأبيض الكثيف وشاربه المميز.",
          "فاز بجائزة نوبل في الفيزياء عام 1921.",
          "صاحب المعادلة الشهيرة للنظرية النسبية E = mc².",
        ],
      },
      note: {
        en: "Einstein reshaped how humanity understands time, light, and gravity.",
        ar: "غيّر أينشتاين فهم البشرية للزمن والضوء والجاذبية.",
      },
    },
    {
      name: { en: "Thomas Edison", ar: "توماس إديسون" },
      clues: {
        en: [
          "An American inventor who held more than 1,000 patents.",
          "Built one of the world's first industrial research labs at Menlo Park.",
          "Invented the phonograph, allowing people to record and play sound.",
          "Perfected the practical electric light bulb for everyday homes.",
          "Famously said genius is 1% inspiration and 99% perspiration.",
        ],
        ar: [
          "مخترع أمريكي سجل أكثر من ألف براءة اختراع.",
          "أسّس واحداً من أوائل مختبرات الاختراع في التاريخ.",
          "اخترع الفونوغراف لتسجيل الصوت وإعادة سماعه.",
          "طوّر المصباح الكهربائي العملي ليضيء البيوت والشوارع.",
          "صاحب المقولة الشهيرة عن المثابرة والعمل الجاد.",
        ],
      },
      note: {
        en: "Edison's inventions lit up cities and brought recorded music into living rooms.",
        ar: "أضاءت اختراعات إديسون المدن وأدخلت الصوت المسجّل إلى كل منزل.",
      },
    },
    {
      name: { en: "Neil Armstrong", ar: "نيل أرمسترونغ" },
      clues: {
        en: [
          "Born in Ohio, USA, in 1930 and loved flying from childhood.",
          "Commanded the historic Apollo 11 space mission.",
          "In July 1969, hundreds of millions watched him on live TV.",
          "Spoke of 'one small step for a man, one giant leap for mankind'.",
          "He was the very first human being to walk on the Moon.",
        ],
        ar: [
          "طيار ومهندس أمريكي وُلد عام 1930 وأحب الطيران منذ صغره.",
          "قاد مهمة أبولو 11 التاريخية إلى الفضاء.",
          "شاهده مئات الملايين عبر التلفاز في يوليو 1969.",
          "قال عبارته الشهيرة عن الخطوة الصغيرة للإنسان والقفزة العظيمة للبشرية.",
          "أول إنسان يمشي على سطح القمر.",
        ],
      },
      note: {
        en: "On July 20, 1969, Armstrong's footsteps made a dream shared by generations come true.",
        ar: "في 20 يوليو 1969 حقّق أرمسترونغ حلماً راود البشرية لآلاف السنين.",
      },
    },
    {
      name: { en: "Florence Nightingale", ar: "فلورنس نايتنجيل" },
      clues: {
        en: [
          "Known as 'The Lady with the Lamp' for checking on patients at night.",
          "Transformed hospital hygiene, fresh air, and patient care.",
          "Founded the first secular nursing school in London in 1860.",
          "Used charts and statistics to prove clean wards saved lives.",
          "Honored worldwide as the founder of modern nursing.",
        ],
        ar: [
          "لُقّبت بسيدة المصباح لأنها كانت تتفقد المرضى ليلاً بمصباح صغير.",
          "غيّرت مفهوم النظافة والتهوية ورعاية المرضى في المستشفيات.",
          "أسّست أول مدرسة حديثة للتمريض في لندن عام 1860.",
          "استخدمت الإحصاء لإثبات أن النظافة تنقذ الأرواح.",
          "تُعد مؤسسة علم التمريض الحديث.",
        ],
      },
      note: {
        en: "Florence Nightingale's compassion and rigor made hospitals dramatically safer.",
        ar: "جعلت رحمة فلورنس وتنظيمها المستشفيات أكثر أماناً حول العالم.",
      },
    },
    {
      name: { en: "Leonardo da Vinci", ar: "ليوناردو دافنشي" },
      clues: {
        en: [
          "A celebrated Italian painter, engineer, and inventor of the Renaissance.",
          "Filled thousands of notebook pages with sketches of flying machines.",
          "Painted 'The Last Supper' in Milan.",
          "Curiously wrote many of his personal notes backwards in mirror script.",
          "Painted the world-famous portrait known as the Mona Lisa.",
        ],
        ar: [
          "رسّام ومهندس ومخترع إيطالي شهير من عصر النهضة.",
          "ملأ آلاف الصفحات برسومات لآلات طيران وجسور وتشريح.",
          "رسم لوحة «العشاء الأخير» الشهيرة في ميلانو.",
          "كان يكتب كثيراً من ملاحظاته معكوسة كما تظهر في المرآة.",
          "صاحب أشهر لوحة في العالم: الموناليزا.",
        ],
      },
      note: {
        en: "Da Vinci blended art and science with timeless curiosity.",
        ar: "جمع دافنشي بين الفن والعلم بفضول إبداعي لا ينتهي.",
      },
    },
    {
      name: { en: "Marie Curie", ar: "ماري كوري" },
      clues: {
        en: [
          "Born in Poland and moved to Paris to study science.",
          "Discovered the elements polonium and radium.",
          "First person ever to win two Nobel Prizes in two different sciences.",
          "During World War I, she equipped mobile X-ray vans for doctors.",
          "A pioneer in physics, chemistry, and medical research.",
        ],
        ar: [
          "وُلدت في بولندا وانتقلت إلى باريس لدراسة العلوم.",
          "اكتشفت عنصري البولونيوم والراديوم.",
          "أول إنسان يفوز بجائزتي نوبل في علمين مختلفين.",
          "ساهمت في تجهيز سيارات أشعة سينية متنقلة لمساعدة الأطباء.",
          "رائدة عظيمة في الفيزياء والكيمياء والأبحاث الطبية.",
        ],
      },
      note: {
        en: "Marie Curie's discoveries opened doors for life-saving medical imaging and treatments.",
        ar: "فتحت اكتشافات ماري كوري آفاقاً واسعة للتصوير الطبي والعلاج.",
      },
    },
    {
      name: { en: "Charlie Chaplin", ar: "تشارلي شابلن" },
      clues: {
        en: [
          "An icon of classic black-and-white silent cinema.",
          "Instantly recognized by his bowler hat, cane, and funny walk.",
          "Made audiences laugh and tear up without saying a single word.",
          "Starred in timeless classics like 'The Kid' and 'Modern Times'.",
          "Known everywhere as 'The Little Tramp'.",
        ],
        ar: [
          "أيقونة السينما الصامتة الكلاسيكية بالأبيض والأسود.",
          "يُعرف فوراً بقبعته المستديرة وعصاه ومشيته الطريفة.",
          "أضحك الملايين وأبكاهم دون أن ينطق كلمة واحدة.",
          "بطل أفلام خالدة مثل «الطفل» و«الأزمنة الحديثة».",
          "اشتهر بشخصية «المتشرد الصغير».",
        ],
      },
      note: {
        en: "Charlie Chaplin proved that kindness and humor need no translation.",
        ar: "أثبت شابلن أن الضحكة الصادقة والطيبة لا تحتاج إلى ترجمة.",
      },
    },
  ];

  const GuessWhoGame = (() => {
    const state = {
      order: [],
      idx: 0,
      revealed: 1,
      choices: [],
      picked: null,
      score: 0,
      roundScore: 0,
      answered: false,
      done: false,
    };

    function current() {
      return PEOPLE[state.order[state.idx]];
    }

    function setupQuestion() {
      const targetIdx = state.order[state.idx];
      const others = shuffle(
        PEOPLE.map((_, i) => i).filter((i) => i !== targetIdx)
      ).slice(0, 3);
      state.choices = shuffle([targetIdx, ...others]);
      state.revealed = 1;
      state.picked = null;
      state.answered = false;
      state.roundScore = 0;
    }

    function restart() {
      state.order = shuffle(PEOPLE.map((_, i) => i)).slice(0, 8);
      state.idx = 0;
      state.score = 0;
      state.done = false;
      setupQuestion();
      render();
    }

    function nextClue() {
      if (state.answered || state.revealed >= 5) return;
      state.revealed += 1;
      sfx.tap();
      render();
    }

    function pickChoice(personIdx) {
      if (state.answered) return;
      state.picked = personIdx;
      state.answered = true;
      const correctIdx = state.order[state.idx];
      if (personIdx === correctIdx) {
        const pts = Math.max(100, (6 - state.revealed) * 100);
        state.roundScore = pts;
        state.score += pts;
        setBest("guesswho_best", state.score);
        sfx.good();
      } else {
        state.revealed = 5;
        sfx.bad();
      }
      render();
    }

    function nextPerson() {
      sfx.tap();
      if (state.idx + 1 >= state.order.length) {
        state.done = true;
        sfx.win();
      } else {
        state.idx += 1;
        setupQuestion();
      }
      render();
    }

    function render() {
      const panel = getPanel("guesswho");
      if (!panel) return;
      if (!state.order.length) restart();

      const head = renderHeader({
        tag: tr("Classic Guessing", "تخمين الشخصيات"),
        title: tr("Guess Who's the Person", "من هذه الشخصية؟"),
        sub: tr(
          "Read the clues one by one — fewer clues used means more points!",
          "اقرأ التلميحات واحداً تلو الآخر — كلما خمنت أسرع كسبت نقاطاً أكثر!"
        ),
        stats: [
          { label: tr("ROUND", "السؤال"), value: `${Math.min(state.idx + 1, state.order.length)}/${state.order.length}` },
          { label: tr("POINTS", "النقاط"), value: state.score },
          { label: tr("BEST", "الأفضل"), value: getBest("guesswho_best") },
        ],
      });

      if (state.done) {
        panel.innerHTML = `
          ${head}
          <div class="mem-body">
            <div class="mem-summary">
              <h3>${esc(tr("Wonderful Memory!", "ذاكرة رائعة!"))}</h3>
              <p>${esc(tr(`You scored ${state.score} points across ${state.order.length} legends.`, `جمعت ${state.score} نقطة من أصل ${state.order.length} شخصيات.`))}</p>
              <button type="button" class="mem-btn mem-btn--primary" data-gw-restart>${esc(tr("Play Again", "العب من جديد"))}</button>
            </div>
          </div>
        `;
        panel.querySelector("[data-gw-restart]")?.addEventListener("click", restart);
        return;
      }

      const lang = getLang();
      const person = current();
      const correctIdx = state.order[state.idx];
      const potential = Math.max(100, (6 - state.revealed) * 100);

      const cluesHtml = person.clues[lang]
        .slice(0, state.revealed)
        .map(
          (c, i) => `
          <div class="mem-clue">
            <span class="mem-clue-num">${i + 1}</span>
            <span>${esc(c)}</span>
          </div>`
        )
        .join("");

      const optsHtml = state.choices
        .map((cIdx) => {
          let cls = "";
          if (state.answered) {
            if (cIdx === correctIdx) cls = "is-correct";
            else if (cIdx === state.picked) cls = "is-wrong";
          }
          return `<button type="button" class="mem-option ${cls}" data-gw-opt="${cIdx}" ${state.answered ? "disabled" : ""}>${esc(PEOPLE[cIdx].name[lang])}</button>`;
        })
        .join("");

      const fb = state.answered
        ? state.picked === correctIdx
          ? feedbackHtml(
              "good",
              `${tr(`Bravo! +${state.roundScore} points.`, `ممتاز! +${state.roundScore} نقطة.`)} ${person.note[lang]}`
            )
          : feedbackHtml(
              "bad",
              `${tr("Answer:", "الإجابة:")} ${person.name[lang]}. ${person.note[lang]}`
            )
        : "";

      panel.innerHTML = `
        ${head}
        <div class="mem-body">
          <div class="mem-card-box">
            <div class="mem-kicker">
              ${esc(tr(`Clues shown: ${state.revealed}/5 · Worth ${potential} pts`, `التلميحات: ${state.revealed}/5 · القيمة ${potential} نقطة`))}
            </div>
            <div class="mem-clues">${cluesHtml}</div>
          </div>
          ${fb}
          <div class="mem-options">${optsHtml}</div>
          <div class="mem-toolbar">
            <div class="mem-btn-row">
              ${
                !state.answered && state.revealed < 5
                  ? `<button type="button" class="mem-btn mem-btn--amber" data-gw-clue>💡 ${esc(tr("Next Clue", "تلميح إضافي"))}</button>`
                  : ""
              }
              ${
                state.answered
                  ? `<button type="button" class="mem-btn mem-btn--primary" data-gw-next>${esc(state.idx + 1 >= state.order.length ? tr("See Score", "عرض النتيجة") : tr("Next Person", "الشخصية التالية"))}</button>`
                  : `<button type="button" class="mem-btn" data-gw-restart>${esc(tr("Restart", "إعادة"))}</button>`
              }
            </div>
          </div>
        </div>
      `;

      panel.querySelector("[data-gw-clue]")?.addEventListener("click", nextClue);
      panel.querySelector("[data-gw-next]")?.addEventListener("click", nextPerson);
      panel.querySelector("[data-gw-restart]")?.addEventListener("click", restart);
      panel.querySelectorAll("[data-gw-opt]").forEach((btn) => {
        btn.addEventListener("click", () => pickChoice(Number(btn.getAttribute("data-gw-opt"))));
      });
    }

    return { init: restart, render };
  })();

  // =========================================================
  // 3. FLIP & MATCH MEMORY
  // =========================================================
  const MATCH_ICONS = ["☕", "🕰️", "📻", "🌺", "🌴", "📚", "🫖", "🕯️", "🍊", "🥐", "🌙", "🏡"];
  const MemMatchGame = (() => {
    const state = {
      size: 12, // 12 (4x3) | 16 (4x4) | 20 (5x4)
      deck: [],
      open: [],
      matched: new Set(),
      moves: 0,
      locked: false,
      won: false,
    };

    function colsFor(size) {
      return size === 20 ? 5 : 4;
    }

    function start(size = state.size) {
      state.size = size;
      const pairs = size / 2;
      const chosen = shuffle(MATCH_ICONS).slice(0, pairs);
      state.deck = shuffle([...chosen, ...chosen]);
      state.open = [];
      state.matched = new Set();
      state.moves = 0;
      state.locked = false;
      state.won = false;
      render();
    }

    function flip(idx) {
      if (state.locked || state.won || state.open.includes(idx) || state.matched.has(idx)) return;
      sfx.tap();
      state.open.push(idx);
      render();

      if (state.open.length === 2) {
        state.moves += 1;
        const [a, b] = state.open;
        if (state.deck[a] === state.deck[b]) {
          state.matched.add(a);
          state.matched.add(b);
          state.open = [];
          sfx.good();
          if (state.matched.size === state.deck.length) {
            state.won = true;
            setBest(`memmatch_${state.size}`, state.moves, true);
            sfx.win();
          }
          render();
        } else {
          state.locked = true;
          setTimeout(() => {
            state.open = [];
            state.locked = false;
            render();
          }, 900);
        }
      }
    }

    function render() {
      const panel = getPanel("memmatch");
      if (!panel) return;
      if (!state.deck.length) start(12);

      const best = getBest(`memmatch_${state.size}`);
      const cols = colsFor(state.size);
      const cardsHtml = state.deck
        .map((icon, i) => {
          const isMatched = state.matched.has(i);
          const isOpen = isMatched || state.open.includes(i);
          const cls = isMatched ? "is-matched" : isOpen ? "is-open" : "";
          return `<button type="button" class="mem-flip-card ${cls}" data-mm-idx="${i}" ${isMatched ? "disabled" : ""} aria-label="${esc(isOpen ? icon : tr("Hidden card", "بطاقة مخفية"))}">${isOpen ? icon : "✦"}</button>`;
        })
        .join("");

      panel.innerHTML = `
        ${renderHeader({
          tag: tr("Memory", "ذاكرة"),
          title: tr("Flip & Match", "تطابق البطاقات"),
          sub: tr("Flip two cards at a time and remember where each classic picture lives.", "اقلب بطاقتين في كل مرة وتذكّر مكان كل صورة."),
          stats: [
            { label: tr("PAIRS", "الأزواج"), value: `${state.matched.size / 2}/${state.size / 2}` },
            { label: tr("MOVES", "الحركات"), value: state.moves },
            { label: tr("BEST", "الأفضل"), value: best ? best : "—" },
          ],
        })}
        <div class="mem-body">
          <div class="mem-toolbar">
            <div class="mem-btn-row">
              <button type="button" class="mem-btn ${state.size === 12 ? "mem-btn--active" : ""}" data-mm-size="12">${esc(tr("Easy 4×3", "سهل 4×3"))}</button>
              <button type="button" class="mem-btn ${state.size === 16 ? "mem-btn--active" : ""}" data-mm-size="16">${esc(tr("Medium 4×4", "متوسط 4×4"))}</button>
              <button type="button" class="mem-btn ${state.size === 20 ? "mem-btn--active" : ""}" data-mm-size="20">${esc(tr("Hard 5×4", "صعب 5×4"))}</button>
            </div>
            <button type="button" class="mem-btn mem-btn--primary" data-mm-new>${esc(tr("Shuffle New", "خلط جديد"))}</button>
          </div>
          ${state.won ? `<div class="mem-summary"><h3>${esc(tr("All Pairs Found!", "وجدت جميع الأزواج!"))}</h3><p>${esc(tr(`Finished in ${state.moves} calm moves.`, `أنهيتها في ${state.moves} حركة.`))}</p></div>` : ""}
          <div class="mem-match-grid" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr));" dir="ltr">
            ${cardsHtml}
          </div>
        </div>
      `;

      panel.querySelectorAll("[data-mm-size]").forEach((btn) => {
        btn.addEventListener("click", () => start(Number(btn.getAttribute("data-mm-size"))));
      });
      panel.querySelector("[data-mm-new]")?.addEventListener("click", () => start(state.size));
      panel.querySelectorAll("[data-mm-idx]").forEach((btn) => {
        btn.addEventListener("click", () => flip(Number(btn.getAttribute("data-mm-idx"))));
      });
    }

    return { init: () => start(12), render };
  })();

  // =========================================================
  // 4. REMEMBER THE SEQUENCE (Calm Simon)
  // =========================================================
  const MemSeqGame = (() => {
    const SYMBOLS = ["●", "◆", "▲", "■"];
    const state = {
      seq: [],
      input: [],
      phase: "idle", // idle | showing | playing | lost
      lit: -1,
      replayed: false,
      msg: null,
      runId: 0,
    };

    function playSequence() {
      const id = ++state.runId;
      state.phase = "showing";
      state.input = [];
      state.lit = -1;
      state.msg = { kind: "info", text: tr("Watch and listen carefully...", "شاهد واستمع بهدوء...") };
      render();

      let i = 0;
      const step = () => {
        if (id !== state.runId) return;
        if (i >= state.seq.length) {
          state.lit = -1;
          state.phase = "playing";
          state.msg = { kind: "info", text: tr("Your turn! Tap the same order.", "دورك! اضغط بنفس الترتيب.") };
          render();
          return;
        }
        const pad = state.seq[i];
        state.lit = pad;
        sfx.pad(pad);
        render();
        setTimeout(() => {
          if (id !== state.runId) return;
          state.lit = -1;
          render();
          i += 1;
          setTimeout(step, 280);
        }, 620);
      };
      setTimeout(step, 420);
    }

    function startNew() {
      state.seq = [Math.floor(Math.random() * 4)];
      state.replayed = false;
      playSequence();
    }

    function replayOnce() {
      if (state.phase !== "playing" || state.replayed) return;
      state.replayed = true;
      playSequence();
    }

    function pressPad(pad) {
      if (state.phase !== "playing") return;
      state.lit = pad;
      sfx.pad(pad);
      render();
      setTimeout(() => {
        if (state.lit === pad) {
          state.lit = -1;
          render();
        }
      }, 220);

      const pos = state.input.length;
      if (state.seq[pos] !== pad) {
        state.phase = "lost";
        state.runId += 1;
        setBest("memseq_best", Math.max(0, state.seq.length - 1));
        sfx.bad();
        state.msg = {
          kind: "bad",
          text: tr(
            `Nice try! You remembered ${Math.max(0, state.seq.length - 1)} steps in a row.`,
            `محاولة رائعة! تذكّرت ${Math.max(0, state.seq.length - 1)} خطوات متتالية.`
          ),
        };
        render();
        return;
      }

      state.input.push(pad);
      if (state.input.length === state.seq.length) {
        setBest("memseq_best", state.seq.length);
        state.phase = "showing";
        state.msg = { kind: "good", text: tr("Lovely! Adding one more step...", "رائع! نضيف خطوة واحدة...") };
        render();
        setTimeout(() => {
          state.seq.push(Math.floor(Math.random() * 4));
          state.replayed = false;
          playSequence();
        }, 900);
      }
    }

    function render() {
      const panel = getPanel("memseq");
      if (!panel) return;
      const pads = [0, 1, 2, 3]
        .map(
          (p) =>
            `<button type="button" class="mem-seq-pad mem-seq-pad--${p} ${state.lit === p ? "is-lit" : ""}" data-seq-pad="${p}" ${state.phase !== "playing" ? "disabled" : ""} aria-label="${esc(tr(`Color ${p + 1}`, `لون ${p + 1}`))}">${SYMBOLS[p]}</button>`
        )
        .join("");

      panel.innerHTML = `
        ${renderHeader({
          tag: tr("Memory", "ذاكرة"),
          title: tr("Remember Sequence", "تذكّر التسلسل"),
          sub: tr("Follow the gentle light & chime pattern. No rush — use Replay anytime.", "اتبع الأضواء والنغمات الهادئة. يمكنك إعادة العرض في أي جولة."),
          stats: [
            { label: tr("LEVEL", "المستوى"), value: state.seq.length || 0 },
            { label: tr("BEST", "الأفضل"), value: getBest("memseq_best") },
          ],
        })}
        <div class="mem-body">
          ${state.msg ? feedbackHtml(state.msg.kind, state.msg.text) : feedbackHtml("info", tr("Press Start to see your first chime.", "اضغط ابدأ لمشاهدة أول نغمة."))}
          <div class="mem-seq-grid" dir="ltr">${pads}</div>
          <div class="mem-toolbar">
            <div class="mem-btn-row">
              <button type="button" class="mem-btn mem-btn--primary" data-seq-start>${esc(state.phase === "idle" ? tr("Start", "ابدأ") : tr("Start Over", "بدء من جديد"))}</button>
              <button type="button" class="mem-btn mem-btn--amber" data-seq-replay ${state.phase !== "playing" || state.replayed ? "disabled" : ""}>🔁 ${esc(tr("Replay Round", "إعادة العرض"))}</button>
            </div>
          </div>
        </div>
      `;

      panel.querySelector("[data-seq-start]")?.addEventListener("click", startNew);
      panel.querySelector("[data-seq-replay]")?.addEventListener("click", replayOnce);
      panel.querySelectorAll("[data-seq-pad]").forEach((btn) => {
        btn.addEventListener("click", () => pressPad(Number(btn.getAttribute("data-seq-pad"))));
      });
    }

    return { init: render, render };
  })();

  // =========================================================
  // SHARED 10-QUESTION QUIZ FACTORY (Capitals, History, Proverbs, Missing)
  // =========================================================
  function createQuizGame(cfg) {
    const state = {
      order: [],
      idx: 0,
      score: 0,
      picked: null,
      answered: false,
      done: false,
      choices: [],
    };

    function current() {
      return cfg.items[state.order[state.idx]];
    }

    function setup() {
      const q = current();
      const lang = getLang();
      state.choices = shuffle(q.options[lang].map((label, i) => ({ label, i })));
      state.picked = null;
      state.answered = false;
    }

    function restart() {
      const count = Math.min(cfg.roundSize || 10, cfg.items.length);
      state.order = shuffle(cfg.items.map((_, i) => i)).slice(0, count);
      state.idx = 0;
      state.score = 0;
      state.done = false;
      setup();
      render();
    }

    function answer(optIdx) {
      if (state.answered) return;
      state.picked = optIdx;
      state.answered = true;
      const q = current();
      if (optIdx === q.answer) {
        state.score += 1;
        setBest(cfg.bestKey, state.score);
        sfx.good();
      } else {
        sfx.bad();
      }
      render();
    }

    function next() {
      sfx.tap();
      if (state.idx + 1 >= state.order.length) {
        state.done = true;
        sfx.win();
      } else {
        state.idx += 1;
        setup();
      }
      render();
    }

    function render() {
      const panel = getPanel(cfg.id);
      if (!panel) return;
      if (!state.order.length) restart();

      const lang = getLang();
      const head = renderHeader({
        tag: tr(cfg.tag.en, cfg.tag.ar),
        title: tr(cfg.title.en, cfg.title.ar),
        sub: tr(cfg.sub.en, cfg.sub.ar),
        stats: [
          { label: tr("Q", "السؤال"), value: `${Math.min(state.idx + 1, state.order.length)}/${state.order.length}` },
          { label: tr("SCORE", "النتيجة"), value: state.score },
          { label: tr("BEST", "الأفضل"), value: getBest(cfg.bestKey) },
        ],
      });

      if (state.done) {
        panel.innerHTML = `
          ${head}
          <div class="mem-body">
            <div class="mem-summary">
              <h3>${esc(tr("Well Done!", "أحسنت!"))}</h3>
              <p>${esc(tr(`You answered ${state.score} out of ${state.order.length} correctly.`, `أجبت عن ${state.score} من أصل ${state.order.length} إجابات صحيحة.`))}</p>
              <button type="button" class="mem-btn mem-btn--primary" data-qz-restart>${esc(tr("Play Another Round", "جولة جديدة"))}</button>
            </div>
          </div>
        `;
        panel.querySelector("[data-qz-restart]")?.addEventListener("click", restart);
        return;
      }

      const q = current();
      const optionsSource = q.options[lang];
      // Keep order synced on language switch
      if (!state.choices.length || !optionsSource.includes(state.choices[0].label)) {
        state.choices = state.choices.length
          ? state.choices.map((c) => ({ i: c.i, label: optionsSource[c.i] }))
          : shuffle(optionsSource.map((label, i) => ({ label, i })));
      }

      const optsHtml = state.choices
        .map((c) => {
          let cls = "";
          if (state.answered) {
            if (c.i === q.answer) cls = "is-correct";
            else if (c.i === state.picked) cls = "is-wrong";
          }
          return `<button type="button" class="mem-option ${cls}" data-qz-opt="${c.i}" ${state.answered ? "disabled" : ""}>${esc(c.label)}</button>`;
        })
        .join("");

      const fb = state.answered
        ? feedbackHtml(
            state.picked === q.answer ? "good" : "bad",
            `${state.picked === q.answer ? tr("Correct!", "صحيح!") : `${tr("Right answer:", "الإجابة الصحيحة:")} ${optionsSource[q.answer]}.`} ${q.fact ? q.fact[lang] : ""}`
          )
        : "";

      panel.innerHTML = `
        ${head}
        <div class="mem-body">
          <div class="mem-card-box">
            <div class="mem-kicker">${esc(q.kicker ? q.kicker[lang] : tr(cfg.tag.en, cfg.tag.ar))}</div>
            <div class="mem-question">${esc(q.q[lang])}</div>
          </div>
          ${fb}
          <div class="mem-options">${optsHtml}</div>
          <div class="mem-toolbar">
            <div class="mem-btn-row">
              ${
                state.answered
                  ? `<button type="button" class="mem-btn mem-btn--primary" data-qz-next>${esc(state.idx + 1 >= state.order.length ? tr("See Results", "عرض النتيجة") : tr("Next Question", "السؤال التالي"))}</button>`
                  : `<button type="button" class="mem-btn" data-qz-restart>${esc(tr("New Round", "جولة جديدة"))}</button>`
              }
            </div>
          </div>
        </div>
      `;

      panel.querySelectorAll("[data-qz-opt]").forEach((btn) => {
        btn.addEventListener("click", () => answer(Number(btn.getAttribute("data-qz-opt"))));
      });
      panel.querySelector("[data-qz-next]")?.addEventListener("click", next);
      panel.querySelector("[data-qz-restart]")?.addEventListener("click", restart);
    }

    return { init: restart, render };
  }

  // 5. WORLD CAPITALS
  const CapitalsGame = createQuizGame({
    id: "capitals",
    bestKey: "capitals_best",
    tag: { en: "Geography", ar: "جغرافيا" },
    title: { en: "World Capitals", ar: "عواصم العالم" },
    sub: { en: "Enjoy 10 classic capital questions with a short fact after each answer.", ar: "استمتع بعشرة أسئلة عن العواصم مع معلومة لطيفة بعد كل إجابة." },
    roundSize: 10,
    items: [
      {
        q: { en: "What is the capital of the United Arab Emirates?", ar: "ما هي عاصمة دولة الإمارات العربية المتحدة؟" },
        options: { en: ["Abu Dhabi", "Dubai", "Sharjah", "Al Ain"], ar: ["أبوظبي", "دبي", "الشارقة", "العين"] },
        answer: 0,
        fact: { en: "Abu Dhabi sits on an island and is the federal capital since 1971.", ar: "تقع أبوظبي على جزيرة وهي العاصمة منذ عام 1971." },
      },
      {
        q: { en: "What is the capital of Egypt?", ar: "ما هي عاصمة مصر؟" },
        options: { en: ["Cairo", "Alexandria", "Luxor", "Giza"], ar: ["القاهرة", "الإسكندرية", "الأقصر", "الجيزة"] },
        answer: 0,
        fact: { en: "Cairo is fondly known as the City of a Thousand Minarets.", ar: "تُعرف القاهرة بمدينة الألف مئذنة." },
      },
      {
        q: { en: "What is the capital of Jordan?", ar: "ما هي عاصمة الأردن؟" },
        options: { en: ["Amman", "Petra", "Aqaba", "Irbid"], ar: ["عمّان", "البتراء", "العقبة", "إربد"] },
        answer: 0,
        fact: { en: "Amman was historically built across seven rolling hills.", ar: "بُنيت عمّان قديماً فوق سبعة تلال جميلة." },
      },
      {
        q: { en: "What is the capital of Morocco?", ar: "ما هي عاصمة المغرب؟" },
        options: { en: ["Rabat", "Casablanca", "Marrakesh", "Tangier"], ar: ["الرباط", "الدار البيضاء", "مراكش", "طنجة"] },
        answer: 0,
        fact: { en: "Rabat lies along the Atlantic coast at the Bou Regreg river.", ar: "تطل الرباط على المحيط الأطلسي عند مصب نهر أبي رقراق." },
      },
      {
        q: { en: "What is the capital of Oman?", ar: "ما هي عاصمة سلطنة عُمان؟" },
        options: { en: ["Muscat", "Salalah", "Sohar", "Nizwa"], ar: ["مسقط", "صلالة", "صحار", "نزوى"] },
        answer: 0,
        fact: { en: "Muscat is framed by rugged mountains and the Sea of Oman.", ar: "تحتضن الجبال وبحر عُمان مدينة مسقط العريقة." },
      },
      {
        q: { en: "What is the capital of Lebanon?", ar: "ما هي عاصمة لبنان؟" },
        options: { en: ["Beirut", "Tripoli", "Sidon", "Byblos"], ar: ["بيروت", "طرابلس", "صيدا", "جبيل"] },
        answer: 0,
        fact: { en: "Beirut is one of the oldest continuously inhabited cities on Earth.", ar: "تُعد بيروت من أقدم المدن المأهولة في التاريخ." },
      },
      {
        q: { en: "What is the capital of Italy?", ar: "ما هي عاصمة إيطاليا؟" },
        options: { en: ["Rome", "Milan", "Venice", "Florence"], ar: ["روما", "ميلانو", "البندقية", "فلورنسا"] },
        answer: 0,
        fact: { en: "Rome has been called the Eternal City for over two millennia.", ar: "تُلقّب روما بالمدينة الخالدة منذ آلاف السنين." },
      },
      {
        q: { en: "What is the capital of Japan?", ar: "ما هي عاصمة اليابان؟" },
        options: { en: ["Tokyo", "Kyoto", "Osaka", "Nagoya"], ar: ["طوكيو", "كيوتو", "أوساكا", "ناغويا"] },
        answer: 0,
        fact: { en: "Tokyo was once named Edo before becoming the imperial capital in 1868.", ar: "كانت طوكيو تُسمى إيدو قبل أن تصبح العاصمة عام 1868." },
      },
      {
        q: { en: "What is the capital of Spain?", ar: "ما هي عاصمة إسبانيا؟" },
        options: { en: ["Madrid", "Barcelona", "Seville", "Granada"], ar: ["مدريد", "برشلونة", "إشبيلية", "غرناطة"] },
        answer: 0,
        fact: { en: "Madrid sits right in the geographical center of Spain.", ar: "تقع مدريد في قلب إسبانيا الجغرافي." },
      },
      {
        q: { en: "What is the capital of Canada?", ar: "ما هي عاصمة كندا؟" },
        options: { en: ["Ottawa", "Toronto", "Vancouver", "Montreal"], ar: ["أوتاوا", "تورنتو", "فانكوفر", "مونتريال"] },
        answer: 0,
        fact: { en: "Many people guess Toronto, yet Ottawa has been the capital since 1857.", ar: "يظن الكثيرون أنها تورنتو، لكن أوتاوا هي العاصمة منذ 1857." },
      },
      {
        q: { en: "What is the capital of Switzerland?", ar: "ما هي عاصمة سويسرا؟" },
        options: { en: ["Bern", "Zurich", "Geneva", "Basel"], ar: ["برن", "زيورخ", "جنيف", "بازل"] },
        answer: 0,
        fact: { en: "Bern's charming old town is wrapped around a bend in the Aare River.", ar: "يحيط نهر آر ببلدة برن القديمة التاريخية." },
      },
      {
        q: { en: "What is the capital of Türkiye?", ar: "ما هي عاصمة تركيا؟" },
        options: { en: ["Ankara", "Istanbul", "Izmir", "Bursa"], ar: ["أنقرة", "إسطنبول", "إزمير", "بورصة"] },
        answer: 0,
        fact: { en: "Ankara became the capital of the modern republic in 1923.", ar: "أصبحت أنقرة عاصمة الجمهورية التركية عام 1923." },
      },
      {
        q: { en: "What is the capital of Greece?", ar: "ما هي عاصمة اليونان؟" },
        options: { en: ["Athens", "Sparta", "Thessaloniki", "Crete"], ar: ["أثينا", "إسبرطة", "سالونيك", "كريت"] },
        answer: 0,
        fact: { en: "Athens hosted the very first modern Olympic Games in 1896.", ar: "استضافت أثينا أول دورة ألعاب أولمبية حديثة عام 1896." },
      },
      {
        q: { en: "What is the capital of Portugal?", ar: "ما هي عاصمة البرتغال؟" },
        options: { en: ["Lisbon", "Porto", "Faro", "Coimbra"], ar: ["لشبونة", "بورتو", "فارو", "كويمبرا"] },
        answer: 0,
        fact: { en: "Lisbon is famous for its sunny tiled walls and vintage yellow trams.", ar: "تشتهر لشبونة ببيوتها المزخرفة وعربات الترام الصفراء القديمة." },
      },
      {
        q: { en: "What is the capital of Australia?", ar: "ما هي عاصمة أستراليا؟" },
        options: { en: ["Canberra", "Sydney", "Melbourne", "Perth"], ar: ["كانبيرا", "سيدني", "ملبورن", "بيرث"] },
        answer: 0,
        fact: { en: "Canberra was chosen as a friendly compromise between Sydney and Melbourne.", ar: "اختيرت كانبيرا حلاً وسطاً بين مدينتي سيدني وملبورن." },
      },
    ],
  });

  // 6. YEARS & INVENTIONS
  const HistoryGame = createQuizGame({
    id: "history",
    bestKey: "history_best",
    tag: { en: "Past Knowledge", ar: "ذكريات التاريخ" },
    title: { en: "Years & Inventions", ar: "سنوات واختراعات" },
    sub: { en: "Revisit classic dates, inventions, and moments that shaped our lives.", ar: "استرجع التواريخ والاختراعات التي غيّرت حياتنا." },
    roundSize: 10,
    items: [
      {
        q: { en: "In which year was the United Arab Emirates founded?", ar: "في أي عام تأسست دولة الإمارات العربية المتحدة؟" },
        options: { en: ["1971", "1965", "1978", "1982"], ar: ["1971", "1965", "1978", "1982"] },
        answer: 0,
        fact: { en: "December 2, 1971 marked the historic union.", ar: "أُعلن قيام الاتحاد في الثاني من ديسمبر عام 1971." },
      },
      {
        q: { en: "In which year did humans first walk on the Moon?", ar: "في أي عام وطأت قدم الإنسان سطح القمر لأول مرة؟" },
        options: { en: ["1969", "1959", "1974", "1962"], ar: ["1969", "1959", "1974", "1962"] },
        answer: 0,
        fact: { en: "Apollo 11 landed on the Moon on July 20, 1969.", ar: "هبطت مركبة أبولو 11 على القمر في يوليو 1969." },
      },
      {
        q: { en: "In which year did Alexander Graham Bell patent the telephone?", ar: "في أي عام سجّل غراهام بيل براءة اختراع الهاتف؟" },
        options: { en: ["1876", "1902", "1845", "1918"], ar: ["1876", "1902", "1845", "1918"] },
        answer: 0,
        fact: { en: "The earliest telephone call was just a short sentence between rooms.", ar: "كانت أول مكالمة هاتفية جملة قصيرة بين غرفتين متجاورتين." },
      },
      {
        q: { en: "When did the Wright brothers achieve the first powered flight?", ar: "في أي عام نجح الأخوان رايت في أول طيران بمحرك؟" },
        options: { en: ["1903", "1889", "1921", "1930"], ar: ["1903", "1889", "1921", "1930"] },
        answer: 0,
        fact: { en: "Their first flight lasted 12 seconds at Kitty Hawk.", ar: "دامت أول رحلة 12 ثانية فقط لكنها فتحت أبواب السماء." },
      },
      {
        q: { en: "In which year did Alexander Fleming discover penicillin?", ar: "في أي عام اكتشف ألكسندر فليمنغ البنسلين؟" },
        options: { en: ["1928", "1905", "1951", "1946"], ar: ["1928", "1905", "1951", "1946"] },
        answer: 0,
        fact: { en: "That chance discovery went on to save millions of lives.", ar: "أنقذ هذا الاكتشاف المذهل ملايين الأرواح حول العالم." },
      },
      {
        q: { en: "When did the Suez Canal officially open to ships?", ar: "في أي عام افتُتحت قناة السويس رسمياً للملاحة؟" },
        options: { en: ["1869", "1901", "1842", "1914"], ar: ["1869", "1901", "1842", "1914"] },
        answer: 0,
        fact: { en: "It dramatically shortened sea travel between Europe and Asia.", ar: "اختصرت قناة السويس المسافة البحرية بين الشرق والغرب." },
      },
      {
        q: { en: "In which year was the Burj Khalifa officially opened?", ar: "في أي عام افتُتح برج خليفة رسمياً؟" },
        options: { en: ["2010", "2006", "2014", "2002"], ar: ["2010", "2006", "2014", "2002"] },
        answer: 0,
        fact: { en: "Opened on January 4, 2010, towering at 828 meters.", ar: "افتُتح في يناير 2010 بارتفاع يبلغ 828 متراً." },
      },
      {
        q: { en: "In which year did the World Wide Web get proposed?", ar: "في أي عام اقتُرحت شبكة الويب العالمية (الإنترنت كما نعرفه)؟" },
        options: { en: ["1989", "1975", "1998", "2003"], ar: ["1989", "1975", "1998", "2003"] },
        answer: 0,
        fact: { en: "Tim Berners-Lee sketched the first proposal in March 1989.", ar: "اقترح تيم بيرنرز لي فكرة الويب في مارس 1989." },
      },
      {
        q: { en: "Who is credited with inventing the movable-type printing press in Europe?", ar: "من يُنسب إليه اختراع المطبعة الحديثة في أوروبا؟" },
        options: { en: ["Johannes Gutenberg", "Galileo Galilei", "Isaac Newton", "Louis Pasteur"], ar: ["يوهانس غوتنبرغ", "غاليليو غاليلي", "إسحاق نيوتن", "لويس باستور"] },
        answer: 0,
        fact: { en: "Around 1440, Gutenberg's press made books affordable for ordinary families.", ar: "حوالي عام 1440 جعلت المطبعة الكتب في متناول الجميع." },
      },
      {
        q: { en: "In which year were the first modern Olympic Games held?", ar: "في أي عام أُقيمت أول دورة ألعاب أولمبية حديثة؟" },
        options: { en: ["1896", "1908", "1880", "1924"], ar: ["1896", "1908", "1880", "1924"] },
        answer: 0,
        fact: { en: "Athens welcomed athletes from 14 nations in spring 1896.", ar: "استقبلت أثينا رياضيين من 14 دولة في ربيع 1896." },
      },
      {
        q: { en: "Who sent the first transatlantic radio signal in 1901?", ar: "من أرسل أول إشارة راديو عبر المحيط الأطلسي عام 1901؟" },
        options: { en: ["Guglielmo Marconi", "Nikola Tesla", "James Watt", "Michael Faraday"], ar: ["غولييلمو ماركوني", "نيكولا تسلا", "جيمس واط", "مايكل فاراداي"] },
        answer: 0,
        fact: { en: "The simple Morse letter 'S' ushered in the golden age of radio.", ar: "بدأت رحلة الإذاعة العالمية بإشارة بسيطة عبر الأطلسي." },
      },
      {
        q: { en: "Around which year did Karl Benz patent the first motor car?", ar: "في أي عام تقريباً سجّل كارل بنز براءة اختراع أول سيارة؟" },
        options: { en: ["1886", "1912", "1860", "1925"], ar: ["1886", "1912", "1860", "1925"] },
        answer: 0,
        fact: { en: "His three-wheeled Motorwagen sparked a whole new century of travel.", ar: "كانت عربته ذات العجلات الثلاث بداية عصر السيارات الحديث." },
      },
    ],
  });

  // 7. CLASSIC PROVERBS
  const ProverbsGame = createQuizGame({
    id: "proverbs",
    bestKey: "proverbs_best",
    tag: { en: "Classic Wisdom", ar: "أمثال وحكم" },
    title: { en: "Classic Proverbs", ar: "أمثال خالدة" },
    sub: { en: "Complete beloved English and Arabic sayings passed down through generations.", ar: "أكمل أشهر الأمثال العربية والعالمية المتوارثة." },
    roundSize: 10,
    items: [
      {
        q: { en: "“A stitch in time saves …”", ar: "«الصبر مفتاح …»" },
        options: { en: ["nine", "gold", "shoes", "hours"], ar: ["الفرج", "الغنى", "البيت", "السفر"] },
        answer: 0,
        fact: { en: "Fixing a small problem early prevents a bigger one later.", ar: "التحلي بالصبر يفتح أبواب الحل والراحة." },
      },
      {
        q: { en: "“Better late than …”", ar: "«من جدّ …»" },
        options: { en: ["never", "sorry", "early", "busy"], ar: ["وجد", "نام", "سافر", "صمت"] },
        answer: 0,
        fact: { en: "A timeless reminder to keep moving forward.", ar: "الاجتهاد والمثابرة طريق النجاح دائماً." },
      },
      {
        q: { en: "“Actions speak louder than …”", ar: "«العقل السليم في الجسم …»" },
        options: { en: ["words", "dreams", "bells", "songs"], ar: ["السليم", "الكبير", "الهادئ", "الطويل"] },
        answer: 0,
        fact: { en: "What we do matters far more than promises.", ar: "الصحة الجيدة تعين على صفاء الذهن ونشاطه." },
      },
      {
        q: { en: "“Don't count your chickens before they …”", ar: "«الجار قبل …»" },
        options: { en: ["hatch", "fly", "sleep", "run"], ar: ["الدار", "المال", "العمل", "السوق"] },
        answer: 0,
        fact: { en: "Enjoy plans, but wait until results arrive.", ar: "الجيرة الطيبة أهم من جمال المنزل نفسه." },
      },
      {
        q: { en: "“Every cloud has a silver …”", ar: "«خير الكلام ما قلّ و…»" },
        options: { en: ["lining", "shadow", "river", "story"], ar: ["دلّ", "طال", "عاد", "مال"] },
        answer: 0,
        fact: { en: "Even difficult days carry hidden blessings.", ar: "الكلمة المختصرة الواضحة أبلغ أثراً من الإطالة." },
      },
      {
        q: { en: "“Home is where the …”", ar: "«الوقت كالسيف إن لم تقطعه …»" },
        options: { en: ["heart is", "door is", "sun sets", "road ends"], ar: ["قطعك", "سبقك", "تركك", "غلبك"] },
        answer: 0,
        fact: { en: "Family and warmth turn any house into home.", ar: "حسن استغلال الوقت كنز لا يُقدّر بثمن." },
      },
      {
        q: { en: "“The early bird catches the …”", ar: "«ربّ ضارةٍ …»" },
        options: { en: ["worm", "breeze", "boat", "train"], ar: ["نافعة", "بعيدة", "عالية", "هادئة"] },
        answer: 0,
        fact: { en: "A peaceful early start rewards the day.", ar: "قد يأتي الخير من أمرٍ بدا صعباً في أوله." },
      },
      {
        q: { en: "“Practice makes …”", ar: "«في التأني السلامة وفي العجلة …»" },
        options: { en: ["perfect", "quiet", "lucky", "simple"], ar: ["الندامة", "البداية", "الخفة", "السهولة"] },
        answer: 0,
        fact: { en: "Gentle daily effort builds lasting skill.", ar: "التريث والتفكير يجنّباننا كثيراً من الأخطاء." },
      },
      {
        q: { en: "“Look before you …”", ar: "«الكتاب خير …»" },
        options: { en: ["leap", "bake", "sing", "write"], ar: ["جليس", "طريق", "مساء", "سؤال"] },
        answer: 0,
        fact: { en: "A moment of calm thought saves trouble.", ar: "القراءة رفيق وفيّ يثري القلب والعقل." },
      },
      {
        q: { en: "“Honesty is the best …”", ar: "«من تواضع للهِ …»" },
        options: { en: ["policy", "garden", "window", "season"], ar: ["رفعه", "عرفه", "سبقَه", "أكرمه"] },
        answer: 0,
        fact: { en: "Truthfulness builds trust that lasts a lifetime.", ar: "التواضع يرفع قدر الإنسان في القلوب." },
      },
      {
        q: { en: "“Where there's a will, there's a …”", ar: "«الصديق عند …»" },
        options: { en: ["way", "bridge", "lamp", "clock"], ar: ["الضيق", "البحر", "الفجر", "الباب"] },
        answer: 0,
        fact: { en: "Quiet determination opens unexpected paths.", ar: "تظهر قيمة الصداقة الحقيقية وقت الحاجة." },
      },
      {
        q: { en: "“Silence is …”", ar: "«العلم نور والجهل …»" },
        options: { en: ["golden", "heavy", "short", "purple"], ar: ["ظلام", "غبار", "سراب", "صمت"] },
        answer: 0,
        fact: { en: "Sometimes listening calmly says the most.", ar: "المعرفة تضيء طريق الإنسان وتوسّع أفقه." },
      },
    ],
  });

  // 8. WORD SEARCH (8x8 large-print)
  const WS_THEMES = {
    en: [
      { name: "Cozy Home", words: ["TEA", "LAMP", "BOOK", "SOFA", "GARDEN", "BREAD"] },
      { name: "Nature Walk", words: ["TREE", "RAIN", "MOON", "BIRD", "FLOWER", "RIVER"] },
      { name: "UAE Heritage", words: ["PALM", "SAND", "GOLD", "PEARL", "FALCON", "FORT"] },
    ],
    ar: [
      { name: "البيت الدافئ", words: ["قهوة", "كتاب", "شاي", "مصباح", "حديقة", "خبز"] },
      { name: "جمال الطبيعة", words: ["نخلة", "قمر", "بحر", "نسيم", "زيتون", "سماء"] },
      { name: "تراث الإمارات", words: ["صقر", "صحراء", "لؤلؤ", "خيمة", "تمر", "رمل"] },
    ],
  };

  const WordSearchGame = (() => {
    const N = 8;
    const EN_FILL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const AR_FILL = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";

    const state = {
      lang: "en",
      themeIdx: 0,
      grid: [],
      placements: [], // { word, cells: [[r,c], ...] }
      found: new Set(),
      startCell: null,
      hintCell: null,
      msg: null,
    };

    function buildGrid() {
      state.lang = getLang();
      const themes = WS_THEMES[state.lang];
      const theme = themes[state.themeIdx % themes.length];
      const fillChars = state.lang === "ar" ? AR_FILL : EN_FILL;
      const grid = Array.from({ length: N }, () => Array(N).fill(""));
      const placements = [];

      const dirs = [
        [0, 1], // across
        [1, 0], // down
      ];

      theme.words.forEach((raw) => {
        const letters = raw.split("");
        let placed = false;
        for (let attempt = 0; attempt < 120 && !placed; attempt += 1) {
          const [dr, dc] = pickOne(dirs);
          const maxR = dr === 1 ? N - letters.length : N - 1;
          const maxC = dc === 1 ? N - letters.length : N - 1;
          if (maxR < 0 || maxC < 0) continue;
          const r0 = Math.floor(Math.random() * (maxR + 1));
          const c0 = Math.floor(Math.random() * (maxC + 1));

          let ok = true;
          const cells = [];
          for (let i = 0; i < letters.length; i += 1) {
            const r = r0 + dr * i;
            const c = c0 + dc * i;
            if (grid[r][c] !== "" && grid[r][c] !== letters[i]) {
              ok = false;
              break;
            }
            cells.push([r, c]);
          }
          if (ok) {
            cells.forEach(([r, c], i) => {
              grid[r][c] = letters[i];
            });
            placements.push({ word: raw, cells });
            placed = true;
          }
        }
      });

      for (let r = 0; r < N; r += 1) {
        for (let c = 0; c < N; c += 1) {
          if (!grid[r][c]) {
            grid[r][c] = fillChars[Math.floor(Math.random() * fillChars.length)];
          }
        }
      }

      state.grid = grid;
      state.placements = placements;
      state.found = new Set();
      state.startCell = null;
      state.hintCell = null;
      state.msg = {
        kind: "info",
        text: tr(
          "Tap the FIRST letter of a word, then tap its LAST letter.",
          "اضغط على أول حرف من الكلمة، ثم اضغط على آخر حرف فيها."
        ),
      };
    }

    function cellKey(r, c) {
      return `${r},${c}`;
    }

    function foundKeys() {
      const set = new Set();
      state.placements.forEach((p) => {
        if (state.found.has(p.word)) {
          p.cells.forEach(([r, c]) => set.add(cellKey(r, c)));
        }
      });
      return set;
    }

    function onCell(r, c) {
      sfx.tap();
      if (!state.startCell) {
        state.startCell = [r, c];
        state.hintCell = null;
        render();
        return;
      }
      const [sr, sc] = state.startCell;
      if (sr === r && sc === c) {
        state.startCell = null;
        render();
        return;
      }

      const match = state.placements.find((p) => {
        if (state.found.has(p.word)) return false;
        const first = p.cells[0];
        const last = p.cells[p.cells.length - 1];
        return (
          (first[0] === sr && first[1] === sc && last[0] === r && last[1] === c) ||
          (last[0] === sr && last[1] === sc && first[0] === r && first[1] === c)
        );
      });

      state.startCell = null;
      if (match) {
        state.found.add(match.word);
        sfx.good();
        if (state.found.size === state.placements.length) {
          setBest("wordsearch_wins", getBest("wordsearch_wins") + 1);
          sfx.win();
          state.msg = {
            kind: "good",
            text: tr("Marvelous! You found every single word!", "ممتاز! وجدت جميع الكلمات!"),
          };
        } else {
          state.msg = {
            kind: "good",
            text: tr(`Found: ${match.word}!`, `وجدت: ${match.word}!`),
          };
        }
      } else {
        sfx.bad();
        state.msg = {
          kind: "bad",
          text: tr("Not quite a word — tap a start letter again.", "ليست كلمة مطلوبة — جرّب بداية أخرى."),
        };
      }
      render();
    }

    function giveHint() {
      const left = state.placements.find((p) => !state.found.has(p.word));
      if (!left) return;
      state.hintCell = left.cells[0];
      state.startCell = null;
      state.msg = {
        kind: "info",
        text: tr(`Look at the blue letter for "${left.word}".`, `انظر للحرف الأزرق لكلمة «${left.word}».`),
      };
      sfx.tap();
      render();
    }

    function nextTheme() {
      state.themeIdx += 1;
      buildGrid();
      render();
    }

    function render() {
      const panel = getPanel("wordsearch");
      if (!panel) return;
      if (!state.grid.length || state.lang !== getLang()) buildGrid();

      const theme = WS_THEMES[state.lang][state.themeIdx % WS_THEMES[state.lang].length];
      const fKeys = foundKeys();

      const cellsHtml = state.grid
        .flatMap((row, r) =>
          row.map((ch, c) => {
            const k = cellKey(r, c);
            const cls = fKeys.has(k)
              ? "is-found"
              : state.startCell && state.startCell[0] === r && state.startCell[1] === c
              ? "is-start"
              : state.hintCell && state.hintCell[0] === r && state.hintCell[1] === c
              ? "is-hint"
              : "";
            return `<button type="button" class="mem-ws-cell ${cls}" data-ws-r="${r}" data-ws-c="${c}">${esc(ch)}</button>`;
          })
        )
        .join("");

      const listHtml = state.placements
        .map(
          (p) =>
            `<span class="mem-ws-word ${state.found.has(p.word) ? "is-found" : ""}">${esc(p.word)}</span>`
        )
        .join("");

      panel.innerHTML = `
        ${renderHeader({
          tag: theme.name,
          title: tr("Word Search", "البحث عن الكلمات"),
          sub: tr("Large, clear 8×8 grid. Words run left-to-right or top-to-bottom.", "شبكة كبيرة واضحة. الكلمات أفقية أو عمودية."),
          stats: [
            { label: tr("FOUND", "وجدت"), value: `${state.found.size}/${state.placements.length}` },
            { label: tr("WINS", "فوز"), value: getBest("wordsearch_wins") },
          ],
        })}
        <div class="mem-body">
          ${state.msg ? feedbackHtml(state.msg.kind, state.msg.text) : ""}
          <div class="mem-ws-layout">
            <div class="mem-ws-grid" dir="${state.lang === "ar" ? "rtl" : "ltr"}">${cellsHtml}</div>
            <div class="mem-card-box">
              <div class="mem-kicker">${esc(tr("Words to find", "الكلمات المطلوبة"))}</div>
              <div class="mem-ws-list">${listHtml}</div>
            </div>
          </div>
          <div class="mem-toolbar">
            <div class="mem-btn-row">
              <button type="button" class="mem-btn mem-btn--amber" data-ws-hint>💡 ${esc(tr("Hint", "تلميح"))}</button>
              <button type="button" class="mem-btn mem-btn--primary" data-ws-next>${esc(tr("New Board", "شبكة جديدة"))}</button>
            </div>
          </div>
        </div>
      `;

      panel.querySelectorAll("[data-ws-r]").forEach((btn) => {
        btn.addEventListener("click", () =>
          onCell(Number(btn.getAttribute("data-ws-r")), Number(btn.getAttribute("data-ws-c")))
        );
      });
      panel.querySelector("[data-ws-hint]")?.addEventListener("click", giveHint);
      panel.querySelector("[data-ws-next]")?.addEventListener("click", nextTheme);
    }

    return { init: () => { buildGrid(); render(); }, render };
  })();

  // 9. WORD SCRAMBLE
  const SCRAMBLE_WORDS = {
    en: [
      { word: "GARDEN", clue: "Where flowers & herbs grow" },
      { word: "COFFEE", clue: "Warm morning cup" },
      { word: "MARKET", clue: "Busy neighborhood souq" },
      { word: "LANTERN", clue: "Old warm night light" },
      { word: "SUNSET", clue: "Evening sky colors" },
      { word: "FAMILY", clue: "People we cherish most" },
      { word: "HARBOR", clue: "Safe spot for wooden boats" },
      { word: "MEMORY", clue: "A moment kept in mind" },
      { word: "DESERT", clue: "Golden rolling dunes" },
      { word: "RADIO", clue: "Classic box of music & news" },
      { word: "TEAPOT", clue: "Pours afternoon tea" },
      { word: "SILVER", clue: "Shining moonlit metal" },
      { word: "BRIDGE", clue: "Connects two banks" },
      { word: "SPRING", clue: "Season of fresh blooms" },
    ],
    ar: [
      { word: "حديقة", clue: "مكان الزهور والأشجار" },
      { word: "قهوة", clue: "مشروب الصباح الدافئ" },
      { word: "مذياع", clue: "جهاز الأخبار والأغاني قديماً" },
      { word: "نخلة", clue: "شجرة مباركة تعطي التمر" },
      { word: "ذاكرة", clue: "تحفظ الذكريات الجميلة" },
      { word: "صحراء", clue: "رمال ذهبية واسعة" },
      { word: "فانوس", clue: "مصباح ليلي جميل" },
      { word: "ساعة", clue: "تخبرنا بالوقت" },
      { word: "بستان", clue: "أرض مليئة بالثمار" },
      { word: "عائلة", clue: "أحبّ الناس إلينا" },
      { word: "مكتبة", clue: "مليئة بالكتب والقصص" },
      { word: "غروب", clue: "ألوان السماء عند المساء" },
      { word: "سفر", clue: "رحلة لاكتشاف أماكن جديدة" },
      { word: "لؤلؤ", clue: "كنز من أعماق البحر" },
    ],
  };

  const ScrambleGame = (() => {
    const state = {
      lang: "en",
      item: null,
      bank: [], // { ch, used }
      slots: [], // bankIndex or null
      streak: 0,
      solved: false,
      msg: null,
    };

    function scrambleLetters(word) {
      const chars = word.split("");
      let out = shuffle(chars);
      let tries = 0;
      while (out.join("") === word && tries < 10) {
        out = shuffle(chars);
        tries += 1;
      }
      return out.map((ch) => ({ ch, used: false }));
    }

    function nextWord() {
      state.lang = getLang();
      const list = SCRAMBLE_WORDS[state.lang];
      const chosen = pickOne(list.filter((w) => !state.item || w.word !== state.item.word)) || list[0];
      state.item = chosen;
      state.bank = scrambleLetters(chosen.word);
      state.slots = Array(chosen.word.length).fill(null);
      state.solved = false;
      state.msg = null;
      render();
    }

    function checkWin() {
      if (state.slots.some((s) => s === null)) return;
      const attempt = state.slots.map((i) => state.bank[i].ch).join("");
      if (attempt === state.item.word) {
        state.solved = true;
        state.streak += 1;
        setBest("scramble_best", state.streak);
        sfx.win();
        state.msg = { kind: "good", text: tr(`Wonderful! "${state.item.word}"`, `أحسنت! «${state.item.word}»`) };
      } else {
        sfx.bad();
        state.msg = { kind: "bad", text: tr("Not quite yet — tap any filled letter to swap it.", "ليست صحيحة بعد — اضغط على أي حرف لإعادته.") };
      }
    }

    function placeFromBank(bIdx) {
      if (state.solved || state.bank[bIdx].used) return;
      const empty = state.slots.indexOf(null);
      if (empty === -1) return;
      state.bank[bIdx].used = true;
      state.slots[empty] = bIdx;
      sfx.tap();
      checkWin();
      render();
    }

    function removeFromSlot(sIdx) {
      if (state.solved || state.slots[sIdx] === null) return;
      const bIdx = state.slots[sIdx];
      state.bank[bIdx].used = false;
      state.slots[sIdx] = null;
      state.msg = null;
      sfx.tap();
      render();
    }

    function clearAll() {
      if (state.solved) return;
      state.bank.forEach((b) => { b.used = false; });
      state.slots = Array(state.item.word.length).fill(null);
      state.msg = null;
      render();
    }

    function shuffleBank() {
      if (state.solved) return;
      const remaining = state.bank.map((b) => b.ch);
      state.bank = scrambleLetters(remaining.join(""));
      state.slots = Array(state.item.word.length).fill(null);
      sfx.tap();
      render();
    }

    function hintNext() {
      if (state.solved) return;
      const target = state.item.word.split("");
      const mismatch = state.slots.findIndex((bIdx, i) => bIdx === null || state.bank[bIdx].ch !== target[i]);
      if (mismatch === -1) return;
      if (state.slots[mismatch] !== null) {
        state.bank[state.slots[mismatch]].used = false;
        state.slots[mismatch] = null;
      }
      const need = target[mismatch];
      let bIdx = state.bank.findIndex((b) => !b.used && b.ch === need);
      if (bIdx === -1) {
        // free it from another wrong slot
        const fromSlot = state.slots.findIndex((id, idx) => idx > mismatch && id !== null && state.bank[id].ch === need);
        if (fromSlot !== -1) {
          bIdx = state.slots[fromSlot];
          state.slots[fromSlot] = null;
          state.bank[bIdx].used = false;
        }
      }
      if (bIdx !== -1) {
        state.bank[bIdx].used = true;
        state.slots[mismatch] = bIdx;
        sfx.tap();
        checkWin();
        render();
      }
    }

    function render() {
      const panel = getPanel("scramble");
      if (!panel) return;
      if (!state.item || state.lang !== getLang()) {
        state.lang = getLang();
        const chosen = pickOne(SCRAMBLE_WORDS[state.lang]);
        state.item = chosen;
        state.bank = scrambleLetters(chosen.word);
        state.slots = Array(chosen.word.length).fill(null);
        state.solved = false;
        state.msg = null;
      }

      const dir = state.lang === "ar" ? "rtl" : "ltr";
      const slotsHtml = state.slots
        .map((bIdx, i) => {
          const filled = bIdx !== null;
          return `<button type="button" class="mem-scr-tile mem-scr-tile--slot ${filled ? "is-filled" : ""}" data-scr-slot="${i}">${filled ? esc(state.bank[bIdx].ch) : ""}</button>`;
        })
        .join("");

      const bankHtml = state.bank
        .map(
          (b, i) =>
            `<button type="button" class="mem-scr-tile" data-scr-bank="${i}" ${b.used || state.solved ? "disabled" : ""}>${esc(b.ch)}</button>`
        )
        .join("");

      panel.innerHTML = `
        ${renderHeader({
          tag: tr("Words", "كلمات"),
          title: tr("Word Scramble", "ترتيب الحروف"),
          sub: tr("Tap the large letter tiles to put the word back in order.", "اضغط على الحروف الكبيرة لترتيب الكلمة الصحيحة."),
          stats: [
            { label: tr("STREAK", "متتالية"), value: state.streak },
            { label: tr("BEST", "الأفضل"), value: getBest("scramble_best") },
          ],
        })}
        <div class="mem-body">
          <div class="mem-card-box">
            <div class="mem-kicker">${esc(tr("Clue", "تلميح"))}: ${esc(state.item.clue)}</div>
            <div class="mem-scr-slots" dir="${dir}">${slotsHtml}</div>
          </div>
          ${state.msg ? feedbackHtml(state.msg.kind, state.msg.text) : ""}
          <div class="mem-scr-bank" dir="${dir}">${bankHtml}</div>
          <div class="mem-toolbar">
            <div class="mem-btn-row">
              <button type="button" class="mem-btn mem-btn--amber" data-scr-hint ${state.solved ? "disabled" : ""}>💡 ${esc(tr("Hint", "تلميح"))}</button>
              <button type="button" class="mem-btn" data-scr-shuf ${state.solved ? "disabled" : ""}>🔀 ${esc(tr("Shuffle", "خلط"))}</button>
              <button type="button" class="mem-btn" data-scr-clear ${state.solved ? "disabled" : ""}>${esc(tr("Clear", "مسح"))}</button>
            </div>
            <button type="button" class="mem-btn mem-btn--primary" data-scr-next>${esc(tr("Next Word", "الكلمة التالية"))}</button>
          </div>
        </div>
      `;

      panel.querySelectorAll("[data-scr-bank]").forEach((btn) => {
        btn.addEventListener("click", () => placeFromBank(Number(btn.getAttribute("data-scr-bank"))));
      });
      panel.querySelectorAll("[data-scr-slot]").forEach((btn) => {
        btn.addEventListener("click", () => removeFromSlot(Number(btn.getAttribute("data-scr-slot"))));
      });
      panel.querySelector("[data-scr-hint]")?.addEventListener("click", hintNext);
      panel.querySelector("[data-scr-shuf]")?.addEventListener("click", shuffleBank);
      panel.querySelector("[data-scr-clear]")?.addEventListener("click", clearAll);
      panel.querySelector("[data-scr-next]")?.addEventListener("click", nextWord);
    }

    return { init: nextWord, render };
  })();

  // 10. ODD ONE OUT
  const ODD_SETS = [
    {
      items: [
        { e: "🍎", en: "Apple", ar: "تفاحة" },
        { e: "🍊", en: "Orange", ar: "برتقالة" },
        { e: "🥕", en: "Carrot", ar: "جزرة" },
        { e: "🍌", en: "Banana", ar: "موزة" },
      ],
      odd: 2,
      why: { en: "Carrot is a vegetable — the other three are fruits.", ar: "الجزر من الخضروات والباقي فواكه." },
    },
    {
      items: [
        { e: "🫖", en: "Teapot", ar: "إبريق شاي" },
        { e: "☕", en: "Cup", ar: "فنجان" },
        { e: "🥄", en: "Spoon", ar: "ملعقة" },
        { e: "🧤", en: "Glove", ar: "قفاز" },
      ],
      odd: 3,
      why: { en: "A glove is worn on your hand — the others belong on a tea tray.", ar: "القفاز يُلبس في اليد، والباقي أدوات مائدة وشاي." },
    },
    {
      items: [
        { e: "🦅", en: "Falcon", ar: "صقر" },
        { e: "🕊️", en: "Dove", ar: "حمامة" },
        { e: "🐪", en: "Camel", ar: "جمل" },
        { e: "🦆", en: "Duck", ar: "بطة" },
      ],
      odd: 2,
      why: { en: "A camel is a mammal — the other three are birds.", ar: "الجمل من الثدييات والباقي طيور." },
    },
    {
      items: [
        { e: "☀️", en: "Sun", ar: "شمس" },
        { e: "🌙", en: "Moon", ar: "قمر" },
        { e: "⭐", en: "Star", ar: "نجمة" },
        { e: "🪑", en: "Chair", ar: "كرسي" },
      ],
      odd: 3,
      why: { en: "The chair is furniture — the other three shine in the sky.", ar: "الكرسي من الأثاث والباقي في السماء." },
    },
    {
      items: [
        { e: "🚗", en: "Car", ar: "سيارة" },
        { e: "🚌", en: "Bus", ar: "حافلة" },
        { e: "⛵", en: "Sailboat", ar: "قارب" },
        { e: "🚲", en: "Bicycle", ar: "دراجة" },
      ],
      odd: 2,
      why: { en: "A sailboat travels on water — the others roll on roads.", ar: "القارب يسير في الماء والباقي على اليابسة." },
    },
    {
      items: [
        { e: "🌹", en: "Rose", ar: "وردة" },
        { e: "🌻", en: "Sunflower", ar: "دوّار الشمس" },
        { e: "🌷", en: "Tulip", ar: "توليب" },
        { e: "🪨", en: "Stone", ar: "حجر" },
      ],
      odd: 3,
      why: { en: "A stone is a rock — the other three are flowers.", ar: "الحجر جماد والباقي زهور." },
    },
    {
      items: [
        { e: "📚", en: "Book", ar: "كتاب" },
        { e: "📰", en: "Newspaper", ar: "جريدة" },
        { e: "✉️", en: "Letter", ar: "رسالة" },
        { e: "☂️", en: "Umbrella", ar: "مظلة" },
      ],
      odd: 3,
      why: { en: "An umbrella keeps off rain — the others are for reading.", ar: "المظلة للمطر والباقي للقراءة." },
    },
    {
      items: [
        { e: "🎹", en: "Piano", ar: "بيانو" },
        { e: "🎻", en: "Violin", ar: "كمان" },
        { e: "🥁", en: "Drum", ar: "طبل" },
        { e: "⏰", en: "Alarm Clock", ar: "منبّه" },
      ],
      odd: 3,
      why: { en: "An alarm clock tells time — the others are musical instruments.", ar: "المنبّه لمعرفة الوقت والباقي آلات موسيقية." },
    },
    {
      items: [
        { e: "🍞", en: "Bread", ar: "خبز" },
        { e: "🥐", en: "Croissant", ar: "كرواسون" },
        { e: "🧁", en: "Cupcake", ar: "كعكة" },
        { e: "🧊", en: "Ice Cube", ar: "مكعب ثلج" },
      ],
      odd: 3,
      why: { en: "Ice is frozen water — the other three come from a bakery.", ar: "الثلج ماء متجمد والباقي مخبوزات." },
    },
    {
      items: [
        { e: "🧣", en: "Scarf", ar: "وشاح" },
        { e: "🧥", en: "Coat", ar: "معطف" },
        { e: "🧤", en: "Mittens", ar: "قفازات" },
        { e: "🕶️", en: "Sunglasses", ar: "نظارة شمس" },
      ],
      odd: 3,
      why: { en: "Sunglasses are for sunny days — the others keep you warm in winter.", ar: "النظارة الشمسية للصيف والباقي للدفء في الشتاء." },
    },
    {
      items: [
        { e: "🌍", en: "Earth", ar: "الأرض" },
        { e: "🪐", en: "Saturn", ar: "زحل" },
        { e: "🌊", en: "Ocean", ar: "محيط" },
        { e: "🌕", en: "Moon", ar: "القمر" },
      ],
      odd: 2,
      why: { en: "An ocean is on Earth — the other three are celestial bodies in space.", ar: "المحيط على الأرض والباقي أجرام سماوية." },
    },
    {
      items: [
        { e: "🐪", en: "Desert", ar: "صحراء" },
        { e: "🌴", en: "Oasis", ar: "واحة" },
        { e: "🏜️", en: "Dunes", ar: "كثبان" },
        { e: "🐧", en: "Penguin", ar: "بطريق" },
      ],
      odd: 3,
      why: { en: "Penguins live in icy southern regions — the others belong in warm deserts.", ar: "البطريق يعيش في الثلوج والباقي يرتبط بالصحراء." },
    },
  ];

  const OddOneGame = (() => {
    const state = {
      order: [],
      idx: 0,
      score: 0,
      picked: null,
      answered: false,
      done: false,
    };

    function restart() {
      state.order = shuffle(ODD_SETS.map((_, i) => i)).slice(0, 10);
      state.idx = 0;
      state.score = 0;
      state.picked = null;
      state.answered = false;
      state.done = false;
      render();
    }

    function pick(i) {
      if (state.answered) return;
      state.picked = i;
      state.answered = true;
      const set = ODD_SETS[state.order[state.idx]];
      if (i === set.odd) {
        state.score += 1;
        setBest("oddone_best", state.score);
        sfx.good();
      } else {
        sfx.bad();
      }
      render();
    }

    function next() {
      sfx.tap();
      if (state.idx + 1 >= state.order.length) {
        state.done = true;
        sfx.win();
      } else {
        state.idx += 1;
        state.picked = null;
        state.answered = false;
      }
      render();
    }

    function render() {
      const panel = getPanel("oddone");
      if (!panel) return;
      if (!state.order.length) restart();

      const lang = getLang();
      const head = renderHeader({
        tag: tr("Logic", "ذكاء"),
        title: tr("Odd One Out", "المختلف بينهم"),
        sub: tr("Spot the one card that does not belong with the other three.", "اختر البطاقة الوحيدة التي لا تنتمي لباقي المجموعة."),
        stats: [
          { label: tr("Q", "السؤال"), value: `${Math.min(state.idx + 1, state.order.length)}/${state.order.length}` },
          { label: tr("SCORE", "النتيجة"), value: state.score },
          { label: tr("BEST", "الأفضل"), value: getBest("oddone_best") },
        ],
      });

      if (state.done) {
        panel.innerHTML = `
          ${head}
          <div class="mem-body">
            <div class="mem-summary">
              <h3>${esc(tr("Sharp Eyes!", "ملاحظة رائعة!"))}</h3>
              <p>${esc(tr(`You spotted ${state.score} out of ${state.order.length}.`, `أصبت في ${state.score} من أصل ${state.order.length}.`))}</p>
              <button type="button" class="mem-btn mem-btn--primary" data-oo-restart>${esc(tr("Play Again", "العب مجدداً"))}</button>
            </div>
          </div>
        `;
        panel.querySelector("[data-oo-restart]")?.addEventListener("click", restart);
        return;
      }

      const set = ODD_SETS[state.order[state.idx]];
      const cardsHtml = set.items
        .map((it, i) => {
          let cls = "";
          if (state.answered) {
            if (i === set.odd) cls = "is-correct";
            else if (i === state.picked) cls = "is-wrong";
          }
          return `
            <button type="button" class="mem-item-card ${cls}" data-oo-i="${i}" ${state.answered ? "disabled" : ""}>
              <span class="mem-emoji" aria-hidden="true">${it.e}</span>
              <span>${esc(it[lang])}</span>
            </button>
          `;
        })
        .join("");

      const fb = state.answered
        ? feedbackHtml(state.picked === set.odd ? "good" : "bad", set.why[lang])
        : "";

      panel.innerHTML = `
        ${head}
        <div class="mem-body">
          <div class="mem-big-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr));">${cardsHtml}</div>
          ${fb}
          <div class="mem-toolbar">
            <div class="mem-btn-row">
              ${
                state.answered
                  ? `<button type="button" class="mem-btn mem-btn--primary" data-oo-next>${esc(state.idx + 1 >= state.order.length ? tr("See Results", "عرض النتيجة") : tr("Next Set", "المجموعة التالية"))}</button>`
                  : `<button type="button" class="mem-btn" data-oo-restart>${esc(tr("Restart", "إعادة"))}</button>`
              }
            </div>
          </div>
        </div>
      `;

      panel.querySelectorAll("[data-oo-i]").forEach((btn) => {
        btn.addEventListener("click", () => pick(Number(btn.getAttribute("data-oo-i"))));
      });
      panel.querySelector("[data-oo-next]")?.addEventListener("click", next);
      panel.querySelector("[data-oo-restart]")?.addEventListener("click", restart);
    }

    return { init: restart, render };
  })();

  // 11. MISSING WORD
  const MissingWordGame = createQuizGame({
    id: "missing",
    bestKey: "missing_best",
    tag: { en: "Trivia", ar: "معرفة" },
    title: { en: "Missing Word", ar: "الكلمة الناقصة" },
    sub: { en: "Fill in the blank using everyday knowledge from yesterday and today.", ar: "املأ الفراغ بالكلمة الصحيحة من ثقافتنا العامة." },
    roundSize: 10,
    items: [
      {
        q: { en: "There are ____ months in a full calendar year.", ar: "في السنة الميلادية الكاملة ____ شهراً." },
        options: { en: ["12", "10", "14", "11"], ar: ["12", "10", "14", "11"] },
        answer: 0,
        fact: { en: "Seven months have 31 days.", ar: "سبعة أشهر من السنة فيها 31 يوماً." },
      },
      {
        q: { en: "The Sun always rises in the ____.", ar: "تشرق الشمس دائماً من جهة ____." },
        options: { en: ["East", "West", "North", "South"], ar: ["الشرق", "الغرب", "الشمال", "الجنوب"] },
        answer: 0,
        fact: { en: "Earth rotates gently eastward every 24 hours.", ar: "تدور الأرض حول نفسها كل 24 ساعة." },
      },
      {
        q: { en: "Water freezes at ____ degrees Celsius.", ar: "يتجمّد الماء عند درجة ____ مئوية." },
        options: { en: ["0°C", "10°C", "-15°C", "5°C"], ar: ["0°", "10°", "-15°", "5°"] },
        answer: 0,
        fact: { en: "And it boils at 100°C at sea level.", ar: "ويغلي عند 100 درجة مئوية عند مستوى البحر." },
      },
      {
        q: { en: "The Nile River flows into the ____ Sea.", ar: "يصب نهر النيل في البحر ____." },
        options: { en: ["Mediterranean", "Red", "Arabian", "Black"], ar: ["المتوسط", "الأحمر", "العربي", "الأسود"] },
        answer: 0,
        fact: { en: "It spreads into a lush fan-shaped delta in Egypt.", ar: "يكوّن دلتا خضراء واسعة في شمال مصر." },
      },
      {
        q: { en: "Honey is naturally made by ____.", ar: "يُصنع العسل الطبيعي بواسطة ____." },
        options: { en: ["bees", "ants", "butterflies", "beetles"], ar: ["النحل", "النمل", "الفراش", "الخنافس"] },
        answer: 0,
        fact: { en: "Pure honey stored sealed can stay fresh for centuries.", ar: "العسل الصافي المحكم الإغلاق يبقى صالحاً لسنوات طويلة." },
      },
      {
        q: { en: "The Arabic language is written from ____ to left.", ar: "تُكتب اللغة العربية من ____ إلى اليسار." },
        options: { en: ["right", "top", "bottom", "center"], ar: ["اليمين", "الأعلى", "الأسفل", "المنتصف"] },
        answer: 0,
        fact: { en: "One of the most widely spoken poetic languages on Earth.", ar: "تُعد من أجمل وأعرق لغات العالم." },
      },
      {
        q: { en: "A triangle always has ____ sides.", ar: "للمثلث دائماً ____ أضلاع." },
        options: { en: ["3", "4", "5", "6"], ar: ["3", "4", "5", "6"] },
        answer: 0,
        fact: { en: "Its three inside angles always add up to 180 degrees.", ar: "مجموع زواياه الداخلية يساوي 180 درجة دائماً." },
      },
      {
        q: { en: "Traditional Emirati hospitality welcomes guests with dates and ____.", ar: "من عادات الضيافة الإماراتية تقديم التمر و____." },
        options: { en: ["Arabic coffee (Gahwa)", "lemonade", "warm milk", "soup"], ar: ["القهوة العربية", "عصير الليمون", "الحليب الدافئ", "الشوربة"] },
        answer: 0,
        fact: { en: "Flavored softly with cardamom and saffron.", ar: "تُحضّر القهوة بنكهة الهيل والزعفران." },
      },
      {
        q: { en: "The tallest land animal in the world is the ____.", ar: "أطول حيوان على اليابسة هو ____." },
        options: { en: ["giraffe", "elephant", "camel", "horse"], ar: ["الزرافة", "الفيل", "الجمل", "الحصان"] },
        answer: 0,
        fact: { en: "Giraffes use their long necks to reach high acacia leaves.", ar: "تصل برقبتها الطويلة إلى أعلى أوراق الأشجار." },
      },
      {
        q: { en: "There are ____ hours in two full days.", ar: "يوجد في اليومين الكاملين ____ ساعة." },
        options: { en: ["48", "36", "50", "42"], ar: ["48", "36", "50", "42"] },
        answer: 0,
        fact: { en: "Two times 24 hours makes 48.", ar: "24 + 24 يساوي 48 ساعة." },
      },
      {
        q: { en: "Pearls naturally form inside ____.", ar: "يتكوّن اللؤلؤ الطبيعي داخل ____." },
        options: { en: ["oysters", "coral", "seaweed", "shells on land"], ar: ["المحار", "المرجان", "الطحالب", "الصخور"] },
        answer: 0,
        fact: { en: "Pearl diving shaped centuries of Gulf heritage.", ar: "شكّل الغوص على اللؤلؤ تاريخاً عريقاً في الخليج." },
      },
      {
        q: { en: "A century equals ____ years.", ar: "القرن الواحد يساوي ____ عام." },
        options: { en: ["100", "50", "1000", "10"], ar: ["100", "50", "1000", "10"] },
        answer: 0,
        fact: { en: "And a decade equals 10 years.", ar: "والعقد يساوي 10 سنوات." },
      },
    ],
  });

  // 12. GROCERY LIST RECALL (Working Memory)
  const MARKET_ITEMS = [
    { id: "bread", e: "🍞", en: "Bread", ar: "خبز" },
    { id: "milk", e: "🥛", en: "Milk", ar: "حليب" },
    { id: "dates", e: "🌴", en: "Dates", ar: "تمر" },
    { id: "tea", e: "🫖", en: "Tea", ar: "شاي" },
    { id: "coffee", e: "☕", en: "Coffee", ar: "قهوة" },
    { id: "apples", e: "🍎", en: "Apples", ar: "تفاح" },
    { id: "oranges", e: "🍊", en: "Oranges", ar: "برتقال" },
    { id: "eggs", e: "🥚", en: "Eggs", ar: "بيض" },
    { id: "cheese", e: "🧀", en: "Cheese", ar: "جبنة" },
    { id: "honey", e: "🍯", en: "Honey", ar: "عسل" },
    { id: "olives", e: "🫒", en: "Olives", ar: "زيتون" },
    { id: "tomato", e: "🍅", en: "Tomatoes", ar: "طماطم" },
    { id: "mint", e: "🌿", en: "Mint", ar: "نعناع" },
    { id: "rice", e: "🍚", en: "Rice", ar: "أرز" },
    { id: "fish", e: "🐟", en: "Fish", ar: "سمك" },
    { id: "lemon", e: "🍋", en: "Lemons", ar: "ليمون" },
  ];

  const GroceryGame = (() => {
    const state = {
      level: 4, // number of items to remember (4..8)
      phase: "study", // study | recall | checked
      targetIds: [],
      trayIds: [],
      picked: new Set(),
      lastScore: null,
    };

    function startLevel(count = state.level) {
      state.level = Math.max(4, Math.min(8, count));
      const all = shuffle(MARKET_ITEMS);
      state.targetIds = all.slice(0, state.level).map((x) => x.id);
      state.trayIds = shuffle(all.slice(0, 12)).map((x) => x.id);
      state.picked = new Set();
      state.phase = "study";
      state.lastScore = null;
      render();
    }

    function beginRecall() {
      sfx.tap();
      state.phase = "recall";
      render();
    }

    function togglePick(id) {
      if (state.phase !== "recall") return;
      if (state.picked.has(id)) {
        state.picked.delete(id);
      } else if (state.picked.size < state.level) {
        state.picked.add(id);
      }
      sfx.tap();
      render();
    }

    function checkList() {
      if (state.phase !== "recall") return;
      const right = state.targetIds.filter((id) => state.picked.has(id)).length;
      state.lastScore = right;
      state.phase = "checked";
      if (right === state.level) {
        setBest("grocery_best", state.level);
        sfx.win();
      } else if (right >= state.level - 1) {
        setBest("grocery_best", right);
        sfx.good();
      } else {
        sfx.bad();
      }
      render();
    }

    function itemById(id) {
      return MARKET_ITEMS.find((x) => x.id === id);
    }

    function render() {
      const panel = getPanel("grocery");
      if (!panel) return;
      if (!state.targetIds.length) startLevel(4);

      const lang = getLang();
      const head = renderHeader({
        tag: tr("Working Memory", "ذاكرة العمل"),
        title: tr("Grocery List Recall", "تذكّر قائمة التسوق"),
        sub: tr(
          "Study your market list as calmly as you like — no ticking clock!",
          "احفظ قائمة السوق بهدوء وبدون أي عدّاد زمني!"
        ),
        stats: [
          { label: tr("ITEMS", "الطلبات"), value: state.level },
          { label: tr("BEST", "الأفضل"), value: getBest("grocery_best") },
        ],
      });

      if (state.phase === "study") {
        const listHtml = state.targetIds
          .map((id) => {
            const it = itemById(id);
            return `
              <div class="mem-item-card" style="cursor:default">
                <span class="mem-emoji" aria-hidden="true">${it.e}</span>
                <span>${esc(it[lang])}</span>
              </div>`;
          })
          .join("");

        panel.innerHTML = `
          ${head}
          <div class="mem-body">
            ${feedbackHtml("info", tr(`Remember these ${state.level} items for your shopping trip.`, `تذكّر هذه الـ ${state.level} طلبات لرحلة التسوق.`))}
            <div class="mem-big-grid">${listHtml}</div>
            <div class="mem-toolbar">
              <div class="mem-btn-row">
                <button type="button" class="mem-btn mem-btn--primary" data-gr-ready>${esc(tr("Ready — Test Me!", "جاهز — اختبرني!"))}</button>
                <button type="button" class="mem-btn" data-gr-new>${esc(tr("Different List", "قائمة أخرى"))}</button>
              </div>
            </div>
          </div>
        `;
        panel.querySelector("[data-gr-ready]")?.addEventListener("click", beginRecall);
        panel.querySelector("[data-gr-new]")?.addEventListener("click", () => startLevel(state.level));
        return;
      }

      const trayHtml = state.trayIds
        .map((id) => {
          const it = itemById(id);
          const isPicked = state.picked.has(id);
          const isTarget = state.targetIds.includes(id);
          let cls = "";
          if (state.phase === "recall") {
            if (isPicked) cls = "is-picked";
          } else {
            if (isPicked && isTarget) cls = "is-correct";
            else if (isPicked && !isTarget) cls = "is-wrong";
            else if (!isPicked && isTarget) cls = "is-picked";
          }
          return `
            <button type="button" class="mem-item-card ${cls}" data-gr-id="${id}" ${state.phase === "checked" ? "disabled" : ""}>
              <span class="mem-emoji" aria-hidden="true">${it.e}</span>
              <span>${esc(it[lang])}</span>
            </button>
          `;
        })
        .join("");

      const fb =
        state.phase === "checked"
          ? feedbackHtml(
              state.lastScore === state.level ? "good" : "info",
              state.lastScore === state.level
                ? tr(`Perfect memory! You remembered all ${state.level} items!`, `ذاكرة مثالية! تذكّرت جميع الـ ${state.level} طلبات!`)
                : tr(
                    `You recalled ${state.lastScore} out of ${state.level}. Blue cards show any missed items.`,
                    `تذكّرت ${state.lastScore} من أصل ${state.level}. البطاقات الزرقاء تُظهر ما فاتك.`
                  )
            )
          : feedbackHtml(
              "info",
              tr(
                `Pick ${state.level} items you remember (${state.picked.size}/${state.level}).`,
                `اختر الـ ${state.level} طلبات التي تتذكّرها (${state.picked.size}/${state.level}).`
              )
            );

      panel.innerHTML = `
        ${head}
        <div class="mem-body">
          ${fb}
          <div class="mem-big-grid">${trayHtml}</div>
          <div class="mem-toolbar">
            <div class="mem-btn-row">
              ${
                state.phase === "recall"
                  ? `<button type="button" class="mem-btn mem-btn--primary" data-gr-check ${state.picked.size === 0 ? "disabled" : ""}>${esc(tr("Check My List", "تحقّق من القائمة"))}</button>`
                  : `
                    ${
                      state.lastScore === state.level && state.level < 8
                        ? `<button type="button" class="mem-btn mem-btn--primary" data-gr-up>${esc(tr(`Try ${state.level + 1} Items!`, `جرّب ${state.level + 1} طلبات!`))}</button>`
                        : `<button type="button" class="mem-btn mem-btn--primary" data-gr-same>${esc(tr("Try Another List", "قائمة جديدة"))}</button>`
                    }
                    <button type="button" class="mem-btn" data-gr-easy>${esc(tr("Reset to 4 Items", "العودة إلى 4 طلبات"))}</button>
                  `
              }
            </div>
          </div>
        </div>
      `;

      panel.querySelectorAll("[data-gr-id]").forEach((btn) => {
        btn.addEventListener("click", () => togglePick(btn.getAttribute("data-gr-id")));
      });
      panel.querySelector("[data-gr-check]")?.addEventListener("click", checkList);
      panel.querySelector("[data-gr-up]")?.addEventListener("click", () => startLevel(state.level + 1));
      panel.querySelector("[data-gr-same]")?.addEventListener("click", () => startLevel(state.level));
      panel.querySelector("[data-gr-easy]")?.addEventListener("click", () => startLevel(4));
    }

    return { init: () => startLevel(4), render };
  })();

  const CONTROLLERS = {
    hangman: HangmanGame,
    guesswho: GuessWhoGame,
    memmatch: MemMatchGame,
    memseq: MemSeqGame,
    capitals: CapitalsGame,
    history: HistoryGame,
    proverbs: ProverbsGame,
    wordsearch: WordSearchGame,
    scramble: ScrambleGame,
    oddone: OddOneGame,
    missing: MissingWordGame,
    grocery: GroceryGame,
  };

  function openGame(id) {
    document.querySelectorAll("[data-game-panel]").forEach((panel) => {
      panel.hidden = panel.getAttribute("data-game-panel") !== id;
    });
    document.querySelectorAll(".arcade-game-tile[data-game]").forEach((tile) => {
      const active = tile.getAttribute("data-game") === id;
      tile.classList.toggle("is-selected", active);
      tile.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const ctrl = CONTROLLERS[id];
    if (ctrl) ctrl.render();
    const anchor = document.getElementById("arcadeStageAnchor");
    if (anchor) {
      anchor.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderShelf() {
    const lang = getLang();
    const titleEl = document.getElementById("memShelfTitle");
    const badgeEl = document.getElementById("memShelfBadge");
    if (titleEl) {
      titleEl.textContent = lang === "ar" ? "الذاكرة والألعاب الكلاسيكية" : "Memory & Classics";
    }
    if (badgeEl) {
      badgeEl.textContent = lang === "ar" ? "12 لعبة هادئة" : "12 Relaxed Games";
    }

    const grid = document.getElementById("memShelfGrid");
    if (!grid) return;

    const currentActive = Array.from(document.querySelectorAll("[data-game-panel]")).find(
      (p) => !p.hidden
    )?.getAttribute("data-game-panel");

    grid.innerHTML = GAMES_META.map((g) => {
      const selected = currentActive === g.id;
      return `
        <button type="button" class="arcade-game-tile arcade-game-tile--active ${selected ? "is-selected" : ""}" data-game="${g.id}" aria-pressed="${selected ? "true" : "false"}">
          <span class="mem-tile-icon" aria-hidden="true">${g.icon}</span>
          <span class="arcade-game-tile__body">
            <span class="arcade-game-tile__title">${esc(g.title[lang])}</span>
            <span class="arcade-game-tile__desc">${esc(g.desc[lang])}</span>
          </span>
        </button>
      `;
    }).join("");

    grid.querySelectorAll(".arcade-game-tile[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sfx.tap();
        openGame(btn.getAttribute("data-game"));
      });
    });
  }

  function refreshAllLang() {
    renderShelf();
    Object.values(CONTROLLERS).forEach((ctrl) => {
      try {
        ctrl.render();
      } catch {
        // ignore isolated render issue
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderShelf();
    Object.values(CONTROLLERS).forEach((ctrl) => ctrl.init());

    // Keep EN/AR synchronized with header toggle
    document.getElementById("arcadeLangBtn")?.addEventListener("click", () => {
      setTimeout(refreshAllLang, 25);
    });
  });
})();
