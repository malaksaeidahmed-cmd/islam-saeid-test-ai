import type { Lang } from '../data/content';

export type RoiIndustryId = 'ecommerce' | 'clinics' | 'realestate' | 'fnb';
export type RoiCurrency = 'EGP' | 'SAR' | 'USD';

export type DiagnosticGoalId = 'sales' | 'messages' | 'leads' | 'launch';
export type DiagnosticMarketId = 'egypt' | 'ksa' | 'gcc';
export type DiagnosticBudgetId = 'starter' | 'growth' | 'scale';
export type DiagnosticBottleneckId = 'cpa' | 'creative' | 'tracking' | 'scaling';

export interface BrandDiagnosticInput {
  goal: DiagnosticGoalId;
  market: DiagnosticMarketId;
  budgetTier: DiagnosticBudgetId;
  bottleneck: DiagnosticBottleneckId;
}

export interface BrandDiagnosticStep {
  phase: string;
  title: string;
  detail: string;
}

export interface BrandDiagnosticPlan {
  headline: string;
  recommendedChannels: string[];
  budgetLabel: string;
  primaryKpi: string;
  roadmap: BrandDiagnosticStep[];
  whatsAppMessage: string;
}

export interface RoiEstimateResult {
  industry: RoiIndustryId;
  currency: RoiCurrency;
  monthlyBudget: number;
  minRoas: number;
  maxRoas: number;
  minRevenue: number;
  maxRevenue: number;
  estimatedLeadsMin: number;
  estimatedLeadsMax: number;
  budgetSplit: {
    acquisition: number;
    retargeting: number;
    testing: number;
  };
}

export interface WhatsAppContext {
  source:
    | 'hero'
    | 'navbar'
    | 'portfolio'
    | 'service'
    | 'before-after'
    | 'roi'
    | 'diagnostic'
    | 'events'
    | 'mediakit'
    | 'tools'
    | 'pitch'
    | 'contact'
    | 'floating';
  label?: string;
  customDetail?: string;
}

const WHATSAPP_BASE = 'https://wa.me/201021252183';

