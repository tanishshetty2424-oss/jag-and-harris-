import { useState } from 'react';
import { toast } from 'sonner';
import { SAME_DAY_DELIVERY_NOTE } from '../data/perfumes';

interface LuminaFooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenBag: () => void;
}

function InstagramBrandIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-[38px] h-[38px]" aria-hidden="true">
      <defs>
        <radialGradient id="jh-ig-grad-1" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="11.5" fill="url(#jh-ig-grad-1)" />
      <rect
        x="11"
        y="11"
        width="26"
        height="26"
        rx="7"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.2"
      />
      <circle cx="24" cy="24" r="6" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
      <circle cx="31.5" cy="16.5" r="1.9" fill="#FFFFFF" />
    </svg>
  );
}

function FacebookBrandIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-[38px] h-[38px]" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#1877F2" />
      <path
        fill="#FFFFFF"
        d="M32.56 30.36l.98-6.36h-6.1v-4.13c0-1.74.85-3.44 3.59-3.44h2.78v-5.42s-2.52-.43-4.93-.43c-5.03 0-8.32 3.05-8.32 8.57v4.85h-5.59v6.36h5.59v15.37a22.17 22.17 0 0 0 6.88 0V30.36h5.12z"
      />
    </svg>
  );
}

function WhatsappBrandIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-[38px] h-[38px]" aria-hidden="true">
      <path
        fill="#25D366"
        d="M24 2C11.85 2 2 11.85 2 24c0 3.88 1.01 7.66 2.94 11L2 46l11.27-2.95A21.9 21.9 0 0 0 24 46c12.15 0 22-9.85 22-22S36.15 2 24 2z"
      />
      <path
        fill="#FFFFFF"
        d="M34.97 30.88c-.46 1.29-2.66 2.47-3.68 2.62-.94.14-2.16.2-3.48-.22-.8-.26-1.83-.6-3.15-1.17-5.54-2.39-9.16-7.97-9.44-8.34-.27-.37-2.25-3-2.25-5.72 0-2.72 1.43-4.06 1.93-4.61.5-.55 1.1-.69 1.47-.69.37 0 .74.01 1.06.02.34.02.8-.13 1.25.95.46 1.1 1.56 3.82 1.7 4.1.14.28.23.6.05.97-.18.37-.28.6-.55.92-.28.32-.58.72-.83.97-.27.27-.56.57-.24 1.12.32.55 1.43 2.36 3.07 3.82 2.11 1.88 3.89 2.46 4.44 2.74.55.28.87.23 1.2-.14.32-.37 1.38-1.61 1.75-2.16.37-.55.74-.46 1.24-.28.51.18 3.22 1.52 3.77 1.8.55.28.92.41 1.06.64.14.23.14 1.34-.32 2.63z"
      />
    </svg>
  );
}

// Placeholder social destinations (set href strings whenever live handles are ready)
const SOCIAL_PLATFORMS = [
  { id: 'instagram', label: 'Instagram', href: '', Icon: InstagramBrandIcon },
  { id: 'facebook', label: 'Facebook', href: '', Icon: FacebookBrandIcon },
  { id: 'whatsapp', label: 'WhatsApp', href: '', Icon: WhatsappBrandIcon },
] as const;

/**
 * Warm Espresso Salon Footer (#1C1510) seamlessly continuing the sunlit Coffret stage,
 * matching the site-wide Cormorant Garamond (light) + Plus Jakarta Sans (clean regular) system.
 */
