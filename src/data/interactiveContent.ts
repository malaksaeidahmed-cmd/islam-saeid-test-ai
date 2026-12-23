import type { BilingualText, WorkItem } from './content';
import type {
  DiagnosticBottleneckId,
  DiagnosticBudgetId,
  DiagnosticGoalId,
  DiagnosticMarketId,
  RoiIndustryId,
} from '../utils/conversion';

export interface BeforeAfterStudy {
  id: string;
  brand: BilingualText;
  market: BilingualText;
  beforeImage: string;
  afterImage: string;
  beforeLabel: BilingualText;
  afterLabel: BilingualText;
  beforeNote: BilingualText;
  afterNote: BilingualText;
  headlineMetric: BilingualText;
}

export interface PitchFaqItem {
  id: string;
  question: BilingualText;
  answer: BilingualText;
}

export interface WorkDeepDive {
  challenge: BilingualText;
  strategy: BilingualText;
  deliverables: BilingualText;
}

export interface EventOpsMetric {
  id: string;
  value: BilingualText;
  label: BilingualText;
  detail: BilingualText;
}

export interface EventOpsCapability {
  id: string;
  tab: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  bullets: BilingualText[];
}

export const BEFORE_AFTER_STUDIES: BeforeAfterStudy[] = [
  {
    id: 'case-el-sheby',
    brand: { ar: 'حلواني الشيبى', en: 'El Sheby Patisserie' },
    market: { ar: 'مصر · مواسم رمضان والعيد', en: 'Egypt · Ramadan & Eid' },
    beforeImage: '/assets/webp/social-el-sheby.webp',
    afterImage: '/assets/webp/campaigns-el-sheby.webp',
    beforeLabel: { ar: 'قبل: محتوى العروض', en: 'Before: Social Offer Creatives' },
    afterLabel: { ar: 'بعد: نتائج Ads Manager', en: 'After: Live Ads Manager Results' },
    beforeNote: {
      ar: 'محتوى موسمي بدون هيكل رسائل بيعية واضح أو اختبار زوايا العرض',
      en: 'Seasonal creatives before structured messaging funnels & hook testing',
    },
    afterNote: {
      ar: '3,400+ محادثة مبيعات مباشرة بتكلفة تبدأ من 0.74 إلى 1.19 ج.م للمحادثة',
      en: '3,400+ direct sales conversations at EGP 0.74–1.19 per message',
    },
    headlineMetric: {
      ar: '3,400+ محادثة بتكلفة 0.74 ج.م',
      en: '3,400+ Sales Messages @ EGP 0.74',
    },
  },
  {
    id: 'case-woody',
    brand: { ar: 'وودي للمطابخ الفاخرة', en: 'Woody Luxury Kitchens' },
    market: { ar: 'مصر · تشطيبات High-Ticket', en: 'Egypt · Luxury Interiors' },
    beforeImage: '/assets/webp/photo-woody-kitchens.webp',
    afterImage: '/assets/webp/campaigns-woody.webp',
    beforeLabel: { ar: 'قبل: أصول التصوير المعماري', en: 'Before: Architectural Shoot Assets' },
    afterLabel: { ar: 'بعد: أرقام الوصول والمشاهدات', en: 'After: Scaled Meta Reach & ThruPlay' },
    beforeNote: {
      ar: 'جلسة تصوير معمارية جاهزة قبل تحويلها لحملات وعي وفيديو مستهدفة',
      en: 'Raw architectural photography prior to paid video & awareness funnels',
    },
    afterNote: {
      ar: '758 ألف وصول بتكلفة 2.54 ج.م/ألف + 9,591 ThruPlay بتكلفة 0.02 ج.م',
      en: '758K+ reach at EGP 2.54 CPM + 9,591 ThruPlays at EGP 0.02/view',
    },
    headlineMetric: {
      ar: '758K+ وصول · 0.02 ج.م للمشاهدة',
      en: '758K+ Reach · EGP 0.02 ThruPlay',
    },
  },
  {
    id: 'case-king-shawerma',
    brand: { ar: 'ملك الشاورما', en: 'King Shawerma' },
    market: { ar: 'مصر · مطاعم وطلبات سريعة', en: 'Egypt · QSR & Delivery' },
    beforeImage: '/assets/webp/social-king-shawerma.webp',
    afterImage: '/assets/webp/campaigns-king-shawerma.webp',
    beforeLabel: { ar: 'قبل: تصميمات العروض', en: 'Before: Offer Grid Creatives' },
    afterLabel: { ar: 'بعد: انفجار التفاعل المحلي', en: 'After: 60K+ Local Engagements' },
    beforeNote: {
      ar: 'بناء باقات العروض وتجهيز ريلز عالية التباين لإيقاف التمرير',
      en: 'Offer architecture & high-contrast Reels built to stop feed scroll',
    },
    afterNote: {
      ar: '60,777+ تفاعل في حملتين فقط بتكلفة 0.011 ج.م للتفاعل الواحد',
      en: '60,777+ engagements in two hero pushes at EGP 0.011/engagement',
    },
    headlineMetric: {
      ar: '60,777+ تفاعل · 0.011 ج.م',
      en: '60,777+ Engagements · EGP 0.011',
    },
  },
];

