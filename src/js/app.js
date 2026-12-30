// src/js/app.js
// REHAF v3 — Links + Vacancies + 3 Popups (Consult + Hiring + Apply Job Applicant)
// - Inline "Start Here" button for consult_req + hire_req + apply_job
// - Popup language follows selected language (EN/AR)
// - "Start Here" translated
// - Phone normalization for UAE numbers
// - Applicant popup includes PDF upload (CV) + full applicant details
// Form submissions are sent server-side to Zoho Mail SMTP (info@rehaf.ae) via /api/submit
const SUBMIT_ENDPOINT = "/api/submit";
const CONFIG = {
  version: "v3",
  links: [
    { key: "apply_job",   url: "", info: "Apply to join REHAF.", icon: "📄" }, // now popup (no Google Forms)
    { key: "hire_req",    url: "", info: "Request hiring for your business.", icon: "🧑‍💼" }, // popup
    { key: "consult_req", url: "", info: "Consultant/Other service request.", icon: "📝" },   // popup
    { key: "supplies",    url: "/store", info: "LED lighting, silicones, faucets & tools (AED).", icon: "🧰" },
    { key: "setup_guide", url: "/setup-business", info: "Start your business step-by-step.", icon: "🏢" }
  ],
  vacancies: { items: [] },

  i18n: {
    en: {
      welcome: "Hi there! I’m REHAF. I’m here to make your projects simple and your business happy.",
      consent: [
        "Please choose the right option, or your request will not proceed.",
        "By continuing, you agree that your request may be processed automatically and securely stored for service quality purposes."
      ],
      vacTitle: "Vacancies open for today",
      vacEmpty: "No vacancies available at the moment.",
      vacHint: "Tap any open role to apply directly.",
      vacApply: "Apply →",
      vacOpenLabel: (n) => `${n} OPEN`,
      vacNeededLabel: (n) => `${n} Needed`,
      startHere: "Start Here",
      workflowTitle: "How it works",
      workflows: {
        apply_job: {
          tab: "Job Seeker",
          modalKey: "modal_apply",
          cta: "Apply for a Job",
          steps: [
            { icon: "role", title: "Pick a role", desc: "Tap any vacancy above." },
            { icon: "upload", title: "Upload CV", desc: "Quick details + PDF." },
            { icon: "call", title: "We call you", desc: "Fast review & reply." }
          ]
        },
        hire_req: {
          tab: "Hiring",
          modalKey: "modal_hire",
          cta: "Request Hiring",
          steps: [
            { icon: "role", title: "Share role", desc: "Job, count & city." },
            { icon: "users", title: "Pick interview", desc: "In-person or online." },
            { icon: "bolt", title: "Hire fast", desc: "5 min – 48 hrs." }
          ]
        },
        consult_req: {
          tab: "Consultancy",
          modalKey: "modal_consult",
          cta: "Request Consultancy",
          steps: [
            { icon: "idea", title: "Your goal", desc: "Setup, cost or plan." },
            { icon: "plan", title: "Clear plan", desc: "Tailored for Abu Dhabi." },
            { icon: "call", title: "Direct call", desc: "We guide next steps." }
          ]
        }
      },

      links: {
        apply_job:   { label: "Apply for a Job", badge: "PDF CV" },
        hire_req:    { label: "Hire Staff", badge: "5m – 48h" },
        consult_req: { label: "Consultancy", badge: "Abu Dhabi" },
        supplies:    { label: "REHAF Store", badge: "Shop AED" },
        setup_guide: { label: "Company Setup", badge: "2026 Guide" }
      },
      pm: {
        title: "Project Management Services",
        badge: "Real Examples",
        tag: "Example",
        cta: "Request PM Consultancy",
        prev: "← Prev",
        next: "Next →",
        consultBtn: "Need help? Request PM →",
        tipLabel: "Real-Life Tip:",
        ruleLabel: "Simple Rule:",
        storyLabels: { problem: "Mistake", move: "Smart Move", result: "Result" },
        items: [
          { key: "planning",    title: "Planning & Schedule" },
          { key: "cost",        title: "Cost & Budget" },
          { key: "supervision", title: "Site Supervision" },
          { key: "quality",     title: "Quality & Delivery" }
        ],
        lessons: {
          planning: {
            domain: "Real Example · Restaurant Opening",
            title: "Planning & Schedule",
            rule: "Plan the right order of work before spending a dirham—rushing the wrong step first always delays opening day.",
            business: "Restaurant Fit-Out Example",
            storyTitle: "Opening a Small Café in 6 Weeks",
            story: {
              problem: "Owner bought tables, chairs, and neon signs before exhaust hood approval and gas piping were even started.",
              move: "Mapped tasks in real order: Municipality & Civil Defense → kitchen hood & plumbing → flooring → carpentry counter → furniture.",
              result: "Opened on launch day with zero wasted storage fees and kitchens already tested a full week early."
            },
            concepts: [
              { term: "List Everything First", desc: "Before hiring a contractor, write every task—from Wi-Fi and menu boards to grease traps and signage." },
              { term: "Spot the Blocker", desc: "A delayed exhaust hood stops the whole restaurant opening, even if the paint and lights look amazing." },
              { term: "Work Side-by-Side Safely", desc: "While the carpenter builds the reception counter off-site, the electrician can wire the dining room." },
              { term: "Lock One Opening Date", desc: "Agree on a real calendar with weekly targets so suppliers don't keep pushing delivery to 'next week'." }
            ],
            tip: "Same rule for a shop or villa decor job: never book painters or furniture delivery until dusty carpentry and AC ducts are finished."
          },
          cost: {
            domain: "Real Example · Carpentry & Interior Decor",
            title: "Cost & Budget",
            rule: "Don't trust what you already paid—always check what is actually built and installed for that money.",
            business: "Carpentry & Interior Decor Example",
            storyTitle: "Villa Kitchen & Majlis Joinery",
            story: {
              problem: "Client paid 70% of the budget up front, but only half the cabinets were cut—and 'quick verbal upgrades' kept piling up.",
              move: "Tied every payment to real installed stages (frames → shutters → countertop → handover) and priced every extra change in writing first.",
              result: "Finished the full kitchen and majlis on budget with a small safety buffer left over for decorative handles and lighting."
            },
            concepts: [
              { term: "Pay by Real Progress", desc: "Release payments when wardrobes or panels actually arrive on site—never only because a week has passed." },
              { term: "Keep a Safety Buffer", desc: "Set aside a small extra allowance for wood veneer price jumps, extra hinges, or hidden wall repairs." },
              { term: "Price Changes Before Saying Yes", desc: "Switching from matte laminate to solid oak mid-job sounds small, but check the extra cost and days first." },
              { term: "Watch Waste Early", desc: "If sheet waste or overtime spikes in week one, fix cutting plans right away before the budget runs dry." }
            ],
            tip: "A simple WhatsApp confirmation—'Extra TV wall LED strip = AED 950, +1 day, approved?'—saves awkward arguments at final billing."
          },
          supervision: {
            domain: "Real Example · Car Wash Business",
            title: "Site Supervision",
            rule: "Projects rarely fail because of bad workers—they stall when nobody owns the next step or flags a problem early.",
            business: "Car Wash Setup & Daily Ops",
            storyTitle: "Building a 3-Bay Car Wash",
            story: {
              problem: "The plumber finished drainage too high, electricians waited for pump specs, and everyone blamed the other team.",
              move: "Named one clear site lead, ran a 10-minute morning huddle, and wrote a shared board of who owns drainage, pumps, shade, and bays.",
              result: "Caught a delayed pressure washer early, rented a temporary unit, and welcomed first paying cars right on schedule."
            },
            concepts: [
              { term: "One Clear Owner", desc: "Every task needs one person responsible—when 'everyone' is in charge of ordering nozzles or soap, nobody does." },
              { term: "Spot Risks Before They Hit", desc: "If a high-pressure pump takes 2 weeks to ship, order it early instead of discovering the gap on tiling day." },
              { term: "Fix Live Issues Fast", desc: "A leaking hose or broken floor drain needs a named fixer and a deadline today—not next month's meeting." },
              { term: "Short Daily Check-Ins", desc: "Five minutes each morning prevents hours of confusion, wasted trips, and angry calls between contractors." }
            ],
            tip: "Whether it's a car wash bay or an interior fit-out, put one WhatsApp photo update every evening so everyone sees real progress."
          },
          quality: {
            domain: "Real Example · Flower Shop",
            title: "Quality & Delivery",
            rule: "Checking quality early always costs less than fixing mistakes, refunding angry customers, or redoing finished work.",
            business: "Flower Shop & Delivery Example",
            storyTitle: "Launching a Boutique Flower Shop",
            story: {
              problem: "During Valentine's rush, drivers delivered wilted bouquets with wrong gift cards—forcing costly replacements and bad reviews.",
              move: "Added a 3-step bench check before sealing any box: cooler temp check, stem freshness + water tube, and photo match of the card message.",
              result: "Zero spoiled deliveries during peak weekend, smoother driver routes, and repeat corporate orders from nearby offices."
            },
            concepts: [
              { term: "Check Before It Leaves", desc: "Verify flowers, cabinet doors, or painted walls right as each batch finishes—not after the client complains." },
              { term: "Fix Repeat Mistakes", desc: "If the same ribbon tears or the same hinge squeaks every week, swap the supplier instead of patching it daily." },
              { term: "Write Down 'Finished'", desc: "Agree upfront on exact flower counts, paint shade, or wood polish so delivery day has zero surprises." },
              { term: "Learn After Every Rush", desc: "Spend 10 minutes after every big event or handover writing what worked well so next time runs even smoother." }
            ],
            tip: "Keep a simple 5-point handover photo checklist—whether delivering wedding bouquets or handing over a newly fitted shop."
          }
        }
      },
      modal_pm: {
        headerTitle: "Request Project Management Consultancy",
        headerSubtitle: "Tell us briefly about your project. Our PM team will review and reach out directly.",
        fields: [
          { id: "full_name",    type: "text",     required: true,  label: "Full name",           placeholder: "Your name" },
          { id: "phone",        type: "tel",      required: true,  label: "Phone number",        placeholder: "+971 5X XXX XXXX" },
          { id: "email",        type: "email",    required: false, label: "Email address (optional)", placeholder: "name@email.com" },
          { id: "company_name", type: "text",     required: false, label: "Company / client (optional)", placeholder: "Your company name" },
          { id: "location",     type: "text",     required: true,  label: "Project location",    placeholder: "e.g. Abu Dhabi, Dubai" },
          { id: "timeline",     type: "text",     required: false, label: "Target timeline (optional)", placeholder: "e.g. 2 months, Q2" },
          { id: "project_type", type: "select",   required: true,  label: "Project type",
            options: [
              { v: "fitout",       label: "Fit-out / Renovation" },
              { v: "construction", label: "Construction / Site" },
              { v: "joinery",      label: "Joinery / Carpentry" },
              { v: "commercial",   label: "Commercial / Office Setup" },
              { v: "other",        label: "Other" }
            ]
          },
          { id: "pm_focus",     type: "select",   required: false, label: "Service needed (optional)",
            options: [
              { v: "planning",    label: "Planning & Schedule" },
              { v: "cost",        label: "Cost & Budget Analysis" },
              { v: "supervision", label: "Site Supervision" },
              { v: "quality",     label: "Quality & Delivery" },
              { v: "full_pm",     label: "Full Project Management" }
            ]
          },
          { id: "request",      type: "textarea", required: true,  label: "Project scope",       placeholder: "Share a few lines about your project and how we can help", minLen: 10, full: true }
        ],
        buttons: { submit: "Send PM request", cancel: "Cancel", close: "Close" },
        errors: {
          full_name: "Please enter your name",
          phone: "Please enter a valid UAE phone number",
          email: "Please enter a valid email address",
          location: "Please enter your project location",
          project_type: "Please choose a project type",
          request: "Please add a brief project description"
        },
        statusSending: "Sending…",
        statusFail: "Something went wrong. Please try again.",
        success: { title: "Thank you.", text: "We’ve received your PM consultancy request and will contact you shortly." }
      },

      // Popup: Other Service (Consult)
      modal_consult: {
        headerTitle: "Tell us briefly how we can help you",
        headerSubtitle: "This will take less than a minute. We’ll review your request and contact you personally.",
        fields: [
          { id: "full_name", type: "text",     required: true,  label: "Full name",       placeholder: "Your name" },
          { id: "phone",     type: "tel",      required: true,  label: "Phone number",    placeholder: "+971 5X XXX XXXX" },
          { id: "email",     type: "email",    required: true,  label: "Email address",   placeholder: "name@email.com" },
          { id: "location",  type: "text",     required: true,  label: "Location",        placeholder: "City, Country (e.g. Abu Dhabi, UAE)" },
          { id: "request",   type: "textarea", required: true,  label: "Brief request",   placeholder: "Tell us in a few lines what you need help with", minLen: 10, full: true }
        ],
        buttons: { submit: "Send request", cancel: "Cancel", close: "Close" },
        errors: {
          full_name: "Please enter your name",
          phone: "Please enter a valid UAE phone number",
          email: "Please enter a valid email address",
          location: "Please tell us where you’re located",
          request: "Please add a short description of your request"
        },
        statusSending: "Sending…",
        statusFail: "Something went wrong. Please try again.",
        success: { title: "Thank you.", text: "We’ve received your request and will contact you shortly." }
      },

      // Popup: Hiring Service (Business Owner)
      modal_hire: {
        headerTitle: "Tell us briefly who you want to hire",
        headerSubtitle: "This will take less than a minute. We’ll review your request and contact you personally.",
        fields: [
          { id: "full_name",     type: "text",     required: true,  label: "Your name",            placeholder: "Full name" },
          { id: "phone",         type: "tel",      required: true,  label: "Phone number",         placeholder: "+971 5X XXX XXXX" },
          { id: "email",         type: "email",    required: false, label: "Email address (optional)", placeholder: "name@email.com" },
          { id: "company_name",  type: "text",     required: true,  label: "Company / business name", placeholder: "Your company name", full: true },
          { id: "location",      type: "text",     required: true,  label: "Company location",      placeholder: "City, Country (e.g. Abu Dhabi, UAE)" },
          { id: "positions",     type: "text",     required: true,  label: "Position(s) needed",   placeholder: "e.g. Carpenter, Admin, Cashier", full: true },
          { id: "headcount",     type: "text",     required: false, label: "How many people? (optional)", placeholder: "e.g. 1, 2, 5" },
          { id: "interview_method", type: "select", required: false, label: "Interview method (optional)", full: true,
            options: [
              { v: "face", label: "Face-to-face" },
              { v: "online", label: "Online" },
              { v: "direct", label: "No interview / direct hire" }
            ]
          },
          { id: "interview_location", type: "select", required: false, label: "Preferred interview location (optional)", full: true,
            options: [
              { v: "company_office", label: "Company office" },
              { v: "project_site",   label: "Project / site location" },
              { v: "rehaf_office",   label: "REHAF office" },
              { v: "online",         label: "Online" },
              { v: "other",          label: "Other (we will confirm)" }
            ]
          },
          { id: "notes", type: "textarea", required: false, label: "Notes (optional)", placeholder: "Anything important we should know?", minLen: 0, full: true }
        ],
        buttons: { submit: "Send request", cancel: "Cancel", close: "Close" },
        errors: {
          full_name: "Please enter your name",
          phone: "Please enter a valid UAE phone number",
          email: "Please enter a valid email address",
          company_name: "Please enter your company/business name",
          location: "Please tell us where your company is located",
          positions: "Please tell us the position(s) needed"
        },
        statusSending: "Sending…",
        statusFail: "Something went wrong. Please try again.",
        success: { title: "Thank you.", text: "We’ve received your hiring request and will contact you shortly." }
      },

      // Popup: Apply for a Job (Applicant)
      modal_apply: {
        headerTitle: "Apply for a Job",
        headerSubtitle: "This will take less than a minute. Please enter your details and upload your CV (PDF).",
        fields: [
          { id: "full_name",   type: "text",   required: true,  label: "Full name",       placeholder: "Your full name" },
          { id: "phone",       type: "tel",    required: true,  label: "Phone number",    placeholder: "+971 5X XXX XXXX" },
          { id: "email",       type: "email",  required: true,  label: "Email address",   placeholder: "name@email.com" },
          { id: "nationality", type: "text",   required: true,  label: "Nationality",     placeholder: "e.g. UAE, India, Pakistan" },
          { id: "location",    type: "text",   required: true,  label: "Current location",placeholder: "City, Country (e.g. Abu Dhabi, UAE)" },
          { id: "position",    type: "text",   required: true,  label: "Position applying for", placeholder: "e.g. Carpenter, Admin, Site Supervisor", full: true },
          { id: "experience",  type: "text",   required: false, label: "Years of experience (optional)", placeholder: "e.g. 2, 5, 10" },
          { id: "cv_pdf",      type: "file",   required: true,  label: "Upload CV (PDF only)", accept: ".pdf,application/pdf", full: true }
        ],
        buttons: { submit: "Submit application", cancel: "Cancel", close: "Close" },
        errors: {
          full_name: "Please enter your name",
          phone: "Please enter a valid UAE phone number",
          email: "Please enter a valid email address",
          nationality: "Please enter your nationality",
          location: "Please enter your current location",
          position: "Please enter the position you are applying for",
          cv_pdf: "Please upload your CV as PDF"
        },
        statusSending: "Sending…",
        statusFail: "Something went wrong. Please try again.",
        success: { title: "Thank you.", text: "Your application was received. We will contact you if shortlisted." }
      }
    },

    ar: {
      welcome: "هلا! أنا REHAF. هدفي أخلي مشروعك أبسط… وشغلك يمشي بسلاسة.",
      consent: [
        "اختَر الخيار الصحيح عشان نقدر نكمّل طلبك.",
        "بالمتابعة أنت توافق إن طلبك ممكن يُعالج بشكل آلي وبشكل آمن لتحسين جودة الخدمة."
      ],
      vacTitle: "الوظائف المتاحة اليوم",
      vacEmpty: "حالياً ما في وظائف متاحة.",
      vacHint: "اضغط على أي وظيفة للتقديم مباشرة.",
      vacApply: "تقديم ←",
      vacOpenLabel: (n) => `${n} متاحة`,
      vacNeededLabel: (n) => `مطلوب ${n}`,
      startHere: "ابدأ من هنا",
      workflowTitle: "كيف تمشي الخدمة",
      workflows: {
        apply_job: {
          tab: "باحث عن عمل",
          modalKey: "modal_apply",
          cta: "التقديم لوظيفة",
          steps: [
            { icon: "role", title: "اختَر الوظيفة", desc: "من القائمة بالأعلى." },
            { icon: "upload", title: "ارفع السيرة", desc: "بيانات سريعة + PDF." },
            { icon: "call", title: "نتصل بك", desc: "مراجعة ورد سريع." }
          ]
        },
        hire_req: {
          tab: "أصحاب الأعمال",
          modalKey: "modal_hire",
          cta: "طلب توظيف",
          steps: [
            { icon: "role", title: "حدد الوظيفة", desc: "الدور، العدد والموقع." },
            { icon: "users", title: "المقابلة", desc: "حضوري أو أونلاين." },
            { icon: "bolt", title: "توظيف سريع", desc: "5 دقائق – 48 ساعة." }
          ]
        },
        consult_req: {
          tab: "استشارات",
          modalKey: "modal_consult",
          cta: "طلب استشارة",
          steps: [
            { icon: "idea", title: "فكرتك", desc: "تأسيس أو دراسة تكاليف." },
            { icon: "plan", title: "خطة واضحة", desc: "مناسبة لسوق أبوظبي." },
            { icon: "call", title: "تواصل مباشر", desc: "نبدأ معك فوراً." }
          ]
        }
      },

      links: {
        apply_job:   { label: "التقديم لوظيفة", badge: "سيرة PDF" },
        hire_req:    { label: "طلب توظيف", badge: "5د – 48س" },
        consult_req: { label: "استشارة أعمال", badge: "أبوظبي" },
        supplies:    { label: "متجر رهف", badge: "تسوق بالدرهم" },
        setup_guide: { label: "تأسيس شركة", badge: "دليل 2026" }
      },
      pm: {
        title: "خدمات إدارة المشاريع",
        badge: "أمثلة واقعية",
        tag: "مثال",
        cta: "اطلب استشارة إدارة مشروع",
        prev: "السابق →",
        next: "← التالي",
        consultBtn: "تحتاج مساعدة؟ اطلب استشارة ←",
        tipLabel: "نصيحة عملية:",
        ruleLabel: "القاعدة البسيطة:",
        storyLabels: { problem: "الخطأ", move: "الحل الذكي", result: "النتيجة" },
        items: [
          { key: "planning",    title: "التخطيط والجدول" },
          { key: "cost",        title: "التكلفة والميزانية" },
          { key: "supervision", title: "إشراف الموقع" },
          { key: "quality",     title: "الجودة والتسليم" }
        ],
        lessons: {
          planning: {
            domain: "مثال واقعي · افتتاح مطعم",
            title: "التخطيط والجدول",
            rule: "رتّب خطوات العمل بالترتيب الصحيح قبل الصرف — الاستعجال بالخطوة الخطأ يؤخر يوم الافتتاح دائماً.",
            business: "مثال تجهيز مطعم أو كافيه",
            storyTitle: "افتتاح كافيه صغير خلال 6 أسابيع",
            story: {
              problem: "اشترى المالك الطاولات والكراسي واللافتات قبل اعتماد موافقة الشفاط أو تمديد الغاز أصلاً.",
              move: "رتّب العمل بشكل واقعي: موافقات البلدية والدفاع المدني ← شفاط المطبخ والسباكة ← الأرضيات ← كاونتر النجارة ← الأثاث.",
              result: "تم الافتتاح في الموعد المحدد بدون رسوم تخزين مهدورة ومع تجربة المطبخ قبل الافتتاح بأسبوع كامل."
            },
            concepts: [
              { term: "اكتب كل شيء من البداية", desc: "قبل الاتفاق مع المقاول، دوّن كل بند — من الواي فاي وقائمة الطعام إلى مصيدة الدهون واللافتة." },
              { term: "انتبه للخطوة التي توقف الكل", desc: "تأخر الشفاط يؤخر افتتاح المطعم بالكامل حتى لو كان الدهان والإنارة جاهزين وممتازين." },
              { term: "اشتغل بالتوازي بذكاء", desc: "أثناء تفصيل كاونتر الاستقبال في الورشة، يمكن للكهربائي إنهاء تمديدات صالة الزبائن." },
              { term: "ثبّت موعد افتتاح واحد", desc: "اعتمد جدولاً أسبوعياً واضحاً حتى لا يؤجل الموردون التسليم إلى 'الأسبوع القادم' باستمرار." }
            ],
            tip: "نفس القاعدة لتشطيب محل أو فيلا: لا تحجز الدهان أو توصيل الأثاث قبل انتهاء أعمال النجارة المغبّرة والتكييف."
          },
          cost: {
            domain: "مثال واقعي · نجارة وديكور داخلي",
            title: "التكلفة والميزانية",
            rule: "لا تعتمد على المبلغ الذي دفعته فقط — قارن دائماً بين ما دُفع وما تم تركيبه فعلياً أمام عينك.",
            business: "مثال نجارة وديكور داخلي",
            storyTitle: "تفصيل مطبخ ومجلس فيلا",
            story: {
              problem: "دفع العميل 70% مقدماً بينما لم يُنفّذ سوى نصف الخزائن — وتراكمت 'التعديلات الشفهية' بدون تسعير.",
              move: "ربط كل دفعة بمرحلة تركيب حقيقية (الهياكل ← الأبواب ← الرخام ← التسليم) وتسعير أي إضافة كتابياً قبل التنفيذ.",
              result: "انتهى المطبخ والمجلس كاملين ضمن الميزانية وبقي احتياطي بسيط للمقابض والإضاءة الديكورية."
            },
            concepts: [
              { term: "ادفع على قدر الإنجاز الفعلي", desc: "لا تصرف دفعة لمجرد مرور أسبوع، بل عند وصول الخزائن أو الألواح وتركيبها في الموقع فعلياً." },
              { term: "احتفظ بمبلغ احتياطي بسيط", desc: "خصص هامشاً صغيراً لأي ارتفاع في سعر الخشب أو المفصلات أو إصلاح غير متوقع في الجدار." },
              { term: "سعّر التعديل قبل الموافقة", desc: "تغيير الواجهة إلى خشب طبيعي في منتصف العمل يبدو بسيطاً، لكن تأكد من فرق السعر والمدة أولاً." },
              { term: "اكتشف الهدر مبكراً", desc: "إذا لاحظت هدر ألواح أو ساعات إضافية زائدة في الأسبوع الأول، عدّل خطة القص فوراً قبل نفاد الميزانية." }
            ],
            tip: "رسالة واتساب بسيطة: 'إضافة إنارة مخفية لجدار التلفاز = 950 درهم ويوم إضافي، موافق؟' تمنع أي خلاف عند الحساب النهائي."
          },
          supervision: {
            domain: "مثال واقعي · مشروع مغسلة سيارات",
            title: "إشراف الموقع",
            rule: "المشاريع لا تتعطل عادةً بسبب ضعف العمال — بل عندما لا يعرف أحد من المسؤول أو يتأخر كشف المشكلة.",
            business: "مثال تأسيس وتشغيل مغسلة سيارات",
            storyTitle: "تجهيز مغسلة سيارات من 3 مسارات",
            story: {
              problem: "السباك رفع مصرف الماء أكثر من اللازم، والكهربائي انتظر مواصفات المضخة، والجميع ألقى اللوم على غيره.",
              move: "تعيين مشرف واحد للموقع، واجتماع صباحي 10 دقائق، ولوحة واضحة تحدد مسؤول الصرف والمضخات والمظلة.",
              result: "تم اكتشاف تأخر مضخة الضغط مبكراً، فاستأجروا بديلاً مؤقتاً وبدأت المغسلة باستقبال السيارات في موعدها."
            },
            concepts: [
              { term: "مسؤول واحد لكل مهمة", desc: "عندما يصبح 'الجميع' مسؤولاً عن طلب الصابون أو الفوهات، لا يطلبها أحد فعلياً." },
              { term: "انتبه للتأخير قبل حدوثه", desc: "إذا كانت مضخة الضغط تحتاج أسبوعين للشحن، اطلبها مبكراً ولا تنتظر يوم تركيب الأرضيات." },
              { term: "عالج الأعطال اليومية فوراً", desc: "تهريب خرطوم أو انسداد مصرف يحتاج شخصاً محدداً وموعد إصلاح اليوم — وليس اجتماع الشهر القادم." },
              { term: "اجتماع سريع كل صباح", desc: "خمس دقائق كل صباح توفر ساعات من اللخبطة والمشاوير المهدورة والمكالمات المتوترة بين الفنيين." }
            ],
            tip: "سواء كان موقع مغسلة سيارات أو مشروع ديكور، اطلب صورة تحديث واحدة كل مساء في مجموعة الواتساب لمتابعة التقدم الحقيقي."
          },
          quality: {
            domain: "مثال واقعي · محل زهور وهدايا",
            title: "الجودة والتسليم",
            rule: "فحص الجودة قبل التسليم دائماً أرخص بكثير من إعادة الطلب أو إرجاع المال أو خسارة عميل غاضب.",
            business: "مثال محل زهور وتوصيل طلبات",
            storyTitle: "إطلاق محل زهور وتوصيل يومي",
            story: {
              problem: "في موسم الذروة خرجت باقات ذابلة وبطاقات إهداء مخلوطة، ما سبب تعويضات مكلفة وتقييمات سلبية.",
              move: "أضاف المحل فحصاً من 3 خطوات قبل إغلاق كل علبة: حرارة البراد، نضارة الورد وأنبوب الماء، ومطابقة البطاقة بصورة.",
              result: "صفر طلبات تالفة في عطلة نهاية الأسبوع المزدحمة وطلبات شركات متكررة من المكاتب القريبة."
            },
            concepts: [
              { term: "افحص قبل الخروج أو التسليم", desc: "تأكد من نضارة الورد أو أبواب الخزائن أو طلاء الجدران فور انتهاء كل جزء قبل أن يلاحظ العميل." },
              { term: "أوقف الخطأ المتكرر من جذره", desc: "إذا كان الشريط يتمزق أو المفصلة تصدر صوتاً كل أسبوع، غيّر المورد بدلاً من الترقيع اليومي." },
              { term: "اتفق على شكل التسليم مكتوباً", desc: "وضّح عدد الورد أو درجة اللون أو لمعة الخشب من البداية حتى لا تظهر مفاجآت يوم التسليم." },
              { term: "دوّن ملاحظاتك بعد كل موسم", desc: "اقضِ 10 دقائق بعد كل مناسبة كبيرة أو تسليم مشروع لتسجيل ما نجح وما يجب تحسينه في المرة القادمة." }
            ],
            tip: "اعتمد قائمة فحص بسيطة من 5 نقاط مع صور — سواء كنت تسلم باقات أعراس أو محل ديكور جاهز للتشغيل."
          }
        }
      },
      modal_pm: {
        headerTitle: "طلب استشارة إدارة مشاريع",
        headerSubtitle: "خبرنا باختصار عن مشروعك وسيتواصل معك فريق إدارة المشاريع مباشرة.",
        fields: [
          { id: "full_name",    type: "text",     required: true,  label: "الاسم الكامل",        placeholder: "اكتب اسمك" },
          { id: "phone",        type: "tel",      required: true,  label: "رقم الهاتف",          placeholder: "+971 5X XXX XXXX" },
          { id: "email",        type: "email",    required: false, label: "البريد الإلكتروني (اختياري)", placeholder: "name@email.com" },
          { id: "company_name", type: "text",     required: false, label: "الشركة / العميل (اختياري)", placeholder: "اسم شركتك" },
          { id: "location",     type: "text",     required: true,  label: "موقع المشروع",        placeholder: "مثال: أبوظبي، دبي" },
          { id: "timeline",     type: "text",     required: false, label: "المدة المتوقعة (اختياري)", placeholder: "مثال: شهرين" },
          { id: "project_type", type: "select",   required: true,  label: "نوع المشروع",
            options: [
              { v: "fitout",       label: "تشطيبات / ديكور وتجديد" },
              { v: "construction", label: "إنشاءات / موقع عمل" },
              { v: "joinery",      label: "نجارة / أعمال خشبية" },
              { v: "commercial",   label: "مشروع تجاري / مكتب" },
              { v: "other",        label: "أخرى" }
            ]
          },
          { id: "pm_focus",     type: "select",   required: false, label: "الخدمة المطلوبة (اختياري)",
            options: [
              { v: "planning",    label: "التخطيط والجدول الزمني" },
              { v: "cost",        label: "تحليل التكلفة والميزانية" },
              { v: "supervision", label: "إشراف الموقع" },
              { v: "quality",     label: "الجودة والتسليم" },
              { v: "full_pm",     label: "إدارة مشروع كاملة" }
            ]
          },
          { id: "request",      type: "textarea", required: true,  label: "نبذة عن المشروع",     placeholder: "اكتب باختصار نطاق المشروع وكيف نقدر نساعدك", minLen: 10, full: true }
        ],
        buttons: { submit: "إرسال طلب الاستشارة", cancel: "إلغاء", close: "إغلاق" },
        errors: {
          full_name: "رجاءً اكتب اسمك",
          phone: "رجاءً اكتب رقم إماراتي صحيح",
          email: "رجاءً اكتب بريد إلكتروني صحيح",
          location: "رجاءً اكتب موقع المشروع",
          project_type: "رجاءً اختر نوع المشروع",
          request: "رجاءً اكتب نبذة مختصرة عن المشروع"
        },
        statusSending: "جارٍ الإرسال…",
        statusFail: "صار خطأ. جرّب مرة ثانية.",
        success: { title: "تم.", text: "استلمنا طلب استشارة إدارة المشروع وبنتواصل معاك قريباً." }
      },

      modal_consult: {
        headerTitle: "خبرنا باختصار كيف نقدر نساعدك",
        headerSubtitle: "ما ياخذ أكثر من دقيقة. بنراجع طلبك ونتواصل معاك بشكل شخصي.",
        fields: [
          { id: "full_name", type: "text",     required: true,  label: "الاسم",            placeholder: "اكتب اسمك" },
          { id: "phone",     type: "tel",      required: true,  label: "رقم الهاتف",       placeholder: "+971 5X XXX XXXX" },
          { id: "email",     type: "email",    required: true,  label: "البريد الإلكتروني", placeholder: "name@email.com" },
          { id: "location",  type: "text",     required: true,  label: "الموقع",           placeholder: "المدينة، الدولة (مثال: أبوظبي، الإمارات)" },
          { id: "request",   type: "textarea", required: true,  label: "طلبك باختصار",     placeholder: "اكتب لنا كم سطر عن اللي تحتاجه", minLen: 10, full: true }
        ],
        buttons: { submit: "إرسال الطلب", cancel: "إلغاء", close: "إغلاق" },
        errors: {
          full_name: "رجاءً اكتب اسمك",
          phone: "رجاءً اكتب رقم إماراتي صحيح",
          email: "رجاءً اكتب بريد إلكتروني صحيح",
          location: "رجاءً اكتب موقعك",
          request: "رجاءً اكتب وصف مختصر لطلبك"
        },
        statusSending: "جارٍ الإرسال…",
        statusFail: "صار خطأ. جرّب مرة ثانية.",
        success: { title: "تم.", text: "استلمنا طلبك وبنتواصل معاك قريباً." }
      },

      modal_hire: {
        headerTitle: "خبرنا باختصار من تبي توظّف",
        headerSubtitle: "ما ياخذ أكثر من دقيقة. بنراجع طلبك ونتواصل معاك بشكل شخصي.",
        fields: [
          { id: "full_name",     type: "text",     required: true,  label: "اسمك",                 placeholder: "الاسم الكامل" },
          { id: "phone",         type: "tel",      required: true,  label: "رقم الهاتف",            placeholder: "+971 5X XXX XXXX" },
          { id: "email",         type: "email",    required: false, label: "البريد الإلكتروني (اختياري)", placeholder: "name@email.com" },
          { id: "company_name",  type: "text",     required: true,  label: "اسم الشركة/النشاط",     placeholder: "اسم شركتك أو نشاطك", full: true },
          { id: "location",      type: "text",     required: true,  label: "موقع الشركة",           placeholder: "المدينة، الدولة (مثال: أبوظبي، الإمارات)" },
          { id: "positions",     type: "text",     required: true,  label: "الوظيفة المطلوبة",       placeholder: "مثال: نجّار، إداري، كاشير", full: true },
          { id: "headcount",     type: "text",     required: false, label: "عدد الأشخاص (اختياري)",  placeholder: "مثال: 1 أو 2 أو 5" },
          { id: "interview_method", type: "select", required: false, label: "طريقة المقابلة (اختياري)", full: true,
            options: [
              { v: "face",   label: "حضوري" },
              { v: "online", label: "أونلاين" },
              { v: "direct", label: "بدون مقابلة / توظيف مباشر" }
            ]
          },
          { id: "interview_location", type: "select", required: false, label: "مكان المقابلة المفضل (اختياري)", full: true,
            options: [
              { v: "company_office", label: "مكتب الشركة" },
              { v: "project_site",   label: "الموقع / موقع العمل" },
              { v: "rehaf_office",   label: "مكتب REHAF" },
              { v: "online",         label: "أونلاين" },
              { v: "other",          label: "شي ثاني (بنأكد معاك)" }
            ]
          },
          { id: "notes", type: "textarea", required: false, label: "ملاحظات (اختياري)", placeholder: "أي شي مهم تبي تضيفه؟", minLen: 0, full: true }
        ],
        buttons: { submit: "إرسال الطلب", cancel: "إلغاء", close: "إغلاق" },
        errors: {
          full_name: "رجاءً اكتب اسمك",
          phone: "رجاءً اكتب رقم إماراتي صحيح",
          email: "رجاءً اكتب بريد إلكتروني صحيح",
          company_name: "رجاءً اكتب اسم الشركة/النشاط",
          location: "رجاءً اكتب موقع الشركة",
          positions: "رجاءً اكتب الوظيفة المطلوبة"
        },
        statusSending: "جارٍ الإرسال…",
        statusFail: "صار خطأ. جرّب مرة ثانية.",
        success: { title: "تم.", text: "استلمنا طلب التوظيف وبنتواصل معاك قريباً." }
      },

      // Applicant popup (Arabic)
      modal_apply: {
        headerTitle: "التقديم على وظيفة",
        headerSubtitle: "ما ياخذ أكثر من دقيقة. اكتب بياناتك وارفع السيرة الذاتية (PDF).",
        fields: [
          { id: "full_name",   type: "text",   required: true,  label: "الاسم الكامل", placeholder: "اكتب اسمك الكامل" },
          { id: "phone",       type: "tel",    required: true,  label: "رقم الهاتف", placeholder: "+971 5X XXX XXXX" },
          { id: "email",       type: "email",  required: true,  label: "البريد الإلكتروني", placeholder: "name@email.com" },
          { id: "nationality", type: "text",   required: true,  label: "الجنسية", placeholder: "مثال: الإمارات" },
          { id: "location",    type: "text",   required: true,  label: "مكان الإقامة الحالي", placeholder: "المدينة، الدولة (مثال: أبوظبي، الإمارات)" },
          { id: "position",    type: "text",   required: true,  label: "الوظيفة المطلوبة", placeholder: "مثال: نجّار، إداري، مشرف", full: true },
          { id: "experience",  type: "text",   required: false, label: "سنوات الخبرة (اختياري)", placeholder: "مثال: 2 أو 5" },
          { id: "cv_pdf",      type: "file",   required: true,  label: "رفع السيرة الذاتية (PDF فقط)", accept: ".pdf,application/pdf", full: true }
        ],
        buttons: { submit: "إرسال الطلب", cancel: "إلغاء", close: "إغلاق" },
        errors: {
          full_name: "رجاءً اكتب اسمك",
          phone: "رجاءً اكتب رقم إماراتي صحيح",
          email: "رجاءً اكتب بريد إلكتروني صحيح",
          nationality: "رجاءً اكتب الجنسية",
          location: "رجاءً اكتب مكان الإقامة",
          position: "رجاءً اكتب الوظيفة المطلوبة",
          cv_pdf: "رجاءً ارفع السيرة الذاتية PDF"
        },
        statusSending: "جارٍ الإرسال…",
        statusFail: "صار خطأ. جرّب مرة ثانية.",
        success: { title: "تم.", text: "استلمنا طلبك. بنتواصل معاك إذا تم اختيارك." }
      }
    }
  }
};



