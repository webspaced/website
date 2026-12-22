/**
 * WebSpaced Website Inquiry & Newsletter Handler (Google Sheets + Gmail)
 *
 * Setup (run inside Google Sheets -> Extensions -> Apps Script):
 * 1. Paste this entire file into Code.gs and save.
 * 2. Go to Project Settings (gear icon) -> Script Properties -> add:
 *      - WEBHOOK_SECRET : a long random string (must match GOOGLE_SCRIPT_SECRET in .env.local / Vercel)
 *      - OWNER_EMAIL    : webspaced.work@gmail.com  (optional; defaults to webspaced.work@gmail.com)
 *      - SHEET_ID       : (optional if bound to a Google Sheet; otherwise paste the Sheet ID from its URL)
 * 3. Select `testSetup` in the toolbar and click Run once to grant Sheets + Gmail permissions
 *    and create the formatted tabs (`Enquiries` and `Newsletter`).
 * 4. Click Deploy -> New deployment -> Select type: Web app
 *      - Description: WebSpaced contact webhook
 *      - Execute as : Me (webspaced.work@gmail.com)
 *      - Who has access: Anyone
 *    Copy the Web App URL (starts with https://script.google.com/macros/s/...)
 *    and paste it into GOOGLE_SCRIPT_URL in .env.local and Vercel Environment Variables.
 *
 * Tip: Whenever you edit this script later, click Deploy -> Manage deployments -> Edit -> New version.
 */

const DEFAULT_OWNER_EMAIL = 'webspaced.work@gmail.com';
const ENQUIRIES_SHEET = 'Enquiries';
const NEWSLETTER_SHEET = 'Newsletter';
const TIMEZONE = 'Asia/Kolkata';

const ENQUIRY_HEADERS = [
  'Timestamp (IST)',
  'Status',
  'Name',
  'Email',
  'Phone',
  'Company',
  'Service',
  'Engagement Model',
  'Budget Range',
  'Project Details',
  'Source',
];

const NEWSLETTER_HEADERS = ['Timestamp (IST)', 'Status', 'Email', 'Source'];

function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  return {
    secret: props.getProperty('WEBHOOK_SECRET') || '',
    ownerEmail: props.getProperty('OWNER_EMAIL') || DEFAULT_OWNER_EMAIL,
    sheetId: props.getProperty('SHEET_ID') || '',
  };
}

function getSpreadsheet_(sheetId) {
  if (sheetId) return SpreadsheetApp.openById(sheetId);
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error('No active spreadsheet. Bind this script to a Google Sheet or set SHEET_ID.');
  }
  return active;
}

function getOrCreateSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#0b1220');
    headerRange.setFontColor('#77f6dd');
    sheet.setFrozenRows(1);
    if (name === ENQUIRIES_SHEET) {
      sheet.setColumnWidth(1, 175);
      sheet.setColumnWidth(2, 100);
      sheet.setColumnWidth(3, 180);
      sheet.setColumnWidth(4, 240);
      sheet.setColumnWidth(5, 160);
      sheet.setColumnWidth(6, 170);
      sheet.setColumnWidth(7, 170);
      sheet.setColumnWidth(8, 170);
      sheet.setColumnWidth(9, 150);
      sheet.setColumnWidth(10, 380);
      sheet.setColumnWidth(11, 100);
    } else {
      sheet.setColumnWidth(1, 175);
      sheet.setColumnWidth(2, 110);
      sheet.setColumnWidth(3, 280);
      sheet.setColumnWidth(4, 100);
    }
  }
  return sheet;
}

function safeEqual_(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (!sa || !sb || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

/** Prevent Google Sheets formula injection (and keep leading '+' phone numbers intact). */
function safeCell_(value) {
  const str = String(value == null ? '' : value).trim();
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str)) return "'" + str;
  return str;
}