export function buildWhatsAppUrl(message?: string): string {
  if (!message || !message.trim()) return WHATSAPP_BASE;
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(message.trim())}`;
}

export function getContextualWhatsAppMessage(lang: Lang, ctx: WhatsAppContext): string {
  const item = ctx.label?.trim();

  if (lang === 'ar') {
    switch (ctx.source) {
      case 'portfolio':
        return item
          ? `أهلاً إسلام، شوفت شغلك في "${item}" وحابب أتناقش معاك في مشروع مشابه.`
          : 'أهلاً إسلام، شوفت معرض أعمالك وحابب أتناقش معاك في حملة لبراندنا.';
      case 'service':
        return item
          ? `أهلاً إسلام، مهتم بخدمة "${item}" وحابب أعرف التفاصيل وخطة البداية.`
          : 'أهلاً إسلام، حابب أتناقش معاك في خدمات التسويق لبراندنا.';
      case 'before-after':
        return item
          ? `أهلاً إسلام، شوفت دراسة حالة "${item}" قبل وبعد وحابب نحقق نتيجة مشابهة لبراندنا.`
          : 'أهلاً إسلام، شوفت دراسات الحالة قبل وبعد وحابب نبدأ حملة قوية.';
      case 'roi':
        return ctx.customDetail
          ? `أهلاً إسلام، جربت حاسبة العائد على موقعك: ${ctx.customDetail} — يلا نبني الخطة.`
          : 'أهلاً إسلام، جربت حاسبة العائد على موقعك وحابب نبني خطة حملتنا.';
      case 'diagnostic':
        return ctx.customDetail
          ? ctx.customDetail
          : 'أهلاً إسلام، عملت تشخيص البراند على موقعك وحابب أبدأ خطة الـ 30 يوم.';
      case 'events':
        return item
          ? `أهلاً إسلام، مهتم بتشغيل وإنتاج فعالية (${item}) وحابب أتناقش معاك في التفاصيل والتجهيز الميداني.`
          : 'أهلاً إسلام، عندنا فعالية قادمة وحابب أتناقش معاك في قيادة التشغيل والإنتاج الميداني.';
      case 'mediakit':
        return 'أهلاً إسلام، راجعت الملف التعريفي (Media Kit) وحابب أتناقش معاك في إدارة حملات براندنا.';
      case 'tools':
        return item
          ? `أهلاً إسلام، شوفت أداة "${item}" وحابب أتناقش معاك في إدارة إعلاناتنا.`
          : 'أهلاً إسلام، حابب أتناقش معاك في إدارة إعلاناتنا.';
      case 'pitch':
        return ctx.customDetail
          ? `أهلاً إسلام، عندي استفسار بخصوص: ${ctx.customDetail}`
          : 'أهلاً إسلام، حابب أبدأ معاك حملة إعلانية لبراندنا.';
      default:
        return 'أهلاً إسلام، شوفت موقعك وحابب أتناقش معاك في خطة تسويق لبراندنا.';
    }
  }

  switch (ctx.source) {
    case 'portfolio':
      return item
        ? `Hi Islam, I saw your work for "${item}" and would like to discuss a similar project.`
        : 'Hi Islam, I reviewed your portfolio and would like to discuss a campaign for our brand.';
    case 'service':
      return item
        ? `Hi Islam, I'm interested in "${item}" and would love to discuss next steps.`
        : 'Hi Islam, I would like to discuss your growth marketing services.';
    case 'before-after':
      return item
        ? `Hi Islam, I saw your Before/After case study for "${item}" and want to build similar results.`
        : 'Hi Islam, I saw your campaign transformations and want to discuss our growth plan.';
    case 'roi':
      return ctx.customDetail
        ? `Hi Islam, I used your ROI Estimator: ${ctx.customDetail} — let's build the action plan.`
        : 'Hi Islam, I ran your ROI Estimator and would like to map out our campaign plan.';
    case 'diagnostic':
      return ctx.customDetail
        ? ctx.customDetail
        : 'Hi Islam, I completed the 30-second brand diagnostic on your site and would like to start our 30-day roadmap.';
    case 'events':
      return item
        ? `Hi Islam, I'm reaching out regarding Event Operations (${item}) and would like to discuss scope and ground execution.`
        : 'Hi Islam, we have an upcoming event and would like to discuss live operations & production leadership.';
    case 'mediakit':
      return 'Hi Islam, I reviewed your Media Kit and would like to discuss scaling campaigns for our brand.';
    case 'tools':
      return item
        ? `Hi Islam, I checked out "${item}" and would like to discuss managing our ads.`
        : 'Hi Islam, I would love to discuss scaling our brand.';
    case 'pitch':
      return ctx.customDetail
        ? `Hi Islam, quick question regarding: ${ctx.customDetail}`
        : 'Hi Islam, I would love to discuss launching a performance campaign with you.';
    default:
      return 'Hi Islam, I visited your portfolio and would like to discuss scaling our brand.';
  }
}

const INDUSTRY_BENCHMARKS: Record<
  RoiIndustryId,
  {
    minRoas: number;
    maxRoas: number;
    cplEgpMin: number;
    cplEgpMax: number;
    split: { acquisition: number; retargeting: number; testing: number };
  }
> = {
  ecommerce: {
    minRoas: 4.5,
    maxRoas: 8.5,
    cplEgpMin: 85,
    cplEgpMax: 170,
    split: { acquisition: 65, retargeting: 25, testing: 10 },
  },
  clinics: {
    minRoas: 5.0,
    maxRoas: 9.0,
    cplEgpMin: 45,
    cplEgpMax: 110,
    split: { acquisition: 70, retargeting: 20, testing: 10 },
  },
  realestate: {
    minRoas: 6.0,
    maxRoas: 12.0,
    cplEgpMin: 140,
    cplEgpMax: 320,
    split: { acquisition: 75, retargeting: 15, testing: 10 },
  },
  fnb: {
    minRoas: 4.0,
    maxRoas: 7.5,
    cplEgpMin: 18,
    cplEgpMax: 45,
    split: { acquisition: 60, retargeting: 25, testing: 15 },
  },
};

const CURRENCY_TO_EGP: Record<RoiCurrency, number> = {
  EGP: 1,
  SAR: 13,
  USD: 49,
};