export const ROI_INDUSTRIES: Array<{
  id: RoiIndustryId;
  label: BilingualText;
  hint: BilingualText;
}> = [
  {
    id: 'ecommerce',
    label: { ar: 'تجارة إلكترونية', en: 'E-Commerce' },
    hint: { ar: 'متاجر أونلاين وD2C', en: 'Online stores & D2C brands' },
  },
  {
    id: 'clinics',
    label: { ar: 'عيادات ومراكز طبية', en: 'Clinics & Medical' },
    hint: { ar: 'حجوزات واستشارات', en: 'Bookings & consultations' },
  },
  {
    id: 'realestate',
    label: { ar: 'عقارات وتشطيبات', en: 'Real Estate & Interiors' },
    hint: { ar: 'عملاء High-Ticket', en: 'High-ticket qualified leads' },
  },
  {
    id: 'fnb',
    label: { ar: 'مطاعم وحلويات', en: 'F&B & Patisserie' },
    hint: { ar: 'طلبات فروع وتوصيل', en: 'Branch demand & delivery' },
  },
];

export const DIAGNOSTIC_GOALS: Array<{
  id: DiagnosticGoalId;
  label: BilingualText;
  hint: BilingualText;
}> = [
  {
    id: 'sales',
    label: { ar: 'مبيعات متجر إلكتروني', en: 'E-Commerce Sales' },
    hint: { ar: 'رفع الـ ROAS وطلبات الموقع', en: 'Scale ROAS & online orders' },
  },
  {
    id: 'messages',
    label: { ar: 'رسائل ومحادثات مبيعات', en: 'Direct Sales Chats' },
    hint: { ar: 'واتساب وماسنجر بأقل تكلفة', en: 'Low-cost WhatsApp & DM orders' },
  },
  {
    id: 'leads',
    label: { ar: 'عملاء High-Ticket', en: 'High-Ticket Leads' },
    hint: { ar: 'عقارات، عيادات، وتشطيبات', en: 'Real estate, clinics & B2B' },
  },
  {
    id: 'launch',
    label: { ar: 'إطلاق براند أو فرع', en: 'Brand / Branch Launch' },
    hint: { ar: 'انتشار سريع وحجز طلبات', en: 'Rapid reach & launch buzz' },
  },
];

