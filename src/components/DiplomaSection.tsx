import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileText,
  Link2,
  Loader2,
  Phone,
  Upload,
  X,
} from 'lucide-react';
import { UI_COPY, type Lang } from '../data/content';
import {
  DIPLOMA_COPY,
  DIPLOMA_GOAL_OPTIONS,
  DIPLOMA_LEVEL_OPTIONS,
  DIPLOMA_SOURCE_OPTIONS,
  DIPLOMA_TIME_OPTIONS,
  type DiplomaGoalValue,
  type DiplomaLevelValue,
  type DiplomaSourceValue,
  type DiplomaTimeValue,
} from '../data/diplomaContent';
import {
  DIPLOMA_CONFIRMED_STORAGE_KEY,
  DIPLOMA_MAX_SEATS,
  DIPLOMA_ORIGINAL_PRICE,
  DIPLOMA_PAYMENT_NUMBER,
  INITIAL_DIPLOMA_FORM,
  buildDiplomaReceiptWhatsAppUrl,
  buildDiplomaSubmissionFormData,
  buildDiplomaWhatsAppFallbackUrl,
  detectDiplomaFormProvider,
  fetchRemoteApplicantsCount,
  formatFileSize,
  generateApplicationReference,
  getOfferCountdown,
  normalizeReceiptFile,
  resolveDiplomaFormEndpoint,
  submitDiplomaApplication,
  validateDiplomaStep1,
  validateReceiptFile,
  type DiplomaFieldErrorMap,
  type DiplomaFormValues,
  type OfferCountdownState,
} from '../utils/diploma';
import { buildLangUrl } from '../utils/deepLink';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';

// ============================================================================
// Diploma Section Configuration Constants
// ============================================================================

// Optional schedule & venue details — leave empty ('') to hide automatically.
export const DIPLOMA_LOCATION = '';
export const DIPLOMA_START_DATE = '';
export const DIPLOMA_SCHEDULE = '';

// Starting baseline count of registered applicants (increments ONLY after real confirmed submissions).
export const APPLICANTS_BASE_COUNT = 31;

// Form endpoint delivering every application + viewable receipt file.
// الخيار الأقوى والأشمل مجاناً بدون حدود: Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec)
// باستخدام السكريبت الجاهز في docs/google-apps-script-diploma.gs (يحفظ في Drive + Google Sheet + إشعار Gmail بالمرفق).
// يدعم أيضاً تلقائياً Getform أو Basin أو Formspree عبر GitHub Secret باسم VITE_DIPLOMA_FORM_ENDPOINT.
export const FORM_ENDPOINT = 'https://formsubmit.co/ajax/islamsaeidahmed@gmail.com';

// Optional JSON count endpoint returning { "count": number } if you later attach a Google Sheet / Worker counter.
export const APPLICANTS_COUNT_ENDPOINT = '';

interface DiplomaSectionProps {
  lang: Lang;
  onToast?: (message: string) => void;
}

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

function readLocalConfirmedCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(DIPLOMA_CONFIRMED_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeLocalConfirmedCount(count: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DIPLOMA_CONFIRMED_STORAGE_KEY, String(count));
  } catch {
    // Ignore storage restrictions
  }
}

