import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIPLOMA_DISCOUNT_PRICE,
  DIPLOMA_MAX_FILE_BYTES,
  DIPLOMA_ORIGINAL_PRICE,
  INITIAL_DIPLOMA_FORM,
  buildCleanReceiptFilename,
  buildDiplomaReceiptWhatsAppUrl,
  buildDiplomaSubmissionFormData,
  buildDiplomaWhatsAppFallbackUrl,
  detectDiplomaFormProvider,
  fetchRemoteApplicantsCount,
  formatFileSize,
  getOfferCountdown,
  isValidEgyptianMobile,
  isValidEmail,
  normalizeEgyptianPhone,
  resolveDiplomaFormEndpoint,
  submitDiplomaApplication,
  validateDiplomaStep1,
  validateReceiptFile,
  type DiplomaFormValues,
} from './diploma';

const VALID_VALUES: DiplomaFormValues = {
  fullName: 'أحمد محمود حسن',
  whatsapp: '01012345678',
  email: 'ahmed.test@example.com',
  city: 'القاهرة',
  level: 'basics',
  goal: 'freelance',
  interviewTime: 'evening',
  source: 'instagram',
  motivation: 'عايز أتعلم التسويق العملي على حملات حقيقية وأشتغل فريلانس مع عملاء في مصر والخليج.',
  declarationAccepted: true,
  honeypot: '',
};

test('offer countdown is active before Jan 10, 2027 and switches automatically to 8,000 EGP after expiry', () => {
  const before = getOfferCountdown(new Date('2026-12-23T12:00:00+02:00'));
  assert.equal(before.isOfferActive, true);
  assert.equal(before.activePrice, DIPLOMA_DISCOUNT_PRICE);
  assert.equal(before.originalPrice, DIPLOMA_ORIGINAL_PRICE);
  assert.ok(before.days >= 17);

  const after = getOfferCountdown(new Date('2027-01-11T00:00:01+02:00'));
  assert.equal(after.isOfferActive, false);
  assert.equal(after.activePrice, DIPLOMA_ORIGINAL_PRICE);
  assert.equal(after.days, 0);
  assert.equal(after.hours, 0);
  assert.equal(after.minutes, 0);
  assert.equal(after.seconds, 0);
});

test('Egyptian mobile validation accepts valid 11-digit 01x numbers and rejects invalid ones', () => {
  assert.equal(isValidEgyptianMobile('01021252183'), true);
  assert.equal(isValidEgyptianMobile('01112345678'), true);
  assert.equal(isValidEgyptianMobile('012 3456 7890'), true);
  assert.equal(isValidEgyptianMobile('015-1234-5678'), true);
  assert.equal(isValidEgyptianMobile('٠١٠٢١٢٥٢١٨٣'), true);
  assert.equal(normalizeEgyptianPhone('٠١٠٢-١٢٥-٢١٨٣'), '01021252183');

  assert.equal(isValidEgyptianMobile('0101234567'), false); // 10 digits
  assert.equal(isValidEgyptianMobile('010123456789'), false); // 12 digits
  assert.equal(isValidEgyptianMobile('02012345678'), false); // starts with 02
  assert.equal(isValidEgyptianMobile('01912345678'), false); // invalid prefix
  assert.equal(isValidEgyptianMobile('abc12345678'), false);
});

test('email validation and Step 1 validation catch every missing or invalid field', () => {
  assert.equal(isValidEmail('user@domain.com'), true);
  assert.equal(isValidEmail('bad-email@'), false);

  const emptyErrors = validateDiplomaStep1(INITIAL_DIPLOMA_FORM, 'ar');
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.whatsapp);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.city);
  assert.ok(emptyErrors.level);
  assert.ok(emptyErrors.goal);
  assert.ok(emptyErrors.interviewTime);
  assert.ok(emptyErrors.motivation);
  assert.ok(emptyErrors.declarationAccepted);

  const validErrors = validateDiplomaStep1(VALID_VALUES, 'ar');
  assert.deepEqual(validErrors, {});

  const shortMotivationErrors = validateDiplomaStep1(
    { ...VALID_VALUES, motivation: 'أريد التعلم فقط' },
    'en'
  );
  assert.ok(shortMotivationErrors.motivation?.includes('20'));
});

