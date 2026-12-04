import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config.js';
import { CATALOG_DATA } from '../data/catalogData.js';
import { pickVariant } from './variants.js';

const FEE = SITE_CONFIG.bookingFee.amountInr;
const BRAND = SITE_CONFIG.brandName;
const WA_DIGITS = (SITE_CONFIG.contact.whatsappNumber || '').replace(/\D/g, '');
const PAY_LABEL = `Pay ₹${FEE} & Book Consultation →`;
const PROOF = SITE_CONFIG.realProof || {};
const HERO_VIDEO = PROOF.heroVideo || '/assets/college-project-ad.mp4';
const HERO_POSTER = PROOF.heroPoster || '/assets/video-poster.jpg';
const LIVE_MIN = SITE_CONFIG.landing?.liveStatsMinToShow ?? 10;

/* ---------------- Tracking helpers ---------------- */

function readCookie(name) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : '';
}

function readTracking() {
  try {
    const sp = new URLSearchParams(window.location.search);
    const fbclid = sp.get('fbclid') || '';
    let fbc = readCookie('_fbc');
    if (!fbc && fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
    return {
      utm_source: sp.get('utm_source') || '',
      utm_medium: sp.get('utm_medium') || '',
      utm_campaign: sp.get('utm_campaign') || '',
      utm_content: sp.get('utm_content') || '',
      fbclid,
      fbc,
      fbp: readCookie('_fbp'),
      landing_page: 'lp',
      referrer: document.referrer || ''
    };
  } catch {
    return {};
  }
}

function initPixel() {
  const pixelId = SITE_CONFIG.metaPixelId;
  if (!pixelId || window.fbq) return;
  const n = function () {
    n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
  };
  window.fbq = n;
  window._fbq = n;
  n.push = n;
  n.loaded = true;
  n.version = '2.0';
  n.queue = [];
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(s);
  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
}

/** eventID lets Meta de-duplicate the browser event against the server (Conversions API) event. */
function track(eventName, params = {}, eventID) {
  try {
    if (typeof window.fbq !== 'function') return;
    if (eventID) window.fbq('track', eventName, params, { eventID });
    else window.fbq('track', eventName, params);
  } catch {
    // blocked by privacy extensions
  }
}

/** Advanced Matching: Pixel hashes these values (SHA-256) before sending. */
function setPixelUserData(phoneDigits, name) {
  try {
    const pixelId = SITE_CONFIG.metaPixelId;
    if (!pixelId || typeof window.fbq !== 'function') return;
    const ph = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
    const fn = (name.split(/\s+/)[0] || '').toLowerCase();
    window.fbq('init', pixelId, { ph, fn, country: 'in' });
  } catch {
    // ignore
  }
}

function loadRazorpay() {
  if (typeof window.Razorpay === 'function') return Promise.resolve(true);
  if (window.__rzpLoading) return window.__rzpLoading;
  window.__rzpLoading = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    s.onload = () => resolve(typeof window.Razorpay === 'function');
    s.onerror = () => {
      window.__rzpLoading = null;
      resolve(false);
    };
    document.head.appendChild(s);
  });
  return window.__rzpLoading;
}

/* ---------------- Small UI pieces ---------------- */

function Check() {
  return (
    <svg className="lp-check" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#DCFCE7" />
      <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#15803D" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Stars() {
  return (
    <span className="lp-stars" aria-label="5 out of 5 stars">
      ★★★★★
    </span>
  );
}

function CtaButton({ onClick, children, className = '' }) {
  return (
    <button type="button" className={`lp-btn lp-btn-primary ${className}`} onClick={onClick}>
      {children || PAY_LABEL}
    </button>
  );
}

function TrustLine() {
  return (
    <p className="lp-trust-line">
      🔒 Secure UPI / Card via Razorpay · ₹{FEE} adjusted in your package · Refund if we can't help
    </p>
  );
}

/* ---------------- Booking sheet ---------------- */

/** Razorpay Checkout: show UPI (GPay / PhonePe / Paytm) as the first block, other methods below. */
const RZP_UPI_FIRST = {
  display: {
    blocks: {
      upi: { name: 'Pay with UPI (GPay · PhonePe · Paytm)', instruments: [{ method: 'upi' }] }
    },
    sequence: ['block.upi'],
    preferences: { show_default_blocks: true }
  }
};

function reportPaymentEvent(order, event, reason) {
  if (!order) return;
  fetch('/api/payment-event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inquiry_id: order.inquiry_id, order_id: order.order_id, event, reason: reason || '' }),
    keepalive: true
  }).catch(() => {});
}

