import type { ReactElement } from 'react';
import { trustBrands } from '../data/landing.content';

const marks: Record<string, ReactElement> = {
  Andina: (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="13" stroke="#0D4A2F" strokeWidth="2.4" />
      <path d="M16 8v16M8 16h16" stroke="#0D4A2F" strokeWidth="2.4" />
    </svg>
  ),
  Verbena: (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="6" stroke="#0D4A2F" strokeWidth="2.4" />
      <path d="M11 16l4 4 7-8" stroke="#0D4A2F" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  ),
  'Quindío Co.': (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 4l12 7v10l-12 7L4 21V11z" stroke="#0D4A2F" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  ),
  Cumbre: (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M6 24V8l10 8 10-8v16" stroke="#0D4A2F" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  ),
  Solar: (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="12" stroke="#0D4A2F" strokeWidth="2.4" />
      <circle cx="16" cy="16" r="4.5" fill="#0D4A2F" />
    </svg>
  ),
  Macondo: (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M5 27L16 5l11 22" stroke="#0D4A2F" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M10 27L16 15l6 12" stroke="#0D4A2F" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  ),
};

export function TrustLogos() {
  return (
    <section className="logos">
      <div className="wrap">
        <p className="lbl reveal">Usado por empresas en todo Colombia</p>
        <div className="logo-row reveal">
          {trustBrands.map((brand) => (
            <div className="brand" key={brand.name}>
              {marks[brand.name]}
              <span>{brand.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
