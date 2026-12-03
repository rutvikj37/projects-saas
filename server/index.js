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
      <h2>New ₹11 Project Consultation Booking Paid</h2>
      <p><strong>Inquiry ID:</strong> ${escapeHtml(record.inquiry_id)}<br/>
      <strong>Payment ID:</strong> ${escapeHtml(record.payment_id)}</p>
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
    records[inquiryId].paid_at = new Date().toISOString();
    updatedRecord = records[inquiryId];
    writeBookings(records);
  }

  if (updatedRecord) {
    notifyBookingPaid(updatedRecord);
  }

  return sendJson(res, 200, {
    ok: true,
    verified: true,
    inquiry_id: inquiryId,
    order_id: orderId,
    payment_id: paymentId
  });
}

function handleAdminBookings(req, res, searchParams) {
  const adminKey = process.env.ADMIN_API_KEY || '';
  if (!adminKey) {
    return sendJson(res, 503, { ok: false, error: 'ADMIN_API_KEY is not configured in .env.' });
  }
  const provided = String(req.headers['x-admin-key'] || searchParams.get('key') || '');
  const a = Buffer.from(adminKey, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return sendJson(res, 401, { ok: false, error: 'Unauthorized.' });
  }

  const list = Object.values(readBookings()).sort((x, y) =>
    String(y.created_at || '').localeCompare(String(x.created_at || ''))
  );

  if (searchParams.get('format') === 'csv') {
    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'inquiry_id',
      'status',
      'name',
      'phone',
      'course',
      'project',
      'budget',
      'selected_package',
      'payment_id',
      'utm_source',
      'utm_campaign',
      'created_at',
      'paid_at'
    ];
    const rows = [headers.join(',')].concat(
      list.map((r) =>
        [
          r.inquiry_id,
          r.status,
          r.name,
          r.phone,
          r.course,
          r.project,
          r.budget,
          r.selected_package,
          r.payment_id,
          r.tracking?.utm_source,
          r.tracking?.utm_campaign,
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

  const paidCount = list.filter((r) => r.status === 'paid').length;
  return sendJson(res, 200, {
    ok: true,
    summary: { total: list.length, paid: paidCount, pending: list.length - paidCount },
    bookings: list
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
  const urlPath = parsedUrl.pathname;

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, { ok: true, service: 'projects-saas-api' });
  }
  if (req.method === 'POST' && urlPath === '/api/create-order') {
    return handleCreateOrder(req, res);
  }
  if (req.method === 'POST' && urlPath === '/api/verify-payment') {
    return handleVerifyPayment(req, res);
  }
  if (req.method === 'GET' && urlPath === '/api/admin/bookings') {
    return handleAdminBookings(req, res, parsedUrl.searchParams);
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Projects SaaS API listening on http://127.0.0.1:${PORT}`);
});
