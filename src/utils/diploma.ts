import type { Lang } from '../data/content';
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

export const DIPLOMA_OFFER_DEADLINE_ISO = '2027-01-10T23:59:59+02:00';
export const DIPLOMA_ORIGINAL_PRICE = 8000;
export const DIPLOMA_DISCOUNT_PRICE = 4000;
export const DIPLOMA_DEPOSIT_AMOUNT = 1000;
export const DIPLOMA_MAX_SEATS = 20;
export const DIPLOMA_MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const DIPLOMA_PAYMENT_NUMBER = '01021252183';
export const DIPLOMA_TARGET_EMAIL = 'islamsaeidahmed@gmail.com';
export const DIPLOMA_CONFIRMED_STORAGE_KEY = 'islam_diploma_confirmed_submissions_v1';

export const ALLOWED_RECEIPT_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'application/pdf',
]);

export const ALLOWED_RECEIPT_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.pdf']);

export interface OfferCountdownState {
  isOfferActive: boolean;
  activePrice: number;
  originalPrice: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getOfferCountdown(now: Date = new Date()): OfferCountdownState {
  const deadlineMs = Date.parse(DIPLOMA_OFFER_DEADLINE_ISO);
  const diffMs = deadlineMs - now.getTime();

  if (!Number.isFinite(diffMs) || diffMs <= 0) {
    return {
      isOfferActive: false,
      activePrice: DIPLOMA_ORIGINAL_PRICE,
      originalPrice: DIPLOMA_ORIGINAL_PRICE,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isOfferActive: true,
    activePrice: DIPLOMA_DISCOUNT_PRICE,
    originalPrice: DIPLOMA_ORIGINAL_PRICE,
    days,
    hours,
    minutes,
    seconds,
  };
}

/**
 * Strips non-numeric formatting and converts Arabic-Indic digits (٠-٩) to Western ASCII digits.
 */
export function normalizeEgyptianPhone(raw: string): string {
  const converted = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  return converted.replace(/[\s\-()]/g, '').trim();
}

/**
 * Strict Egyptian mobile validation: exactly 11 digits starting with 01 (010 / 011 / 012 / 015).
 */
export function isValidEgyptianMobile(raw: string): boolean {
  const normalized = normalizeEgyptianPhone(raw);
  return /^01[0125]\d{8}$/.test(normalized);
}

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function sanitizeTextInput(raw: string, maxLength = 500): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export interface DiplomaFormValues {
  fullName: string;
  whatsapp: string;
  email: string;
  city: string;
  level: '' | DiplomaLevelValue;
  goal: '' | DiplomaGoalValue;
  interviewTime: '' | DiplomaTimeValue;
  source: DiplomaSourceValue;
  motivation: string;
  declarationAccepted: boolean;
  honeypot: string;
}

export type DiplomaFieldErrorMap = Partial<Record<keyof DiplomaFormValues, string>>;

export const INITIAL_DIPLOMA_FORM: DiplomaFormValues = {
  fullName: '',
  whatsapp: '',
  email: '',
  city: '',
  level: '',
  goal: '',
  interviewTime: '',
  source: '',
  motivation: '',
  declarationAccepted: false,
  honeypot: '',
};

export function validateDiplomaStep1(
  values: DiplomaFormValues,
  lang: Lang
): DiplomaFieldErrorMap {
  const errors: DiplomaFieldErrorMap = {};
  const copy = DIPLOMA_COPY.form.errors;

  if (sanitizeTextInput(values.fullName, 120).length < 3) {
    errors.fullName = copy.fullNameRequired[lang];
  }

  const normalizedPhone = normalizeEgyptianPhone(values.whatsapp);
  if (!normalizedPhone) {
    errors.whatsapp = copy.whatsappRequired[lang];
  } else if (!isValidEgyptianMobile(normalizedPhone)) {
    errors.whatsapp = copy.whatsappInvalid[lang];
  }

  const cleanEmail = values.email.trim();
  if (!cleanEmail) {
    errors.email = copy.emailRequired[lang];
  } else if (!isValidEmail(cleanEmail)) {
    errors.email = copy.emailInvalid[lang];
  }

  if (sanitizeTextInput(values.city, 80).length < 2) {
    errors.city = copy.cityRequired[lang];
  }

  if (!values.level) {
    errors.level = copy.levelRequired[lang];
  }

  if (!values.goal) {
    errors.goal = copy.goalRequired[lang];
  }

  if (!values.interviewTime) {
    errors.interviewTime = copy.timeRequired[lang];
  }

  if (sanitizeTextInput(values.motivation, 1200).length < 20) {
    errors.motivation = copy.motivationRequired[lang];
  }

  if (!values.declarationAccepted) {
    errors.declarationAccepted = copy.declarationRequired[lang];
  }

  return errors;
}

export interface FileLike {
  name: string;
  size: number;
  type: string;
}

export function validateReceiptFile(file: FileLike | null, lang: Lang): string | null {
  if (!file) return null;

  const lowerName = file.name.toLowerCase();
  const extMatch = lowerName.match(/\.[a-z0-9]+$/);
  const ext = extMatch ? extMatch[0] : '';

  const mimeOk = file.type ? ALLOWED_RECEIPT_MIME_TYPES.has(file.type.toLowerCase()) : false;
  const extOk = ALLOWED_RECEIPT_EXTENSIONS.has(ext);

  if (!mimeOk && !extOk) {
    return DIPLOMA_COPY.form.errors.fileTypeInvalid[lang];
  }

  if (file.type && !mimeOk) {
    return DIPLOMA_COPY.form.errors.fileTypeInvalid[lang];
  }

  if (file.size > DIPLOMA_MAX_FILE_BYTES) {
    return DIPLOMA_COPY.form.errors.fileTooLarge[lang];
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function generateApplicationReference(now: Date = new Date()): string {
  const year = now.getFullYear();
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `DIP-${year}-${suffix}`;
}

export function getOptionLabel(
  category: 'level' | 'goal' | 'interviewTime' | 'source',
  value: string,
  lang: Lang
): string {
  if (!value) return lang === 'ar' ? 'غير محدد' : 'Not specified';
  const list =
    category === 'level'
      ? DIPLOMA_LEVEL_OPTIONS
      : category === 'goal'
        ? DIPLOMA_GOAL_OPTIONS
        : category === 'interviewTime'
          ? DIPLOMA_TIME_OPTIONS
          : DIPLOMA_SOURCE_OPTIONS;

  const found = list.find((item) => item.value === value);
  return found ? found.label[lang] : value;
}

export interface BuildSubmissionOptions {
  values: DiplomaFormValues;
  receiptFile: File | null;
  referenceId: string;
  submittedAt: Date;
  lang: Lang;
}

export function buildDiplomaSubmissionFormData({
  values,
  receiptFile,
  referenceId,
  submittedAt,
  lang,
}: BuildSubmissionOptions): FormData {
  const cleanName = sanitizeTextInput(values.fullName, 120);
  const cleanPhone = normalizeEgyptianPhone(values.whatsapp);
  const cleanEmail = sanitizeTextInput(values.email, 160);
  const cleanCity = sanitizeTextInput(values.city, 80);
  const cleanMotivation = sanitizeTextInput(values.motivation, 1200);
  const hasReceipt = Boolean(receiptFile);

  const formData = new FormData();
  formData.append('_subject', `تقديم جديد للدبلومة — ${cleanName} (${referenceId})`);
  formData.append('_template', 'table');
  formData.append('_captcha', 'false');
  formData.append('_replyto', cleanEmail);
  formData.append('_honey', values.honeypot);

  formData.append('Reference_ID', referenceId);
  formData.append('Full_Name', cleanName);
  formData.append('WhatsApp_Number', cleanPhone);
  formData.append('Email', cleanEmail);
  formData.append('Governorate_City', cleanCity);
  formData.append('Current_Level', getOptionLabel('level', values.level, 'ar'));
  formData.append('Post_Diploma_Goal', getOptionLabel('goal', values.goal, 'ar'));
  formData.append('Preferred_Interview_Time', getOptionLabel('interviewTime', values.interviewTime, 'ar'));
  formData.append('Discovery_Source', getOptionLabel('source', values.source, 'ar'));
  formData.append('Motivation', cleanMotivation);
  formData.append('Declaration_Accepted', values.declarationAccepted ? 'نعم — موافق' : 'لا');
  formData.append(
    'Payment_Status',
    hasReceipt
      ? 'تم إرفاق إيصال جدية الحجز (1,000 جنيه)'
      : 'لم يُرفق إيصال بعد — يحتاج متابعة للدفع وتحديد المقابلة'
  );
  formData.append('Submitted_Language', lang === 'ar' ? 'العربية' : 'English');
  formData.append('Submitted_At_ISO', submittedAt.toISOString());

  if (receiptFile) {
    formData.append('attachment', receiptFile, receiptFile.name);
  }

  return formData;
}

export function buildDiplomaWhatsAppFallbackUrl({
  values,
  hasReceipt,
  lang,
}: {
  values: DiplomaFormValues;
  hasReceipt: boolean;
  lang: Lang;
}): string {
  const cleanName = sanitizeTextInput(values.fullName, 120);
  const cleanPhone = normalizeEgyptianPhone(values.whatsapp);
  const cleanEmail = sanitizeTextInput(values.email, 160);
  const cleanCity = sanitizeTextInput(values.city, 80);
  const cleanMotivation = sanitizeTextInput(values.motivation, 600);

  const lines =
    lang === 'ar'
      ? [
          'أهلاً إسلام، ده تقديمي لدبلومة تسويق السوشيال ميديا (عملية 75%):',
          `• الاسم: ${cleanName}`,
          `• الواتساب: ${cleanPhone}`,
          `• الإيميل: ${cleanEmail}`,
          `• المحافظة / المدينة: ${cleanCity}`,
          `• المستوى الحالي: ${getOptionLabel('level', values.level, 'ar')}`,
          `• الهدف بعد الدبلومة: ${getOptionLabel('goal', values.goal, 'ar')}`,
          `• وقت المقابلة المناسب: ${getOptionLabel('interviewTime', values.interviewTime, 'ar')}`,
          values.source ? `• مصدر المعرفة: ${getOptionLabel('source', values.source, 'ar')}` : '',
          `• سبب التقديم: ${cleanMotivation}`,
          `• حالة جدية الحجز: ${hasReceipt ? 'حوّلت وهبعت سكرين شوت الإيصال هنا في نفس المحادثة' : 'لسه ما حوّلتش ومحتاج تعليمات الدفع وتحديد المقابلة'}`,
        ].filter(Boolean)
      : [
          'Hi Islam, here is my application for the 75% Hands-On Social Media Marketing Diploma:',
          `• Full Name: ${cleanName}`,
          `• WhatsApp: ${cleanPhone}`,
          `• Email: ${cleanEmail}`,
          `• Governorate / City: ${cleanCity}`,
          `• Current Level: ${getOptionLabel('level', values.level, 'en')}`,
          `• Goal After Diploma: ${getOptionLabel('goal', values.goal, 'en')}`,
          `• Preferred Interview Time: ${getOptionLabel('interviewTime', values.interviewTime, 'en')}`,
          values.source ? `• Source: ${getOptionLabel('source', values.source, 'en')}` : '',
          `• Motivation: ${cleanMotivation}`,
          `• Deposit Status: ${hasReceipt ? 'Transferred — I will attach the receipt screenshot right here in this chat' : 'Not transferred yet — please share payment details & interview scheduling'}`,
        ].filter(Boolean);

  return `https://wa.me/20${DIPLOMA_PAYMENT_NUMBER.replace(/^0/, '')}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export interface SubmitDiplomaResult {
  ok: boolean;
  error?: string;
}

export async function submitDiplomaApplication({
  endpoint,
  formData,
  fetchImpl = fetch,
}: {
  endpoint: string;
  formData: FormData;
  fetchImpl?: typeof fetch;
}): Promise<SubmitDiplomaResult> {
  const trimmedEndpoint = endpoint.trim();
  if (!trimmedEndpoint) {
    return { ok: false, error: 'FORM_ENDPOINT is not configured' };
  }

  try {
    const response = await fetchImpl(trimmedEndpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
    });

    if (!response.ok) {
      return { ok: false, error: `HTTP ${response.status}` };
    }

    const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
    if (contentType.includes('application/json')) {
      const json = (await response.json().catch(() => null)) as
        | { success?: boolean | string; ok?: boolean; error?: string; message?: string }
        | null;
      if (json && (json.success === false || json.success === 'false' || json.ok === false)) {
        return { ok: false, error: json.message || json.error || 'Submission rejected' };
      }
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function fetchRemoteApplicantsCount({
  countEndpoint,
  fetchImpl = fetch,
}: {
  countEndpoint: string;
  fetchImpl?: typeof fetch;
}): Promise<number | null> {
  const trimmed = countEndpoint.trim();
  if (!trimmed) return null;

  try {
    const res = await fetchImpl(trimmed, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { count?: unknown; total?: unknown; submissions?: unknown };
    const candidate = data.count ?? data.total ?? data.submissions;
    if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate >= 0) {
      return Math.floor(candidate);
    }
    return null;
  } catch {
    return null;
  }
}