/* =========================================================
   Helpers
   ========================================================= */
const $ = (s) => document.querySelector(s);
const state = {
  lang: localStorage.getItem("rehaf_lang") || "en",
  activeWorkflow: "apply_job"
};
document.documentElement.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");
const DUBAI_TZ = "Asia/Dubai";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function todayFormatted(lang) {
  const now = new Date();
  const opts = { day: "2-digit", month: "2-digit", year: "numeric", timeZone: DUBAI_TZ };
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", opts).format(now);
}

async function loadVacancies() {
  try {
    const res = await fetch("/vacancies.json?v=" + Date.now());
    if (!res.ok) throw 0;
    const data = await res.json();
    CONFIG.vacancies.items = Array.isArray(data.items) ? data.items : [];
  } catch {
    CONFIG.vacancies.items = [];
  }
}

function t(path) {
  const parts = path.split(".");
  let curr = CONFIG.i18n[state.lang];
  for (const k of parts) {
    if (!curr) break;
    curr = curr[k];
  }
  return curr || path;
}

function isValidEmail(email) {
  const v = String(email || "").trim();
  if (!v) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

/** Normalize UAE phone to +9715XXXXXXXX (strict). */
function normalizeUAEPhone(input) {
  let s = String(input || "").trim();
  s = s.replace(/[()\s\-]/g, "");
  if (!s) return { ok: false, e164: "" };
  if (s.startsWith("00971")) s = "+971" + s.slice(5);
  if (s.startsWith("05") && s.length === 10) s = "+971" + s.slice(1);
  if (/^5\d{8}$/.test(s)) s = "+971" + s;
  if (/^9715\d{8}$/.test(s)) s = "+" + s;
  if (s.startsWith("+971")) {
    const rest = s.slice(4);
    const ok = /^5\d{8}$/.test(rest);
    return { ok, e164: ok ? s : "" };
  }
  return { ok: false, e164: "" };
}

function safeHref() {
  try { return window.location.href; } catch { return ""; }
}

function isPdfFile(file) {
  if (!file) return false;
  const nameOk = /\.pdf$/i.test(file.name || "");
  const typeOk = (file.type === "application/pdf") || (file.type === "");
  return nameOk && typeOk;
}

/* =========================================================
   Lead Modal Builder (single modal, 3 modes)
   ========================================================= */
let currentModalKey = null; // "modal_consult" | "modal_hire" | "modal_apply"

function getModalDict(modalKey) {
  return CONFIG.i18n[state.lang][modalKey];
}

function ensureModalExists() {
  if (document.getElementById("rehafLeadModal")) return;
  const modal = document.createElement("div");
  modal.id = "rehafLeadModal";
  modal.className = "rehaf-modal";
  modal.setAttribute("aria-hidden", "true");

  modal.innerHTML = `
    <div class="rehaf-modal__backdrop" data-rehaf-close="1"></div>
    <div class="rehaf-modal__panel" role="dialog" aria-modal="true" aria-label="REHAF Form">
      <div class="rehaf-modal__header">
        <div class="rehaf-modal__brand">
          <div class="rehaf-modal__avatar" aria-hidden="true">
            <img id="rehafModalLogo" src="/assets/logo.webp" alt="REHAF">
          </div>
          <div class="rehaf-modal__headings">
            <div class="rehaf-modal__title" id="rehafModalTitle"></div>
            <div class="rehaf-modal__subtitle" id="rehafModalSubtitle"></div>
          </div>
        </div>
        <button type="button" class="rehaf-modal__close" id="rehafLeadClose" aria-label="Close">✕</button>
      </div>

      <div class="rehaf-modal__body">
        <form class="rehaf-form" id="rehafLeadForm" novalidate>
          <div class="rehaf-grid" id="rehafFields"></div>

          <div class="rehaf-actions">
            <button type="submit" class="rehaf-btn rehaf-btn--primary" id="rehafLeadSubmit"></button>
            <button type="button" class="rehaf-btn rehaf-btn--ghost" id="rehafCancelBtn" data-rehaf-close="1"></button>
            <span class="rehaf-status" id="rehafStatus"></span>
          </div>

          <!-- honeypot -->
          <input class="rehaf-hp" id="rehafHp" name="website" tabindex="-1" autocomplete="off" />
        </form>

        <div class="rehaf-success" id="rehafLeadSuccess" hidden>
          <div class="rehaf-success__title" id="rehafSuccessTitle"></div>
          <div class="rehaf-success__text" id="rehafSuccessText"></div>
          <button type="button" class="rehaf-btn rehaf-btn--primary" id="rehafSuccessClose"></button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function buildFieldHTML(f) {
  const fullClass = f.full ? "rehaf-field--full" : "";
  const id = `rehaf_${f.id}`;
  const errId = `err_${f.id}`;

  if (f.type === "textarea") {
    return `
      <div class="${fullClass}">
        <label class="rehaf-label" for="${id}">${f.label}${f.required ? " *" : ""}</label>
        <textarea class="rehaf-textarea" id="${id}" name="${f.id}" placeholder="${f.placeholder || ""}"></textarea>
        <div class="rehaf-error" id="${errId}"></div>
      </div>
    `;
  }

  if (f.type === "select") {
    const opts = (f.options || []).map(o => `<option value="${o.v}">${o.label}</option>`).join("");
    return `
      <div class="${fullClass}">
        <label class="rehaf-label" for="${id}">${f.label}${f.required ? " *" : ""}</label>
        <select class="rehaf-input" id="${id}" name="${f.id}">
          <option value=""></option>
          ${opts}
        </select>
        <div class="rehaf-error" id="${errId}"></div>
      </div>
    `;
  }

  if (f.type === "file") {
    const accept = f.accept || ".pdf,application/pdf";
    return `
      <div class="${fullClass}">
        <label class="rehaf-label" for="${id}">${f.label}${f.required ? " *" : ""}</label>
        <input class="rehaf-input" id="${id}" name="${f.id}" type="file" accept="${accept}" />
        <div class="rehaf-error" id="${errId}"></div>
      </div>
    `;
  }

  return `
    <div class="${fullClass}">
      <label class="rehaf-label" for="${id}">${f.label}${f.required ? " *" : ""}</label>
      <input class="rehaf-input" id="${id}" name="${f.id}" type="${f.type || "text"}" placeholder="${f.placeholder || ""}" />
      <div class="rehaf-error" id="${errId}"></div>
    </div>
  `;
}

function setErr(fid, msg) {
  const el = document.getElementById(`err_${fid}`);
  if (el) el.textContent = msg || "";
}

function openLeadModal(modalKey, prefill = {}) {
  ensureModalExists();
  currentModalKey = modalKey;

  const modal = document.getElementById("rehafLeadModal");
  const fieldsHost = document.getElementById("rehafFields");
  const form = document.getElementById("rehafLeadForm");
  const success = document.getElementById("rehafLeadSuccess");
  const status = document.getElementById("rehafStatus");

  if (!modal || !fieldsHost || !form) return;

  const dict = getModalDict(modalKey);

  document.getElementById("rehafModalTitle").textContent = dict.headerTitle;
  document.getElementById("rehafModalSubtitle").textContent = dict.headerSubtitle;
  document.getElementById("rehafLeadSubmit").textContent = dict.buttons.submit;
  document.getElementById("rehafCancelBtn").textContent = dict.buttons.cancel;
  document.getElementById("rehafSuccessClose").textContent = dict.buttons.close;
  document.getElementById("rehafSuccessTitle").textContent = dict.success.title;
  document.getElementById("rehafSuccessText").textContent = dict.success.text;

  fieldsHost.innerHTML = dict.fields.map(buildFieldHTML).join("");

  // Optional prefill (e.g. from clicking a vacancy row)
  if (prefill && typeof prefill === "object") {
    Object.entries(prefill).forEach(([fid, val]) => {
      const el = document.getElementById(`rehaf_${fid}`);
      if (el && el.type !== "file" && val != null) {
        el.value = String(val);
      }
    });
  }

  if (status) status.textContent = "";
  if (success) success.hidden = true;
  form.hidden = false;

  const hp = document.getElementById("rehafHp");
  if (hp) hp.value = "";

  dict.fields.forEach(f => setErr(f.id, ""));

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");

  setTimeout(() => {
    const first = dict.fields[0]?.id;
    if (first) document.getElementById(`rehaf_${first}`)?.focus();
  }, 50);

  modal.querySelectorAll("[data-rehaf-close='1']").forEach(el => { el.onclick = closeLeadModal; });
  document.getElementById("rehafLeadClose").onclick = closeLeadModal;

  const onKey = (e) => { if (e.key === "Escape") closeLeadModal(); };
  document.addEventListener("keydown", onKey);
  modal._rehafOnKey = onKey;
}

function closeLeadModal() {
  const modal = document.getElementById("rehafLeadModal");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  if (modal._rehafOnKey) {
    document.removeEventListener("keydown", modal._rehafOnKey);
    modal._rehafOnKey = null;
  }
}

/* =========================================================
   Interactive Visual 3-Step Workflow
   ========================================================= */
const WORKFLOW_ICONS = {
  role:   `<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/>`,
  upload: `<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>`,
  call:   `<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.65 2.62a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.84.31 1.72.53 2.62.65A2 2 0 0 1 22 16.92z"/>`,
  users:  `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
  bolt:   `<path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/>`,
  idea:   `<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2v.3h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/>`,
  plan:   `<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>`
};

const BRIEFCASE_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></svg>`;

const TRADE_ICONS = {
  carpentry: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.7 6.3 1-1a2.1 2.1 0 0 1 3 3l-1 1"/><path d="M13 8 4 17v3h3l9-9"/><path d="m6 15 3 3"/><path d="M15 4 20 9"/></svg>`,
  painter:   `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="13" height="6" rx="1.5"/><path d="M17 6h2a1.5 1.5 0 0 1 1.5 1.5V10a1.5 1.5 0 0 1-1.5 1.5H12v3"/><rect x="10.2" y="14.5" width="3.6" height="6.5" rx="1.5"/></svg>`,
  foreman:   `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15a8 8 0 0 1 16 0"/><path d="M2 15h20v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-2z"/><path d="M10 10V6a2 2 0 0 1 4 0v4"/></svg>`,
  driver:    `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="13" height="10" rx="1.5"/><path d="M15 9h4l3 3v4h-7V9z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>`,
  electric:  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>`,
  default:   BRIEFCASE_SVG
};

function getVacancyIcon(rawTitle) {
  const s = String(rawTitle || "").toLowerCase();
  if (/carpent|wood\s*work|helper|joiner|نجار|نجارة/.test(s) && !/paint|دهان/.test(s)) return TRADE_ICONS.carpentry;
  if (/paint|polish|spray|دهان|صبغ/.test(s)) return TRADE_ICONS.painter;
  if (/foreman|supervisor|site|install|engineer|فورمان|مشرف|تركيب|مهندس/.test(s)) return TRADE_ICONS.foreman;
  if (/driver|delivery|سائق|توصيل/.test(s)) return TRADE_ICONS.driver;
  if (/electr|hvac|ac\b|كهرب|تكييف/.test(s)) return TRADE_ICONS.electric;
  return TRADE_ICONS.default;
}

function toWesternDigits(str) {
  return String(str || "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

function parseVacancyTitle(rawTitle) {
  const normalized = toWesternDigits(rawTitle).trim();
  // Match headcount like "4 person", "4 staff", "٤ اشخاص" (Unicode-safe without \b for Arabic)
  const reWestern = /(?:^|\s)(\d{1,3})\s*(person|people|staff|workers?|pax|اشخاص|أشخاص|عمال|عامل|موظف(?:ين)?)(?=$|\s|[،,.])/i;
  const m = normalized.match(reWestern);
  if (!m) return { cleanTitle: String(rawTitle || "").trim(), count: null };
  const count = Number(m[1]);
  const cleanTitle = String(rawTitle || "")
    .replace(/(?:^|\s)[0-9٠-٩]{1,3}\s*(person|people|staff|workers?|pax|اشخاص|أشخاص|عمال|عامل|موظف(?:ين)?)(?=$|\s|[،,.])/i, "")
    .replace(/[\-–—,\s،]+$/, "")
    .trim();
  return { cleanTitle: cleanTitle || String(rawTitle || "").trim(), count: count > 0 ? count : null };
}

let vacSpotlightTimer = null;
let vacSpotlightDelay = null;
let vacSpotlightIdx = 0;

function stopVacancySpotlight() {
  if (vacSpotlightDelay) {
    clearTimeout(vacSpotlightDelay);
    vacSpotlightDelay = null;
  }
  if (vacSpotlightTimer) {
    clearInterval(vacSpotlightTimer);
    vacSpotlightTimer = null;
  }
}

function startVacancySpotlight() {
  stopVacancySpotlight();
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const card = document.getElementById("vacanciesCard");
  const getItems = () => Array.from(document.querySelectorAll("#vacList .vac-item"));
  if (getItems().length < 2) return;

  if (card && !card._vacHoverBound) {
    card._vacHoverBound = true;
    card._vacPaused = false;
    card.addEventListener("mouseenter", () => {
      card._vacPaused = true;
      getItems().forEach(el => el.classList.remove("is-spotlight"));
    });
    card.addEventListener("mouseleave", () => { card._vacPaused = false; });
    card.addEventListener("focusin", () => {
      card._vacPaused = true;
      getItems().forEach(el => el.classList.remove("is-spotlight"));
    });
    card.addEventListener("focusout", () => { card._vacPaused = false; });
  }

  const tick = () => {
    if (card?._vacPaused) return;
    const items = getItems();
    if (!items.length) return;
    items.forEach((el, i) => el.classList.toggle("is-spotlight", i === vacSpotlightIdx % items.length));
    vacSpotlightIdx = (vacSpotlightIdx + 1) % items.length;
  };

  // Start softly after the entrance animation settles
  vacSpotlightDelay = setTimeout(tick, 900);
  vacSpotlightTimer = setInterval(tick, 2800);
}

function renderWorkflow(animate = false) {
  const dict = CONFIG.i18n[state.lang];
  const wfMap = dict.workflows || {};
  const activeKey = wfMap[state.activeWorkflow] ? state.activeWorkflow : "apply_job";
  state.activeWorkflow = activeKey;
  const wf = wfMap[activeKey];
  if (!wf) return;

  const titleEl = document.getElementById("workflowTitle");
  if (titleEl) titleEl.textContent = dict.workflowTitle || "How it works";

  document.querySelectorAll(".workflow-tab").forEach((btn) => {
    const key = btn.getAttribute("data-workflow");
    const isActive = key === activeKey;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
    if (wfMap[key]?.tab) btn.textContent = wfMap[key].tab;
  });

  const stepsHost = document.getElementById("workflowSteps");
  if (stepsHost) {
    const html = wf.steps.map((s, idx) => `
      <div class="workflow-step" style="--s:${idx}">
        <div class="workflow-step__icon-wrap">
          <span class="workflow-step__badge">${idx + 1}</span>
          <svg viewBox="0 0 24 24" class="workflow-step__svg" aria-hidden="true">${WORKFLOW_ICONS[s.icon] || WORKFLOW_ICONS.role}</svg>
        </div>
        <div class="workflow-step__title">${escapeHtml(s.title)}</div>
        <div class="workflow-step__desc">${escapeHtml(s.desc)}</div>
      </div>
    `).join("");

    stepsHost.innerHTML = html;
    if (animate) {
      // Force reflow so the connector line animation replays on tab switch
      stepsHost.classList.remove("workflow-track");
      void stepsHost.offsetWidth;
      stepsHost.classList.add("workflow-track");
    }
  }

  const ctaText = document.getElementById("workflowCtaText");
  const ctaArrow = document.querySelector(".workflow-cta__arrow");
  if (ctaText) ctaText.textContent = wf.cta;
  if (ctaArrow) ctaArrow.textContent = state.lang === "ar" ? "←" : "→";
}

/* =========================================================
   Render main page
   ========================================================= */
function render() {
  document.documentElement.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");

  $("#year").textContent = new Date().getFullYear();
  $("#welcomeText").textContent = t("welcome");
  window.rehafRenderHeroDialogue?.();

  const consentHost = document.getElementById("consentText");
  if (consentHost) {
    const consentLines = CONFIG.i18n[state.lang].consent || [];
    consentHost.innerHTML =
      `<ul class="list-disc list-inside ${state.lang === "ar" ? "pr-5" : "pl-5"} m-0">
        ${consentLines.map(line => `<li class="text-start">${line}</li>`).join("")}
      </ul>`;
  }

  const ACTION_META = {
    apply_job: {
      tone: "apply",
      chip: "mint",
      modalKey: "modal_apply",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="m9 15 2 2 4-4"/></svg>`
    },
    hire_req: {
      tone: "hire",
      chip: "amber",
      modalKey: "modal_hire",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/></svg>`
    },
    consult_req: {
      tone: "consult",
      chip: "sky",
      modalKey: "modal_consult",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2v.3h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/></svg>`
    },
    supplies: {
      tone: "supplies",
      chip: "teal",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`
    },
    setup_guide: {
      tone: "setup",
      chip: "indigo",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>`
    }
  };

  const arrowChar = state.lang === "ar" ? "←" : "→";
  const wrap = $("#links");
  wrap.innerHTML = "";

  const primaryGrid = document.createElement("div");
  primaryGrid.className = "action-grid-primary";
  const secondaryGrid = document.createElement("div");
  secondaryGrid.className = "action-grid-secondary";

  let pIdx = 0;
  let sIdx = 0;

  CONFIG.links.forEach((l) => {
    const meta = ACTION_META[l.key] || { tone: "default", chip: "teal", svg: BRIEFCASE_SVG };
    const linkDict = CONFIG.i18n[state.lang].links?.[l.key] || {};
    const label = linkDict.label || l.key;
    const badge = linkDict.badge || "";

    // Primary visual action tiles (open lead modals)
    if (meta.modalKey) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `action-tile action-tile--${meta.tone}`;
      btn.style.setProperty("--a", String(pIdx++));
      btn.innerHTML = `
        <span class="action-chip action-chip--${meta.chip}" aria-hidden="true">${meta.svg}</span>
        <span class="action-tile__info flex flex-col items-center gap-1.5">
          <span class="action-tile__title">${escapeHtml(label)}</span>
          ${badge ? `<span class="action-badge">${escapeHtml(badge)}</span>` : ""}
        </span>
        <span class="action-tile__cta">
          <span>${escapeHtml(CONFIG.i18n[state.lang].startHere)}</span>
          <span class="action-tile__arrow" aria-hidden="true">${arrowChar}</span>
        </span>
      `;
      btn.addEventListener("click", () => openLeadModal(meta.modalKey));
      primaryGrid.appendChild(btn);
      return;
    }

    // Secondary slim visual cards (Supplies & Company Setup Guide)
    const a = document.createElement("a");
    a.href = l.url || "#";
    a.target = l.url && l.url.startsWith("http") ? "_blank" : "";
    a.className = `action-slim action-slim--${meta.tone}`;
    a.style.setProperty("--a", String(sIdx++));
    a.innerHTML = `
      <span class="action-chip action-chip--${meta.chip}" aria-hidden="true">${meta.svg}</span>
      <span class="action-slim__body">
        <span class="action-slim__title">${escapeHtml(label)}</span>
        ${badge ? `<span class="action-badge">${escapeHtml(badge)}</span>` : ""}
      </span>
      <span class="action-slim__arrow" aria-hidden="true">${arrowChar}</span>
    `;
    if (l.soon) {
      a.classList.add("disabled");
      a.removeAttribute("href");
      a.removeAttribute("target");
    }
    secondaryGrid.appendChild(a);
  });

  if (primaryGrid.children.length) wrap.appendChild(primaryGrid);
  /* REHAF Store & Company Setup now live inside the white hero (and footer) */


  // Project Management Services section (PMP Quick Lessons)
  const pmDict = CONFIG.i18n[state.lang].pm;
  if (pmDict) {
    const pmTitle = document.getElementById("pmTitle");
    const pmBadge = document.getElementById("pmBadge");
    const pmCtaText = document.getElementById("pmCtaText");
    const pmArrow = document.querySelector(".pm-cta__arrow");
    if (pmTitle) pmTitle.textContent = pmDict.title;
    if (pmBadge) pmBadge.textContent = pmDict.badge;
    if (pmCtaText) pmCtaText.textContent = pmDict.cta;
    if (pmArrow) pmArrow.textContent = state.lang === "ar" ? "←" : "→";
    pmDict.items.forEach((item) => {
      const tile = document.querySelector(`.pm-tile[data-pm-lesson="${item.key}"]`);
      const titleEl = tile?.querySelector(".pm-tile__title");
      const tagEl = tile?.querySelector(".pm-tile__tag");
      if (titleEl) titleEl.textContent = item.title;
      if (tagEl) tagEl.textContent = pmDict.tag;
    });
    if (activePmLesson) {
      renderPmLesson(activePmLesson);
    }
  }

  // Interactive workflow card
  renderWorkflow(false);

  // Vacancies
  $("#vacTitle").textContent = t("vacTitle");
  $("#todayDate").textContent = todayFormatted(state.lang);

  const vacCountBadge = document.getElementById("vacCountBadge");
  const vacHint = document.getElementById("vacHint");
  const list = $("#vacList");
  const empty = $("#vacEmpty");
  list.innerHTML = "";

  const vacItems = CONFIG.vacancies.items || [];
  if (vacItems.length) {
    empty.textContent = "";
    if (vacCountBadge) {
      vacCountBadge.hidden = false;
      vacCountBadge.textContent = CONFIG.i18n[state.lang].vacOpenLabel(vacItems.length);
    }
    if (vacHint) {
      vacHint.hidden = false;
      vacHint.textContent = t("vacHint");
    }
    vacItems.forEach((v, idx) => {
      const rawTitle = state.lang === "ar" ? (v.title_ar || v.title_en) : (v.title_en || v.title_ar);
      const { cleanTitle, count } = parseVacancyTitle(rawTitle);
      const iconSvg = getVacancyIcon(`${v.title_en || ""} ${v.title_ar || ""}`);
      const meta = state.lang === "ar" ? (v.meta_ar || "") : (v.meta_en || "");
      const countPill = count
        ? `<span class="vac-item__pill">👥 ${escapeHtml(CONFIG.i18n[state.lang].vacNeededLabel(count))}</span>`
        : "";
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vac-item";
      btn.style.setProperty("--i", String(idx));
      btn.innerHTML = `
        <span class="vac-item__icon" aria-hidden="true">${iconSvg}</span>
        <span class="vac-item__body">
          <span class="vac-item__title">${escapeHtml(cleanTitle)}</span>
          ${(countPill || meta) ? `<span class="vac-item__tags">${countPill}${meta ? `<span class="vac-item__meta">${escapeHtml(meta)}</span>` : ""}</span>` : ""}
        </span>
        <span class="vac-item__action">${escapeHtml(t("vacApply"))}</span>
      `;
      btn.addEventListener("click", () => {
        openLeadModal("modal_apply", { position: rawTitle });
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
    startVacancySpotlight();
  } else {
    stopVacancySpotlight();
    if (vacCountBadge) vacCountBadge.hidden = true;
    if (vacHint) vacHint.hidden = true;
    empty.textContent = t("vacEmpty");
  }

  // If modal is open, update its language live
  const modal = document.getElementById("rehafLeadModal");
  if (modal && modal.classList.contains("is-open") && currentModalKey) {
    const wasOpen = currentModalKey;
    closeLeadModal();
    openLeadModal(wasOpen);
  }
}

/* =========================================================
   PMP Quick Lesson Modal
   ========================================================= */
let activePmLesson = null;
const PM_LESSON_KEYS = ["planning", "cost", "supervision", "quality"];
const PM_BIZ_ICONS = {
  // Restaurant Opening
  planning: `<img src="/assets/ASSE/mascots/integrations.webp" alt="" class="pm-lesson-mascot pm-lesson-mascot--planning" loading="lazy" />`,
  // Carpentry & Interior Decor
  cost: `<img src="/assets/ASSE/mascots/accounting.webp" alt="" class="pm-lesson-mascot" loading="lazy" />`,
  // Car Wash Business
  supervision: `<img src="/assets/ASSE/mascots/management.webp" alt="" class="pm-lesson-mascot pm-lesson-mascot--supervision" loading="lazy" />`,
  // Flower Shop
  quality: `<img src="/assets/ASSE/mascots/support.webp" alt="" class="pm-lesson-mascot" loading="lazy" />`
};

function renderPmLesson(key) {
  const pmDict = CONFIG.i18n[state.lang]?.pm;
  const lesson = pmDict?.lessons?.[key];
  if (!pmDict || !lesson) return;

  const iconEl = document.getElementById("pmLessonIcon");
  const domainEl = document.getElementById("pmLessonDomain");
  const titleEl = document.getElementById("pmLessonTitle");
  const tabsEl = document.getElementById("pmLessonTabs");
  const bodyEl = document.getElementById("pmLessonBody");
  const prevBtn = document.getElementById("pmLessonPrev");
  const nextBtn = document.getElementById("pmLessonNext");
  const consultBtn = document.getElementById("pmLessonConsultBtn");

  if (iconEl) iconEl.innerHTML = PM_BIZ_ICONS[key] || "";
  if (domainEl) domainEl.textContent = lesson.domain;
  if (titleEl) titleEl.textContent = lesson.title;
  if (prevBtn) prevBtn.textContent = pmDict.prev;
  if (nextBtn) nextBtn.textContent = pmDict.next;
  if (consultBtn) consultBtn.textContent = pmDict.consultBtn;

  if (tabsEl) {
    tabsEl.innerHTML = "";
    pmDict.items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pm-lesson-tab" + (item.key === key ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", item.key === key ? "true" : "false");
      btn.textContent = item.title;
      btn.addEventListener("click", () => {
        activePmLesson = item.key;
        renderPmLesson(item.key);
      });
      tabsEl.appendChild(btn);
    });
  }

  if (bodyEl) {
    const labels = pmDict.storyLabels || { problem: "Mistake", move: "Smart Move", result: "Result" };
    const story = lesson.story || {};
    const conceptsHtml = (lesson.concepts || []).map((c, idx) => `
      <div class="pm-concept-card">
        <div class="pm-concept-card__head">
          <span class="pm-concept-card__num">${idx + 1}</span>
          <span class="pm-concept-card__term">${escapeHtml(c.term)}</span>
        </div>
        <p class="pm-concept-card__desc">${escapeHtml(c.desc)}</p>
      </div>
    `).join("");

    bodyEl.classList.remove("is-switching");
    bodyEl.innerHTML = `
      <div class="pm-lesson-rule">
        <strong>${escapeHtml(pmDict.ruleLabel)}</strong> ${escapeHtml(lesson.rule)}
      </div>
      <div class="pm-story-card">
        <div class="pm-story-card__head">
          <span class="pm-story-card__biz">${escapeHtml(lesson.business || "")}</span>
          <span class="pm-story-card__title">${escapeHtml(lesson.storyTitle || "")}</span>
        </div>
        <div class="pm-story-steps">
          <div class="pm-story-step pm-story-step--problem">
            <span class="pm-story-step__label"><span class="pm-story-step__dot" aria-hidden="true"></span>${escapeHtml(labels.problem)}</span>
            <p class="pm-story-step__text">${escapeHtml(story.problem || "")}</p>
          </div>
          <div class="pm-story-step pm-story-step--move">
            <span class="pm-story-step__label"><span class="pm-story-step__dot" aria-hidden="true"></span>${escapeHtml(labels.move)}</span>
            <p class="pm-story-step__text">${escapeHtml(story.move || "")}</p>
          </div>
          <div class="pm-story-step pm-story-step--result">
            <span class="pm-story-step__label"><span class="pm-story-step__dot" aria-hidden="true"></span>${escapeHtml(labels.result)}</span>
            <p class="pm-story-step__text">${escapeHtml(story.result || "")}</p>
          </div>
        </div>
      </div>
      <div class="pm-concepts-grid">${conceptsHtml}</div>
      <div class="pm-lesson-tip">
        <span class="pm-lesson-tip__label">${escapeHtml(pmDict.tipLabel)}</span>
        <span>${escapeHtml(lesson.tip)}</span>
      </div>
    `;
    void bodyEl.offsetWidth;
    bodyEl.classList.add("is-switching");
    bodyEl.scrollTop = 0;
  }
}

