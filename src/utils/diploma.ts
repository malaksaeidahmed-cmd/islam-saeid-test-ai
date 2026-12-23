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

export type DiplomaFormProvider =
  | 'apps-script'
  | 'getform'
  | 'formspree'
  | 'basin'
  | 'formsubmit'
  | 'custom';

export function detectDiplomaFormProvider(endpoint: string): DiplomaFormProvider {
  const lower = endpoint.trim().toLowerCase();
  if (lower.includes('script.google.com/macros/') || lower.includes('script.googleusercontent.com')) {
    return 'apps-script';
  }
  if (lower.includes('getform.io') || lower.includes('forminit')) return 'getform';
  if (lower.includes('formspree.io')) return 'formspree';
  if (lower.includes('usebasin.com')) return 'basin';
  if (lower.includes('formsubmit.co')) return 'formsubmit';
  return 'custom';
}

export function resolveDiplomaFormEndpoint(
  envEndpoint: string | undefined,
  fallbackEndpoint: string
): string {
  const fromEnv = typeof envEndpoint === 'string' ? envEndpoint.trim() : '';
  if (fromEnv && /^https?:\/\//i.test(fromEnv)) {
    return fromEnv;
  }
  return fallbackEndpoint.trim();
}

export function buildCleanReceiptFilename(
  referenceId: string,
  file: FileLike,
  normalizedToJpeg = false
): string {
  const safeRef = referenceId.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || 'APPLICATION';
  if (normalizedToJpeg) {
    return `receipt-${safeRef}.jpg`;
  }
  const lowerType = (file.type || '').toLowerCase();
  const lowerName = (file.name || '').toLowerCase();
  if (lowerType === 'application/pdf' || lowerName.endsWith('.pdf')) {
    return `receipt-${safeRef}.pdf`;
  }
  if (lowerType === 'image/png' || lowerName.endsWith('.png')) {
    return `receipt-${safeRef}.png`;
  }
  return `receipt-${safeRef}.jpg`;
}

export interface NormalizedReceiptResult {
  file: File;
  wasNormalized: boolean;
}

/**
 * Normalizes mobile/desktop receipt screenshots (JPG/PNG) into a clean, standard RGB JPEG
 * (<= 1600px, white background, clean ASCII filename) so email clients (Gmail/Outlook) and
 * form providers (Getform/Formspree/Basin) render and preview attachments reliably without corruption.
 */
