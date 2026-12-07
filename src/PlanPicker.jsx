import React from 'react';
import { SITE_CONFIG } from './config.js';
import './plan-picker.css';

const PLANS = SITE_CONFIG.packages || [];

function priceNumber(price) {
  return Number(String(price || '').replace(/[^\d]/g, '')) || 0;
}

/** Text saved with the lead, e.g. "Project with Source Code (₹5,000), PPT & Viva Presentation (₹2,000) · Total ₹7,000". */
export function planSummary(ids) {
  const chosen = PLANS.filter((p) => ids.includes(p.id));
  if (!chosen.length) return '';
  const total = chosen.reduce((sum, p) => sum + priceNumber(p.price), 0);
  return `${chosen.map((p) => `${p.name} (${p.price}${p.priceNote ? ` ${p.priceNote}` : ''})`).join(', ')} · Total ₹${total.toLocaleString('en-IN')}`;
}

/** Checkbox list of plans: students can tick more than one (all optional). */
export default function PlanPicker({ value, onChange, idPrefix = 'plan', compact = false }) {
  const chosen = PLANS.filter((p) => value.includes(p.id));
  const total = chosen.reduce((sum, p) => sum + priceNumber(p.price), 0);
  const perPerson = chosen.some((p) => p.priceNote);

  function toggle(id) {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  }

  return (
    <fieldset className={`pp ${compact ? 'pp-compact' : ''}`}>
      <legend className="pp-legend">
        What do you need? <span>(optional, select multiple)</span>
      </legend>
      <div className="pp-list">
        {PLANS.map((p) => {
          const checked = value.includes(p.id);
          return (
            <label key={p.id} htmlFor={`${idPrefix}-${p.id}`} className={`pp-item ${checked ? 'is-checked' : ''}`}>
              <input id={`${idPrefix}-${p.id}`} type="checkbox" checked={checked} onChange={() => toggle(p.id)} />
              <span className="pp-name">{p.name}</span>
              <span className="pp-price">
                {p.price}
                {p.priceNote && <small> {p.priceNote}</small>}
              </span>
            </label>
          );
        })}
      </div>
      {chosen.length > 0 && (
        <p className="pp-total">
          Total: <strong>₹{total.toLocaleString('en-IN')}</strong>
          {perPerson && <span> (certificate is per person)</span>}
        </p>
      )}
    </fieldset>
  );
}