export function LuminaFooter({ onNavigateSection, onOpenBag }: LuminaFooterProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setSubmitted(true);
    setEmail('');
    toast.success("Welcome to the JAG & HARRY'S Inner Circle.");
  };

  return (
    <footer
      id="lumina-footer"
      className="relative z-[25] py-24 md:py-28 px-6 md:px-16"
      style={{
        backgroundColor: 'var(--bg-footer)',
        color: 'var(--footer-ink)',
      }}
    >
      {/* Top Row: Newsletter Left + Two Clean Columns Right */}
      <div
        className="max-w-7xl mx-auto pb-16 border-b flex flex-col md:flex-row justify-between gap-14"
        style={{ borderColor: 'var(--footer-border)' }}
      >
        <div className="max-w-md w-full">
          <h3 className="font-serif text-3xl sm:text-4xl font-light leading-tight tracking-[0.01em]">
            Join the Inner Circle.
          </h3>
          <p
            className="mt-4 font-sans text-[12px] font-light tracking-[0.10em] leading-relaxed"
            style={{ color: 'var(--footer-muted)' }}
          >
            Subscribe for private batch releases, complimentary cap engraving, and priority
            courier access. {SAME_DAY_DELIVERY_NOTE}
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 pb-2 border-b flex items-center justify-between gap-4"
            style={{ borderColor: 'rgba(245, 239, 231, 0.30)' }}
          >
            <label htmlFor="inner-circle-email" className="sr-only">
              Email Address
            </label>
            <input
              id="inner-circle-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="flex-1 min-h-[44px] bg-transparent outline-none font-sans text-[13px] font-light tracking-[0.08em] text-[#FAF6F0] placeholder:text-[#FAF6F0]/45"
            />
            <button
              type="submit"
              className="btn-tactile min-h-[44px] px-2 font-sans text-[11px] font-medium tracking-[0.24em] uppercase hover:text-[#E8D2AC]"
              style={{ color: 'var(--footer-ink)' }}
            >
              {submitted ? 'JOINED' : 'SUBMIT'}
            </button>
          </form>
        </div>

        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-12 sm:gap-20 font-sans text-[11px] font-normal tracking-[0.20em] uppercase"
        >
          <div>
            <h4 className="font-medium" style={{ color: '#C9AE82' }}>
              Explore
            </h4>
            <ul className="mt-4 space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('top')}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#E8D2AC]"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('collection')}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#E8D2AC]"
                >
                  Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('notes')}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#E8D2AC]"
                >
                  Ingredients
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('discovery')}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#E8D2AC]"
                >
                  Discovery Set
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium" style={{ color: '#C9AE82' }}>
              Client Care
            </h4>
            <ul className="mt-4 space-y-1">
              <li>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#E8D2AC]"
                >
                  Same-Day Delivery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#E8D2AC]"
                >
                  Cap Monogram
                </button>
              </li>
              <li
                className="min-h-[44px] inline-flex items-center"
                style={{ color: 'var(--footer-muted)' }}
              >
                Prices in INR
              </li>
            </ul>
          </div>
        </nav>
      </div>

      {/* Bottom Row: Colossal Light Serif JAG & HARRY'S Wordmark + Social Icons & Copyright */}
      <div className="max-w-7xl mx-auto pt-14 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <p
          className="font-serif font-light leading-[0.86] tracking-[0.02em] uppercase opacity-90 select-none whitespace-nowrap"
          style={{ fontSize: 'clamp(2.4rem, 7.6vw, 7.8rem)' }}
        >
          JAG &amp; HARRY&apos;S
        </p>

        <div className="flex flex-col items-start md:items-end gap-5 shrink-0">
          <div aria-label="Social platforms" className="flex items-center gap-3.5">
            {SOCIAL_PLATFORMS.map(({ id, label, href, Icon }) => {
              const hasHref = href.trim().length > 0;
              return (
                <a
                  key={id}
                  href={hasHref ? href : '#lumina-footer'}
                  target={hasHref ? '_blank' : undefined}
                  rel={hasHref ? 'noopener noreferrer' : undefined}
                  aria-label={`JAG & HARRY'S on ${label}`}
                  title={label}
                  onClick={(e) => {
                    if (!hasHref) e.preventDefault();
                  }}
                  className="btn-tactile w-12 h-12 inline-flex items-center justify-center rounded-full transition-transform duration-200 hover:scale-110 drop-shadow-[0_6px_14px_rgba(0,0,0,0.38)]"
                >
                  <Icon />
                </a>
              );
            })}
          </div>

          <p
            className="font-sans text-[10px] font-light tracking-[0.22em] uppercase"
            style={{ color: 'var(--footer-subtle)' }}
          >
            © 2026 JAG &amp; HARRY&apos;S. ALL RIGHTS RESERVED.
          </p>
        </div>
      </div>
    </footer>
  );
}
