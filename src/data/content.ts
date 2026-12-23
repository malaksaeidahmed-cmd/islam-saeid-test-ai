export type Lang = 'ar' | 'en';

export type WorkCategory =
  | 'all'
  | 'campaigns'
  | 'social'
  | 'photo'
  | 'packaging'
  | 'websites'
  | 'branding';

export type MockupFrame =
  | 'campaign-dashboard'
  | 'mobile-feed'
  | 'laptop-browser'
  | 'packaging-studio'
  | 'editorial-photo'
  | 'brand-sheet';

export interface BilingualText {
  ar: string;
  en: string;
}

export interface WorkItem {
  id: string;
  image: string;
  category: Exclude<WorkCategory, 'all'>;
  frame: MockupFrame;
  client: BilingualText;
  market: BilingualText;
  metric: BilingualText;
  summary: BilingualText;
}

export interface ProofStat {
  id: string;
  target: number;
  prefix?: BilingualText;
  suffix: BilingualText;
  label: BilingualText;
  detail: BilingualText;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: BilingualText;
  description: BilingualText;
  thumbnail: string;
  filterCategory?: Exclude<WorkCategory, 'all'>;
  sectionHref?: string;
}

export interface TimelineItem {
  id: string;
  period: BilingualText;
  yearBadge: string;
  role: BilingualText;
  organization: BilingualText;
  highlight: BilingualText;
  description: BilingualText;
  current?: boolean;
}

export interface EventItem {
  id: string;
  tag: BilingualText;
  title: BilingualText;
  partner: BilingualText;
  description: BilingualText;
}

export interface ClientLogoItem {
  id: string;
  name: string;
  image: string;
  region: BilingualText;
  surface: 'dark' | 'light';
}

export const SOCIAL_LINKS = {
  whatsapp: 'https://wa.me/201021252183',
  phonePrimary: '01021252183',
  phoneSecondary: '01008761913',
  email: 'islamsaeidahmed@gmail.com',
  instagram: 'https://www.instagram.com/islam_saeid_official/',
  facebook: 'https://www.facebook.com/islamsaeidofficial',
  linkedin: 'https://www.linkedin.com/in/islamsaeid',
  domain: 'islamsaeid.me',
} as const;

