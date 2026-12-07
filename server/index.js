import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

const BOOKING_FEE_PAISE = 1100; // ₹11.00 INR (server-enforced)
const BOOKING_CURRENCY = 'INR';

function loadEnv() {
  const candidates = [path.join(ROOT_DIR, '.env'), path.join(__dirname, '.env')];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

loadEnv();

const PORT = Number(process.env.PORT || 4030);

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  if (!keyId || !keySecret || keyId.includes('YOUR_KEY') || keySecret.includes('YOUR_SECRET')) {
    return null;
  }
  return { keyId, keySecret };
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function readBookings() {
  try {
    if (!fs.existsSync(BOOKINGS_FILE)) return {};
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeBookings(records) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(records, null, 2));
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function notifyBookingPaid(record) {
  const digits = String(record.phone || '').replace(/\D+/g, '');
  const waNum = digits.length === 10 ? `91${digits}` : digits;
  const waLink = waNum ? `https://wa.me/${waNum}` : '';

  // Optional Resend email alert
  const resendKey = process.env.RESEND_API_KEY || '';
  const alertTo = process.env.BOOKING_ALERT_EMAIL || 'support@techxsolutions.io';
  const alertFrom = process.env.RESEND_FROM || 'Techxsolutions Bookings <onboarding@resend.dev>';

  if (resendKey && alertTo) {
    const utmSummary = record.tracking?.utm_campaign || record.tracking?.utm_source || 'Direct';
    const html = `
      <h2>${record.status === 'free' ? 'New FREE Project Consultation Request' : 'New ₹11 Project Consultation Booking Paid'}</h2>
      <p><strong>Inquiry ID:</strong> ${escapeHtml(record.inquiry_id)}<br/>
      <strong>Payment ID:</strong> ${escapeHtml(record.payment_id || 'Free consultation')}</p>
      <table cellpadding="6" cellspacing="0" border="1" style="border-collapse:collapse;font-family:sans-serif">
        <tr><td><b>Student Name</b></td><td>${escapeHtml(record.name)}</td></tr>
        <tr><td><b>WhatsApp / Mobile</b></td><td>${escapeHtml(record.phone)} ${waLink ? `(<a href="${waLink}">Open WhatsApp</a>)` : ''}</td></tr>
        <tr><td><b>Course</b></td><td>${escapeHtml(record.course)}</td></tr>
        <tr><td><b>Project</b></td><td>${escapeHtml(record.project)}</td></tr>
        <tr><td><b>Budget</b></td><td>${escapeHtml(record.budget)}</td></tr>
        <tr><td><b>Package</b></td><td>${escapeHtml(record.selected_package || 'Not specified')}</td></tr>
        <tr><td><b>Source / UTM</b></td><td>${escapeHtml(utmSummary)}</td></tr>
      </table>
    `;
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: alertFrom,
        to: [alertTo],
        subject: `New ₹11 Consultation: ${record.name} (${record.course})`,
        html
      })
    }).catch((err) => console.error('Resend alert error:', err.message));
  }

  // Optional webhook notification (n8n / Zapier / Slack / WhatsApp bot)
  const webhookUrl = process.env.BOOKING_WEBHOOK_URL || '';
  if (webhookUrl) {
    fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'consultation.paid', booking: record, whatsapp_url: waLink })
    }).catch((err) => console.error('Webhook alert error:', err.message));
  }
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value).trim().toLowerCase()).digest('hex');
}

function clientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || String(req.headers['x-real-ip'] || '') || req.socket?.remoteAddress || '';
}

/**
 * Meta Conversions API (server-side events). Optional: set META_PIXEL_ID and META_CAPI_TOKEN in .env.
 * event_id matches the browser Pixel eventID so Meta de-duplicates the two.
 */
