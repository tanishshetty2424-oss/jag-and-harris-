import { useState } from 'react';
import { Check, ArrowRight } from '@phosphor-icons/react';
import { toast } from 'sonner';

interface FooterSectionProps {
  onNavigate: (sectionId: string) => void;
}

/**
 * Sudden High-Contrast Velvet Obsidian Couture Footer (#11100E).
 * Anchors the bottom of the JAGS & HARIS experience with crisp champagne-ivory ink
 * and pure perfume navigation links.
 */
export function FooterSection({ onNavigate }: FooterSectionProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error' | 'success'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setErrorMsg('');
    setStatus('submitting');

    window.setTimeout(() => {
      setStatus('success');
      setEmail('');
      toast.success('Subscribed to JAGS & HARIS private releases.');
    }, 450);
  };

  return (
    <footer
      className="relative z-[30]"
      style={{
        backgroundColor: 'var(--contrast-obsidian-bg)',
        color: 'var(--contrast-obsidian-ink)',
      }}
    >
      {/* Private Batch Releases Signup */}
      <div
        className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-20 border-b"
        style={{ borderColor: 'var(--contrast-obsidian-border)' }}
      >
        <div className="max-w-[540px]">
          <h2
            className="font-display font-normal leading-[1.12]"
            style={{
              fontSize: 'clamp(1.85rem, 3vw, 2.65rem)',
              color: 'var(--contrast-obsidian-ink)',
            }}
          >
            Private Batch Releases
          </h2>
          <p
            className="mt-3 text-[15px] leading-[1.65]"
            style={{ color: 'var(--contrast-obsidian-muted)' }}
          >
            Receive quiet notices when numbered seasonal harvests leave the cellar.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-7 flex flex-col gap-2">
            <label
              htmlFor="atelier-email"
              className="text-[13px] font-medium"
              style={{ color: 'var(--contrast-obsidian-ink)' }}
            >
              Email address
            </label>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="atelier-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'error') {
                    setStatus('idle');
                    setErrorMsg('');
                  }
                }}
                aria-invalid={status === 'error'}
                aria-describedby="atelier-email-help atelier-email-error"
                placeholder="collector@domain.com"
                className="w-full sm:flex-1 min-h-[48px] h-12 px-4 text-[15px] border"
                style={{
                  backgroundColor: 'var(--contrast-obsidian-surface)',
                  color: 'var(--contrast-obsidian-ink)',
                  borderColor:
                    status === 'error'
                      ? 'var(--contrast-obsidian-gold)'
                      : 'var(--contrast-obsidian-border)',
                  borderRadius: 'var(--radius-control)',
                }}
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="btn-tactile h-12 px-6 inline-flex items-center justify-center gap-2 text-[14px] font-semibold tracking-[0.08em] uppercase"
                style={{
                  backgroundColor: 'var(--contrast-obsidian-ink)',
                  color: 'var(--contrast-obsidian-bg)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                {status === 'submitting' ? (
                  <span>Saving...</span>
                ) : status === 'success' ? (
                  <>
                    <Check size={16} weight="bold" aria-hidden="true" />
                    <span>Joined</span>
                  </>
                ) : (
                  <>
                    <span>Subscribe</span>
                    <ArrowRight size={15} weight="light" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>

            <p
              id="atelier-email-help"
              className="text-[12px]"
              style={{ color: 'var(--contrast-obsidian-muted)' }}
            >
              Quarterly dispatches only. Unsubscribe with one click.
            </p>

            {status === 'error' && (
              <p
                id="atelier-email-error"
                role="alert"
                className="text-[13px] font-medium"
                style={{ color: 'var(--contrast-obsidian-gold)' }}
              >
                {errorMsg}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Architectural Footer Links */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <span
            className="font-display text-[24px] tracking-[0.14em] font-semibold"
            style={{ color: 'var(--contrast-obsidian-ink)' }}
          >
            JAGS{' '}
            <span className="italic font-normal" style={{ color: 'var(--contrast-obsidian-gold)' }}>
              &amp;
            </span>{' '}
            HARIS
          </span>
          <p
            className="mt-3 text-[13px] max-w-[36ch] leading-[1.65]"
            style={{ color: 'var(--contrast-obsidian-muted)' }}
          >
            Haute Parfumerie boutique dedicated to cold-macerated extraits, wild saffron, smoked
            resins, and quiet skin sillage.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-[14px]"
        >
          <div>
            <h3 className="font-medium" style={{ color: 'var(--contrast-obsidian-ink)' }}>
              Parfums
            </h3>
            <ul
              className="mt-2 space-y-0.5"
              style={{ color: 'var(--contrast-obsidian-muted)' }}
            >
              <li>
                <a
                  href="#collection"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('collection');
                  }}
                  className="min-h-[44px] inline-flex items-center hover:underline"
                >
                  The Collection
                </a>
              </li>
              <li>
                <a
                  href="#discovery"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('discovery');
                  }}
                  className="min-h-[44px] inline-flex items-center hover:underline"
                >
                  Discovery Coffret
                </a>
              </li>
              <li>
                <a
                  href="#concierge"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('concierge');
                  }}
                  className="min-h-[44px] inline-flex items-center hover:underline"
                >
                  Scent Finder
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium" style={{ color: 'var(--contrast-obsidian-ink)' }}>
              Composition
            </h3>
            <ul
              className="mt-2 space-y-0.5"
              style={{ color: 'var(--contrast-obsidian-muted)' }}
            >
              <li>
                <a
                  href="#scent"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('scent');
                  }}
                  className="min-h-[44px] inline-flex items-center hover:underline"
                >
                  Anatomy of the Scent
                </a>
              </li>
              <li>
                <a
                  href="#atelier"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('atelier');
                  }}
                  className="min-h-[44px] inline-flex items-center hover:underline"
                >
                  Cold Maceration
                </a>
              </li>
              <li>
                <a
                  href="#olfactory"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('olfactory');
                  }}
                  className="min-h-[44px] inline-flex items-center hover:underline"
                >
                  Raw Ingredients
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium" style={{ color: 'var(--contrast-obsidian-ink)' }}>
              Client Care
            </h3>
            <ul
              className="mt-3 space-y-2.5"
              style={{ color: 'var(--contrast-obsidian-muted)' }}
            >
              <li style={{ color: 'var(--contrast-obsidian-gold)' }}>
                Order now and get delivered today.
              </li>
              <li>Complimentary Cap Monogram</li>
              <li>Complimentary 2 mL Atelier Vial</li>
            </ul>
          </div>
        </nav>
      </div>

      <div
        className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-6 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px]"
        style={{
          borderColor: 'var(--contrast-obsidian-border)',
          color: 'var(--contrast-obsidian-muted)',
        }}
      >
        <p>© 2026 JAGS &amp; HARIS Parfums. All rights reserved.</p>
        <p>All prices listed in Indian Rupees (INR). Same-day courier dispatch available.</p>
      </div>
    </footer>
  );
}