export async function normalizeReceiptFile(
  file: File,
  referenceId: string
): Promise<NormalizedReceiptResult> {
  const lowerType = (file.type || '').toLowerCase();
  const lowerName = (file.name || '').toLowerCase();
  const isPdf = lowerType === 'application/pdf' || lowerName.endsWith('.pdf');

  if (isPdf) {
    const cleanPdfName = buildCleanReceiptFilename(referenceId, file, false);
    if (file.name === cleanPdfName && file.type === 'application/pdf') {
      return { file, wasNormalized: false };
    }
    return {
      file: new File([file], cleanPdfName, {
        type: 'application/pdf',
        lastModified: file.lastModified || Date.now(),
      }),
      wasNormalized: true,
    };
  }

  const isImage =
    lowerType.startsWith('image/') ||
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png');

  if (!isImage || typeof document === 'undefined' || typeof URL === 'undefined') {
    const cleanName = buildCleanReceiptFilename(referenceId, file, false);
    return {
      file: new File([file], cleanName, {
        type: file.type || 'image/jpeg',
        lastModified: file.lastModified || Date.now(),
      }),
      wasNormalized: false,
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const imageEl = new Image();
      imageEl.onload = () => resolve(imageEl);
      imageEl.onerror = () => reject(new Error('Image decode failed'));
      imageEl.src = objectUrl;
    });

    const maxEdge = 1600;
    const rawW = img.naturalWidth || img.width || 1;
    const rawH = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxEdge / Math.max(rawW, rawH));
    const targetW = Math.max(1, Math.round(rawW * scale));
    const targetH = Math.max(1, Math.round(rawH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }

    // Paint clean white backdrop so transparent PNG screenshots never render black in JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), 'image/jpeg', 0.88)
    );

    if (!blob || blob.size === 0 || blob.size > DIPLOMA_MAX_FILE_BYTES) {
      throw new Error('JPEG re-encode skipped');
    }

    const cleanJpegName = buildCleanReceiptFilename(referenceId, file, true);
    const normalizedFile = new File([blob], cleanJpegName, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
    return { file: normalizedFile, wasNormalized: true };
  } catch {
    const fallbackName = buildCleanReceiptFilename(referenceId, file, false);
    return {
      file: new File([file], fallbackName, {
        type: file.type || 'image/jpeg',
        lastModified: file.lastModified || Date.now(),
      }),
      wasNormalized: false,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface BuildSubmissionOptions {
  values: DiplomaFormValues;
  receiptFile: File | null;
  referenceId: string;
  submittedAt: Date;
  lang: Lang;
  endpoint?: string;
}

export function buildDiplomaSubmissionFormData({
  values,
  receiptFile,
  referenceId,
  submittedAt,
  lang,
  endpoint = '',
}: BuildSubmissionOptions): FormData {
  const cleanName = sanitizeTextInput(values.fullName, 120);
  const cleanPhone = normalizeEgyptianPhone(values.whatsapp);
  const cleanEmail = sanitizeTextInput(values.email, 160);
  const cleanCity = sanitizeTextInput(values.city, 80);
  const cleanMotivation = sanitizeTextInput(values.motivation, 1200);
  const hasReceipt = Boolean(receiptFile);
  const provider = detectDiplomaFormProvider(endpoint);

  const formData = new FormData();

  // Provider-specific control fields (only sent where recognized so emails stay clean)
  if (provider === 'formsubmit') {
    formData.append('_subject', `تقديم جديد للدبلومة — ${cleanName} (${referenceId})`);
    formData.append('_template', 'table');
    formData.append('_captcha', 'false');
    formData.append('_replyto', cleanEmail);
    formData.append('_honey', values.honeypot);
  } else if (provider === 'formspree') {
    formData.append('_subject', `تقديم جديد للدبلومة — ${cleanName} (${referenceId})`);
    formData.append('_replyto', cleanEmail);
    formData.append('_gotcha', values.honeypot);
  } else {
    // Getform, Basin, or custom multipart webhook
    formData.append('_gotcha', values.honeypot);
    formData.append('subject', `تقديم جديد للدبلومة — ${cleanName} (${referenceId})`);
  }

  formData.append('Reference_ID', referenceId);
  formData.append('Full_Name', cleanName);
  formData.append('WhatsApp_Number', cleanPhone);
  formData.append('email', cleanEmail);
  formData.append('Governorate_City', cleanCity);
  formData.append('Current_Level', getOptionLabel('level', values.level, 'ar'));
  formData.append('Post_Diploma_Goal', getOptionLabel('goal', values.goal, 'ar'));
  formData.append(
    'Preferred_Interview_Time',
    getOptionLabel('interviewTime', values.interviewTime, 'ar')
  );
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
    const cleanFilename = buildCleanReceiptFilename(
      referenceId,
      receiptFile,
      receiptFile.type === 'image/jpeg'
    );
    const fileFieldName = provider === 'formsubmit' ? 'attachment' : 'receipt';
    formData.append(fileFieldName, receiptFile, cleanFilename);
  }

  return formData;
}

export function buildDiplomaReceiptWhatsAppUrl({
  fullName,
  whatsapp,
  referenceId,
  hasReceipt,
  lang,
}: {
  fullName: string;
  whatsapp: string;
  referenceId: string;
  hasReceipt: boolean;
  lang: Lang;
}): string {
  const cleanName = sanitizeTextInput(fullName, 120);
  const cleanPhone = normalizeEgyptianPhone(whatsapp);

  const lines =
    lang === 'ar'
      ? [
          `أهلاً إسلام، قدّمت في دبلومة تسويق السوشيال ميديا برقم مرجعي: ${referenceId}`,
          `• الاسم: ${cleanName}`,
          `• الواتساب: ${cleanPhone}`,
          hasReceipt
            ? '• بعتلك نسخة احتياطية من سكرين شوت إيصال جدية الحجز (1,000 جنيه) هنا لتأكيد العرض بوضوح وتحديد المقابلة.'
            : '• حابب أستفسر عن خطوات تحويل جدية الحجز (1,000 جنيه) وتحديد موعد المقابلة.',
        ]
      : [
          `Hi Islam, I submitted my Social Media Marketing Diploma application (Ref: ${referenceId}).`,
          `• Name: ${cleanName}`,
          `• WhatsApp: ${cleanPhone}`,
          hasReceipt
            ? '• Sending a clear backup copy of my EGP 1,000 reservation deposit receipt here to fast-track my interview.'
            : '• I would like to confirm the EGP 1,000 reservation deposit steps and schedule my interview.',
        ];

  return `https://wa.me/20${DIPLOMA_PAYMENT_NUMBER.replace(/^0/, '')}?text=${encodeURIComponent(lines.join('\n'))}`;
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

export async function fileToBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  if (typeof btoa === 'function') {
    return btoa(binary);
  }
  // Node.js fallback for unit testing
  return Buffer.from(buffer).toString('base64');
}

export async function formDataToAppsScriptPayload(
  formData: FormData
): Promise<Record<string, unknown>> {
  const payload: Record<string, unknown> = {};

  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      if (value.size > 0) {
        payload.receiptBase64 = await fileToBase64(value);
        payload.receiptFileName = value.name || 'receipt.jpg';
        payload.receiptMimeType = value.type || 'image/jpeg';
      }
    } else {
      payload[key] = value;
    }
  }

  return payload;
}