export const DIAGNOSTIC_MARKETS: Array<{
  id: DiagnosticMarketId;
  label: BilingualText;
  currencyHint: string;
}> = [
  { id: 'egypt', label: { ar: 'مصر', en: 'Egypt' }, currencyHint: 'EGP' },
  { id: 'ksa', label: { ar: 'السعودية', en: 'Saudi Arabia' }, currencyHint: 'SAR' },
  { id: 'gcc', label: { ar: 'الخليج (GCC)', en: 'GCC Markets' }, currencyHint: 'USD / KWD' },
];

export const DIAGNOSTIC_BUDGETS: Array<{
  id: DiagnosticBudgetId;
  label: BilingualText;
  rangeByMarket: Record<DiagnosticMarketId, BilingualText>;
}> = [
  {
    id: 'starter',
    label: { ar: 'بداية واختبار', en: 'Launch & Test' },
    rangeByMarket: {
      egypt: { ar: '15–40 ألف ج.م', en: 'EGP 15K–40K' },
      ksa: { ar: '3–8 آلاف ر.س', en: 'SAR 3K–8K' },
      gcc: { ar: '$500–$1,500', en: '$500–$1,500' },
    },
  },
  {
    id: 'growth',
    label: { ar: 'نمو وتوسّع', en: 'Growth Stage' },
    rangeByMarket: {
      egypt: { ar: '40–100 ألف ج.م', en: 'EGP 40K–100K' },
      ksa: { ar: '8–20 ألف ر.س', en: 'SAR 8K–20K' },
      gcc: { ar: '$1,500–$5,000', en: '$1.5K–$5K' },
    },
  },
  {
    id: 'scale',
    label: { ar: 'توسّع قوي (Scale)', en: 'Aggressive Scale' },
    rangeByMarket: {
      egypt: { ar: '+100 ألف ج.م', en: 'EGP 100K+' },
      ksa: { ar: '+20 ألف ر.س', en: 'SAR 20K+' },
      gcc: { ar: '+$5,000', en: '$5,000+' },
    },
  },
];

export const DIAGNOSTIC_BOTTLENECKS: Array<{
  id: DiagnosticBottleneckId;
  label: BilingualText;
}> = [
  { id: 'cpa', label: { ar: 'تكلفة الإعلانات عالية والعائد ضعيف', en: 'High CPA / Low ROAS' } },
  { id: 'creative', label: { ar: 'المحتوى والإعلانات لا تجذب الانتباه', en: 'Creatives fail to convert' } },
  { id: 'tracking', label: { ar: 'مفيش تتبع واضح (Pixel / GA4)', en: 'Missing Pixel / GA4 tracking' } },
  { id: 'scaling', label: { ar: 'عايز أضاعف الميزانية بدون خسارة العائد', en: 'Need profitable budget scaling' } },
];

export const PITCH_FAQ_ITEMS: Array<
  PitchFaqItem & { track: 'brand' | 'events' | 'diploma' }
