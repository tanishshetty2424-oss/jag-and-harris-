import { useEffect, useState } from 'react';
import { List, X } from '@phosphor-icons/react';

interface LuminaNavbarProps {
  bagCount: number;
  onOpenBag: () => void;
  onNavigateBeat: (beatIndex: number) => void;
  onNavigateSection: (sectionId: string) => void;
}

/**
 * Adaptive Editorial Top Navbar for JAGS & HARIS:
 *   - Clear customer-first section links: Collections, Ingredients, Discovery Set, and boxed Boutique.
 *   - Bright luminous ivory ink (#FAF6F0) and crisp bright Boutique frame over dark photographic stages;
 *     glides smoothly into warm porcelain glass (#F6F0E8) with espresso ink (#241A14) over light spreads.
 */
export function LuminaNavbar({
  bagCount,
  onOpenBag,
  onNavigateBeat,
  onNavigateSection,
}: LuminaNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [overDarkStage, setOverDarkStage] = useState(true);
  const [atVeryTop, setAtVeryTop] = useState(true);

  useEffect(() => {
    const checkSurface = () => {
      setAtVeryTop(window.scrollY < 32);
      const archiveEl =
        document.getElementById('anchor-collection') ?? document.getElementById('collection');
      const coffretEl =
        document.getElementById('anchor-discovery') ?? document.getElementById('discovery');
      if (!archiveEl) {
        setOverDarkStage(window.scrollY < window.innerHeight * 0.9);
        return;
      }
      const archiveRect = archiveEl.getBoundingClientRect();
      const coffretRect = coffretEl ? coffretEl.getBoundingClientRect() : null;
      const isOverHero = archiveRect.top > 74;
      const isOverCoffretOrFooter = coffretRect ? coffretRect.top <= 74 : false;
      setOverDarkStage(isOverHero || isOverCoffretOrFooter);
    };
    checkSurface();
    window.addEventListener('scroll', checkSurface, { passive: true });
    window.addEventListener('resize', checkSurface);
    return () => {
      window.removeEventListener('scroll', checkSurface);
      window.removeEventListener('resize', checkSurface);
    };
  }, []);

  const handleBeat = (idx: number) => {
    setMobileOpen(false);
    onNavigateBeat(idx);
  };

  const handleSection = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  const inkColor = overDarkStage ? '#FFFFFF' : '#241A14';
  const navLinkColor = overDarkStage ? '#FAF6F0' : '#241A14';
  const borderCol = overDarkStage ? 'rgba(255, 252, 247, 0.86)' : 'rgba(36, 26, 20, 0.44)';
  const navTextShadow = overDarkStage ? '0 1px 14px rgba(18, 12, 8, 0.46)' : 'none';

  return (
    <header
      className="fixed top-0 left-0 right-0 z-[60]"
      style={{
        backgroundColor: overDarkStage
          ? atVeryTop
            ? 'transparent'
            : 'rgba(28, 21, 16, 0.40)'
          : 'rgba(246, 240, 232, 0.80)',
        backdropFilter: overDarkStage
          ? atVeryTop
            ? 'none'
            : 'blur(12px)'
          : 'blur(16px) saturate(135%)',
        borderBottom: overDarkStage
          ? atVeryTop
            ? '1px solid transparent'
            : '1px solid rgba(250, 246, 240, 0.12)'
          : '1px solid rgba(36, 26, 20, 0.08)',
        color: inkColor,
        transition:
          'background-color 280ms ease-out, color 240ms ease-out, border-color 240ms ease-out',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 py-3.5 md:py-5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: JAG & HARRY'S Light Editorial Serif Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleBeat(0);
          }}
          className="min-h-[44px] inline-flex items-center font-serif font-light text-[17px] sm:text-[21px] tracking-[0.20em] sm:tracking-[0.26em] uppercase leading-none shrink-0 whitespace-nowrap"
          style={{ color: inkColor, textShadow: navTextShadow }}
        >
          JAG &amp; HARRY&apos;S
        </a>

        {/* Desktop Right Navigation: Clear Customer-First Section Links + Bright Boxed Boutique */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-9 lg:gap-11">
          <button
            type="button"
            onClick={() => handleSection('collection')}
            className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[11px] font-normal tracking-[0.28em] uppercase hover:opacity-75"
            style={{ color: navLinkColor, textShadow: navTextShadow }}
          >
            Collections
          </button>

          <button
            type="button"
            onClick={() => handleSection('notes')}
            className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[11px] font-normal tracking-[0.28em] uppercase hover:opacity-75"
            style={{ color: navLinkColor, textShadow: navTextShadow }}
          >
            Ingredients
          </button>

          <button
            type="button"
            onClick={() => handleSection('discovery')}
            className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[11px] font-normal tracking-[0.28em] uppercase hover:opacity-75"
            style={{ color: navLinkColor, textShadow: navTextShadow }}
          >
            Discovery Set
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open boutique shopping bag with ${bagCount} items`}
            className={`btn-tactile min-h-[44px] px-7 border font-sans text-[11px] font-normal tracking-[0.28em] uppercase ${
              overDarkStage
                ? 'hover:bg-[#FAF6F0] hover:text-[#241A14] hover:border-[#FAF6F0]'
                : 'hover:bg-[#241A14] hover:text-[#FAF6F0] hover:border-[#241A14]'
            }`}
            style={{
              borderColor: borderCol,
              backgroundColor: overDarkStage ? 'rgba(255, 252, 247, 0.08)' : 'transparent',
              color: inkColor,
              boxShadow: overDarkStage ? '0 0 0 1px rgba(255, 252, 247, 0.14)' : 'none',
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
            aria-label={`Open boutique shopping bag with ${bagCount} items`}
            className="btn-tactile min-h-[44px] px-3.5 border font-sans text-[10.5px] font-normal tracking-[0.22em] uppercase whitespace-nowrap shrink-0"
            style={{
              borderColor: borderCol,
              backgroundColor: overDarkStage ? 'rgba(255, 252, 247, 0.08)' : 'transparent',
              color: inkColor,
            }}
          >
            {bagCount > 0 ? `Boutique (${bagCount})` : 'Boutique'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="btn-tactile min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center shrink-0"
            style={{ color: inkColor }}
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
            backgroundColor: '#1C1510',
            borderColor: 'rgba(250, 246, 240, 0.14)',
          }}
        >
          {[
            { label: 'Collections', action: () => handleSection('collection') },
            { label: 'Ingredients', action: () => handleSection('notes') },
            { label: 'Discovery Set', action: () => handleSection('discovery') },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="btn-tactile min-h-[44px] text-left font-sans text-[11.5px] font-normal tracking-[0.26em] uppercase border-b"
              style={{
                borderColor: 'rgba(250, 246, 240, 0.12)',
                color: '#FAF6F0',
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