export interface SubmitDiplomaResult {
  ok: boolean;
  error?: string;
  fileUrl?: string;
  remoteCount?: number;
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

  const provider = detectDiplomaFormProvider(trimmedEndpoint);

  try {
    let response: Response;

    if (provider === 'apps-script') {
      // Google Apps Script Web Apps do not parse multipart binary blobs and reject CORS JSON preflights.
      // Sending JSON with text/plain;charset=utf-8 is a CORS simple request and passes Base64 receipts cleanly.
      const payload = await formDataToAppsScriptPayload(formData);
      response = await fetchImpl(trimmedEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        redirect: 'follow',
      });
    } else {
      response = await fetchImpl(trimmedEndpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });
    }

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as {
          error?: string;
          message?: string;
          errors?: Array<{ message?: string }>;
        };
        if (errJson?.errors?.[0]?.message) {
          detail = errJson.errors[0].message;
        } else if (errJson?.error || errJson?.message) {
          detail = errJson.error || errJson.message || detail;
        }
      } catch {
        // Ignore non-JSON error body
      }
      return { ok: false, error: detail };
    }

    const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
    const shouldParseJson =
      contentType.includes('application/json') ||
      (provider === 'apps-script' && contentType.includes('text/plain'));

    if (shouldParseJson) {
      const rawText = await response.text().catch(() => '');
      type ParsedSubmitJson = {
        success?: boolean | string;
        ok?: boolean;
        error?: string;
        message?: string;
        fileUrl?: string;
        count?: number;
      };
      let json: ParsedSubmitJson | null = null;
      try {
        json = rawText ? (JSON.parse(rawText) as ParsedSubmitJson) : null;
      } catch {
        json = null;
      }

      if (json && (json.success === false || json.success === 'false' || json.ok === false)) {
        return { ok: false, error: json.message || json.error || 'Submission rejected' };
      }

      return {
        ok: true,
        fileUrl: typeof json?.fileUrl === 'string' ? json.fileUrl : undefined,
        remoteCount:
          typeof json?.count === 'number' && Number.isFinite(json.count)
            ? Math.floor(json.count)
            : undefined,
      };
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