export const UI_COPY = {
  pageTitle: {
    ar: 'إسلام سعيد — Islam Saeid | Media Buyer & Social Media Specialist',
    en: 'Islam Saeid — Media Buyer | Senior Social Media Specialist',
  },
  brandName: {
    ar: 'إسلام سعيد',
    en: 'Islam Saeid',
  },
  nav: {
    results: { ar: 'النتائج', en: 'Results' },
    work: { ar: 'الأعمال', en: 'Portfolio' },
    services: { ar: 'الخدمات', en: 'Services' },
    experience: { ar: 'المسار والفعاليات', en: 'Journey & Events' },
    diploma: { ar: 'الدبلومة', en: 'Diploma' },
    contact: { ar: 'تواصل', en: 'Contact' },
    whatsappCta: { ar: 'كلمني واتساب', en: 'WhatsApp Me' },
    switchLang: { ar: 'EN', en: 'AR' },
    switchLangAria: { ar: 'Switch to English', en: 'التبديل إلى العربية' },
    menuOpenAria: { ar: 'فتح القائمة', en: 'Open navigation menu' },
    menuCloseAria: { ar: 'إغلاق القائمة', en: 'Close navigation menu' },
  },
  sections: {
    hero: '01 / 08',
    proof: '02 / 08',
    portfolio: '03 / 08',
    services: '04 / 08',
    journey: '05 / 08',
    roi: '06 / 08',
    diploma: '07 / 08',
    contact: '08 / 08',
  },
  hero: {
    locationLine: {
      ar: 'القاهرة، مصر · عملاء في مصر والسعودية والخليج',
      en: 'Cairo, Egypt · Clients across Egypt, KSA & GCC',
    },
    firstName: { ar: 'إسلام', en: 'Islam' },
    lastName: { ar: 'سعيد', en: 'Saeid' },
    roleTitle: {
      ar: 'Media Buyer | Senior Social Media Specialist',
      en: 'Media Buyer | Senior Social Media Specialist',
    },
    positioning: {
      ar: 'بحوّل ميزانية إعلاناتك لمبيعات وعملاء فعليين بالأرقام — من استراتيجية المحتوى وشراء الإعلانات على ميتا وتيك توك وجوجل، لحد قيادة تشغيل الفعاليات على الأرض.',
      en: 'I turn ad budgets into measurable sales and qualified demand — from content strategy and Meta, TikTok & Google buying to leading live event operations on the ground.',
    },
    primaryCta: { ar: 'كلمني واتساب', en: 'WhatsApp Me' },
    diplomaCta: { ar: 'قدّم للدبلومة', en: 'Apply for Diploma' },
    secondaryCta: { ar: 'شاهد الأعمال', en: 'View Work' },
    portraitAlt: {
      ar: 'إسلام سعيد ببدلة سوداء على خلفية استوديو داكنة',
      en: 'Islam Saeid studio portrait in a tailored black suit',
    },
    featuredMetricLabel: {
      ar: 'عائد حقيقي على حملة 100 ألف جنيه',
      en: 'Verified return on EGP 100K spend',
    },
    featuredMetricSub: {
      ar: 'حققت إيرادات +3 مليون جنيه',
      en: 'Generated EGP 3M+ in revenue',
    },
  },
  proof: {
    eyebrow: { ar: 'نتائج موثّقة', en: 'Verified Performance' },
    heading: {
      ar: 'أرقام من حملات حقيقية، مش وعود',
      en: 'Numbers from real campaigns, not promises',
    },
    clientsLead: {
      ar: 'أكتر من 40+ براند وعلامة تجارية اشتغلت معاها في مصر والخليج',
      en: '40+ brands I have partnered with across Egypt & the GCC',
    },
    egyptLabel: { ar: 'مصر', en: 'Egypt' },
    gulfLabel: { ar: 'الخليج', en: 'GCC' },
  },
  portfolio: {
    eyebrow: { ar: 'معرض الأعمال الموحد', en: 'Unified Portfolio' },
    heading: {
      ar: '26 نموذج من الشغل الفعلي',
      en: '26 Real Client Deliverables',
    },
    subtitle: {
      ar: 'اختار المجال عشان تشوف الحملات، السوشيال ميديا، التصوير، التغليف، المواقع والبراندينج — واضغط على أي عمل للتكبير ومشاهدة النتيجة.',
      en: 'Filter by discipline across paid media, social feeds, photography, packaging, websites, and branding. Open any project to inspect the full deliverable and measurable impact.',
    },
    showingPrefix: { ar: 'عرض', en: 'Showing' },
    ofWord: { ar: 'من', en: 'of' },
    worksWord: { ar: 'عمل', en: 'projects' },
    resultLabel: { ar: 'النتيجة والأثر', en: 'Measured Outcome' },
    closeAria: { ar: 'إغلاق العارض', en: 'Close lightbox' },
    prevAria: { ar: 'العمل السابق', en: 'Previous project' },
    nextAria: { ar: 'العمل التالي', en: 'Next project' },
    swipeHint: {
      ar: 'اسحب يمين أو شمال للتنقل بين الأعمال',
      en: 'Swipe or use arrow keys to navigate',
    },
  },
  services: {
    eyebrow: { ar: 'الخدمات', en: 'Capabilities' },
    heading: {
      ar: '08 خدمات متكاملة لنمو براندك',
      en: '08 Integrated Services for Brand Growth',
    },
    subtitle: {
      ar: 'منظومة واحدة تجمع بين الأداء الإعلاني والتنفيذ الإبداعي والتشغيل الميداني — مربوطة بنماذج حقيقية من الشغل.',
      en: 'One unified execution layer connecting performance buying, creative production, and ground operations — backed by real client output.',
    },
    exploreWork: { ar: 'شاهد النماذج', en: 'See samples' },
    exploreEvents: { ar: 'استعرض الفعاليات', en: 'See events' },
  },
  journey: {
    eyebrow: { ar: 'نبذة + المسار المهني', en: 'About & Career Timeline' },
    heading: {
      ar: 'مسوّق بالأداء، وقائد تشغيل على الأرض',
      en: 'Performance marketer, and on-ground operations lead',
    },
    bioLead: {
      ar: 'بجمع بين انضباط الأرقام في شراء الإعلانات وقيادة فرق تنفيذ الفعاليات الكبرى. من 2021 وأنا بدير ميزانيات إعلانية لبراندات في مصر والخليج، وحاليًا بدير حسابات براندات زي Luxer وB-smart في وكالة أنهاجر مصر بميزانيات توصل لـ 150 ألف جنيه شهريًا.',
      en: 'I bridge performance media discipline with live event operations leadership. Since 2021 I have scaled paid budgets for brands across Egypt and the GCC, and today I manage flagship accounts including Luxer and B-smart at Anhager Egypt Agency with monthly budgets up to EGP 150K per brand.',
    },
    pillars: [
      {
        title: { ar: 'قرارات مبنية على البيانات', en: 'Data-Led Optimization' },
        body: {
          ar: 'اختبارات A/B وتحليل مستمر رفع كفاءة الحملات بنسبة +40%.',
          en: 'Continuous A/B testing and attribution lifted campaign efficiency by +40%.',
        },
      },
      {
        title: { ar: 'قيادة فرق التسويق والتشغيل', en: 'Cross-Functional Leadership' },
        body: {
          ar: 'إدارة فرق محتوى وتصميم وتشغيل ميداني بنفس معيار الالتزام.',
          en: 'Directing creative, media, and ground operations teams under tight timelines.',
        },
      },
      {
        title: { ar: 'تحكّم وإدارة أزمات لحظية', en: 'Real-Time Crisis Control' },
        body: {
          ar: 'ثبات تحت الضغط سواء في حملة بميزانية كبيرة أو قمة بحضور بالآلاف.',
          en: 'Decisive execution under pressure across high-spend launches and nationwide summits.',
        },
      },
    ],
    timelineHeading: {
      ar: 'المسار المهني (2021 — الآن)',
      en: 'Career Progression (2021 — Present)',
    },
  },
  events: {
    eyebrow: { ar: 'ما يميّزني في السوق', en: 'On-Ground Differentiator' },
    heading: {
      ar: 'قيادة تشغيل وإنتاج الفعاليات الكبرى',
      en: 'Nationwide Event Operations & Production',
    },
    subtitle: {
      ar: 'من 2022 وحتى الآن مع Eventocity ووكالات شريكة — تخطيط، تنفيذ ميداني، وإدارة أزمات لقمم وحفلات ومعارض على مستوى الجمهورية.',
      en: 'Since 2022 with Eventocity and partner agencies — end-to-end planning, ground control, and live crisis management across nationwide summits, ceremonies, and expos.',
    },
  },
  credentials: {
    eyebrow: { ar: 'الشهادات والأدوات', en: 'Credentials & Stack' },
    heading: {
      ar: 'أدوات الشغل اليومي والتأهيل المهني',
      en: 'Daily Performance Stack & Certifications',
    },
    certsTitle: { ar: 'الشهادات والتعليم', en: 'Certifications & Education' },
    toolsTitle: { ar: 'أدوات العمل اليومية', en: 'Daily Tools & Platforms' },
  },
  contact: {
    eyebrow: { ar: 'ابدأ حملتك', en: 'Start Your Campaign' },
    heading: {
      ar: 'جاهز تكبّر مبيعات براندك؟ كلمني دلوقتي',
      en: 'Ready to scale your brand? Let’s talk today',
    },
    subtitle: {
      ar: 'ابعتلي رسالة على واتساب فيها نشاطك وهدفك، وهنبدأ فورًا بخطة واضحة تناسب ميزانيتك.',
      en: 'Send a quick WhatsApp message with your brand and target, and we will map out a clear action plan for your budget.',
    },
    primaryCta: { ar: 'كلمني واتساب', en: 'WhatsApp Me' },
    emailCta: { ar: 'ابعت إيميل', en: 'Send an Email' },
    phonePrimaryLabel: { ar: 'واتساب / تليفون', en: 'WhatsApp / Phone' },
    phoneSecondaryLabel: { ar: 'تليفون بديل', en: 'Secondary Phone' },
    emailLabel: { ar: 'البريد الإلكتروني', en: 'Email' },
    locationLabel: { ar: 'الموقع', en: 'Location' },
    locationValue: {
      ar: 'القاهرة، مصر — مصر والخليج',
      en: 'Cairo, Egypt — Egypt & GCC',
    },
    backToTop: { ar: 'أعلى الصفحة', en: 'Back to top' },
  },
};

export const CATEGORY_LABELS: Record<WorkCategory, BilingualText> = {
  all: { ar: 'الكل', en: 'All' },
  campaigns: { ar: 'حملات إعلانية', en: 'Ad Campaigns' },
  social: { ar: 'سوشيال ميديا', en: 'Social Media' },
  photo: { ar: 'تصوير', en: 'Photography' },
  packaging: { ar: 'تغليف', en: 'Packaging' },
  websites: { ar: 'مواقع', en: 'Websites' },
  branding: { ar: 'براندينج', en: 'Branding' },
};

