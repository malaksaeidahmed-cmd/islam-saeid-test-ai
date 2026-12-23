import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIPLOMA_DISCOUNT_PRICE,
  DIPLOMA_MAX_FILE_BYTES,
  DIPLOMA_ORIGINAL_PRICE,
  INITIAL_DIPLOMA_FORM,
  buildDiplomaSubmissionFormData,
  buildDiplomaWhatsAppFallbackUrl,
  fetchRemoteApplicantsCount,
  formatFileSize,
  getOfferCountdown,
  isValidEgyptianMobile,
  isValidEmail,
  normalizeEgyptianPhone,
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

test('FormData builder includes all applicant fields, payment status, timestamp, and optional receipt', () => {
  const now = new Date('2026-12-23T10:00:00.000Z');
  const receipt = new File(['dummy-image'], 'instapay.png', { type: 'image/png' });

  const withReceipt = buildDiplomaSubmissionFormData({
    values: VALID_VALUES,
    receiptFile: receipt,
    referenceId: 'DIP-2026-1234',
    submittedAt: now,
    lang: 'ar',
  });
  assert.equal(withReceipt.get('Full_Name'), 'أحمد محمود حسن');
  assert.equal(withReceipt.get('WhatsApp_Number'), '01012345678');
  assert.equal(withReceipt.get('Reference_ID'), 'DIP-2026-1234');
  assert.equal(withReceipt.get('Submitted_At_ISO'), now.toISOString());
  assert.match(String(withReceipt.get('Payment_Status')), /تم إرفاق إيصال/);
  assert.ok(withReceipt.get('attachment') instanceof File);

  const withoutReceipt = buildDiplomaSubmissionFormData({
    values: VALID_VALUES,
    receiptFile: null,
    referenceId: 'DIP-2026-5678',
    submittedAt: now,
    lang: 'en',
  });
  assert.match(String(withoutReceipt.get('Payment_Status')), /لم يُرفق إيصال/);
  assert.equal(withoutReceipt.get('attachment'), null);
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

test('WhatsApp fallback URL pre-fills applicant details and remote count fetcher parses JSON cleanly', async () => {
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