function escapeHtml_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTimestamp_(iso) {
  const date = iso ? new Date(iso) : new Date();
  const valid = isNaN(date.getTime()) ? new Date() : date;
  return Utilities.formatDate(valid, TIMEZONE, 'dd MMM yyyy, hh:mm:ss a');
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function isValidEmail_(email) {
  return typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sendEnquiryEmails_(ownerEmail, data, timestamp) {
  const ownerSubject = '[WebSpaced Enquiry] ' + data.service + ' — ' + data.name;
  const rows = [
    ['Received', timestamp + ' IST'],
    ['Name', data.name],
    ['Email', data.email],
    ['Phone', data.phone || '—'],
    ['Company', data.company || '—'],
    ['Service', data.service],
    ['Engagement Model', data.engagement],
    ['Budget Range', data.budget],
  ];

  const plainBody =
    'New project enquiry received on WebSpaced:\n\n' +
    rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') +
    '\n\nProject Details:\n' +
    data.details +
    '\n\nReply directly to this email to reach ' + data.name + ' (' + data.email + ').';

  const htmlRows = rows
    .map(function (r) {
      return (
        '<tr>' +
        '<td style="padding:8px 12px;font-weight:600;color:#475569;border-bottom:1px solid #e2e8f0;white-space:nowrap;">' +
        escapeHtml_(r[0]) +
        '</td>' +
        '<td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;">' +
        escapeHtml_(r[1]) +
        '</td>' +
        '</tr>'
      );
    })
    .join('');

  const htmlBody =
    '<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f172a;">' +
    '<div style="background:#0b1220;color:#77f6dd;padding:18px 22px;border-radius:8px 8px 0 0;">' +
    '<h2 style="margin:0;font-size:18px;">New WebSpaced Project Enquiry</h2>' +
    '</div>' +
    '<div style="border:1px solid #e2e8f0;border-top:none;padding:20px;border-radius:0 0 8px 8px;">' +
    '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
    htmlRows +
    '</table>' +
    '<h3 style="margin:20px 0 8px;font-size:14px;color:#475569;">Project Details</h3>' +
    '<div style="background:#f8fafc;padding:14px;border-radius:6px;white-space:pre-wrap;font-size:14px;line-height:1.5;">' +
    escapeHtml_(data.details) +
    '</div>' +
    '<p style="margin:18px 0 0;font-size:12px;color:#64748b;">Hit Reply to respond directly to ' +
    escapeHtml_(data.email) +
    '. This enquiry is also saved in your WebSpaced Google Sheet.</p>' +
    '</div></div>';

  MailApp.sendEmail({
    to: ownerEmail,
    replyTo: data.email,
    subject: ownerSubject,
    body: plainBody,
    htmlBody: htmlBody,
    name: 'WebSpaced Website',
  });

  // Confirmation receipt to the visitor (no internal details or full form dump)
  const receiptSubject = 'Thanks for contacting WebSpaced';
  const receiptPlain =
    'Hi ' + data.name + ',\n\n' +
    'Thank you for reaching out to WebSpaced regarding ' + data.service + '. ' +
    'Our team has received your enquiry and will review it and reply shortly.\n\n' +
    'Need to reach us faster?\n' +
    'Email: webspaced.work@gmail.com\n' +
    'Phone: +91 98435 82000 / +91 63826 26476\n\n' +
    'Warm regards,\n' +
    'Team WebSpaced';

  const receiptHtml =
    '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;line-height:1.6;">' +
    '<h2 style="color:#0b1220;margin-bottom:12px;">Thanks for contacting WebSpaced</h2>' +
    '<p>Hi ' + escapeHtml_(data.name) + ',</p>' +
    '<p>Thank you for reaching out about <strong>' + escapeHtml_(data.service) + '</strong>. ' +
    'Our team has received your enquiry and will get back to you shortly.</p>' +
    '<p style="margin-top:20px;font-size:14px;color:#475569;">' +
    'Need to reach us sooner?<br/>' +
    'Email: <a href="mailto:webspaced.work@gmail.com">webspaced.work@gmail.com</a><br/>' +
    'Phone: <a href="tel:+919843582000">+91 98435 82000</a> / <a href="tel:+916382626476">+91 63826 26476</a>' +
    '</p>' +
    '<p style="margin-top:24px;">Warm regards,<br/><strong>Team WebSpaced</strong></p>' +
    '</div>';

  MailApp.sendEmail({
    to: data.email,
    replyTo: ownerEmail,
    subject: receiptSubject,
    body: receiptPlain,
    htmlBody: receiptHtml,
    name: 'WebSpaced',
  });
}

function sendNewsletterEmails_(ownerEmail, email, timestamp) {
  MailApp.sendEmail({
    to: ownerEmail,
    replyTo: email,
    subject: '[WebSpaced Newsletter] New subscriber',
    body:
      'New newsletter signup on WebSpaced:\n\n' +
      'Received: ' + timestamp + ' IST\n' +
      'Email: ' + email + '\n\n' +
      'Saved in the Newsletter tab of your Google Sheet.',
    name: 'WebSpaced Website',
  });

  MailApp.sendEmail({
    to: email,
    replyTo: ownerEmail,
    subject: 'You are subscribed to WebSpaced updates',
    body:
      'Thanks for joining the WebSpaced newsletter.\n\n' +
      'If you did not request this or want to unsubscribe at any time, simply reply to this email.\n\n' +
      '— Team WebSpaced',
    name: 'WebSpaced',
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const config = getConfig_();
    if (!config.secret) {
      return jsonOut_({ ok: false, error: 'Missing WEBHOOK_SECRET script property' });
    }
    if (!e || !e.postData || !e.postData.contents) {
      return jsonOut_({ ok: false, error: 'Empty payload' });
    }
    const payload = JSON.parse(e.postData.contents);
    if (!safeEqual_(payload.secret, config.secret)) {
      return jsonOut_({ ok: false, error: 'Unauthorized' });
    }

    const email = String(payload.email || '').trim();
    if (!isValidEmail_(email)) {
      return jsonOut_({ ok: false, error: 'Invalid email' });
    }

    const timestamp = formatTimestamp_(payload.submittedAt);
    const kind = payload.kind === 'newsletter' ? 'newsletter' : 'enquiry';
    const shouldSendEmail = payload.sendEmail !== false;
    const source = String(payload.source || 'website').slice(0, 60);

    lock.waitLock(10000);
    const ss = getSpreadsheet_(config.sheetId);

    if (kind === 'newsletter') {
      const sheet = getOrCreateSheet_(ss, NEWSLETTER_SHEET, NEWSLETTER_HEADERS);
      sheet.appendRow([timestamp, 'Subscribed', safeCell_(email), safeCell_(source)]);
    } else {
      const name = String(payload.name || '').trim().slice(0, 120);
      const phone = String(payload.phone || '').trim().slice(0, 30);
      const company = String(payload.company || '').trim().slice(0, 120);
      const service = String(payload.service || '').trim().slice(0, 120);
      const engagement = String(payload.engagement || '').trim().slice(0, 120);
      const budget = String(payload.budget || '').trim().slice(0, 120);
      const details = String(payload.details || '').trim().slice(0, 4000);

      if (!name || !service || !details) {
        lock.releaseLock();
        return jsonOut_({ ok: false, error: 'Missing required enquiry fields' });
      }

      const sheet = getOrCreateSheet_(ss, ENQUIRIES_SHEET, ENQUIRY_HEADERS);
      sheet.appendRow([
        timestamp,
        'New',
        safeCell_(name),
        safeCell_(email),
        safeCell_(phone),
        safeCell_(company),
        safeCell_(service),
        safeCell_(engagement),
        safeCell_(budget),
        safeCell_(details),
        safeCell_(source),
      ]);
    }

    lock.releaseLock();

    if (shouldSendEmail) {
      if (kind === 'newsletter') {
        sendNewsletterEmails_(config.ownerEmail, email, timestamp);
      } else {
        sendEnquiryEmails_(
          config.ownerEmail,
          {
            name: String(payload.name || '').trim().slice(0, 120),
            email: email,
            phone: String(payload.phone || '').trim().slice(0, 30),
            company: String(payload.company || '').trim().slice(0, 120),
            service: String(payload.service || '').trim().slice(0, 120),
            engagement: String(payload.engagement || '').trim().slice(0, 120),
            budget: String(payload.budget || '').trim().slice(0, 120),
            details: String(payload.details || '').trim().slice(0, 4000),
          },
          timestamp
        );
      }
    }

    return jsonOut_({ ok: true });
  } catch (err) {
    if (lock.hasLock()) lock.releaseLock();
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/** Optional health check in browser after deploying */
function doGet() {
  return jsonOut_({ ok: true, service: 'WebSpaced Contact Webhook' });
}

/**
 * Run this once manually inside the Apps Script editor:
 * - Authorizes Google Sheets & Gmail permissions
 * - Creates the Enquiries and Newsletter tabs with headers
 * - Sends a quick test notification to OWNER_EMAIL
 */
function testSetup() {
  const config = getConfig_();
  const ss = getSpreadsheet_(config.sheetId);
  getOrCreateSheet_(ss, ENQUIRIES_SHEET, ENQUIRY_HEADERS);
  getOrCreateSheet_(ss, NEWSLETTER_SHEET, NEWSLETTER_HEADERS);

  MailApp.sendEmail({
    to: config.ownerEmail,
    subject: '[WebSpaced Setup] Google Sheets + Gmail webhook connected',
    body:
      'Your WebSpaced Apps Script setup is ready!\n\n' +
      'Tabs created/verified: ' + ENQUIRIES_SHEET + ', ' + NEWSLETTER_SHEET + '\n' +
      'WEBHOOK_SECRET configured: ' + (config.secret ? 'Yes' : 'NO — please add WEBHOOK_SECRET in Script Properties') + '\n\n' +
      'Next step: Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).',
    name: 'WebSpaced Setup',
  });
}