async function copyTextSafely(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const DiplomaSection: React.FC<DiplomaSectionProps> = ({ lang, onToast }) => {
  const isAr = lang === 'ar';
  const prefersReducedMotion = useReducedMotion();
  const idPrefix = useId();

  // Live Offer Countdown (automatically hides and reverts to 8,000 EGP after Jan 10, 2027)
  const [countdown, setCountdown] = useState<OfferCountdownState>(() => getOfferCountdown());

  // Applicants Counter: APPLICANTS_BASE_COUNT + real registered submissions (never fake-animated)
  const [remoteCount, setRemoteCount] = useState<number>(0);
  const [localConfirmedCount, setLocalConfirmedCount] = useState<number>(() =>
    readLocalConfirmedCount()
  );

  // Two-step form state
  const [step, setStep] = useState<1 | 2>(1);
  const [formValues, setFormValues] = useState<DiplomaFormValues>(INITIAL_DIPLOMA_FORM);
  const [errors, setErrors] = useState<DiplomaFieldErrorMap>({});
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  // Payment number & section link copy feedback
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const copyLinkTimerRef = useRef<number | null>(null);

  // Real submission states (no fake success; double-submit prevented via ref + state)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    hasReceipt: boolean;
    fullName: string;
    whatsapp: string;
  } | null>(null);

  // FAQ accordion state
  const [openFaqId, setOpenFaqId] = useState<string | null>(DIPLOMA_COPY.faq.items[0].id);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const formTopRef = useRef<HTMLDivElement | null>(null);

  // Tick real countdown every second while offer is active
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getOfferCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Optionally fetch remote applicants count if configured (auto-syncs with Google Apps Script doGet too)
  useEffect(() => {
    let active = true;
    const activeFormEndpoint = resolveDiplomaFormEndpoint(
      import.meta.env.VITE_DIPLOMA_FORM_ENDPOINT as string | undefined,
      FORM_ENDPOINT
    );
    const resolvedCountEndpoint =
      APPLICANTS_COUNT_ENDPOINT.trim() ||
      (detectDiplomaFormProvider(activeFormEndpoint) === 'apps-script' ? activeFormEndpoint : '');
    if (!resolvedCountEndpoint) return;
    void fetchRemoteApplicantsCount({ countEndpoint: resolvedCountEndpoint }).then((count) => {
      if (active && typeof count === 'number') {
        setRemoteCount(count);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Manage object URL for receipt image preview
  useEffect(() => {
    if (!receiptFile || !receiptFile.type.startsWith('image/')) {
      setReceiptPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(receiptFile);
    setReceiptPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [receiptFile]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (copyLinkTimerRef.current) window.clearTimeout(copyLinkTimerRef.current);
    };
  }, []);

  const totalApplicants = APPLICANTS_BASE_COUNT + Math.max(remoteCount, localConfirmedCount);
  const seatsFillPercent = Math.min(100, Math.round((totalApplicants / DIPLOMA_MAX_SEATS) * 100));

  const rawOptionalMeta: Array<{ label: string; value: string } | null> = [
    DIPLOMA_LOCATION.trim()
      ? { label: DIPLOMA_COPY.metaLabels.location[lang], value: DIPLOMA_LOCATION.trim() }
      : null,
    DIPLOMA_START_DATE.trim()
      ? { label: DIPLOMA_COPY.metaLabels.startDate[lang], value: DIPLOMA_START_DATE.trim() }
      : null,
    DIPLOMA_SCHEDULE.trim()
      ? { label: DIPLOMA_COPY.metaLabels.schedule[lang], value: DIPLOMA_SCHEDULE.trim() }
      : null,
  ];
  const optionalMetaEntries = rawOptionalMeta.filter(
    (entry): entry is { label: string; value: string } => entry !== null
  );

  const updateField = <K extends keyof DiplomaFormValues>(
    field: K,
    value: DiplomaFormValues[K]
  ) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (submitError) setSubmitError(null);
  };

  const handleGoToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateDiplomaStep1(formValues, lang);
    setErrors(validationErrors);

    const firstErrorKey = Object.keys(validationErrors)[0] as keyof DiplomaFormValues | undefined;
    if (firstErrorKey) {
      playMicroSound('tap');
      const targetEl = document.getElementById(`${idPrefix}-${firstErrorKey}`);
      targetEl?.focus();
      targetEl?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
      return;
    }

    playMicroSound('open');
    setStep(2);
    setSubmitError(null);
    formTopRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (!selected) return;

    const validationMsg = validateReceiptFile(selected, lang);
    if (validationMsg) {
      setFileError(validationMsg);
      setReceiptFile(null);
      e.target.value = '';
      playMicroSound('tap');
      return;
    }

    setFileError(null);
    setReceiptFile(selected);
    setSubmitError(null);
    playMicroSound('filter');
  };

  const handleRemoveFile = () => {
    setReceiptFile(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    playMicroSound('tap');
  };

  const handleCopyPaymentNumber = async () => {
    const ok = await copyTextSafely(DIPLOMA_PAYMENT_NUMBER);
    if (ok) {
      setCopiedNumber(true);
      playMicroSound('filter');
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedNumber(false), 2600);
    }
  };

  const handleCopyDiplomaLink = async () => {
    const shareUrl = buildLangUrl(window.location.origin, window.location.pathname, lang, '#diploma');
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopiedLink(true);
      playMicroSound('filter');
      onToast?.(DIPLOMA_COPY.form.copyLinkDone[lang]);
      if (copyLinkTimerRef.current) window.clearTimeout(copyLinkTimerRef.current);
      copyLinkTimerRef.current = window.setTimeout(() => setCopiedLink(false), 2600);
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    // Re-validate Step 1 & receipt file before sending
    const step1Errors = validateDiplomaStep1(formValues, lang);
    if (Object.keys(step1Errors).length > 0) {
      setErrors(step1Errors);
      setStep(1);
      return;
    }

    if (receiptFile) {
      const fErr = validateReceiptFile(receiptFile, lang);
      if (fErr) {
        setFileError(fErr);
        return;
      }
    }

    // Basic spam protection: reject filled honeypot silently without faking success
    if (formValues.honeypot.trim().length > 0) {
      setSubmitError(DIPLOMA_COPY.form.errors.submitFailedBody[lang]);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    const referenceId = generateApplicationReference();
    const submittedAt = new Date();
    const hasReceipt = Boolean(receiptFile);

    // Resolve active multipart endpoint (GitHub Secret / .env overrides fallback constant)
    const activeEndpoint = resolveDiplomaFormEndpoint(
      import.meta.env.VITE_DIPLOMA_FORM_ENDPOINT as string | undefined,
      FORM_ENDPOINT
    );

    // Normalize receipt images to standard RGB JPEG + ASCII filename so Gmail & form dashboards preview reliably
    let preparedReceipt: File | null = receiptFile;
    if (receiptFile) {
      const normalized = await normalizeReceiptFile(receiptFile, referenceId);
      preparedReceipt = normalized.file;
    }

    const formData = buildDiplomaSubmissionFormData({
      values: formValues,
      receiptFile: preparedReceipt,
      referenceId,
      submittedAt,
      lang,
      endpoint: activeEndpoint,
    });

    const result = await submitDiplomaApplication({
      endpoint: activeEndpoint,
      formData,
    });

    submittingRef.current = false;
    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error || DIPLOMA_COPY.form.errors.submitFailedBody[lang]);
      playMicroSound('tap');
      return;
    }

    // Genuine confirmed success -> sync real remote count (if returned by Apps Script) or increment by +1
    if (typeof result.remoteCount === 'number' && result.remoteCount >= 0) {
      setRemoteCount(result.remoteCount);
    }
    setLocalConfirmedCount((prev) => {
      const next = Math.max(prev + 1, result.remoteCount ?? remoteCount + 1);
      writeLocalConfirmedCount(next);
      return next;
    });
    setConfirmation({
      referenceId,
      hasReceipt,
      fullName: formValues.fullName,
      whatsapp: formValues.whatsapp,
    });
    playMicroSound('open');
    formTopRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleResetAfterConfirmation = () => {
    setConfirmation(null);
    setFormValues(INITIAL_DIPLOMA_FORM);
    setErrors({});
    setReceiptFile(null);
    setFileError(null);
    setSubmitError(null);
    setStep(1);
    if (fileInputRef.current) fileInputRef.current.value = '';
    playMicroSound('tap');
  };

  const whatsAppFallbackUrl = buildDiplomaWhatsAppFallbackUrl({
    values: formValues,
    hasReceipt: Boolean(receiptFile),
    lang,
  });

  const formatPrice = (amount: number) =>
    `${amount.toLocaleString('en-US')} ${DIPLOMA_COPY.pricing.currency[lang]}`;

  const inputBaseClass = (hasError: boolean) =>
    `w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#111214] border text-base text-[#F5F5F7] placeholder:text-[#6B7280] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B9A] focus-visible:border-[#FF3B9A] ${
      hasError ? 'border-red-400/80' : 'border-white/[0.1] hover:border-white/[0.2]'
    }`;

  return (
    <section
      id="diploma"
      data-testid="diploma-section"
      className="py-16 lg:py-24 border-b border-white/[0.06] bg-[#111214] relative overflow-x-clip"
    >
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8 space-y-12 lg:space-y-16">
        {/* 1) Section Header & Subtitle */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EXPO_OUT }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5"
        >
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 text-sm font-bold mb-3">
              <span dir="ltr" className="font-mono text-[#FF3B9A] tabular-nums">
                {UI_COPY.sections.diploma}
              </span>
              <span aria-hidden="true" className="text-[#343944]">
                /
              </span>
              <span className="text-[#FF3B9A] tracking-wide">{DIPLOMA_COPY.eyebrow[lang]}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-black text-[#F5F5F7] leading-[1.15] text-balance">
              {DIPLOMA_COPY.title[lang]}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#9CA3AF] leading-relaxed max-w-[65ch]">
              {DIPLOMA_COPY.subtitle[lang]}
            </p>

            {/* Optional Venue / Start Date / Schedule — rendered ONLY when configured non-empty */}
            {optionalMetaEntries.length > 0 && (
              <div
                data-testid="diploma-optional-meta"
                className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#D4D8E0]"
              >
                {optionalMetaEntries.map((entry, idx) => (
                  <React.Fragment key={entry.label}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-[#4B5563]">
                        ·
                      </span>
                    )}
                    <span>
                      <strong className="text-[#F5F5F7]">{entry.label}:</strong> {entry.value}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            data-testid="diploma-copy-link-btn"
            onClick={() => void handleCopyDiplomaLink()}
            className={`self-start lg:self-end min-h-[44px] px-4 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
              copiedLink
                ? 'bg-[#FF3B9A]/15 border-[#FF3B9A] text-[#FF3B9A]'
                : 'bg-[#18191C] border-white/[0.1] hover:border-[#FF3B9A] text-[#D4D8E0] hover:text-white'
            }`}
          >
            {copiedLink ? (
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Link2 className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
            )}
            <span>
              {copiedLink ? DIPLOMA_COPY.form.copyLinkDone[lang] : DIPLOMA_COPY.form.copyLinkBtn[lang]}
            </span>
          </button>
        </motion.div>

        {/* 2) Quick Facts Strip (Unboxed typographic metadata inside clean hairline bar) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: EXPO_OUT }}
          data-testid="diploma-quick-facts"
          className="rounded-2xl bg-[#18191C] border border-white/[0.06] px-5 py-4 sm:px-7 sm:py-5"
        >
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm sm:text-base font-bold text-[#E5E7EB]">
            {DIPLOMA_COPY.quickFacts.map((fact, idx) => (
              <li key={fact.en} className="inline-flex items-center gap-3">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#FF3B9A] font-black">
                    ·
                  </span>
                )}
                <span>{fact[lang]}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* 3) Instructor Bio & Portrait + 3 Concise Metrics */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EXPO_OUT }}
          className="rounded-2xl bg-[#18191C] border border-white/[0.06] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          <div className="lg:col-span-4 bg-[#141518] relative min-h-[280px] lg:min-h-full">
            <img
              src="/assets/webp/hero-portrait.webp"
              alt={UI_COPY.hero.portraitAlt[lang]}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top max-h-[420px] lg:max-h-none"
            />
          </div>

          <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-[#F5F5F7] leading-snug">
                {DIPLOMA_COPY.instructor.heading[lang]}
              </h3>
              <p className="mt-4 text-base text-[#D4D8E0] leading-[1.8]">
                {DIPLOMA_COPY.instructor.bio[lang]}
              </p>
            </div>

            <div className="pt-6 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-3 gap-5">
              {DIPLOMA_COPY.instructor.highlights.map((item) => (
                <div key={item.value.en}>
                  <p className="text-xl sm:text-2xl font-black text-brand-gradient tabular-nums">
                    {item.value[lang]}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#9CA3AF]">
                    {item.label[lang]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* 4) How Acceptance Works — 3 Steps */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EXPO_OUT }}
          className="space-y-6"
        >
          <h3 className="text-2xl sm:text-3xl font-black text-[#F5F5F7]">
            {DIPLOMA_COPY.acceptance.heading[lang]}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/[0.06] border border-white/[0.06] rounded-2xl overflow-hidden">
            {DIPLOMA_COPY.acceptance.steps.map((s) => (
              <div key={s.number} className="bg-[#18191C] p-6 sm:p-7 flex flex-col gap-3">
                <span
                  dir="ltr"
                  className="text-sm font-black font-mono text-[#FF3B9A] tabular-nums"
                >
                  {s.number}
                </span>
                <h4 className="text-lg font-extrabold text-[#F5F5F7] leading-snug">
                  {s.title[lang]}
                </h4>
                <p className="text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
                  {s.body[lang]}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 5) Pricing, Installments & Real Live Countdown + 6) Applicants Counter Bar */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EXPO_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Pricing & Installments Card */}
          <div
            data-testid="diploma-pricing-card"
            className="lg:col-span-7 rounded-2xl bg-[#18191C] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="space-y-5">
              <p className="text-sm sm:text-base font-extrabold text-[#FF9E1B]">
                {countdown.isOfferActive
                  ? DIPLOMA_COPY.pricing.offerTitle[lang]
                  : DIPLOMA_COPY.pricing.standardTitle[lang]}
              </p>

              {/* Price Display */}
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
                {countdown.isOfferActive ? (
                  <>
                    <div>
                      <span className="block text-xs font-semibold text-[#9CA3AF] mb-1">
                        {DIPLOMA_COPY.pricing.afterPriceLabel[lang]}
                      </span>
                      <span
                        data-testid="diploma-active-price"
                        className="text-4xl sm:text-5xl font-black text-brand-gradient tabular-nums"
                      >
                        {formatPrice(countdown.activePrice)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-[#9CA3AF] mb-1">
                        {DIPLOMA_COPY.pricing.beforePriceLabel[lang]}
                      </span>
                      <span
                        data-testid="diploma-original-price"
                        className="text-xl sm:text-2xl font-bold text-[#6B7280] line-through tabular-nums"
                      >
                        {formatPrice(DIPLOMA_ORIGINAL_PRICE)}
                      </span>
                    </div>
                  </>
                ) : (
                  <div>
                    <span className="block text-xs font-semibold text-[#9CA3AF] mb-1">
                      {DIPLOMA_COPY.pricing.standardPriceLabel[lang]}
                    </span>
                    <span
                      data-testid="diploma-active-price"
                      className="text-4xl sm:text-5xl font-black text-[#F5F5F7] tabular-nums"
                    >
                      {formatPrice(DIPLOMA_ORIGINAL_PRICE)}
                    </span>
                  </div>
                )}
              </div>

              {/* Real Countdown (automatically disappears once Jan 10, 2027 expires) */}
              {countdown.isOfferActive && (
                <div
                  data-testid="diploma-countdown"
                  className="pt-4 border-t border-white/[0.06] space-y-3"
                >
                  <p className="text-xs sm:text-sm font-semibold text-[#9CA3AF]">
                    {DIPLOMA_COPY.pricing.countdownLabel[lang]}
                  </p>
                  <div className="grid grid-cols-4 gap-2.5 max-w-md">
                    {[
                      { val: countdown.days, label: DIPLOMA_COPY.pricing.countdownUnits.days[lang] },
                      {
                        val: countdown.hours,
                        label: DIPLOMA_COPY.pricing.countdownUnits.hours[lang],
                      },
                      {
                        val: countdown.minutes,
                        label: DIPLOMA_COPY.pricing.countdownUnits.minutes[lang],
                      },
                      {
                        val: countdown.seconds,
                        label: DIPLOMA_COPY.pricing.countdownUnits.seconds[lang],
                      },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-xl bg-[#111214] border border-white/[0.06] py-2.5 px-2 text-center"
                      >
                        <span
                          dir="ltr"
                          className="block text-xl sm:text-2xl font-black font-mono text-[#F5F5F7] tabular-nums"
                        >
                          {String(unit.val).padStart(2, '0')}
                        </span>
                        <span className="block text-xs font-semibold text-[#9CA3AF] mt-0.5">
                          {unit.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 4-Installment Schedule */}
            <div className="pt-5 border-t border-white/[0.06] space-y-3">
              <h4 className="text-base font-extrabold text-[#F5F5F7]">
                {DIPLOMA_COPY.pricing.installmentHeadline[lang]}
              </h4>
              <ul className="space-y-2.5 text-sm text-[#D4D8E0]">
                {DIPLOMA_COPY.pricing.installments.map((inst) => (
                  <li
                    key={inst.label.en}
                    className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2"
                  >
                    <span className="font-extrabold text-[#FF3B9A] shrink-0">
                      {inst.label[lang]}:
                    </span>
                    <span className="text-[#D4D8E0]">{inst.detail[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Applicants Counter Bar Card */}
          <div
            data-testid="diploma-applicants-bar"
            className="lg:col-span-5 rounded-2xl bg-[#18191C] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-center gap-7"
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#111214] border border-white/[0.06] p-4">
                  <span
                    dir="ltr"
                    className="block text-3xl sm:text-4xl font-black font-mono text-brand-gradient tabular-nums"
                  >
                    {totalApplicants}
                  </span>
                  <span
                    data-testid="diploma-applicants-count"
                    className="block mt-1 text-xs sm:text-sm font-bold text-[#F5F5F7]"
                  >
                    {totalApplicants} {DIPLOMA_COPY.applicants.appliedSuffix[lang]}
                  </span>
                </div>
                <div className="rounded-xl bg-[#111214] border border-white/[0.06] p-4">
                  <span
                    dir="ltr"
                    className="block text-3xl sm:text-4xl font-black font-mono text-[#FF9E1B] tabular-nums"
                  >
                    {DIPLOMA_MAX_SEATS}
                  </span>
                  <span className="block mt-1 text-xs sm:text-sm font-bold text-[#D4D8E0]">
                    {DIPLOMA_COPY.applicants.seatsLabel[lang]}
                  </span>
                </div>
              </div>

              {/* Visual Progress Bar */}
              <div
                role="progressbar"
                aria-valuenow={totalApplicants}
                aria-valuemin={0}
                aria-valuemax={DIPLOMA_MAX_SEATS}
                aria-label={`${totalApplicants} ${DIPLOMA_COPY.applicants.appliedSuffix[lang]}`}
                className="w-full h-3 rounded-full bg-[#111214] border border-white/[0.06] overflow-hidden"
              >
                <div
                  className="h-full bg-brand-gradient rounded-full transition-all duration-300"
                  style={{ width: `${seatsFillPercent}%` }}
                />
              </div>
            </div>

            <p className="pt-5 border-t border-white/[0.06] text-sm sm:text-base text-[#D4D8E0] leading-relaxed">
              {DIPLOMA_COPY.applicants.note[lang]}
            </p>
          </div>
        </motion.div>

        {/* 7) Two-Step Application Form */}
        <div
          ref={formTopRef}
          id="diploma-form"
          data-testid="diploma-form-container"
          className="rounded-2xl bg-[#18191C] border border-white/[0.08] p-6 sm:p-8 lg:p-10 scroll-mt-24"
        >
          {/* Form Header + Step Progress Indicator */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.06]">
            <div>
              <h3 className="text-2xl sm:text-3xl font-black text-[#F5F5F7]">
                {DIPLOMA_COPY.form.heading[lang]}
              </h3>
              {!confirmation && (
                <p className="mt-1 text-sm font-semibold text-[#9CA3AF]">
                  {step === 1
                    ? DIPLOMA_COPY.form.step1Title[lang]
                    : DIPLOMA_COPY.form.step2Title[lang]}
                </p>
              )}
            </div>

            {!confirmation && (
              <div
                aria-label={isAr ? 'مراحل التقديم' : 'Application steps'}
                className="flex items-center gap-3 shrink-0"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-8 h-8 rounded-lg font-mono text-sm font-black grid place-items-center ${
                      step === 1
                        ? 'bg-brand-gradient text-white'
                        : 'bg-[#111214] border border-[#FF3B9A] text-[#FF3B9A]'
                    }`}
                  >
                    {step === 2 ? <Check className="w-4 h-4" aria-hidden="true" /> : '1'}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      step === 1 ? 'text-[#F5F5F7]' : 'text-[#9CA3AF]'
                    }`}
                  >
                    {DIPLOMA_COPY.form.step1Short[lang]}
                  </span>
                </div>

                <span aria-hidden="true" className="w-6 h-px bg-white/[0.14]" />

                <div className="flex items-center gap-2">
                  <span
                    className={`w-8 h-8 rounded-lg font-mono text-sm font-black grid place-items-center ${
                      step === 2
                        ? 'bg-brand-gradient text-white'
                        : 'bg-[#111214] border border-white/[0.1] text-[#6B7280]'
                    }`}
                  >
                    2
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      step === 2 ? 'text-[#F5F5F7]' : 'text-[#6B7280]'
                    }`}
                  >
                    {DIPLOMA_COPY.form.step2Short[lang]}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Confirmation Screen (Shown ONLY after genuine HTTP success) */}
          {confirmation ? (
            <div
              data-testid="diploma-confirmation"
              role="status"
              aria-live="polite"
              className="py-8 sm:py-10 max-w-2xl mx-auto text-center space-y-5"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-gradient text-white grid place-items-center shadow-lg shadow-[#F20089]/25">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>

              <h4 className="text-2xl sm:text-3xl font-black text-[#F5F5F7]">
                {DIPLOMA_COPY.form.confirmation.title[lang]}
              </h4>

              <div className="inline-flex flex-col sm:flex-row items-center gap-2 px-5 py-3 rounded-xl bg-[#111214] border border-white/[0.1]">
                <span className="text-sm font-semibold text-[#9CA3AF]">
                  {DIPLOMA_COPY.form.confirmation.referenceLabel[lang]}:
                </span>
                <span
                  dir="ltr"
                  data-testid="diploma-reference-id"
                  className="text-base font-black font-mono text-[#FF3B9A] tabular-nums"
                >
                  {confirmation.referenceId}
                </span>
              </div>

              <p className="text-base text-[#E5E7EB] leading-relaxed">
                {DIPLOMA_COPY.form.confirmation.nextStep[lang]}
              </p>

              <p
                data-testid="diploma-receipt-status-msg"
                className={`text-sm sm:text-base font-bold rounded-xl px-4 py-3 border ${
                  confirmation.hasReceipt
                    ? 'bg-[#111214] border-white/[0.08] text-[#D4D8E0]'
                    : 'bg-[#111214] border-[#FF9E1B]/40 text-[#FF9E1B]'
                }`}
              >
                {confirmation.hasReceipt
                  ? DIPLOMA_COPY.form.confirmation.receiptAttachedNote[lang]
                  : DIPLOMA_COPY.form.confirmation.noReceiptNote[lang]}
              </p>

              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={buildDiplomaReceiptWhatsAppUrl({
                    fullName: confirmation.fullName,
                    whatsapp: confirmation.whatsapp,
                    referenceId: confirmation.referenceId,
                    hasReceipt: confirmation.hasReceipt,
                    lang,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="diploma-confirmation-whatsapp-btn"
                  onClick={() => playMicroSound('open')}
                  className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#F20089]/25"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {confirmation.hasReceipt
                      ? DIPLOMA_COPY.form.confirmation.whatsappReceiptBackupCta[lang]
                      : DIPLOMA_COPY.form.confirmation.whatsappFollowupCta[lang]}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={handleResetAfterConfirmation}
                  className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl border border-white/[0.12] hover:border-[#FF3B9A] text-[#F5F5F7] hover:text-[#FF3B9A] font-bold text-sm transition-colors cursor-pointer"
                >
                  {DIPLOMA_COPY.form.confirmation.newApplicationBtn[lang]}
                </button>
              </div>
            </div>
          ) : step === 1 ? (
            /* STEP 1: Applicant Details */
            <form onSubmit={handleGoToStep2} noValidate className="pt-7 space-y-6">
              {/* Hidden Honeypot Anti-Spam Field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor={`${idPrefix}-honeypot`}>Leave this field empty</label>
                <input
                  id={`${idPrefix}-honeypot`}
                  type="text"
                  name="_honey"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formValues.honeypot}
                  onChange={(e) => updateField('honeypot', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor={`${idPrefix}-fullName`}
                    className="block text-sm font-bold text-[#F5F5F7] mb-2"
                  >
                    {DIPLOMA_COPY.form.fields.fullName.label[lang]}{' '}
                    <span className="text-[#FF3B9A]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id={`${idPrefix}-fullName`}
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    value={formValues.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder={DIPLOMA_COPY.form.fields.fullName.placeholder[lang]}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? `${idPrefix}-fullName-err` : undefined}
                    className={inputBaseClass(Boolean(errors.fullName))}
                  />
                  {errors.fullName && (
                    <p
                      id={`${idPrefix}-fullName-err`}
                      role="alert"
                      className="mt-1.5 text-sm font-semibold text-red-400"
                    >
                      {errors.fullName}
                    </p>
                  )}
                </div>

                {/* WhatsApp Number */}
                <div>
                  <label
                    htmlFor={`${idPrefix}-whatsapp`}
                    className="block text-sm font-bold text-[#F5F5F7] mb-2"
                  >
                    {DIPLOMA_COPY.form.fields.whatsapp.label[lang]}{' '}
                    <span className="text-[#FF3B9A]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id={`${idPrefix}-whatsapp`}
                    name="whatsapp"
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    autoComplete="tel"
                    value={formValues.whatsapp}
                    onChange={(e) => updateField('whatsapp', e.target.value)}
                    placeholder={DIPLOMA_COPY.form.fields.whatsapp.placeholder[lang]}
                    aria-invalid={Boolean(errors.whatsapp)}
                    aria-describedby={
                      errors.whatsapp
                        ? `${idPrefix}-whatsapp-err`
                        : `${idPrefix}-whatsapp-hint`
                    }
                    className={`${inputBaseClass(Boolean(errors.whatsapp))} font-mono`}
                  />
                  {errors.whatsapp ? (
                    <p
                      id={`${idPrefix}-whatsapp-err`}
                      role="alert"
                      data-testid="diploma-whatsapp-error"
                      className="mt-1.5 text-sm font-semibold text-red-400"
                    >
                      {errors.whatsapp}
                    </p>
                  ) : (
                    <p id={`${idPrefix}-whatsapp-hint`} className="mt-1.5 text-xs text-[#9CA3AF]">
                      {DIPLOMA_COPY.form.fields.whatsapp.hint[lang]}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor={`${idPrefix}-email`}
                    className="block text-sm font-bold text-[#F5F5F7] mb-2"
                  >
                    {DIPLOMA_COPY.form.fields.email.label[lang]}{' '}
                    <span className="text-[#FF3B9A]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id={`${idPrefix}-email`}
                    name="email"
                    type="email"
                    dir="ltr"
                    required
                    autoComplete="email"
                    value={formValues.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder={DIPLOMA_COPY.form.fields.email.placeholder[lang]}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? `${idPrefix}-email-err` : undefined}
                    className={inputBaseClass(Boolean(errors.email))}
                  />
                  {errors.email && (
                    <p
                      id={`${idPrefix}-email-err`}
                      role="alert"
                      className="mt-1.5 text-sm font-semibold text-red-400"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Governorate / City */}
                <div>
                  <label
                    htmlFor={`${idPrefix}-city`}
                    className="block text-sm font-bold text-[#F5F5F7] mb-2"
                  >
                    {DIPLOMA_COPY.form.fields.city.label[lang]}{' '}
                    <span className="text-[#FF3B9A]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id={`${idPrefix}-city`}
                    name="city"
                    type="text"
                    required
                    autoComplete="address-level1"
                    value={formValues.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder={DIPLOMA_COPY.form.fields.city.placeholder[lang]}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={
                      errors.city ? `${idPrefix}-city-err` : `${idPrefix}-city-hint`
                    }
                    className={inputBaseClass(Boolean(errors.city))}
                  />
                  {errors.city ? (
                    <p
                      id={`${idPrefix}-city-err`}
                      role="alert"
                      className="mt-1.5 text-sm font-semibold text-red-400"
                    >
                      {errors.city}
                    </p>
                  ) : (
                    <p id={`${idPrefix}-city-hint`} className="mt-1.5 text-xs text-[#9CA3AF]">
                      {DIPLOMA_COPY.form.fields.city.hint[lang]}
                    </p>
                  )}
                </div>

                {/* Current Level */}
                <div>
                  <label
                    htmlFor={`${idPrefix}-level`}
                    className="block text-sm font-bold text-[#F5F5F7] mb-2"
                  >
                    {DIPLOMA_COPY.form.fields.level.label[lang]}{' '}
                    <span className="text-[#FF3B9A]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id={`${idPrefix}-level`}
                    name="level"
                    required
                    value={formValues.level}
                    onChange={(e) =>
                      updateField('level', e.target.value as '' | DiplomaLevelValue)
                    }
                    aria-invalid={Boolean(errors.level)}
                    aria-describedby={errors.level ? `${idPrefix}-level-err` : undefined}
                    className={inputBaseClass(Boolean(errors.level))}
                  >
                    <option value="">{DIPLOMA_COPY.form.fields.level.placeholder[lang]}</option>
                    {DIPLOMA_LEVEL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label[lang]}
                      </option>
                    ))}
                  </select>
                  {errors.level && (
                    <p
                      id={`${idPrefix}-level-err`}
                      role="alert"
                      className="mt-1.5 text-sm font-semibold text-red-400"
                    >
                      {errors.level}
                    </p>
                  )}
                </div>

                {/* Goal After Diploma */}
                <div>
                  <label
                    htmlFor={`${idPrefix}-goal`}
                    className="block text-sm font-bold text-[#F5F5F7] mb-2"
                  >
                    {DIPLOMA_COPY.form.fields.goal.label[lang]}{' '}
                    <span className="text-[#FF3B9A]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id={`${idPrefix}-goal`}
                    name="goal"
                    required
                    value={formValues.goal}
                    onChange={(e) => updateField('goal', e.target.value as '' | DiplomaGoalValue)}
                    aria-invalid={Boolean(errors.goal)}
                    aria-describedby={errors.goal ? `${idPrefix}-goal-err` : undefined}
                    className={inputBaseClass(Boolean(errors.goal))}
                  >
                    <option value="">{DIPLOMA_COPY.form.fields.goal.placeholder[lang]}</option>
                    {DIPLOMA_GOAL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label[lang]}
                      </option>
                    ))}
                  </select>
                  {errors.goal && (
                    <p
                      id={`${idPrefix}-goal-err`}
                      role="alert"
                      className="mt-1.5 text-sm font-semibold text-red-400"
                    >
                      {errors.goal}
                    </p>
                  )}
                </div>

                {/* Preferred Interview Time */}
                <div>
                  <label
                    htmlFor={`${idPrefix}-interviewTime`}
                    className="block text-sm font-bold text-[#F5F5F7] mb-2"
                  >
                    {DIPLOMA_COPY.form.fields.interviewTime.label[lang]}{' '}
                    <span className="text-[#FF3B9A]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id={`${idPrefix}-interviewTime`}
                    name="interviewTime"
                    required
                    value={formValues.interviewTime}
                    onChange={(e) =>
                      updateField('interviewTime', e.target.value as '' | DiplomaTimeValue)
                    }
                    aria-invalid={Boolean(errors.interviewTime)}
                    aria-describedby={
                      errors.interviewTime ? `${idPrefix}-interviewTime-err` : undefined
                    }
                    className={inputBaseClass(Boolean(errors.interviewTime))}
                  >
                    <option value="">
                      {DIPLOMA_COPY.form.fields.interviewTime.placeholder[lang]}
                    </option>
                    {DIPLOMA_TIME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label[lang]}
                      </option>
                    ))}
                  </select>
                  {errors.interviewTime && (
                    <p
                      id={`${idPrefix}-interviewTime-err`}
                      role="alert"
                      className="mt-1.5 text-sm font-semibold text-red-400"
                    >
                      {errors.interviewTime}
                    </p>
                  )}
                </div>

                {/* Discovery Source (Optional) */}
                <div>
                  <label
                    htmlFor={`${idPrefix}-source`}
                    className="block text-sm font-bold text-[#F5F5F7] mb-2"
                  >
                    {DIPLOMA_COPY.form.fields.source.label[lang]}
                  </label>
                  <select
                    id={`${idPrefix}-source`}
                    name="source"
                    value={formValues.source}
                    onChange={(e) => updateField('source', e.target.value as DiplomaSourceValue)}
                    className={inputBaseClass(false)}
                  >
                    <option value="">{DIPLOMA_COPY.form.fields.source.placeholder[lang]}</option>
                    {DIPLOMA_SOURCE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Motivation Textarea */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <label
                    htmlFor={`${idPrefix}-motivation`}
                    className="block text-sm font-bold text-[#F5F5F7]"
                  >
                    {DIPLOMA_COPY.form.fields.motivation.label[lang]}{' '}
                    <span className="text-[#FF3B9A]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      formValues.motivation.trim().length >= 20
                        ? 'text-[#D4D8E0]'
                        : 'text-[#9CA3AF]'
                    }`}
                  >
                    {formValues.motivation.trim().length}{' '}
                    {DIPLOMA_COPY.form.fields.motivation.charCounter[lang]}
                  </span>
                </div>
                <textarea
                  id={`${idPrefix}-motivation`}
                  name="motivation"
                  rows={4}
                  required
                  value={formValues.motivation}
                  onChange={(e) => updateField('motivation', e.target.value)}
                  placeholder={DIPLOMA_COPY.form.fields.motivation.placeholder[lang]}
                  aria-invalid={Boolean(errors.motivation)}
                  aria-describedby={errors.motivation ? `${idPrefix}-motivation-err` : undefined}
                  className={`${inputBaseClass(Boolean(errors.motivation))} min-h-[120px] resize-y`}
                />
                {errors.motivation && (
                  <p
                    id={`${idPrefix}-motivation-err`}
                    role="alert"
                    className="mt-1.5 text-sm font-semibold text-red-400"
                  >
                    {errors.motivation}
                  </p>
                )}
              </div>

              {/* Mandatory Declaration Checkbox */}
              <div className="rounded-xl bg-[#111214] border border-white/[0.08] p-4 sm:p-5">
                <label
                  htmlFor={`${idPrefix}-declarationAccepted`}
                  className="flex items-start gap-3.5 cursor-pointer"
                >
                  <input
                    id={`${idPrefix}-declarationAccepted`}
                    name="declarationAccepted"
                    type="checkbox"
                    checked={formValues.declarationAccepted}
                    onChange={(e) => updateField('declarationAccepted', e.target.checked)}
                    aria-invalid={Boolean(errors.declarationAccepted)}
                    aria-describedby={
                      errors.declarationAccepted
                        ? `${idPrefix}-declarationAccepted-err`
                        : undefined
                    }
                    className="mt-1 w-5 h-5 rounded accent-[#F20089] shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#FF3B9A]"
                  />
                  <span className="text-sm sm:text-base text-[#E5E7EB] leading-relaxed">
                    {DIPLOMA_COPY.form.fields.declaration.label[lang]}
                  </span>
                </label>
                {errors.declarationAccepted && (
                  <p
                    id={`${idPrefix}-declarationAccepted-err`}
                    role="alert"
                    className="mt-2 text-sm font-semibold text-red-400"
                  >
                    {errors.declarationAccepted}
                  </p>
                )}
              </div>

              {/* Next Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  data-testid="diploma-next-step-btn"
                  className="w-full sm:w-auto min-h-[52px] px-8 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-base inline-flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-[#F20089]/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>{DIPLOMA_COPY.form.nextButton[lang]}</span>
                  {isAr ? (
                    <ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* STEP 2: Reservation Deposit Payment Gate & Final Submission */
            <form
              onSubmit={handleFinalSubmit}
              encType="multipart/form-data"
              noValidate
              className="pt-7 space-y-6"
            >
              {/* Payment Instructions & Large Copyable Number */}
              <div className="rounded-2xl bg-[#111214] border border-white/[0.1] p-5 sm:p-7 space-y-5">
                <p className="text-base text-[#E5E7EB] leading-relaxed">
                  {DIPLOMA_COPY.form.paymentGate.instruction[lang]}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <div
                    dir="ltr"
                    data-testid="diploma-payment-number"
                    className="text-3xl sm:text-4xl font-black font-mono tracking-wider text-brand-gradient tabular-nums select-all"
                  >
                    {DIPLOMA_PAYMENT_NUMBER}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      data-testid="diploma-copy-number-btn"
                      onClick={() => void handleCopyPaymentNumber()}
                      className={`min-h-[46px] px-4 rounded-xl border font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B9A] ${
                        copiedNumber
                          ? 'bg-[#FF3B9A]/15 border-[#FF3B9A] text-[#FF3B9A]'
                          : 'bg-[#18191C] border-white/[0.12] hover:border-[#FF3B9A] text-[#F5F5F7]'
                      }`}
                    >
                      {copiedNumber ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{DIPLOMA_COPY.form.paymentGate.copiedLabel[lang]}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{DIPLOMA_COPY.form.paymentGate.copyButton[lang]}</span>
                        </>
                      )}
                    </button>

                    <a
                      href={`tel:+20${DIPLOMA_PAYMENT_NUMBER.replace(/^0/, '')}`}
                      className="min-h-[46px] px-4 rounded-xl bg-[#18191C] border border-white/[0.12] hover:border-[#FF3B9A] text-[#F5F5F7] font-bold text-sm inline-flex items-center gap-2 transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
                      <span>{DIPLOMA_COPY.form.paymentGate.callButton[lang]}</span>
                    </a>

                    <a
                      href={`https://wa.me/20${DIPLOMA_PAYMENT_NUMBER.replace(/^0/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[46px] px-4 rounded-xl bg-[#18191C] border border-white/[0.12] hover:border-[#FF3B9A] text-[#F5F5F7] font-bold text-sm inline-flex items-center gap-2 transition-colors"
                    >
                      <WhatsAppIcon className="w-4 h-4 text-[#FF3B9A] shrink-0" />
                      <span>{DIPLOMA_COPY.form.paymentGate.whatsappButton[lang]}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Optional Receipt File Upload */}
              <div className="space-y-2.5">
                <label
                  htmlFor={`${idPrefix}-receipt`}
                  className="block text-sm sm:text-base font-bold text-[#F5F5F7]"
                >
                  {DIPLOMA_COPY.form.paymentGate.uploadLabel[lang]}
                </label>

                <input
                  ref={fileInputRef}
                  id={`${idPrefix}-receipt`}
                  name="attachment"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                  onChange={handleFileChange}
                  aria-invalid={Boolean(fileError)}
                  aria-describedby={
                    fileError ? `${idPrefix}-receipt-err` : `${idPrefix}-receipt-hint`
                  }
                  className="sr-only"
                />

                {!receiptFile ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full rounded-xl border border-dashed bg-[#111214] p-6 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B9A] ${
                      fileError
                        ? 'border-red-400/80'
                        : 'border-white/[0.16] hover:border-[#FF3B9A]'
                    }`}
                  >
                    <Upload
                      className="w-7 h-7 mx-auto text-[#FF3B9A] mb-2"
                      aria-hidden="true"
                    />
                    <span className="block text-base font-bold text-[#F5F5F7]">
                      {DIPLOMA_COPY.form.paymentGate.chooseFile[lang]}
                    </span>
                    <span
                      id={`${idPrefix}-receipt-hint`}
                      className="block mt-1 text-xs sm:text-sm text-[#9CA3AF]"
                    >
                      {DIPLOMA_COPY.form.paymentGate.uploadHint[lang]}
                    </span>
                  </button>
                ) : (
                  <div
                    data-testid="diploma-receipt-preview"
                    className="rounded-xl bg-[#111214] border border-white/[0.12] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {receiptPreviewUrl ? (
                        <img
                          src={receiptPreviewUrl}
                          alt={receiptFile.name}
                          className="w-14 h-14 rounded-lg object-cover border border-white/[0.1] shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-[#18191C] border border-white/[0.1] grid place-items-center shrink-0">
                          <FileText className="w-6 h-6 text-[#FF3B9A]" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-bold text-[#F5F5F7] truncate">
                          {receiptFile.name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                          <span dir="ltr" className="font-mono text-[#9CA3AF]">
                            {formatFileSize(receiptFile.size)}
                          </span>
                          <span aria-hidden="true" className="text-[#4B5563]">
                            ·
                          </span>
                          <span className="font-semibold text-emerald-400 inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{DIPLOMA_COPY.form.paymentGate.receiptReadyBadge[lang]}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="min-h-[42px] px-3.5 rounded-lg bg-[#18191C] border border-white/[0.12] hover:border-[#FF3B9A] text-xs sm:text-sm font-bold text-[#F5F5F7] cursor-pointer"
                      >
                        {DIPLOMA_COPY.form.paymentGate.replaceFile[lang]}
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        aria-label={DIPLOMA_COPY.form.paymentGate.removeFile[lang]}
                        className="min-h-[42px] px-3 rounded-lg bg-[#18191C] border border-white/[0.12] hover:border-red-400 text-red-400 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                        <span>{DIPLOMA_COPY.form.paymentGate.removeFile[lang]}</span>
                      </button>
                    </div>
                  </div>
                )}

                {fileError && (
                  <p
                    id={`${idPrefix}-receipt-err`}
                    role="alert"
                    data-testid="diploma-file-error"
                    className="text-sm font-semibold text-red-400"
                  >
                    {fileError}
                  </p>
                )}
              </div>

              {/* Reassurance Note */}
              <p className="text-sm sm:text-base text-[#D4D8E0] leading-relaxed rounded-xl bg-[#111214]/70 border border-white/[0.06] p-4">
                {DIPLOMA_COPY.form.paymentGate.reassuranceNote[lang]}
              </p>

              {/* Honest Submission Error + Pre-Filled WhatsApp Fallback */}
              {submitError && (
                <div
                  role="alert"
                  data-testid="diploma-submit-error"
                  className="rounded-xl bg-[#111214] border border-red-400/50 p-5 space-y-3"
                >
                  <div className="flex items-start gap-2.5 text-red-300">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-extrabold text-base">
                        {DIPLOMA_COPY.form.errors.submitFailedTitle[lang]}
                      </p>
                      <p className="mt-1 text-sm text-[#E5E7EB] leading-relaxed">
                        {DIPLOMA_COPY.form.errors.submitFailedBody[lang]}
                      </p>
                    </div>
                  </div>

                  <a
                    href={whatsAppFallbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="diploma-whatsapp-fallback-btn"
                    className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-all"
                  >
                    <WhatsAppIcon className="w-5 h-5 shrink-0" />
                    <span>{DIPLOMA_COPY.form.errors.whatsappFallbackCta[lang]}</span>
                  </a>
                </div>
              )}

              {/* Back + Final Submit Buttons */}
              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    playMicroSound('tap');
                    setStep(1);
                    setSubmitError(null);
                  }}
                  className="w-full sm:w-auto min-h-[50px] px-6 rounded-xl border border-white/[0.12] hover:border-[#FF3B9A] disabled:opacity-50 text-[#F5F5F7] font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isAr ? (
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{DIPLOMA_COPY.form.backButton[lang]}</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="diploma-submit-btn"
                  className="w-full sm:w-auto min-h-[52px] px-9 rounded-xl bg-brand-gradient hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold text-base inline-flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-[#F20089]/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
                      <span>{DIPLOMA_COPY.form.submittingButton[lang]}</span>
                    </>
                  ) : (
                    <span>{DIPLOMA_COPY.form.submitButton[lang]}</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* 8) Collapsible FAQ Accordion */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EXPO_OUT }}
          className="space-y-5"
        >
          <h3 className="text-2xl sm:text-3xl font-black text-[#F5F5F7]">
            {DIPLOMA_COPY.faq.heading[lang]}
          </h3>

          <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#18191C] border border-white/[0.06] overflow-hidden">
            {DIPLOMA_COPY.faq.items.map((item) => {
              const isOpen = openFaqId === item.id;
              const panelId = `${idPrefix}-faq-${item.id}`;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => {
                      playMicroSound('tap');
                      setOpenFaqId((prev) => (prev === item.id ? null : item.id));
                    }}
                    className="w-full min-h-[56px] px-5 sm:px-7 py-4 flex items-center justify-between gap-4 text-start hover:bg-white/[0.02] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF3B9A]"
                  >
                    <span className="text-base font-extrabold text-[#F5F5F7]">
                      {item.question[lang]}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-5 h-5 text-[#FF3B9A] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        className="px-5 sm:px-7 pb-5 text-sm sm:text-base text-[#D4D8E0] leading-relaxed"
                      >
                        {item.answer[lang]}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