> = [
  {
    id: 'diploma-offer',
    track: 'diploma',
    question: {
      ar: 'تفاصيل دبلومة السوشيال ميديا وخصم الـ 50%؟',
      en: 'Tell me about the Diploma & 50% offer?',
    },
    answer: {
      ar: 'الدبلومة أوفلاين بالكامل (~3 شهور، بحد أقصى 20 طالبًا) وعملية بنسبة 75% على شغل حقيقي. سعر عرض الإطلاق 4,000 ج.م بدل 8,000 حتى 10 يناير 2027 على 4 دفعات، وجدية الحجز 1,000 ج.م تُخصم من السعر وتُرد كاملة لو ما اتقبلتش في المقابلة الشخصية مع إسلام. اضغط «قدّم للدبلومة الآن» بالأسفل!',
      en: 'The diploma is 100% offline (~3 months, max 20 students) and 75% hands-on on real work. Launch price is EGP 4,000 instead of EGP 8,000 until Jan 10, 2027 in 4 installments; the EGP 1,000 deposit counts as your 1st installment and is 100% refundable if not accepted after your personal interview with Islam.',
    },
  },
  {
    id: 'min-budget',
    track: 'brand',
    question: { ar: 'أقل ميزانية إعلانات أبدأ بيها كام؟', en: "What's the minimum ad budget?" },
    answer: {
      ar: 'في مصر بنبدأ عادة من 15,000 ج.م شهريًا، وفي السعودية والخليج من $500 إلى $1,000 لاختبار الزوايا وبناء داتا نظيفة (مع خبرة إدارة ميزانيات توصل لـ 150 ألف ج.م/شهر للبراند). ابعتلي تفاصيل براندك على واتساب 01021252183 وهنرسملك خطة البداية.',
      en: 'In Egypt we typically start from EGP 15,000/mo, and $500–$1,000/mo across KSA & GCC (scaling up to EGP 150K/mo per brand) to validate winning hooks cleanly before scaling. Message Islam on WhatsApp (+201021252183) to map your launch plan.',
    },
  },
  {
    id: 'gcc-egypt',
    track: 'brand',
    question: { ar: 'بتشتغل مع براندات السعودية والخليج؟', en: 'Do you work with KSA & GCC brands?' },
    answer: {
      ar: 'أيوة — اشتغلت مع أكتر من 40+ براند في مصر والسعودية والكويت والخليج منذ 2021 بإنفاق شهري من $300 إلى $10,000، وبنصيغ الإعلانات بلهجة وسلوك الشراء الخاص بكل سوق. ابعتلي لينك البراند على واتساب نبدأ بخطة مخصّصة.',
      en: 'Yes — I have partnered with 40+ brands across Egypt, KSA, Kuwait, and the GCC since 2021 ($300–$10,000/mo ad spend), tailoring creative hooks and funnels to each market’s buying behavior.',
    },
  },
  {
    id: 'roas-proof',
    track: 'brand',
    question: { ar: 'إزاي بتوصل لعائد زي 30x ROAS؟', en: 'How do you hit returns like 30x ROAS?' },
    answer: {
      ar: 'بنربط المحتوى البيعي القوي بتتبع Pixel وGA4 واختبارات A/B أسبوعية (زي حملة الـ 100 ألف اللي عملت +3 مليون). قراراتنا مبنية على أرقام يومية مش تخمين — ابعتلي لينك صفحتك على واتساب أراجعها معاك.',
      en: 'We pair conversion-first creative with Pixel/GA4 tracking and weekly A/B testing (like our EGP 100K push returning EGP 3M+). Decisions follow live data — send your page link on WhatsApp for a quick review.',
    },
  },
  {
    id: 'events-ops',
    track: 'events',
    question: { ar: 'بتغطي إيه في تشغيل الفعاليات؟', en: 'What do you handle in Event Ops?' },
    answer: {
      ar: 'من 2022 بقود تشغيل قمم وحفلات ومعارض على مستوى الجمهورية مع Eventocity ووكالات شريكة (Business Empowerment وTOFAS مع SPREX اليابانية ومعارض ABC Career) من التخطيط الميداني لقيادة الفرق وإدارة الأزمات.',
      en: 'Since 2022 I lead nationwide summits, expos, and TOFAS ceremonies with Eventocity and partner agencies — covering pre-event run-of-show, floor ops, crews, and live crisis control.',
    },
  },
  {
    id: 'launch-speed',
    track: 'brand',
    question: { ar: 'هنطلق في قد إيه من ساعة الاتفاق؟', en: 'How fast can we launch?' },
    answer: {
      ar: 'خلال 48–72 ساعة بنراجع الحساب والبيكسل وخطة الإعلانات، وبتبدأ أول حملة فعلية خلال أقل من أسبوع بأهداف واضحة وتقارير شفافة. ابعتلي على واتساب 01021252183 نحجز ميعاد البداية.',
      en: 'Account audit, Pixel check, and creative roadmap complete in 48–72 hours, with live campaigns launching in under a week with transparent weekly KPIs.',
    },
  },
];

