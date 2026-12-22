import type { BilingualText } from './content';
import type { RoiIndustryId } from '../utils/conversion';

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

export const PITCH_FAQ_ITEMS: PitchFaqItem[] = [
  {
    id: 'min-budget',
    question: { ar: 'أقل ميزانية أبدأ بيها كام؟', en: "What's the minimum ad budget?" },
    answer: {
      ar: 'في مصر بنبدأ عادة من 15,000 ج.م شهريًا، وفي السعودية والخليج من $500 إلى $1,000 لاختبار الزوايا وبناء داتا نظيفة. بعدها بنوسّع الإنفاق على الإعلانات الكسبانة بس.',
      en: 'In Egypt we typically start from EGP 15,000/mo, and $500–$1,000/mo across KSA & GCC to validate winning hooks cleanly before scaling spend.',
    },
  },
  {
    id: 'gcc-egypt',
    question: { ar: 'بتشتغل في السعودية والخليج ولا مصر بس؟', en: 'Do you serve KSA & GCC or Egypt only?' },
    answer: {
      ar: 'بشتغل في مصر والسعودية والكويت والخليج من 2021 بعائد فريلانس وصل لـ 8x ROAS، وبنصيغ الإعلانات بلهجة وسلوك الشراء المناسب لكل سوق.',
      en: 'I work across Egypt, KSA, Kuwait, and the GCC since 2021 with up to 8x freelance ROAS — tailoring messaging and offers to each market.',
    },
  },
  {
    id: 'roas-proof',
    question: { ar: 'إزاي بتوصل لعائد زي 30x ROAS؟', en: 'How do you hit returns like 30x ROAS?' },
    answer: {
      ar: 'بنربط المحتوى البيعي القوي بتتبع Pixel وGA4 واختبارات A/B أسبوعية (زي حملة الـ 100 ألف اللي عملت +3 مليون). قراراتنا مبنية على أرقام يومية مش تخمين.',
      en: 'We pair conversion-first creative with Pixel/GA4 tracking and weekly A/B testing (like our EGP 100K push returning EGP 3M+). Decisions follow live data.',
    },
  },
  {
    id: 'events-ops',
    question: { ar: 'بتغطي إيه في تشغيل الفعاليات؟', en: 'What do you handle in Event Ops?' },
    answer: {
      ar: 'من 2022 بقود تشغيل قمم وحفلات ومعارض على مستوى الجمهورية مع Eventocity ووكالات شريكة (Business Empowerment وTOFAS) من التخطيط الميداني لإدارة الأزمات.',
      en: 'Since 2022 I lead nationwide summits, expos, and TOFAS ceremonies with Eventocity and partner agencies — covering floor ops, crews, and live crisis control.',
    },
  },
  {
    id: 'launch-speed',
    question: { ar: 'هنطلق في قد إيه من ساعة الاتفاق؟', en: 'How fast can we launch?' },
    answer: {
      ar: 'خلال 48–72 ساعة بنراجع الحساب والبيكسل وخطة الإعلانات، وبتبدأ أول حملة فعلية خلال أقل من أسبوع بأهداف واضحة وتقارير شفافة.',
      en: 'Account audit, Pixel check, and creative roadmap complete in 48–72 hours, with live campaigns launching in under a week.',
    },
  },
];
