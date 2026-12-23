/**
 * ============================================================================
 * Google Apps Script — Diploma Application Backend (Sheets + Drive + Gmail)
 * الموقع: islamsaeid.me — دبلومة تسويق السوشيال ميديا (عملية 75%)
 * ============================================================================
 * خطوات التفعيل في دقيقتين (مجاناً 100% بدون أي حدود أو مفاتيح سرية في الموقع):
 * 1. افتح Google Sheet جديد في حسابك (islamsaeidahmed@gmail.com).
 * 2. من القائمة العلوية اختر: Extensions -> Apps Script.
 * 3. امسح الكود الافتراضي والصق هذا الملف بالكامل ثم احفظ (Ctrl+S).
 * 4. اضغط Deploy -> New deployment -> اختر Web app:
 *    - Execute as: Me (islamsaeidahmed@gmail.com)
 *    - Who has access: Anyone
 * 5. وافق على الصلاحيات وانسخ رابط الـ Web App الذي ينتهي بـ /exec.
 * 6. أضف الرابط في GitHub Secret باسم: VITE_DIPLOMA_FORM_ENDPOINT
 *    (أو ضعه مباشرة في FORM_ENDPOINT داخل src/components/DiplomaSection.tsx).
 * ============================================================================
 */

const CONFIG = {
  NOTIFY_EMAIL: 'islamsaeidahmed@gmail.com',
  DRIVE_FOLDER_NAME: 'Diploma Receipts — دبلومة إسلام سعيد',
  SHEET_NAME: 'Applications',
  MAX_RECEIPT_BYTES: 5 * 1024 * 1024, // 5 MB
};

const HEADERS = [
  'التاريخ والوقت',
  'الرقم المرجعي',
  'الاسم الكامل',
  'رقم الواتساب',
  'البريد الإلكتروني',
  'المحافظة / المدينة',
  'المستوى الحالي',
  'الهدف بعد الدبلومة',
  'وقت المقابلة المفضل',
  'مصدر المعرفة',
  'سبب التقديم',
  'حالة جدية الحجز',
  'رابط الإيصال (Google Drive)',
  'لغة التقديم',
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.setName(CONFIG.SHEET_NAME);
    } else {
      sheet = ss.insertSheet(CONFIG.SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#18191C');
    headerRange.setFontColor('#FFFFFF');
    sheet.setRightToLeft(true);
  }

  return sheet;
}

