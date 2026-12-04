import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SITE_CONFIG } from './config.js';
import { CATALOG_DATA } from './data/catalogData.js';

function getTypeBadgeClass(type) {
  if (type === 'App') return 'type-app';
  if (type === 'Web + App') return 'type-webapp';
  if (type === 'AI' || type === 'AI/ML') return 'type-ai';
  return '';
}

function trackMetaEvent(eventName, params = {}) {
  try {
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', eventName, params);
    }
  } catch {
    // Ignore pixel errors when blocked by privacy extensions
  }
}

function readTrackingParams() {
  if (typeof window === 'undefined') return {};
  try {
    const sp = new URLSearchParams(window.location.search);
    return {
      utm_source: sp.get('utm_source') || '',
      utm_medium: sp.get('utm_medium') || '',
      utm_campaign: sp.get('utm_campaign') || '',
      utm_content: sp.get('utm_content') || '',
      fbclid: sp.get('fbclid') || '',
      referrer: document.referrer || ''
    };
  } catch {
    return {};
  }
}

function normalizePath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '');
  return clean || '/';
}

/** Honest daily offer window: countdown to next midnight Asia/Kolkata. */
function getMsUntilMidnightIST(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(now);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
  const h = get('hour');
  const min = get('minute');
  const s = get('second');
  const elapsed = ((h * 60 + min) * 60 + s) * 1000;
  return 24 * 60 * 60 * 1000 - elapsed;
}

function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return {
    h: String(h).padStart(2, '0'),
    m: String(m).padStart(2, '0'),
    s: String(s).padStart(2, '0')
  };
}

/** Soft daily slot signal that resets at midnight IST (derived from time of day). */
function getSlotsLeftToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false
  }).formatToParts(now);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
  const daySeed = (get('year') + get('month') * 31 + get('day')) % 5;
  const base = 9 + daySeed; // 9–13 at start of day
  return Math.max(2, base - Math.floor(get('hour') / 2));
}

