(() => {
  "use strict";

  // --- FAQ content (EN / AR) ---
  const FAQ = {
    en: {
      title: "REHAF Assistant — FAQ",
      back: "Back to FAQ",
      close: "Close",
      list: [
        ["What is REHAF?",
`REHAF is a Business Solution Provider. We help with consultancy,
recruitment, management, cost analysis, business plans, design,
and **customized solutions** for growth.`],
        ["What services does REHAF provide?",
`Our main service is **customizing solutions** for clients: hiring & recruitment,
project setup/design, and digital solutions.`],
        ["How does pricing work?",
`Pricing depends on service type and customization. Some services may be free.
Start by filling the **Business Consultancy** form; we’ll contact you.`],
        ["Where can I apply for a job?",
`Fill the **Apply for a Job** form. Vacancies are shown at the bottom of the page.`],
        ["What vacancies are available today?",
`Vacancies (if any) are listed in **Vacancies open for today** on this page.`],
        ["How can I request hiring for my business?",
`Use the **Hiring Service Request** form; our team will contact you.`],
        ["How can I request a business consultancy?",
`Use the **Other Service Request (Consultant Service)** form and we’ll reach out.`],
        ["How long does hiring take?",
`It depends on applicants. Sometimes 5 minutes, up to 48 hours maximum.`],
        ["How can I contact REHAF?",
`Email: info@rehaf.ae. We’ll call after reviewing your request.`],
      ]
    },
    ar: {
      title: "مساعد REHAF — الأسئلة الشائعة",
      back: "الرجوع إلى الأسئلة",
      close: "إغلاق",
      list: [
        ["ما هي REHAF؟",
`REHAF هي مزود حلول أعمال. نساعد في الاستشارات والتوظيف والإدارة
وتحليل التكاليف وخطط الأعمال والتصميم
وحلول **مخصصة** للنمو.`],
        ["ما الخدمات التي تقدمها REHAF؟",
`خدمتنا الأساسية هي **تخصيص الحلول** للعملاء: التوظيف،
تأسيس/تصميم المشاريع، والحلول الرقمية.`],
        ["كيف تعمل سياسة الأسعار؟",
`الأسعار تعتمد على نوع الخدمة ومستوى التخصيص. بعض الخدمات قد تكون مجانية.
ابدأ بتعبئة نموذج **الاستشارة** وسنتواصل معك.`],
        ["أين يمكنني التقديم على وظيفة؟",
`عبّئ نموذج **التقدم لوظيفة**. تُعرض الوظائف في أسفل الصفحة.`],
        ["ما الوظائف المتاحة اليوم؟",
`إن وُجدت وظائف فستظهر في قسم **الوظائف المتاحة اليوم** في هذه الصفحة.`],
        ["كيف أطلب خدمة التوظيف لشركتي؟",
`استخدم نموذج **طلب خدمة التوظيف** وسيتواصل الفريق معك.`],
        ["كيف أطلب استشارة أعمال؟",
`استخدم نموذج **طلب خدمة أخرى (استشارات)** وسنتواصل معك.`],
        ["كم يستغرق التوظيف؟",
`يعتمد على المتقدمين. أحيانًا 5 دقائق وحتى 48 ساعة كحد أقصى.`],
        ["كيف أتواصل مع REHAF؟",
`البريد: info@rehaf.ae — سنتصل بك بعد مراجعة طلبك.`],
      ]
    }
  };

  const faqPanel   = document.getElementById("faqPanel");
  const faqBody    = document.getElementById("faqBody");
  const faqTitle   = document.getElementById("faqTitle");
  const faqBtn     = document.getElementById("faqBtn");
  const faqClose   = document.getElementById("faqClose");
  const launcherLb = document.getElementById("faqLauncherLabel");

  const tabFaqMode   = document.getElementById("tabFaqMode");
  const tabAiMode    = document.getElementById("tabAiMode");
  const tabAiLabel   = document.getElementById("tabAiLabel");
  const aiQuotaPill  = document.getElementById("aiQuotaPill");
  const aiChatView   = document.getElementById("aiChatView");
  const aiMessages   = document.getElementById("aiMessages");
  const aiChips      = document.getElementById("aiChips");
  const aiLimitBan   = document.getElementById("aiLimitBanner");
  const aiChatForm   = document.getElementById("aiChatForm");
  const aiChatInput  = document.getElementById("aiChatInput");
  const aiSendBtn    = document.getElementById("aiSendBtn");
  const aiSendArrow  = document.getElementById("aiSendArrow");

  if (!faqPanel || !faqBody || !faqTitle || !faqBtn || !faqClose) return;

  const AI_UI = {
    en: {
      panelTitle: "REHAF Assistant",
      launcher: "FAQ & AI",
      tabFaq: "Quick FAQ",
      tabAi: "AI Chat",
      placeholder: "Ask about jobs, hiring, or setup…",
      greeting: "Hi! Ask me anything about **open jobs**, **hiring staff**, **project management services**, **Abu Dhabi setup**, or **REHAF Store**.",
      left: (n) => `${n} left`,
      limitTitle: "You've reached today's free AI limit (10 messages). It resets in 24 hours.",
      quickFaqBtn: "Quick FAQ",
      emailBtn: "Email info@rehaf.ae",
      notConfigured: "AI chat isn't connected yet. Please use Quick FAQ or email info@rehaf.ae.",
      cooldown: "Please wait a moment before sending another message.",
      busy: "Assistant is busy right now. Try again in a minute.",
      failed: "Could not get a reply right now. Please try Quick FAQ or email info@rehaf.ae.",
      chips: ["Open jobs today?", "How to hire staff?", "Abu Dhabi setup?"]
    },
    ar: {
      panelTitle: "مساعد REHAF",
      launcher: "الأسئلة وAI",
      tabFaq: "أسئلة سريعة",
      tabAi: "دردشة AI",
      placeholder: "اسأل عن الوظائف أو التوظيف أو التأسيس…",
      greeting: "هلا! اسألني عن **الوظائف المتاحة**، **التوظيف**، **خدمات إدارة المشاريع**، **تأسيس شركة في أبوظبي**، أو **متجر REHAF Store**.",
      left: (n) => `متبقي ${n}`,
      limitTitle: "وصلت للحد اليومي المجاني (10 رسائل). يتجدد بعد 24 ساعة.",
      quickFaqBtn: "الأسئلة السريعة",
      emailBtn: "راسل info@rehaf.ae",
      notConfigured: "خدمة AI غير متصلة حالياً. استخدم الأسئلة السريعة أو راسل info@rehaf.ae.",
      cooldown: "انتظر لحظة قبل إرسال رسالة أخرى.",
      busy: "المساعد مشغول الآن. جرّب بعد دقيقة.",
      failed: "تعذر الحصول على رد الآن. جرّب الأسئلة السريعة أو راسل info@rehaf.ae.",
      chips: ["الوظائف المتاحة اليوم؟", "كيف أطلب موظفين؟", "تأسيس شركة أبوظبي؟"]
    }
  };

  let activeMode = "faq"; // "faq" | "ai"
  let aiHistory = [];     // [{ role: "user" | "model", text: string }]
  let aiBusy = false;
  let aiQuota = { limit: 10, remaining: 10, configured: true };
  let quotaLoaded = false;

  const getLang = () => localStorage.getItem("rehaf_lang") || "en";

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatFaqText(str) {
    return escapeHtml(str).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }

  function formatAiText(str) {
    // Strictly escape first; allow only **bold** and exact standalone REHAF links
    return escapeHtml(str)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])(\/store|\/supplies|\/setup-business)(?=$|[\s).,!?])/g, '$1<a href="$2">$2</a>')
      .replace(/(^|[\s(])info@rehaf\.ae(?=$|[\s).,!?])/g, '$1<a href="mailto:info@rehaf.ae">info@rehaf.ae</a>');
  }

  function updateChromeLabels() {
    const lang = getLang();
    const ui = AI_UI[lang] || AI_UI.en;
    faqTitle.textContent = ui.panelTitle;
    if (launcherLb) launcherLb.textContent = ui.launcher;
    if (tabFaqMode) tabFaqMode.textContent = ui.tabFaq;
    if (tabAiLabel) tabAiLabel.textContent = ui.tabAi;
    if (aiChatInput) aiChatInput.placeholder = ui.placeholder;
    if (aiSendArrow) aiSendArrow.textContent = lang === "ar" ? "←" : "→";
    updateQuotaUI();
  }

  function updateQuotaUI() {
    const lang = getLang();
    const ui = AI_UI[lang] || AI_UI.en;
    const rem = Math.max(0, Number(aiQuota.remaining ?? 0));

    if (aiQuotaPill) {
      if (!aiQuota.configured && quotaLoaded) {
        aiQuotaPill.hidden = true;
      } else {
        aiQuotaPill.hidden = false;
        aiQuotaPill.textContent = ui.left(rem);
        aiQuotaPill.classList.toggle("is-low", rem > 0 && rem <= 2);
        aiQuotaPill.classList.toggle("is-empty", rem === 0);
      }
    }

    const locked = aiBusy || rem === 0 || (quotaLoaded && !aiQuota.configured);
    if (aiChatInput) aiChatInput.disabled = locked;
    if (aiSendBtn) aiSendBtn.disabled = locked;

    if (aiLimitBan) {
      if (quotaLoaded && !aiQuota.configured) {
        aiLimitBan.hidden = false;
        aiLimitBan.innerHTML = `
          <span>${escapeHtml(ui.notConfigured)}</span>
          <div class="ai-limit-actions">
            <button type="button" class="ai-limit-btn ai-limit-btn--ghost" data-jump-faq="1">${escapeHtml(ui.quickFaqBtn)}</button>
            <a class="ai-limit-btn" href="mailto:info@rehaf.ae">${escapeHtml(ui.emailBtn)}</a>
          </div>`;
        aiLimitBan.querySelector("[data-jump-faq='1']")?.addEventListener("click", () => setMode("faq"));
      } else if (rem === 0) {
        aiLimitBan.hidden = false;
        aiLimitBan.innerHTML = `
          <span>${escapeHtml(ui.limitTitle)}</span>
          <div class="ai-limit-actions">
            <button type="button" class="ai-limit-btn ai-limit-btn--ghost" data-jump-faq="1">${escapeHtml(ui.quickFaqBtn)}</button>
            <a class="ai-limit-btn" href="mailto:info@rehaf.ae">${escapeHtml(ui.emailBtn)}</a>
          </div>`;
        aiLimitBan.querySelector("[data-jump-faq='1']")?.addEventListener("click", () => setMode("faq"));
      } else {
        aiLimitBan.hidden = true;
      }
    }
  }

  async function fetchQuota() {
    try {
      const res = await fetch("/api/chat/quota", { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.ok) {
        aiQuota = {
          limit: Number(data.limit || 10),
          remaining: Number(data.remaining ?? 10),
          configured: Boolean(data.configured)
        };
        quotaLoaded = true;
        updateQuotaUI();
        renderAiChips();
      }
    } catch {
      // Keep UI usable; POST /api/chat will enforce server limits
    }
  }

  function appendAiMessage(kind, text) {
    if (!aiMessages) return null;
    const el = document.createElement("div");
    el.className = `ai-msg ai-msg--${kind}`;
    if (kind === "bot") {
      el.innerHTML = formatAiText(text);
    } else {
      el.textContent = text;
    }
    aiMessages.appendChild(el);
    aiMessages.scrollTop = aiMessages.scrollHeight;
    return el;
  }

  function renderAiChips() {
    if (!aiChips) return;
    const lang = getLang();
    const ui = AI_UI[lang] || AI_UI.en;
    aiChips.innerHTML = "";
    if (aiHistory.length > 0 || aiQuota.remaining === 0 || (quotaLoaded && !aiQuota.configured)) {
      aiChips.hidden = true;
      return;
    }
    aiChips.hidden = false;
    ui.chips.forEach((prompt) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "ai-chip";
      chip.textContent = prompt;
      chip.addEventListener("click", () => sendAiMessage(prompt));
      aiChips.appendChild(chip);
    });
  }

  function ensureGreeting() {
    if (!aiMessages || aiMessages.children.length > 0) return;
    const ui = AI_UI[getLang()] || AI_UI.en;
    appendAiMessage("bot", ui.greeting);
  }

  async function sendAiMessage(rawText) {
    const lang = getLang();
    const ui = AI_UI[lang] || AI_UI.en;
    const message = String(rawText || "").trim();
    if (!message || aiBusy || aiQuota.remaining <= 0) return;

    aiBusy = true;
    if (aiChatInput) aiChatInput.value = "";
    if (aiChips) aiChips.hidden = true;
    appendAiMessage("user", message);

    const typing = document.createElement("div");
    typing.className = "ai-msg ai-msg--bot ai-typing";
    typing.innerHTML = "<span></span><span></span><span></span>";
    aiMessages.appendChild(typing);
    aiMessages.scrollTop = aiMessages.scrollHeight;
    updateQuotaUI();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest"
        },
        body: JSON.stringify({
          message,
          lang,
          history: aiHistory.slice(-4)
        })
      });
      const data = await res.json().catch(() => ({}));
      typing.remove();

      if (typeof data?.remaining === "number") {
        aiQuota.remaining = data.remaining;
      }

      if (!res.ok || !data?.ok) {
        if (data?.error === "ai_not_configured") {
          aiQuota.configured = false;
          quotaLoaded = true;
          appendAiMessage("error", ui.notConfigured);
        } else if (data?.error === "visitor_limit") {
          aiQuota.remaining = 0;
          appendAiMessage("error", ui.limitTitle);
        } else if (data?.error === "cooldown") {
          appendAiMessage("error", ui.cooldown);
        } else if (data?.error === "busy" || data?.error === "ai_provider_quota") {
          appendAiMessage("error", ui.busy);
        } else {
          appendAiMessage("error", ui.failed);
        }
      } else {
        aiHistory.push({ role: "user", text: message });
        aiHistory.push({ role: "model", text: data.reply });
        appendAiMessage("bot", data.reply);
      }
    } catch {
      typing.remove();
      appendAiMessage("error", ui.failed);
    } finally {
      aiBusy = false;
      updateQuotaUI();
      renderAiChips();
      if (!aiChatInput?.disabled) aiChatInput?.focus();
    }
  }

  function renderFaqList() {
    const lang = getLang();
    const dict = FAQ[lang];
    updateChromeLabels();
    faqBody.innerHTML = "";

    dict.list.forEach(([q, _a], i) => {
      const row = document.createElement("div");
      row.className = "q-item";
      row.innerHTML = `<span class="q-dot"></span><span>${escapeHtml(q)}</span>`;
      row.addEventListener("click", () => renderFaqAnswer(i));
      faqBody.appendChild(row);
    });
  }

  function renderFaqAnswer(idx) {
    const lang = getLang();
    const dict = FAQ[lang];
    const [q, a] = dict.list[idx];
    updateChromeLabels();

    faqBody.innerHTML = `
      <div class="answer"><strong>${escapeHtml(q)}</strong>\n\n${formatFaqText(a)}</div>
      <div class="faq-actions">
        <button id="backFaq">${escapeHtml(dict.back)} ←</button>
        <button id="closeFaq">${escapeHtml(dict.close)}</button>
      </div>
    `;

    const backBtn = document.getElementById("backFaq");
    const closeBtn = document.getElementById("closeFaq");

    if (backBtn) backBtn.onclick = renderFaqList;
    if (closeBtn) closeBtn.onclick = closeFaq;
  }

  function setMode(mode) {
    activeMode = mode === "ai" && aiChatView ? "ai" : "faq";
    const isAi = activeMode === "ai";

    tabFaqMode?.classList.toggle("is-active", !isAi);
    tabFaqMode?.setAttribute("aria-selected", !isAi ? "true" : "false");
    tabAiMode?.classList.toggle("is-active", isAi);
    tabAiMode?.setAttribute("aria-selected", isAi ? "true" : "false");

    faqBody.hidden = isAi;
    faqBody.style.display = isAi ? "none" : "block";
    if (aiChatView) aiChatView.hidden = !isAi;

    updateChromeLabels();

    if (isAi) {
      ensureGreeting();
      renderAiChips();
      fetchQuota();
      setTimeout(() => { if (!aiChatInput?.disabled) aiChatInput?.focus(); }, 60);
    } else {
      renderFaqList();
    }
  }

  function openFaq(e) {
    if (e) e.preventDefault();
    if (faqPanel.classList.contains("is-open")) {
      closeFaq();
      return;
    }
    faqPanel.style.display = "flex";
    faqPanel.classList.add("is-open");
    faqBtn.classList.add("is-open");
    setMode(activeMode);
    fetchQuota();
  }

  function closeFaq() {
    faqPanel.classList.remove("is-open");
    faqBtn.classList.remove("is-open");
    faqPanel.style.display = "none";
  }

  faqBtn.addEventListener("click", openFaq, { passive: false });
  faqClose.addEventListener("click", closeFaq);
  tabFaqMode?.addEventListener("click", () => setMode("faq"));
  tabAiMode?.addEventListener("click", () => setMode("ai"));

  aiChatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    sendAiMessage(aiChatInput?.value || "");
  });

  // Sync launcher label immediately on load
  updateChromeLabels();

  // Hook used by app.js after language toggle
  window.rehafFaqRender = () => {
    updateChromeLabels();
    if (faqPanel.classList.contains("is-open")) {
      if (activeMode === "ai") {
        renderAiChips();
      } else {
        renderFaqList();
      }
    }
  };
})();