export const EVENT_OPS_METRICS: EventOpsMetric[] = [
  {
    id: 'ops-years',
    value: { ar: '2022 — الآن', en: '2022 — NOW' },
    label: { ar: 'قيادة تشغيل ميداني مستمرة', en: 'Active Operations Command' },
    detail: { ar: 'مع Eventocity ووكالات شريكة', en: 'With Eventocity & partner agencies' },
  },
  {
    id: 'ops-geo',
    value: { ar: 'محافظات مصر', en: 'Nationwide' },
    label: { ar: 'نطاق تغطية على مستوى الجمهورية', en: 'Multi-Governorate Footprint' },
    detail: { ar: 'حفلات TOFAS مع SPREX اليابانية', en: 'TOFAS ceremonies with SPREX Japan' },
  },
  {
    id: 'ops-formats',
    value: { ar: '4 قطاعات كبرى', en: '4 Core Formats' },
    label: { ar: 'قمم، حفلات، معارض، وإدارة أزمات', en: 'Summits, Ceremonies, Expos & Control' },
    detail: { ar: 'Business Empowerment · ABC Career · TMC', en: 'Business Empowerment · ABC Career · TMC' },
  },
  {
    id: 'ops-uptime',
    value: { ar: 'لحظة بلحظة', en: 'Real-Time' },
    label: { ar: 'استجابة ميدانية وإدارة أزمات', en: 'Live Crisis & Crew Command' },
    detail: { ar: 'تنسيق المسرح، الحشود، واللوجستيات', en: 'Stage cues, crowd flow & logistics' },
  },
];

export const EVENT_OPS_CAPABILITIES: EventOpsCapability[] = [
  {
    id: 'planning',
    tab: { ar: 'التخطيط المسبق', en: 'Pre-Event Ops' },
    title: { ar: 'هندسة الجدول الزمني ومسارات الفعالية', en: 'Run-of-Show & Venue Engineering' },
    summary: {
      ar: 'تحويل خطة الفعالية إلى جدول تشغيل دقيق بالدقيقة يضمن جاهزية المسرح والموردين قبل فتح الأبواب.',
      en: 'Translating event concepts into minute-by-minute run-of-show schedules with vendor and venue readiness before doors open.',
    },
    bullets: [
      { ar: 'خرائط حركة الحضور ونقاط التسجيل والدخول بدون تكدّس', en: 'Attendee flow mapping & frictionless check-in lanes' },
      { ar: 'توزيع المهام والمسؤوليات على فرق التنظيم والموردين', en: 'Clear shift briefs & zone ownership for crews and vendors' },
      { ar: 'خطط بديلة مسبقة للتوقيت، الصوتيات، وجداول المتحدثين', en: 'Pre-built contingencies for schedule shifts, AV & speakers' },
    ],
  },
  {
    id: 'crowd',
    tab: { ar: 'المسرح والحشود', en: 'Stage & Crowd' },
    title: { ar: 'إدارة القاعات عالية الكثافة والمنصات', en: 'High-Density Halls & Stage Execution' },
    summary: {
      ar: 'إدارة إيقاع القمم الكبرى وحفلات التكريم ومعارض التوظيف بسلاسة تحافظ على تجربة الضيوف والشركاء.',
      en: 'Running executive summits, award ceremonies, and high-traffic expos smoothly to protect sponsor and attendee experience.',
    },
    bullets: [
      { ar: 'تنسيق دخول وخروج المتحدثين والشخصيات الرسمية (VIP)', en: 'Speaker greenroom timing & VIP hospitality coordination' },
      { ar: 'تنظيم أجنحة الشركات وحركة الزوار في معارض التوظيف', en: 'Exhibitor booth operations & high-throughput expo aisles' },
      { ar: 'مزامنة فرق التصوير والتغطية الإعلامية مع لحظات الذروة', en: 'Syncing media production crews with key stage moments' },
    ],
  },
  {
    id: 'crew',
    tab: { ar: 'قيادة الفرق', en: 'Crew Command' },
    title: { ar: 'توجيه فرق التشغيل الميداني بوضوح', en: 'On-Ground Crew Leadership' },
    summary: {
      ar: 'قيادة فرق شبابية وتشغيلية متعددة المناطق بلغة تواصل سريعة ومعايير انضباط موحدة.',
      en: 'Directing multi-zone field crews with crisp radio/comms protocols and consistent execution standards.',
    },
    bullets: [
      { ar: 'توزيع قادة القطاعات ومتابعة نقاط التماس الحرجة', en: 'Zone lead delegation across every critical touchpoint' },
      { ar: 'إحاطة ميدانية سريعة قبل الافتتاح ومراجعة فورية بين الجلسات', en: 'Pre-door briefings & rapid inter-session check-ins' },
      { ar: 'توحيد جودة التنفيذ بين القاهرة والمحافظات في الفعاليات القومية', en: 'Unified delivery standards across Cairo & nationwide governorates' },
    ],
  },
  {
    id: 'crisis',
    tab: { ar: 'إدارة الأزمات', en: 'Crisis Control' },
    title: { ar: 'حلول فورية تحت الضغط بدون تعطّل', en: 'Zero-Friction Live Crisis Response' },
    summary: {
      ar: 'ثبات كامل في المواقف المفاجئة — معالجة الأعطال اللوجستية أو تغيّر الجداول خلف الكواليس دون أن يشعر الحضور.',
      en: 'Calm decision-making under pressure — resolving logistical bottlenecks and schedule surprises backstage invisibly.',
    },
    bullets: [
      { ar: 'قرارات لحظية لإعادة توزيع الحشود أو تعديل ترتيب الفقرات', en: 'Instant crowd rerouting & live agenda rebalancing' },
      { ar: 'التعامل الهادئ مع ضغط الوفود الرسمية والشركاء الدوليين', en: 'Composed escalation handling with institutional & international partners' },
      { ar: 'تسليم تقرير ما بعد الفعالية لتطوير الدورات القادمة', en: 'Post-event operational debriefs to sharpen repeat editions' },
    ],
  },
];