function useOfferCountdown() {
  const [remainingMs, setRemainingMs] = useState(() => getMsUntilMidnightIST());
  const [slotsLeft, setSlotsLeft] = useState(() => getSlotsLeftToday());

  useEffect(() => {
    const tick = () => {
      setRemainingMs(getMsUntilMidnightIST());
      setSlotsLeft(getSlotsLeftToday());
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return { time: formatCountdown(remainingMs), slotsLeft, remainingMs };
}

function HeaderOfferStrip({ fee }) {
  const { time, slotsLeft } = useOfferCountdown();
  const clock = `${time.h}:${time.m}:${time.s}`;

  return (
    <div className="header-offer-strip" role="region" aria-label="Limited consultation offer">
      <div className="header-offer-strip-inner">
        <div className="header-offer-copy">
          <span className="header-offer-badge">Today only</span>
          <p className="header-offer-text">
            <strong>₹{fee} consultation</strong>
            <span className="header-offer-sep" aria-hidden="true">
              —
            </span>
            <span className="header-offer-ends">
              ends in{' '}
              <time dateTime={`PT${time.h}H${time.m}M${time.s}S`} aria-live="polite">
                {clock}
              </time>
            </span>
          </p>
          <span className="header-offer-slots">{slotsLeft} slots left · fee adjusted in package</span>
        </div>
      </div>
    </div>
  );
}

function ProjectThumb({ project, priority = false }) {
  const [srcUrl, setSrcUrl] = useState(project.image);
  const [imgFailed, setImgFailed] = useState(false);
  const numLabel = `#${String(project.no).padStart(2, '0')}`;
  const primaryTech = project.tech.split(',')[0].trim();

  function handleImgError() {
    if (project.sourceUrl && srcUrl !== project.sourceUrl) {
      setSrcUrl(project.sourceUrl);
    } else {
      setImgFailed(true);
    }
  }

  return (
    <div className="project-thumb-photo">
      {srcUrl && !imgFailed && (
        <img
          src={srcUrl}
          alt={project.t}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={handleImgError}
        />
      )}
      <div className="project-thumb-overlay">
        <span className="project-thumb-tag">
          {numLabel} · {project.type}
        </span>
        <span className="project-thumb-tag">{primaryTech}</span>
      </div>
    </div>
  );
}

function ProjectCard({ project, priority = false, onView, onEnquire }) {
  const numLabel = `#${String(project.no).padStart(2, '0')}`;
  return (
    <article className="project-card">
      <ProjectThumb project={project} priority={priority} />
      <div className="project-body">
        <div className="project-meta-top">
          <span className="project-cat">
            {numLabel} · {project.cat}
          </span>
          <span className={`project-type-badge ${getTypeBadgeClass(project.type)}`}>{project.type}</span>
        </div>
        <h3 className="project-title">{project.t}</h3>
        <p className="project-desc">{project.d}</p>
        <div className="project-tech">
          <strong>Tech:</strong> {project.tech}
        </div>
        <div className="project-actions">
          <button type="button" className="btn-card btn-card-outline" onClick={() => onView(project)}>
            View Details
          </button>
          <button type="button" className="btn-card btn-card-primary" onClick={() => onEnquire(project)}>
            Enquire Now
          </button>
        </div>
      </div>
    </article>
  );
}

function ConsultationFlow({
  idPrefix,
  step,
  form,
  setForm,
  selectedPackage,
  setSelectedPackage,
  formError,
  payBusy,
  payBtnLabel,
  onPaySubmit,
  receipt,
  onReset,
  onOpenPrivacy,
  waDigits,
  whatsappFabHref,
  nameInputRef
}) {
  const fee = SITE_CONFIG.bookingFee.amountInr;

  if (step === 'done') {
    return (
      <div className="consult-done">
        <div className="done-icon">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h3>Thank you for your payment!</h3>
        <p className="text-muted">Our team will call you and guide you.</p>
      </div>
    );
  }

  return (
    <form className="consult-form" onSubmit={onPaySubmit} noValidate>
      {selectedPackage && (
        <div className="selected-pkg-banner">
          <span>
            Selected Package: <strong>{selectedPackage}</strong>
          </span>
          <button type="button" className="link-btn" onClick={() => setSelectedPackage('')}>
            Change
          </button>
        </div>
      )}

      <div>
        <label htmlFor={`${idPrefix}-name`}>Full Name *</label>
        <input
          ref={nameInputRef}
          id={`${idPrefix}-name`}
          type="text"
          placeholder="e.g. Priya Sharma"
          autoComplete="name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          required
        />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-phone`}>WhatsApp / Mobile Number *</label>
        <input
          id={`${idPrefix}-phone`}
          type="tel"
          placeholder="+91 98765 43210"
          autoComplete="tel"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          required
        />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-course`}>Course *</label>
        <select
          id={`${idPrefix}-course`}
          value={form.course}
          onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}
          required
        >
          <option value="">Select course</option>
          {CATALOG_DATA.courses.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-project`}>Project Interested In (Optional)</label>
        <select
          id={`${idPrefix}-project`}
          value={form.project}
          onChange={(e) => setForm((f) => ({ ...f, project: e.target.value }))}
        >
          <option value="">Not sure yet – help me choose</option>
          {CATALOG_DATA.projects.map((p) => (
            <option key={p.id} value={p.t}>
              #{String(p.no).padStart(2, '0')} – {p.t} ({p.type})
            </option>
          ))}
        </select>
      </div>

      {formError && (
        <div className="alert-error" role="alert" aria-live="polite">
          {formError}
        </div>
      )}

      <button type="submit" className="btn btn-primary btn-full btn-cta-pulse" disabled={payBusy}>
        {payBusy ? payBtnLabel : `Pay ₹${fee} & Book Consultation →`}
      </button>
      <p className="form-note">
        Secure payment via Razorpay (UPI · Cards) · ₹{fee} is 100% adjustable in your package.{' '}
        <button type="button" className="inline-link-btn" onClick={onOpenPrivacy}>
          Privacy Policy
        </button>
        {waDigits && (
          <>
            {' · '}
            <a href={whatsappFabHref} target="_blank" rel="noopener noreferrer">
              WhatsApp Support
            </a>
          </>
        )}
      </p>
    </form>
  );
}

export default function App() {
  const [path, setPath] = useState(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const isProjectsPage = path === '/projects';

  const [navOpen, setNavOpen] = useState(false);
  const [cat, setCat] = useState('All');
  const [techFilter, setTechFilter] = useState('');
  const [search, setSearch] = useState('');

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [showMobileSticky, setShowMobileSticky] = useState(false);

  const [selectedProjectModal, setSelectedProjectModal] = useState(null);
  const [policyModal, setPolicyModal] = useState(null);
  const [consultModalOpen, setConsultModalOpen] = useState(false);

  const [selectedPackage, setSelectedPackage] = useState('');
  const [step, setStep] = useState('form'); // form | done
  const [form, setForm] = useState({
    name: '',
    phone: '',
    course: '',
    project: ''
  });
  const [formError, setFormError] = useState('');
  const [payBusy, setPayBusy] = useState(false);
  const [payBtnLabel, setPayBtnLabel] = useState('Pay ₹11 & Book Consultation →');
  const [receipt, setReceipt] = useState(null);

  const videoRef = useRef(null);
  const heroRef = useRef(null);
  const consultRef = useRef(null);
  const modalNameInputRef = useRef(null);
  const inlineNameInputRef = useRef(null);
  const storiesTrackRef = useRef(null);
  const trackingRef = useRef({});
  const activeVideoOrModalRef = useRef(false);

  const brand = SITE_CONFIG.brandName;
  const fee = SITE_CONFIG.bookingFee.amountInr;
  const waDigits = (SITE_CONFIG.contact.whatsappNumber || '').replace(/\D/g, '');
  const realTestimonials = useMemo(
    () => (SITE_CONFIG.testimonials || []).filter((t) => !t.sample),
    []
  );

  useEffect(() => {
    activeVideoOrModalRef.current = Boolean(
      soundEnabled || selectedProjectModal || policyModal || consultModalOpen
    );
  }, [soundEnabled, selectedProjectModal, policyModal, consultModalOpen]);

  // Capture UTM / Meta fbclid attribution on mount
  useEffect(() => {
    trackingRef.current = readTrackingParams();
  }, []);

  // Lightweight client routing for / and /projects (no react-router dependency)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sync = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  function navigate(to, { replace = false } = {}) {
    const next = normalizePath(to);
    if (typeof window === 'undefined') return;
    if (replace) window.history.replaceState({}, '', next);
    else window.history.pushState({}, '', next);
    setPath(next);
    setNavOpen(false);
    window.scrollTo(0, 0);
  }

  function goHomeSection(hash) {
    if (isProjectsPage) {
      navigate('/');
      setTimeout(() => {
        if (hash) document.getElementById(hash.replace('#', ''))?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
      return;
    }
    setNavOpen(false);
    if (hash) {
      document.getElementById(hash.replace('#', ''))?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Auto-open ₹11 popup immediately via ?book=1/#book, or once per session after 4s unless watching video / in #consult
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('book') === '1' || window.location.hash === '#book') {
      setConsultModalOpen(true);
      return;
    }
    // Only auto-popup on landing; keep full catalog focused on browsing
    if (normalizePath(window.location.pathname) === '/projects') return;
    try {
      if (sessionStorage.getItem('tx_consult_popup_seen')) return;
    } catch {
      // Ignore private browsing storage errors
    }
    const timer = setTimeout(() => {
      if (activeVideoOrModalRef.current) return;
      const consultEl = consultRef.current;
      const inConsultView =
        consultEl && consultEl.getBoundingClientRect().top < window.innerHeight * 0.85;
      if (!inConsultView) {
        setConsultModalOpen((prev) => {
          if (prev) return prev;
          try {
            sessionStorage.setItem('tx_consult_popup_seen', '1');
          } catch {}
          return true;
        });
      }
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  // Initialize Meta Pixel automatically if metaPixelId is provided in config.js
  useEffect(() => {
    const pixelId = SITE_CONFIG.metaPixelId;
    if (!pixelId || typeof window === 'undefined' || window.fbq) return;
    const f = window;
    const n = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    f.fbq = n;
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
  }, []);

  const featuredProjects = useMemo(() => {
    const byId = new Map(CATALOG_DATA.projects.map((p) => [p.id, p]));
    return (CATALOG_DATA.featuredProjectIds || [])
      .map((id) => byId.get(id))
      .filter(Boolean);
  }, []);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    const tf = techFilter.trim().toLowerCase();
    return CATALOG_DATA.projects.filter((p) => {
      if (cat !== 'All' && p.cat !== cat) return false;
      if (tf && !p.tech.toLowerCase().includes(tf)) return false;
      if (!q) return true;
      return (
        p.t.toLowerCase().includes(q) ||
        p.d.toLowerCase().includes(q) ||
        p.tech.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q) ||
        p.cat.toLowerCase().includes(q) ||
        String(p.no).padStart(2, '0').includes(q)
      );
    });
  }, [cat, techFilter, search]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !payBusy) {
        setSelectedProjectModal(null);
        setPolicyModal(null);
        setConsultModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [payBusy]);

  useEffect(() => {
    const anyModal = Boolean(selectedProjectModal || policyModal || consultModalOpen);
    document.body.style.overflow = anyModal ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedProjectModal, policyModal, consultModalOpen]);

  useEffect(() => {
    const heroEl = heroRef.current;
    const consultEl = consultRef.current;
    if (!heroEl || !consultEl || typeof IntersectionObserver === 'undefined') return;
    let heroVisible = true;
    let consultVisible = false;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === heroEl) heroVisible = entry.isIntersecting;
          if (entry.target === consultEl) consultVisible = entry.isIntersecting;
        });
        setShowMobileSticky(!heroVisible && !consultVisible);
      },
      { threshold: 0.1 }
    );
    obs.observe(heroEl);
    obs.observe(consultEl);
    return () => obs.disconnect();
  }, [isProjectsPage]);

  function handleWatchWithSound() {
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      v.muted = false;
      v.loop = false;
      v.controls = true;
      v.play().catch(() => {});
    }
    setSoundEnabled(true);
  }

  function openConsultPopup(opts = {}) {
    if (opts.project) {
      setForm((prev) => ({ ...prev, project: opts.project }));
    }
    if (opts.pkg) {
      setSelectedPackage(`${opts.pkg.name} (${opts.pkg.price})`);
    }
    setNavOpen(false);
    setSelectedProjectModal(null);
    setFormError('');
    if (step === 'done') setStep('form');
    setConsultModalOpen(true);
    trackMetaEvent('InitiateCheckout', {
      value: fee,
      currency: 'INR',
      content_name: opts.project || opts.pkg?.name || 'Consultation'
    });
    setTimeout(() => modalNameInputRef.current?.focus(), 120);
  }

  function handleViewProject(project) {
    setSelectedProjectModal(project);
    trackMetaEvent('ViewContent', {
      content_name: project.t,
      content_category: project.cat
    });
  }

  function ensureRazorpayLoaded() {
    if (typeof window.Razorpay === 'function') return Promise.resolve(true);
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      s.onload = () => resolve(typeof window.Razorpay === 'function');
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function handleOneStepPaySubmit(e) {
    e.preventDefault();
    const name = form.name.trim();
    const phone = form.phone.trim();
    const digits = phone.replace(/\D/g, '');

    if (name.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!(digits.length === 10 || (digits.length === 12 && digits.startsWith('91')))) {
      setFormError('Please enter a valid 10-digit WhatsApp / mobile number.');
      return;
    }
    if (!form.course) {
      setFormError('Please select your course.');
      return;
    }

    setFormError('');
    setPayBusy(true);
    setPayBtnLabel('Loading Razorpay...');

    trackMetaEvent('InitiateCheckout', {
      value: fee,
      currency: 'INR',
      content_name: form.project || selectedPackage || 'Consultation'
    });

    const sdkReady = await ensureRazorpayLoaded();
    if (!sdkReady) {
      setFormError('Razorpay Checkout script could not load. Please check your internet connection and try again.');
      setPayBusy(false);
      setPayBtnLabel(`Pay ₹${fee} & Book Consultation →`);
      return;
    }

    setPayBtnLabel('Creating ₹11 order...');

    try {
      const chosenProject = form.project || 'Not sure yet – help me choose';

      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          course: form.course,
          project: chosenProject,
          selected_package: selectedPackage,
          tracking: trackingRef.current
        })
      });
      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData.ok) {
        throw new Error(orderData.error || 'Unable to create Razorpay order.');
      }

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: brand,
        description: `Consultation Booking Fee (₹${fee})`,
        order_id: orderData.order_id,
        prefill: {
          name,
          contact: phone
        },
        notes: {
          inquiry_id: orderData.inquiry_id,
          course: form.course,
          project: chosenProject,
          package: selectedPackage || 'Not specified'
        },
        theme: { color: '#2F5BFF' },
        modal: {
          ondismiss: () => {
            setPayBusy(false);
            setPayBtnLabel(`Pay ₹${fee} & Book Consultation →`);
          }
        },
        handler: async (response) => {
          setPayBtnLabel('Confirming booking...');
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                inquiry_id: orderData.inquiry_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verifyData.ok) {
              throw new Error(verifyData.error || 'Payment verification failed.');
            }
            setReceipt(verifyData);
            setPayBusy(false);
            setPayBtnLabel(`Pay ₹${fee} & Book Consultation →`);
            setStep('done');
            trackMetaEvent('Purchase', {
              value: fee,
              currency: 'INR',
              content_name: chosenProject
            });
          } catch (verifyErr) {
            setFormError(verifyErr.message);
            setPayBusy(false);
            setPayBtnLabel(`Pay ₹${fee} & Book Consultation →`);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setFormError(resp?.error?.description || 'Payment failed or was cancelled.');
        setPayBusy(false);
        setPayBtnLabel(`Pay ₹${fee} & Book Consultation →`);
      });
      rzp.open();
    } catch (err) {
      setFormError(err.message);
      setPayBusy(false);
      setPayBtnLabel(`Pay ₹${fee} & Book Consultation →`);
    }
  }

  function handleResetBooking() {
    setForm({ name: '', phone: '', course: '', project: '' });
    setSelectedPackage('');
    setReceipt(null);
    setFormError('');
    setStep('form');
  }

  const whatsappFabHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(SITE_CONFIG.contact.whatsappDefaultMessage)}`
    : '#consult';

  const policyContent = {
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        `${brand} collects your name, WhatsApp number, course, and project preferences solely to schedule your consultation and share project details.`,
        'We never sell or share your contact number with third-party marketers. Payments are processed securely via Razorpay.'
      ]
    },
    terms: {
      title: 'Terms & Conditions',
      paragraphs: [
        `Projects, source code, documentation, and live practical training provided by ${brand} are intended for educational learning, guided final-year development, and viva preparation.`,
        'Internship certificates are awarded after completing the required training and evaluation tasks in the Premium package.'
      ]
    },
    refund: {
      title: 'Refund & Booking Fee Policy',
      paragraphs: [
        `The ₹${fee} consultation booking fee is 100% adjusted against any project package you choose.`,
        `If our team cannot match a suitable project or technology stack for your college requirements during the consultation, email ${SITE_CONFIG.contact.email} or message us on WhatsApp (${SITE_CONFIG.contact.whatsappDisplay}) for a full refund within 5–7 business days.`
      ]
    }
  };

  const sharedConsultProps = {
    step,
    form,
    setForm,
    selectedPackage,
    setSelectedPackage,
    formError,
    payBusy,
    payBtnLabel,
    onPaySubmit: handleOneStepPaySubmit,
    receipt,
    onReset: handleResetBooking,
    onOpenPrivacy: () => setPolicyModal('privacy'),
    waDigits,
    whatsappFabHref
  };

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {/* HEADER */}
      <header className="site-header">
        <HeaderOfferStrip fee={fee} />
        <div className="container header-inner">
          <a
            href="/"
            className="brand"
            aria-label={`${brand} Home`}
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
          >
            <span className="brand-logo">
              {SITE_CONFIG.logoImageUrl ? (
                <img src={SITE_CONFIG.logoImageUrl} alt={`${brand} logo`} />
              ) : (
                SITE_CONFIG.logoText
              )}
            </span>
            <span className="brand-name">{brand}</span>
          </a>

          <button
            type="button"
            className="nav-toggle"
            aria-expanded={navOpen}
            aria-controls="primary-nav"
            aria-label="Toggle navigation menu"
            onClick={() => setNavOpen((v) => !v)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <nav className={`primary-nav ${navOpen ? 'open' : ''}`} id="primary-nav" aria-label="Primary">
            <a
              href="/projects"
              onClick={(e) => {
                e.preventDefault();
                navigate('/projects');
              }}
            >
              All Projects
            </a>
            {!isProjectsPage && (
              <>
                <a
                  href="#services"
                  onClick={(e) => {
                    e.preventDefault();
                    goHomeSection('#services');
                  }}
                >
                  Services
                </a>
                <a
                  href="#packages"
                  onClick={(e) => {
                    e.preventDefault();
                    goHomeSection('#packages');
                  }}
                >
                  Packages
                </a>
                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    goHomeSection('#faq');
                  }}
                >
                  FAQ
                </a>
              </>
            )}
            {isProjectsPage && (
              <a
                href="/#packages"
                onClick={(e) => {
                  e.preventDefault();
                  goHomeSection('#packages');
                }}
              >
                Packages
              </a>
            )}
            <button type="button" className="btn-nav-mobile btn-cta-pulse" onClick={() => openConsultPopup()}>
              Book ₹{fee}
            </button>
          </nav>

          <button type="button" className="btn-nav btn-cta-pulse" onClick={() => openConsultPopup()}>
            Book ₹{fee}
          </button>
        </div>
      </header>

      <main id="main-content">
        {!isProjectsPage && (
        <>
        {/* HERO */}
        <section className="hero container" id="hero-section" ref={heroRef}>
          <div className="hero-copy">
            <div className="pill-badge">FOR BCA · MCA · B.TECH · BE · BSC IT · MSC IT · DIPLOMA IT</div>
            <h1>
              Complete Your Final Year Project with <span className="text-accent">Expert Developer Support</span>
            </h1>
            <p className="hero-sub">
              Get everything you need for your final-year project – working project development, complete source code,
              1-on-1 developer guidance, live practical training, PPT, project reports, and internship opportunities.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-cta-pulse" onClick={() => openConsultPopup()}>
                Book ₹{fee} Consultation →
              </button>
              <a href="#projects" className="btn btn-outline">
                See Featured Projects
              </a>
            </div>
            <div className="hero-micro-trust">
              <span>✓ ₹{fee} 100% adjusted in package</span>
              <span>✓ Same-day WhatsApp demo</span>
              <span>✓ Source code + Report + PPT</span>
            </div>
            <div className="hero-points">
              {CATALOG_DATA.heroPoints.map((pt) => (
                <div className="hero-point" key={pt}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2F5BFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" fill="#EAF0FF" stroke="none" />
                    <path d="M7.5 12.5l3 3 6-6.5" />
                  </svg>
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-visual">
            <div className="video-stage">
              <div className="video-frame">
                <video
                  ref={videoRef}
                  src="/assets/college-project-ad.mp4"
                  poster="/assets/video-poster.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="47-second final year project overview video"
                />
                {!soundEnabled && (
                  <div className="video-overlay">
                    <button type="button" className="video-sound-btn" onClick={handleWatchWithSound}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                      </svg>
                      <span>Watch with Sound (0:47)</span>
                    </button>
                  </div>
                )}
              </div>
              <div className="video-cta-strip">
                <span>47-sec overview · Source code, PPT &amp; viva prep</span>
                <button type="button" className="link-btn" onClick={() => openConsultPopup()}>
                  Book ₹{fee} Slot →
                </button>
              </div>
            </div>

            <div className="hero-floats-grid">
              {CATALOG_DATA.floats.map((f) => (
                <div className="float-badge" key={f.t}>
                  <span className="float-icon" style={{ background: f.bg, color: f.fg }}>
                    {f.icon}
                  </span>
                  <span>{f.t}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* STATS & DEGREE OUTCOMES */}
        <section className="container section-social">
          <div className="stats-grid">
            {CATALOG_DATA.stats.map((s) => (
              <div className="stat-card" key={s.small}>
                <div className="stat-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2F5BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={s.icon} />
                  </svg>
                </div>
                <div>
                  <div className="stat-big">{s.big}</div>
                  <div className="stat-small">{s.small}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="stories-header">
            <div>
              <div className="eyebrow">
                {realTestimonials.length > 0 ? 'STUDENT STORIES' : 'BUILT FOR EVERY DEGREE'}
              </div>
              <h2>
                {realTestimonials.length > 0
                  ? 'What students say about their project'
                  : 'Tailored support for your course & viva'}
              </h2>
            </div>
            {realTestimonials.length > 0 && (
              <div className="stories-controls">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Scroll stories left"
                  onClick={() => storiesTrackRef.current?.scrollBy({ left: -350, behavior: 'smooth' })}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Scroll stories right"
                  onClick={() => storiesTrackRef.current?.scrollBy({ left: 350, behavior: 'smooth' })}
                >
                  →
                </button>
              </div>
            )}
          </div>

          {realTestimonials.length > 0 ? (
            <div className="stories-track" ref={storiesTrackRef}>
              {realTestimonials.map((t, idx) => {
                const initials =
                  t.name
                    .replace(/[^A-Za-z ]/g, '')
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')
                    .toUpperCase() || 'ST';
                return (
                  <article className="story-card" key={idx}>
                    <div className="story-stars" aria-label={`${t.rating || 5} out of 5 stars`}>
                      {'★'.repeat(t.rating || 5)}
                    </div>
                    <div className="story-quote">{t.quote}</div>
                    <div className="story-author">
                      <div className="story-avatar">{initials}</div>
                      <div>
                        <div className="story-name">{t.name}</div>
                        <div className="story-course">{t.course}</div>
                        <div className="story-project">{t.project}</div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="outcomes-grid">
              {CATALOG_DATA.degreeOutcomes.map((o) => (
                <article className="outcome-card" key={o.tag}>
                  <span className="outcome-tag">{o.tag}</span>
                  <h3>{o.title}</h3>
                  <p>{o.desc}</p>
                  <div className="outcome-highlight">{o.highlight}</div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* SERVICES */}
        <section id="services" className="section-dark">
          <div className="container section-pad">
            <div className="section-head-narrow">
              <div className="eyebrow eyebrow-light">OUR SERVICES</div>
              <h2>Everything You Need to Complete Your Final Year Project</h2>
              <p className="text-light-muted">Pick the services you need. They come as part of the package you choose.</p>
            </div>
            <div className="grid-3 services-grid">
              {CATALOG_DATA.services.map((sv) => (
                <article className="service-card" key={sv.t}>
                  <div className="service-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={sv.icon} />
                    </svg>
                  </div>
                  <h3>{sv.t}</h3>
                  <p>{sv.d}</p>
                </article>
              ))}
            </div>
            <div className="deliverables-strip">
              <strong>Included Academic &amp; Viva Submission Pack:</strong>
              <div className="deliverables-pills">
                <span>Synopsis PDF</span>
                <span>ER &amp; DFD Diagrams</span>
                <span>Formatted Project Report</span>
                <span>18-Slide Viva PPT</span>
                <span>Laptop Setup Guide</span>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="container section-pad-sm">
          <div className="section-head-center">
            <div className="eyebrow">HOW IT WORKS</div>
            <h2>From enquiry to viva-ready in 4 clear steps</h2>
            <p className="text-muted">Transparent process, fast project setup, and dedicated mentorship until your submission.</p>
          </div>
          <div className="workflow-grid">
            {CATALOG_DATA.workflow.map((w) => (
              <article className="workflow-card" key={w.step}>
                <span className="workflow-step">STEP {w.step}</span>
                <h3>{w.title}</h3>
                <p>{w.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* FEATURED PROJECTS (landing only) */}
        <section id="projects" className="container section-pad">
          <div className="catalog-top">
            <div className="section-head-narrow">
              <div className="eyebrow">FEATURED PROJECTS</div>
              <h2>Popular picks students shortlist most</h2>
              <p className="text-muted">
                {featuredProjects.length} bestsellers from our catalog of 30 — CRM, mobile apps, and AI/ML.
              </p>
            </div>
            <div className="catalog-quick-links featured-quick-links">
              <a href="#packages">Compare Packages ↓</a>
              <button type="button" className="link-btn" onClick={() => openConsultPopup()}>
                Book ₹{fee} Consultation →
              </button>
            </div>
          </div>

          <div className="grid-3 projects-grid featured-projects-grid">
            {featuredProjects.map((p, idx) => (
              <ProjectCard
                key={p.id}
                project={p}
                priority={idx < 3}
                onView={handleViewProject}
                onEnquire={(proj) => openConsultPopup({ project: proj.t })}
              />
            ))}
          </div>

          <div className="catalog-explore-all">
            <p>Want to browse every category &amp; tech stack?</p>
            <a
              href="/projects"
              className="btn btn-outline"
              onClick={(e) => {
                e.preventDefault();
                navigate('/projects');
              }}
            >
              Explore all 30 projects →
            </a>
          </div>
        </section>

        {/* PACKAGES — kept close after featured for conversion */}
        <section id="packages" className="container section-packages">
          <div className="section-head-center">
            <div className="eyebrow eyebrow-purple">PACKAGES</div>
            <h2>Choose the support you need</h2>
            <p className="text-muted">Your ₹{fee} consultation fee is 100% adjusted against whichever package you select.</p>
          </div>
          <div className="grid-3 packages-grid">
            {SITE_CONFIG.packages.map((pk) => (
              <article className={`package-card ${pk.featured ? 'featured' : ''}`} key={pk.id}>
                <div className="package-badge">{pk.badge}</div>
                <h3 className="package-name">{pk.name}</h3>
                <div className="package-desc">{pk.desc}</div>
                <div className="package-price">{pk.price}</div>
                <div className="package-items">
                  {pk.items.map((it) => (
                    <div className="package-item" key={it}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none', marginTop: 2 }}>
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                      <span>{it}</span>
                    </div>
                  ))}
                </div>
                <button type="button" className="package-btn" onClick={() => openConsultPopup({ pkg: pk })}>
                  Choose {pk.name}
                </button>
              </article>
            ))}
          </div>
          <p className="package-footnote">{SITE_CONFIG.packageFootnote}</p>
        </section>

        {/* INLINE CONSULTATION SECTION */}
        <section id="consult" className="container section-consult" ref={consultRef}>
          <div className="consult-card">
            <div className="consult-info">
              <div className="eyebrow">TALK TO US</div>
              <h2>Book Your Project Consultation</h2>
              <p className="text-muted">
                Share your details and reserve a 1-on-1 slot with our developer consultant for ₹{fee}. We&apos;ll walk you
                through live demos, packages, and training options.
              </p>

              <div className="steps-list">
                {[
                  { n: 1, t: 'Enter your name, WhatsApp & course' },
                  { n: 2, t: `Pay ₹${fee} securely via Razorpay` },
                  { n: 3, t: 'Get instant WhatsApp demo & roadmap' }
                ].map((s, i) => (
                  <div className={`step-row ${step === 'done' || i === 0 ? 'active' : ''}`} key={s.n}>
                    <span className="step-num">{s.n}</span>
                    <span className="step-title">{s.t}</span>
                  </div>
                ))}
              </div>

              <div className="trust-box">
                <strong>₹{fee} Booking Fee Guarantee:</strong> {SITE_CONFIG.bookingFee.policySummary}{' '}
                {waDigits && (
                  <div style={{ marginTop: 8 }}>
                    <a
                      href={whatsappFabHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 700, textDecoration: 'none' }}
                    >
                      Questions before booking? WhatsApp {SITE_CONFIG.contact.whatsappDisplay} →
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="consult-form-wrap">
              <ConsultationFlow idPrefix="inline" nameInputRef={inlineNameInputRef} {...sharedConsultProps} />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="container section-faq">
          <h2 className="faq-heading">Questions students ask</h2>
          <div className="faq-list">
            {CATALOG_DATA.faqs.map((f) => (
              <details className="faq-item" key={f.q}>
                <summary>
                  <span>{f.q}</span>
                  <span className="faq-plus" aria-hidden="true">
                    +
                  </span>
                </summary>
                <div className="faq-answer">{f.a}</div>
              </details>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="section-dark">
          <div className="container final-cta">
            <h2>Your final year project deserves more than just a submission.</h2>
            <p className="text-light-muted">
              Pick a real project, learn how it works with a dedicated developer, and walk into your viva ready.
            </p>
            <div className="final-cta-actions">
              <button type="button" className="btn btn-primary btn-cta-pulse" onClick={() => openConsultPopup()}>
                Book ₹{fee} Consultation →
              </button>
              <a
                href="/projects"
                className="btn btn-outline-light"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/projects');
                }}
              >
                Explore all 30 projects
              </a>
            </div>
          </div>
        </section>
        </>
        )}

        {isProjectsPage && (
        <>
          <section className="container section-pad projects-page-hero" id="hero-section" ref={heroRef}>
            <div className="projects-page-top">
              <button type="button" className="link-btn" onClick={() => navigate('/')}>
                ← Back to home
              </button>
            </div>
            <div className="section-head-narrow">
              <div className="eyebrow">FULL PROJECT CATALOG</div>
              <h1 className="projects-page-title">All 30 final year projects</h1>
              <p className="text-muted">
                Browse Business Software &amp; CRM, Web &amp; Mobile Apps, and AI &amp; Machine Learning. Filter by
                category or tech stack, then book a ₹{fee} consultation to shortlist yours.
              </p>
            </div>
            <div className="projects-page-cta-row">
              <button type="button" className="btn btn-primary btn-cta-pulse" onClick={() => openConsultPopup()}>
                Book ₹{fee} Consultation →
              </button>
              <button type="button" className="btn btn-outline" onClick={() => goHomeSection('#packages')}>
                Compare Packages
              </button>
            </div>
          </section>

          <section id="projects" className="container section-pad-sm">
            <div className="catalog-top">
              <div className="section-head-narrow">
                <div className="eyebrow">SEARCH &amp; FILTER</div>
                <h2>Find your exact project fit</h2>
              </div>
              <div className="catalog-search-wrap">
                <label htmlFor="project-search" className="sr-only">
                  Search projects by title, type, or tech stack
                </label>
                <input
                  id="project-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, type, or tech (e.g. Flutter, Next.js, AI)..."
                />
              </div>
            </div>

            <div className="chips-bar" role="tablist" aria-label="Project categories">
              {CATALOG_DATA.categories.map((c) => {
                const count =
                  c === 'All'
                    ? CATALOG_DATA.projects.length
                    : CATALOG_DATA.projects.filter((p) => p.cat === c).length;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={cat === c}
                    className={`chip-btn ${cat === c ? 'active' : ''}`}
                    onClick={() => setCat(c)}
                  >
                    {c} ({count})
                  </button>
                );
              })}
            </div>

            {techFilter && (
              <div className="tech-filter-bar">
                <span>
                  Filtered by tech: <strong>{techFilter}</strong>
                </span>
                <button type="button" className="link-btn" onClick={() => setTechFilter('')}>
                  Clear filter
                </button>
              </div>
            )}

            <div className="catalog-meta-row">
              <div className="catalog-meta">
                {filteredProjects.length
                  ? `Showing ${filteredProjects.length} of ${CATALOG_DATA.projects.length} projects`
                  : 'No projects match that filter. Try clearing the search or technology filter.'}
              </div>
              <div className="catalog-quick-links">
                <button type="button" className="link-btn" onClick={() => openConsultPopup()}>
                  Book ₹{fee} Consultation →
                </button>
              </div>
            </div>

            <div className="grid-3 projects-grid">
              {filteredProjects.map((p, idx) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  priority={idx < 3}
                  onView={handleViewProject}
                  onEnquire={(proj) => openConsultPopup({ project: proj.t })}
                />
              ))}
            </div>

            <div className="tech-coverage-block">
              <div className="tech-coverage-head">
                <div>
                  <div className="eyebrow">RECOMMENDED TECHNOLOGY COVERAGE</div>
                  <h3>Supported Tech Stacks (Click any stack to filter projects)</h3>
                </div>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    setCat('All');
                    setTechFilter('');
                    setSearch('');
                  }}
                >
                  Show all 30 projects
                </button>
              </div>
              <div className="tech-coverage-grid">
                {CATALOG_DATA.techCoverage.map((item) => (
                  <button
                    key={item.tech}
                    type="button"
                    className={`tech-card ${techFilter === item.filterKey ? 'active' : ''}`}
                    onClick={() => {
                      setTechFilter((prev) => (prev === item.filterKey ? '' : item.filterKey));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <div className="tech-card-title">{item.tech}</div>
                    <div className="tech-card-sub">{item.suitable}</div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="container section-consult" ref={consultRef}>
            <div className="consult-card consult-card-compact">
              <div className="consult-info">
                <div className="eyebrow">READY TO SHORTLIST?</div>
                <h2>Book ₹{fee} consultation after browsing</h2>
                <p className="text-muted">
                  Same Razorpay booking · fee 100% adjusted in package · WhatsApp demo same day.
                </p>
              </div>
              <div className="consult-form-wrap">
                <ConsultationFlow idPrefix="projects-inline" nameInputRef={inlineNameInputRef} {...sharedConsultProps} />
              </div>
            </div>
          </section>
        </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            © {brand} · {SITE_CONFIG.tagline}
          </div>
          <div className="footer-links">
            <button type="button" className="footer-link-btn" onClick={() => setPolicyModal('privacy')}>
              Privacy Policy
            </button>
            <button type="button" className="footer-link-btn" onClick={() => setPolicyModal('terms')}>
              Terms
            </button>
            <button type="button" className="footer-link-btn" onClick={() => setPolicyModal('refund')}>
              Refund Policy
            </button>
            {waDigits && (
              <a href={whatsappFabHref} target="_blank" rel="noopener noreferrer">
                WhatsApp ({SITE_CONFIG.contact.whatsappDisplay})
              </a>
            )}
            <a href={`mailto:${SITE_CONFIG.contact.email}`}>{SITE_CONFIG.contact.email}</a>
            {SITE_CONFIG.social.instagram && (
              <a href={SITE_CONFIG.social.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            )}
            {SITE_CONFIG.social.linkedin && (
              <a href={SITE_CONFIG.social.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </footer>

      {/* WHATSAPP FAB */}
      <a
        href={whatsappFabHref}
        className="whatsapp-fab"
        aria-label="Chat on WhatsApp"
        target={waDigits ? '_blank' : undefined}
        rel={waDigits ? 'noopener noreferrer' : undefined}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z" />
        </svg>
      </a>

      {/* MOBILE STICKY CONVERSION BAR */}
      {showMobileSticky && !consultModalOpen && (
        <div className="mobile-sticky-cta">
          <div className="mobile-sticky-copy">
            <strong>Book consultation</strong>
            <span>₹{fee} · adjusted in package</span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-cta-pulse mobile-sticky-btn"
            onClick={() => openConsultPopup()}
          >
            Book ₹{fee} →
          </button>
        </div>
      )}

      {/* BOOK ₹11 CONSULTATION POPUP MODAL */}
      {consultModalOpen && (
        <div
          id="consult-modal"
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consult-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !payBusy) setConsultModalOpen(false);
          }}
        >
          <div className="modal-panel modal-panel-consult">
            <button
              type="button"
              className="modal-close"
              aria-label="Close consultation booking popup"
              onClick={() => {
                if (!payBusy) setConsultModalOpen(false);
              }}
            >
              ×
            </button>

            {step !== 'done' && (
              <>
                <h3 id="consult-modal-title" className="popup-head-title">
                  Book Your Project Consultation
                </h3>
                <p className="popup-head-sub">
                  1-on-1 developer demo, project shortlisting &amp; roadmap tailored for your degree. ₹{fee} booking fee is
                  100% adjusted in your package.
                </p>
              </>
            )}

            <ConsultationFlow idPrefix="popup" nameInputRef={modalNameInputRef} {...sharedConsultProps} />
          </div>
        </div>
      )}

      {/* PROJECT DETAILS MODAL */}
      {selectedProjectModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProjectModal(null);
          }}
        >
          <div className="modal-panel">
            <button
              type="button"
              className="modal-close"
              aria-label="Close project details"
              onClick={() => setSelectedProjectModal(null)}
            >
              ×
            </button>
            {selectedProjectModal.image && (
              <img className="modal-hero-img" src={selectedProjectModal.image} alt={selectedProjectModal.t} />
            )}
            <div className="eyebrow">
              #{String(selectedProjectModal.no).padStart(2, '0')} · {selectedProjectModal.cat}
            </div>
            <h3 id="modal-project-title">{selectedProjectModal.t}</h3>
            <p className="text-muted">{selectedProjectModal.d}</p>

            <div className="modal-meta-row">
              <div>
                <strong>Type:</strong> {selectedProjectModal.type}
              </div>
              <div>
                <strong>Tech Stack:</strong> {selectedProjectModal.tech}
              </div>
              <div>
                <strong>Timeline:</strong> {selectedProjectModal.duration}
              </div>
            </div>

            <div className="modal-cols">
              <div>
                <h4>Key Modules</h4>
                <ul>
                  {selectedProjectModal.modules.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Included Deliverables</h4>
                <ul>
                  {selectedProjectModal.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={() => openConsultPopup({ project: selectedProjectModal.t })}
              >
                Enquire &amp; Book ₹{fee} Slot →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEGAL / POLICY MODAL */}
      {policyModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="policy-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPolicyModal(null);
          }}
        >
          <div className="modal-panel modal-panel-sm">
            <button
              type="button"
              className="modal-close"
              aria-label="Close policy dialog"
              onClick={() => setPolicyModal(null)}
            >
              ×
            </button>
            <h3 id="policy-modal-title">{policyContent[policyModal].title}</h3>
            <div className="policy-body">
              {policyContent[policyModal].paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
