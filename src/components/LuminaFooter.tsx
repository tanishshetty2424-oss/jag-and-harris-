import { useState } from 'react';
import { toast } from 'sonner';
import { SAME_DAY_DELIVERY_NOTE } from '../data/perfumes';

interface LuminaFooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenBag: () => void;
}

/**
 * Exact Lumina Editorial Footer (#1A1918 Charcoal Salon, #F8F6F0 Warm Ivory, #8B7355 Bronze Headers)
 * featuring "Join the Inner Circle." minimal bottom-bordered newsletter, clean 2-column index,
 * and colossal light Cormorant Garamond "JAGS & HARIS" wordmark across the bottom.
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
    toast.success('Welcome to the JAGS & HARIS Inner Circle.');
  };

  return (
    <footer
      id="lumina-footer"
      className="relative z-[25] py-24 md:py-32 px-6 md:px-16"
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
          <h3 className="font-serif text-3xl sm:text-4xl font-light leading-tight">
            Join the Inner Circle.
          </h3>
          <p
            className="mt-4 font-sans text-[12px] tracking-[0.12em] leading-relaxed"
            style={{ color: 'var(--footer-muted)' }}
          >
            Subscribe for private batch releases, complimentary cap engraving, and priority
            courier access. {SAME_DAY_DELIVERY_NOTE}
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 pb-2 border-b flex items-center justify-between gap-4"
            style={{ borderColor: 'rgba(248, 246, 240, 0.30)' }}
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
              className="flex-1 min-h-[44px] bg-transparent outline-none font-sans text-[13px] tracking-[0.08em] text-[#F8F6F0] placeholder:text-[#F8F6F0]/40"
            />
            <button
              type="submit"
              className="btn-tactile min-h-[44px] px-2 font-sans text-[12px] font-bold tracking-[0.22em] uppercase hover:text-[#C4A358]"
              style={{ color: 'var(--footer-ink)' }}
            >
              {submitted ? 'JOINED' : 'SUBMIT'}
            </button>
          </form>
        </div>

        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-12 sm:gap-20 font-sans text-[12px] tracking-[0.16em] uppercase"
        >
          <div>
            <h4 className="font-bold" style={{ color: 'var(--gold-text)' }}>
              Explore
            </h4>
            <ul className="mt-4 space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('top')}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#C4A358]"
                >
                  The House
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('collection')}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#C4A358]"
                >
                  Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('notes')}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#C4A358]"
                >
                  Raw Notes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('discovery')}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#C4A358]"
                >
                  Coffret
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold" style={{ color: 'var(--gold-text)' }}>
              Client Care
            </h4>
            <ul className="mt-4 space-y-1">
              <li>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#C4A358]"
                >
                  Same-Day Delivery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="btn-tactile min-h-[44px] inline-flex items-center uppercase hover:text-[#C4A358]"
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

      {/* Bottom Row: Colossal Light Serif JAGS & HARIS Wordmark + Copyright */}
      <div className="max-w-7xl mx-auto pt-14 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <p
          className="font-serif font-light leading-[0.82] tracking-tighter uppercase opacity-90 select-none"
          style={{ fontSize: 'clamp(3.2rem, 10.5vw, 10.5rem)' }}
        >
          JAGS &amp; HARIS
        </p>

        <p
          className="font-sans text-[10px] tracking-[0.22em] uppercase shrink-0"
          style={{ color: 'var(--footer-subtle)' }}
        >
          © 2026 JAGS &amp; HARIS. ALL RIGHTS RESERVED.
        </p>
      </div>
    </footer>
  );
}