export const PROOF_STATS: ProofStat[] = [
  {
    id: 'roas-30x',
    target: 30,
    suffix: { ar: 'x', en: 'x' },
    label: { ar: 'عائد إعلاني (ROAS)', en: 'Peak Campaign ROAS' },
    detail: {
      ar: 'حملة بميزانية 100 ألف جنيه حققت إيرادات +3 مليون جنيه',
      en: 'EGP 100K ad spend generated over EGP 3M in direct revenue',
    },
  },
  {
    id: 'budget-150k',
    target: 150,
    prefix: { ar: '', en: 'EGP ' },
    suffix: { ar: ' ألف', en: 'K' },
    label: { ar: 'ميزانيات شهرية / براند', en: 'Monthly Budget / Brand' },
    detail: {
      ar: 'إدارة حسابات Luxer وB-smart حاليًا في وكالة أنهاجر مصر',
      en: 'Currently managing Luxer & B-smart at Anhager Egypt Agency',
    },
  },
  {
    id: 'brands-40',
    target: 40,
    suffix: { ar: '+', en: '+' },
    label: { ar: 'براند في مصر والخليج', en: 'Brands in Egypt & GCC' },
    detail: {
      ar: 'إنفاق شهري من 300 إلى 10,000 دولار منذ عام 2021',
      en: 'Managing $300–$10,000/month in ad spend since 2021',
    },
  },
  {
    id: 'lift-40',
    target: 40,
    prefix: { ar: '+', en: '+' },
    suffix: { ar: '%', en: '%' },
    label: { ar: 'تحسّن أداء الحملات', en: 'Campaign Efficiency Lift' },
    detail: {
      ar: 'عبر اختبارات A/B وتحليل البيانات في وكالة نوتيفيكيشن',
      en: 'Achieved via structured A/B testing at Notification Agency',
    },
  },
];