const SPECIFIC_WORK_DEEP_DIVES: Record<string, WorkDeepDive> = {
  'campaigns-woody': {
    challenge: {
      ar: 'المنتجات عالية السعر (المطابخ الفاخرة) تحتاج بناء ثقة بصرية ووصول لشريحة تشطيبات دقيقة بدون هدر الميزانية على جمهور غير مؤهل.',
      en: 'High-ticket luxury kitchens require strong visual trust and affluent homeowner reach without burning ad spend on broad audiences.',
    },
    strategy: {
      ar: 'تحويل جلسة التصوير المعمارية إلى حملات فيديو ووعي متدرجة على ميتا مع استهداف شرائح التشطيبات والعقارات الراقية.',
      en: 'Turned architectural shoot assets into tiered Meta awareness & ThruPlay video funnels targeting luxury interior buyers.',
    },
    deliverables: {
      ar: 'هيكلة حملات Meta · تحسين CPM وThruPlay · تقارير أداء أسبوعية',
      en: 'Meta Campaign Architecture · CPM & ThruPlay Optimization · Weekly Reporting',
    },
  },
  'campaigns-king-shawerma': {
    challenge: {
      ar: 'منافسة شرسة في قطاع المطاعم السريعة تتطلب إيقاف التمرير فورًا ودفع الطلب المحلي حول الفروع بميزانية محكومة.',
      en: 'Fierce QSR competition demanded immediate feed-stopping hooks to drive rapid local branch demand on a disciplined budget.',
    },
    strategy: {
      ar: 'ربط عروض تسعير واضحة عالية التباين مع ريلز إعلانية واستهداف جغرافي دقيق حول نطاق الفروع.',
      en: 'Paired high-contrast combo pricing creatives with fast-paced Reels and tight geo-fencing around branch delivery zones.',
    },
    deliverables: {
      ar: 'إدارة إعلانات Meta · توجيه عروض وريلز · تحفيز التفاعل المحلي',
      en: 'Meta Paid Social · Offer & Reels Direction · Local Demand Scaling',
    },
  },
  'campaigns-el-sheby': {
    challenge: {
      ar: 'المواسم القصيرة (رمضان والعيد والمولد) تشهد ارتفاعًا كبيرًا في تكلفة الإعلانات وتتطلب تحويلًا سريعًا لرسائل وطلبات فعلية.',
      en: 'Compressed seasonal peaks (Ramadan & Eid) inflate auction CPMs and require immediate conversion into direct sales chats.',
    },
    strategy: {
      ar: 'حملات Click-to-Message مقسمة حسب خطوط المنتجات الموسمية مع اختبار زوايا العرض والخصم يوميًا.',
      en: 'Segmented Click-to-Message funnels by seasonal product line with daily offer-hook and creative iteration.',
    },
    deliverables: {
      ar: 'قمع رسائل مبيعات · اختبار A/B يومي · تصوير وتصميمات موسمية',
      en: 'Direct Sales Messaging Funnel · Daily A/B Testing · Seasonal Creatives',
    },
  },
  'website-as-international': {
    challenge: {
      ar: 'تقديم كتالوج كبير لمنتجات الحفلات والبالونات في السوق الكويتي بتجربة تصفح وشراء سريعة ثنائية اللغة.',
      en: 'Structuring a deep party & balloon retail catalog in Kuwait into a fast, intuitive bilingual storefront.',
    },
    strategy: {
      ar: 'تنظيم تصنيفات موسمية واضحة وتسعير بالدينار الكويتي (KWD) مع مسار تصفح مهيّأ لاستقبال ترافيك الحملات المدفوعة.',
      en: 'Built clean seasonal merchandising categories with KWD pricing and paid-traffic-ready product discovery flows.',
    },
    deliverables: {
      ar: 'تصميم متجر إلكتروني ثنائي اللغة · هيكلة تصنيفات KWD · تهيئة للتحويل',
      en: 'Bilingual E-Commerce UI · KWD Category Architecture · Conversion Readiness',
    },
  },
};

