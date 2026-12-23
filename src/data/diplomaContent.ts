import type { BilingualText } from './content';

export type DiplomaLevelValue = 'beginner' | 'basics' | 'working';
export type DiplomaGoalValue = 'job' | 'freelance' | 'business';
export type DiplomaTimeValue = 'morning' | 'afternoon' | 'evening';
export type DiplomaSourceValue = '' | 'instagram' | 'facebook' | 'friend' | 'google' | 'other';

export interface DiplomaOption<T extends string> {
  value: T;
  label: BilingualText;
}

export interface DiplomaFaqItem {
  id: string;
  question: BilingualText;
  answer: BilingualText;
}

export const DIPLOMA_LEVEL_OPTIONS: DiplomaOption<DiplomaLevelValue>[] = [
  { value: 'beginner', label: { ar: 'مبتدئ تمامًا', en: 'Complete Beginner' } },
  { value: 'basics', label: { ar: 'عندي أساسيات', en: 'I Have the Basics' } },
  {
    value: 'working',
    label: { ar: 'بشتغل في المجال وعايز أتطور', en: 'Working in the Field & Want to Level Up' },
  },
];

export const DIPLOMA_GOAL_OPTIONS: DiplomaOption<DiplomaGoalValue>[] = [
  {
    value: 'job',
    label: { ar: 'وظيفة في شركة أو وكالة', en: 'A Job at a Company or Agency' },
  },
  { value: 'freelance', label: { ar: 'شغل فريلانس', en: 'Freelance Work' } },
  {
    value: 'business',
    label: { ar: 'تطوير مشروعي أو البراند بتاعي', en: 'Growing My Own Business or Brand' },
  },
];

export const DIPLOMA_TIME_OPTIONS: DiplomaOption<DiplomaTimeValue>[] = [
  { value: 'morning', label: { ar: 'صباحًا', en: 'Morning' } },
  { value: 'afternoon', label: { ar: 'بعد الظهر', en: 'Afternoon' } },
  { value: 'evening', label: { ar: 'مساءً', en: 'Evening' } },
];

export const DIPLOMA_SOURCE_OPTIONS: DiplomaOption<Exclude<DiplomaSourceValue, ''>>[] = [
  { value: 'instagram', label: { ar: 'إنستجرام', en: 'Instagram' } },
  { value: 'facebook', label: { ar: 'فيسبوك', en: 'Facebook' } },
  { value: 'friend', label: { ar: 'صديق أو زميل', en: 'Friend or Colleague' } },
  { value: 'google', label: { ar: 'بحث جوجل', en: 'Google Search' } },
  { value: 'other', label: { ar: 'أخرى', en: 'Other' } },
];