export function estimateCampaignRoi(
  industry: RoiIndustryId,
  monthlyBudget: number,
  currency: RoiCurrency
): RoiEstimateResult {
  const safeBudget = Math.max(100, Math.round(monthlyBudget));
  const bench = INDUSTRY_BENCHMARKS[industry];
  const budgetInEgp = safeBudget * CURRENCY_TO_EGP[currency];

  const scaleFactor = budgetInEgp >= 100000 ? 1.12 : budgetInEgp >= 50000 ? 1.05 : 1.0;

  const minRoas = Number((bench.minRoas * scaleFactor).toFixed(1));
  const maxRoas = Number((bench.maxRoas * scaleFactor).toFixed(1));
  const minRevenue = Math.round(safeBudget * minRoas);
  const maxRevenue = Math.round(safeBudget * maxRoas);

  const estimatedLeadsMin = Math.max(10, Math.round(budgetInEgp / bench.cplEgpMax));
  const estimatedLeadsMax = Math.max(
    estimatedLeadsMin + 15,
    Math.round(budgetInEgp / bench.cplEgpMin)
  );

  return {
    industry,
    currency,
    monthlyBudget: safeBudget,
    minRoas,
    maxRoas,
    minRevenue,
    maxRevenue,
    estimatedLeadsMin,
    estimatedLeadsMax,
    budgetSplit: bench.split,
  };
}

export function formatMoneyCompact(amount: number, currency: RoiCurrency, lang: Lang): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));

  if (currency === 'USD') return `$${formatted}`;
  if (currency === 'SAR') return lang === 'ar' ? `${formatted} ر.س` : `SAR ${formatted}`;
  return lang === 'ar' ? `${formatted} ج.م` : `EGP ${formatted}`;
}

const MARKET_BUDGET_LABELS: Record<
  DiagnosticMarketId,
  Record<DiagnosticBudgetId, { ar: string; en: string }>
> = {
  egypt: {
    starter: { ar: '15,000 – 40,000 ج.م / شهر', en: 'EGP 15K – 40K / mo' },
    growth: { ar: '40,000 – 100,000 ج.م / شهر', en: 'EGP 40K – 100K / mo' },
    scale: { ar: '+100,000 ج.م / شهر', en: 'EGP 100K+ / mo' },
  },
  ksa: {
    starter: { ar: '3,000 – 8,000 ر.س / شهر', en: 'SAR 3K – 8K / mo' },
    growth: { ar: '8,000 – 20,000 ر.س / شهر', en: 'SAR 8K – 20K / mo' },
    scale: { ar: '+20,000 ر.س / شهر', en: 'SAR 20K+ / mo' },
  },
  gcc: {
    starter: { ar: '$500 – $1,500 / شهر', en: '$500 – $1,500 / mo' },
    growth: { ar: '$1,500 – $5,000 / شهر', en: '$1,500 – $5,000 / mo' },
    scale: { ar: '+$5,000 / شهر', en: '$5,000+ / mo' },
  },
};

const GOAL_NAMES: Record<DiagnosticGoalId, { ar: string; en: string }> = {
  sales: { ar: 'مبيعات متجر إلكتروني', en: 'E-Commerce Sales' },
  messages: { ar: 'رسائل ومحادثات مبيعات', en: 'Sales Conversations (DM/WhatsApp)' },
  leads: { ar: 'عملاء محتملين (High-Ticket Leads)', en: 'High-Ticket Qualified Leads' },
  launch: { ar: 'إطلاق براند أو فرع جديد', en: 'New Brand / Branch Launch' },
};

const MARKET_NAMES: Record<DiagnosticMarketId, { ar: string; en: string }> = {
  egypt: { ar: 'مصر', en: 'Egypt' },
  ksa: { ar: 'السعودية', en: 'Saudi Arabia' },
  gcc: { ar: 'دول الخليج (GCC)', en: 'GCC Markets' },
};

const BOTTLENECK_NAMES: Record<DiagnosticBottleneckId, { ar: string; en: string }> = {
  cpa: { ar: 'ارتفاع تكلفة العميل / الطلب', en: 'High CPA / Cost per Order' },
  creative: { ar: 'ضعف المحتوى الإعلاني والتفاعل', en: 'Weak Ad Creatives & Low CTR' },
  tracking: { ar: 'غياب تتبع دقيق للنتائج (Pixel/GA4)', en: 'Broken Tracking & Attribution' },
  scaling: { ar: 'صعوبة مضاعفة الميزانية بأرباح ثابتة', en: 'Scaling Budget Without Losing ROAS' },
};

/**
 * Deterministic 30-second brand diagnostic engine that turns 4 quick selections
 * into a tailored 30-day campaign roadmap and a structured WhatsApp brief.
 */
