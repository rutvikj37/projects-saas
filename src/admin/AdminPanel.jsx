import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SITE_CONFIG } from '../config.js';

const TOKEN_STORAGE = 'tx_admin_token';
const BRAND = SITE_CONFIG.brandName;

const STATUS_META = {
  new: { label: 'New', cls: 'st-new' },
  contacted: { label: 'Contacted', cls: 'st-contacted' },
  follow_up: { label: 'Follow up', cls: 'st-follow' },
  converted: { label: 'Converted', cls: 'st-converted' },
  not_interested: { label: 'Not interested', cls: 'st-lost' }
};

function timeAgo(iso) {
  if (!iso) return '';
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit'
  });
}

function isTodayIST(iso) {
  if (!iso) return false;
  const f = (d) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return f(new Date(iso)) === f(new Date());
}

function waNumber(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  return d.length === 10 ? `91${d}` : d;
}

function waLink(lead) {
  const first = String(lead.name || '').trim().split(/\s+/)[0] || '';
  const msg =
    lead.status === 'paid'
      ? `Hi ${first}, this is the ${BRAND} team. Thank you for booking the ₹11 final year project consultation (ID ${lead.inquiry_id}). Is now a good time to talk about your ${lead.course} project?`
      : `Hi ${first}, this is the ${BRAND} team. You started booking a final year project consultation for ${lead.course}. Can I help you complete it or answer any questions?`;
  return `https://wa.me/${waNumber(lead.phone)}?text=${encodeURIComponent(msg)}`;
}

async function api(path, token, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(opts.headers || {}) }
  });
  if (opts.raw) {
    if (!res.ok) throw Object.assign(new Error('Request failed'), { status: res.status });
    return res;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: res.status });
  return data;
}

/* ---------------- Login ---------------- */

function Login({ onLogin, error, busy }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const ready = email.trim() && password;
  return (
    <div className="ad-login">
      <form
        className="ad-login-card"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) onLogin(email.trim(), password);
        }}
      >
        <img src={SITE_CONFIG.logoImageUrl} alt="" width="44" height="44" />
        <h1>{BRAND} Admin</h1>
        <p>Log in to see your leads.</p>
        <input
          type="email"
          autoComplete="username"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
        />
        <input
          type="password"
          autoComplete="current-password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <div className="ad-error">{error}</div>}
        <button type="submit" className="ad-btn ad-btn-primary" disabled={busy || !ready}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </div>
  );
}