function openPmLesson(key) {
  const modal = document.getElementById("pmLessonModal");
  if (!modal) return;
  const target = PM_LESSON_KEYS.includes(key) ? key : "planning";
  activePmLesson = target;
  renderPmLesson(target);
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.documentElement.classList.add("modal-open");
  document.getElementById("pmLessonClose")?.focus?.();
}

function closePmLesson() {
  const modal = document.getElementById("pmLessonModal");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  activePmLesson = null;
  const leadOpen = document.getElementById("rehafLeadModal")?.classList.contains("is-open");
  if (!leadOpen) document.documentElement.classList.remove("modal-open");
}

function stepPmLesson(delta) {
  if (!activePmLesson) return;
  const idx = PM_LESSON_KEYS.indexOf(activePmLesson);
  const nextIdx = (idx + delta + PM_LESSON_KEYS.length) % PM_LESSON_KEYS.length;
  activePmLesson = PM_LESSON_KEYS[nextIdx];
  renderPmLesson(activePmLesson);
}

/* =========================================================
   Boot + toggle + submit
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  // Video mascot fallback to static webp if playback/source fails
  const mascotVideo = document.getElementById("heroMascotVideo");
  const mascotFallback = document.getElementById("heroMascotFallback");
  const showMascotFallback = () => {
    if (mascotVideo) mascotVideo.hidden = true;
    if (mascotFallback) mascotFallback.hidden = false;
  };
  if (mascotVideo) {
    mascotVideo.addEventListener("error", showMascotFallback);
    mascotVideo.querySelector("source")?.addEventListener("error", showMascotFallback);
    const playPromise = mascotVideo.play?.();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => { /* Autoplay blocked; poster stays visible */ });
    }
  }

  // Friendly two-step hero greeting ("Welcome to my website!" -> "I am REHAF.")
  const heroDialogueBtn = document.getElementById("heroDialogue");
  const heroDialogueMain = document.getElementById("heroDialogueMain");
  const heroDialogueSub = document.getElementById("heroDialogueSub");
  const heroScrollText = document.getElementById("heroScrollText");
  const HERO_DIALOGUE = {
    en: {
      explore: "Explore",
      steps: [
        { main: "Welcome to my website!", sub: "So glad you’re here." },
        { main: "I am REHAF.", sub: "Here to help with jobs, setup & supplies." }
      ],
      reduced: { main: "Welcome to my website! I am REHAF.", sub: "Here to help with jobs, setup & supplies." }
    },
    ar: {
      explore: "استكشف",
      steps: [
        { main: "أهلاً بك في موقعي!", sub: "سعداء جداً بزيارتك." },
        { main: "أنا رَهَف.", sub: "هنا لمساعدتك في الوظائف والتأسيس والتوريدات." }
      ],
      reduced: { main: "أهلاً بك في موقعي! أنا رَهَف.", sub: "هنا لمساعدتك في الوظائف والتأسيس والتوريدات." }
    }
  };
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  let heroStep = 0;
  let heroTimer = null;
  let heroSwapTimeout = null;

  const paintHeroDialogue = (animate = false) => {
    const langKey = state.lang === "ar" ? "ar" : "en";
    const langDict = HERO_DIALOGUE[langKey];
    if (heroScrollText) heroScrollText.textContent = langDict.explore;

    const storeLabel = CONFIG.i18n[langKey]?.links?.supplies?.label || "REHAF Store";
    const setupLabel = CONFIG.i18n[langKey]?.links?.setup_guide?.label || "Company Setup";
    const heroStoreEl = document.getElementById("heroStoreLabel");
    const heroSetupEl = document.getElementById("heroSetupLabel");
    const footerStoreEl = document.getElementById("footerStoreLink");
    const footerSetupEl = document.getElementById("footerSetupLink");
    if (heroStoreEl) heroStoreEl.textContent = storeLabel;
    if (heroSetupEl) heroSetupEl.textContent = setupLabel;
    if (footerStoreEl) footerStoreEl.textContent = storeLabel;
    if (footerSetupEl) footerSetupEl.textContent = setupLabel;

    if (!heroDialogueMain || !heroDialogueSub || !heroDialogueBtn) return;

    const copy = reducedMotion ? langDict.reduced : langDict.steps[heroStep % langDict.steps.length];
    if (!animate || reducedMotion) {
      heroDialogueMain.textContent = copy.main;
      heroDialogueSub.textContent = copy.sub;
      heroDialogueBtn.classList.remove("is-swapping");
      return;
    }

    heroDialogueBtn.classList.add("is-swapping");
    clearTimeout(heroSwapTimeout);
    heroSwapTimeout = setTimeout(() => {
      heroDialogueMain.textContent = copy.main;
      heroDialogueSub.textContent = copy.sub;
      heroDialogueBtn.classList.remove("is-swapping");
    }, 180);
  };

  const scheduleHeroLoop = () => {
    clearTimeout(heroTimer);
    if (reducedMotion || !heroDialogueBtn) return;
    const delay = heroStep === 0 ? 3000 : 4200;
    heroTimer = setTimeout(() => {
      if (document.hidden) {
        scheduleHeroLoop();
        return;
      }
      heroStep = (heroStep + 1) % 2;
      paintHeroDialogue(true);
      scheduleHeroLoop();
    }, delay);
  };

  window.rehafRenderHeroDialogue = () => {
    paintHeroDialogue(false);
  };

  if (heroDialogueBtn) {
    paintHeroDialogue(false);
    scheduleHeroLoop();
    heroDialogueBtn.addEventListener("click", () => {
      heroStep = (heroStep + 1) % 2;
      paintHeroDialogue(true);
      scheduleHeroLoop();
    });
  }

  // One-time fade-in on load + smooth scroll fade-out / fade-in for hero Store & Setup buttons
  const heroQuickLinks = document.getElementById("heroQuickLinks");
  const heroHeader = document.querySelector("header.hero-full");
  if (heroQuickLinks) {
    if (reducedMotion) {
      heroQuickLinks.classList.add("is-entered");
    } else {
      setTimeout(() => {
        heroQuickLinks.classList.add("is-entered");
      }, 180);
      if (heroHeader) {
        let scrollTicking = false;
        const updateHeroQuickVisibility = () => {
          scrollTicking = false;
          const rect = heroHeader.getBoundingClientRect();
          // Fade out once user scrolls past ~45% of the hero; fade right back in on scroll up
          const hideThreshold = rect.height * 0.55;
          heroQuickLinks.classList.toggle("is-scroll-hidden", rect.bottom < hideThreshold);
        };
        window.addEventListener("scroll", () => {
          if (!scrollTicking) {
            scrollTicking = true;
            window.requestAnimationFrame(updateHeroQuickVisibility);
          }
        }, { passive: true });
        updateHeroQuickVisibility();
      }
    }
  }

  // Interactive workflow tabs & CTA
  document.querySelectorAll(".workflow-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-workflow");
      if (!key || key === state.activeWorkflow) return;
      state.activeWorkflow = key;
      renderWorkflow(true);
    });
  });

  document.getElementById("workflowCta")?.addEventListener("click", () => {
    const wf = CONFIG.i18n[state.lang]?.workflows?.[state.activeWorkflow];
    if (wf?.modalKey) openLeadModal(wf.modalKey);
  });

  // Project Management Services: tiles open PMP Quick Lessons; single button opens request form
  document.querySelectorAll(".pm-tile[data-pm-lesson]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-pm-lesson") || "planning";
      openPmLesson(key);
    });
  });

  document.getElementById("pmLessonModal")?.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-lesson='1']")) closePmLesson();
  });

  document.getElementById("pmLessonPrev")?.addEventListener("click", () => {
    stepPmLesson(-1);
  });

  document.getElementById("pmLessonNext")?.addEventListener("click", () => {
    stepPmLesson(1);
  });

  document.getElementById("pmLessonConsultBtn")?.addEventListener("click", () => {
    const focus = activePmLesson || "full_pm";
    closePmLesson();
    openLeadModal("modal_pm", { pm_focus: focus });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activePmLesson) closePmLesson();
  });

  document.getElementById("pmCtaBtn")?.addEventListener("click", () => {
    openLeadModal("modal_pm");
  });

  loadVacancies().then(render);

  // Language toggle
  $("#langToggle").addEventListener("click", () => {
    state.lang = (state.lang === "en") ? "ar" : "en";
    localStorage.setItem("rehaf_lang", state.lang);
    render();
    const main = document.querySelector("main");
    if (main) {
      main.classList.remove("lang-swap");
      void main.offsetWidth;
      main.classList.add("lang-swap");
    }
    window.rehafFaqRender?.();
    window.rehafSudokuRender?.();
  });

  // Submit handler (single handler for all modal types)
  document.addEventListener("submit", async (e) => {
    const form = e.target;
    if (!form || form.id !== "rehafLeadForm") return;

    e.preventDefault();
    if (!currentModalKey) return;

    const dict = getModalDict(currentModalKey);

    // Honeypot
    const hp = String(document.getElementById("rehafHp")?.value || "").trim();
    if (hp) return;

    // Collect values (text/select/textarea)
    const values = {};
    dict.fields.forEach(f => {
      const el = document.getElementById(`rehaf_${f.id}`);
      if (!el) return;

      if (f.type === "file") {
        // handled later
        values[f.id] = "";
      } else {
        values[f.id] = String(el.value || "").trim();
      }
      setErr(f.id, "");
    });

    // Validate
    let ok = true;

    // File (if exists in this modal)
    let fileToSend = null;
    let fileFieldId = null;

    for (const f of dict.fields) {
      const el = document.getElementById(`rehaf_${f.id}`);
      const v = (f.type === "file") ? "" : (values[f.id] || "");

      // Required
      if (f.required) {
        if (f.type === "file") {
          const file = el?.files?.[0] || null;
          if (!file) { setErr(f.id, dict.errors[f.id] || "Required"); ok = false; continue; }
          if (!isPdfFile(file)) { setErr(f.id, dict.errors[f.id] || "PDF only"); ok = false; continue; }
          fileToSend = file;
          fileFieldId = f.id;
        } else if (!v) {
          setErr(f.id, dict.errors[f.id] || "Required");
          ok = false;
          continue;
        }
      }

      // Email
      if (f.id === "email" && v) {
        if (!isValidEmail(v)) { setErr(f.id, dict.errors.email); ok = false; }
      }

      // Phone
      if (f.id === "phone") {
        const p = normalizeUAEPhone(v);
        if (!p.ok) { setErr(f.id, dict.errors.phone); ok = false; }
        else values.phone_e164 = p.e164;
      }

      // Textarea minLen
      if (f.type === "textarea" && v && (f.minLen || 0) > 0) {
        if (v.length < f.minLen) { setErr(f.id, dict.errors[f.id] || "Too short"); ok = false; }
      }
    }

    if (!ok) return;

    // Decide service_key
    const service_key =
      (currentModalKey === "modal_hire") ? "hire_req" :
      (currentModalKey === "modal_consult") ? "consult_req" :
      (currentModalKey === "modal_pm") ? "pm_req" :
      "apply_job";

    // Build payload
    const basePayload = {
      service_key,
      lang: state.lang,
      submitted_at: new Date().toISOString(),
      page: safeHref(),
      ...values
    };

    const status = document.getElementById("rehafStatus");
    const success = document.getElementById("rehafLeadSuccess");
    const leadForm = document.getElementById("rehafLeadForm");

    try {
      if (status) status.textContent = dict.statusSending;

      let res;
      if (fileToSend) {
        const fd = new FormData();
        Object.entries(basePayload).forEach(([k, v]) => fd.append(k, v ?? ""));
        fd.append(fileFieldId || "cv_pdf", fileToSend, fileToSend.name || "cv.pdf");
        res = await fetch(SUBMIT_ENDPOINT, { method: "POST", body: fd });
      } else {
        res = await fetch(SUBMIT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(basePayload)
        });
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.error === "smtp_not_configured") {
          throw new Error(
            state.lang === "ar"
              ? "تعذر الإرسال التلقائي حالياً. يرجى مراسلتنا مباشرة على info@rehaf.ae"
              : "Online delivery is not connected yet. Please email us directly at info@rehaf.ae."
          );
        }
        throw new Error(dict.statusFail);
      }

      // Success UI
      if (status) status.textContent = "";
      if (leadForm) leadForm.hidden = true;
      if (success) success.hidden = false;
      document.getElementById("rehafSuccessClose").onclick = closeLeadModal;
    } catch (err) {
      if (status) status.textContent = err?.message || dict.statusFail;
    }
  });
});