function BookingSheet({ open, onClose, trackingRef, variantKey, weeklyBooked }) {
  const [step, setStep] = useState('course'); // course | details | failed | done
  const [form, setForm] = useState({ name: '', phone: '', course: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState('');
  const [failReason, setFailReason] = useState('');
  const nameRef = useRef(null);
  const leadSentRef = useRef(false);
  const orderRef = useRef(null); // Razorpay order is reused on retry, so one student = one lead
  const orderKeyRef = useRef('');
  const failRef = useRef('');

  useEffect(() => {
    if (open && step === 'details') setTimeout(() => nameRef.current?.focus(), 150);
  }, [open, step]);

  useEffect(() => {
    if (!open) return;
    const canClose = !busy && step !== 'done';
    const onKey = (e) => e.key === 'Escape' && canClose && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, busy, step, onClose]);

  if (!open) return null;

  const phoneDigits = (() => {
    const d = form.phone.replace(/\D/g, '');
    return d.length === 12 && d.startsWith('91') ? d.slice(2) : d;
  })();

  function pickCourse(c) {
    setForm((f) => ({ ...f, course: c }));
    setError('');
    setStep('details');
    track('CustomizeProduct', { content_name: 'Consultation', content_category: c });
  }

  function handleDetailsSubmit(e) {
    e.preventDefault();
    const name = form.name.trim();
    if (name.length < 2) return setError('Please enter your full name.');
    if (phoneDigits.length !== 10) return setError('Please enter a valid 10-digit WhatsApp number.');
    setError('');
    setPixelUserData(phoneDigits, name);
    if (!leadSentRef.current) {
      leadSentRef.current = true;
      track('Lead', { content_name: 'Consultation', content_category: form.course, value: FEE, currency: 'INR' });
    }
    startPayment();
  }

  async function startPayment() {
    const name = form.name.trim();
    setBusy(true);
    setBusyLabel('Opening secure payment…');
    setFailReason('');
    failRef.current = '';

    const stop = (msg) => {
      if (msg) setError(msg);
      setBusy(false);
      setBusyLabel('');
    };

    const sdkReady = await loadRazorpay();
    if (!sdkReady) return stop('Payment could not load. Please check your internet and try again.');

    try {
      // Reuse the same order on retry unless the student changed their details
      const orderKey = `${name}|${phoneDigits}|${form.course}`;
      if (!orderRef.current || orderKeyRef.current !== orderKey) {
        const orderRes = await fetch('/api/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            phone: phoneDigits,
            course: form.course,
            project: 'Not sure yet – help me choose',
            selected_package: '',
            tracking: { ...trackingRef.current, fbp: readCookie('_fbp') || trackingRef.current.fbp, variant: variantKey }
          })
        });
        const orderData = await orderRes.json().catch(() => ({}));
        if (!orderRes.ok || !orderData.ok) throw new Error(orderData.error || 'Unable to start payment.');
        orderRef.current = orderData;
        orderKeyRef.current = orderKey;
      }
      const order = orderRef.current;

      track('AddPaymentInfo', { value: FEE, currency: 'INR' });

      let paid = false;
      const rzp = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: BRAND,
        description: `₹${FEE} Project Consultation (adjusted in package)`,
        order_id: order.order_id,
        prefill: { name, contact: `+91${phoneDigits}`, method: 'upi' },
        notes: { inquiry_id: order.inquiry_id, course: form.course, source: 'meta-lp' },
        config: RZP_UPI_FIRST,
        theme: { color: '#2F5BFF' },
        modal: {
          confirm_close: false,
          ondismiss: () => {
            if (paid) return;
            reportPaymentEvent(order, failRef.current ? 'failed' : 'dismissed', failRef.current);
            setFailReason(failRef.current);
            setStep('failed');
            stop('');
          }
        },
        handler: async (response) => {
          paid = true;
          setBusyLabel('Confirming payment…');
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                inquiry_id: order.inquiry_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                user_agent: navigator.userAgent,
                event_source_url: window.location.href
              })
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verifyData.ok) throw new Error(verifyData.error || 'Payment verification failed.');
            // Same eventID as the server-side Conversions API event → Meta counts it once
            track('Purchase', { value: FEE, currency: 'INR', content_name: 'Consultation', content_category: form.course }, verifyData.inquiry_id);
            setStep('done');
            stop('');
          } catch (err) {
            setFailReason(err.message);
            setStep('failed');
            stop('');
          }
        }
      });
      // Razorpay keeps its window open after a failed attempt so the student can retry there;
      // remember the reason and show our screen only when they close it.
      rzp.on('payment.failed', (resp) => {
        failRef.current = resp?.error?.description || 'Payment failed';
      });
      rzp.open();
    } catch (err) {
      stop(err.message);
    }
  }

  const stepIndex = step === 'course' ? 0 : 1;

  return (
    <div className="lp-sheet-backdrop" onClick={() => !busy && step !== 'done' && onClose()}>
      <div
        className="lp-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lp-sheet-title"
        onClick={(e) => e.stopPropagation()}
      >
        {step !== 'done' && (
          <button type="button" className="lp-sheet-close" aria-label="Close" onClick={onClose} disabled={busy}>
            ×
          </button>
        )}

        {(step === 'course' || step === 'details') && (
          <ol className="lp-progress" aria-label="Booking steps">
            <li className={stepIndex === 0 ? 'active' : 'done'}>1. Your course</li>
            <li className={stepIndex === 1 ? 'active' : ''}>2. Pay ₹{FEE}</li>
            <li>3. Team calls you</li>
          </ol>
        )}

        {step === 'course' && (
          <div>
            <h2 id="lp-sheet-title" className="lp-sheet-title">
              Which course are you in?
            </h2>
            <p className="lp-sheet-sub">Tap one. We'll match the right project for you.</p>
            <div className="lp-course-grid">
              {CATALOG_DATA.courses.map((c) => (
                <button type="button" key={c} className="lp-course-btn" onClick={() => pickCourse(c)}>
                  {c}
                </button>
              ))}
            </div>
            {weeklyBooked && <p className="lp-live lp-live-center">🔥 {weeklyBooked} students booked this week</p>}
          </div>
        )}

        {step === 'details' && (
          <form onSubmit={handleDetailsSubmit} noValidate>
            <button type="button" className="lp-back" onClick={() => setStep('course')} disabled={busy}>
              ← {form.course} · change
            </button>
            <h2 id="lp-sheet-title" className="lp-sheet-title">
              Where should our team call you?
            </h2>
            <p className="lp-sheet-sub">Our team will call you on WhatsApp right after you book.</p>

            <label className="lp-field">
              <span>Full name</span>
              <input
                ref={nameRef}
                type="text"
                autoComplete="name"
                placeholder="e.g. Priya Sharma"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </label>

            <label className="lp-field">
              <span>WhatsApp number</span>
              <div className="lp-phone">
                <span className="lp-phone-cc">+91</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="98765 43210"
                  maxLength={14}
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>
            </label>

            {error && (
              <div className="lp-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="lp-btn lp-btn-primary lp-btn-block" disabled={busy}>
              {busy ? busyLabel : PAY_LABEL}
            </button>
            <p className="lp-sheet-fine">
              🔒 Pay in one tap with UPI (GPay · PhonePe · Paytm) or card via Razorpay. ₹{FEE} is 100% adjusted in your
              package, or refunded if we can't match your requirement.
            </p>
          </form>
        )}

        {step === 'failed' && (
          <div className="lp-failed">
            <div className="lp-done-icon" aria-hidden="true">
              ⚠️
            </div>
            <h2 id="lp-sheet-title" className="lp-sheet-title">
              Payment didn't go through
            </h2>
            {failReason && <p className="lp-fail-reason">{failReason}</p>}
            <p className="lp-sheet-sub">Try again with UPI. It takes about 10 seconds.</p>
            {error && (
              <div className="lp-error" role="alert">
                {error}
              </div>
            )}
            <button type="button" className="lp-btn lp-btn-primary lp-btn-block" disabled={busy} onClick={startPayment}>
              {busy ? busyLabel : `Try again with UPI · ₹${FEE} →`}
            </button>
            <p className="lp-still-call">
              📞 Don't worry, our team will still call you on <strong>+91 {phoneDigits}</strong> to help.
            </p>
            <button type="button" className="lp-link-btn" onClick={() => setStep('details')} disabled={busy}>
              Change my details
            </button>
          </div>
        )}

        {step === 'done' && (
          <div className="lp-done">
            <div className="lp-done-icon" aria-hidden="true">
              ✅
            </div>
            <h2 id="lp-sheet-title" className="lp-sheet-title">
              Thank you for your payment!
            </h2>
            <p className="lp-done-msg">Our team will call you and guide you.</p>
            <button type="button" className="lp-link-btn" onClick={onClose}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function LandingPage() {
  const variant = useMemo(() => pickVariant(window.location.search), []);
  const trackingRef = useRef({});
  const heroCtaRef = useRef(null);
  const finalCtaRef = useRef(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const [videoOn, setVideoOn] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [weeklyBooked, setWeeklyBooked] = useState(null);

  const featured = useMemo(() => {
    const byId = new Map(CATALOG_DATA.projects.map((p) => [p.id, p]));
    return (CATALOG_DATA.featuredProjectIds || []).map((id) => byId.get(id)).filter(Boolean).slice(0, 6);
  }, []);
  const testimonials = useMemo(() => (SITE_CONFIG.testimonials || []).filter((t) => !t.sample), []);
  const faqs = CATALOG_DATA.faqs.slice(0, 6);

  useEffect(() => {
    trackingRef.current = readTracking();
    initPixel();
    // Warm up Razorpay once the page is idle so the payment sheet opens instantly on tap
    const warm = () => loadRazorpay();
    if ('requestIdleCallback' in window) window.requestIdleCallback(warm, { timeout: 4000 });
    else setTimeout(warm, 2500);
    // Real social proof: only shown once the weekly count is meaningful
    fetch('/api/public-stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok && d.paid_last_7_days > 0 && d.paid_last_7_days >= LIVE_MIN) setWeeklyBooked(d.paid_last_7_days);
      })
      .catch(() => {});
    // Direct deep link from an ad: /lp/?book=1 opens the booking sheet immediately
    if (new URLSearchParams(window.location.search).get('book') === '1') setSheetOpen(true);
  }, []);

  // Sticky CTA: visible once the hero CTA scrolls away, hidden while the final CTA is on screen
  useEffect(() => {
    const hero = heroCtaRef.current;
    const fin = finalCtaRef.current;
    if (!hero || !fin || typeof IntersectionObserver === 'undefined') return;
    let heroVisible = true;
    let finalVisible = false;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.target === hero) heroVisible = en.isIntersecting;
        if (en.target === fin) finalVisible = en.isIntersecting;
      });
      setShowSticky(!heroVisible && !finalVisible);
    });
    obs.observe(hero);
    obs.observe(fin);
    return () => obs.disconnect();
  }, []);

  function openBooking(source) {
    setSheetOpen(true);
    track('InitiateCheckout', { value: FEE, currency: 'INR', content_name: `Consultation – ${source}` });
  }

  return (
    <>
      <header className="lp-top">
        <div className="lp-wrap lp-top-inner">
          <span className="lp-logo">
            <img src={SITE_CONFIG.logoImageUrl} alt="" width="28" height="28" />
            {BRAND}
          </span>
          <span className="lp-top-proof">
            <Stars /> {CATALOG_DATA.stats[0].big} projects done
          </span>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="lp-hero">
          <div className="lp-wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <span className="lp-badge">{variant.badge}</span>
              <h1>
                {variant.title}
                <span className="lp-accent">{variant.accent}</span>
              </h1>
              <p className="lp-hero-sub">{variant.sub}</p>

              <ul className="lp-hero-list">
                <li><Check /> Complete working source code + database</li>
                <li><Check /> Project report, synopsis & viva PPT</li>
                <li><Check /> Developer explains every module 1-on-1</li>
              </ul>

              <div ref={heroCtaRef} className="lp-hero-cta">
                <CtaButton onClick={() => openBooking('hero')} className="lp-btn-pulse" />
                {weeklyBooked && <p className="lp-live">🔥 {weeklyBooked} students booked their consultation this week</p>}
                <TrustLine />
              </div>
            </div>

            <div className="lp-hero-media">
              {videoOn ? (
                <video
                  className="lp-video"
                  src={HERO_VIDEO}
                  poster={HERO_POSTER}
                  controls
                  autoPlay
                  playsInline
                />
              ) : (
                <button
                  type="button"
                  className="lp-video-poster"
                  onClick={() => {
                    setVideoOn(true);
                    track('ViewContent', { content_name: 'LP video' });
                  }}
                  aria-label={PROOF.heroVideo ? 'Play project demo video' : 'Play 47-second overview video'}
                >
                  <img src={HERO_POSTER} alt={PROOF.heroVideo ? 'Our developer showing a final year project' : 'Final year project overview'} width="1080" height="1920" fetchpriority="high" />
                  <span className="lp-play" aria-hidden="true">▶</span>
                  <span className="lp-video-tag">{PROOF.heroVideo ? 'Watch a real project demo' : 'Watch 47-sec overview'}</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* PROOF STRIP */}
        <section className="lp-proof-strip" aria-label="Highlights">
          <div className="lp-wrap lp-proof-grid">
            {CATALOG_DATA.stats.map((s) => (
              <div key={s.small} className="lp-proof-item">
                <strong>{s.big}</strong>
                <span>{s.small}</span>
              </div>
            ))}
          </div>
        </section>

        {/* PAIN */}
        <section className="lp-section">
          <div className="lp-wrap lp-narrow">
            <h2 className="lp-h2">Sound familiar?</h2>
            <ul className="lp-pain">
              <li>😰 Submission is close and you still don't have a working project</li>
              <li>🤯 You found code online but can't run it, or can't explain it in viva</li>
              <li>📄 The report, diagrams and PPT are taking weeks</li>
              <li>❌ Your guide rejected the topic and you don't know what to pick</li>
            </ul>
            <p className="lp-pain-fix">
              We fix all of this. A real developer sets the project up on your laptop and makes sure <strong>you understand it</strong>.
            </p>
          </div>
        </section>

        {/* WHAT YOU GET IN ₹11 */}
        <section className="lp-section lp-section-tint">
          <div className="lp-wrap lp-narrow">
            <h2 className="lp-h2">What you get in the ₹{FEE} consultation</h2>
            <div className="lp-get-grid">
              <div className="lp-get"><span>👨‍💻</span><h3>1-on-1 call with a developer</h3><p>15–20 min on WhatsApp, right after you book.</p></div>
              <div className="lp-get"><span>🎯</span><h3>The right project for you</h3><p>Matched to your course, college rules and tech stack.</p></div>
              <div className="lp-get"><span>🖥️</span><h3>Live project demo</h3><p>See the exact project working before you decide.</p></div>
              <div className="lp-get"><span>💰</span><h3>Clear price, no pressure</h3><p>₹{FEE} is adjusted in your package, or refunded if we can't help.</p></div>
            </div>
            <div className="lp-center">
              <CtaButton onClick={() => openBooking('value')} />
            </div>
          </div>
        </section>

        {/* PROJECTS */}
        <section className="lp-section">
          <div className="lp-wrap">
            <h2 className="lp-h2 lp-center-text">Popular projects students pick</h2>
            <p className="lp-lead lp-center-text">30 ready projects in React, Node.js, PHP, Python AI/ML, Flutter & Java, or bring your own topic.</p>
            <div className="lp-projects">
              {featured.map((p) => (
                <article key={p.id} className="lp-project">
                  {/* Stock photos are dropped once real project screenshots are added in config.realProof */}
                  {!PROOF.screenshots?.length && (
                    <img src={p.image} alt={p.t} loading="lazy" decoding="async" width="480" height="300" />
                  )}
                  <div className="lp-project-body">
                    <span className="lp-project-type">{p.type}</span>
                    <h3>{p.t}</h3>
                    <p className="lp-project-tech">{p.tech}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* REAL PROOF (from config.realProof) */}
        {(PROOF.screenshots?.length > 0 || PROOF.chats?.length > 0) && (
          <section className="lp-section lp-section-tint">
            <div className="lp-wrap">
              {PROOF.screenshotsArePreviews ? (
                <>
                  <h2 className="lp-h2 lp-center-text">See what your project can look like</h2>
                  <p className="lp-lead lp-center-text">Previews of popular projects from our catalog. You get the working code, report and PPT, set up on your laptop.</p>
                </>
              ) : (
                <>
                  <h2 className="lp-h2 lp-center-text">Real projects. Real students.</h2>
                  <p className="lp-lead lp-center-text">Not stock photos. These are projects we delivered and messages from our students.</p>
                </>
              )}
              {PROOF.screenshots?.length > 0 && (
                <>
                  <h3 className="lp-proof-h3">{PROOF.screenshotsArePreviews ? 'Project previews' : 'Projects running'}</h3>
                  <div className="lp-gallery">
                    {PROOF.screenshots.map((p) => (
                      <figure key={p.src} className="lp-shot">
                        <img src={p.src} alt={`${PROOF.screenshotsArePreviews ? 'Preview: ' : ''}${p.caption || 'Project screenshot'}`} loading="lazy" decoding="async" />
                        {p.caption && <figcaption>{p.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                </>
              )}
              {PROOF.chats?.length > 0 && (
                <>
                  <h3 className="lp-proof-h3">What students tell us on WhatsApp</h3>
                  <div className="lp-gallery lp-gallery-chats">
                    {PROOF.chats.map((p) => (
                      <figure key={p.src} className="lp-shot lp-chat">
                        <img src={p.src} alt={p.caption || 'WhatsApp message from a student'} loading="lazy" decoding="async" />
                        {p.caption && <figcaption>{p.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                </>
              )}
              <div className="lp-center">
                <CtaButton onClick={() => openBooking('proof')} />
              </div>
            </div>
          </section>
        )}

        {/* TESTIMONIALS */}
        {testimonials.length > 0 && (
          <section className="lp-section lp-section-dark">
            <div className="lp-wrap">
              <h2 className="lp-h2 lp-center-text">Students who cleared their viva</h2>
              <div className="lp-reviews">
                {testimonials.map((t) => (
                  <figure key={t.name} className="lp-review">
                    <Stars />
                    <blockquote>{t.quote.replace(/^"|"$/g, '')}</blockquote>
                    <figcaption>
                      <strong>{t.name}</strong>
                      <span>{t.course}</span>
                      <span className="lp-review-proj">{t.project}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* HOW IT WORKS */}
        <section className="lp-section">
          <div className="lp-wrap lp-narrow">
            <h2 className="lp-h2 lp-center-text">How it works</h2>
            <ol className="lp-steps">
              <li><b>1</b><div><h3>Pay ₹{FEE} to book</h3><p>Quick UPI payment. Takes 30 seconds.</p></div></li>
              <li><b>2</b><div><h3>Our team calls you</h3><p>We connect with you on WhatsApp soon after booking.</p></div></li>
              <li><b>3</b><div><h3>Talk to our developer</h3><p>Get your project matched, see the demo, get the exact price.</p></div></li>
              <li><b>4</b><div><h3>Get your project in 24–72 hrs</h3><p>Set up on your laptop with code, report, PPT and viva prep.</p></div></li>
            </ol>
          </div>
        </section>

        {/* PACKAGES */}
        <section className="lp-section lp-section-tint">
          <div className="lp-wrap">
            <h2 className="lp-h2 lp-center-text">Simple packages, after your consultation</h2>
            <p className="lp-lead lp-center-text">No need to choose now. Your developer will recommend the right one on the call.</p>
            <div className="lp-packages">
              {SITE_CONFIG.packages.map((pkg) => (
                <div key={pkg.id} className={`lp-pkg ${pkg.featured ? 'featured' : ''}`}>
                  {pkg.badge && <span className="lp-pkg-badge">{pkg.badge}</span>}
                  <h3>{pkg.name}</h3>
                  <p className="lp-pkg-price">{pkg.price}</p>
                  <p className="lp-pkg-desc">{pkg.desc}</p>
                  <ul>
                    {pkg.items.map((it) => (
                      <li key={it}><Check /> {it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="lp-fine lp-center-text">{SITE_CONFIG.packageFootnote}</p>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-section">
          <div className="lp-wrap lp-narrow">
            <h2 className="lp-h2 lp-center-text">Questions students ask</h2>
            <div className="lp-faq">
              {faqs.map((f, i) => (
                <div key={f.q} className={`lp-faq-item ${openFaq === i ? 'open' : ''}`}>
                  <button type="button" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                    {f.q}
                    <span aria-hidden="true">{openFaq === i ? '−' : '+'}</span>
                  </button>
                  {openFaq === i && <p>{f.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="lp-final" ref={finalCtaRef}>
          <div className="lp-wrap lp-narrow lp-center-text">
            <h2>Don't wait until the night before submission.</h2>
            <p>Book a ₹{FEE} call today and know exactly which project you'll submit and what it costs.</p>
            <CtaButton onClick={() => openBooking('final')} className="lp-btn-light" />
            <div className="lp-guarantee">
              🛡️ <strong>No-risk promise:</strong> if we can't match a suitable project for your college, your ₹{FEE} is refunded.
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap">
          <p>
            © {new Date().getFullYear()} {BRAND} · {SITE_CONFIG.contact.email}
          </p>
          <button type="button" className="lp-link-btn" onClick={() => setPolicyOpen((v) => !v)}>
            Privacy & refund policy
          </button>
          {policyOpen && (
            <div className="lp-policy">
              <p>
                We use your name, WhatsApp number and course only to schedule your consultation. We never sell your number. Payments are
                processed by Razorpay.
              </p>
              <p>
                The ₹{FEE} booking fee is 100% adjusted in any package you choose. If we can't match a suitable project, email{' '}
                {SITE_CONFIG.contact.email} or WhatsApp {SITE_CONFIG.contact.whatsappDisplay} for a full refund within 5–7 business days.
              </p>
            </div>
          )}
        </div>
      </footer>

      {/* Sticky mobile CTA */}
      <div className={`lp-sticky ${showSticky && !sheetOpen ? 'show' : ''}`} aria-hidden={!showSticky}>
        <div className="lp-sticky-text">
          <strong>₹{FEE} Consultation</strong>
          <span>Adjusted in package</span>
        </div>
        <button type="button" className="lp-btn lp-btn-primary" onClick={() => openBooking('sticky')} tabIndex={showSticky ? 0 : -1}>
          Pay & Book →
        </button>
      </div>

      <BookingSheet open={sheetOpen} onClose={() => setSheetOpen(false)} trackingRef={trackingRef} variantKey={variant.key} weeklyBooked={weeklyBooked} />
    </>
  );
}