/** Every detail the student filled in, plus booking and ad-source info. Empty fields are skipped. */
function LeadDetails({ lead }) {
  const t = lead.tracking || {};
  const groups = [
    {
      title: 'Student details',
      rows: [
        ['Full name', lead.name],
        ['WhatsApp / Mobile', lead.phone ? `+${waNumber(lead.phone)}` : ''],
        ['Course', lead.course],
        ['Project interested in', lead.project],
        ['Package selected', lead.selected_package],
        ['Budget', lead.budget && !/^not decided/i.test(lead.budget) ? lead.budget : '']
      ]
    },
    {
      title: 'Booking & payment',
      rows: [
        ['Booking ID', lead.inquiry_id],
        ['Payment', lead.status === 'paid' ? `Paid ₹${(lead.amount_paise || 1100) / 100}` : 'Not paid'],
        ['Payment ID', lead.payment_id],
        ['Razorpay order ID', lead.order_id],
        ['Form filled at', fmtDate(lead.created_at)],
        ['Paid at', fmtDate(lead.paid_at)],
        ['Payment tries', lead.payment_attempts ? String(lead.payment_attempts) : '']
      ]
    },
    {
      title: 'Where they came from',
      rows: [
        ['Page', t.landing_page === 'lp' ? 'Meta ad landing page (/lp/)' : 'Main website'],
        ['Headline shown', t.variant],
        ['Came from Meta ad', t.fbclid || t.fbc ? 'Yes' : ''],
        ['UTM source', t.utm_source],
        ['UTM medium', t.utm_medium],
        ['UTM campaign', t.utm_campaign],
        ['UTM content (ad)', t.utm_content],
        ['Referrer', t.referrer]
      ]
    }
  ];

  return (
    <div className="ad-details">
      {groups.map((g) => {
        const rows = g.rows.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '');
        if (!rows.length) return null;
        return (
          <div key={g.title} className="ad-details-group">
            <h4>{g.title}</h4>
            <dl>
              {rows.map(([k, v]) => (
                <div key={k} className="ad-details-row">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Lead card ---------------- */

function LeadCard({ lead, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const meta = STATUS_META[lead.lead_status] || STATUS_META.new;
  const notes = Array.isArray(lead.notes) ? lead.notes : [];

  async function save(patch) {
    setSaving(true);
    try {
      await onUpdate(lead.inquiry_id, patch);
      if (patch.note) setNote('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className={`ad-lead ${lead.status === 'paid' && lead.lead_status === 'new' ? 'is-new' : ''}`}>
      <div className="ad-lead-top">
        <div className="ad-lead-who">
          <h3>{lead.name}</h3>
          <div className="ad-lead-sub">
            <span className="ad-tag">{lead.course}</span>
            <a href={`tel:+${waNumber(lead.phone)}`} className="ad-phone">
              +{waNumber(lead.phone)}
            </a>
          </div>
        </div>
        <div className="ad-lead-right">
          {lead.status === 'paid' ? (
            <span className="ad-pay ad-pay-ok">₹{(lead.amount_paise || 1100) / 100} paid</span>
          ) : (
            <span className="ad-pay ad-pay-no">Not paid</span>
          )}
          <span className="ad-time" title={fmtDate(lead.paid_at || lead.created_at)}>
            {timeAgo(lead.paid_at || lead.created_at)}
          </span>
        </div>
      </div>

      <LeadDetails lead={lead} />

      {lead.status !== 'paid' && (
        <div className="ad-attempt">
          {lead.last_payment_event
            ? lead.last_payment_event.event === 'failed'
              ? `❌ Payment failed${lead.last_payment_event.reason ? `: ${lead.last_payment_event.reason}` : ''}`
              : '🚪 Opened payment, then closed it'
            : '⏳ Filled form, payment not completed'}
          {lead.payment_attempts > 1 ? ` · ${lead.payment_attempts} tries` : ''}
          {lead.last_payment_event ? ` · ${timeAgo(lead.last_payment_event.at)}` : ''}
        </div>
      )}

      <div className="ad-lead-actions">
        <a className="ad-btn ad-btn-wa" href={waLink(lead)} target="_blank" rel="noopener noreferrer"
          onClick={() => lead.lead_status === 'new' && save({ lead_status: 'contacted' })}>
          WhatsApp
        </a>
        <a className="ad-btn ad-btn-ghost" href={`tel:+${waNumber(lead.phone)}`}>
          Call
        </a>
        <select
          className={`ad-status ${meta.cls}`}
          value={lead.lead_status}
          disabled={saving}
          onChange={(e) => save({ lead_status: e.target.value })}
          aria-label="Lead status"
        >
          {Object.entries(STATUS_META).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <button type="button" className="ad-btn ad-btn-ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          Notes{notes.length ? ` (${notes.length})` : ''}
        </button>
      </div>

      {open && (
        <div className="ad-notes">
          {notes.length === 0 && <p className="ad-muted">No notes yet.</p>}
          {notes
            .slice()
            .reverse()
            .map((n, i) => (
              <div key={i} className="ad-note">
                <p>{n.text}</p>
                <small>{fmtDate(n.at)}</small>
              </div>
            ))}
          <form
            className="ad-note-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) save({ note: note.trim() });
            }}
          >
            <input
              type="text"
              placeholder="e.g. Wants PHP project, call back at 6 PM"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={1000}
            />
            <button type="submit" className="ad-btn ad-btn-primary" disabled={saving || !note.trim()}>
              Add
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

/* ---------------- Panel ---------------- */

export default function AdminPanel() {
  const [key, setKey] = useState(() => {
    try {
      return sessionStorage.getItem(TOKEN_STORAGE) || '';
    } catch {
      return '';
    }
  });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('paid'); // paid | unpaid | all
  const [statusFilter, setStatusFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [q, setQ] = useState('');
  const [lastLoaded, setLastLoaded] = useState(null);

  const logout = useCallback(() => {
    try {
      const t = sessionStorage.getItem(TOKEN_STORAGE);
      if (t) fetch('/api/admin/logout', { method: 'POST', headers: { Authorization: `Bearer ${t}` } }).catch(() => {});
      sessionStorage.removeItem(TOKEN_STORAGE);
    } catch {}
    setKey('');
    setData(null);
  }, []);

  const load = useCallback(
    async (k = key, { quiet = false } = {}) => {
      if (!k) return;
      if (!quiet) setLoading(true);
      try {
        const d = await api('/api/admin/bookings', k);
        setData(d);
        setError('');
        setLastLoaded(new Date());
        try {
          sessionStorage.setItem(TOKEN_STORAGE, k);
        } catch {}
        setKey(k);
      } catch (err) {
        if (err.status === 401) {
          // Saved login expired (e.g. server restarted): just show the login form, no error
          logout();
          if (!quiet && k !== key) setError(err.message);
          else setError('');
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    },
    [key, logout]
  );

  useEffect(() => {
    if (key) load(key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-refresh every 60s so new paid leads show up without reloading
  useEffect(() => {
    if (!data) return;
    const t = setInterval(() => load(key, { quiet: true }), 60000);
    return () => clearInterval(t);
  }, [data, key, load]);

  async function login(email, password) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) throw new Error(d.error || 'Login failed.');
      await load(d.token);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  async function updateLead(inquiryId, patch) {
    try {
      const res = await api('/api/admin/lead-update', key, {
        method: 'POST',
        body: JSON.stringify({ inquiry_id: inquiryId, ...patch })
      });
      setData((d) => ({
        ...d,
        bookings: d.bookings.map((b) => (b.inquiry_id === inquiryId ? res.booking : b))
      }));
    } catch (err) {
      setError(err.message);
      if (err.status === 401) logout();
    }
  }

  async function exportCsv() {
    try {
      const res = await api('/api/admin/bookings?format=csv', key, { raw: true });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  }

  const bookings = data?.bookings || [];

  const stats = useMemo(() => {
    const paid = bookings.filter((b) => b.status === 'paid');
    return {
      today: paid.filter((b) => isTodayIST(b.paid_at || b.created_at)).length,
      paid: paid.length,
      newLeads: paid.filter((b) => b.lead_status === 'new').length,
      converted: paid.filter((b) => b.lead_status === 'converted').length,
      unpaid: bookings.length - paid.length
    };
  }, [bookings]);

  const courses = useMemo(() => [...new Set(bookings.map((b) => b.course).filter(Boolean))].sort(), [bookings]);

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return bookings.filter((b) => {
      if (tab === 'paid' && b.status !== 'paid') return false;
      if (tab === 'unpaid' && b.status === 'paid') return false;
      if (statusFilter && b.lead_status !== statusFilter) return false;
      if (courseFilter && b.course !== courseFilter) return false;
      if (!term) return true;
      return [b.name, b.phone, b.inquiry_id, b.course, b.tracking?.utm_campaign, b.tracking?.utm_content]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term));
    });
  }, [bookings, tab, statusFilter, courseFilter, q]);

  if (!data) {
    return <Login onLogin={login} error={error} busy={loading} />;
  }

  return (
    <div className="ad-app">
      <header className="ad-header">
        <div className="ad-wrap ad-header-inner">
          <div className="ad-brand">
            <img src={SITE_CONFIG.logoImageUrl} alt="" width="28" height="28" />
            <span>{BRAND} · Leads</span>
          </div>
          <div className="ad-header-actions">
            <button type="button" className="ad-btn ad-btn-dark" onClick={() => load(key)} disabled={loading}>
              {loading ? 'Loading…' : '↻ Refresh'}
            </button>
            <button type="button" className="ad-btn ad-btn-dark" onClick={exportCsv}>
              ⬇ CSV
            </button>
            <button type="button" className="ad-btn ad-btn-dark" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="ad-wrap">
        {error && (
          <div className="ad-error" role="alert">
            {error}
          </div>
        )}

        <section className="ad-stats">
          <div className="ad-stat">
            <strong>{stats.today}</strong>
            <span>Paid today</span>
          </div>
          <div className="ad-stat ad-stat-hot">
            <strong>{stats.newLeads}</strong>
            <span>New, not contacted</span>
          </div>
          <div className="ad-stat">
            <strong>{stats.paid}</strong>
            <span>Total paid leads</span>
          </div>
          <div className="ad-stat">
            <strong>{stats.converted}</strong>
            <span>Converted</span>
          </div>
          <div className="ad-stat">
            <strong>{stats.unpaid}</strong>
            <span>Filled form, not paid</span>
          </div>
        </section>

        <section className="ad-toolbar">
          <div className="ad-tabs" role="tablist">
            {[
              ['paid', `Paid (${stats.paid})`],
              ['unpaid', `Not paid (${stats.unpaid})`],
              ['all', `All (${bookings.length})`]
            ].map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k}
                className={`ad-tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>
                {label}
              </button>
            ))}
          </div>
          <div className="ad-filters">
            <input type="search" placeholder="Search name, phone, ID, campaign…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
              <option value="">All statuses</option>
              {Object.entries(STATUS_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} aria-label="Filter by course">
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </section>

        <section className="ad-list">
          {visible.length === 0 ? (
            <div className="ad-empty">
              {bookings.length === 0
                ? 'No leads yet. They will appear here as soon as someone books from the landing page.'
                : q || statusFilter || courseFilter
                  ? 'No leads match these filters.'
                  : tab === 'paid'
                    ? `No paid leads yet.${stats.unpaid ? ` ${stats.unpaid} filled the form but didn't pay: see the "Not paid" tab.` : ''}`
                    : tab === 'unpaid'
                      ? 'Everyone who filled the form has paid.'
                      : 'No leads yet.'}
            </div>
          ) : (
            visible.map((lead) => <LeadCard key={lead.inquiry_id} lead={lead} onUpdate={updateLead} />)
          )}
        </section>

        <p className="ad-foot">
          Updates every minute{lastLoaded ? ` · last loaded ${lastLoaded.toLocaleTimeString('en-IN')}` : ''}
        </p>
      </main>
    </div>
  );
}