function sendMetaEvent(eventName, record, { eventId, ip, userAgent, sourceUrl, customData } = {}) {
  const pixelId = process.env.META_PIXEL_ID || '';
  const token = process.env.META_CAPI_TOKEN || '';
  if (!pixelId || !token || !record) return;

  const digits = String(record.phone || '').replace(/\D+/g, '');
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const firstName = String(record.name || '').trim().split(/\s+/)[0] || '';
  const userData = {
    ph: phone ? [sha256(phone)] : undefined,
    fn: firstName ? [sha256(firstName)] : undefined,
    country: [sha256('in')],
    external_id: [sha256(record.inquiry_id)],
    client_ip_address: ip || undefined,
    client_user_agent: userAgent || undefined,
    fbc: record.tracking?.fbc || undefined,
    fbp: record.tracking?.fbp || undefined
  };

  const payload = {
    data: [
      {
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        action_source: 'website',
        event_source_url: sourceUrl || undefined,
        user_data: userData,
        custom_data: customData || undefined
      }
    ]
  };
  if (process.env.META_TEST_EVENT_CODE) payload.test_event_code = process.env.META_TEST_EVENT_CODE;

  fetch(`https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(async (r) => {
      if (!r.ok) console.error('Meta CAPI error:', r.status, await r.text().catch(() => ''));
    })
    .catch((err) => console.error('Meta CAPI error:', err.message));
}

async function handleCreateOrder(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const course = String(body.course || '').trim();
  const budget = String(body.budget || '').trim() || 'Not Decided Yet';
  const project = String(body.project || '').trim() || 'Not sure yet – help me choose';
  const selectedPackage = String(body.selected_package || '').trim();
  const tracking = body.tracking && typeof body.tracking === 'object' ? body.tracking : {};
  const digits = phone.replace(/\D+/g, '');

  if (name.length < 2) {
    return sendJson(res, 422, { ok: false, error: 'Full name is required (min 2 characters).' });
  }
  if (!(digits.length === 10 || (digits.length === 12 && digits.startsWith('91')))) {
    return sendJson(res, 422, { ok: false, error: 'Please enter a valid 10-digit mobile / WhatsApp number.' });
  }
  if (!course) {
    return sendJson(res, 422, { ok: false, error: 'Please select your course.' });
  }

  const creds = getRazorpayCredentials();
  if (!creds) {
    return sendJson(res, 503, {
      ok: false,
      error: 'Razorpay keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.'
    });
  }

  const inquiryId = 'FYP-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const auth = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');

  const orderResp = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      amount: BOOKING_FEE_PAISE,
      currency: BOOKING_CURRENCY,
      receipt: inquiryId,
      notes: {
        inquiry_id: inquiryId,
        name: name.slice(0, 80),
        phone,
        course,
        budget,
        project: project.slice(0, 120),
        package: selectedPackage.slice(0, 80),
        utm_campaign: String(tracking.utm_campaign || '').slice(0, 80)
      }
    })
  });

  const orderData = await orderResp.json().catch(() => ({}));
  if (!orderResp.ok || !orderData.id) {
    return sendJson(res, 502, {
      ok: false,
      error: orderData?.error?.description || 'Failed to create Razorpay order.'
    });
  }

  const records = readBookings();
  records[inquiryId] = {
    inquiry_id: inquiryId,
    order_id: orderData.id,
    payment_id: null,
    amount_paise: BOOKING_FEE_PAISE,
    currency: BOOKING_CURRENCY,
    status: 'created',
    name,
    phone,
    course,
    budget,
    project,
    selected_package: selectedPackage,
    tracking: {
      utm_source: String(tracking.utm_source || ''),
      utm_medium: String(tracking.utm_medium || ''),
      utm_campaign: String(tracking.utm_campaign || ''),
      utm_content: String(tracking.utm_content || ''),
      fbclid: String(tracking.fbclid || ''),
      fbc: String(tracking.fbc || '').slice(0, 200),
      fbp: String(tracking.fbp || '').slice(0, 200),
      landing_page: String(tracking.landing_page || '').slice(0, 40),
      variant: String(tracking.variant || '').slice(0, 40),
      referrer: String(tracking.referrer || '')
    },
    created_at: new Date().toISOString(),
    paid_at: null
  };
  writeBookings(records);

  return sendJson(res, 200, {
    ok: true,
    key_id: creds.keyId,
    order_id: orderData.id,
    amount: BOOKING_FEE_PAISE,
    currency: BOOKING_CURRENCY,
    inquiry_id: inquiryId
  });
}

async function handleVerifyPayment(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  const inquiryId = String(body.inquiry_id || '').trim();
  const orderId = String(body.razorpay_order_id || '').trim();
  const paymentId = String(body.razorpay_payment_id || '').trim();
  const signature = String(body.razorpay_signature || '').trim();
  const userAgent = String(body.user_agent || req.headers['user-agent'] || '').slice(0, 400);
  const sourceUrl = String(body.event_source_url || '').slice(0, 500);

  if (!inquiryId || !orderId || !paymentId || !signature) {
    return sendJson(res, 422, { ok: false, error: 'Missing Razorpay verification fields.' });
  }

  const creds = getRazorpayCredentials();
  if (!creds) {
    return sendJson(res, 503, { ok: false, error: 'Razorpay credentials not configured on server.' });
  }

  const expected = crypto.createHmac('sha256', creds.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return sendJson(res, 400, { ok: false, error: 'Invalid payment signature. Verification failed.' });
  }

  const records = readBookings();
  let updatedRecord = null;
  if (records[inquiryId]) {
    if (records[inquiryId].order_id !== orderId) {
      return sendJson(res, 400, { ok: false, error: 'Order ID mismatch for this inquiry.' });
    }
    records[inquiryId].status = 'paid';
    records[inquiryId].payment_id = paymentId;
    const alreadyPaid = records[inquiryId].status === 'paid' && records[inquiryId].payment_id === paymentId;
    records[inquiryId].status = 'paid';
    records[inquiryId].payment_id = paymentId;
    records[inquiryId].paid_at = records[inquiryId].paid_at || new Date().toISOString();
    records[inquiryId].client = { ip: clientIp(req), user_agent: userAgent, source_url: sourceUrl };
    updatedRecord = alreadyPaid ? null : records[inquiryId];
    writeBookings(records);
  }

  if (updatedRecord) {
    notifyBookingPaid(updatedRecord);
    sendMetaEvent('Purchase', updatedRecord, {
      eventId: inquiryId,
      ip: clientIp(req),
      userAgent,
      sourceUrl,
      customData: { value: updatedRecord.amount_paise / 100, currency: BOOKING_CURRENCY, content_name: 'Consultation', content_category: updatedRecord.course }
    });
  }

  return sendJson(res, 200, {
    ok: true,
    verified: true,
    inquiry_id: inquiryId,
    order_id: orderId,
    payment_id: paymentId
  });
}

/** Landing page reports when a student closes Razorpay or a payment attempt fails (shown in the admin panel). */
async function handlePaymentEvent(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }
  const inquiryId = String(body.inquiry_id || '').trim();
  const orderId = String(body.order_id || '').trim();
  const event = String(body.event || '');
  if (!['dismissed', 'failed'].includes(event)) return sendJson(res, 422, { ok: false, error: 'Invalid event.' });

  const records = readBookings();
  const record = records[inquiryId];
  // order_id must match: only the browser that created the order knows it
  if (!record || !orderId || record.order_id !== orderId) return sendJson(res, 404, { ok: false, error: 'Not found.' });
  if (record.status === 'paid') return sendJson(res, 200, { ok: true });

  record.payment_attempts = (record.payment_attempts || 0) + 1;
  record.last_payment_event = {
    event,
    reason: String(body.reason || '').slice(0, 200),
    at: new Date().toISOString()
  };
  writeBookings(records);
  return sendJson(res, 200, { ok: true });
}

const freeLeadHits = new Map(); // ip -> [timestamps], simple spam guard

/** Free consultation request: saves the lead (status "free"), alerts the team and sends a Meta Lead event. */
async function handleFreeConsultation(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  const ip = clientIp(req);
  const now = Date.now();
  const hits = (freeLeadHits.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  if (hits.length >= 10) {
    return sendJson(res, 429, { ok: false, error: 'Too many requests. Please WhatsApp us instead.' });
  }

  const name = String(body.name || '').trim().slice(0, 80);
  const phone = String(body.phone || '').trim().slice(0, 20);
  const course = String(body.course || '').trim().slice(0, 60);
  const budget = String(body.budget || '').trim().slice(0, 60) || 'Not Decided Yet';
  const project = String(body.project || '').trim().slice(0, 160) || 'Not sure yet – help me choose';
  const selectedPackage = String(body.selected_package || '').trim().slice(0, 300);
  const tracking = body.tracking && typeof body.tracking === 'object' ? body.tracking : {};
  const userAgent = String(body.user_agent || req.headers['user-agent'] || '').slice(0, 400);
  const sourceUrl = String(body.event_source_url || '').slice(0, 500);
  const digits = phone.replace(/\D+/g, '');

  if (name.length < 2) return sendJson(res, 422, { ok: false, error: 'Full name is required (min 2 characters).' });
  if (!(digits.length === 10 || (digits.length === 12 && digits.startsWith('91')))) {
    return sendJson(res, 422, { ok: false, error: 'Please enter a valid 10-digit mobile / WhatsApp number.' });
  }
  if (!course) return sendJson(res, 422, { ok: false, error: 'Please select your course.' });

  hits.push(now);
  freeLeadHits.set(ip, hits);

  const records = readBookings();
  // Same number again within 24h: update that lead instead of creating a duplicate
  const last10 = digits.slice(-10);
  const existing = Object.values(records).find(
    (r) => r.status === 'free' && String(r.phone || '').replace(/\D+/g, '').slice(-10) === last10 && now - new Date(r.created_at).getTime() < 86400000
  );
  const inquiryId = existing ? existing.inquiry_id : 'FYP-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const record = {
    ...(existing || {}),
    inquiry_id: inquiryId,
    order_id: null,
    payment_id: null,
    amount_paise: 0,
    currency: BOOKING_CURRENCY,
    status: 'free',
    name,
    phone,
    course,
    budget,
    project,
    selected_package: selectedPackage,
    tracking: {
      utm_source: String(tracking.utm_source || '').slice(0, 120),
      utm_medium: String(tracking.utm_medium || '').slice(0, 120),
      utm_campaign: String(tracking.utm_campaign || '').slice(0, 120),
      utm_content: String(tracking.utm_content || '').slice(0, 120),
      fbclid: String(tracking.fbclid || '').slice(0, 300),
      fbc: String(tracking.fbc || '').slice(0, 200),
      fbp: String(tracking.fbp || '').slice(0, 200),
      landing_page: String(tracking.landing_page || '').slice(0, 40),
      variant: String(tracking.variant || '').slice(0, 40),
      referrer: String(tracking.referrer || '').slice(0, 300)
    },
    client: { ip, user_agent: userAgent, source_url: sourceUrl },
    created_at: existing?.created_at || new Date().toISOString(),
    paid_at: null,
    submissions: (existing?.submissions || 0) + 1
  };
  records[inquiryId] = record;
  writeBookings(records);
  statsCache.at = 0;

  if (!existing) {
    notifyBookingPaid(record);
    sendMetaEvent('Lead', record, {
      eventId: inquiryId,
      ip,
      userAgent,
      sourceUrl,
      customData: { content_name: 'Free Consultation', content_category: course }
    });
  }

  return sendJson(res, 200, { ok: true, inquiry_id: inquiryId });
}

let statsCache = { at: 0, data: null };

/** Real numbers for social proof on the landing page (cached 5 minutes). */
function handlePublicStats(req, res) {
  const now = Date.now();
  if (!statsCache.data || now - statsCache.at > 5 * 60 * 1000) {
    const weekAgo = now - 7 * 86400000;
    const paid = Object.values(readBookings()).filter((r) => r.status === 'paid' || r.status === 'free');
    statsCache = {
      at: now,
      data: {
        paid_last_7_days: paid.filter((r) => new Date(r.paid_at || r.created_at).getTime() >= weekAgo).length,
        paid_total: paid.length
      }
    };
  }
  return sendJson(res, 200, { ok: true, ...statsCache.data });
}

const LEAD_STATUSES = ['new', 'contacted', 'follow_up', 'converted', 'not_interested'];
const failedAdminLogins = new Map(); // ip -> { count, first }

const adminSessions = new Map(); // token -> expiresAt
const ADMIN_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours

function safeEqual(x, y) {
  // Hash first so lengths always match and timing doesn't leak length
  const a = crypto.createHash('sha256').update(String(x)).digest();
  const b = crypto.createHash('sha256').update(String(y)).digest();
  return crypto.timingSafeEqual(a, b);
}

function isLockedOut(ip) {
  const now = Date.now();
  const fails = failedAdminLogins.get(ip);
  if (fails && now - fails.first > 15 * 60 * 1000) {
    failedAdminLogins.delete(ip);
    return false;
  }
  return Boolean(fails && fails.count >= 10);
}

function recordFailedLogin(ip) {
  const entry = failedAdminLogins.get(ip) || { count: 0, first: Date.now() };
  entry.count += 1;
  failedAdminLogins.set(ip, entry);
}

async function handleAdminLogin(req, res) {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (!adminEmail || !adminPassword) {
    return sendJson(res, 503, { ok: false, error: 'ADMIN_EMAIL and ADMIN_PASSWORD are not set in .env.' });
  }
  const ip = clientIp(req);
  if (isLockedOut(ip)) {
    return sendJson(res, 429, { ok: false, error: 'Too many wrong attempts. Try again in 15 minutes.' });
  }
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const emailOk = safeEqual(email, adminEmail);
  const passOk = safeEqual(password, adminPassword);
  if (!emailOk || !passOk) {
    recordFailedLogin(ip);
    return sendJson(res, 401, { ok: false, error: 'Wrong email or password.' });
  }
  failedAdminLogins.delete(ip);
  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, Date.now() + ADMIN_SESSION_MS);
  return sendJson(res, 200, { ok: true, token, expires_in: ADMIN_SESSION_MS / 1000 });
}

function handleAdminLogout(req, res) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (token) adminSessions.delete(token);
  return sendJson(res, 200, { ok: true });
}

/** Accepts a login session token (Authorization: Bearer …) or the legacy ADMIN_API_KEY; otherwise sends 401. */
function requireAdmin(req, res, searchParams) {
  const now = Date.now();
  for (const [t, exp] of adminSessions) if (exp < now) adminSessions.delete(t);

  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (token && adminSessions.has(token)) return true;

  const adminKey = process.env.ADMIN_API_KEY || '';
  const provided = String(req.headers['x-admin-key'] || searchParams?.get('key') || '');
  if (adminKey && provided) {
    const ip = clientIp(req);
    if (isLockedOut(ip)) {
      sendJson(res, 429, { ok: false, error: 'Too many wrong attempts. Try again in 15 minutes.' });
      return false;
    }
    if (safeEqual(provided, adminKey)) return true;
    recordFailedLogin(ip);
  }
  sendJson(res, 401, { ok: false, error: 'Please log in again.' });
  return false;
}

async function handleAdminLeadUpdate(req, res) {
  if (!requireAdmin(req, res)) return;
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }
  const inquiryId = String(body.inquiry_id || '').trim();
  const records = readBookings();
  const record = records[inquiryId];
  if (!record) return sendJson(res, 404, { ok: false, error: 'Lead not found.' });

  if (body.lead_status !== undefined) {
    const status = String(body.lead_status);
    if (!LEAD_STATUSES.includes(status)) return sendJson(res, 422, { ok: false, error: 'Invalid lead status.' });
    record.lead_status = status;
  }
  const note = String(body.note || '').trim().slice(0, 1000);
  if (note) {
    record.notes = Array.isArray(record.notes) ? record.notes : [];
    record.notes.push({ text: note, at: new Date().toISOString() });
  }
  record.updated_at = new Date().toISOString();
  writeBookings(records);
  return sendJson(res, 200, { ok: true, booking: { ...record, lead_status: record.lead_status || 'new' } });
}

function handleAdminBookings(req, res, searchParams) {
  if (!requireAdmin(req, res, searchParams)) return;

  const list = Object.values(readBookings())
    .map((r) => ({ ...r, lead_status: r.lead_status || 'new' }))
    .sort((x, y) => String(y.created_at || '').localeCompare(String(x.created_at || '')));

  if (searchParams.get('format') === 'csv') {
    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'inquiry_id',
      'status',
      'lead_status',
      'name',
      'phone',
      'course',
      'project',
      'budget',
      'selected_package',
      'payment_id',
      'utm_source',
      'utm_campaign',
      'utm_content',
      'variant',
      'created_at',
      'paid_at'
    ];
    const rows = [headers.join(',')].concat(
      list.map((r) =>
        [
          r.inquiry_id,
          r.status,
          r.lead_status,
          r.name,
          r.phone,
          r.course,
          r.project,
          r.budget,
          r.selected_package,
          r.payment_id,
          r.tracking?.utm_source,
          r.tracking?.utm_campaign,
          r.tracking?.utm_content,
          r.tracking?.variant,
          r.created_at,
          r.paid_at
        ]
          .map(csvEsc)
          .join(',')
      )
    );
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="bookings.csv"',
      'Cache-Control': 'no-store'
    });
    return res.end(rows.join('\n'));
  }

  const isLead = (r) => r.status === 'paid' || r.status === 'free';
  const paidCount = list.filter(isLead).length;
  const byLeadStatus = Object.fromEntries(LEAD_STATUSES.map((st) => [st, list.filter((r) => isLead(r) && r.lead_status === st).length]));
  return sendJson(res, 200, {
    ok: true,
    summary: { total: list.length, paid: paidCount, pending: list.length - paidCount, by_lead_status: byLeadStatus },
    bookings: list
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
  const urlPath = parsedUrl.pathname;

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, { ok: true, service: 'projects-saas-api' });
  }
  if (req.method === 'POST' && urlPath === '/api/free-consultation') {
    return handleFreeConsultation(req, res);
  }
  if (req.method === 'POST' && urlPath === '/api/create-order') {
    return handleCreateOrder(req, res);
  }
  if (req.method === 'POST' && urlPath === '/api/verify-payment') {
    return handleVerifyPayment(req, res);
  }
  if (req.method === 'POST' && urlPath === '/api/payment-event') {
    return handlePaymentEvent(req, res);
  }
  if (req.method === 'GET' && urlPath === '/api/public-stats') {
    return handlePublicStats(req, res);
  }
  if (req.method === 'POST' && urlPath === '/api/admin/login') {
    return handleAdminLogin(req, res);
  }
  if (req.method === 'POST' && urlPath === '/api/admin/logout') {
    return handleAdminLogout(req, res);
  }
  if (req.method === 'POST' && urlPath === '/api/admin/lead-update') {
    return handleAdminLeadUpdate(req, res);
  }
  if (req.method === 'GET' && urlPath === '/api/admin/bookings') {
    return handleAdminBookings(req, res, parsedUrl.searchParams);
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Projects SaaS API listening on http://127.0.0.1:${PORT}`);
});