export const DIPLOMA_COPY = {
  eyebrow: {
    ar: 'التقديم للدبلومة',
    en: 'Diploma Application',
  },
  title: {
    ar: 'دبلومة تسويق السوشيال ميديا — عملية 75%',
    en: 'Social Media Marketing Diploma — 75% Hands-On',
  },
  subtitle: {
    ar: 'شغلك هو اللي هيعلّمك، مش النظري. دبلومة أوفلاين بالكامل لمدة تقارب 3 شهور، بتطبيق عملي على شغل حقيقي، ومتابعة من فريق مساعدة متخصص طوال فترة الدبلومة عشان تتأهل لسوق العمل بكفاءة عالية.',
    en: 'Real work is what teaches you—not theory. A 100% offline diploma lasting around 3 months with hands-on execution on real projects and dedicated support team follow-up throughout, preparing you to enter the job market with high competence.',
  },
  metaLabels: {
    location: { ar: 'المكان', en: 'Location' },
    startDate: { ar: 'تاريخ البداية', en: 'Start Date' },
    schedule: { ar: 'مواعيد المحاضرات', en: 'Schedule' },
  },
  quickFacts: [
    { ar: 'أوفلاين بالكامل', en: '100% Offline' },
    { ar: 'حوالي 3 شهور', en: 'Approx. 3 Months' },
    { ar: '20 طالبًا كحد أقصى للدفعة', en: 'Max 20 Students / Cohort' },
    { ar: '75% عملي وتطبيقي', en: '75% Practical & Applied' },
    { ar: 'القبول باجتياز المقابلة', en: 'Admission by Interview' },
  ] as BilingualText[],
  instructor: {
    heading: {
      ar: 'مين اللي هيعلّمك ويعمل معاك المقابلة؟',
      en: 'Who Will Teach & Interview You?',
    },
    bio: {
      ar: 'إسلام سعيد — Media Buyer وSenior Social Media Specialist من القاهرة. يدير ميزانيات إعلانية تصل إلى 150 ألف جنيه شهريًا للبراند الواحد، وحقق عائدًا إعلانيًا (ROAS) وصل إلى 30x في حملة بميزانية 100 ألف جنيه حققت إيرادات تتجاوز 3 ملايين جنيه، وعائدًا يصل إلى 8x لعملاء في مصر والخليج. قدّم استشارات لشركات ومؤسسات مختلفة في مجالات متنوعة، واشتغل مع براندات في مصر والخليج في قطاعات الأغذية والمطاعم والتجزئة والخدمات وغيرها، ويدير أيضًا تشغيل وإنتاج فعاليات ومؤتمرات منذ 2022. المقابلات الشخصية للقبول في الدبلومة يجريها إسلام سعيد بنفسه، وليس أي فرد من الفريق.',
      en: 'Islam Saeid — Media Buyer & Senior Social Media Specialist from Cairo. He manages monthly ad budgets of up to EGP 150,000 per brand, delivered a 30x ROAS on an EGP 100,000 campaign generating over EGP 3M in revenue, and achieved up to 8x ROAS for clients across Egypt and the GCC. He has advised diverse companies and organizations, partnered with Egypt & GCC brands across F&B, restaurants, retail, and services, and has led live event & conference operations since 2022. Personal admission interviews are conducted directly by Islam Saeid himself—not by any team member.',
    },
    highlights: [
      {
        value: { ar: '30x ROAS', en: '30x ROAS' },
        label: { ar: 'أعلى عائد إعلاني محقق', en: 'Peak Verified ROAS' },
      },
      {
        value: { ar: 'حتى 150 ألف جنيه', en: 'Up to EGP 150K' },
        label: { ar: 'ميزانية شهرية للبراند', en: 'Monthly Budget / Brand' },
      },
      {
        value: { ar: 'مصر والخليج', en: 'Egypt & GCC' },
        label: { ar: 'عملاء في مصر والخليج', en: 'Clients in Egypt & GCC' },
      },
    ],
  },
  acceptance: {
    heading: {
      ar: 'إزاي القبول بيتم؟',
      en: 'How Does Admission Work?',
    },
    steps: [
      {
        number: '01',
        title: { ar: 'املأ فورم التقديم', en: 'Fill Out the Application Form' },
        body: {
          ar: 'التقديم لا يعني القبول.',
          en: 'Submitting an application does not guarantee acceptance.',
        },
      },
      {
        number: '02',
        title: { ar: 'ادفع جدية الحجز وحدّد مقابلتك', en: 'Pay Reservation Deposit & Schedule Interview' },
        body: {
          ar: 'مبلغ 1,000 جنيه كجدية حجز لعدم إضاعة الوقت، لأن المقابلات يجريها المدرب إسلام سعيد شخصيًا. المبلغ ليس رسومًا إضافية؛ هو الدفعة الأولى ويُخصم من سعر الدبلومة.',
          en: 'An EGP 1,000 reservation deposit prevents wasted slots since interviews are conducted personally by Islam Saeid. It is not an extra fee—it counts as your 1st installment and is deducted from the diploma tuition.',
        },
      },
      {
        number: '03',
        title: { ar: 'اجتز المقابلة وابدأ', en: 'Pass the Interview & Start' },
        body: {
          ar: 'اجتياز المقابلة يعني القبول النهائي، وفي حالة عدم التوفيق في القبول تُرد جدية الحجز كاملة.',
          en: 'Passing the interview confirms your final admission. If you are not accepted, your reservation deposit is refunded in full.',
        },
      },
    ],
  },
  pricing: {
    offerTitle: {
      ar: 'خصم 50% بمناسبة رأس السنة وإطلاق الدبلومة حتى 10 يناير 2027',
      en: '50% Off — New Year & Launch Offer Until January 10, 2027',
    },
    standardTitle: {
      ar: 'رسوم الدبلومة ونظام الدفعات',
      en: 'Diploma Tuition & Installment Plan',
    },
    currency: { ar: 'جنيه', en: 'EGP' },
    beforePriceLabel: { ar: 'السعر قبل الخصم', en: 'Original Price' },
    afterPriceLabel: { ar: 'السعر بعد الخصم', en: 'Launch Price' },
    standardPriceLabel: { ar: 'سعر الدبلومة', en: 'Diploma Tuition' },
    countdownLabel: {
      ar: 'الوقت المتبقي على انتهاء خصم الإطلاق:',
      en: 'Time remaining for the 50% launch discount:',
    },
    countdownUnits: {
      days: { ar: 'يوم', en: 'Days' },
      hours: { ar: 'ساعة', en: 'Hours' },
      minutes: { ar: 'دقيقة', en: 'Min' },
      seconds: { ar: 'ثانية', en: 'Sec' },
    },
    installmentHeadline: {
      ar: 'يُدفع على 4 دفعات طوال فترة الدبلومة',
      en: 'Payable in 4 installments throughout the diploma',
    },
    installments: [
      {
        label: { ar: 'الدفعة الأولى', en: '1st Installment' },
        detail: {
          ar: '1,000 جنيه جدية حجز عند التقديم، وتُخصم من السعر.',
          en: 'EGP 1,000 reservation deposit upon applying, deducted from tuition.',
        },
      },
      {
        label: { ar: 'الدفعة الثانية', en: '2nd Installment' },
        detail: { ar: 'بعد القبول النهائي.', en: 'Due after final acceptance.' },
      },
      {
        label: { ar: 'الدفعتان الثالثة والرابعة', en: '3rd & 4th Installments' },
        detail: { ar: 'طوال فترة الدبلومة.', en: 'Paid across the diploma duration.' },
      },
    ],
  },
  applicants: {
    appliedSuffix: { ar: 'متقدمًا حتى الآن', en: 'applicants so far' },
    seatsLabel: { ar: '20 مقعدًا فقط في الدفعة', en: 'Only 20 seats per cohort' },
    note: {
      ar: 'سيتم التواصل مع المتقدمين لتحديد موعد المقابلة. القبول باجتياز المقابلة، وليس بأسبقية التقديم.',
      en: 'Applicants will be contacted to schedule their interview. Admission is based on passing the interview, not first-come-first-served.',
    },
  },
  form: {
    heading: { ar: 'قدّم الآن في خطوتين', en: 'Apply Now in 2 Steps' },
    step1Title: { ar: 'الخطوة 1: بياناتك', en: 'Step 1: Your Details' },
    step2Title: { ar: 'الخطوة 2: جدية الحجز', en: 'Step 2: Reservation Deposit' },
    step1Short: { ar: 'بياناتك', en: 'Your Details' },
    step2Short: { ar: 'جدية الحجز', en: 'Reservation Deposit' },
    fields: {
      fullName: {
        label: { ar: 'الاسم بالكامل', en: 'Full Name' },
        placeholder: { ar: 'اكتب اسمك الثلاثي', en: 'Enter your full name' },
      },
      whatsapp: {
        label: { ar: 'رقم الواتساب', en: 'WhatsApp Number' },
        placeholder: { ar: '01xxxxxxxxx', en: '01xxxxxxxxx' },
        hint: { ar: 'رقم موبايل مصري 11 رقمًا يبدأ بـ 01', en: '11-digit Egyptian mobile starting with 01' },
      },
      email: {
        label: { ar: 'البريد الإلكتروني', en: 'Email Address' },
        placeholder: { ar: 'name@example.com', en: 'name@example.com' },
      },
      city: {
        label: { ar: 'المحافظة / المدينة', en: 'Governorate / City' },
        placeholder: { ar: 'مثال: القاهرة، الجيزة، الإسكندرية', en: 'e.g., Cairo, Giza, Alexandria' },
        hint: { ar: 'مطلوب لأن الدبلومة أوفلاين بالكامل', en: 'Required because the diploma is 100% offline' },
      },
      level: {
        label: { ar: 'مستواك الحالي', en: 'Current Level' },
        placeholder: { ar: 'اختار مستواك الحالي', en: 'Select your current level' },
      },
      goal: {
        label: { ar: 'هدفك بعد الدبلومة', en: 'Your Goal After the Diploma' },
        placeholder: { ar: 'اختار هدفك الأساسي', en: 'Select your primary goal' },
      },
      interviewTime: {
        label: { ar: 'الأوقات المناسبة للمقابلة', en: 'Preferred Interview Time' },
        placeholder: { ar: 'اختار الوقت الأنسب لك', en: 'Select your preferred slot' },
      },
      source: {
        label: { ar: 'عرفت عن الدبلومة منين؟ (اختياري)', en: 'How Did You Hear About the Diploma? (Optional)' },
        placeholder: { ar: 'اختياري — اختار المصدر', en: 'Optional — choose source' },
      },
      motivation: {
        label: { ar: 'ليه عايز تدخل الدبلومة؟', en: 'Why Do You Want to Join the Diploma?' },
        placeholder: {
          ar: 'احكي لنا باختصار عن هدفك وإيه اللي حابب تتعلمه أو تحققه (20 حرفًا على الأقل)...',
          en: 'Tell us briefly about your goal and what you want to achieve (at least 20 characters)...',
        },
        charCounter: { ar: 'حرف (الحد الأدنى 20)', en: 'chars (min 20)' },
      },
      declaration: {
        label: {
          ar: 'أفهم أن التقديم لا يعني القبول، وأن القبول يكون باجتياز المقابلة الشخصية مع المدرب إسلام سعيد، وأن مبلغ جدية الحجز 1,000 جنيه يُخصم من سعر الدبلومة كدفعة أولى ويُرد كاملًا في حالة عدم التوفيق في القبول، وأوافق على التواصل معي عبر واتساب والبريد الإلكتروني بخصوص التقديم.',
          en: 'I understand that applying does not guarantee acceptance, that admission requires passing a personal interview with instructor Islam Saeid, that the EGP 1,000 reservation deposit counts as the 1st installment deducted from the tuition and is fully refunded if not accepted, and I agree to be contacted via WhatsApp and email regarding my application.',
        },
      },
    },
    nextButton: { ar: 'التالي: جدية الحجز', en: 'Next: Reservation Deposit' },
    backButton: { ar: 'رجوع لتعديل البيانات', en: 'Back to Edit Details' },
    paymentGate: {
      instruction: {
        ar: 'لإتمام التقديم وتحديد موعد مقابلتك، حوّل مبلغ جدية الحجز 1,000 جنيه على المحفظة الإلكترونية أو إنستاباي على الرقم:',
        en: 'To complete your application and schedule your interview, transfer the EGP 1,000 reservation deposit via Mobile Wallet or InstaPay to:',
      },
      copyButton: { ar: 'نسخ الرقم', en: 'Copy Number' },
      copiedLabel: { ar: 'تم نسخ الرقم', en: 'Number Copied' },
      callButton: { ar: 'اتصال مباشر', en: 'Call Directly' },
      whatsappButton: { ar: 'تواصل واتساب', en: 'WhatsApp' },
      uploadLabel: {
        ar: 'ارفع سكرين شوت من إيصال التحويل (اختياري)',
        en: 'Upload Transfer Receipt Screenshot (Optional)',
      },
      uploadHint: {
        ar: 'الصيغ المقبولة: JPG أو PNG أو PDF — الحد الأقصى 5 ميجابايت',
        en: 'Accepted formats: JPG, PNG, or PDF — Max 5 MB',
      },
      chooseFile: { ar: 'اختار ملف الإيصال', en: 'Choose Receipt File' },
      replaceFile: { ar: 'استبدال الملف', en: 'Replace File' },
      removeFile: { ar: 'حذف الملف', en: 'Remove File' },
      receiptReadyBadge: {
        ar: 'جاهز للعرض بوضوح في الإيميل',
        en: 'Optimized for clear email viewing',
      },
      reassuranceNote: {
        ar: 'لو حوّلت، ارفع الإيصال عشان نسرّع تحديد مقابلتك. ولو لسه ما حوّلتش، ابعت التقديم برضه وهيتسجل، وفريق المتابعة هيتواصل معاك لإتمام جدية الحجز وتحديد المقابلة.',
        en: 'If you already transferred, upload the receipt so we can fast-track your interview. If you have not transferred yet, still submit your application—it will be registered and our follow-up team will reach out to complete your deposit and book your interview.',
      },
    },
    submitButton: { ar: 'إرسال التقديم', en: 'Submit Application' },
    submittingButton: { ar: 'جاري تجهيز وإرسال التقديم...', en: 'Preparing & Submitting...' },
    copyLinkBtn: { ar: 'نسخ رابط التقديم', en: 'Copy Application Link' },
    copyLinkDone: { ar: 'تم نسخ رابط التقديم للدبلومة', en: 'Diploma application link copied' },
    errors: {
      fullNameRequired: { ar: 'من فضلك اكتب اسمك بالكامل (3 أحرف على الأقل).', en: 'Please enter your full name (at least 3 characters).' },
      whatsappRequired: { ar: 'من فضلك أدخل رقم الواتساب.', en: 'Please enter your WhatsApp number.' },
      whatsappInvalid: {
        ar: 'رقم الواتساب لازم يكون رقم موبايل مصري صحيح مكوّن من 11 رقمًا يبدأ بـ 01 (مثال: 010xxxxxxxx).',
        en: 'Please enter a valid 11-digit Egyptian mobile number starting with 01 (e.g. 010xxxxxxxx).',
      },
      emailRequired: { ar: 'من فضلك أدخل بريدك الإلكتروني.', en: 'Please enter your email address.' },
      emailInvalid: { ar: 'صيغة البريد الإلكتروني غير صحيحة.', en: 'Please enter a valid email address.' },
      cityRequired: { ar: 'من فضلك اكتب المحافظة أو المدينة (الدبلومة أوفلاين بالكامل).', en: 'Please enter your governorate or city (the diploma is 100% offline).' },
      levelRequired: { ar: 'من فضلك اختار مستواك الحالي.', en: 'Please select your current level.' },
      goalRequired: { ar: 'من فضلك اختار هدفك بعد الدبلومة.', en: 'Please select your goal after the diploma.' },
      timeRequired: { ar: 'من فضلك اختار الأوقات المناسبة للمقابلة.', en: 'Please select your preferred interview time.' },
      motivationRequired: { ar: 'من فضلك اكتب سبب رغبتك في الالتحاق بالدبلومة (20 حرفًا على الأقل).', en: 'Please write why you want to join (at least 20 characters).' },
      declarationRequired: { ar: 'يجب الموافقة على الإقرار قبل الانتقال للخطوة التالية.', en: 'You must accept the declaration before proceeding.' },
      fileTypeInvalid: {
        ar: 'نوع الملف غير مدعوم. يُسمح فقط بصور JPG أو PNG أو ملفات PDF.',
        en: 'Unsupported file type. Only JPG, PNG images or PDF files are allowed.',
      },
      fileTooLarge: {
        ar: 'حجم الملف أكبر من الحد المسموح (5 ميجابايت). من فضلك اختار ملفًا أصغر.',
        en: 'File size exceeds the 5 MB limit. Please choose a smaller file.',
      },
      submitFailedTitle: {
        ar: 'تعذّر إرسال التقديم عبر الموقع حالياً',
        en: 'Could not submit your application right now',
      },
      submitFailedBody: {
        ar: 'تقديمك لم يضِع — يمكنك إرسال بياناتك كاملة مباشرة عبر واتساب على الرقم 01021252183 بالضغط على الزر بالأسفل، وإذا كنت قد حوّلت جدية الحجز أرفق سكرين شوت التحويل في نفس المحادثة.',
        en: 'Your application is not lost—send your complete details directly via WhatsApp to 01021252183 using the button below, and attach your transfer screenshot in the same chat if you already paid.',
      },
      whatsappFallbackCta: {
        ar: 'أرسل تقديمك كاملًا عبر واتساب الآن',
        en: 'Send Full Application via WhatsApp Now',
      },
    },
    confirmation: {
      title: { ar: 'تم استلام تقديمك بنجاح', en: 'Application Received Successfully' },
      referenceLabel: { ar: 'رقم التقديم المرجعي', en: 'Reference Number' },
      nextStep: {
        ar: 'فريق المتابعة هيتواصل معاك على واتساب لتأكيد جدية الحجز وتحديد موعد مقابلتك مع المدرب إسلام سعيد شخصيًا.',
        en: 'Our follow-up team will reach out to you on WhatsApp to confirm your reservation deposit and schedule your personal interview with Islam Saeid.',
      },
      noReceiptNote: {
        ar: 'لسه ما استلمناش إيصال التحويل، هنبعتلك تعليمات الدفع في رسالة المتابعة.',
        en: 'We have not received a transfer receipt yet—we will send you payment instructions in our follow-up message.',
      },
      receiptAttachedNote: {
        ar: 'تم تجهيز وإرفاق إيصال التحويل بصيغة قياسية واضحة مع تقديمك بنجاح.',
        en: 'Your transfer receipt was optimized and attached cleanly with your application.',
      },
      whatsappReceiptBackupCta: {
        ar: 'أرسل نسخة من الإيصال على واتساب (احتياطي)',
        en: 'Send Receipt Backup on WhatsApp',
      },
      whatsappFollowupCta: {
        ar: 'تأكيد جدية الحجز عبر واتساب',
        en: 'Confirm Deposit on WhatsApp',
      },
      newApplicationBtn: { ar: 'تقديم طلب آخر', en: 'Submit Another Application' },
    },
  },
  faq: {
    heading: { ar: 'أسئلة شائعة عن الدبلومة', en: 'Diploma Frequently Asked Questions' },
    items: [
      {
        id: 'apply-acceptance',
        question: { ar: 'هل التقديم يعني القبول؟', en: 'Does applying mean I am accepted?' },
        answer: {
          ar: 'لا، القبول باجتياز المقابلة الشخصية مع المدرب إسلام سعيد.',
          en: 'No. Admission requires passing a personal interview with instructor Islam Saeid.',
        },
      },
      {
        id: 'deposit-extra',
        question: { ar: 'مبلغ الـ1,000 جنيه ده رسوم إضافية؟', en: 'Is the EGP 1,000 deposit an extra fee?' },
        answer: {
          ar: 'لا، هو جدية حجز ودفعة أولى تُخصم من سعر الدبلومة.',
          en: 'No. It is a reservation deposit and counts as your 1st installment deducted from the diploma tuition.',
        },
      },
      {
        id: 'deposit-refund',
        question: { ar: 'لو ما اتقبلتش، الفلوس بترجع؟', en: 'If I am not accepted, is the deposit refunded?' },
        answer: {
          ar: 'نعم، تُرد جدية الحجز كاملة في حالة عدم التوفيق في القبول.',
          en: 'Yes. Your reservation deposit is refunded in full if you are not accepted.',
        },
      },
      {
        id: 'online-offline',
        question: { ar: 'الدبلومة أونلاين ولا أوفلاين؟', en: 'Is the diploma online or offline?' },
        answer: {
          ar: 'أوفلاين بالكامل، ومدتها تقارب 3 شهور، والدفعة بحد أقصى 20 طالبًا.',
          en: '100% offline, lasting approximately 3 months, with a maximum of 20 students per cohort.',
        },
      },
      {
        id: 'theory-practical',
        question: { ar: 'الدبلومة نظرية ولا عملية؟', en: 'Is the diploma theoretical or hands-on?' },
        answer: {
          ar: 'عملية وتطبيقية بنسبة 75%، مع متابعة فريق مساعدة متخصص طوال فترة الدبلومة.',
          en: '75% practical and hands-on, backed by a dedicated support team throughout the diploma.',
        },
      },
      {
        id: 'installments',
        question: { ar: 'إزاي أدفع باقي المبلغ؟', en: 'How do I pay the remaining tuition?' },
        answer: {
          ar: 'السعر بعد خصم الإطلاق 4,000 جنيه بدل 8,000 حتى 10 يناير 2027، على 4 دفعات طوال فترة الدبلومة، والدفعة الثانية بعد القبول النهائي.',
          en: 'The launch price is EGP 4,000 instead of EGP 8,000 until January 10, 2027, paid in 4 installments throughout the diploma, with the 2nd installment due after final acceptance.',
        },
      },
    ] as DiplomaFaqItem[],
  },
} as const;
