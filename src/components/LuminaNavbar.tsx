import { useState } from 'react';
import { List, X } from '@phosphor-icons/react';

interface LuminaNavbarProps {
  bagCount: number;
  onOpenBag: () => void;
  onNavigateBeat: (beatIndex: number) => void;
  onNavigateSection: (sectionId: string) => void;
}

/**
 * Faithful Lumina Top Navigation Bar for JAGS & HARIS.
 * Frosted translucent porcelain glass (#FCFAF8/40 backdrop-blur-md) with crisp
 * Cormorant Garamond wordmark left, tracked uppercase navigation links, and
 * bordered Boutique / Bag button on the right.
 */
export function LuminaNavbar({
  bagCount,
  onOpenBag,
  onNavigateBeat,
  onNavigateSection,
}: LuminaNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleBeat = (idx: number) => {
    setMobileOpen(false);
    onNavigateBeat(idx);
  };

  const handleSection = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-[60] border-b"
      style={{
        backgroundColor: 'rgba(252, 250, 248, 0.42)',
        backdropFilter: 'blur(14px) saturate(140%)',
        borderColor: 'rgba(26, 25, 24, 0.06)',
        color: 'var(--ink-primary)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 py-3.5 md:py-5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: JAGS & HARIS Lumina Serif Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleBeat(0);
          }}
          className="min-h-[44px] inline-flex items-center font-serif font-medium text-[17px] sm:text-[24px] tracking-[0.20em] sm:tracking-[0.26em] uppercase leading-none shrink-0 whitespace-nowrap"
          style={{ color: 'var(--ink-primary)' }}
        >
          JAGS &amp; HARIS
        </a>

        {/* Desktop Right Navigation (Exact Lumina Rhythm) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-10 lg:gap-12">
          <button
            type="button"
            onClick={() => handleBeat(1)}
            className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[11px] font-bold tracking-[0.28em] uppercase hover:text-[#8B7355]"
            style={{ color: 'var(--ink-primary)' }}
          >
            The Accord
          </button>

          <button
            type="button"
            onClick={() => handleBeat(2)}
            className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[11px] font-bold tracking-[0.28em] uppercase hover:text-[#8B7355]"
            style={{ color: 'var(--ink-primary)' }}
          >
            The Essence
          </button>

          <button
            type="button"
            onClick={() => handleSection('collection')}
            className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[11px] font-bold tracking-[0.28em] uppercase hover:text-[#8B7355]"
            style={{ color: 'var(--ink-primary)' }}
          >
            Archive
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag with ${bagCount} items`}
            className="btn-tactile min-h-[44px] px-6 border font-sans text-[11px] font-bold tracking-[0.28em] uppercase hover:bg-[#1A1918] hover:text-[#FCFAF8] hover:border-[#1A1918]"
            style={{
              borderColor: 'rgba(26, 25, 24, 0.22)',
              color: 'var(--ink-primary)',
            }}
          >
            {bagCount > 0 ? `Boutique (${bagCount})` : 'Boutique'}
          </button>
        </nav>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag with ${bagCount} items`}
            className="btn-tactile min-h-[44px] px-3.5 border font-sans text-[11px] font-bold tracking-[0.18em] uppercase whitespace-nowrap shrink-0"
            style={{
              borderColor: 'rgba(26, 25, 24, 0.22)',
              color: 'var(--ink-primary)',
            }}
          >
            Bag ({bagCount})
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="btn-tactile min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center shrink-0"
            style={{ color: 'var(--ink-primary)' }}
          >
            {mobileOpen ? (
              <X size={20} weight="light" aria-hidden="true" />
            ) : (
              <List size={20} weight="light" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t px-6 py-5 flex flex-col gap-1"
          style={{
            backgroundColor: '#FCFAF8',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {[
            { label: 'The Accord', action: () => handleBeat(1) },
            { label: 'The Essence', action: () => handleBeat(2) },
            { label: 'Exclusive Archive', action: () => handleSection('collection') },
            { label: 'Raw Notes & Coffret', action: () => handleSection('notes') },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="btn-tactile min-h-[44px] text-left font-sans text-[12px] font-bold tracking-[0.24em] uppercase border-b"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
