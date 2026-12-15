import { useState } from 'react';
import { FacebookLogo, InstagramLogo, WhatsappLogo } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { SAME_DAY_DELIVERY_NOTE } from '../data/perfumes';

interface LuminaFooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenBag: () => void;
}

// Placeholder social destinations (set href strings whenever live handles are ready)
const SOCIAL_PLATFORMS = [
  { id: 'instagram', label: 'Instagram', href: '', Icon: InstagramLogo },
  { id: 'facebook', label: 'Facebook', href: '', Icon: FacebookLogo },
  { id: 'whatsapp', label: 'WhatsApp', href: '', Icon: WhatsappLogo },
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
          <div aria-label="Social platforms" className="flex items-center gap-3">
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
                  className="btn-tactile w-11 h-11 border inline-flex items-center justify-center transition-colors duration-200 hover:border-[#C9AE82] hover:text-[#E8D2AC]"
                  style={{
                    borderColor: 'rgba(245, 239, 231, 0.22)',
                    color: 'rgba(250, 246, 240, 0.84)',
                  }}
                >
                  <Icon size={19} weight="light" aria-hidden="true" />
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