test('receipt file validation accepts JPG/PNG/PDF up to 5 MB and rejects oversized or invalid types', () => {
  assert.equal(
    validateReceiptFile({ name: 'receipt.jpg', size: 1024 * 500, type: 'image/jpeg' }, 'ar'),
    null
  );
  assert.equal(
    validateReceiptFile({ name: 'instapay.png', size: DIPLOMA_MAX_FILE_BYTES, type: 'image/png' }, 'en'),
    null
  );
  assert.equal(
    validateReceiptFile({ name: 'slip.pdf', size: 2 * 1024 * 1024, type: 'application/pdf' }, 'ar'),
    null
  );

  const tooBigErr = validateReceiptFile(
    { name: 'huge.png', size: DIPLOMA_MAX_FILE_BYTES + 1, type: 'image/png' },
    'ar'
  );
  assert.ok(tooBigErr && tooBigErr.includes('5'));

  const badTypeErr = validateReceiptFile(
    { name: 'archive.zip', size: 1024, type: 'application/zip' },
    'en'
  );
  assert.ok(badTypeErr && badTypeErr.includes('JPG'));

  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
});

test('provider detection, endpoint resolution, and ASCII receipt filename sanitization work cleanly', () => {
  assert.equal(
    detectDiplomaFormProvider('https://script.google.com/macros/s/AKfycbx123456/exec'),
    'apps-script'
  );
  assert.equal(detectDiplomaFormProvider('https://getform.io/f/abc123'), 'getform');
  assert.equal(detectDiplomaFormProvider('https://formspree.io/f/xyz789'), 'formspree');
  assert.equal(detectDiplomaFormProvider('https://usebasin.com/f/12345'), 'basin');
  assert.equal(detectDiplomaFormProvider('https://formsubmit.co/ajax/test@example.com'), 'formsubmit');
  assert.equal(detectDiplomaFormProvider('https://custom.example.com/submit'), 'custom');

  assert.equal(
    resolveDiplomaFormEndpoint('https://getform.io/f/live123', 'https://formsubmit.co/ajax/x'),
    'https://getform.io/f/live123'
  );
  assert.equal(
    resolveDiplomaFormEndpoint('', 'https://formsubmit.co/ajax/x'),
    'https://formsubmit.co/ajax/x'
  );

  assert.equal(
    buildCleanReceiptFilename('DIP-2026-4821', { name: 'لقطة شاشة إنستاباي.png', size: 100, type: 'image/png' }, true),
    'receipt-DIP-2026-4821.jpg'
  );
  assert.equal(
    buildCleanReceiptFilename('DIP-2026-4821', { name: 'إيصال تحويل.pdf', size: 100, type: 'application/pdf' }, false),
    'receipt-DIP-2026-4821.pdf'
  );
});

test('FormData builder adapts file field & control params across Getform, Formspree, and FormSubmit', () => {
  const now = new Date('2026-12-23T10:00:00.000Z');
  const receipt = new File(['dummy-image'], 'لقطة شاشة.jpg', { type: 'image/jpeg' });

  const getformFd = buildDiplomaSubmissionFormData({
    values: VALID_VALUES,
    receiptFile: receipt,
    referenceId: 'DIP-2026-1234',
    submittedAt: now,
    lang: 'ar',
    endpoint: 'https://getform.io/f/demo123',
  });
  assert.equal(getformFd.get('Full_Name'), 'أحمد محمود حسن');
  assert.equal(getformFd.get('WhatsApp_Number'), '01012345678');
  assert.equal(getformFd.get('Reference_ID'), 'DIP-2026-1234');
  assert.equal(getformFd.get('email'), 'ahmed.test@example.com');
  assert.equal(getformFd.get('Submitted_At_ISO'), now.toISOString());
  assert.match(String(getformFd.get('Payment_Status')), /تم إرفاق إيصال/);
  const getformFile = getformFd.get('receipt');
  assert.ok(getformFile instanceof File);
  assert.equal(getformFile.name, 'receipt-DIP-2026-1234.jpg');

  const formsubmitFd = buildDiplomaSubmissionFormData({
    values: VALID_VALUES,
    receiptFile: receipt,
    referenceId: 'DIP-2026-9999',
    submittedAt: now,
    lang: 'ar',
    endpoint: 'https://formsubmit.co/ajax/islamsaeidahmed@gmail.com',
  });
  const fsFile = formsubmitFd.get('attachment');
  assert.ok(fsFile instanceof File);
  assert.equal(fsFile.name, 'receipt-DIP-2026-9999.jpg');

  const withoutReceipt = buildDiplomaSubmissionFormData({
    values: VALID_VALUES,
    receiptFile: null,
    referenceId: 'DIP-2026-5678',
    submittedAt: now,
    lang: 'en',
    endpoint: 'https://formspree.io/f/demo123',
  });
  assert.match(String(withoutReceipt.get('Payment_Status')), /لم يُرفق إيصال/);
  assert.equal(withoutReceipt.get('receipt'), null);
});