export const CLIENT_LOGOS: ClientLogoItem[] = [
  { id: 'brand-01', name: 'King Burger', image: '/assets/webp/logos/brand-01.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-02', name: 'King Shawerma', image: '/assets/webp/logos/brand-02.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'dark' },
  { id: 'brand-03', name: 'Ali El Sharkawy', image: '/assets/webp/logos/brand-03.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-04', name: 'El Sheby Patisserie', image: '/assets/webp/logos/brand-04.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-05', name: 'Kababgy Farhat', image: '/assets/webp/logos/brand-05.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-06', name: 'El Motawakel', image: '/assets/webp/logos/brand-06.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-07', name: 'Zin Eldin Roastery', image: '/assets/webp/logos/brand-07.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'dark' },
  { id: 'brand-08', name: 'Flavor Bakery', image: '/assets/webp/logos/brand-08.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-09', name: 'Yahya El Attar', image: '/assets/webp/logos/brand-09.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-10', name: 'Loaloaa', image: '/assets/webp/logos/brand-10.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'dark' },
  { id: 'brand-11', name: 'Al Gomhouria Roasteries', image: '/assets/webp/logos/brand-11.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'dark' },
  { id: 'brand-12', name: 'Energy Sport', image: '/assets/webp/logos/brand-12.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-13', name: 'B.S.T Academy', image: '/assets/webp/logos/brand-13.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-14', name: 'Woody Kitchens', image: '/assets/webp/logos/brand-14.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-15', name: 'Store Leen', image: '/assets/webp/logos/brand-15.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-16', name: 'AS International', image: '/assets/webp/logos/brand-16.webp', region: { ar: 'الخليج', en: 'GCC' }, surface: 'light' },
  { id: 'brand-17', name: 'Nile Eagle', image: '/assets/webp/logos/brand-17.webp', region: { ar: 'الخليج', en: 'GCC' }, surface: 'light' },
  { id: 'brand-18', name: '360 Ballons', image: '/assets/webp/logos/brand-18.webp', region: { ar: 'الخليج', en: 'GCC' }, surface: 'light' },
  { id: 'brand-19', name: 'Gift & Toys', image: '/assets/webp/logos/brand-19.webp', region: { ar: 'الخليج', en: 'GCC' }, surface: 'light' },
  { id: 'brand-20', name: 'Crazy Toys', image: '/assets/webp/logos/brand-20.webp', region: { ar: 'الخليج', en: 'GCC' }, surface: 'light' },
  { id: 'brand-29', name: 'Help2', image: '/assets/webp/logos/brand-29.webp', region: { ar: 'الخليج', en: 'GCC' }, surface: 'light' },
  { id: 'brand-30', name: "Party — Let's Party", image: '/assets/webp/logos/brand-30.webp', region: { ar: 'الخليج', en: 'GCC' }, surface: 'light' },
  { id: 'brand-31', name: 'Labor Union', image: '/assets/webp/logos/brand-31.webp', region: { ar: 'الخليج', en: 'GCC' }, surface: 'light' },
  { id: 'brand-21', name: 'B-smart', image: '/assets/webp/logos/brand-21.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'dark' },
  { id: 'brand-22', name: 'Luxer', image: '/assets/webp/logos/brand-22.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'dark' },
  { id: 'brand-23', name: 'Anhager Egypt', image: '/assets/webp/logos/brand-23.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-24', name: 'Bubbleino', image: '/assets/webp/logos/brand-24.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-25', name: 'Barq Delivery', image: '/assets/webp/logos/brand-25.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'dark' },
  { id: 'brand-26', name: 'Eventocity', image: '/assets/webp/logos/brand-26.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'dark' },
  { id: 'brand-27', name: 'Talla', image: '/assets/webp/logos/brand-27.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'dark' },
  { id: 'brand-28', name: 'Al Ghanem Real Estate', image: '/assets/webp/logos/brand-28.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
  { id: 'brand-32', name: 'H2B New Construction', image: '/assets/webp/logos/brand-32.webp', region: { ar: 'مصر', en: 'Egypt' }, surface: 'light' },
];

export const CLIENT_BOARDS = [
  {
    id: 'egypt-1',
    image: '/assets/webp/clients-egypt-1.webp',
    label: { ar: 'عملاء في مصر — قطاع المطاعم والحلويات', en: 'Egypt Clients — F&B & Patisserie' },
  },
  {
    id: 'egypt-2',
    image: '/assets/webp/clients-egypt-2.webp',
    label: { ar: 'عملاء في مصر — التجارة، الرياضة والديكور', en: 'Egypt Clients — Retail, Sport & Interiors' },
  },
  {
    id: 'gulf',
    image: '/assets/webp/clients-gulf.webp',
    label: { ar: 'عملاء في الخليج', en: 'Gulf (GCC) Clients' },
  },
];

export const PORTFOLIO_WORKS: WorkItem[] = [
  {
    id: 'campaigns-woody',
    image: '/assets/webp/campaigns-woody.webp',
    category: 'campaigns',
    frame: 'campaign-dashboard',
    client: { ar: 'وودي للمطابخ الفاخرة', en: 'Woody Luxury Kitchens' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: '758 ألف وصول بتكلفة 2.54 ج.م لكل ألف + 9,591 ThruPlay بتكلفة 0.02 ج.م',
      en: '758K+ reach at EGP 2.54 CPM + 9,591 ThruPlays at EGP 0.02/view',
    },
    summary: {
      ar: 'حملات وعي وفيديو وتفاعل على ميتا استهدفت شريحة التشطيبات الفاخرة بأقل تكلفة وصول ومشاهدة.',
      en: 'Meta awareness and video campaigns targeting luxury interior buyers at ultra-low CPM and ThruPlay cost.',
    },
  },
  {
    id: 'campaigns-king-shawerma',
    image: '/assets/webp/campaigns-king-shawerma.webp',
    category: 'campaigns',
    frame: 'campaign-dashboard',
    client: { ar: 'ملك الشاورما', en: 'King Shawerma' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: '60,777+ تفاعل في حملتين فقط بتكلفة 0.011 ج.م للتفاعل',
      en: '60,777+ engagements across two hero pushes at EGP 0.011/engagement',
    },
    summary: {
      ar: 'حملات عروض وريلز موسمية دفعت الطلبات المحلية والتفاعل المكثّف حول الفروع بميزانية مضبوطة.',
      en: 'High-velocity Reels and offer campaigns driving massive local engagement and branch demand.',
    },
  },
  {
    id: 'campaigns-el-sheby',
    image: '/assets/webp/campaigns-el-sheby.webp',
    category: 'campaigns',
    frame: 'campaign-dashboard',
    client: { ar: 'حلواني الشيبى', en: 'El Sheby Patisserie' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: '3,400+ محادثة مبيعات موسمية بتكلفة تبدأ من 0.74 إلى 1.19 ج.م للمحادثة',
      en: '3,400+ seasonal sales conversations starting at EGP 0.74–1.19/message',
    },
    summary: {
      ar: 'حملات رسائل وتفاعل في مواسم رمضان وكحك العيد حققت تدفق طلبات مباشر بتكلفة استحواذ قياسية.',
      en: 'Ramadan and Eid messaging campaigns converting high seasonal intent into direct orders at record CPA.',
    },
  },
  {
    id: 'social-flavor',
    image: '/assets/webp/social-flavor.webp',
    category: 'social',
    frame: 'mobile-feed',
    client: { ar: 'مخبوزات فليفر', en: 'Flavor Bakery' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'نظام محتوى متكامل لـ 8 خطوط منتجات + هوية بصرية موحّدة للفيد',
      en: 'Unified feed system covering 8 product lines with cohesive seasonal drops',
    },
    summary: {
      ar: 'استراتيجية محتوى وتوجيه فني ربطت المخبوزات اليومية بعروض العودة للمدارس والمواسم.',
      en: 'Content calendar and art direction connecting daily bakery staples with seasonal hooks.',
    },
  },
  {
    id: 'social-king-shawerma',
    image: '/assets/webp/social-king-shawerma.webp',
    category: 'social',
    frame: 'mobile-feed',
    client: { ar: 'ملك الشاورما', en: 'King Shawerma' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'قالب عروض تسعير واضح رفع معدل التفاعل والطلبات المباشرة',
      en: 'High-contrast offer grid built for rapid menu scanning and direct orders',
    },
    summary: {
      ar: 'سلسلة تصميمات عروض وجبات العائلة والساندوتشات بتباين بصري يوقف التمرير على ميتا.',
      en: 'Thumb-stopping dark-gold offer creatives highlighting combo pricing and immediate value.',
    },
  },
  {
    id: 'social-el-sheby',
    image: '/assets/webp/social-el-sheby.webp',
    category: 'social',
    frame: 'mobile-feed',
    client: { ar: 'حلواني الشيبى', en: 'El Sheby Patisserie' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'حملات محتوى حلاوة المولد والويك إند بعروض خصم 20% ومشاركات تفاعلية',
      en: 'Mawlid & weekend promo series pairing 20% offers with interactive polls',
    },
    summary: {
      ar: 'إدارة محتوى سوشيال ميديا تجمع بين العروض المباشرة والبوستات التفاعلية لزيادة الوصول العضوي.',
      en: 'Balanced social mix combining promotional urgency with interactive posts to maximize organic reach.',
    },
  },
  {
    id: 'social-woody',
    image: '/assets/webp/social-woody.webp',
    category: 'social',
    frame: 'mobile-feed',
    client: { ar: 'وودي للمطابخ والدريسنج', en: 'Woody Kitchens & Dressing' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'محتوى تعليمي وهندسي يعزّز الثقة ويمهّد لجمع Leads مؤهلة',
      en: 'Educational engineering posts positioning quality materials for high-ticket leads',
    },
    summary: {
      ar: 'هوية محتوى هادئة تبرز خبرة 15 سنة وخامات مقاومة للخدش والحرارة لإقناع عملاء التجهيز.',
      en: 'Refined editorial content showcasing 15 years of craftsmanship and anti-scratch materials.',
    },
  },
  {
    id: 'social-kababgy',
    image: '/assets/webp/social-kababgy.webp',
    category: 'social',
    frame: 'mobile-feed',
    client: { ar: 'كبابجي فرحات الشرقاوي', en: 'Kababgy Farhat El Sharkawy' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'حملات عروض 111 ج.م وخدمات البوفيه المفتوح والتوصيل السريع',
      en: 'EGP 111 promo architecture, delivery push, and catering lead creatives',
    },
    summary: {
      ar: 'مزيج محتوى بين عروض القيمة السريعة وتغطية خدمات الحفلات والعزومات.',
      en: 'Dynamic restaurant feed balancing value meal offers with catering and delivery messaging.',
    },
  },
  {
    id: 'social-ali-elsharkawy',
    image: '/assets/webp/social-ali-elsharkawy.webp',
    category: 'social',
    frame: 'mobile-feed',
    client: { ar: 'علي الشرقاوي (منذ 1979)', en: 'Ali El Sharkawy (Since 1979)' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'إطلاق تشويقي للفرع الجديد + باقات عروض الـ 100 جنيه التفاعلية',
      en: 'New branch launch teaser campaign paired with EGP 100 combo offers',
    },
    summary: {
      ar: 'إعادة تقديم علامة مطاعم عريقة بلغة سوشيال ميديا عصرية ترفع المبيعات اليومية.',
      en: 'Modernized social feed for a heritage Cairo brand driving daily order volume and branch buzz.',
    },
  },
  {
    id: 'social-leen',
    image: '/assets/webp/social-leen.webp',
    category: 'social',
    frame: 'mobile-feed',
    client: { ar: 'ستور لين لمستحضرات التجميل', en: 'Store Leen Cosmetics' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'كتالوج عروض أسبوعية وباقات 1+1 للمواسم بأسعار واضحة للشراء الفوري',
      en: 'Weekly price-anchored offer catalog & 1+1 seasonal beauty bundles',
    },
    summary: {
      ar: 'تصميمات مبيعات مباشرة ساعدت المتجر على تسريع دوران المخزون في مواسم الأعياد.',
      en: 'Conversion-focused retail cards engineered to accelerate SKU turnover during seasonal peaks.',
    },
  },
  {
    id: 'social-energy-sport',
    image: '/assets/webp/social-energy-sport.webp',
    category: 'social',
    frame: 'mobile-feed',
    client: { ar: 'أكاديمية إنرجي سبورت', en: 'Energy Sport Academy' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'تغطية 4 شرائح اشتراك (سيدات، أطفال، زعانف، وعلاج مائي) بـ CTA مباشر',
      en: 'Segmented messaging across 4 academy tracks with direct enrollment CTAs',
    },
    summary: {
      ar: 'محتوى توعوي وتحفيزي يوضح برامج التدريب المتخصصة ويحوّل التفاعل لاشتراكات.',
      en: 'Targeted enrollment creatives highlighting private ladies sessions, hydrotherapy, and swim programs.',
    },
  },
  {
    id: 'photo-woody-kitchens',
    image: '/assets/webp/photo-woody-kitchens.webp',
    category: 'photo',
    frame: 'editorial-photo',
    client: { ar: 'مطابخ وودي', en: 'Woody Kitchens' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'جلسة تصوير معمارية أبرزت تفاصيل الخشب والرخام لحملات الـ High-Ticket',
      en: 'Architectural shoot showcasing wood & marble finishes for high-ticket ads',
    },
    summary: {
      ar: 'إشراف كامل على زوايا الإضاءة والتكوين لتجهيز أصول بصرية عالية الثقة للموقع والإعلانات.',
      en: 'Directed architectural kitchen photography built to elevate website credibility and paid retargeting.',
    },
  },
  {
    id: 'photo-food',
    image: '/assets/webp/photo-food.webp',
    category: 'photo',
    frame: 'editorial-photo',
    client: { ar: 'علي الشرقاوي', en: 'Ali El Sharkawy' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'مكتبة صور قائمة كاملة (أطباق وساندوتشات) رفعت معدل النقر على إعلانات الأكل',
      en: 'Full menu food photography library boosting CTR across delivery ads',
    },
    summary: {
      ar: 'تصوير أكل واقعي وفاتح للشهية مهيّأ للمنيو والمنصات الإعلانية وتطبيقات التوصيل.',
      en: 'Appetizing overhead and handheld food shoots crafted for social campaigns and delivery menus.',
    },
  },
  {
    id: 'photo-flavor',
    image: '/assets/webp/photo-flavor.webp',
    category: 'photo',
    frame: 'editorial-photo',
    client: { ar: 'مخبوزات فليفر', en: 'Flavor Bakery' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'تصوير استوديو موحّد لـ 12+ صنف مخبوزات جاهز للمتجر الإلكتروني والسوشيال',
      en: 'Consistent dark-slate studio shoot across 12+ SKUs for web & social',
    },
    summary: {
      ar: 'إشراف فني على تنسيق الإضاءة والخلفية الداكنة لإبراز قرمشة ولون المخبوزات.',
      en: 'Art-directed flat-lay photography using unified slate surfaces to highlight bakery textures.',
    },
  },
  {
    id: 'photo-desserts',
    image: '/assets/webp/photo-desserts.webp',
    category: 'photo',
    frame: 'editorial-photo',
    client: { ar: 'حلواني الشيبى', en: 'El Sheby Patisserie' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'جلسات تصوير موسمية (شوكولاتة، كحك، دوناتس) قادت حملات الأعياد',
      en: 'Seasonal hero shoots (chocolate, Eid cookies, pastries) powering holiday ads',
    },
    summary: {
      ar: 'إنتاج بصري متكامل لمنتجات الحلويات الشرقية والغربية يخدم الحملات الإعلانية عالية التحويل.',
      en: 'High-impact dessert styling and photography engineered for seasonal conversion campaigns.',
    },
  },
  {
    id: 'packaging-honey',
    image: '/assets/webp/packaging-honey.webp',
    category: 'packaging',
    frame: 'packaging-studio',
    client: { ar: 'وكالة المتوكل للعسل الطبيعي', en: 'El Motawakel Natural Honey' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'خط ليبلات مطبوعة فعليًا لعدة أصناف عسل مع QR وتفاصيل جودة واضحة على الرف',
      en: 'Print-produced multi-SKU jar label line with QR codes and shelf clarity',
    },
    summary: {
      ar: 'تصميم وتجهيز مطبوعات عبوات العسل الطبيعي (سدر، حبة البركة، مكسرات) من الملف حتى الإنتاج.',
      en: 'Production-ready honey jar labels executed from die-cut layout through final retail shelf rollout.',
    },
  },
  {
    id: 'packaging-coffee',
    image: '/assets/webp/packaging-coffee.webp',
    category: 'packaging',
    frame: 'packaging-studio',
    client: { ar: 'بن المتوكل', en: 'El Motawakel Coffee' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'هوية أكواب ورقية وعلب تيك أواي فاخرة تعزّز حضور البراند في كل طلب',
      en: 'Luxury takeaway cup series & carrier box strengthening offline recall',
    },
    summary: {
      ar: 'تغليف أكواب القهوة وحوامل الطلبات بألوان الأسود والذهبي لتجربة عميل مميزة.',
      en: 'Gold-on-black coffee cup and multi-cup carrier packaging built for memorable takeaway branding.',
    },
  },
  {
    id: 'packaging-flavor',
    image: '/assets/webp/packaging-flavor.webp',
    category: 'packaging',
    frame: 'packaging-studio',
    client: { ar: 'مخبوزات فليفر', en: 'Flavor Bakery' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'منظومة تغليف كاملة (علب مخبوزات، أكياس ورقية، وبوكسات هدايا)',
      en: 'Complete packaging suite: pastry boxes, kraft bags & patterned gift sleeves',
    },
    summary: {
      ar: 'نظام تغليف متناسق يجمع بين العملية على الرف والفخامة عند التقديم.',
      en: 'Cohesive retail packaging system uniting functional durability with boutique shelf appeal.',
    },
  },
  {
    id: 'packaging-woody',
    image: '/assets/webp/packaging-woody.webp',
    category: 'packaging',
    frame: 'packaging-studio',
    client: { ar: 'وودي & جيماريا', en: 'Woody & Jemaria' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'مطبوعات شركات ومعارض (بروشورات، فولدرات، وشنط بمقاسات إنتاج دقيقة)',
      en: 'Showroom & corporate collateral: brochures, folders & spec-ready bags',
    },
    summary: {
      ar: 'تجهيز ملفات الطباعة بمقاسات دقيقة لتقديم تجربة براند احترافية في المعاينات والاجتماعات.',
      en: 'Print-spec brochures, presentation folders, and dimensioned showroom bags ready for production.',
    },
  },
  {
    id: 'website-flavor',
    image: '/assets/webp/website-flavor.webp',
    category: 'websites',
    frame: 'laptop-browser',
    client: { ar: 'موقع مخبوزات فليفر', en: 'Flavor Bakery Website' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'واجهة ثنائية اللغة تعرض 6 أقسام منتجات وفروع العلامة بوضوح سريع',
      en: 'Bilingual brand site showcasing 6 product categories & store locator',
    },
    summary: {
      ar: 'تصميم وتجربة مستخدم لموقع تعريفي يحوّل الزوار من الحملات إلى تصفح المنتجات وطلب الفروع.',
      en: 'Clean editorial web experience converting paid campaign traffic into product discovery and store visits.',
    },
  },
  {
    id: 'website-united-egy',
    image: '/assets/webp/website-united-egy.webp',
    category: 'websites',
    frame: 'laptop-browser',
    client: { ar: 'موقع United EGY للتطوير العقاري', en: 'United EGY Real Estate Website' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'بوابة شركات وتطوير عقاري مهيّأة لاستقبال ترافيك حملات ميتا وجوجل وتيك توك',
      en: 'Corporate construction & finishing web hub built for multi-channel lead gen',
    },
    summary: {
      ar: 'واجهة داكنة عصرية تبرز خدمات المقاولات والتشطيبات وتدعم تحويل العملاء المحتملين.',
      en: 'Sleek dark architectural website designed to qualify inbound real-estate and finishing inquiries.',
    },
  },
  {
    id: 'website-as-international',
    image: '/assets/webp/website-as-international.webp',
    category: 'websites',
    frame: 'laptop-browser',
    client: { ar: 'متجر AS International — الكويت', en: 'AS International E-Commerce — Kuwait' },
    market: { ar: 'الخليج', en: 'GCC' },
    metric: {
      ar: 'متجر إلكتروني ثنائي اللغة بعملة الدينار الكويتي مع تصنيفات موسمية جاهزة للشراء',
      en: 'Bilingual KWD e-commerce storefront with seasonal category merchandising',
    },
    summary: {
      ar: 'تجربة تسوّق منظمة لمنتجات الحفلات والبالونات في السوق الخليجي مع تصفح سريع للمنتجات.',
      en: 'Structured GCC online storefront featuring clear category hierarchy and direct KWD checkout flow.',
    },
  },
  {
    id: 'branding-nile-eagle',
    image: '/assets/webp/branding-nile-eagle.webp',
    category: 'branding',
    frame: 'brand-sheet',
    client: { ar: 'نايل إيجل — الخليج', en: 'Nile Eagle — GCC' },
    market: { ar: 'الخليج', en: 'GCC' },
    metric: {
      ar: 'هوية بصرية كاملة بشبكة هندسية (Grid) وتطبيقات رقمية ولوحات خارجية',
      en: 'Complete geometric grid identity with digital, print & outdoor signage specs',
    },
    summary: {
      ar: 'بناء شعار يدمج رمزية النسر والنيل بنظام ألوان رسمي وتطبيقات جاهزة للنشر.',
      en: 'Symbol combining eagle and Nile geometry into an authoritative corporate brand system.',
    },
  },
  {
    id: 'branding-party',
    image: '/assets/webp/branding-party.webp',
    category: 'branding',
    frame: 'brand-sheet',
    client: { ar: 'بارتي — الخليج', en: "Let's Party — GCC" },
    market: { ar: 'الخليج', en: 'GCC' },
    metric: {
      ar: 'نظام شعار مرح متعدد الاستخدامات (ألوان، أبيض، أسود) مع دليل باليتة واضحة',
      en: 'Versatile multi-variant identity system with full color & monochrome lockups',
    },
    summary: {
      ar: 'هوية بصرية حيوية لمتجر مستلزمات حفلات خليجي قابلة للتطبيق على التغليف والمتجر.',
      en: 'Playful celebratory brand mark engineered for retail packaging, signage, and digital storefront use.',
    },
  },
  {
    id: 'branding-aslam',
    image: '/assets/webp/branding-aslam.webp',
    category: 'branding',
    frame: 'brand-sheet',
    client: { ar: 'أسلم كوزموميديكال', en: 'Aslam Cosmomedical' },
    market: { ar: 'مصر', en: 'Egypt' },
    metric: {
      ar: 'بناء مونوغرام AC يجمع الإنسان والقلب مع تطبيقات العبوات واللافتات الخارجية',
      en: 'Custom AC monogram uniting care & medicine across packaging and signage',
    },
    summary: {
      ar: 'هوية طبية وتجميلية دقيقة مبنية على شبكة هندسية تمنح البراند موثوقية فورية.',
      en: 'Precision-gridded cosmomedical identity establishing instant clinical trust across touchpoints.',
    },
  },
  {
    id: 'branding-logos',
    image: '/assets/webp/branding-logos.webp',
    category: 'branding',
    frame: 'brand-sheet',
    client: { ar: 'مجموعة شعارات مختارة', en: 'Selected Logo Folio' },
    market: { ar: 'مصر والخليج', en: 'Egypt & GCC' },
    metric: {
      ar: '6 شعارات تجارية لقطاعات الأغذية، الرياضة، الألعاب، والجمال في مصر والخليج',
      en: '6 commercial brand marks across F&B, sports, toys & beauty in Egypt & GCC',
    },
    summary: {
      ar: 'نماذج متنوعة من تصميم الشعارات التجارية (King Burger, Energy Sport, Crazy Toys, Leen وغيرها).',
      en: 'Cross-sector logo collection built for immediate commercial recognition across print and digital.',
    },
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'media-buying',
    number: '01',
    title: { ar: 'شراء إعلانات وتسويق بالأداء', en: 'Media Buying & Performance' },
    description: {
      ar: 'حملات ميتا وتيك توك وجوجل مبنية على تحليل البيانات لاقتناص أعلى عائد على الإنفاق الإعلاني.',
      en: 'Data-driven Meta, TikTok & Google campaigns engineered to scale profitable sales and qualified leads.',
    },
    thumbnail: '/assets/webp/campaigns-woody.webp',
    filterCategory: 'campaigns',
  },
  {
    id: 'social-strategy',
    number: '02',
    title: { ar: 'استراتيجية ومحتوى سوشيال ميديا', en: 'Social Strategy & Content' },
    description: {
      ar: 'خطط محتوى وإدارة حسابات متكاملة تبني ثقة الجمهور وتحوّل التفاعل إلى طلبات فعلية.',
      en: 'Structured content calendars and channel management that turn brand attention into repeat customers.',
    },
    thumbnail: '/assets/webp/social-flavor.webp',
    filterCategory: 'social',
  },
  {
    id: 'creative-direction',
    number: '03',
    title: { ar: 'إخراج إبداعي — فيديو وتصميم', en: 'Creative Direction — Video & Design' },
    description: {
      ar: 'إشراف كامل على الفيديوهات الإعلانية والتصميمات التجارية من الفكرة وحتى جاهزية النشر.',
      en: 'Directing performance ad creatives, Reels, and commercial visuals from concept through final cut.',
    },
    thumbnail: '/assets/webp/social-king-shawerma.webp',
    filterCategory: 'social',
  },
  {
    id: 'branding',
    number: '04',
    title: { ar: 'براندينج وهوية بصرية', en: 'Branding & Visual Identity' },
    description: {
      ar: 'بناء شعارات وهويات متماسكة لبراندات مصر والخليج تمنحك حضورًا فارقًا من أول نظرة.',
      en: 'Distinctive logos and full brand identity systems built for Egypt & GCC commercial growth.',
    },
    thumbnail: '/assets/webp/branding-nile-eagle.webp',
    filterCategory: 'branding',
  },
  {
    id: 'photography',
    number: '05',
    title: { ar: 'إشراف على التصوير', en: 'Photography Art Direction' },
    description: {
      ar: 'تخطيط وإخراج جلسات تصوير المنتجات والأكل والديكور لخدمة الحملات والمحتوى البيعي.',
      en: 'Planned commercial shoots for food, products, and interiors tailored specifically for high-CTR ads.',
    },
    thumbnail: '/assets/webp/photo-woody-kitchens.webp',
    filterCategory: 'photo',
  },
  {
    id: 'packaging',
    number: '06',
    title: { ar: 'طباعة وتغليف', en: 'Printing & Packaging' },
    description: {
      ar: 'تصميم عبوات وليبلات ومطبوعات جاهزة للإنتاج تنقل هوية براندك باحترافية على الرف.',
      en: 'Print-spec packaging, labels, and showroom collateral engineered to stand out on retail shelves.',
    },
    thumbnail: '/assets/webp/packaging-coffee.webp',
    filterCategory: 'packaging',
  },
  {
    id: 'websites',
    number: '07',
    title: { ar: 'مواقع إلكترونية', en: 'Websites & Landing Pages' },
    description: {
      ar: 'مواقع تعريفية ومتاجر سريعة مهيّأة لاستقبال ترافيك الحملات الإعلانية وتحويله لمبيعات.',
      en: 'Fast brand sites and storefronts architected to receive paid ad traffic and maximize conversion.',
    },
    thumbnail: '/assets/webp/website-flavor.webp',
    filterCategory: 'websites',
  },
  {
    id: 'events',
    number: '08',
    title: { ar: 'تشغيل وإنتاج فعاليات', en: 'Event Operations & Production' },
    description: {
      ar: 'قيادة تشغيل قمم وحفلات ومعارض على مستوى الجمهورية بتخطيط ميداني وإدارة أزمات فورية.',
      en: 'End-to-end ground operations and crisis leadership for nationwide business summits, expos & ceremonies.',
    },
    thumbnail: '/assets/webp/service-events.webp',
    sectionHref: '#events',
  },
];

// Ordered chronologically from Freelance (2021) -> Anhager Egypt (Present) so scroll-linked progress builds forward
export const TIMELINE_ITEMS: TimelineItem[] = [
  {
    id: 'freelance-2021',
    yearBadge: '2021',
    period: { ar: 'يوليو 2021 — حتى الآن', en: 'Jul 2021 — Present' },
    role: { ar: 'ميديا باير فريلانس', en: 'Freelance Media Buyer' },
    organization: { ar: 'عملاء في مصر والخليج', en: 'Egypt & GCC Clients' },
    highlight: { ar: 'عائد حتى 8x ROAS', en: 'Up to 8x ROAS' },
    description: {
      ar: 'إدارة إنفاق إعلاني من 300 إلى 10,000 دولار شهريًا لبراندات في مصر ودول الخليج عبر قطاعات المطاعم والتجارة والخدمات.',
      en: 'Managing $300–$10,000/month in ad spend for Egypt and Gulf brands across F&B, retail, and services.',
    },
  },
  {
    id: 'eventocity-2022',
    yearBadge: '2022',
    period: { ar: '2022 — حتى الآن', en: '2022 — Present' },
    role: { ar: 'قائد تشغيل وإنتاج فعاليات', en: 'Event Operations Manager' },
    organization: { ar: 'Eventocity ووكالات شريكة', en: 'Eventocity & Partner Agencies' },
    highlight: { ar: 'قمم وحفلات على مستوى الجمهورية', en: 'Nationwide Summits & Expos' },
    description: {
      ar: 'تخطيط وتشغيل ميداني وإدارة أزمات لقمم Business Empowerment وحفلات تكريم TOFAS ومعارض توظيف وملتقيات إبداعية كبرى.',
      en: 'End-to-end ground operations, crew command, and live crisis control across Business Empowerment summits, TOFAS ceremonies, and career expos.',
    },
  },
  {
    id: 'united-egy-2024',
    yearBadge: '2024',
    period: { ar: 'مارس 2024 — نوفمبر 2024', en: 'Mar 2024 — Nov 2024' },
    role: { ar: 'مدير تسويق سوشيال ميديا', en: 'Social Media Marketing Manager' },
    organization: { ar: 'United EGY', en: 'United EGY' },
    highlight: { ar: 'Lead Gen متعدد المنصات', en: 'Multi-Channel Lead Gen' },
    description: {
      ar: 'قيادة حملات توليد العملاء المحتملين (Lead Generation) على ميتا وتيك توك وجوجل لقطاع العقارات والتشطيبات.',
      en: 'Directed lead-generation acquisition funnels across Meta, TikTok, and Google for construction and finishing.',
    },
  },
  {
    id: 'notification-2024',
    yearBadge: '2024–25',
    period: { ar: 'نوفمبر 2024 — مارس 2025', en: 'Nov 2024 — Mar 2025' },
    role: { ar: 'سينيور سوشيال ميديا ستراتيجيست', en: 'Senior Social Media Strategist' },
    organization: { ar: 'وكالة نوتيفيكيشن', en: 'Notification Agency' },
    highlight: { ar: '+40% تحسّن أداء الحملات', en: '+40% Campaign Lift' },
    description: {
      ar: 'قيادة استراتيجيات المحتوى والأداء ورفع كفاءة الحملات بنسبة +40% من خلال اختبارات A/B الممنهجة وتحليل البيانات.',
      en: 'Led social strategy and improved campaign performance by +40% through structured A/B testing and analytics.',
    },
  },
  {
    id: 'anhager-2025',
    yearBadge: '2025 — NOW',
    period: { ar: 'يونيو 2025 — حتى الآن', en: 'Jun 2025 — Present' },
    role: { ar: 'سينيور سوشيال ميديا سبيشاليست', en: 'Senior Social Media Specialist' },
    organization: { ar: 'وكالة أنهاجر مصر (Anhager Egypt)', en: 'Anhager Egypt Agency' },
    highlight: { ar: '30x ROAS · ميزانيات 150K/شهر', en: '30x ROAS · EGP 150K/mo' },
    description: {
      ar: 'إدارة حسابات براندات كبرى مثل Luxer وB-smart بميزانيات تصل لـ 150 ألف جنيه شهريًا للبراند — وتحقيق إيرادات +3 مليون جنيه من حملة 100 ألف جنيه.',
      en: 'Managing flagship accounts including Luxer and B-smart at up to EGP 150K/month per brand — delivering EGP 3M+ revenue from an EGP 100K campaign.',
    },
    current: true,
  },
];

export const EVENTS_LIST: EventItem[] = [
  {
    id: 'business-empowerment',
    tag: { ar: 'قمم أعمال', en: 'Business Summits' },
    title: { ar: 'قمم Business Empowerment', en: 'Business Empowerment Summits' },
    partner: { ar: 'مع Eventocity ووكالات شريكة', en: 'With Eventocity & Partner Agencies' },
    description: {
      ar: 'قيادة تشغيل قمم أعمال متخصصة في الذكاء الاصطناعي والمبيعات والتسويق بتنظيم متكامل للحضور والمتحدثين.',
      en: 'Operations leadership for executive summits focused on AI, sales, and marketing with seamless stage & crowd flow.',
    },
  },
  {
    id: 'tofas-ceremonies',
    tag: { ar: 'فعاليات على مستوى الجمهورية', en: 'Nationwide Ceremonies' },
    title: { ar: 'حفلات تكريم TOFAS', en: 'TOFAS Nationwide Ceremonies' },
    partner: {
      ar: 'مؤسسة SPREX اليابانية والمديريات التعليمية',
      en: 'Japanese SPREX Foundation & Education Directorates',
    },
    description: {
      ar: 'تشغيل وإنتاج حفلات تكريم كبرى بالتعاون مع مؤسسة SPREX اليابانية والمديريات التعليمية في محافظات مصر.',
      en: 'End-to-end production and ground execution of award ceremonies with the Japanese SPREX Foundation and Egyptian Educational Directorates.',
    },
  },
  {
    id: 'career-expos',
    tag: { ar: 'معارض وملتقيات مهنية', en: 'Career Expos' },
    title: { ar: 'معارض التوظيف والملتقيات الكبرى', en: 'Career Fairs & Employment Expos' },
    partner: { ar: 'ABC Career · TMC Vol. 2 · Creatives X', en: 'ABC Career · TMC Vol. 2 · Creatives X' },
    description: {
      ar: 'إدارة حركة الزوار والأجنحة والفرق الميدانية في معارض توظيف وملتقيات إبداعية عالية الكثافة.',
      en: 'Managing exhibitor operations, attendee throughput, and on-site crews across high-density career expos.',
    },
  },
  {
    id: 'ground-control',
    tag: { ar: 'تحكّم ميداني', en: 'Ground Control' },
    title: { ar: 'إدارة الأزمات وقيادة فرق التشغيل', en: 'Crisis Management & Crew Command' },
    partner: { ar: 'Eventocity · من 2022 وحتى الآن', en: 'Eventocity · 2022 — Present' },
    description: {
      ar: 'توجيه فرق التشغيل لحظة بلحظة وحل المشكلات اللوجستية الفورية لضمان خروج الفعالية بدون أي تعطّل.',
      en: 'Real-time operational command and rapid problem-solving keeping large-scale live events running without friction.',
    },
  },
];

export const CERTIFICATIONS: BilingualText[] = [
  { ar: 'التسويق الرقمي — Google Digital Marketing', en: 'Google Digital Marketing' },
  { ar: 'نانوديجري التسويق الرقمي — Udacity Nanodegree', en: 'Udacity Digital Marketing Nanodegree' },
  { ar: 'التسويق عبر لينكدإن — LinkedIn Marketing', en: 'LinkedIn Marketing Certification' },
  {
    ar: 'دبلومة التسويق الرقمي والاستراتيجي — Presidents of Market',
    en: 'Presidents of Market — Digital & Strategic Marketing Diploma',
  },
  {
    ar: 'بكالوريوس نظم معلومات إدارية -- HICMIS',
    en: 'B.Sc. Management Information Systems -- HICMIS',
  },
];

export const DAILY_TOOLS: string[] = [
  'Meta Business Suite',
  'TikTok Ads Manager',
  'Google Ads',
  'Google Analytics (GA4)',
  'Meta Pixel',
  'Figma',
  'Photoshop',
  'Illustrator',
  'CapCut',
  'WordPress / WooCommerce',
  'Hootsuite',
  'AI Studio',
];
