// src/js/supplies.js
// REHAF Supplies — Bilingual (EN/AR) UAE Hardware, Lighting & Plumbing Storefront
// - Retail (Single Unit) vs B2B Contractor (Carton Pack) pricing with auto 5% UAE VAT
// - Spec filters (Category, Color Temp / Cure Type / Pack)
// - Persistent slide-out cart drawer + delivery estimator
// - Instant Order Dispatch Summary + pre-filled WhatsApp confirmation flow

(() => {
  "use strict";

  // Replace with your live UAE WhatsApp dispatch number (digits only, with country code)
  const DISPATCH_WHATSAPP = "971500000000";
  const VAT_RATE = 0.05;
  const FREE_STANDARD_THRESHOLD = 150;
  const EXPRESS_FEE = 25;
  const STANDARD_FEE = 15;

  // Clean inline SVG illustrations for items 7–10 (no broken image risk)
  const SVG_ILLUSTRATIONS = {
    surface_led: `<svg viewBox="0 0 320 240" class="w-full h-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="18W Round LED Surface Panel">
      <rect width="320" height="240" fill="#F2F4F3"/>
      <ellipse cx="160" cy="176" rx="76" ry="14" fill="#d8dfdc"/>
      <ellipse cx="160" cy="134" rx="76" ry="30" fill="#dfe5e2" stroke="#b9c4c0" stroke-width="2"/>
      <ellipse cx="160" cy="112" rx="76" ry="30" fill="#ffffff" stroke="#c8d1cd" stroke-width="2"/>
      <ellipse cx="160" cy="112" rx="64" ry="23" fill="#f7faf9" stroke="#e4ebe8" stroke-width="1.5"/>
      <line x1="230" y1="70" x2="256" y2="70" stroke="#00453e" stroke-width="2"/>
      <text x="260" y="74" font-family="IBM Plex Mono, monospace" font-size="11" fill="#00453e" font-weight="600">IP44</text>
      <text x="160" y="212" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#425b56">18W · 7" SURFACE MOUNT</text>
    </svg>`,
    acetic_clear: `<svg viewBox="0 0 320 240" class="w-full h-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="General Purpose Acetic Clear Silicone">
      <rect width="320" height="240" fill="#F2F4F3"/>
      <ellipse cx="145" cy="196" rx="48" ry="8" fill="#d8dfdc"/>
      <rect x="118" y="64" width="54" height="128" rx="6" fill="#ffffff" stroke="#b9c4c0" stroke-width="2"/>
      <rect x="118" y="132" width="54" height="14" fill="#0284c7" opacity="0.85"/>
      <rect x="134" y="46" width="22" height="18" rx="2" fill="#e5ece9" stroke="#b9c4c0" stroke-width="1.5"/>
      <polygon points="196,192 216,192 208,92 204,92" fill="#e6f4f9" stroke="#9ac2d6" stroke-width="1.8"/>
      <text x="145" y="114" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#0b1f1c" font-weight="600">CLEAR</text>
      <text x="145" y="170" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#425b56">280 ml</text>
      <text x="160" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#425b56">ACETIC CURE · GLASS</text>
    </svg>`,
    neutral_alu: `<svg viewBox="0 0 320 240" class="w-full h-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Neutral Cure Silicone for Aluminum and Stone">
      <rect width="320" height="240" fill="#F2F4F3"/>
      <ellipse cx="145" cy="196" rx="48" ry="8" fill="#d8dfdc"/>
      <rect x="118" y="64" width="54" height="128" rx="6" fill="#334155" stroke="#1e293b" stroke-width="2"/>
      <rect x="118" y="132" width="54" height="14" fill="#008275"/>
      <rect x="134" y="46" width="22" height="18" rx="2" fill="#475569" stroke="#1e293b" stroke-width="1.5"/>
      <polygon points="196,192 216,192 208,92 204,92" fill="#cbd5e1" stroke="#64748b" stroke-width="1.8"/>
      <text x="145" y="114" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#ffffff" font-weight="600">UV+</text>
      <text x="145" y="170" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#cbd5e1">300 ml</text>
      <text x="160" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#425b56">NEUTRAL CURE · ALUMINUM</text>
    </svg>`,
    caulking_ptfe: `<svg viewBox="0 0 320 240" class="w-full h-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Heavy-Duty Caulking Gun and PTFE Tape Pack">
      <rect width="320" height="240" fill="#F2F4F3"/>
      <rect x="58" y="88" width="142" height="36" rx="4" fill="none" stroke="#00453e" stroke-width="5"/>
      <line x1="200" y1="106" x2="256" y2="106" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
      <path d="M90 124 L76 176 M112 124 L104 166" stroke="#00453e" stroke-width="7" stroke-linecap="round"/>
      <circle cx="222" cy="162" r="24" fill="#ffffff" stroke="#0284c7" stroke-width="6"/>
      <circle cx="222" cy="162" r="10" fill="#e5ece9"/>
      <text x="160" y="216" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#425b56">9" GUN + 10× PTFE ROLLS</text>
    </svg>`,
    pu_foam_fire: `<svg viewBox="0 0 320 240" class="w-full h-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fire-Rated B1 PU Expanding Foam 750ml">
      <rect width="320" height="240" fill="#F2F4F3"/>
      <ellipse cx="148" cy="200" rx="44" ry="8" fill="#d8dfdc"/>
      <rect x="122" y="54" width="52" height="142" rx="6" fill="#be123c" stroke="#881337" stroke-width="2"/>
      <rect x="122" y="88" width="52" height="54" fill="#fff1f2"/>
      <rect x="122" y="142" width="52" height="12" fill="#9f1239"/>
      <rect x="134" y="38" width="28" height="16" rx="3" fill="#1e293b"/>
      <rect x="142" y="30" width="12" height="8" rx="2" fill="#334155"/>
      <path d="M198 188 L198 68 Q198 54 210 54" fill="none" stroke="#f8fafc" stroke-width="6" stroke-linecap="round"/>
      <path d="M198 188 L198 68 Q198 54 210 54" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/>
      <rect x="191" y="182" width="14" height="12" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
      <text x="148" y="112" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#9f1239" font-weight="700">B1</text>
      <text x="148" y="128" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="#881337" font-weight="600">FIRE RATED</text>
      <text x="148" y="176" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#ffe4e6" font-weight="600">750 ml</text>
      <text x="160" y="224" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#425b56">PU FOAM · PINK B1 RATING</text>
    </svg>`,
    electrical_tape_pack: `<svg viewBox="0 0 320 240" class="w-full h-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PVC Electrical Insulation Tape 10-Roll Pack">
      <rect width="320" height="240" fill="#F2F4F3"/>
      <ellipse cx="160" cy="186" rx="92" ry="12" fill="#d8dfdc"/>
      <g transform="translate(86,92)">
        <circle cx="0" cy="48" r="38" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
        <circle cx="0" cy="48" r="18" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      </g>
      <g transform="translate(132,76)">
        <circle cx="0" cy="48" r="38" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
        <circle cx="0" cy="48" r="18" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      </g>
      <g transform="translate(182,84)">
        <circle cx="0" cy="48" r="38" fill="#eab308" stroke="#a16207" stroke-width="2"/>
        <circle cx="0" cy="48" r="18" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      </g>
      <g transform="translate(226,96)">
        <circle cx="0" cy="48" r="38" fill="#0284c7" stroke="#075985" stroke-width="2"/>
        <circle cx="0" cy="48" r="18" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      </g>
      <rect x="116" y="34" width="88" height="22" rx="11" fill="#00453e"/>
      <text x="160" y="49" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#ffffff" font-weight="600">10 ROLL PACK</text>
      <text x="160" y="216" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#425b56">PVC 19mm × 20m · FLAME RET.</text>
    </svg>`,
    poly_rope_coil: `<svg viewBox="0 0 320 240" class="w-full h-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Polypropylene Utility Rope Coil 10mm x 30m">
      <rect width="320" height="240" fill="#F2F4F3"/>
      <ellipse cx="160" cy="186" rx="84" ry="12" fill="#d8dfdc"/>
      <g fill="none" stroke-linecap="round">
        <ellipse cx="160" cy="118" rx="70" ry="52" stroke="#0f766e" stroke-width="14"/>
        <ellipse cx="160" cy="118" rx="70" ry="52" stroke="#14b8a6" stroke-width="4" stroke-dasharray="10 10"/>
        <ellipse cx="160" cy="118" rx="54" ry="38" stroke="#00453e" stroke-width="13"/>
        <ellipse cx="160" cy="118" rx="54" ry="38" stroke="#5eead4" stroke-width="3.5" stroke-dasharray="9 9"/>
        <ellipse cx="160" cy="118" rx="38" ry="26" stroke="#115e59" stroke-width="11"/>
      </g>
      <rect x="206" y="102" width="18" height="32" rx="4" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>
      <rect x="96" y="102" width="18" height="32" rx="4" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>
      <path d="M196 160 Q232 178 260 156" fill="none" stroke="#0f766e" stroke-width="10" stroke-linecap="round"/>
      <path d="M196 160 Q232 178 260 156" fill="none" stroke="#5eead4" stroke-width="3" stroke-dasharray="7 8" stroke-linecap="round"/>
      <text x="160" y="218" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#425b56">10mm × 30m · BRAIDED PP COIL</text>
    </svg>`,
    sds_chisel_set: `<svg viewBox="0 0 320 240" class="w-full h-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SDS-Plus Masonry Drill Bits and Chisel Set 8-Pc">
      <rect width="320" height="240" fill="#F2F4F3"/>
      <ellipse cx="160" cy="192" rx="108" ry="10" fill="#d8dfdc"/>
      <rect x="52" y="44" width="216" height="142" rx="10" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <rect x="64" y="56" width="192" height="118" rx="6" fill="#1e293b"/>
      <rect x="118" y="34" width="84" height="14" rx="4" fill="#00453e"/>
      <g>
        <rect x="82" y="70" width="9" height="92" rx="3" fill="#cbd5e1"/>
        <path d="M82 70 L86.5 60 L91 70 Z" fill="#94a3b8"/>
        <rect x="104" y="74" width="10" height="88" rx="3" fill="#cbd5e1"/>
        <path d="M104 74 L109 62 L114 74 Z" fill="#94a3b8"/>
        <rect x="128" y="78" width="11" height="84" rx="3" fill="#cbd5e1"/>
        <path d="M128 78 L133.5 66 L139 78 Z" fill="#94a3b8"/>
        <rect x="154" y="82" width="12" height="80" rx="3" fill="#cbd5e1"/>
        <path d="M154 82 L160 69 L166 82 Z" fill="#94a3b8"/>
        <rect x="184" y="72" width="12" height="90" rx="2" fill="#e2e8f0"/>
        <polygon points="184,72 196,72 190,58" fill="#64748b"/>
        <rect x="212" y="76" width="12" height="86" rx="2" fill="#e2e8f0"/>
        <polygon points="207,76 229,76 224,62 212,62" fill="#64748b"/>
        <rect x="78" y="138" width="160" height="10" rx="3" fill="#008275"/>
      </g>
      <text x="160" y="218" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#425b56">8-PC SDS-PLUS · BITS &amp; CHISELS</text>
    </svg>`
  };

  const PRODUCTS = [
    {
      id: "led-panel-6w",
      sku: "RHF-L06R",
      category: "lighting",
      specTags: ["3000K", "6500K"],
      variants: [
        { id: "3000K", en: "3000K Warm", ar: "3000K دافئ" },
        { id: "6500K", en: "6500K Daylight", ar: "6500K أبيض نهاري" }
      ],
      image: "/src/assets/images/led_round_panel_1797964401487.jpg",
      name_en: '6W Round LED Panel Light (4" Cutout)',
      name_ar: 'سبوت لايت LED دائري 6 واط (فتحة 4 بوصة)',
      specs_en: 'Slim aluminum bezel · 110mm cutout · External driver · 220–240V',
      specs_ar: 'إطار ألمنيوم نحيف · فتحة 110 ملم · محوّل خارجي · 220–240 فولت',
      retailPrice: 14,
      cartonPrice: 220,
      cartonQty: 20,
      unit_en: "pc",
      unit_ar: "حبة"
    },
    {
      id: "led-downlight-12w",
      sku: "RHF-L12S",
      category: "lighting",
      specTags: ["4000K", "6500K"],
      variants: [
        { id: "4000K", en: "4000K Neutral", ar: "4000K محايد" },
        { id: "6500K", en: "6500K Daylight", ar: "6500K أبيض نهاري" }
      ],
      image: "/src/assets/images/led_square_downlight_1797964402865.jpg",
      name_en: '12W Square LED Downlight (6" Cutout)',
      name_ar: 'داون لايت LED مربع 12 واط (فتحة 6 بوصة)',
      specs_en: 'Frosted anti-glare diffuser · Spring clips · Recessed mount',
      specs_ar: 'عدسة مضادة للتوهج · مشابك تثبيت · تركيب مخفي',
      retailPrice: 24,
      cartonPrice: 380,
      cartonQty: 20,
      unit_en: "pc",
      unit_ar: "حبة"
    },
    {
      id: "led-surface-18w",
      sku: "RHF-L18F",
      category: "lighting",
      specTags: ["3000K", "6500K"],
      variants: [
        { id: "3000K", en: "3000K Warm", ar: "3000K دافئ" },
        { id: "6500K", en: "6500K Daylight", ar: "6500K أبيض نهاري" }
      ],
      svg: SVG_ILLUSTRATIONS.surface_led,
      name_en: '18W Round LED Surface Panel (7", IP44)',
      name_ar: 'بانل LED سطحي دائري 18 واط (7 بوصة، IP44)',
      specs_en: 'Surface mount · Moisture-rated IP44 · Ideal for corridors & bathrooms',
      specs_ar: 'تركيب سطحي · مقاوم للرطوبة IP44 · مناسب للممرات والحمامات',
      retailPrice: 32,
      cartonPrice: 312,
      cartonQty: 12,
      unit_en: "pc",
      unit_ar: "حبة"
    },
    {
      id: "silicone-sanitary",
      sku: "RHF-S280W",
      category: "silicones",
      specTags: ["neutral"],
      image: "/src/assets/images/sanitary_silicone_tube_1797964403433.jpg",
      name_en: "Sanitary Anti-Mold White Silicone 280ml",
      name_ar: "سيليكون صحي أبيض مقاوم للعفن 280 مل",
      specs_en: "Neutral Cure · Anti-fungal · Kitchens, showers & wet areas",
      specs_ar: "معالجة محايدة · مضاد للفطريات · للمطابخ والحمامات والأماكن الرطبة",
      retailPrice: 16,
      cartonPrice: 288,
      cartonQty: 24,
      unit_en: "tube",
      unit_ar: "عبوة"
    },
    {
      id: "silicone-acetic",
      sku: "RHF-S280C",
      category: "silicones",
      specTags: ["acetic"],
      svg: SVG_ILLUSTRATIONS.acetic_clear,
      name_en: "General Purpose Acetic Clear Silicone 280ml",
      name_ar: "سيليكون شفاف عام (أسيتيك) 280 مل",
      specs_en: "Acetic Cure · Fast skinning · Glass, ceramics & indoor glazing",
      specs_ar: "معالجة حمضية (أسيتيك) · جفاف سريع · للزجاج والسيراميك',",
      retailPrice: 11,
      cartonPrice: 192,
      cartonQty: 24,
      unit_en: "tube",
      unit_ar: "عبوة"
    },
    {
      id: "silicone-neutral-alu",
      sku: "RHF-S300N",
      category: "silicones",
      specTags: ["neutral"],
      svg: SVG_ILLUSTRATIONS.neutral_alu,
      name_en: "Neutral Cure Silicone for Aluminum & Stone 300ml",
      name_ar: "سيليكون محايد للألمنيوم والحجر 300 مل",
      specs_en: "Neutral Cure · Non-corrosive · Exterior weatherproof & UV resistant",
      specs_ar: "معالجة محايدة · غير آكل للمعادن · مقاوم للشمس والأجواء الخارجية",
      retailPrice: 19,
      cartonPrice: 360,
      cartonQty: 24,
      unit_en: "tube",
      unit_ar: "عبوة"
    },
    {
      id: "basin-mixer-chrome",
      sku: "RHF-F101",
      category: "faucets",
      specTags: ["brass"],
      image: "/src/assets/images/chrome_basin_mixer_1797964402631.jpg",
      name_en: "Chrome Single-Lever Basin Mixer",
      name_ar: "خلاط مغسلة كروم بذراع واحد",
      specs_en: "Solid brass body · 35mm ceramic cartridge · Braided hoses included",
      specs_ar: "جسم نحاس صلب · قلب سيراميك 35 ملم · يشمل ليات التوصيل",
      retailPrice: 115,
      cartonPrice: 570,
      cartonQty: 6,
      unit_en: "set",
      unit_ar: "طقم"
    },
    {
      id: "shower-riser-70",
      sku: "RHF-F270",
      category: "faucets",
      specTags: ["ss304"],
      image: "/src/assets/images/shower_riser_set_1797964402533.jpg",
      name_en: "Stainless Steel 70cm Shower Riser Set",
      name_ar: "طقم مسطرة دش ستانلس ستيل 70 سم",
      specs_en: "Brushed SS304 rail · 3-function hand shower · 1.5m flexible hose",
      specs_ar: "ستانلس ستيل 304 · سماعة 3 أوضاع · خرطوم مرن 1.5 متر",
      retailPrice: 95,
      cartonPrice: 468,
      cartonQty: 6,
      unit_en: "set",
      unit_ar: "طقم"
    },
    {
      id: "toolkit-100pc",
      sku: "RHF-T100",
      category: "tools",
      specTags: ["kit"],
      image: "/src/assets/images/mechanic_tool_kit_1797964402035.jpg",
      name_en: "100-Piece Mechanic & Maintenance Tool Kit",
      name_ar: "طقم عدة صيانة وميكانيك 100 قطعة",
      specs_en: "Cr-V chrome steel · Ratchet, sockets, pliers & wrenches · Carry case",
      specs_ar: "فولاذ كروم فاناديوم · راتشيت ومفاتيح وبنس · حقيبة حفظ صلبة",
      retailPrice: 185,
      cartonPrice: 620,
      cartonQty: 4,
      unit_en: "kit",
      unit_ar: "طقم"
    },
    {
      id: "caulking-ptfe-pack",
      sku: "RHF-T019",
      category: "tools",
      specTags: ["kit"],
      svg: SVG_ILLUSTRATIONS.caulking_ptfe,
      name_en: '9" Dripless Caulking Gun + 10 PTFE Tape Rolls',
      name_ar: 'مسدس سيليكون 9 بوصة + 10 لفات تفلون',
      specs_en: "Steel frame gun · Smooth thrust · High-density plumber thread tape",
      specs_ar: "هيكل حديد متين · ضغط سلس · شريط تفلون عالي الكثافة للسباكة",
      retailPrice: 38,
      cartonPrice: 290,
      cartonQty: 10,
      unit_en: "pack",
      unit_ar: "باقة"
    },
    {
      id: "fasteners-box-500pc",
      sku: "RHF-H500F",
      category: "hardware",
      specTags: ["kit"],
      image: "/src/assets/images/fasteners_assortment_box_1798664116239.jpg",
      name_en: "Fasteners Assortment Box (500-Pc Screws, Nuts & Bolts)",
      name_ar: "علبة مثبتات متنوعة 500 قطعة (براغي وصواميل ومسامير)",
      specs_en: "SS & galvanized finish · Assorted sizes with washers · Organizer case",
      specs_ar: "ستانلس ومجلفن · مقاسات متنوعة مع وردات · علبة تنظيم شفافة",
      retailPrice: 26,
      cartonPrice: 420,
      cartonQty: 20,
      unit_en: "box",
      unit_ar: "علبة"
    },
    {
      id: "pu-foam-general-750",
      sku: "RHF-S750G",
      category: "silicones",
      specTags: ["neutral"],
      image: "/src/assets/images/pu_expanding_foam_1798664116275.jpg",
      name_en: "General-Purpose PU Expanding Foam 750ml",
      name_ar: "فوم بولي يوريثان متعدد الاستخدام 750 مل",
      specs_en: "High expansion · Straw applicator · Doors, windows & AC sleeve gaps",
      specs_ar: "تمدد عالي · مع أنبوب رش · لملء فراغات الأبواب والنوافذ والتكييف",
      retailPrice: 18,
      cartonPrice: 180,
      cartonQty: 12,
      unit_en: "can",
      unit_ar: "عبوة"
    },
    {
      id: "pu-foam-fire-750",
      sku: "RHF-S750F",
      category: "silicones",
      specTags: ["neutral"],
      svg: SVG_ILLUSTRATIONS.pu_foam_fire,
      name_en: "Fire-Rated PU Expanding Foam 750ml (B1 Pink)",
      name_ar: "فوم عازل مقاوم للحريق 750 مل (تصنيف B1)",
      specs_en: "B1 fire-retardant · Thermal & acoustic seal · Pipe penetrations & frames",
      specs_ar: "مقاوم للحريق B1 · عزل حراري وصوتي · للفتحات والإطارات والأنابيب",
      retailPrice: 32,
      cartonPrice: 324,
      cartonQty: 12,
      unit_en: "can",
      unit_ar: "عبوة"
    },
    {
      id: "cutting-discs-115mm",
      sku: "RHF-T115C",
      category: "tools",
      specTags: ["kit"],
      image: "/src/assets/images/metal_cutting_discs_1798664116160.jpg",
      name_en: '4.5" (115mm) Metal/INOX Cutting Discs (10-Pack)',
      name_ar: "أقراص قص حديد وستانلس 4.5 بوصة (115 ملم، عبوة 10 حبات)",
      specs_en: "115×1.2×22.2mm · Fast burr-free cuts · Fits standard 4.5\" grinders",
      specs_ar: "مقاس 115×1.2×22.2 ملم · قص سريع ونظيف · متوافق مع الصاروخ 4.5 بوصة",
      retailPrice: 22,
      cartonPrice: 450,
      cartonQty: 25,
      unit_en: "pack",
      unit_ar: "عبوة"
    },
    {
      id: "electrical-tape-10pack",
      sku: "RHF-S019E",
      category: "silicones",
      specTags: ["acetic"],
      variants: [
        { id: "Black/Red", en: "Black / Red Mix", ar: "أسود / أحمر" },
        { id: "Assorted", en: "Assorted Colors", ar: "ألوان متنوعة" }
      ],
      svg: SVG_ILLUSTRATIONS.electrical_tape_pack,
      name_en: "PVC Electrical Insulation Tape 19mm × 20m (10-Roll Pack)",
      name_ar: "شريط عازل كهربائي PVC مقاس 19 ملم × 20 متر (10 لفات)",
      specs_en: "Flame-retardant vinyl · Strong adhesive · Up to 600V insulation",
      specs_ar: "فينيل مقاوم للاشتعال · التصاق قوي · عزل حتى 600 فولت",
      retailPrice: 19,
      cartonPrice: 300,
      cartonQty: 20,
      unit_en: "pack",
      unit_ar: "باقة"
    },
    {
      id: "site-safety-ppe-pack",
      sku: "RHF-H003P",
      category: "hardware",
      specTags: ["kit"],
      image: "/src/assets/images/site_safety_ppe_1798664117056.jpg",
      name_en: "Site Safety PPE Pack (Hi-Vis Vest + Hard Hat + Gloves)",
      name_ar: "طقم سلامة مهنية للموقع (سترة عاكسة + خوذة + قفازات)",
      specs_en: "Reflective mesh vest · Industrial helmet · PU-coated grip gloves (L/XL)",
      specs_ar: "سترة شبك عاكسة · خوذة حماية صناعية · قفازات عمل مانعة للانزلاق",
      retailPrice: 38,
      cartonPrice: 384,
      cartonQty: 12,
      unit_en: "set",
      unit_ar: "طقم"
    },
    {
      id: "angle-grinder-850w",
      sku: "RHF-T850G",
      category: "tools",
      specTags: ["kit"],
      image: "/src/assets/images/angle_grinder_850w_1798664117308.jpg",
      name_en: '850W 4.5" (115mm) Heavy-Duty Angle Grinder',
      name_ar: "صاروخ قص وجلخ 850 واط (4.5 بوصة / 115 ملم)",
      specs_en: "220–240V · Metal gear head · Side handle & safety guard included",
      specs_ar: "220–240 فولت · رأس تروس معدني · يشمل مقبض جانبي وواقي حماية",
      retailPrice: 119,
      cartonPrice: 630,
      cartonQty: 6,
      unit_en: "unit",
      unit_ar: "جهاز"
    },
    {
      id: "poly-rope-coil-30m",
      sku: "RHF-H030R",
      category: "hardware",
      specTags: ["kit"],
      svg: SVG_ILLUSTRATIONS.poly_rope_coil,
      name_en: "Polypropylene Utility Rope Coil (10mm × 30m)",
      name_ar: "حبل بولي بروبيلين متعدد الاستخدام (10 ملم × 30 متر)",
      specs_en: "Braided weatherproof PP · UV & rot resistant · Construction & cargo",
      specs_ar: "مضفر مقاوم للشمس والرطوبة · للاستخدام الإنشائي ونقل الأحمال",
      retailPrice: 24,
      cartonPrice: 288,
      cartonQty: 15,
      unit_en: "coil",
      unit_ar: "لفة"
    },
    {
      id: "door-hinges-lock-set",
      sku: "RHF-H400D",
      category: "hardware",
      specTags: ["ss304"],
      image: "/src/assets/images/door_hinges_lockset_1798664116559.jpg",
      name_en: 'SS304 Door Hinges (4", Pair) + Lever Lock Set',
      name_ar: "مفصلات باب ستانلس 304 (4 بوصة، زوج) + قفل ومقبض",
      specs_en: "Rust-proof SS304 ball-bearing hinges · Mortise lock body · 3 keys",
      specs_ar: "ستانلس 304 مقاوم للصدأ برولمان بلي · كالون دفن مع 3 مفاتيح",
      retailPrice: 68,
      cartonPrice: 684,
      cartonQty: 12,
      unit_en: "set",
      unit_ar: "طقم"
    },
    {
      id: "sds-plus-set-8pc",
      sku: "RHF-T008M",
      category: "tools",
      specTags: ["kit"],
      svg: SVG_ILLUSTRATIONS.sds_chisel_set,
      name_en: "SDS-Plus Masonry Drill Bits & Chisel Set (8-Pc)",
      name_ar: "طقم ريش تخريم وإزميل SDS-Plus للخرسانة (8 قطع)",
      specs_en: "Carbide-tipped concrete bits · Point & flat chisels · Carry case",
      specs_ar: "رؤوس كربيد للخرسانة والحجر · إزميل مدبب ومسطح · علبة حفظ متينة",
      retailPrice: 45,
      cartonPrice: 456,
      cartonQty: 12,
      unit_en: "set",
      unit_ar: "طقم"
    }
  ];

  // Fix minor trailing quote on arabic acetic specs cleanly
  PRODUCTS[4].specs_ar = "معالجة حمضية (أسيتيك) · جفاف سريع · للزجاج والسيراميك";

  const I18N = {
    en: {
      brandName: "REHAF Store",
      backPortal: "← REHAF Main Portal",
      b2bLabel: "B2B / VAT Invoice",
      b2bShort: "B2B",
      cartBtn: "Cart",
      langBtn: "AR",
      heroEyebrow: "Abu Dhabi & Dubai Dispatch",
      heroDeliveryNote: "Same-Day Express AED 25",
      heroFreeNote: "Free Next-Day over AED 150",
      heroTitle: "Daily hardware, lighting & plumbing consumables delivered to site.",
      heroSubtitle: "Order single units for quick repairs or switch to B2B carton pricing with automatic 5% UAE VAT calculation and instant WhatsApp dispatch.",
      heroBrowse: "Browse Catalog",
      heroSwitchB2b: "Switch to Carton Trade Pricing",
      heroSwitchRetail: "Switch to Single Unit Retail",
      modeEyebrow: "Active Pricing Mode",
      modeRetailTitle: "Single Unit (Retail)",
      modeRetailDesc: "Individual pieces for home repairs, snagging, and small maintenance jobs.",
      modeB2bTitle: "Carton / Bulk Pack (Trade)",
      modeB2bDesc: "Trade carton pricing with TRN-ready 5% UAE VAT calculation for contractors.",
      vatStatLabel: "UAE VAT",
      cutoffStatLabel: "Same-Day Cut-off",
      checkoutStatLabel: "Checkout",
      checkoutStatVal: "WhatsApp Dispatch",
      searchPlaceholder: "Search SKU, watts, silicone...",
      specLabel: "Spec:",
      packLabel: "Pack:",
      packSingle: "Single Unit",
      packCarton: "Carton Pack",
      stockNote: "Equivalent UAE-stock brand dispatched if exact brand is out of stock.",
      emptyFilter: "No items match your selected filters.",
      resetFilters: "Reset Filters",
      addToCart: "Add to Cart",
      addedLabel: "Added",
      exVat: "ex. VAT",
      incVat: "incl. 5% VAT",
      perUnit: "per",
      cartonOf: "Carton of",
      saveLabel: "Trade rate",
      phase2Eyebrow: "Phase 2 Preview · Coming Soon",
      phase2Title: "Coming Soon: Book Rated Technicians & Maintenance Labor",
      phase2Desc: "Pair your daily materials order with verified electricians, plumbers, painters, and carpentry teams across Abu Dhabi and Dubai.",
      phase2Link: "Need Staff Now? Visit REHAF Portal",
      footerPortal: "Main Portal",
      footerGuide: "Setup Guide",
      categories: {
        all: "All Items",
        lighting: "LED Lighting",
        silicones: "Silicones & Sealants",
        faucets: "Faucets & Showers",
        tools: "Tools & Accessories",
        hardware: "Hardware & PPE"
      },
      specs: {
        all: "All Specs",
        "3000K": "3000K Warm",
        "4000K": "4000K Neutral",
        "6500K": "6500K Daylight",
        acetic: "Acetic Cure",
        neutral: "Neutral Cure"
      },
      drawerTitleCart: "Your Order Cart",
      drawerSubCart: "Prices in AED · 5% UAE VAT calculated below",
      drawerTitleCheckout: "Delivery & Buyer Details",
      drawerSubCheckout: "No credit card required · Pay on dispatch confirmation",
      drawerTitleSummary: "Order Dispatch Summary",
      drawerSubSummary: "Ready to send via WhatsApp for immediate dispatch",
      cartEmptyText: "Your cart is empty. Add lighting, silicones, or tools to get started.",
      browseCta: "Browse Catalog",
      deliveryHeading: "Delivery Option",
      delExpressTitle: "Same-Day Site Express (Abu Dhabi / Dubai)",
      delExpressSub: "Orders before 2:00 PM GST",
      delStandardTitle: "Next-Day UAE Standard",
      delStandardSub: "Free on orders over AED 150",
      freeWord: "FREE",
      ftSub: "Items Subtotal (ex. VAT)",
      ftVat: "UAE VAT (5%)",
      ftDel: "Delivery",
      ftTotal: "Total Payable (incl. VAT)",
      proceedBtn: "Proceed to Dispatch Details",
      generateBtn: "Generate Order Summary",
      backToCart: "← Back to Cart",
      checkoutHint: "No card payment needed",
      buyerTypeLabel: "Buyer Type",
      buyerInd: "Individual",
      buyerComp: "Company / Contractor",
      coName: "Full Name *",
      coPhone: "Phone / WhatsApp *",
      coCompany: "Company Name",
      coTrn: "Company TRN (Optional, 15 digits)",
      coEmirate: "Emirate *",
      coAreaPin: "Pin / Area *",
      coAddress: "Delivery Location / Site Notes",
      errName: "Please enter your name.",
      errPhone: "Please enter a valid UAE phone number (+971 5X...).",
      errTrn: "TRN must be 15 digits.",
      errArea: "Please enter your area or pin.",
      remove: "Remove",
      docTitleInvoice: "Tax Invoice Preview (TRN Included)",
      docTitleSummary: "Order Estimate / Dispatch Summary",
      orderIdLabel: "Order ID",
      colItem: "Item",
      colQty: "Qty",
      colAmt: "AED",
      disclaimerInvoice: "Preview only. Final official TRN tax invoice issued upon dispatch confirmation.",
      disclaimerEstimate: "Order estimate for rapid dispatch. Final invoice confirmed with our team via WhatsApp.",
      whatsappCta: "Send Order via WhatsApp to Confirm & Dispatch",
      copyBtn: "Copy Summary",
      copiedBtn: "Copied",
      printBtn: "Print / Save PDF",
      newOrderBtn: "Clear Cart & Start New Order"
    },
    ar: {
      brandName: "متجر رهف",
      backPortal: "العودة لبوابة REHAF →",
      b2bLabel: "مقاولين / فاتورة ضريبية",
      b2bShort: "جملة",
      cartBtn: "السلة",
      langBtn: "EN",
      heroEyebrow: "توصيل سريع في أبوظبي ودبي",
      heroDeliveryNote: "توصيل نفس اليوم 25 درهم",
      heroFreeNote: "توصيل مجاني لليوم التالي فوق 150 درهم",
      heroTitle: "مواد البناء والإنارة والسباكة اليومية مباشرة لموقعك.",
      heroSubtitle: "اطلب بالحبة للأعمال السريعة أو فعّل وضع الجملة والكراتين مع حساب تلقائي لضريبة القيمة المضافة 5% وإرسال فوري عبر واتساب.",
      heroBrowse: "تصفح المنتجات",
      heroSwitchB2b: "التبديل لأسعار الكراتين والجملة",
      heroSwitchRetail: "التبديل لأسعار الحبة (التجزئة)",
      modeEyebrow: "وضع التسعير الحالي",
      modeRetailTitle: "بالحبة (تجزئة)",
      modeRetailDesc: "كميات فردية للصيانة السريعة وأعمال التشطيب الصغيرة.",
      modeB2bTitle: "بالكرتون / الجملة (مقاولين)",
      modeB2bDesc: "أسعار الجملة بالكرتون مع حساب ضريبة 5% وتجهيز بيانات الرقم الضريبي.",
      vatStatLabel: "ضريبة القيمة المضافة",
      cutoffStatLabel: "موعد توصيل نفس اليوم",
      checkoutStatLabel: "إتمام الطلب",
      checkoutStatVal: "تأكيد عبر واتساب",
      searchPlaceholder: "ابحث بالكود أو الواط أو السيليكون...",
      specLabel: "المواصفة:",
      packLabel: "العبوة:",
      packSingle: "حبة فردية",
      packCarton: "كرتون / جملة",
      stockNote: "يتم تجهيز ماركة بديلة مكافئة متوفرة بالإمارات في حال نفاد الماركة المحددة.",
      emptyFilter: "لا توجد منتجات مطابقة للفلاتر المحددة.",
      resetFilters: "إعادة ضبط الفلاتر",
      addToCart: "أضف للسلة",
      addedLabel: "تمت الإضافة",
      exVat: "قبل الضريبة",
      incVat: "شامل 5% ضريبة",
      perUnit: "لكل",
      cartonOf: "كرتون يحتوي",
      saveLabel: "سعر الجملة",
      phase2Eyebrow: "المرحلة الثانية · قريباً",
      phase2Title: "قريباً: حجز فنيين وعمالة صيانة مقيّمين",
      phase2Desc: "اطلب موادك اليومية مع كهربائيين وسباكين ودهانين ونجارين معتمدين في أبوظبي ودبي.",
      phase2Link: "تحتاج عمالة الآن؟ تواصل مع REHAF",
      footerPortal: "البوابة الرئيسية",
      footerGuide: "دليل تأسيس الشركات",
      categories: {
        all: "الكل",
        lighting: "إنارة LED",
        silicones: "السيليكون والمواد اللاصقة",
        faucets: "الخلاطات والدشات",
        tools: "العدد والإكسسوارات",
        hardware: "مواد التثبيت والسلامة"
      },
      specs: {
        all: "كل المواصفات",
        "3000K": "3000K دافئ",
        "4000K": "4000K محايد",
        "6500K": "6500K أبيض",
        acetic: "أسيتيك (حمضي)",
        neutral: "محايد (Neutral)"
      },
      drawerTitleCart: "سلة الطلبات",
      drawerSubCart: "الأسعار بالدرهم · يتم حساب ضريبة 5% بالأسفل",
      drawerTitleCheckout: "بيانات المشتري والتوصيل",
      drawerSubCheckout: "بدون دفع إلكتروني · يتم التأكيد عند الإرسال",
      drawerTitleSummary: "ملخص تجهيز الطلب",
      drawerSubSummary: "جاهز للإرسال عبر واتساب للتأكيد والتوصيل",
      cartEmptyText: "سلتك فارغة حالياً. أضف منتجات للبدء.",
      browseCta: "تصفح المنتجات",
      deliveryHeading: "خيار التوصيل",
      delExpressTitle: "توصيل سريع نفس اليوم (أبوظبي / دبي)",
      delExpressSub: "للطلبات قبل الساعة 2:00 ظهراً",
      delStandardTitle: "توصيل قياسي لليوم التالي (الإمارات)",
      delStandardSub: "مجاني للطلبات فوق 150 درهم",
      freeWord: "مجاني",
      ftSub: "المجموع الفرعي (قبل الضريبة)",
      ftVat: "ضريبة القيمة المضافة (5%)",
      ftDel: "التوصيل",
      ftTotal: "الإجمالي شامل الضريبة",
      proceedBtn: "متابعة لإدخال بيانات التوصيل",
      generateBtn: "إصدار ملخص الطلب",
      backToCart: "العودة للسلة →",
      checkoutHint: "بدون بطاقة بنكية",
      buyerTypeLabel: "نوع المشتري",
      buyerInd: "أفراد",
      buyerComp: "شركة / مقاول",
      coName: "الاسم الكامل *",
      coPhone: "رقم الهاتف / واتساب *",
      coCompany: "اسم الشركة",
      coTrn: "الرقم الضريبي TRN (اختياري، 15 رقم)",
      coEmirate: "الإمارة *",
      coAreaPin: "المنطقة / البن *",
      coAddress: "عنوان التوصيل / ملاحظات الموقع",
      errName: "الرجاء إدخال الاسم.",
      errPhone: "الرجاء إدخال رقم إماراتي صحيح (+971 5X...).",
      errTrn: "الرقم الضريبي يجب أن يتكون من 15 رقماً.",
      errArea: "الرجاء إدخال المنطقة أو البن.",
      remove: "حذف",
      docTitleInvoice: "معاينة فاتورة ضريبية (مع TRN)",
      docTitleSummary: "ملخص طلب / عرض سعر للتوصيل",
      orderIdLabel: "رقم الطلب",
      colItem: "الصنف",
      colQty: "الكمية",
      colAmt: "درهم",
      disclaimerInvoice: "معاينة فقط. تصدر الفاتورة الضريبية الرسمية عند تأكيد التجهيز.",
      disclaimerEstimate: "ملخص تقديري لتسريع التجهيز والتوصيل. يتم التأكيد النهائي عبر واتساب.",
      whatsappCta: "إرسال الطلب عبر واتساب للتأكيد والتوصيل",
      copyBtn: "نسخ الملخص",
      copiedBtn: "تم النسخ",
      printBtn: "طباعة / حفظ PDF",
      newOrderBtn: "إفراغ السلة وبدء طلب جديد"
    }
  };

  /* State */
  const state = {
    lang: localStorage.getItem("rehaf_lang") === "ar" ? "ar" : "en",
    packMode: "single", // "single" | "carton"
    category: "all",
    spec: "all",
    query: "",
    selectedVariants: {
      "led-panel-6w": "6500K",
      "led-downlight-12w": "6500K",
      "led-surface-18w": "6500K"
    },
    cart: loadCart(),
    delivery: "standard",
    buyerType: "individual",
    drawerStep: "cart", // "cart" | "checkout" | "summary"
    lastOrder: null
  };

  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem("rehaf_supplies_cart") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem("rehaf_supplies_cart", JSON.stringify(state.cart));
    } catch {
      // ignore storage errors
    }
  }

  const $ = (s) => document.querySelector(s);
  const t = () => I18N[state.lang];

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(n) {
    return `AED ${Number(n || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  function normalizeUAEPhone(input) {
    let s = String(input || "").trim().replace(/[()\s\-]/g, "");
    if (!s) return { ok: false, e164: "" };
    if (s.startsWith("00971")) s = "+971" + s.slice(5);
    if (s.startsWith("05") && s.length === 10) s = "+971" + s.slice(1);
    if (/^5\d{8}$/.test(s)) s = "+971" + s;
    if (/^9715\d{8}$/.test(s)) s = "+" + s;
    if (s.startsWith("+971") && /^5\d{8}$/.test(s.slice(4))) {
      return { ok: true, e164: s };
    }
    return { ok: false, e164: "" };
  }

  function computeTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const vat = subtotal * VAT_RATE;
    let deliveryFee = 0;
    if (state.cart.length > 0) {
      if (state.delivery === "express") {
        deliveryFee = EXPRESS_FEE;
      } else {
        deliveryFee = subtotal >= FREE_STANDARD_THRESHOLD ? 0 : STANDARD_FEE;
      }
    }
    return {
      subtotal,
      vat,
      deliveryFee,
      total: subtotal + vat + deliveryFee
    };
  }

  function totalItemCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  /* =========================================================
     Render Static & Header Strings
     ========================================================= */
  function renderChrome() {
    const d = t();
    document.documentElement.lang = state.lang;
    document.documentElement.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");

    $("#brandName").textContent = d.brandName;
    $("#backPortalLink").textContent = d.backPortal;
    $("#b2bToggleLabel").textContent = d.b2bLabel;
    $("#b2bToggleShort").textContent = d.b2bShort;
    $("#langToggleBtn").textContent = d.langBtn;
    $("#cartBtnLabel").textContent = d.cartBtn;
    $("#cartCountBadge").textContent = String(totalItemCount());

    const isB2b = state.packMode === "carton";
    const b2bBtn = $("#b2bToggleBtn");
    b2bBtn.classList.toggle("is-active", isB2b);
    b2bBtn.setAttribute("aria-pressed", isB2b ? "true" : "false");

    $("#heroEyebrow").textContent = d.heroEyebrow;
    $("#heroDeliveryNote").textContent = d.heroDeliveryNote;
    $("#heroFreeNote").textContent = d.heroFreeNote;
    $("#heroTitle").textContent = d.heroTitle;
    $("#heroSubtitle").textContent = d.heroSubtitle;
    $("#heroBrowseBtn").textContent = d.heroBrowse;
    $("#heroSwitchB2bBtn").textContent = isB2b ? d.heroSwitchRetail : d.heroSwitchB2b;

    $("#modeBannerEyebrow").textContent = d.modeEyebrow;
    $("#modeBannerTitle").textContent = isB2b ? d.modeB2bTitle : d.modeRetailTitle;
    $("#modeBannerDesc").textContent = isB2b ? d.modeB2bDesc : d.modeRetailDesc;
    $("#vatStatLabel").textContent = d.vatStatLabel;
    $("#cutoffStatLabel").textContent = d.cutoffStatLabel;
    $("#checkoutStatLabel").textContent = d.checkoutStatLabel;
    $("#checkoutStatVal").textContent = d.checkoutStatVal;

    $("#catalogSearch").placeholder = d.searchPlaceholder;
    $("#specFilterLabel").textContent = d.specLabel;
    $("#packFilterLabel").textContent = d.packLabel;
    $("#packSingleBtn").textContent = d.packSingle;
    $("#packCartonBtn").textContent = d.packCarton;
    $("#packSingleBtn").classList.toggle("is-active", !isB2b);
    $("#packCartonBtn").classList.toggle("is-active", isB2b);

    $("#stockNote").textContent = d.stockNote;
    $("#catalogEmptyText").textContent = d.emptyFilter;
    $("#resetFiltersBtn").textContent = d.resetFilters;

    $("#phase2Eyebrow").textContent = d.phase2Eyebrow;
    $("#phase2Title").textContent = d.phase2Title;
    $("#phase2Desc").textContent = d.phase2Desc;
    $("#phase2Link").textContent = d.phase2Link;
    $("#footerPortalLink").textContent = d.footerPortal;
    $("#footerGuideLink").textContent = d.footerGuide;
    $("#year").textContent = String(new Date().getFullYear());
  }

  /* =========================================================
     Render Filters & Product Grid
     ========================================================= */
  function renderFilters() {
    const d = t();
    const catHost = $("#categoryTabs");
    catHost.innerHTML = "";
    Object.entries(d.categories).forEach(([key, label]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = `cat-tab ${state.category === key ? "is-active" : ""}`;
      btn.setAttribute("aria-selected", state.category === key ? "true" : "false");
      btn.textContent = label;
      btn.addEventListener("click", () => {
        state.category = key;
        state.spec = "all";
        renderFilters();
        renderProducts();
      });
      catHost.appendChild(btn);
    });

    const specHost = $("#specFilterBtns");
    specHost.innerHTML = "";
    Object.entries(d.specs).forEach(([key, label]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `spec-btn ${state.spec === key ? "is-active" : ""}`;
      btn.textContent = label;
      btn.addEventListener("click", () => {
        state.spec = key;
        renderFilters();
        renderProducts();
      });
      specHost.appendChild(btn);
    });
  }

  function renderProducts() {
    const d = t();
    const q = state.query.trim().toLowerCase();

    const filtered = PRODUCTS.filter((p) => {
      if (state.category !== "all" && p.category !== state.category) return false;
      if (state.spec !== "all" && !p.specTags.includes(state.spec)) return false;
      if (q) {
        const hay = [p.sku, p.name_en, p.name_ar, p.specs_en, p.specs_ar, ...p.specTags]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    $("#resultsCount").textContent =
      state.lang === "ar"
        ? `${filtered.length} منتج`
        : `${filtered.length} item${filtered.length === 1 ? "" : "s"}`;

    const grid = $("#productGrid");
    const empty = $("#catalogEmpty");
    grid.innerHTML = "";

    if (!filtered.length) {
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");

    const isCarton = state.packMode === "carton";

    filtered.forEach((p) => {
      const name = state.lang === "ar" ? p.name_ar : p.name_en;
      const specs = state.lang === "ar" ? p.specs_ar : p.specs_en;
      const unitLabel = state.lang === "ar" ? p.unit_ar : p.unit_en;
      const catLabel = d.categories[p.category];

      const price = isCarton ? p.cartonPrice : p.retailPrice;
      const priceWithVat = price * (1 + VAT_RATE);
      const perPcInCarton = (p.cartonPrice / p.cartonQty).toFixed(2);
      const activeVar = state.selectedVariants[p.id] || (p.variants ? p.variants[0].id : "");

      const mediaHTML = p.image
        ? `<img src="${esc(p.image)}" alt="${esc(name)}" loading="lazy" referrerPolicy="no-referrer" />`
        : p.svg;

      const variantsHTML = p.variants
        ? `<div class="flex flex-wrap gap-1.5 pt-1">
            ${p.variants
              .map(
                (v) => `<button type="button" class="variant-btn ${v.id === activeVar ? "is-active" : ""}" data-pid="${esc(p.id)}" data-vid="${esc(v.id)}">
                  ${esc(state.lang === "ar" ? v.ar : v.en)}
                </button>`
              )
              .join("")}
          </div>`
        : "";

      const packMeta = isCarton
        ? `${d.cartonOf} ${p.cartonQty} · AED ${perPcInCarton}/${unitLabel}`
        : `1 ${unitLabel} · ${d.cartonOf} ${p.cartonQty} ${money(p.cartonPrice)}`;

      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <div class="product-media">
          ${mediaHTML}
        </div>
        <div class="p-4 flex flex-col flex-1 gap-3">
          <div class="space-y-1 flex-1">
            <div class="flex items-center gap-1.5 text-[11px] text-[#425b56] font-medium">
              <span>${esc(catLabel)}</span>
              <span aria-hidden="true">·</span>
              <span class="font-mono tabular-nums">${esc(p.sku)}</span>
            </div>
            <h3 class="text-base font-bold text-[#0b1f1c] leading-snug m-0">${esc(name)}</h3>
            <p class="text-xs text-[#425b56] m-0 leading-relaxed">${esc(specs)}</p>
            ${variantsHTML}
          </div>

          <div class="pt-3 border-t border-[#00453e]/10 flex items-end justify-between gap-3">
            <div class="min-w-0">
              <div class="font-mono tabular-nums text-lg font-bold text-[#0b1f1c] leading-none">
                ${money(price)}
              </div>
              <div class="text-[11px] text-[#425b56] mt-1 font-mono tabular-nums">
                ${money(priceWithVat)} ${esc(d.incVat)}
              </div>
              <div class="text-[11px] text-[#00453e] mt-0.5 font-medium truncate">
                ${esc(packMeta)}
              </div>
            </div>

            <button
              type="button"
              class="btn-primary text-xs py-2 px-3.5 whitespace-nowrap shrink-0 add-cart-btn"
              data-pid="${esc(p.id)}"
            >
              ${esc(d.addToCart)}
            </button>
          </div>
        </div>
      `;

      // Variant selector click handlers
      card.querySelectorAll(".variant-btn").forEach((vb) => {
        vb.addEventListener("click", () => {
          state.selectedVariants[vb.dataset.pid] = vb.dataset.vid;
          renderProducts();
        });
      });

      // Add to cart handler with instant visual confirmation
      const addBtn = card.querySelector(".add-cart-btn");
      addBtn.addEventListener("click", () => {
        addToCart(p);
        addBtn.textContent = d.addedLabel;
        setTimeout(() => {
          addBtn.textContent = t().addToCart;
        }, 700);
      });

      grid.appendChild(card);
    });
  }

  function addToCart(product) {
    const isCarton = state.packMode === "carton";
    const variantId = state.selectedVariants[product.id] || (product.variants ? product.variants[0].id : "");
    const variantObj = product.variants?.find((v) => v.id === variantId);
    const key = `${product.id}__${state.packMode}__${variantId}`;

    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key,
        productId: product.id,
        sku: product.sku,
        name_en: product.name_en,
        name_ar: product.name_ar,
        packMode: state.packMode,
        cartonQty: product.cartonQty,
        unit_en: product.unit_en,
        unit_ar: product.unit_ar,
        variant_en: variantObj ? variantObj.en : "",
        variant_ar: variantObj ? variantObj.ar : "",
        unitPrice: isCarton ? product.cartonPrice : product.retailPrice,
        qty: 1
      });
    }

    saveCart();
    renderChrome();
    renderDrawer();
    openDrawer();
  }

  /* =========================================================
     Slide-out Cart Drawer, Checkout & Summary
     ========================================================= */
  function openDrawer() {
    const drawer = $("#cartDrawer");
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    renderDrawer();
  }

  function closeDrawer() {
    const drawer = $("#cartDrawer");
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
  }

  function renderDrawer() {
    const d = t();
    const cartStep = $("#drawerCartStep");
    const checkoutStep = $("#drawerCheckoutStep");
    const summaryStep = $("#drawerSummaryStep");
    const footer = $("#drawerFooter");

    if (state.drawerStep === "cart") {
      $("#drawerTitle").textContent = d.drawerTitleCart;
      $("#drawerSubtitle").textContent = d.drawerSubCart;
      cartStep.classList.remove("hidden");
      checkoutStep.classList.add("hidden");
      summaryStep.classList.add("hidden");
      footer.classList.remove("hidden");
      $("#drawerPrimaryBtn").textContent = d.proceedBtn;
    } else if (state.drawerStep === "checkout") {
      $("#drawerTitle").textContent = d.drawerTitleCheckout;
      $("#drawerSubtitle").textContent = d.drawerSubCheckout;
      cartStep.classList.add("hidden");
      checkoutStep.classList.remove("hidden");
      summaryStep.classList.add("hidden");
      footer.classList.remove("hidden");
      $("#drawerPrimaryBtn").textContent = d.generateBtn;
    } else {
      $("#drawerTitle").textContent = d.drawerTitleSummary;
      $("#drawerSubtitle").textContent = d.drawerSubSummary;
      cartStep.classList.add("hidden");
      checkoutStep.classList.add("hidden");
      summaryStep.classList.remove("hidden");
      footer.classList.add("hidden");
    }

    // Cart items
    const list = $("#cartItemsList");
    const empty = $("#cartEmptyState");
    const delSection = $("#deliverySection");
    list.innerHTML = "";

    $("#cartEmptyText").textContent = d.cartEmptyText;
    $("#cartEmptyCta").textContent = d.browseCta;

    if (!state.cart.length) {
      empty.classList.remove("hidden");
      delSection.classList.add("hidden");
      $("#drawerPrimaryBtn").disabled = true;
    } else {
      empty.classList.add("hidden");
      delSection.classList.remove("hidden");
      $("#drawerPrimaryBtn").disabled = false;

      state.cart.forEach((item) => {
        const name = state.lang === "ar" ? item.name_ar : item.name_en;
        const variant = state.lang === "ar" ? item.variant_ar : item.variant_en;
        const packDesc =
          item.packMode === "carton"
            ? `${d.packCarton} (${item.cartonQty} ${state.lang === "ar" ? item.unit_ar : item.unit_en})`
            : d.packSingle;

        const li = document.createElement("li");
        li.className = "py-3.5 flex items-start justify-between gap-3";
        li.innerHTML = `
          <div class="min-w-0 flex-1 space-y-1">
            <div class="text-sm font-bold text-[#0b1f1c] leading-snug">${esc(name)}</div>
            <div class="text-xs text-[#425b56]">
              <span class="font-mono tabular-nums">${esc(item.sku)}</span>
              ${variant ? ` · ${esc(variant)}` : ""}
              · ${esc(packDesc)}
            </div>
            <div class="flex items-center gap-2 pt-1">
              <button type="button" class="qty-btn" data-act="dec" data-key="${esc(item.key)}" aria-label="Decrease quantity">−</button>
              <span class="font-mono tabular-nums text-xs font-bold w-6 text-center">${item.qty}</span>
              <button type="button" class="qty-btn" data-act="inc" data-key="${esc(item.key)}" aria-label="Increase quantity">+</button>
              <button type="button" class="text-xs text-[#b91c1c] hover:underline bg-transparent border-0 cursor-pointer ms-2" data-act="rm" data-key="${esc(item.key)}">${esc(d.remove)}</button>
            </div>
          </div>
          <div class="text-end shrink-0">
            <div class="font-mono tabular-nums text-sm font-bold text-[#0b1f1c]">${money(item.unitPrice * item.qty)}</div>
            <div class="font-mono tabular-nums text-[11px] text-[#425b56]">${money(item.unitPrice)} / ${item.packMode === "carton" ? (state.lang === "ar" ? "كرتون" : "ctn") : (state.lang === "ar" ? item.unit_ar : item.unit_en)}</div>
          </div>
        `;
        list.appendChild(li);
      });

      list.querySelectorAll("[data-act]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const { act, key } = btn.dataset;
          const idx = state.cart.findIndex((i) => i.key === key);
          if (idx === -1) return;
          if (act === "inc") state.cart[idx].qty += 1;
          else if (act === "dec") {
            state.cart[idx].qty -= 1;
            if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
          } else if (act === "rm") state.cart.splice(idx, 1);
          saveCart();
          renderChrome();
          renderDrawer();
        });
      });
    }

    // Delivery labels & radios
    $("#deliveryHeading").textContent = d.deliveryHeading;
    $("#delExpressTitle").textContent = d.delExpressTitle;
    $("#delExpressSub").textContent = d.delExpressSub;
    $("#delStandardTitle").textContent = d.delStandardTitle;
    $("#delStandardSub").textContent = d.delStandardSub;

    const totals = computeTotals();
    $("#delStandardPrice").textContent =
      totals.subtotal >= FREE_STANDARD_THRESHOLD ? d.freeWord : money(STANDARD_FEE);

    document.querySelectorAll('input[name="deliveryOpt"]').forEach((r) => {
      r.checked = r.value === state.delivery;
    });

    // Footer totals
    $("#ftSubLabel").textContent = d.ftSub;
    $("#ftVatLabel").textContent = d.ftVat;
    $("#ftDelLabel").textContent = d.ftDel;
    $("#ftTotalLabel").textContent = d.ftTotal;
    $("#ftSubtotal").textContent = money(totals.subtotal);
    $("#ftVat").textContent = money(totals.vat);
    $("#ftDelivery").textContent =
      state.cart.length && totals.deliveryFee === 0 ? d.freeWord : money(totals.deliveryFee);
    $("#ftTotal").textContent = money(totals.total);

    // Checkout form strings
    $("#backToCartBtn").textContent = d.backToCart;
    $("#checkoutStepHint").textContent = d.checkoutHint;
    $("#buyerTypeLabel").textContent = d.buyerTypeLabel;
    $("#buyerIndBtn").textContent = d.buyerInd;
    $("#buyerCompBtn").textContent = d.buyerComp;
    $("#buyerIndBtn").classList.toggle("is-active", state.buyerType === "individual");
    $("#buyerCompBtn").classList.toggle("is-active", state.buyerType === "company");
    $("#companyFieldsWrap").classList.toggle("hidden", state.buyerType !== "company");

    $("#coNameLabel").textContent = d.coName;
    $("#coPhoneLabel").textContent = d.coPhone;
    $("#coCompanyLabel").textContent = d.coCompany;
    $("#coTrnLabel").textContent = d.coTrn;
    $("#coEmirateLabel").textContent = d.coEmirate;
    $("#coAreaPinLabel").textContent = d.coAreaPin;
    $("#coAddressLabel").textContent = d.coAddress;

    if (state.drawerStep === "summary" && state.lastOrder) {
      renderSummary(state.lastOrder);
    }
  }

  function buildOrderSummaryText(order) {
    const lines = [
      `*REHAF Store — Order ${order.id}*`,
      `Date: ${order.dateStr}`,
      `Buyer: ${order.buyerType === "company" ? "Company" : "Individual"}`,
      `Name: ${order.name}`,
      `Phone: ${order.phone}`
    ];
    if (order.company) lines.push(`Company: ${order.company}`);
    if (order.trn) lines.push(`TRN: ${order.trn}`);
    lines.push(`Location: ${order.emirate} — ${order.areaPin}`);
    if (order.address) lines.push(`Notes: ${order.address}`);
    lines.push(
      `Delivery: ${
        order.delivery === "express"
          ? "Same-Day Site Express (Abu Dhabi/Dubai)"
          : "Next-Day UAE Standard"
      }`
    );
    lines.push("", "*Items:*");
    order.items.forEach((it) => {
      const pack = it.packMode === "carton" ? `Carton (${it.cartonQty})` : "Single";
      const varTxt = it.variant_en ? ` [${it.variant_en}]` : "";
      lines.push(
        `• ${it.qty}x ${it.name_en}${varTxt} (${pack}) — ${money(it.unitPrice * it.qty)}`
      );
    });
    lines.push(
      "",
      `Subtotal (ex. VAT): ${money(order.totals.subtotal)}`,
      `UAE VAT (5%): ${money(order.totals.vat)}`,
      `Delivery: ${order.totals.deliveryFee === 0 ? "FREE" : money(order.totals.deliveryFee)}`,
      `*Total Payable: ${money(order.totals.total)}*`
    );
    return lines.join("\n");
  }

  function renderSummary(order) {
    const d = t();
    const hasTrn = Boolean(order.trn);

    $("#sumDocTitle").textContent = hasTrn ? d.docTitleInvoice : d.docTitleSummary;
    $("#sumDate").textContent = order.dateStr;
    $("#sumOrderIdLabel").textContent = d.orderIdLabel;
    $("#sumOrderId").textContent = order.id;

    $("#sumBuyerDetails").innerHTML = `
      <div><strong>${esc(order.name)}</strong> · <span class="font-mono">${esc(order.phone)}</span></div>
      ${order.company ? `<div>${esc(order.company)}${order.trn ? ` · TRN: <span class="font-mono">${esc(order.trn)}</span>` : ""}</div>` : ""}
      <div>${esc(order.emirate)} — ${esc(order.areaPin)}</div>
      ${order.address ? `<div>${esc(order.address)}</div>` : ""}
    `;

    $("#sumColItem").textContent = d.colItem;
    $("#sumColQty").textContent = d.colQty;
    $("#sumColAmt").textContent = d.colAmt;

    $("#sumItemsBody").innerHTML = order.items
      .map((it) => {
        const title = state.lang === "ar" ? it.name_ar : it.name_en;
        const variant = state.lang === "ar" ? it.variant_ar : it.variant_en;
        const pack =
          it.packMode === "carton"
            ? `${d.packCarton} (${it.cartonQty})`
            : d.packSingle;
        return `
          <tr>
            <td class="py-1.5 pe-2">
              <div class="font-semibold text-[#0b1f1c]">${esc(title)}</div>
              <div class="text-[11px] text-[#425b56]">${esc(it.sku)}${variant ? ` · ${esc(variant)}` : ""} · ${esc(pack)}</div>
            </td>
            <td class="py-1.5 text-center font-mono tabular-nums">${it.qty}</td>
            <td class="py-1.5 text-end font-mono tabular-nums font-semibold">${(it.unitPrice * it.qty).toFixed(2)}</td>
          </tr>
        `;
      })
      .join("");

    $("#sumTotals").innerHTML = `
      <div class="flex justify-between">
        <dt class="text-[#425b56]">${esc(d.ftSub)}</dt>
        <dd class="m-0 font-mono tabular-nums">${money(order.totals.subtotal)}</dd>
      </div>
      <div class="flex justify-between">
        <dt class="text-[#425b56]">${esc(d.ftVat)}</dt>
        <dd class="m-0 font-mono tabular-nums">${money(order.totals.vat)}</dd>
      </div>
      <div class="flex justify-between">
        <dt class="text-[#425b56]">${esc(d.ftDel)}</dt>
        <dd class="m-0 font-mono tabular-nums">${order.totals.deliveryFee === 0 ? d.freeWord : money(order.totals.deliveryFee)}</dd>
      </div>
      <div class="flex justify-between pt-1.5 border-t border-[#00453e]/15 text-sm font-bold text-[#0b1f1c]">
        <dt>${esc(d.ftTotal)}</dt>
        <dd class="m-0 font-mono tabular-nums">${money(order.totals.total)}</dd>
      </div>
    `;

    $("#sumTaxDisclaimer").textContent = hasTrn ? d.disclaimerInvoice : d.disclaimerEstimate;

    const waText = buildOrderSummaryText(order);
    $("#whatsappDispatchBtn").textContent = d.whatsappCta;
    $("#whatsappDispatchBtn").href = `https://wa.me/${DISPATCH_WHATSAPP}?text=${encodeURIComponent(waText)}`;
    $("#copyOrderBtn").textContent = d.copyBtn;
    $("#printOrderBtn").textContent = d.printBtn;
    $("#startNewOrderBtn").textContent = d.newOrderBtn;
  }

  function handleCheckoutSubmit() {
    const d = t();
    const name = $("#coName").value.trim();
    const phoneRaw = $("#coPhone").value.trim();
    const company = $("#coCompany").value.trim();
    const trn = $("#coTrn").value.trim().replace(/\s+/g, "");
    const emirate = $("#coEmirate").value;
    const areaPin = $("#coAreaPin").value.trim();
    const address = $("#coAddress").value.trim();

    $("#errCoName").textContent = "";
    $("#errCoPhone").textContent = "";
    $("#errCoTrn").textContent = "";
    $("#errCoAreaPin").textContent = "";

    let ok = true;
    if (!name) {
      $("#errCoName").textContent = d.errName;
      ok = false;
    }
    const phoneNorm = normalizeUAEPhone(phoneRaw);
    if (!phoneNorm.ok) {
      $("#errCoPhone").textContent = d.errPhone;
      ok = false;
    }
    if (state.buyerType === "company" && trn && !/^\d{15}$/.test(trn)) {
      $("#errCoTrn").textContent = d.errTrn;
      ok = false;
    }
    if (!areaPin) {
      $("#errCoAreaPin").textContent = d.errArea;
      ok = false;
    }

    if (!ok) return;

    const rand = Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const dateStr = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Dubai"
    }).format(now);

    state.lastOrder = {
      id: `RHF-${now.getFullYear()}-${rand}`,
      dateStr: `${dateStr} GST`,
      buyerType: state.buyerType,
      name,
      phone: phoneNorm.e164,
      company: state.buyerType === "company" ? company : "",
      trn: state.buyerType === "company" ? trn : "",
      emirate,
      areaPin,
      address,
      delivery: state.delivery,
      items: JSON.parse(JSON.stringify(state.cart)),
      totals: computeTotals()
    };

    state.drawerStep = "summary";
    renderDrawer();
  }

  function setPackMode(nextMode) {
    state.packMode = nextMode === "carton" ? "carton" : "single";
    if (state.packMode === "carton") {
      state.buyerType = "company";
    }
    renderChrome();
    renderProducts();
    if ($("#cartDrawer").classList.contains("is-open")) {
      renderDrawer();
    }
  }

  /* =========================================================
     Boot & Events
     ========================================================= */
  document.addEventListener("DOMContentLoaded", () => {
    renderChrome();
    renderFilters();
    renderProducts();

    // Language toggle (synced with main portal rehaf_lang)
    $("#langToggleBtn").addEventListener("click", () => {
      state.lang = state.lang === "en" ? "ar" : "en";
      localStorage.setItem("rehaf_lang", state.lang);
      renderChrome();
      renderFilters();
      renderProducts();
      renderDrawer();
    });

    // B2B / VAT Invoice toggle in header
    $("#b2bToggleBtn").addEventListener("click", () => {
      setPackMode(state.packMode === "carton" ? "single" : "carton");
    });

    $("#heroSwitchB2bBtn").addEventListener("click", () => {
      setPackMode(state.packMode === "carton" ? "single" : "carton");
    });

    $("#packSingleBtn").addEventListener("click", () => setPackMode("single"));
    $("#packCartonBtn").addEventListener("click", () => setPackMode("carton"));

    // Search
    $("#catalogSearch").addEventListener("input", (e) => {
      state.query = e.target.value || "";
      renderProducts();
    });

    // Reset filters
    $("#resetFiltersBtn").addEventListener("click", () => {
      state.category = "all";
      state.spec = "all";
      state.query = "";
      $("#catalogSearch").value = "";
      renderFilters();
      renderProducts();
    });

    // Drawer open / close
    $("#openCartBtn").addEventListener("click", () => {
      if (state.drawerStep === "summary" && !state.lastOrder) {
        state.drawerStep = "cart";
      }
      openDrawer();
    });

    document.querySelectorAll("[data-close-drawer='1']").forEach((el) => {
      el.addEventListener("click", closeDrawer);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $("#cartDrawer").classList.contains("is-open")) {
        closeDrawer();
      }
    });

    // Delivery option change
    document.querySelectorAll('input[name="deliveryOpt"]').forEach((r) => {
      r.addEventListener("change", (e) => {
        state.delivery = e.target.value;
        renderDrawer();
      });
    });

    // Buyer type buttons
    $("#buyerIndBtn").addEventListener("click", () => {
      state.buyerType = "individual";
      renderDrawer();
    });
    $("#buyerCompBtn").addEventListener("click", () => {
      state.buyerType = "company";
      renderDrawer();
    });

    // Back to cart
    $("#backToCartBtn").addEventListener("click", () => {
      state.drawerStep = "cart";
      renderDrawer();
    });

    // Drawer primary action (Step 1 -> Step 2, Step 2 -> Step 3)
    $("#drawerPrimaryBtn").addEventListener("click", () => {
      if (!state.cart.length) return;
      if (state.drawerStep === "cart") {
        state.drawerStep = "checkout";
        renderDrawer();
      } else if (state.drawerStep === "checkout") {
        handleCheckoutSubmit();
      }
    });

    // Copy summary
    $("#copyOrderBtn").addEventListener("click", async () => {
      if (!state.lastOrder) return;
      const text = buildOrderSummaryText(state.lastOrder);
      try {
        await navigator.clipboard.writeText(text);
        $("#copyOrderBtn").textContent = t().copiedBtn;
        setTimeout(() => {
          $("#copyOrderBtn").textContent = t().copyBtn;
        }, 1200);
      } catch {
        // clipboard unavailable
      }
    });

    // Print / Save PDF
    $("#printOrderBtn").addEventListener("click", () => {
      window.print();
    });

    // Clear cart & start new order
    $("#startNewOrderBtn").addEventListener("click", () => {
      state.cart = [];
      state.lastOrder = null;
      state.drawerStep = "cart";
      saveCart();
      renderChrome();
      renderDrawer();
      closeDrawer();
    });
  });
})();