test('submitDiplomaApplication never fakes success and fails cleanly on empty endpoint or error responses', async () => {
  const fd = new FormData();
  const emptyRes = await submitDiplomaApplication({ endpoint: '', formData: fd });
  assert.equal(emptyRes.ok, false);

  const rejectedRes = await submitDiplomaApplication({
    endpoint: 'https://example.test/form',
    formData: fd,
    fetchImpl: (async () =>
      new Response(JSON.stringify({ success: 'false', message: 'Activate email first' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch,
  });
  assert.equal(rejectedRes.ok, false);

  const okRes = await submitDiplomaApplication({
    endpoint: 'https://example.test/form',
    formData: fd,
    fetchImpl: (async () =>
      new Response(JSON.stringify({ success: 'true' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch,
  });
  assert.equal(okRes.ok, true);
});

test('Google Apps Script submission encodes receipt to Base64 and posts CORS-safe text/plain JSON', async () => {
  const now = new Date('2026-12-23T12:00:00.000Z');
  const receiptBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const receipt = new File([receiptBytes], 'instapay.jpg', { type: 'image/jpeg' });
  const endpoint = 'https://script.google.com/macros/s/AKfycbDEMO/exec';

  const fd = buildDiplomaSubmissionFormData({
    values: VALID_VALUES,
    receiptFile: receipt,
    referenceId: 'DIP-2026-7788',
    submittedAt: now,
    lang: 'ar',
    endpoint,
  });

  let capturedContentType = '';
  let capturedPayload: Record<string, unknown> = {};

  const result = await submitDiplomaApplication({
    endpoint,
    formData: fd,
    fetchImpl: (async (_url, init) => {
      const headers = (init?.headers ?? {}) as Record<string, string>;
      capturedContentType = headers['Content-Type'] || '';
      capturedPayload = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
      return new Response(
        JSON.stringify({
          ok: true,
          fileUrl: 'https://drive.google.com/file/d/mock123/view',
          count: 14,
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }) as typeof fetch,
  });

  assert.equal(result.ok, true);
  assert.equal(result.fileUrl, 'https://drive.google.com/file/d/mock123/view');
  assert.equal(result.remoteCount, 14);
  assert.equal(capturedContentType, 'text/plain;charset=utf-8');
  assert.equal(capturedPayload.Reference_ID, 'DIP-2026-7788');
  assert.equal(capturedPayload.receiptFileName, 'receipt-DIP-2026-7788.jpg');
  assert.equal(capturedPayload.receiptMimeType, 'image/jpeg');
  assert.equal(capturedPayload.receiptBase64, Buffer.from(receiptBytes).toString('base64'));
});

test('WhatsApp fallback & confirmation receipt backup URLs pre-fill applicant details cleanly', async () => {
  const waUrl = buildDiplomaWhatsAppFallbackUrl({
    values: VALID_VALUES,
    hasReceipt: true,
    lang: 'ar',
  });
  assert.ok(waUrl.startsWith('https://wa.me/201021252183?text='));
  const decoded = decodeURIComponent(waUrl.split('?text=')[1]);
  assert.ok(decoded.includes('أحمد محمود حسن'));
  assert.ok(decoded.includes('01012345678'));
  assert.ok(decoded.includes('سكرين شوت'));

  const backupUrl = buildDiplomaReceiptWhatsAppUrl({
    fullName: VALID_VALUES.fullName,
    whatsapp: VALID_VALUES.whatsapp,
    referenceId: 'DIP-2026-4821',
    hasReceipt: true,
    lang: 'ar',
  });
  const backupDecoded = decodeURIComponent(backupUrl.split('?text=')[1]);
  assert.ok(backupDecoded.includes('DIP-2026-4821'));
  assert.ok(backupDecoded.includes('نسخة احتياطية'));

  const remoteCount = await fetchRemoteApplicantsCount({
    countEndpoint: 'https://example.test/count',
    fetchImpl: (async () =>
      new Response(JSON.stringify({ count: 7 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch,
  });
  assert.equal(remoteCount, 7);
});