const CATEGORY_DEEP_DIVE_FALLBACKS: Record<WorkItem['category'], WorkDeepDive> = {
  campaigns: {
    challenge: {
      ar: 'تحقيق أعلى عائد وأقل تكلفة استحواذ في سوق تنافسي مع الحفاظ على جودة العملاء المحتملين.',
      en: 'Maximize return and lower acquisition costs in a competitive ad auction while protecting lead quality.',
    },
    strategy: {
      ar: 'تقسيم الحملات حسب نية الشراء واختبار زوايا إبداعية متعددة مع تتبع دقيق للنتائج.',
      en: 'Intent-segmented campaign funnels backed by rapid creative A/B testing and disciplined attribution.',
    },
    deliverables: {
      ar: 'شراء إعلانات Meta/TikTok · اختبارات A/B · تقارير KPI شفافة',
      en: 'Paid Media Buying · A/B Testing Matrix · Transparent KPI Reporting',
    },
  },
  social: {
    challenge: {
      ar: 'توحيد صوت وهوية البراند على السوشيال ميديا لتحويل المتابعين إلى عملاء فعليين وليس مجرد مشاهدات.',
      en: 'Unify brand voice and feed identity so social attention converts consistently into inquiries and orders.',
    },
    strategy: {
      ar: 'خطة محتوى متوازنة تجمع بين عروض البيع المباشر والمحتوى التفاعلي والتوجيه الفني المتناسق.',
      en: 'Balanced content calendar uniting direct commercial offers, interactive hooks, and cohesive art direction.',
    },
    deliverables: {
      ar: 'استراتيجية محتوى · توجيه فني للفيد · قوالب عروض عالية التحويل',
      en: 'Content Strategy · Feed Art Direction · Conversion Offer Templates',
    },
  },
  photo: {
    challenge: {
      ar: 'رفع جودة الأصول البصرية للبراند لتعزيز الثقة ومضاعفة معدل النقر (CTR) في الإعلانات والقوائم.',
      en: 'Elevate commercial visual assets to build instant credibility and lift ad CTR across paid and menu channels.',
    },
    strategy: {
      ar: 'التخطيط المسبق للزوايا والإضاءة والتكوين بما يخدم المقاسات الإعلانية وصفحات المتجر مباشرة.',
      en: 'Pre-planned lighting, styling, and framing art direction tailored specifically for ad formats and storefronts.',
    },
    deliverables: {
      ar: 'إشراف فني على التصوير · مكتبة أصول جاهزة للإعلانات · تنسيق هوية بصرية',
      en: 'Photography Art Direction · Ad-Ready Asset Library · Visual Consistency',
    },
  },
  packaging: {
    challenge: {
      ar: 'منح المنتج حضورًا مميزًا على الرف وفي يد العميل يعكس قيمة العلامة التجارية ويزيد تكرار الشراء.',
      en: 'Give the physical product unmistakable shelf and unboxing presence that reinforces brand value and repeat purchase.',
    },
    strategy: {
      ar: 'تطوير منظومة عبوات وليبلات متناسقة بمقاسات طباعة وإنتاج دقيقة جاهزة للمطابع مباشرة.',
      en: 'Engineered cohesive print-spec packaging and label systems ready for seamless commercial press production.',
    },
    deliverables: {
      ar: 'تصميم عبوات وليبلات · ملفات جاهزة للطباعة · توحيد تجربة العميل',
      en: 'Packaging & Label Design · Print-Ready Die-Cut Specs · Retail Cohesion',
    },
  },
  websites: {
    challenge: {
      ar: 'تحويل الزوار القادمين من الحملات الإعلانية بسرعة إلى تصفح واضح للخدمات أو المنتجات وطلب مباشر.',
      en: 'Convert paid traffic quickly into clear service/product discovery and direct customer inquiries.',
    },
    strategy: {
      ar: 'تصميم واجهة سريعة ومنظمة تبرز عرض القيمة والمنتجات بأقل احتكاك ممكن على الجوال وسطح المكتب.',
      en: 'Structured fast, mobile-first web layouts emphasizing value clarity and low-friction conversion paths.',
    },
    deliverables: {
      ar: 'تصميم وتجربة مستخدم UI/UX · هيكلة صفحات تحويل · توافق الجوال',
      en: 'Conversion UI/UX · Landing Architecture · Mobile-First Experience',
    },
  },
  branding: {
    challenge: {
      ar: 'بناء هوية تجارية متماسكة وقابلة للتطبيق عبر الرقمي والمطبوع تمنح البراند تميزًا فوريًا في السوق.',
      en: 'Craft a scalable visual identity that performs seamlessly across digital ads, signage, and print touchpoints.',
    },
    strategy: {
      ar: 'تأسيس الشعار على شبكة هندسية دقيقة مع نظام ألوان وخطوط وتطبيقات عملية جاهزة للإطلاق.',
      en: 'Constructed geometric logo grids paired with disciplined color palettes, typography, and real-world applications.',
    },
    deliverables: {
      ar: 'تصميم شعار وهوية بصرية · شبكة هندسية وتطبيقات · دليل ألوان',
      en: 'Logo & Identity System · Geometric Grid & Mockups · Brand Palette Guide',
    },
  },
};

export function getWorkDeepDive(item: WorkItem): WorkDeepDive {
  return SPECIFIC_WORK_DEEP_DIVES[item.id] ?? CATEGORY_DEEP_DIVE_FALLBACKS[item.category];
}