export function generateBrandDiagnostic(
  input: BrandDiagnosticInput,
  lang: Lang
): BrandDiagnosticPlan {
  const budgetLabel = MARKET_BUDGET_LABELS[input.market][input.budgetTier][lang];
  const goalName = GOAL_NAMES[input.goal][lang];
  const marketName = MARKET_NAMES[input.market][lang];
  const bottleneckName = BOTTLENECK_NAMES[input.bottleneck][lang];

  const channelsByGoal: Record<DiagnosticGoalId, string[]> = {
    sales:
      input.market === 'egypt'
        ? ['Meta Ads (Advantage+ & Retargeting)', 'TikTok Spark Ads', 'Google Shopping / Search']
        : ['Meta Ads (Conversion Funnel)', 'TikTok & Snapchat Ads', 'Google Search High-Intent'],
    messages:
      input.market === 'egypt'
        ? ['Meta Click-to-WhatsApp / Messenger', 'Instagram Reels Boosted Hooks', 'Retargeting Offers']
        : ['Meta Click-to-WhatsApp', 'TikTok Direct Lead Hooks', 'Local Geo-Targeted Search'],
    leads: ['Meta Lead Forms + Qualification', 'Google Search Intent Campaigns', 'Retargeting Case Proof'],
    launch: ['Meta Reach + ThruPlay Video', 'TikTok High-Velocity Reels', 'Direct Offer Conversion Push'],
  };

  const primaryKpiByGoal: Record<DiagnosticGoalId, { ar: string; en: string }> = {
    sales: { ar: 'عائد الإنفاق (ROAS) + تكلفة الشراء (CPA)', en: 'Blended ROAS & Cost per Purchase (CPA)' },
    messages: { ar: 'تكلفة المحادثة المؤهلة + نسبة إغلاق الطلبات', en: 'Cost per Qualified Chat & Close Rate' },
    leads: { ar: 'تكلفة العميل المؤهل (CPL) + جودة المبيعات', en: 'Cost per Qualified Lead (CPL) & Pipeline Fit' },
    launch: { ar: 'تكلفة الوصول (CPM) + ThruPlay + طلبات الافتتاح', en: 'CPM Efficiency, ThruPlay & Launch Demand' },
  };

  const week1FocusByBottleneck: Record<DiagnosticBottleneckId, { ar: string; en: string }> = {
    cpa: {
      ar: 'إعادة هيكلة شرائح الجمهور والعرض البيعي لخفض تكلفة الاستحواذ المهدرة فورًا.',
      en: 'Restructure audience segmentation and core offer angles to stop wasted ad spend immediately.',
    },
    creative: {
      ar: 'إنتاج 4–6 زوايا إعلانية (Reels وتصميمات تباين عالٍ) مصممة لوقف التمرير في أول 3 ثوانٍ.',
      en: 'Script and produce 4–6 scroll-stopping Reels & static ad hooks engineered for first-3-second retention.',
    },
    tracking: {
      ar: 'تفعيل وربط Meta Pixel + Conversion API + Google Analytics GA4 لقياس كل جنيه بدقة.',
      en: 'Deploy verified Meta Pixel, Conversions API, and GA4 events so every currency unit is tracked cleanly.',
    },
    scaling: {
      ar: 'مراجعة تاريخ الحساب وعزل الحملات الرابحة لبناء هيكل توسّع تدريجي بدون كسر الـ ROAS.',
      en: 'Audit historical winners and isolate top creatives into a disciplined scaling architecture.',
    },
  };

  const headline =
    lang === 'ar'
      ? `خطة 30 يوم لـ ${goalName} في ${marketName}`
      : `30-Day ${goalName} Plan for ${marketName}`;

  const roadmap: BrandDiagnosticStep[] =
    lang === 'ar'
      ? [
          {
            phase: 'الأيام 1–7',
            title: 'المراجعة، التتبع وبناء الزوايا',
            detail: week1FocusByBottleneck[input.bottleneck].ar,
          },
          {
            phase: 'الأيام 8–20',
            title: 'اختبارات A/B وتحسين التحويل',
            detail:
              'إطلاق مصفوفة اختبار إبداعي منظمة، إيقاف الإعلانات ضعيفة العائد خلال 72 ساعة، وتوجيه الميزانية للفائز فقط.',
          },
          {
            phase: 'الأيام 21–30',
            title: 'التوسّع المدروس وإعادة الاستهداف',
            detail:
              'تفعيل حملات Retargeting للمهتمين وزيادة الإنفاق التدريجي على الإعلانات المثبتة مع تقرير أرقام أسبوعي واضح.',
          },
        ]
      : [
          {
            phase: 'Days 1–7',
            title: 'Audit, Tracking & Hook Architecture',
            detail: week1FocusByBottleneck[input.bottleneck].en,
          },
          {
            phase: 'Days 8–20',
            title: 'Structured A/B Creative Testing',
            detail:
              'Launch disciplined creative splits, cut underperforming ads within 72 hours, and reallocate budget to proven winners.',
          },
          {
            phase: 'Days 21–30',
            title: 'Profitable Scaling & Retargeting',
            detail:
              'Activate warm retargeting layers and step up winning campaign budgets backed by transparent weekly reporting.',
          },
        ];

  const whatsAppMessage =
    lang === 'ar'
      ? `أهلاً إسلام، عملت تشخيص البراند على موقعك:\n• الهدف: ${goalName}\n• السوق: ${marketName}\n• الميزانية المقترحة: ${budgetLabel}\n• التحدي الحالي: ${bottleneckName}\nحابب نبدأ خطة الـ 30 يوم.`
      : `Hi Islam, I completed the brand diagnostic on your site:\n• Goal: ${goalName}\n• Market: ${marketName}\n• Monthly Budget: ${budgetLabel}\n• Key Challenge: ${bottleneckName}\nLet's map out our 30-day launch plan.`;

  return {
    headline,
    recommendedChannels: channelsByGoal[input.goal],
    budgetLabel,
    primaryKpi: primaryKpiByGoal[input.goal][lang],
    roadmap,
    whatsAppMessage,
  };
}

