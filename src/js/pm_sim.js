/* =========================================================
   Project Quest RPG — Visual Novel & Strategy Edition
   Illustrated backdrops, animated weather/FX, expressive
   characters, in-stage typewriter dialogue, Overworld Map,
   Risk Dice checks, NPC Bond Stars, Crisis Boss Battles,
   Achievements, and live War Room (EVM S-Curve).
   ========================================================= */
(() => {
  "use strict";

  const INK = "#103630";

  const SCENE_URLS = {
    boardroom: "/assets/rpg/boardroom.jpg",
    blueprint: "/assets/rpg/blueprint.jpg",
    site:      "/assets/rpg/site.jpg",
    port:      "/assets/rpg/port.jpg",
    server:    "/assets/rpg/server.jpg",
    audit:     "/assets/rpg/audit.jpg",
    gala:      "/assets/rpg/gala.jpg",
  };

  // Preload all illustrated backgrounds cleanly
  const SCENE_IMGS = {};
  Object.entries(SCENE_URLS).forEach(([k, url]) => {
    const img = new Image();
    img.src = url;
    SCENE_IMGS[k] = img;
  });

  const RANKS = [
    { lv: 1, xp: 0,   en: "Junior PM",          ar: "مدير مشروع مبتدئ" },
    { lv: 2, xp: 180, en: "Project Lead",       ar: "قائد مشروع" },
    { lv: 3, xp: 400, en: "Senior PMP",         ar: "مدير مشاريع أول PMP" },
    { lv: 4, xp: 680, en: "Program Strategist", ar: "استراتيجي برامج" },
    { lv: 5, xp: 980, en: "Program Director",   ar: "مدير برامج تنفيذي" },
  ];

  const ARTIFACTS = {
    charter:  { icon: "📜", en: "Signed Charter",    ar: "الميثاق المعتمد" },
    wbs:      { icon: "🗺️", en: "WBS Blueprint",     ar: "مخطط هيكل العمل" },
    risk_reg: { icon: "📒", en: "Risk Register",     ar: "سجل المخاطر" },
    ccb_seal: { icon: "🛡️", en: "CCB Shield",        ar: "درع ضبط التغيير" },
    vendor_k: { icon: "🤝", en: "Priority Contract", ar: "عقد توريد أولوي" },
    qa_badge: { icon: "✅", en: "QA Golden Seal",    ar: "ختم الجودة الذهبي" },
    bess_key: { icon: "🔋", en: "Grid Sync Key",     ar: "مفتاح مزامنة الشبكة" },
    rollback: { icon: "🔄", en: "Rollback Safety",   ar: "خطة التراجع الآمن" },
  };

  const ACHIEVEMENTS = {
    charter: { icon: "👑", en: "Charter Master",     ar: "سيد الميثاق" },
    slayer:  { icon: "⚔️", en: "Crisis Slayer",      ar: "قاهر الأزمات" },
    lucky:   { icon: "🎲", en: "Calculated Risk!",   ar: "مجازفة ذكية" },
    ally:    { icon: "💛", en: "Trusted Ally",       ar: "ثقة القادة" },
    qa:      { icon: "💎", en: "Zero-Defect Hero",   ar: "بطل الجودة" },
  };

  const NPCS = {
    nadia: { name: { en: "Nadia", ar: "نادية" }, role: { en: "Exec Sponsor",  ar: "راعية المشروع" }, color: "#9333ea", accent: "#fde047", hair: "#1e1b4b", prop: "briefcase", assist: { en: "+$20K Reserve bonus", ar: "+20K$ مكافأة" } },
    tariq: { name: { en: "Tariq", ar: "طارق" },  role: { en: "Lead Engineer", ar: "المهندس القيادي" }, color: "#0284c7", accent: "#5eead4", hair: "#0f172a", prop: "goggles",   assist: { en: "+10 Boss DMG boost", ar: "+10 ضرر بالأزمة" } },
    omar:  { name: { en: "Omar",  ar: "عمر" },   role: { en: "Contractor",    ar: "مقاول الموقع" }, color: "#ea580c", accent: "#fef08a", hair: "#431407", prop: "hardhat",   assist: { en: "+8 HP resilience", ar: "+8 صحة" } },
    layla: { name: { en: "Layla", ar: "ليلى" },  role: { en: "QA & Audit",    ar: "الجودة والتدقيق" }, color: "#db2777", accent: "#fbcfe8", hair: "#3b0764", prop: "clipboard", assist: { en: "-6 Risk passive", ar: "-6 مخاطر" } },
    hani:  { name: { en: "Hani",  ar: "هاني" },  role: { en: "Supply Chief",  ar: "مدير التوريد" }, color: "#ca8a04", accent: "#fef9c3", hair: "#422006", prop: "tablet",    assist: { en: "Cheaper Crash", ar: "تسريع أوفر" } },
    karim: { name: { en: "Karim", ar: "كريم" },  role: { en: "VP Operations", ar: "نائب العمليات" }, color: "#dc2626", accent: "#fde047", hair: "#111827", prop: "tie",       assist: { en: "+10 Trust aura", ar: "+10 ثقة" } },
  };

  const ABILITIES = [
    { id: "scan",    icon: "🔍", ap: 15, bud: 0,  cd: 1,  name: { en: "Root-Cause Scan", ar: "تحليل جذري" },     short: { en: "Hint + -8 Risk", ar: "تلميح + -8 مخاطر" } },
    { id: "ccb",     icon: "🛡️", ap: 20, bud: 0,  cd: 2,  name: { en: "Invoke CCB",      ar: "لجنة CCB" },       short: { en: "+12 Trust · Shield", ar: "+12 ثقة · درع" } },
    { id: "huddle",  icon: "🤝", ap: 20, bud: 0,  cd: 2,  name: { en: "War-Room Huddle", ar: "اجتماع طوارئ" },   short: { en: "+18 HP · +10 QA", ar: "+18 صحة · +10 جودة" } },
    { id: "crash",   icon: "⚡", ap: 10, bud: 35, cd: 2,  name: { en: "Crash / Expedite", ar: "ضغط وتسريع" },    short: { en: "42 DMG / +15 HP", ar: "42 ضرر / +15 صحة" } },
    { id: "sponsor", icon: "📋", ap: 25, bud: 0,  cd: 99, name: { en: "Sponsor Reserve", ar: "احتياطي الراعي" }, short: { en: "Once: +$85K", ar: "مرة: +85K$" } },
  ];

  const CAMPAIGNS = [
    {
      id: "substation",
      cover: "/assets/rpg/site.jpg",
      icon: "⚡",
      diff: 3,
      bossCount: 2,
      title: { en: "Operation GridZero", ar: "عملية الشبكة الصفرية" },
      subtitle: { en: "132kV Smart Substation", ar: "محطة 132kV الذكية" },
      desc: {
        en: "Beat summer heatwave peak! Tame VIP scope creep, break the customs blockade & energize the city grid.",
        ar: "تسابق قبل ذروة الصيف! تصدّ لزحف النطاق واكسر أزمة الميناء وأطلق المحطة الذكية.",
      },
      start: { hp: 100, bud: 150, ap: 60, trust: 65, qual: 78, risk: 28, bac: 1200, targetWeeks: 28 },
      chapters: [
        {
          id: "g1", group: "init", scene: "boardroom", loc: { en: "HQ TOWER · 42F", ar: "البرج الرئيسي · 42" }, npc: "nadia", mood: "!",
          title: { en: "Ch.1 · The Midnight Mandate", ar: "الفصل 1 · التكليف العاجل" },
          story: { en: "Rain lashes the tower windows. Nadia slides a glowing dossier across the table: the 132kV relays must upgrade before summer peak.", ar: "المطر يضرب نوافذ البرج. تضع نادية ملفاً عاجلاً: يجب تحديث مرحّلات 132kV قبل ذروة الصيف." },
          quote: { en: "The Board gave you $1.2M and 28 weeks. How do you launch this charter?", ar: "خصص المجلس 1.2 مليون دولار و28 أسبوعاً. كيف ستبدأ الميثاق؟" },
          scanHint: { en: "Formal Charter wins the Signed Charter artifact & boosts Nadia's bond!", ar: "الميثاق الرسمي يمنحك الوثيقة ويرفع علاقتك مع نادية!" },
          choices: [
            { tag: "FORMAL", good: true, label: { en: "Draft a tight Charter & align all VPs first", ar: "صياغة ميثاق واضح ومواءمة المدراء أولاً" }, result: { en: "Every VP signs exact scope boundaries and emergency authority!", ar: "وقّع الجميع على حدود النطاق وصلاحيات الطوارئ!" }, xp: 120, trust: 14, qual: 6, risk: -8, ap: 10, bond: 1, artifact: "charter", ach: "charter" },
            { tag: "GAMBLE 🎲", dice: { need: 4, label: { en: "Skip sign-off & mobilize Monday", ar: "تخطي التوقيع والبدء فوراً" }, winTxt: { en: "Fast start pays off! Crew races ahead smoothly.", ar: "انطلاقة سريعة ناجحة! تقدّم الفريق بسلاسة." }, loseTxt: { en: "Chaos! Nobody agrees who owns rework — Risk spikes!", ar: "فوضى! لم يتفق أحد على المسؤولية وارتفعت المخاطر!" } }, label: { en: "Skip formal sign-off & mobilize Monday (Risk Roll 4+)", ar: "تخطي التوقيع الرسمي والبدء الإثنين (نرد مخاطرة 4+)" }, result: { en: "Rolled the dice on mobilization!", ar: "رميت نرد المخاطرة للانطلاق!" }, xp: 110, hp: 10, bud: 20, trust: -4, risk: -4, failHp: -10, failTrust: -12, failRisk: 18 },
            { tag: "BUFFER", label: { en: "Negotiate +$30K contingency before signing", ar: "التفاوض على +30K$ احتياطي قبل التوقيع" }, result: { en: "Nadia respects your realism and grants +$30K extra reserve!", ar: "احترمت نادية واقعيتك ومنحتك +30K$ احتياطياً إضافياً!" }, xp: 105, bud: 30, trust: -2, risk: -4, artifact: "charter" },
          ],
        },
        {
          id: "g2", group: "plan", scene: "blueprint", loc: { en: "DESIGN STUDIO", ar: "استوديو التصميم" }, npc: "tariq", mood: "?",
          title: { en: "Ch.2 · Blueprint Crossroads", ar: "الفصل 2 · مفترق المخططات" },
          story: { en: "Tariq unrolls the glowing single-line diagram. Rigid sequencing vs. fast-tracking trenches during design!", ar: "يفتح طارق المخطط الأحادي المضيء. خطة تسلسلية آمنة أم تداخل سريع بين الحفر والتصميم!" },
          quote: { en: "Overlap civil works and we save 3 weeks... unless a cable duct moves!", ar: "التداخل يوفر 3 أسابيع... إلا إذا تغيّر مسار الكابلات!" },
          scanHint: { en: "WBS Blueprint unlocks an owner-risk shield in Ch.3!", ar: "مخطط هيكل العمل WBS يحميك في الفصل القادم!" },
          choices: [
            { tag: "WBS PLAN", good: true, label: { en: "Build WBS + Risk Register & clean FS links", ar: "بناء WBS وسجل المخاطر وروابط متسلسلة" }, result: { en: "Crystal baseline! Tariq gives you a big thumbs-up.", ar: "خط مرجعي واضح تماماً! أُعجب طارق بالخطة." }, xp: 130, qual: 10, trust: 8, risk: -10, bond: 1, artifact: "wbs" },
            { tag: "FAST-TRACK 🎲", dice: { need: 4, label: { en: "Fast-track trenching", ar: "تسريع الحفر بالتوازي" }, winTxt: { en: "Miracle sync! Zero duct clashes and +3 weeks gained!", ar: "تزامن مثالي! صفر تعارض وكسبت وقتاً ثميناً!" }, loseTxt: { en: "A duct shifted 1.5m — costly concrete rework!", ar: "انزاح مسار الكابل واضطررت لإعادة العمل!" } }, label: { en: "Overlap civil trenching with design (Risk Roll 4+)", ar: "تداخل الحفر مع التصميم (نرد مخاطرة 4+)" }, result: { en: "Fast-track gamble resolved!", ar: "تم حسم قرار التداخل!" }, xp: 130, hp: 14, bud: 15, risk: -6, failHp: -12, failBud: -20, failRisk: 16 },
            { tag: "HYBRID", label: { en: "Rolling-wave sprints & pre-order sensors (-$20K)", ar: "موجات تخطيط قصيرة وطلب الحساسات مبكراً (-20K$)" }, result: { en: "Agile meets engineering! You unlock the Risk Register.", ar: "مرونة ممتازة! حصلت على سجل المخاطر." }, xp: 125, bud: -20, qual: 8, trust: 6, risk: -12, bond: 1, artifact: "risk_reg" },
          ],
        },
        {
          id: "g3", group: "exec", scene: "site", loc: { en: "132kV YARD", ar: "موقع محطة 132kV" }, npc: "omar", mood: "⚡",
          title: { en: "Ch.3 · Buried Legacy Fiber", ar: "الفصل 3 · مفاجأة تحت الأرض" },
          story: { en: "Dust swirls across the sunset yard. Omar stops the excavator — workers hit an unmapped live city fiber trunk!", ar: "الغبار يغطي الموقع. يوقف عمر الحفارة: ظهر كابل ألياف ضوئية حي غير مسجل بالخرائط!" },
          quote: { en: "Chief, idle rig burns $4K a day. Reroute safely or squeeze past it?", ar: "الحفارة المتوقفة تكلفنا يومياً. نغيّر المسار بأمان أم نتجاوزه؟" },
          scanHint: { en: "GPR scan + reroute avoids a massive splice outage & earns Omar's respect!", ar: "الفحص وإعادة التوجيه يمنعان قطع الكابل!" },
          choices: [
            { tag: "SAFETY", good: true, label: { en: "Halt dig, run GPR scan & reroute (-$25K)", ar: "إيقاف الحفر وفحص المسار وتعديله (-25K$)" }, result: { en: "Zero damage! Omar's crew speeds up with total confidence.", ar: "صفر أضرار! ارتفعت ثقة فريق عمر بقوة." }, xp: 135, bud: -25, qual: 10, trust: 10, risk: -10, hp: -3, bond: 1 },
            { tag: "GAMBLE 🎲", dice: { need: 5, label: { en: "Dig manually beside fiber", ar: "حفر يدوي بجوار الكابل" }, winTxt: { en: "Steady hands! Crew clears the live line untouched!", ar: "أيدٍ ماهرة! تم تجاوز الكابل دون خدش!" }, loseTxt: { en: "Shovel nicks the jacket! Emergency splice hits reserve!", ar: "خُدش الكابل! إصلاح طارئ كلّفك مالاً وثقة!" } }, label: { en: "Hand-dig right beside the live fiber (Risk Roll 5+)", ar: "حفر يدوي بجوار الكابل الحي (نرد 5+)" }, result: { en: "Precision test complete!", ar: "انتهى اختبار الدقة!" }, xp: 120, bud: 5, hp: 4, failBud: -35, failHp: -14, failTrust: -10, failRisk: 14 },
            { tag: "CONTRACT", reqArtifact: "wbs", label: { en: "★ [WBS] Claim owner-risk utility offset!", ar: "★ [WBS] المطالبة بتغطية المالك!" }, result: { en: "Your WBS proof wins 100% reimbursement cleanly!", ar: "مستنداتك أنقذت الميزانية بالكامل!" }, xp: 175, qual: 10, trust: 12, risk: -8, bond: 1 },
          ],
        },
        {
          id: "g4", group: "exec", scene: "port", loc: { en: "PORT TERMINAL 4", ar: "الميناء · رصيف 4" }, npc: "hani", mood: "!",
          title: { en: "Ch.4 · BOSS: Customs Blockade!", ar: "الفصل 4 · زعيم: أزمة الميناء!" },
          story: { en: "Critical smart relays are trapped behind a tariff hold! Every day drains your Critical Path buffer.", ar: "المرحّلات الذكية محتجزة خلف تعليق جمركي! كل يوم يلتهم هامش المسار الحرج." },
          quote: { en: "Deploy your abilities and tactical moves to break the blockade!", ar: "فعّل قدراتك وخططك لكسر هذا الحصار!" },
          boss: {
            name: { en: "Customs Blockade", ar: "أزمة احتجاز الميناء" },
            icon: "🚢", color: "#f97316", hp: 95, maxHp: 95, dmg: 14,
            taunt: { en: "Every day at port burns 1 Critical Path week!", ar: "كل يوم تأخير يلتهم أسبوعاً من المسار الحرج!" },
            rewardArtifact: "vendor_k",
            moves: [
              { label: { en: "Expedited Tariff Audit", ar: "تدقيق جمركي مستعجل" }, dmg: 34, hp: -4, bud: -15, trust: 4 },
              { label: { en: "Split Air-Freight Surge", ar: "شحن جوي للجزء الحرج" }, dmg: 46, hp: 0, bud: -32, trust: 6 },
              { label: { en: "Local Certified Broker", ar: "تعيين مخلّص محلي معتمد" }, dmg: 28, hp: -2, bud: -10, qual: 2 },
            ],
          },
        },
        {
          id: "g5", group: "mc", scene: "boardroom", loc: { en: "STEERING ROOM", ar: "قاعة التوجيه" }, npc: "karim", mood: "😠",
          title: { en: "Ch.5 · BOSS: Scope Creep Leviathan!", ar: "الفصل 5 · زعيم: زحف النطاق!" },
          story: { en: "VP Karim slams the table demanding a free executive wall AND mobile app inside Phase 1!", ar: "يطالب كريم بشاشة تحليلات ضخمة وتطبيق جوال مجاناً ضمن المرحلة الأولى!" },
          quote: { en: "Just squeeze it in quietly — the CEO loves surprises!", ar: "أضفها بهدوء — الإدارة تحب المفاجآت!" },
          boss: {
            name: { en: "Scope Creep Leviathan", ar: "وحش زحف النطاق" },
            icon: "🐙", color: "#a855f7", hp: 105, maxHp: 105, dmg: 15,
            taunt: { en: "Unfunded changes drain budget & morale!", ar: "التغييرات المجانية تستنزف الميزانية!" },
            rewardArtifact: "ccb_seal",
            moves: [
              { label: { en: "Require Formal Change Request", ar: "إلزام طلب تغيير رسمي" }, dmg: 36, trust: 5, bud: 0, hp: -4 },
              { label: { en: "Pitch Paid Phase-2 Upgrade", ar: "عرض مرحلة ثانية مدفوعة" }, dmg: 42, trust: 8, bud: 20, hp: -2 },
              { label: { en: "Show Critical Path Impact", ar: "عرض أثر المسار الحرج" }, dmg: 32, risk: -6, hp: -3 },
            ],
          },
        },
        {
          id: "g6", group: "mc", scene: "audit", loc: { en: "COMPLIANCE HALL", ar: "قاعة التدقيق" }, npc: "layla", mood: "?",
          title: { en: "Ch.6 · Surprise Safety Audit", ar: "الفصل 6 · تدقيق السلامة المفاجئ" },
          story: { en: "Spotlights hit the marble hall. Layla opens a red binder: missing torque-test logs on Panel B!", ar: "الأنوار تسلّط على القاعة. تفتح ليلى ملفاً أحمر: نقص سجلات العزم باللوحة B!" },
          quote: { en: "No 132kV energization without verified logs. Your call, PM.", ar: "لا تشغيل دون سجلات جودة موثقة. القرار لك." },
          scanHint: { en: "Full QA re-test unlocks the QA Golden Seal & Zero-Defect trophy!", ar: "إعادة الاختبار تمنحك ختم الجودة الذهبي!" },
          choices: [
            { tag: "QA FIRST", good: true, label: { en: "Overnight torque re-test & full sign-off (-$22K)", ar: "إعادة الاختبار ليلاً وتوثيق كامل (-22K$)" }, result: { en: "100% pass! Layla awards the QA Golden Seal!", ar: "نجاح 100%! منحتك ليلى ختم الجودة الذهبي!" }, xp: 150, bud: -22, qual: 14, trust: 10, risk: -14, bond: 2, artifact: "qa_badge", ach: "qa" },
            { tag: "PARTIAL", label: { en: "Spot-check half & file temporary waiver", ar: "فحص جزئي وإعفاء مؤقت" }, result: { en: "Conditional approval only — residual fault risk stays high.", ar: "موافقة مشروطة فقط مع بقاء المخاطر مرتفعة." }, xp: 85, bud: -8, qual: -6, trust: -4, risk: 12 },
            { tag: "BLAME", label: { en: "Shift liability onto Omar's crew", ar: "تحميل المقاول الفرعي المسؤولية" }, result: { en: "Crew morale crashes and work freezes for days.", ar: "تراجعت المعنويات وتوقف العمل لأيام." }, xp: 60, hp: -12, trust: -10, qual: -4, risk: 10 },
          ],
        },
        {
          id: "g7", group: "exec", scene: "server", loc: { en: "SCADA WAR ROOM", ar: "غرفة عمليات SCADA" }, npc: "tariq", mood: "⚡",
          title: { en: "Ch.7 · Cutover Night (02:30 AM)", ar: "الفصل 7 · ليلة الربط (2:30 فجراً)" },
          story: { en: "Cyan telemetry glows across the war room. One 4-hour window to transfer the entire city load!", ar: "الشاشات تضيء باللون السماوي. نافذة وحيدة من 4 ساعات لتحويل حمل المدينة!" },
          quote: { en: "Latency jitter spotted on Ring 2. Backup ring or full switch?", ar: "تأخير طفيف في الحلقة الثانية. احتياطي أم إطلاق كامل؟" },
          scanHint: { en: "Backup ring or QA Seal guarantees zero downtime!", ar: "الحلقة الاحتياطية أو ختم الجودة يضمنان صفر انقطاع!" },
          choices: [
            { tag: "REDUNDANCY", good: true, label: { en: "Flip to backup ring & phased transfer", ar: "التحويل للحلقة الاحتياطية تدريجياً" }, result: { en: "Pure green waveforms across every feeder!", ar: "موجات خضراء مستقرة على جميع المغذيات!" }, xp: 165, qual: 10, trust: 14, risk: -12, hp: 6, bond: 1 },
            { tag: "QA OVERRIDE", reqArtifact: "qa_badge", label: { en: "★ [QA Seal] Automated diagnostic + instant sync", ar: "★ [ختم الجودة] فحص آلي ومزامنة فورية" }, result: { en: "Legendary execution! 1 hour ahead of schedule!", ar: "تنفيذ أسطوري! ساعة كاملة قبل الموعد!" }, xp: 210, qual: 14, trust: 18, hp: 12, bud: 20 },
            { tag: "YOLO 🎲", dice: { need: 5, label: { en: "Energize all feeders at once", ar: "تشغيل كل الخطوط دفعة واحدة" }, winTxt: { en: "Heart-stopping success! Every relay holds!", ar: "نجاح مذهل! صمدت كل المرحّلات!" }, loseTxt: { en: "Feeder 4 trips! 90-minute stressful recovery!", ar: "فَصل مفاجئ على المغذي 4! استعادة عصيبة!" } }, label: { en: "Launch all feeders simultaneously (Risk Roll 5+)", ar: "إطلاق كل المغذيات معاً (نرد 5+)" }, result: { en: "High-voltage gamble resolved!", ar: "تم حسم مغامرة الإطلاق!" }, xp: 170, hp: 8, trust: 10, failHp: -18, failQual: -10, failTrust: -12 },
          ],
        },
        {
          id: "g8", group: "close", scene: "gala", loc: { en: "ROOFTOP STAGE", ar: "منصة الحفل" }, npc: "nadia", mood: "✓",
          title: { en: "Ch.8 · Handover Gala", ar: "الفصل 8 · حفل التسليم" },
          story: { en: "Golden spotlights sweep the twilight sky above the energized plant. The whole team awaits your final words!", ar: "أضواء ذهبية تنير السماء فوق المحطة العاملة. الفريق كله بانتظار كلمتك الأخيرة!" },
          quote: { en: "Before we cut the ribbon, how do you close Operation GridZero?", ar: "قبل قص الشريط، كيف تُغلق عملية الشبكة الصفرية؟" },
          scanHint: { en: "Lessons Learned + team celebration secures maximum leadership score!", ar: "أرشفة الدروس وتكريم الفريق يضمنان أعلى تقييم!" },
          choices: [
            { tag: "PMP CLOSE", good: true, label: { en: "Sign-off, archive Lessons Learned & reward team", ar: "اعتماد رسمي وأرشفة الدروس وتكريم الفريق" }, result: { en: "Zero punch-list handover! You're hailed across the org!", ar: "تسليم بلا ملاحظات! إشادة كاملة بك!" }, xp: 190, trust: 15, qual: 8, hp: 10, bond: 1 },
            { tag: "FAST EXIT", label: { en: "Send brief email & jump to next job", ar: "بريد سريع والانتقال للمشروع التالي" }, result: { en: "Operations struggles later without full handover notes.", ar: "واجهت العمليات نقصاً في التوثيق لاحقاً." }, xp: 90, trust: -8, qual: -6 },
          ],
        },
      ],
    },
    {
      id: "microgrid",
      cover: "/assets/rpg/port.jpg",
      icon: "☀️",
      diff: 2,
      bossCount: 1,
      title: { en: "SunForge Valley", ar: "وادي صَن فورج" },
      subtitle: { en: "Solar Microgrid & BESS", ar: "شبكة شمسية وبطاريات" },
      desc: {
        en: "Replace noisy diesel generators with silent 24/7 solar + battery storage before winter storms hit.",
        ar: "استبدال مولدات الديزل بطاقة شمسية وبطاريات تخزين صامتة قبل عواصف الشتاء.",
      },
      start: { hp: 100, bud: 130, ap: 60, trust: 65, qual: 80, risk: 25, bac: 850, targetWeeks: 22 },
      chapters: [
        {
          id: "m1", group: "init", scene: "boardroom", loc: { en: "SPONSOR OFFICE", ar: "مكتب الراعي" }, npc: "nadia", mood: "!",
          title: { en: "Ch.1 · The Off-Grid Promise", ar: "الفصل 1 · وعد الطاقة النظيفة" },
          story: { en: "Switch the remote campus to clean solar + lithium storage in 22 weeks.", ar: "حوّل المجمع البعيد إلى طاقة شمسية وبطاريات خلال 22 أسبوعاً." },
          quote: { en: "What is your Day-1 priority?", ar: "ما أولويتك في اليوم الأول؟" },
          scanHint: { en: "Securing interconnection permits Day 1 unlocks smooth execution.", ar: "تأمين التصاريح في اليوم الأول يفتح الطريق تماماً." },
          choices: [
            { tag: "PERMITS", good: true, label: { en: "Lock utility permits & signed charter", ar: "تأمين التصاريح واعتماد الميثاق" }, result: { en: "Green light ahead with zero red tape!", ar: "الطريق سالك بدون تعقيدات!" }, xp: 130, trust: 12, risk: -10, bond: 1, artifact: "charter", ach: "charter" },
            { tag: "BUY NOW", label: { en: "Order panels before permits clear", ar: "شراء الألواح قبل التصاريح" }, result: { en: "Storage fees eat into reserve cash.", ar: "رسوم التخزين استنزفت الاحتياطي." }, xp: 75, bud: -25, risk: 14 },
          ],
        },
        {
          id: "m2", group: "plan", scene: "blueprint", loc: { en: "SOLAR LAB", ar: "مختبر الطاقة الشمسية" }, npc: "tariq", mood: "?",
          title: { en: "Ch.2 · Inverter Architecture", ar: "الفصل 2 · اختيار المحولات" },
          story: { en: "Budget string inverters vs. grid-forming inverters with black-start island mode.", ar: "محولات اقتصادية أم محولات ذكية تدعم التشغيل المعزول." },
          quote: { en: "Cheap inverters shut the whole site dark if the grid drops!", ar: "المحولات الرخيصة تطفئ الموقع عند انقطاع الشبكة!" },
          scanHint: { en: "Smart inverters unlock the Grid Sync Key for Ch.5!", ar: "المحولات الذكية تمنحك مفتاح مزامنة الشبكة!" },
          choices: [
            { tag: "SMART TECH", good: true, label: { en: "Grid-forming inverters (-$25K)", ar: "محولات ذكية متقدمة (-25K$)" }, result: { en: "Black-start & seamless island mode secured!", ar: "تم تأمين التشغيل المستقل بالكامل!" }, xp: 145, bud: -25, qual: 14, trust: 10, risk: -10, bond: 1, artifact: "bess_key" },
            { tag: "LOW COST", label: { en: "Pick cheaper string inverters", ar: "اختيار محولات أقل تكلفة" }, result: { en: "Saved cash today, boosted winter outage risk!", ar: "وفّرت مالاً اليوم ورفعت مخاطرة الشتاء!" }, xp: 85, bud: 15, qual: -10, risk: 18 },
          ],
        },
        {
          id: "m3", group: "exec", scene: "site", loc: { en: "SOLAR ROOFTOP", ar: "سطح المجمع" }, npc: "omar", mood: "⚡",
          title: { en: "Ch.3 · Wind Load Warning", ar: "الفصل 3 · تحذير أحمال الرياح" },
          story: { en: "A steel beam flexes during wind-load testing on the rooftop racking!", ar: "انحنت عارضة فولاذية أثناء اختبار أحمال الرياح!" },
          quote: { en: "Reinforce right now or spread panels wider?", ar: "نعزّز بالفولاذ الآن أم نوزّع الألواح؟" },
          scanHint: { en: "Steel reinforcement certifies the roof for 140 km/h gusts!", ar: "التقوية تعتمد السطح لتحمل رياح 140 كم/س!" },
          choices: [
            { tag: "REINFORCE", good: true, label: { en: "Weld steel reinforcement (-$20K)", ar: "تقوية فولاذية معتمدة (-20K$)" }, result: { en: "Certified rock solid for storm season!", ar: "جاهز تماماً لموسم العواصف!" }, xp: 135, bud: -20, qual: 12, risk: -12, trust: 8, bond: 1 },
            { tag: "GAMBLE 🎲", dice: { need: 4, label: { en: "Redistribute racking weight", ar: "إعادة توزيع الأوزان" }, winTxt: { en: "Structural check clears with tight margin!", ar: "نجح الفحص الهيكلي بهامش ضيق!" }, loseTxt: { en: "QA flags a safety hold — output drops 12%!", ar: "سجلت الجودة مخالفة وهبط الإنتاج 12%!" } }, label: { en: "Space panels wider without steel (Risk Roll 4+)", ar: "توسيع المسافات بدون تقوية (نرد 4+)" }, result: { en: "Wind test concluded!", ar: "انتهى اختبار الرياح!" }, xp: 110, bud: 10, failQual: -12, failTrust: -8, failRisk: 14 },
          ],
        },
        {
          id: "m4", group: "mc", scene: "site", loc: { en: "BESS YARD", ar: "ساحة البطاريات" }, npc: "hani", mood: "!",
          title: { en: "Ch.4 · BOSS: Thermal Spike!", ar: "الفصل 4 · زعيم: السخونة الحرجة!" },
          story: { en: "BESS Container #2 spikes to 52°C and alarms howl across the valley!", ar: "ارتفعت حرارة حاوية البطاريات إلى 52°م وتدوي صفارات الإنذار!" },
          quote: { en: "Cool the bank before warranty cancellation!", ar: "برّد البطاريات قبل إلغاء الضمان!" },
          boss: {
            name: { en: "Thermal Spike Crisis", ar: "أزمة السخونة الحرجة" },
            icon: "🔥", color: "#ef4444", hp: 90, maxHp: 90, dmg: 14,
            taunt: { en: "Heat degrades cells & delays handover!", ar: "الحرارة تضعف الخلايا وتؤخر التسليم!" },
            rewardArtifact: "qa_badge",
            moves: [
              { label: { en: "Liquid Chiller Flush", ar: "تشغيل التبريد السائل" }, dmg: 34, hp: -3, bud: -15, qual: 4 },
              { label: { en: "Isolate Hot Cell Module", ar: "عزل الوحدة الساخنة" }, dmg: 30, hp: -4, risk: -5 },
              { label: { en: "Call Factory Specialist", ar: "استدعاء مهندس المصنع" }, dmg: 44, bud: -26, trust: 6 },
            ],
          },
        },
        {
          id: "m5", group: "mc", scene: "server", loc: { en: "CONTROL DESK", ar: "غرفة التحكم" }, npc: "layla", mood: "✓",
          title: { en: "Ch.5 · Blackout Island Test", ar: "الفصل 5 · اختبار الانفصال التام" },
          story: { en: "Layla pulls the main utility breaker to test seamless battery takeover.", ar: "تفصل ليلى الشبكة الرئيسية لاختبار صمود الطاقة الشمسية." },
          quote: { en: "Zero flicker earns instant handover!", ar: "صفر وميض يعني موافقة فورية!" },
          scanHint: { en: "Your Grid Sync Key triggers a flawless sub-20ms switch!", ar: "مفتاح المزامنة يحقق انتقالاً فورياً بدون رمشة!" },
          choices: [
            { tag: "ISLAND", good: true, label: { en: "Staged load-bank transfer", ar: "نقل أحمال تدريجي" }, result: { en: "Campus never drops a single screen!", ar: "لم تنطفئ شاشة واحدة!" }, xp: 150, qual: 12, trust: 14, risk: -10, bond: 1 },
            { tag: "SYNC KEY", reqArtifact: "bess_key", label: { en: "★ [Sync Key] Sub-20ms instant flip!", ar: "★ [مفتاح المزامنة] تحويل فوري أقل من 20ms!" }, result: { en: "Not even an LED flickered! Applause erupts!", ar: "لم يرمش حتى مصباح واحد! تصفيق حار!" }, xp: 200, qual: 16, trust: 18, hp: 10 },
          ],
        },
        {
          id: "m6", group: "close", scene: "gala", loc: { en: "VALLEY STAGE", ar: "منصة الوادي" }, npc: "nadia", mood: "✓",
          title: { en: "Ch.6 · Solar Ribbon Cutting", ar: "الفصل 6 · تدشين الطاقة النظيفة" },
          story: { en: "Diesel trucks roll out forever as clean solar power shines silently.", ar: "تغادر شاحنات الديزل للأبد مع تدفق الطاقة النظيفة." },
          quote: { en: "Close the project and lock SunForge's legacy!", ar: "أغلق المشروع ووثّق نجاح صَن فورج!" },
          choices: [
            { tag: "HANDOVER", good: true, label: { en: "O&M training & full project archive", ar: "تدريب الصيانة والأرشفة الكاملة" }, result: { en: "100% stakeholder delight for decades!", ar: "رضا كامل من الجميع لسنوات طويلة!" }, xp: 185, trust: 14, qual: 10, hp: 8 },
            { tag: "RUSH", label: { en: "Leave PDF manuals & depart", ar: "ترك كتيبات PDF فقط" }, result: { en: "Client wanted hands-on training.", ar: "تمنى العميل تدريباً عملياً مباشراً." }, xp: 90, trust: -8, qual: -6 },
          ],
        },
      ],
    },
    {
      id: "erp",
      cover: "/assets/rpg/server.jpg",
      icon: "💻",
      diff: 3,
      bossCount: 1,
      title: { en: "Project Phoenix", ar: "مشروع العنقاء ERP" },
      subtitle: { en: "Cloud ERP Cutover", ar: "ترحيل ERP السحابي" },
      desc: {
        en: "Migrate 2,400 staff across finance, inventory & procurement in a single zero-downtime weekend!",
        ar: "ترحيل 2,400 موظف في المالية والمخازن والمشتريات خلال عطلة نهاية أسبوع واحدة دون توقف!",
      },
      start: { hp: 100, bud: 120, ap: 60, trust: 62, qual: 76, risk: 32, bac: 600, targetWeeks: 18 },
      chapters: [
        {
          id: "e1", group: "init", scene: "boardroom", loc: { en: "EXEC SUITE", ar: "جناح الإدارة" }, npc: "karim", mood: "!",
          title: { en: "Ch.1 · Legacy Server Meltdown", ar: "الفصل 1 · انهيار الخادم القديم" },
          story: { en: "The 15-year-old ERP crashes twice monthly. Migrate without freezing payroll!", ar: "الخادم القديم ينهار مرتين شهرياً. رحّل النظام دون تعطيل الرواتب!" },
          quote: { en: "How do we rally skeptical departments?", ar: "كيف نكسب تأييد الأقسام المترددة؟" },
          scanHint: { en: "Change champions eliminate quiet resistance across all teams!", ar: "سفراء التغيير يقضون على مقاومة التغيير!" },
          choices: [
            { tag: "CHAMPIONS", good: true, label: { en: "Form Change Champion Council & charter", ar: "مجلس سفراء التغيير واعتماد الميثاق" }, result: { en: "Departments unite behind Phoenix!", ar: "اتحدت الأقسام لدعم المشروع!" }, xp: 135, trust: 15, risk: -8, bond: 1, artifact: "charter", ach: "charter" },
            { tag: "MANDATE", label: { en: "Top-down mandate with zero workshops", ar: "قرار إلزامي بدون ورش عمل" }, result: { en: "Passive resistance drags every milestone.", ar: "المقاومة الصامتة أبطأت كل المراحل." }, xp: 75, trust: -12, risk: 14 },
          ],
        },
        {
          id: "e2", group: "plan", scene: "server", loc: { en: "DATA VAULT", ar: "خزنة البيانات" }, npc: "tariq", mood: "?",
          title: { en: "Ch.2 · Dirty Data Swamp", ar: "الفصل 2 · مستنقع البيانات" },
          story: { en: "Profiling catches 18,000 duplicate vendors and broken SKUs!", ar: "اكتُشف 18,000 سجل مورّد مكرر وأصناف تالفة!" },
          quote: { en: "Migrate junk data and Go-Live explodes!", ar: "ترحيل البيانات الفاسدة يفشل الإطلاق!" },
          scanHint: { en: "Cleanse + rollback playbook unlocks Rollback Safety!", ar: "التنظيف وخطة التراجع يمنحانك درع الأمان!" },
          choices: [
            { tag: "CLEANSE", good: true, label: { en: "Data-cleansing sprint + rollback guide (-$20K)", ar: "تنظيف البيانات وخطة التراجع (-20K$)" }, result: { en: "Golden records ready! Rollback Safety unlocked!", ar: "بيانات نقية! حصلت على درع التراجع الآمن!" }, xp: 150, bud: -20, qual: 14, risk: -12, bond: 1, artifact: "rollback" },
            { tag: "LATER", label: { en: "Migrate raw & patch after launch", ar: "ترحيل خام وإصلاح لاحقاً" }, result: { en: "Planted ticking bugs for Go-Live night!", ar: "زرعت أخطاء خطيرة لليلة الإطلاق!" }, xp: 80, hp: 6, qual: -14, risk: 20 },
          ],
        },
        {
          id: "e3", group: "exec", scene: "audit", loc: { en: "UAT LAB", ar: "مختبر القبول" }, npc: "layla", mood: "?",
          title: { en: "Ch.3 · Payroll Red Flag", ar: "الفصل 3 · إنذار الرواتب" },
          story: { en: "Payroll reconciliation misses by 3% during UAT!", ar: "فشلت مطابقة الرواتب بنسبة 3% أثناء اختبار القبول!" },
          quote: { en: "Finance refuses sign-off below 100.0%!", ar: "المالية ترفض الموافقة بأقل من 100.0%!" },
          choices: [
            { tag: "FIX & TEST", good: true, label: { en: "Fix rounding formula & full retest", ar: "إصلاح المعادلة وإعادة الاختبار كاملاً" }, result: { en: "100.0% exact match! Finance cheers!", ar: "مطابقة 100.0%! موافقة كاملة!" }, xp: 145, qual: 14, trust: 12, risk: -10, hp: -3, bond: 1 },
            { tag: "MANUAL", label: { en: "Ask HR to patch 3% manually", ar: "مطالبة HR بالتعديل اليدوي" }, result: { en: "HR threatens escalation & trust drops!", ar: "هبطت الثقة بشدة!" }, xp: 70, trust: -14, qual: -10, risk: 14 },
          ],
        },
        {
          id: "e4", group: "mc", scene: "server", loc: { en: "CLOUD NOC", ar: "مركز التحكم السحابي" }, npc: "tariq", mood: "⚡",
          title: { en: "Ch.4 · BOSS: 3AM Cutover Crash!", ar: "الفصل 4 · زعيم: عطل الساعة 3 فجراً!" },
          story: { en: "Inventory sync stalls at 68% with morning orders 4 hours away!", ar: "علِقت مزامنة المخزون عند 68% وبقي 4 ساعات فقط!" },
          quote: { en: "Defeat this outage before sunrise!", ar: "تغلّب على العطل قبل شروق الشمس!" },
          boss: {
            name: { en: "3AM Cutover Bug", ar: "عطل الترحيل فجراً" },
            icon: "👾", color: "#ec4899", hp: 100, maxHp: 100, dmg: 15,
            taunt: { en: "Sunrise in 4 hours — rollback or conquer!", ar: "الشروق بعد 4 ساعات!" },
            rewardArtifact: "qa_badge",
            moves: [
              { label: { en: "Parallel API Worker Shards", ar: "تشغيل خوادم متوازية" }, dmg: 38, hp: -3, bud: -12 },
              { label: { en: "Checksum & Resume Batch", ar: "فحص البصمة والاستكمال" }, dmg: 32, qual: 4, hp: -4 },
              { label: { en: "Vendor Tier-3 Architect", ar: "استدعاء خبير المورّد" }, dmg: 46, bud: -24, trust: 5 },
            ],
          },
        },
        {
          id: "e5", group: "mc", scene: "blueprint", loc: { en: "LAUNCH BRIDGE", ar: "غرفة الإطلاق" }, npc: "layla", mood: "✓",
          title: { en: "Ch.5 · Go / No-Go Vote", ar: "الفصل 5 · قرار الإطلاق النهائي" },
          story: { en: "06:30 AM. All eyes lock on the glowing green launch button.", ar: "الساعة 6:30 صباحاً. جميع الأنظار على زر الإطلاق الأخضر." },
          quote: { en: "Ready to give the final command?", ar: "جاهز لإصدار الأمر النهائي؟" },
          choices: [
            { tag: "HYPERCARE", good: true, label: { en: "GO-LIVE with 48h Hypercare desk", ar: "إطلاق مع دعم مكثف 48 ساعة" }, result: { en: "Zero downtime! Invoices roll smoothly!", ar: "صفر توقف! انطلقت الطلبات بسلاسة!" }, xp: 165, qual: 10, trust: 16, risk: -10 },
            { tag: "BLUE-GREEN", reqArtifact: "rollback", label: { en: "★ [Rollback] Zero-risk Blue-Green flip!", ar: "★ [التراجع] إطلاق مزدوج آمن!" }, result: { en: "100% uptime! CTO frames your report!", ar: "تشغيل 100% وإشادة استثنائية!" }, xp: 215, qual: 16, trust: 20, hp: 12 },
          ],
        },
        {
          id: "e6", group: "close", scene: "gala", loc: { en: "TOWN HALL", ar: "قاعة الاحتفال" }, npc: "karim", mood: "✓",
          title: { en: "Ch.6 · Phoenix Rises", ar: "الفصل 6 · نهضة العنقاء" },
          story: { en: "2,400 staff run smoothly on Cloud ERP. Month-end close drops from 9 days to 2!", ar: "انخفض الإقفال الشهري من 9 أيام إلى يومين فقط!" },
          quote: { en: "How do you wrap up Phoenix?", ar: "كيف تختم مشروع العنقاء؟" },
          choices: [
            { tag: "CLOSE", good: true, label: { en: "Publish ROI, Lessons Learned & awards", ar: "تقرير العائد والدروس المستفادة والتكريم" }, result: { en: "Program Director honors earned!", ar: "تكريم استثنائي لرتبة مدير برامج!" }, xp: 195, trust: 16, qual: 10, hp: 8 },
            { tag: "SKIP", label: { en: "Quietly close tickets", ar: "إغلاق التذاكر بصمت" }, result: { en: "Success works, though lessons stay hidden.", ar: "نجح المشروع دون نقل الخبرة." }, xp: 85, trust: -8, qual: -6 },
          ],
        },
      ],
    },
  ];

  // =========================================================
  // MAIN MOUNT
  // =========================================================
  function mountPMSim(box, g, h) {
    const { tr, esc, clamp, sfx, headHtml, onClean, runCleanups, setBest, getBest } = h;
    const L = () => (typeof h.getLang === "function" ? h.getLang() : "en");

    let mode = "title"; // title | play | warroom | epilogue
    let campIdx = 0;
    let chIdx = 0;
    let xp = 0, level = 1;
    let hp = 100, maxHp = 100;
    let bud = 150, ap = 60, maxAp = 60;
    let trust = 65, qual = 78, risk = 28;
    let bac = 1200;
    let artifacts = [];
    let achievements = [];
    let bonds = { nadia: 1, tariq: 1, omar: 1, layla: 1, hani: 1, karim: 1 };
    let cooldowns = {};
    let sponsorUsed = false;
    let scanned = false;
    let bossesDefeated = 0;
    let bossHp = 0;
    let lastOutcome = null;
    let log = [];
    let curve = [];
    let raf = 0;
    let animT = 0;
    let enterSlide = 1; // smooth walk-in on chapter start
    let shakeT = 0;
    let heroFlash = 0;
    let bossFlash = 0;
    let bannerPop = null; // { text, color, life }
    let diceState = null; // { val, need, rolling, won, timer }
    let diceTimer = 0;
    let floaters = [];
    let typeIdx = 0;
    let typeFull = "";
    let toast = null; // { text, life }
    let particles = [];

    const curCamp = () => CAMPAIGNS[campIdx];
    const curCh = () => curCamp().chapters[chIdx];
    const rankOf = (v) => [...RANKS].reverse().find((r) => v >= r.xp) || RANKS[0];

    function initParticles() {
      particles = Array.from({ length: 28 }, () => ({
        x: Math.random() * 768,
        y: Math.random() * 340,
        vx: (Math.random() - 0.5) * 1.1,
        vy: 0.6 + Math.random() * 2.2,
        s: 1.5 + Math.random() * 2.8,
        c: ["#fde047", "#4ade80", "#38bdf8", "#f472b6"][Math.floor(Math.random() * 4)],
      }));
    }

    function addFloater(text, color, xFrac = 0.5) {
      floaters.push({ text, color, x: 768 * xFrac + (Math.random() - 0.5) * 34, y: 120, life: 1.0 });
    }

    function popBanner(text, color = "#fde047") {
      bannerPop = { text, color, life: 1.0 };
    }

    function unlockAch(id) {
      if (!ACHIEVEMENTS[id] || achievements.includes(id)) return;
      achievements.push(id);
      toast = { text: `${ACHIEVEMENTS[id].icon} ${ACHIEVEMENTS[id][L()]}`, life: 1.0 };
      sfx.ring();
    }

    function addLog(text, kind = "info") {
      log.unshift({ ch: chIdx + 1, text, kind });
      if (log.length > 14) log.pop();
    }

    function startTypewriter() {
      const ch = curCh();
      typeFull = ch ? ch.quote[L()] : "";
      typeIdx = 0;
    }

    function checkLevelUp(prevXp) {
      const prev = rankOf(prevXp);
      const next = rankOf(xp);
      level = next.lv;
      if (next.lv > prev.lv) {
        maxHp = 100 + (next.lv - 1) * 10;
        hp = clamp(hp + 18, 0, maxHp);
        maxAp = 60 + (next.lv - 1) * 8;
        ap = clamp(ap + 22, 0, maxAp);
        heroFlash = 1.0;
        sfx.ring();
        popBanner(`LEVEL UP! LV.${next.lv}`, "#fde047");
        addLog(tr(`Promoted to Lv.${next.lv} ${next.en}!`, `ترقية إلى المستوى ${next.lv}: ${next.ar}!`), "good");
      }
    }

    function pushCurveSnapshot() {
      const total = curCamp().chapters.length;
      const done = clamp((chIdx + (lastOutcome ? 1 : 0)) / Math.max(total, 1), 0, 1);
      const pv = Math.round(bac * done);
      const ev = Math.round(pv * clamp(0.75 + qual / 350, 0.72, 1.08));
      const spent = Math.max(0, curCamp().start.bud - bud);
      const ac = Math.round(pv * 0.96 + spent * 1.15);
      curve.push({ w: chIdx + 1, pv, ev, ac });
    }

    function startCampaign(idx) {
      campIdx = idx;
      const st = curCamp().start;
      chIdx = 0;
      xp = 0; level = 1;
      hp = st.hp; maxHp = st.hp;
      bud = st.bud; ap = st.ap; maxAp = st.ap;
      trust = st.trust; qual = st.qual; risk = st.risk;
      bac = st.bac;
      artifacts = [];
      achievements = [];
      bonds = { nadia: 1, tariq: 1, omar: 1, layla: 1, hani: 1, karim: 1 };
      cooldowns = {};
      sponsorUsed = false;
      scanned = false;
      bossesDefeated = 0;
      lastOutcome = null;
      diceState = null;
      toast = null;
      bannerPop = null;
      log = [];
      curve = [{ w: 0, pv: 0, ev: 0, ac: 0 }];
      floaters = [];
      enterSlide = 1;
      bossHp = curCh().boss ? curCh().boss.hp : 0;
      mode = "play";
      initParticles();
      startTypewriter();
      addLog(tr(`Campaign started: ${curCamp().title.en}`, `بدأت القصة: ${curCamp().title.ar}`), "info");
      sfx.click();
      render();
    }

    function applyDeltas(d = {}, srcLabel = "") {
      const prevXp = xp;
      if (d.xp) { xp += d.xp; addFloater(`+${d.xp} XP`, "#fde047", 0.24); }
      if (d.hp) { hp = clamp(hp + d.hp, 0, maxHp); addFloater(`${d.hp > 0 ? "+" : ""}${d.hp} HP`, d.hp > 0 ? "#4ade80" : "#fb7185", 0.24); }
      if (d.bud) { bud = Math.max(0, bud + d.bud); addFloater(`${d.bud > 0 ? "+" : ""}$${d.bud}K`, d.bud > 0 ? "#fde047" : "#fbbf24", 0.34); }
      if (d.ap) ap = clamp(ap + d.ap, 0, maxAp);
      if (d.trust) { trust = clamp(trust + d.trust, 0, 100); addFloater(`${d.trust > 0 ? "+" : ""}${d.trust} TRUST`, d.trust > 0 ? "#5eead4" : "#fb7185", 0.72); }
      if (d.qual) qual = clamp(qual + d.qual, 20, 100);
      if (d.risk) risk = clamp(risk + d.risk, 5, 95);
      if (d.bond) {
        const nid = curCh().npc;
        bonds[nid] = clamp((bonds[nid] || 1) + d.bond, 1, 5);
        addFloater(`♥ ${NPCS[nid].name[L()]} ★${bonds[nid]}`, "#f472b6", 0.74);
        if (bonds[nid] >= 3) unlockAch("ally");
      }
      if (d.artifact && !artifacts.includes(d.artifact)) {
        artifacts.push(d.artifact);
        popBanner(`${ARTIFACTS[d.artifact].icon} ${ARTIFACTS[d.artifact].en}!`, "#5eead4");
        addLog(tr(`Artifact: ${ARTIFACTS[d.artifact].en}`, `أداة جديدة: ${ARTIFACTS[d.artifact].ar}`), "good");
      }
      if (d.ach) unlockAch(d.ach);
      if (srcLabel) addLog(srcLabel, (d.hp || 0) < -8 || (d.trust || 0) < -6 ? "bad" : "good");
      checkLevelUp(prevXp);
    }

    function advanceChapter() {
      Object.keys(cooldowns).forEach((k) => { if (cooldowns[k] > 0) cooldowns[k] -= 1; });
      ap = clamp(ap + 18, 0, maxAp);
      scanned = false;
      lastOutcome = null;
      diceState = null;
      if (hp <= 0) { finishCampaign(false); return; }
      if (chIdx + 1 >= curCamp().chapters.length) { finishCampaign(true); return; }
      chIdx += 1;
      enterSlide = 1;
      const ch = curCh();
      bossHp = ch.boss ? ch.boss.hp : 0;
      if (ch.boss) { popBanner("⚔️ CRISIS BOSS!", "#fb7185"); sfx.zap(); }
      else sfx.click();
      startTypewriter();
      render();
    }

    function calcFinalReport(survived) {
      const score = survived
        ? clamp(Math.round(hp * 0.25 + qual * 0.24 + trust * 0.22 + Math.min(20, (bud / curCamp().start.bud) * 16) + artifacts.length * 2.5 + achievements.length * 2), 0, 100)
        : clamp(Math.round(chIdx * 8 + qual * 0.15), 0, 48);
      const grade = !survived ? "F" : score >= 90 ? "S" : score >= 78 ? "A" : score >= 65 ? "B" : score >= 52 ? "C" : "F";
      return { score, grade, passed: survived && grade !== "F" };
    }

    function finishCampaign(survived) {
      pushCurveSnapshot();
      mode = "epilogue";
      const rep = calcFinalReport(survived);
      if (rep.passed) {
        setBest("pm_rpg_wins", getBest("pm_rpg_wins") + 1);
        setBest("pm_rpg_best_xp", Math.max(getBest("pm_rpg_best_xp"), xp));
        sfx.win();
      } else sfx.lose();
      render();
    }

    function castAbility(id) {
      if (mode !== "play" || lastOutcome || diceState?.rolling) return;
      const ab = ABILITIES.find((x) => x.id === id);
      if (!ab || (cooldowns[id] || 0) > 0 || (id === "sponsor" && sponsorUsed)) return;
      const costBud = id === "crash" && (bonds.hani || 1) >= 2 ? 25 : ab.bud;
      if (ap < ab.ap || bud < costBud) {
        sfx.zap(); addFloater(ap < ab.ap ? "LOW AP!" : "LOW $!", "#fb7185", 0.35); return;
      }
      ap -= ab.ap; bud -= costBud;
      if (id === "sponsor") sponsorUsed = true;
      cooldowns[id] = ab.cd;
      heroFlash = 1.0;

      const ch = curCh();
      if (id === "scan") {
        scanned = true;
        applyDeltas({ risk: -8, xp: 35 }, tr("Root-Cause Scan revealed optimal path!", "كشف التحليل الجذري الخيار الأفضل!"));
        popBanner("🔍 SCANNED!", "#38bdf8");
        if (ch.boss) { bossHp = Math.max(0, bossHp - 22); bossFlash = 1.0; addFloater("-22 BOSS", "#38bdf8", 0.72); }
        sfx.ring();
      } else if (id === "ccb") {
        applyDeltas({ trust: 12, risk: -10, xp: 40 }, tr("Invoked CCB Shield!", "تم تفعيل درع لجنة CCB!"));
        popBanner("🛡️ CCB SHIELD!", "#a855f7");
        if (ch.boss) { const dmg = ch.id === "g5" ? 48 : 30; bossHp = Math.max(0, bossHp - dmg); bossFlash = 1.0; shakeT = 0.25; addFloater(`-${dmg} BOSS!`, "#a855f7", 0.72); }
        sfx.ring();
      } else if (id === "huddle") {
        applyDeltas({ hp: 18, qual: 10, xp: 35 }, tr("War-Room Huddle boosted morale!", "اجتماع الطوارئ رفع المعنويات!"));
        popBanner("🤝 HUDDLE +18 HP!", "#4ade80");
        if (ch.boss) { bossHp = Math.max(0, bossHp - 18); bossFlash = 1.0; addFloater("-18 BOSS", "#4ade80", 0.72); }
        sfx.ring();
      } else if (id === "crash") {
        applyDeltas({ hp: 15, risk: -10, xp: 40 }, tr("Expedited with Crash Reserve!", "تم تسريع العمل!"));
        popBanner("⚡ CRASH CRIT!", "#fde047");
        if (ch.boss) { bossHp = Math.max(0, bossHp - 44); bossFlash = 1.0; shakeT = 0.32; addFloater("-44 CRIT!", "#fde047", 0.72); }
        sfx.hit();
      } else if (id === "sponsor") {
        const bonus = (bonds.nadia || 1) >= 2 ? 105 : 85;
        applyDeltas({ bud: bonus, trust: 12, xp: 45 }, tr(`Sponsor granted +$${bonus}K emergency reserve!`, `اعتمد الراعي +${bonus}K$ احتياطياً!`));
        popBanner(`+$${bonus}K RESERVE!`, "#fde047");
        sfx.win();
      }

      if (ch.boss && bossHp <= 0) handleBossDefeat(ch);
      render();
    }

    function handleBossDefeat(ch) {
      bossesDefeated += 1;
      unlockAch("slayer");
      popBanner("🏆 CRISIS DEFEATED!", "#4ade80");
      applyDeltas({ xp: 180, trust: 12, artifact: ch.boss.rewardArtifact }, tr(`DEFEATED ${ch.boss.name.en}!`, `تم هزيمة ${ch.boss.name.ar}!`));
      lastOutcome = { kind: "good", text: tr(`🏆 VICTORY! ${ch.boss.name.en} cleared and the Critical Path is wide open!`, `🏆 انتصار! تم تجاوز ${ch.boss.name.ar} وفتح المسار الحرج!`) };
      pushCurveSnapshot();
      sfx.win();
    }

    function playBossMove(moveIdx) {
      const ch = curCh();
      if (!ch.boss || lastOutcome) return;
      const mv = ch.boss.moves[moveIdx];
      if (!mv) return;
      if (mv.bud && mv.bud < 0 && bud < Math.abs(mv.bud)) {
        sfx.zap(); addFloater("NEED RESERVE!", "#fb7185", 0.5); return;
      }
      // Bonus Tariq ally damage!
      const allyBonus = (bonds.tariq || 1) >= 2 ? 8 : 0;
      const totalDmg = mv.dmg + allyBonus;
      bossHp = Math.max(0, bossHp - totalDmg);
      bossFlash = 1.0; shakeT = 0.25;
      addFloater(`-${totalDmg} DMG${allyBonus ? " ★" : ""}`, "#fde047", 0.72);
      popBanner(allyBonus ? `ALLY ASSIST +${allyBonus}!` : "HIT!", "#fde047");
      applyDeltas({ hp: mv.hp || 0, bud: mv.bud || 0, trust: mv.trust || 0, qual: mv.qual || 0, risk: mv.risk || 0, xp: 45 }, mv.label[L()]);
      sfx.hit();

      if (bossHp <= 0) handleBossDefeat(ch);
      else {
        const counter = Math.max(5, Math.round(ch.boss.dmg * (risk > 40 ? 1.2 : 0.85)) - ((bonds.omar || 1) >= 2 ? 3 : 0));
        hp = clamp(hp - counter, 0, maxHp);
        addFloater(`-${counter} HP`, "#fb7185", 0.24);
        addLog(tr(`${ch.boss.name.en} strikes (-${counter} HP)!`, `${ch.boss.name.ar} يضرب الجدول (-${counter} صحة)!`), "bad");
        if (hp <= 0) { finishCampaign(false); return; }
      }
      render();
    }

    function pickChoice(idx) {
      const ch = curCh();
      if (!ch.choices || lastOutcome || diceState?.rolling) return;
      const c = ch.choices[idx];
      if (!c || (c.reqArtifact && !artifacts.includes(c.reqArtifact))) return;

      // RISK DICE CHECK!
      if (c.dice) {
        const roll = 1 + Math.floor(Math.random() * 6);
        const mod = (qual >= 85 ? 1 : 0) - (risk >= 45 ? 1 : 0);
        const won = (roll + mod) >= c.dice.need;
        diceState = { val: 1, final: roll, mod, need: c.dice.need, rolling: true, won, ticks: 14 };
        sfx.click();
        clearInterval(diceTimer);
        diceTimer = setInterval(() => {
          diceState.val = 1 + Math.floor(Math.random() * 6);
          diceState.ticks -= 1;
          if (diceState.ticks <= 0) {
            clearInterval(diceTimer); diceTimer = 0;
            diceState.val = roll;
            diceState.rolling = false;
            if (won) {
              unlockAch("lucky");
              popBanner(`🎲 ROLLED ${roll}! PASS!`, "#4ade80");
              applyDeltas({ xp: c.xp, hp: c.hp, bud: c.bud, trust: c.trust, risk: c.risk }, c.dice.winTxt[L()]);
              lastOutcome = { kind: "good", text: `🎲 [${roll}${mod ? (mod > 0 ? "+1" : "-1") : ""} vs ${c.dice.need}+] ${c.dice.winTxt[L()]}` };
              sfx.win();
            } else {
              shakeT = 0.35;
              popBanner(`🎲 ROLLED ${roll}! HIT!`, "#fb7185");
              applyDeltas({ xp: 60, hp: c.failHp || -10, bud: c.failBud || 0, trust: c.failTrust || -6, qual: c.failQual || 0, risk: c.failRisk || 12 }, c.dice.loseTxt[L()]);
              lastOutcome = { kind: "bad", text: `🎲 [${roll}${mod ? (mod > 0 ? "+1" : "-1") : ""} vs ${c.dice.need}+] ${c.dice.loseTxt[L()]}` };
              sfx.zap();
            }
            pushCurveSnapshot();
            if (hp <= 0) { finishCampaign(false); return; }
            render();
          }
        }, 55);
        render();
        return;
      }

      applyDeltas({ xp: c.xp, hp: c.hp, bud: c.bud, ap: c.ap, trust: c.trust, qual: c.qual, risk: c.risk, bond: c.bond, artifact: c.artifact, ach: c.ach }, `${c.tag}: ${c.label[L()]}`);
      lastOutcome = { kind: c.good ? "good" : (c.hp || 0) < -8 || (c.trust || 0) < -6 ? "bad" : "info", text: c.result[L()] };
      pushCurveSnapshot();
      if (lastOutcome.kind === "bad") sfx.zap(); else sfx.ring();
      if (hp <= 0) { finishCampaign(false); return; }
      render();
    }

    // =========================================================
    // ILLUSTRATED VISUAL-NOVEL CANVAS ENGINE
    // =========================================================
    function drawCharacter(ctx, x, y, opts) {
      const { color = "#0f766e", accent = "#fde047", hair = "#103630", prop = "tie", isHero = false, bob = 0, flash = 0, scale = 1.18 } = opts;
      const blink = Math.sin(animT * 0.9 + (isHero ? 0 : 2)) > 0.96;
      const talking = !isHero && mode === "play" && typeIdx < typeFull.length && Math.sin(animT * 18) > 0;

      ctx.save();
      ctx.translate(x, y + bob);
      ctx.scale(scale, scale);

      // Soft ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath(); ctx.ellipse(0, 46, 26, 8, 0, 0, Math.PI * 2); ctx.fill();

      // Golden hero/cast aura
      if (flash > 0.05) {
        ctx.fillStyle = `rgba(253, 224, 71, ${flash * 0.55})`;
        ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
      }

      // Legs
      ctx.fillStyle = "#0f172a"; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-14, 30, 11, 16, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(3, 30, 11, 16, 4); ctx.fill(); ctx.stroke();

      // Blazer / Jacket
      ctx.fillStyle = isHero ? "#0f766e" : color;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-21, -6, 42, 40, 12); ctx.fill(); ctx.stroke();

      // Collar + Tie or Accent stripe
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(0, 13); ctx.lineTo(8, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = isHero ? "#f97316" : accent;
      ctx.beginPath(); ctx.moveTo(-3, -4); ctx.lineTo(3, -4); ctx.lineTo(5, 19); ctx.lineTo(0, 26); ctx.lineTo(-5, 19); ctx.closePath(); ctx.fill();

      // Iconic R Hero Badge on chest!
      if (isHero) {
        ctx.fillStyle = "#fef08a"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(12, 11, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#103630"; ctx.font = "900 8.5px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText("R", 12, 14);
      }

      // Head
      ctx.fillStyle = isHero ? "#fde68a" : "#fed7aa";
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -25, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Hair / Safety Hard Hat
      if (isHero || prop === "hardhat") {
        ctx.fillStyle = isHero ? "#fde047" : "#fb923c";
        ctx.beginPath(); ctx.arc(0, -31, 23, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-26, -34, 52, 7, 3); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = hair;
        ctx.beginPath(); ctx.arc(0, -30, 22, Math.PI, 0); ctx.closePath(); ctx.fill();
      }

      // Eyes (with blinking!)
      [-7.5, 7.5].forEach((ex) => {
        if (blink) {
          ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(ex - 3, -24); ctx.lineTo(ex + 3, -24); ctx.stroke();
        } else {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.ellipse(ex, -24, 4.2, 4.8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.arc(ex + (isHero ? 1 : -1), -24, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.beginPath(); ctx.arc(ex + (isHero ? 1.8 : -0.2), -25.4, 1, 0, Math.PI * 2); ctx.fill();
        }
      });

      // Rosy blush
      ctx.fillStyle = "rgba(251,113,133,0.45)";
      ctx.beginPath(); ctx.ellipse(-12, -18, 3.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(12, -18, 3.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();

      // Mouth (lip-sync when talking!)
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.fillStyle = "#991b1b";
      if (talking) {
        ctx.beginPath(); ctx.ellipse(0, -15, 4.5, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(0, -17, 5.8, 0.25, Math.PI - 0.25); ctx.stroke();
      }

      // Signature Props
      if (isHero || prop === "clipboard" || prop === "tablet") {
        ctx.fillStyle = prop === "tablet" ? "#0f172a" : "#78350f";
        ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(18, 4, 16, 22, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = prop === "tablet" ? "#38bdf8" : "#fef9c3";
        ctx.fillRect(21, 8, 10, 14);
      } else if (prop === "goggles") {
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.6;
        ctx.strokeRect(-14, -29, 12, 9); ctx.strokeRect(2, -29, 12, 9);
      }
      ctx.restore();
    }

    function drawStarburst(ctx, x, y, text, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = color; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = i % 2 === 0 ? 78 : 52;
        const px = Math.cos(a) * r * 1.4, py = Math.sin(a) * r * 0.52;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.font = "900 18px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = INK; ctx.fillText(text, 0, 1);
      ctx.restore();
    }

    function drawStageCanvas(canvas) {
      const ctx = canvas.getContext("2d");
      const W = canvas.width, H = canvas.height;
      const ch = curCh();
      const scene = mode === "title" ? "boardroom" : ch.scene;
      const img = SCENE_IMGS[scene];

      ctx.save();
      if (shakeT > 0) {
        ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 7);
        shakeT = Math.max(0, shakeT - 0.025);
      }

      // 1. Draw gorgeous painted backdrop (cover fit!)
      if (img && img.complete && img.naturalWidth > 0) {
        const ir = img.naturalWidth / img.naturalHeight;
        const cr = W / H;
        let dw = W, dh = H, dx = 0, dy = 0;
        if (ir > cr) { dw = H * ir; dx = -(dw - W) / 2; }
        else { dh = W / ir; dy = -(dh - H) / 2; }
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, "#0f2942"); bg.addColorStop(1, "#061b18");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      }

      // Cinematic vignette scrim so characters & in-game text pop vividly
      const vig = ctx.createLinearGradient(0, 0, 0, H);
      vig.addColorStop(0, "rgba(4,16,14,0.34)");
      vig.addColorStop(0.55, "rgba(4,16,14,0.08)");
      vig.addColorStop(1, "rgba(4,16,14,0.82)");
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

      // 2. Live Atmospheric Weather / FX per scene!
      particles.forEach((p) => {
        if (scene === "boardroom") {
          p.x -= 0.7; p.y += p.vy * 3.1;
          if (p.y > H) { p.y = -10; p.x = Math.random() * (W + 100); }
          ctx.strokeStyle = "rgba(186,230,253,0.32)"; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 4, p.y + 13); ctx.stroke();
        } else if (scene === "gala") {
          p.x += Math.sin(animT * 2 + p.y * 0.04) * 0.9; p.y += p.vy * 0.65;
          if (p.y > H) { p.y = -8; p.x = Math.random() * W; }
          ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 7, 4.5);
        } else if (scene === "server") {
          p.y -= p.vy * 0.9; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
          ctx.fillStyle = "rgba(94,234,212,0.5)"; ctx.fillRect(p.x, p.y, 2.5, 11);
        } else {
          p.x += p.vx * 0.5; p.y -= p.vy * 0.25;
          if (p.y < -10) { p.y = H - 30; p.x = Math.random() * W; }
          ctx.fillStyle = scene === "site" ? "rgba(253,224,71,0.45)" : "rgba(226,232,240,0.38)";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
        }
      });

      // 3. Draw Characters with walk-in slide!
      enterSlide = Math.max(0, enterSlide - 0.05);
      const slideOffset = enterSlide * 110;
      const heroBob = Math.sin(animT * 3.1) * 3;
      drawCharacter(ctx, 148 - slideOffset, H - 142, { isHero: true, bob: heroBob, flash: heroFlash, scale: mode === "title" ? 1.08 : 1.18 });

      if (mode !== "title" && ch.boss && bossHp > 0) {
        const bx = 610 + Math.sin(animT * 2.5) * 10;
        const by = H - 165 + Math.cos(animT * 2.9) * 8;
        ctx.save();
        ctx.fillStyle = bossFlash > 0.1 ? "#ffffff" : ch.boss.color;
        ctx.globalAlpha = 0.34;
        ctx.beginPath(); ctx.arc(bx, by, 76 + Math.sin(animT * 6) * 6, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.font = "86px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(ch.boss.icon, bx, by);
        ctx.restore();

        // Boss HP HUD top-right
        const pct = clamp(bossHp / ch.boss.maxHp, 0, 1);
        ctx.fillStyle = "rgba(15,23,42,0.84)"; ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(W - 266, 14, 250, 34, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.roundRect(W - 260, 20, 238 * pct, 22, 7); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "900 12px monospace"; ctx.textAlign = "center";
        ctx.fillText(`⚔ ${ch.boss.name.en} · ${bossHp}/${ch.boss.maxHp}`, W - 141, 35);
      } else {
        const npc = NPCS[mode === "title" ? "nadia" : ch.npc];
        drawCharacter(ctx, 620 + slideOffset, H - 142, { ...npc, bob: Math.sin(animT * 2.6 + 1) * 3, scale: mode === "title" ? 1.08 : 1.18 });
      }

      // 4. Top-left Location Signpost Badge
      if (mode !== "title") {
        ctx.fillStyle = "rgba(4,24,20,0.82)"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(14, 14, 215, 30, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fde047"; ctx.font = "900 12px monospace"; ctx.textAlign = "left";
        ctx.fillText(`📍 ${ch.loc[L()]}`, 26, 33);
      }

      // 5. Center Risk Die Roll Overlay!
      if (diceState) {
        ctx.save();
        ctx.fillStyle = "rgba(4,16,14,0.62)"; ctx.fillRect(0, 0, W, H);
        ctx.translate(W / 2, H / 2 - 20);
        if (diceState.rolling) ctx.rotate(Math.sin(animT * 30) * 0.25);
        ctx.fillStyle = diceState.rolling ? "#fef08a" : diceState.won ? "#4ade80" : "#fb7185";
        ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(-48, -48, 96, 96, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.font = "900 54px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(String(diceState.val), 0, 4);
        ctx.restore();
      }

      // 6. Comic Starburst Callout!
      if (bannerPop) {
        bannerPop.life -= 0.018;
        drawStarburst(ctx, W / 2, 92, bannerPop.text, bannerPop.color);
        if (bannerPop.life <= 0) bannerPop = null;
      }

      // 7. Floating Stat Deltas
      floaters.forEach((f) => {
        f.y -= 0.85; f.life -= 0.016;
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.font = "900 18px Fredoka, monospace"; ctx.textAlign = "center";
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
        ctx.globalAlpha = 1;
      });
      floaters = floaters.filter((f) => f.life > 0);

      // 8. Achievement Gold Toast!
      if (toast) {
        toast.life -= 0.008;
        ctx.save(); ctx.globalAlpha = clamp(toast.life * 2, 0, 1);
        ctx.fillStyle = "#fde047"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(W / 2 - 140, 52, 280, 32, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.font = "900 13px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`UNLOCKED: ${toast.text}`, W / 2, 72);
        ctx.restore();
        if (toast.life <= 0) toast = null;
      }

      heroFlash = Math.max(0, heroFlash - 0.04);
      bossFlash = Math.max(0, bossFlash - 0.05);
      ctx.restore();
    }

    function drawWarRoomCurve() {
      const cvs = box.querySelector("#rpgCurve");
      if (!cvs) return;
      const ctx = cvs.getContext("2d");
      const W = cvs.width, H = cvs.height;
      ctx.fillStyle = "#041612"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(94,234,212,0.14)"; ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      if (curve.length < 2) return;
      const maxX = Math.max(curCamp().chapters.length, curve.length);
      const maxY = Math.max(bac * 1.15, ...curve.map((s) => Math.max(s.pv, s.ev, s.ac)));
      const plot = (k, col) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath();
        curve.forEach((s, idx) => {
          const x = (s.w / maxX) * (W - 18) + 9;
          const y = H - 10 - clamp(s[k] / maxY, 0, 1) * (H - 22);
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
      };
      plot("pv", "#38bdf8"); plot("ev", "#4ade80"); plot("ac", "#fb7185");
    }

    function render() {
      const lang = L();
      const camp = curCamp();
      const ch = curCh();
      const rk = rankOf(xp);

      let mainBody = "";
      if (mode === "title") {
        mainBody = `
          <div class="sc-mode-switch">
            <button type="button" class="sc-mode-btn" data-rpg-city>🏙️ ${esc(tr("Project City (SimCity)", "مدينة المشاريع (SimCity)"))}</button>
            <button type="button" class="sc-mode-btn is-active">📖 ${esc(tr("Story RPG Mode", "وضع القصة RPG"))}</button>
          </div>
          <div class="rpg-vn-frame"><canvas id="pmRpgCanvas" width="768" height="310"></canvas></div>
          <div class="rpg-title-intro">
            <h3>${esc(tr("Choose Your Illustrated Story Campaign", "اختر مغامرتك المصوّرة في إدارة المشاريع"))}</h3>
            <p>${esc(tr("Painted scenes · Risk Dice rolls · NPC Bond Stars · Active PM Abilities · Boss Battles!", "مشاهد مرسومة · نرد المخاطرة · ثقة الفريق · مهارات PMP · ومعارك الأزمات!"))}</p>
          </div>
          <div class="rpg-camp-grid">
            ${CAMPAIGNS.map((c, idx) => `
              <button type="button" class="rpg-camp-card rpg-camp-card--art" data-rpg-start="${idx}">
                <div class="rpg-camp-cover" style="background-image:url('${c.cover}')">
                  <span class="rpg-camp-badge">${c.icon} ${c.chapters.length} CH · ${c.bossCount} BOSS</span>
                </div>
                <div class="rpg-camp-body">
                  <strong>${esc(c.title[lang])}</strong>
                  <small class="rpg-camp-sub">${esc(c.subtitle[lang])}</small>
                  <p>${esc(c.desc[lang])}</p>
                  <span class="rpg-camp-meta" dir="ltr">BAC $${c.start.bac}K · ${"★".repeat(c.diff)}</span>
                </div>
              </button>
            `).join("")}
          </div>
        `;
      } else if (mode === "epilogue") {
        const rep = calcFinalReport(hp > 0);
        mainBody = `
          <div class="rpg-vn-frame"><canvas id="pmRpgCanvas" width="768" height="310"></canvas></div>
          <div class="pm-close-card">
            <div class="pm-grade ${rep.passed ? "is-pass" : "is-fail"}">${rep.grade}</div>
            <h3>${esc(rep.passed ? tr("Project Delivered — Legendary Run!", "تم تسليم المشروع بنجاح!") : tr("Project Overwhelmed — Try Again!", "تعثّر المشروع — حاول مجدداً!"))}</h3>
            <p>${esc(camp.title[lang])} · ${esc(tr(`Rank: Lv.${rk.lv} ${rk.en} (${xp} XP)`, `الرتبة: المستوى ${rk.lv} ${rk.ar} (${xp} XP)`))}</p>
            <div class="pm-kpi-grid" dir="ltr">
              <div class="pm-kpi"><span>SCORE</span><strong>${rep.score}/100</strong></div>
              <div class="pm-kpi"><span>HEALTH</span><strong>${hp}/${maxHp}</strong></div>
              <div class="pm-kpi"><span>RESERVE</span><strong>$${bud}K</strong></div>
              <div class="pm-kpi"><span>TRUST</span><strong>${trust}%</strong></div>
              <div class="pm-kpi"><span>QUALITY</span><strong>${qual}%</strong></div>
              <div class="pm-kpi"><span>BOSSES</span><strong>${bossesDefeated}</strong></div>
            </div>
            ${achievements.length ? `<div class="rpg-art-strip">${achievements.map((a) => `<span class="rpg-art">${ACHIEVEMENTS[a].icon} ${esc(ACHIEVEMENTS[a][lang])}</span>`).join("")}</div>` : ""}
            <div class="rg-pad-row mt-2">
              <button type="button" class="rg-ctrl rg-ctrl--gold" data-rpg-replay>${esc(tr("Play Again", "إعادة القصة"))}</button>
              <button type="button" class="rg-ctrl" data-rpg-menu>${esc(tr("All Stories", "كل القصص"))}</button>
            </div>
          </div>
        `;
      } else if (mode === "warroom") {
        const last = curve[curve.length - 1] || { pv: 0, ev: 0, ac: 0 };
        const cpi = last.ac > 0 ? last.ev / last.ac : 1;
        const spi = last.pv > 0 ? last.ev / last.pv : 1;
        const eac = cpi > 0.1 ? bac / cpi : bac * 1.6;
        mainBody = `
          <div class="rpg-mode-bar">
            <button type="button" class="ee-pill" data-rpg-tab="play">← ${esc(tr("Back to Story", "العودة للقصة"))}</button>
            <span class="rpg-war-lbl">${esc(tr("War Room · Live EVM & Bonds", "غرفة العمليات · EVM والثقة"))}</span>
          </div>
          <div class="pm-kpi-grid" dir="ltr">
            <div class="pm-kpi"><span>CHAPTER</span><strong>${chIdx + 1}/${camp.chapters.length}</strong></div>
            <div class="pm-kpi"><span>CPI</span><strong style="color:${cpi >= 0.95 ? "#4ade80" : "#fb7185"}">${cpi.toFixed(2)}</strong></div>
            <div class="pm-kpi"><span>SPI</span><strong style="color:${spi >= 0.95 ? "#4ade80" : "#fb7185"}">${spi.toFixed(2)}</strong></div>
            <div class="pm-kpi"><span>EAC</span><strong>$${Math.round(eac)}K</strong></div>
          </div>
          <div class="rpg-bonds-grid">
            ${Object.entries(NPCS).map(([id, n]) => `
              <div class="rpg-bond-card">
                <strong>${esc(n.name[lang])}</strong>
                <span class="rpg-stars">${"★".repeat(bonds[id] || 1)}${"☆".repeat(5 - (bonds[id] || 1))}</span>
                <small>${esc(n.assist[lang])}</small>
              </div>
            `).join("")}
          </div>
          <div class="pm-exec-grid">
            <div class="ee-scope-wrap">
              <div class="ee-scope-hdr" dir="ltr"><span>EVM S-CURVE</span><span style="color:#38bdf8">■ PV</span><span style="color:#4ade80">■ EV</span><span style="color:#fb7185">■ AC</span></div>
              <canvas id="rpgCurve" width="320" height="140"></canvas>
            </div>
            <div class="pm-log-box">
              <strong>${esc(tr("Decision Log", "سجل القرارات"))}</strong>
              ${log.map((item) => `<div class="pm-log-item is-${item.kind}"><span dir="ltr">Ch${item.ch}</span> ${esc(item.text)}</div>`).join("")}
            </div>
          </div>
        `;
      } else {
        // ACTIVE ILLUSTRATED VISUAL-NOVEL RPG!
        const npc = NPCS[ch.npc];
        const mapHtml = camp.chapters.map((node, idx) => {
          const cls = idx < chIdx ? "is-done" : idx === chIdx ? "is-cur" : "";
          const icon = idx < chIdx ? "✓" : node.boss ? "⚔" : idx + 1;
          return `<div class="rpg-node ${cls} ${node.boss ? "is-boss" : ""}" title="${esc(node.title[lang])}">${icon}</div>`;
        }).join("");

        const abilHtml = ABILITIES.map((ab) => {
          const cd = cooldowns[ab.id] || 0;
          const used = ab.id === "sponsor" && sponsorUsed;
          const costBud = ab.id === "crash" && (bonds.hani || 1) >= 2 ? 25 : ab.bud;
          const locked = cd > 0 || used || ap < ab.ap || bud < costBud || !!lastOutcome;
          return `
            <button type="button" class="rpg-skill ${locked ? "is-locked" : ""}" data-rpg-ab="${ab.id}" ${locked ? "disabled" : ""}>
              <span class="rpg-skill-ic">${ab.icon}</span>
              <strong>${esc(ab.name[lang])}</strong>
              <small>${esc(used ? tr("USED", "استُخدمت") : cd > 0 ? `CD:${cd}` : costBud > 0 ? `$${costBud}K·${ab.ap}AP` : `${ab.ap} AP`)}</small>
            </button>
          `;
        }).join("");

        let actionBox = "";
        if (lastOutcome) {
          actionBox = `
            <div class="rpg-outcome is-${lastOutcome.kind}">
              <p>${esc(lastOutcome.text)}</p>
              <button type="button" class="rg-ctrl rg-ctrl--gold mt-2" data-rpg-next>
                ${esc(chIdx + 1 >= camp.chapters.length ? tr("Finish & See Ending →", "إنهاء وعرض النتيجة ←") : tr("Next Chapter →", "الفصل التالي ←"))}
              </button>
            </div>
          `;
        } else if (ch.boss && bossHp > 0) {
          actionBox = `
            <div class="rpg-boss-deck">
              <div class="rpg-boss-hdr">
                <strong>⚔️ ${esc(ch.boss.name[lang])}</strong>
                <span dir="ltr">${bossHp}/${ch.boss.maxHp} HP</span>
              </div>
              <p class="rpg-boss-taunt">“${esc(ch.boss.taunt[lang])}”</p>
              <div class="rpg-choices">
                ${ch.boss.moves.map((m, idx) => `
                  <button type="button" class="rpg-choice is-boss" data-rpg-bmv="${idx}">
                    <strong>⚔️ ${esc(m.label[lang])}</strong>
                    <span dir="ltr">${m.dmg}${(bonds.tariq || 1) >= 2 ? "+8★" : ""} DMG${m.bud ? ` · ${m.bud > 0 ? "+" : ""}$${m.bud}K` : ""}${m.trust ? ` · ${m.trust > 0 ? "+" : ""}${m.trust} Trust` : ""}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `;
        } else {
          actionBox = `
            <div class="rpg-choices">
              ${ch.choices.map((c, idx) => {
                const locked = c.reqArtifact && !artifacts.includes(c.reqArtifact);
                const hinted = scanned && c.good;
                return `
                  <button type="button" class="rpg-choice ${hinted ? "is-hinted" : ""} ${c.reqArtifact ? "is-special" : ""} ${c.dice ? "is-dice" : ""}" data-rpg-ch="${idx}" ${locked || diceState?.rolling ? "disabled" : ""}>
                    <span class="rpg-choice-tag">${esc(c.tag)}${hinted ? " · ★ BEST" : ""}</span>
                    <strong>${esc(c.label[lang])}</strong>
                    ${locked ? `<small class="rpg-lock-txt">🔒 ${esc(tr(`Requires ${ARTIFACTS[c.reqArtifact].en}`, `يتطلب ${ARTIFACTS[c.reqArtifact].ar}`))}</small>` : ""}
                  </button>
                `;
              }).join("")}
            </div>
          `;
        }

        mainBody = `
          <div class="rpg-map-strip" dir="ltr">${mapHtml}</div>

          <div class="rpg-hud-strip" dir="ltr">
            <div class="rpg-stat"><span>LV.${rk.lv} ${esc(rk[lang])}</span><strong>${xp} XP</strong></div>
            <div class="rpg-stat is-hp"><span>HP</span><strong>${hp}/${maxHp}</strong></div>
            <div class="rpg-stat is-ap"><span>AP</span><strong>${ap}/${maxAp}</strong></div>
            <div class="rpg-stat"><span>RESERVE</span><strong>$${bud}K</strong></div>
            <div class="rpg-stat"><span>TRUST</span><strong>${trust}%</strong></div>
            <div class="rpg-stat"><span>QUALITY</span><strong>${qual}%</strong></div>
          </div>

          <div class="rpg-vn-frame" data-rpg-skip>
            <canvas id="pmRpgCanvas" width="768" height="330"></canvas>
            <div class="rpg-vn-textbox">
              <div class="rpg-vn-namebar">
                <span class="rpg-vn-speaker">${esc(npc.name[lang])} · ${esc(npc.role[lang])}</span>
                <span class="rpg-vn-bond">${"★".repeat(bonds[ch.npc] || 1)}${"☆".repeat(5 - (bonds[ch.npc] || 1))}</span>
              </div>
              <p class="rpg-vn-story">${esc(ch.story[lang])}</p>
              <p class="rpg-vn-quote">“<span id="rpgTypeTxt">${esc(typeFull.slice(0, typeIdx))}</span>”<span class="rpg-cursor">▼</span></p>
            </div>
          </div>

          <div class="rpg-mode-bar">
            <span class="rpg-pg-pill">${esc(ch.title[lang])}</span>
            <button type="button" class="ee-pill" data-rpg-tab="warroom">📊 ${esc(tr("War Room & Bonds", "غرفة العمليات"))}</button>
            <button type="button" class="ee-pill" data-rpg-menu>${esc(tr("Stories", "القصص"))}</button>
          </div>

          ${scanned && ch.scanHint ? `<div class="rpg-scan-tip">🔍 ${esc(ch.scanHint[lang])}</div>` : ""}

          ${actionBox}

          <div class="rpg-skill-bar">${abilHtml}</div>

          ${(artifacts.length || achievements.length) ? `
            <div class="rpg-art-strip">
              ${artifacts.map((a) => `<span class="rpg-art">${ARTIFACTS[a].icon} ${esc(ARTIFACTS[a][lang])}</span>`).join("")}
              ${achievements.map((a) => `<span class="rpg-art is-ach">${ACHIEVEMENTS[a].icon} ${esc(ACHIEVEMENTS[a][lang])}</span>`).join("")}
            </div>
          ` : ""}
        `;
      }

      box.innerHTML = `
        ${headHtml(g, [
          { label: "LEVEL", val: `LV.${rk.lv}` },
          { label: "CH", val: mode === "title" ? "—" : `${chIdx + 1}/${camp.chapters.length}` },
          { label: "WINS", val: getBest("pm_rpg_wins") },
        ])}
        <div class="pro-body">${mainBody}</div>
      `;

      // Bindings
      box.querySelectorAll("[data-rpg-start]").forEach((b) => b.addEventListener("click", () => startCampaign(Number(b.getAttribute("data-rpg-start")))));
      box.querySelectorAll("[data-rpg-ab]").forEach((b) => b.addEventListener("click", () => castAbility(b.getAttribute("data-rpg-ab"))));
      box.querySelectorAll("[data-rpg-ch]").forEach((b) => b.addEventListener("click", () => pickChoice(Number(b.getAttribute("data-rpg-ch")))));
      box.querySelectorAll("[data-rpg-bmv]").forEach((b) => b.addEventListener("click", () => playBossMove(Number(b.getAttribute("data-rpg-bmv")))));
      box.querySelector("[data-rpg-next]")?.addEventListener("click", advanceChapter);
      box.querySelectorAll("[data-rpg-tab]").forEach((b) => b.addEventListener("click", () => { mode = b.getAttribute("data-rpg-tab"); sfx.click(); render(); }));
      box.querySelector("[data-rpg-replay]")?.addEventListener("click", () => startCampaign(campIdx));
      box.querySelectorAll("[data-rpg-menu]").forEach((b) => b.addEventListener("click", () => { mode = "title"; sfx.click(); render(); }));
      box.querySelector("[data-rpg-city]")?.addEventListener("click", () => {
        if (typeof window.REHAF_mountProjectCity === "function") {
          cancelAnimationFrame(raf);
          sfx.click();
          window.REHAF_mountProjectCity(box, g, h, () => mountPMSim(box, g, h));
        }
      });
      box.querySelector("[data-rpg-skip]")?.addEventListener("click", () => { typeIdx = typeFull.length; });

      if (mode === "warroom") drawWarRoomCurve();

      cancelAnimationFrame(raf);
      const cvs = box.querySelector("#pmRpgCanvas");
      if (cvs) {
        const tick = () => {
          animT += 0.032;
          if (mode === "play" && typeIdx < typeFull.length) {
            typeIdx = Math.min(typeFull.length, typeIdx + 1.25);
            const el = box.querySelector("#rpgTypeTxt");
            if (el) el.textContent = typeFull.slice(0, Math.floor(typeIdx));
          }
          drawStageCanvas(cvs);
          raf = requestAnimationFrame(tick);
        };
        tick();
      }
    }

    initParticles();
    runCleanups();
    onClean(() => { cancelAnimationFrame(raf); clearInterval(diceTimer); });
    render();
  }

  window.REHAF_mountPMSim = mountPMSim;
})();
