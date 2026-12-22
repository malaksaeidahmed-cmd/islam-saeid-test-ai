import type { Lang } from '../data/content';

export type RoiIndustryId = 'ecommerce' | 'clinics' | 'realestate' | 'fnb';
export type RoiCurrency = 'EGP' | 'SAR' | 'USD';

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
      case 'tools':
        return item
          ? `أهلاً إسلام، شوفت أداة "${item}" في مختبر الأدوات وحابب أتناقش معاك في إدارة إعلاناتنا.`
          : 'أهلاً إسلام، شوفت مختبر الأدوات وحابب أتناقش معاك في إدارة إعلاناتنا.';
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
        : "Hi Islam, I ran your ROI Estimator and would like to map out our campaign plan.";
    case 'tools':
      return item
        ? `Hi Islam, I checked out "${item}" in your Tools Lab and would like to discuss managing our ads.`
        : 'Hi Islam, I saw your Free Tools Lab and would love to discuss scaling our brand.';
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

  // Slight efficiency bonus at higher scale budgets (better algorithm data density)
  const scaleFactor = budgetInEgp >= 100000 ? 1.12 : budgetInEgp >= 50000 ? 1.05 : 1.0;

  const minRoas = Number((bench.minRoas * scaleFactor).toFixed(1));
  const maxRoas = Number((bench.maxRoas * scaleFactor).toFixed(1));
  const minRevenue = Math.round(safeBudget * minRoas);
  const maxRevenue = Math.round(safeBudget * maxRoas);

  const estimatedLeadsMin = Math.max(10, Math.round(budgetInEgp / bench.cplEgpMax));
  const estimatedLeadsMax = Math.max(estimatedLeadsMin + 15, Math.round(budgetInEgp / bench.cplEgpMin));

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

export function matchPitchAssistantAnswer(
  query: string,
  lang: Lang
): { answer: string; topicLabel: string } {
  const q = query.trim().toLowerCase();

  const isBudget = /ميزاني|سعر|تكلف|كام|budget|cost|price|minimum|retainer|spend/.test(q);
  const isMarket = /سعودي|خليج|مصر|دبي|كويت|قطر|ksa|saudi|gcc|gulf|egypt|remote/.test(q);
  const isEvent = /فعالي|ايفنت|مؤتمر|قمة|event|summit|expo|eventocity|tofas/.test(q);
  const isRoas = /roas|عائد|مبيعات|نتائج|ضمان|30x|results|sales|leads/.test(q);
  const isSpeed = /وقت|مدة|امتى|نبدأ|launch|fast|timeline|start|days/.test(q);

  if (isBudget) {
    return lang === 'ar'
      ? {
          topicLabel: 'الميزانية الإعلانية والتسعير',
          answer:
            'نقدر نبدأ من 15,000 ج.م شهريًا في مصر أو $500–$1,000 في الخليج لاختبار النتائج وبناء قاعدة بيانات قوية. بعد أول أسبوعين بنوسّع الإنفاق تدريجيًا على الإعلانات الكسبانة فقط.',
        }
      : {
          topicLabel: 'Minimum Budget & Pricing',
          answer:
            'Campaigns typically start from EGP 15,000/mo in Egypt or $500–$1,000/mo in the GCC to gather clean algorithm data. Once winning creatives validate, we scale spend profitably.',
        };
  }

  if (isMarket) {
    return lang === 'ar'
      ? {
          topicLabel: 'العمل في مصر والسعودية والخليج',
          answer:
            'أيوة، بشتغل بشكل يومي مع براندات في مصر والسعودية والكويت والخليج منذ 2021 بعائد وصل لـ 8x ROAS. كل سوق ليه لهجته وتسعيره وسلوك الشراء الخاص بيه وبنبني الإعلانات على أساسه.',
        }
      : {
          topicLabel: 'Egypt, KSA & GCC Markets',
          answer:
            'Yes — I manage campaigns across Egypt, Saudi Arabia, Kuwait, and the wider GCC since 2021 with up to 8x freelance ROAS. Every funnel is localized for dialect, pricing, and buying behavior.',
        };
  }

  if (isEvent) {
    return lang === 'ar'
      ? {
          topicLabel: 'تشغيل وإنتاج الفعاليات',
          answer:
            'من 2022 بقود تشغيل قمم وحفلات ومعارض كبرى على مستوى الجمهورية مع Eventocity ووكالات شريكة (زي قمم Business Empowerment وحفلات TOFAS). بنمسك التخطيط الميداني، توجيه الفرق، وإدارة الأزمات لحظة بلحظة.',
        }
      : {
          topicLabel: 'Live Event Operations',
          answer:
            'Since 2022 I lead nationwide summits, expos, and TOFAS ceremonies with Eventocity and partner agencies. Scope covers full floor operations, crew command, and live crisis control.',
        };
  }

  if (isRoas) {
    return lang === 'ar'
      ? {
          topicLabel: 'تحقيق عائد إعلاني حقيقي',
          answer:
            'النتائج زي 30x ROAS بتيجي من ربط الاستراتيجية البيعية، التوجيه الإبداعي، وتتبع Pixel/GA4 مع اختبارات A/B أسبوعية. بنقيس كل جنيه بيتصرف ونوقف الخسران فورًا.',
        }
      : {
          topicLabel: 'Verified ROAS & Results',
          answer:
            'Peak returns like 30x ROAS come from pairing strong commercial creative with Pixel/GA4 tracking and weekly A/B iteration. We cut wasted spend fast and double down on winning hooks.',
        };
  }

  if (isSpeed) {
    return lang === 'ar'
      ? {
          topicLabel: 'مدة التجهيز والانطلاق',
          answer:
            'بنراجع الحساب والبيكسل وخطة الإعلانات خلال 48–72 ساعة، وتنطلق أول حملة منظمة في أقل من أسبوع. ابعتلي نشاطك على واتساب وهبعتلك خطة مبدئية النهاردة.',
        }
      : {
          topicLabel: 'Launch Timeline',
          answer:
            'Account audit, Pixel setup, and creative roadmap wrap within 48–72 hours, with live campaigns launching in under a week. Message me your brand on WhatsApp for a fast action plan.',
        };
  }

  return lang === 'ar'
    ? {
        topicLabel: query.trim() || 'استشارة سريعة للبراند',
        answer:
          'سؤال ممتاز — عشان أديك رقم وخطة دقيقة تناسب نشاطك وميزانيتك، ابعتلي تفاصيل براندك مباشرة على واتساب وهرد عليك بنفس اليوم بخطوات عملية واضحة.',
      }
    : {
        topicLabel: query.trim() || 'Quick Brand Consultation',
        answer:
          'Great question — to give you an accurate roadmap for your niche and budget, send your brand details on WhatsApp and I will reply the same day with concrete next steps.',
      };
}