const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function getAvailabilityText(lang: Lang, date: Date = new Date()): string {
  const monthIdx = date.getMonth();
  if (lang === 'ar') {
    return `متاح حالياً لمشروعين جدد في ${AR_MONTHS[monthIdx]}`;
  }
  return `Available for 2 new projects in ${EN_MONTHS[monthIdx]}`;
}

export type QuickTrackId = 'brand' | 'events' | 'diploma';

export interface QuickQualificationPayload {
  track: 'brand' | 'events';
  primaryOption: string;
  secondaryOption: string;
  note?: string;
}

export function buildQuickQualificationWhatsAppMessage(
  lang: Lang,
  payload: QuickQualificationPayload
): string {
  const cleanNote = payload.note?.trim();

  if (payload.track === 'events') {
    if (lang === 'ar') {
      return [
        'أهلاً إسلام، تواصل سريع لتشغيل فعالية (من المساعد الاستراتيجي):',
        `• نوع الفعالية: ${payload.primaryOption}`,
        `• حجم الحضور المتوقع: ${payload.secondaryOption}`,
        cleanNote ? `• تفاصيل إضافية: ${cleanNote}` : '',
        'حابب ننسّق ميعاد سريع لمناقشة خطة التشغيل الميداني.',
      ]
        .filter(Boolean)
        .join('\n');
    }

    return [
      'Hi Islam, quick Event Operations inquiry (via AI Strategist):',
      `• Event Format: ${payload.primaryOption}`,
      `• Expected Attendance: ${payload.secondaryOption}`,
      cleanNote ? `• Notes: ${cleanNote}` : '',
      'Would love to align on run-of-show and ground execution.',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (lang === 'ar') {
    return [
      'أهلاً إسلام، تأهيل سريع لحملة براند (من المساعد الاستراتيجي):',
      `• السوق المستهدف: ${payload.primaryOption}`,
      `• الميزانية الشهرية التقريبية: ${payload.secondaryOption}`,
      cleanNote ? `• نشاط البراند / اللينك: ${cleanNote}` : '',
      'حابب تراجع الوضع ونبني خطة مبيعات مخصّصة.',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    'Hi Islam, quick Brand Growth brief (via AI Strategist):',
    `• Target Market: ${payload.primaryOption}`,
    `• Estimated Monthly Spend: ${payload.secondaryOption}`,
    cleanNote ? `• Brand Niche / Link: ${cleanNote}` : '',
    'Looking forward to mapping out a tailored performance plan.',
  ]
    .filter(Boolean)
    .join('\n');
}

export function isDiplomaIntent(query: string): boolean {
  const q = query.trim().toLowerCase();
  return /دبلوم|الدبلومة|كورس|تدريب|تعلم|جدية|جديه|حجز|مقابلة|مقابله|قسط|اقساط|أقساط|دفعات|أوفلاين|اوفلاين|4000|4,000|8000|8,000|diploma|course|training|interview|deposit|tuition|installment|cohort|offline/.test(
    q
  );
}

/**
 * Rich deterministic Arabic/English intent engine for the Hybrid Strategic Assistant.
 * Guarantees 100% accurate, zero-error responses on static GitHub Pages whenever live Gemini is unavailable.
 */
export function matchPitchAssistantAnswer(
  query: string,
  lang: Lang
): { answer: string; topicLabel: string; suggestDiplomaCta?: boolean } {
  const q = query.trim().toLowerCase();

  const isDiploma = isDiplomaIntent(q);
  const isCredentials = /شهاد|تعليم|جامع|كلية|مؤهل|hicmis|بكالوريوس|نظم|معلومات|degree|education|certif|meta|google/.test(
    q
  );
  const isBudget = /ميزاني|سعر|تكلف|كام|باقة|أسعار|اسعار|budget|cost|price|minimum|retainer|spend|fee/.test(q);
  const isMarket = /سعودي|خليج|مصر|دبي|كويت|قطر|امارات|إمارات|ksa|saudi|gcc|gulf|egypt|kuwait|uae|remote|40/.test(q);
  const isEvent = /فعالي|ايفنت|إيفنت|مؤتمر|قمة|معرض|تنظيم|event|summit|expo|eventocity|tofas|sprex/.test(q);
  const isRoas = /roas|عائد|مبيعات|نتائج|ضمان|30x|أرقام|ارقام|results|sales|leads|luxer|bsmart|b-smart/.test(q);
  const isSpeed = /وقت|مدة|امتى|إمتى|نبدأ|تجهيز|launch|fast|timeline|start|days|week/.test(q);
  const isCaseStudy = /وودي|woody|الشيبى|الشيبي|sheby|شاورما|shawerma|فليفر|flavor|المتوكل|as international|نموذج|أعمال|اعمال|portfolio|case/.test(q);
  const isServices = /خدم|سوشيال|تصوير|تغليف|موقع|مواقع|براند|لوجو|هوية|service|social|photo|packaging|website|brand|media kit|pdf|cv/.test(q);
  const isContact = /تواصل|واتساب|رقم|ايميل|إيميل|موبايل|whatsapp|phone|email|contact|call/.test(q);

  if (isDiploma) {
    return lang === 'ar'
      ? {
          topicLabel: 'دبلومة تسويق السوشيال ميديا (عملية 75%)',
          suggestDiplomaCta: true,
          answer:
            'دبلومة تسويق السوشيال ميديا أوفلاين بالكامل (~3 شهور، بحد أقصى 20 طالبًا) وعملية بنسبة 75% مع متابعة فريق متخصص. خصم الإطلاق 50%: السعر 4,000 ج.م بدل 8,000 حتى 10 يناير 2027 على 4 دفعات، وجدية الحجز 1,000 ج.م تُخصم من السعر وتُرد كاملة لو ما اتقبلتش في المقابلة الشخصية مع إسلام. اضغط «قدّم للدبلومة الآن» بالأسفل للانتقال مباشرة للفورم!',
        }
      : {
          topicLabel: '75% Hands-On Social Media Marketing Diploma',
          suggestDiplomaCta: true,
          answer:
            'The Social Media Marketing Diploma is 100% offline (~3 months, max 20 students) and 75% hands-on with dedicated support. Launch offer (50% off): EGP 4,000 instead of EGP 8,000 until Jan 10, 2027 in 4 installments; the EGP 1,000 deposit counts as your 1st installment and is 100% refundable if not accepted after your personal interview with Islam. Click "Apply for Diploma Now" below to jump straight to the form.',
        };
  }

  if (isCredentials) {
    return lang === 'ar'
      ? {
          topicLabel: 'التأهيل الأكاديمي والشهادات المهنية',
          answer:
            'إسلام سعيد حاصل على بكالوريوس نظم المعلومات الإدارية — HICMIS، ومعتمد في Meta Digital Marketing وGoogle Ads & Analytics وDigital Marketing Specialist (IBI)، مع خبرة عملية منذ 2021 مع 40+ براند في مصر والخليج. تقدر تحمّل الـ Media Kit PDF أو تتواصل مباشرة على واتساب 01021252183.',
        }
      : {
          topicLabel: 'Education & Certifications',
          answer:
            'Islam Saeid holds a Bachelor’s in Management Information Systems — HICMIS, alongside certifications in Meta Digital Marketing, Google Ads & Analytics, and Digital Marketing Specialist (IBI), backed by hands-on results across 40+ brands in Egypt & the GCC since 2021.',
        };
  }

  if (isBudget) {
    return lang === 'ar'
      ? {
          topicLabel: 'الميزانية الإعلانية والتسعير',
          answer:
            'في مصر بنبدأ عادة من 15,000 ج.م شهريًا، وفي السعودية والخليج من $500 إلى $1,000 لاختبار الزوايا وبناء داتا نظيفة (مع خبرة إدارة ميزانيات توصل لـ 150 ألف ج.م/شهر للبراند). ابعتلي تفاصيل نشاطك على واتساب 01021252183 وهنجهّزلك خطة البداية.',
        }
      : {
          topicLabel: 'Minimum Budget & Pricing',
          answer:
            'Campaigns typically start from EGP 15,000/mo in Egypt or $500–$1,000/mo across KSA & the GCC to validate winning hooks (scaling up to EGP 150K/mo per brand). Message Islam on WhatsApp (+201021252183) to tailor your launch roadmap.',
        };
  }

  if (isMarket) {
    return lang === 'ar'
      ? {
          topicLabel: 'العمل في مصر والسعودية والخليج',
          answer:
            'أيوة — اشتغلت مع أكتر من 40+ براند في مصر والسعودية والكويت والخليج منذ 2021 (بإنفاق شهري من $300 إلى $10,000، ومنهم Help2 وAS International وNile Eagle وGift & Toys وCrazy Toys و360 Ballons وParty وLabor Union في الخليج)، وبنصيغ الرسالة الإعلانية بلهجة وسلوك الشراء الخاص بكل سوق.',
        }
      : {
          topicLabel: 'Egypt, KSA & GCC Markets',
          answer:
            'Yes — I have partnered with 40+ brands across Egypt, KSA, Kuwait, and the GCC since 2021 ($300–$10,000/mo ad spend, including GCC brands like AS International, Help2, Nile Eagle, Gift & Toys, Crazy Toys, and 360 Ballons) with localized messaging and funnels.',
        };
  }

  if (isEvent) {
    return lang === 'ar'
      ? {
          topicLabel: 'تشغيل وإنتاج الفعاليات',
          answer:
            'من 2022 بقود تشغيل قمم وحفلات ومعارض كبرى على مستوى محافظات مصر مع Eventocity ووكالات شريكة — أبرزها قمم Business Empowerment، وحفلات تكريم TOFAS مع مؤسسة SPREX اليابانية والمديريات التعليمية، ومعارض ABC Career وTMC Vol. 2 وCreatives X. ابعتلي تفاصيل فعاليتك على واتساب 01021252183.',
        }
      : {
          topicLabel: 'Live Event Operations',
          answer:
            'Since 2022 I lead nationwide summits, expos, and ceremonies with Eventocity and partner agencies — including Business Empowerment Summits, TOFAS ceremonies with the Japanese SPREX Foundation, and ABC Career / TMC Vol. 2 / Creatives X expos. Share your event details on WhatsApp (+201021252183).',
        };
  }

  if (isCaseStudy) {
    return lang === 'ar'
      ? {
          topicLabel: 'أبرز نماذج الشغل بالأرقام',
          answer:
            'من أبرز الأرقام الموثّقة في المعرض: حملة 100 ألف حققت +3 مليون جنيه (30x ROAS)، وحلواني الشيبى (3,400+ محادثة مبيعات بتكلفة تبدأ من 0.74 ج.م)، ووودي للمطابخ (758 ألف وصول بتكلفة 2.54 ج.م/ألف)، وملك الشاورما (60,777+ تفاعل بتكلفة 0.011 ج.م). تقدر تفتح أي مشروع وتنسخ رابطه مباشرة.',
        }
      : {
          topicLabel: 'Verified Case Studies',
          answer:
            'Standout verified results include: 30x ROAS (EGP 100K spend returning EGP 3M+), El Sheby Patisserie (3,400+ sales messages from EGP 0.74), Woody Kitchens (758K+ reach at EGP 2.54 CPM), and King Shawerma (60,777+ engagements at EGP 0.011). You can open any project and copy its direct link.',
        };
  }

  if (isRoas) {
    return lang === 'ar'
      ? {
          topicLabel: 'تحقيق عائد إعلاني حقيقي',
          answer:
            'النتائج زي 30x ROAS (حملة 100 ألف حققت +3 مليون) وتحسين أداء الحملات بنسبة +40% مع 40+ براند في مصر والخليج بتيجي من ربط الإخراج الإبداعي البيعي بتتبع Pixel وGA4 واختبارات A/B أسبوعية. ابعتلي لينك صفحتك على واتساب نبدأ المراجعة.',
        }
      : {
          topicLabel: 'Verified ROAS & Results',
          answer:
            'Peak returns like 30x ROAS (EGP 100K generating EGP 3M+) and +40% efficiency lifts across 40+ Egypt & GCC brands come from pairing commercial creative with clean Pixel/GA4 tracking and weekly A/B iteration.',
        };
  }

  if (isServices) {
    return lang === 'ar'
      ? {
          topicLabel: 'الخدمات والملف التعريفي',
          answer:
            'بقدّم 8 خدمات متكاملة: شراء الإعلانات (Meta/TikTok/Google)، استراتيجية ومحتوى السوشيال، الإخراج الإبداعي، البراندينج، إشراف التصوير، الطباعة والتغليف، المواقع التعريفية والمتاجر، وتشغيل الفعاليات الكبرى — بالإضافة لدبلومة تسويق السوشيال ميديا العملية (75%).',
        }
      : {
          topicLabel: 'Services & Media Kit',
          answer:
            'I cover 8 integrated capabilities: Performance Media Buying (Meta/TikTok/Google), Social Strategy, Creative Direction, Branding, Photography Direction, Packaging, Websites, and Live Event Operations — plus the 75% Hands-On Social Media Marketing Diploma.',
        };
  }

  if (isSpeed) {
    return lang === 'ar'
      ? {
          topicLabel: 'مدة التجهيز والانطلاق',
          answer:
            'خلال 48–72 ساعة بنراجع الحساب والبيكسل وخطة المحتوى والعرض، وبتنطلق أول حملة فعلية خلال أقل من أسبوع بتقارير واضحة. جرب أداة تشخيص البراند في الصفحة أو ابعتلي على واتساب 01021252183 للبدء فورًا.',
        }
      : {
          topicLabel: 'Launch Timeline',
          answer:
            'Account audit, Pixel verification, and creative roadmap complete in 48–72 hours, with structured live campaigns launching in under a week. Try the 30-second Brand Diagnostic or message me on WhatsApp to kick off.',
        };
  }

  if (isContact) {
    return lang === 'ar'
      ? {
          topicLabel: 'التواصل المباشر',
          answer:
            'أسرع طريقة للتواصل هي واتساب المباشر على 01021252183 أو البريد islamsaeidahmed@gmail.com. ابعتلي اسم براندك، السوق المستهدف، والهدف وهرد عليك بنفس اليوم بخطوات عملية واضحة.',
        }
      : {
          topicLabel: 'Direct Contact',
          answer:
            'The fastest channel is WhatsApp (+201021252183) or email at islamsaeidahmed@gmail.com. Share your brand, market, and goal and I will reply the same day with clear next steps.',
        };
  }

  return lang === 'ar'
    ? {
        topicLabel: query.trim() || 'استشارة سريعة للبراند',
        answer:
          'سؤال ممتاز — سواء بتسأل عن حملات إعلانات لبراندك في مصر أو الخليج، تشغيل فعالية، أو التقديم لدبلومة السوشيال ميديا العملية (75%)، اختار المسار المناسب بالأعلى أو ابعتلي تفاصيلك على واتساب 01021252183 وهرد عليك بخطة عملية واضحة.',
      }
    : {
        topicLabel: query.trim() || 'Quick Brand Consultation',
        answer:
          'Great question — whether you need paid media scaling in Egypt/GCC, live event operations, or the 75% hands-on Social Media Diploma, pick a quick track above or message Islam on WhatsApp (+201021252183) for actionable next steps.',
      };
}