function getOrCreateReceiptsFolder_() {
  const existing = DriveApp.getFoldersByName(CONFIG.DRIVE_FOLDER_NAME);
  if (existing.hasNext()) {
    return existing.next();
  }
  return DriveApp.createFolder(CONFIG.DRIVE_FOLDER_NAME);
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function sanitize_(value, maxLen) {
  return String(value || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen || 500);
}

function escapeHtml_(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * GET endpoint: يعيد عدد المتقدمين الفعلي في الشيت لتحديث عدّاد الموقع تلقائياً.
 */
function doGet() {
  try {
    const sheet = getOrCreateSheet_();
    const count = Math.max(0, sheet.getLastRow() - 1);
    return jsonResponse_({ ok: true, count: count });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

/**
 * POST endpoint: يستقبل بيانات الفورم + الإيصال (Base64)، يحفظه في Drive،
 * يضيف صفاً جديداً في Google Sheet، ويرسل إشعار Gmail فوري بالمرفق ورابط Drive.
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'Empty submission body' });
    }

    const data = JSON.parse(e.postData.contents);

    // Honeypot anti-spam check
    if (sanitize_(data._gotcha || data._honey, 50).length > 0) {
      return jsonResponse_({ ok: false, error: 'Spam rejected' });
    }

    const referenceId = sanitize_(data.Reference_ID, 40) || 'DIP-' + Date.now();
    const fullName = sanitize_(data.Full_Name, 120);
    const whatsapp = sanitize_(data.WhatsApp_Number, 25);
    const email = sanitize_(data.email, 160);
    const city = sanitize_(data.Governorate_City, 80);
    const level = sanitize_(data.Current_Level, 100);
    const goal = sanitize_(data.Post_Diploma_Goal, 100);
    const interviewTime = sanitize_(data.Preferred_Interview_Time, 80);
    const source = sanitize_(data.Discovery_Source, 80);
    const motivation = sanitize_(data.Motivation, 1200);
    const paymentStatus = sanitize_(data.Payment_Status, 180);
    const submittedLang = sanitize_(data.Submitted_Language, 30);

    if (!fullName || !whatsapp || !email) {
      return jsonResponse_({ ok: false, error: 'Missing required applicant fields' });
    }

    // 1. Save receipt file to Google Drive (if attached)
    let fileUrl = '';
    let receiptBlob = null;

    if (data.receiptBase64) {
      const allowedMimes = ['image/jpeg', 'image/png', 'application/pdf'];
      const mimeType = allowedMimes.indexOf(data.receiptMimeType) !== -1
        ? data.receiptMimeType
        : 'image/jpeg';
      const safeFileName =
        sanitize_(data.receiptFileName, 100).replace(/[^A-Za-z0-9._-]/g, '') ||
        'receipt-' + referenceId + '.jpg';

      const bytes = Utilities.base64Decode(String(data.receiptBase64));
      if (bytes.length > CONFIG.MAX_RECEIPT_BYTES) {
        return jsonResponse_({ ok: false, error: 'Receipt file exceeds 5 MB limit' });
      }

      receiptBlob = Utilities.newBlob(bytes, mimeType, safeFileName);
      const folder = getOrCreateReceiptsFolder_();
      const driveFile = folder.createFile(receiptBlob);
      // الملف محفوظ بشكل خاص داخل Google Drive الخاص بك فقط لضمان خصوصية إيصالات المتقدمين
      fileUrl = driveFile.getUrl();
    }

    // 2. Append clean row to Google Sheet
    const sheet = getOrCreateSheet_();
    const cairoNow = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm:ss');

    sheet.appendRow([
      cairoNow,
      referenceId,
      fullName,
      "'" + whatsapp, // يحافظ على الصفر في بداية الرقم المصري (010...)
      email,
      city,
      level,
      goal,
      interviewTime,
      source,
      motivation,
      paymentStatus,
      fileUrl || 'بدون إيصال',
      submittedLang,
    ]);

    const totalCount = Math.max(0, sheet.getLastRow() - 1);

    // 3. Send instant Gmail notification with clickable Drive button + attached receipt Blob
    const subject = 'تقديم جديد للدبلومة — ' + fullName + ' (' + referenceId + ')';
    const waDigits = whatsapp.replace(/^0/, '20');
    const waReplyLink =
      'https://wa.me/' +
      waDigits +
      '?text=' +
      encodeURIComponent(
        'أهلاً ' + fullName + '، تم استلام طلبك للدبلومة (' + referenceId + ') وبنتواصل معاك لتحديد موعد المقابلة مع إسلام سعيد.'
      );

    const htmlBody =
      '<div dir="rtl" style="font-family:Arial,sans-serif;background:#111214;color:#F5F5F7;padding:24px;border-radius:12px;max-width:640px;">' +
      '<h2 style="margin:0 0 8px;color:#FF3B9A;">تقديم جديد — دبلومة تسويق السوشيال ميديا (75% عملية)</h2>' +
      '<p style="margin:0 0 18px;color:#9CA3AF;font-size:13px;">الرقم المرجعي: <strong style="color:#fff;">' +
      escapeHtml_(referenceId) +
      '</strong> · التوقيت: ' +
      escapeHtml_(cairoNow) +
      '</p>' +
      '<table style="width:100%;border-collapse:collapse;background:#18191C;border-radius:8px;overflow:hidden;font-size:14px;">' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;border-bottom:1px solid #2A2C32;">الاسم الكامل</td><td style="padding:10px 14px;color:#fff;font-weight:bold;border-bottom:1px solid #2A2C32;">' + escapeHtml_(fullName) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;border-bottom:1px solid #2A2C32;">رقم الواتساب</td><td style="padding:10px 14px;color:#fff;font-weight:bold;border-bottom:1px solid #2A2C32;">' + escapeHtml_(whatsapp) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;border-bottom:1px solid #2A2C32;">البريد الإلكتروني</td><td style="padding:10px 14px;color:#fff;border-bottom:1px solid #2A2C32;">' + escapeHtml_(email) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;border-bottom:1px solid #2A2C32;">المحافظة / المدينة</td><td style="padding:10px 14px;color:#fff;border-bottom:1px solid #2A2C32;">' + escapeHtml_(city) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;border-bottom:1px solid #2A2C32;">المستوى الحالي</td><td style="padding:10px 14px;color:#fff;border-bottom:1px solid #2A2C32;">' + escapeHtml_(level) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;border-bottom:1px solid #2A2C32;">الهدف بعد الدبلومة</td><td style="padding:10px 14px;color:#fff;border-bottom:1px solid #2A2C32;">' + escapeHtml_(goal) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;border-bottom:1px solid #2A2C32;">وقت المقابلة المفضل</td><td style="padding:10px 14px;color:#fff;border-bottom:1px solid #2A2C32;">' + escapeHtml_(interviewTime) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;border-bottom:1px solid #2A2C32;">مصدر المعرفة</td><td style="padding:10px 14px;color:#fff;border-bottom:1px solid #2A2C32;">' + escapeHtml_(source) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;border-bottom:1px solid #2A2C32;">حالة جدية الحجز</td><td style="padding:10px 14px;color:#FF9E1B;font-weight:bold;border-bottom:1px solid #2A2C32;">' + escapeHtml_(paymentStatus) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#9CA3AF;">سبب التقديم</td><td style="padding:10px 14px;color:#E5E7EB;line-height:1.6;">' + escapeHtml_(motivation) + '</td></tr>' +
      '</table>' +
      '<div style="margin-top:20px;">' +
      (fileUrl
        ? '<a href="' +
          fileUrl +
          '" style="display:inline-block;background:#F20089;color:#fff;text-decoration:none;padding:12px 18px;border-radius:8px;font-weight:bold;margin-left:10px;">فتح الإيصال على Google Drive</a>'
        : '') +
      '<a href="' +
      waReplyLink +
      '" style="display:inline-block;background:#25D366;color:#111;text-decoration:none;padding:12px 18px;border-radius:8px;font-weight:bold;">تواصل مع المتقدم على واتساب</a>' +
      '</div>' +
      '</div>';

    const emailOptions = {
      to: CONFIG.NOTIFY_EMAIL,
      subject: subject,
      replyTo: email,
      htmlBody: htmlBody,
    };

    if (receiptBlob) {
      emailOptions.attachments = [receiptBlob];
    }

    MailApp.sendEmail(emailOptions);

    return jsonResponse_({
      ok: true,
      referenceId: referenceId,
      fileUrl: fileUrl,
      count: totalCount,
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}
