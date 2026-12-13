import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useReducedMotion } from 'motion/react';
import { ShoppingBag, Sun, Moon, List, X, Heart } from '@phosphor-icons/react';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  bagCount: number;
  wishlistCount: number;
  onOpenBag: () => void;
  onOpenWishlist: () => void;
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'scent', label: 'The Scent' },
  { id: 'collection', label: 'Collection' },
  { id: 'concierge', label: 'Scent Finder' },
  { id: 'olfactory', label: 'Ingredients' },
  { id: 'discovery', label: 'Discovery' },
];

/**
 * Cinema-Pure Navigation System:
 * - ZERO navbar and ZERO floating dock while inside the Hero (scrollY < 58vh), so the
 *   colossal JAGS & HARIS Hero opens like an uninterrupted Parisian flagship film poster.
 * - Once scrolled past the Hero:
 *     * Scrolling down hides the full bar cleanly into a unified frosted obsidian corner dock (Menu | Bag).
 *     * Scrolling up, clicking Menu, moving cursor to top edge (<= 52px), or keyboard focus
 *       glides down the full frosted JAGS & HARIS navigation bar with complete wordmark intact.
 */
export function Header({
  theme,
  onToggleTheme,
  bagCount,
  wishlistCount,
  onOpenBag,
  onOpenWishlist,
  onNavigate,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [inHero, setInHero] = useState(true);
  const [barOpen, setBarOpen] = useState(false);
  const lastScrollYRef = useRef(0);
  const { scrollYProgress } = useScroll();
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const currY = window.scrollY;
      const prevY = lastScrollYRef.current;
      const delta = currY - prevY;
      lastScrollYRef.current = currY;

      const heroThreshold = Math.max(420, window.innerHeight * 0.62);
      const stillInHero = currY < heroThreshold;
      setInHero(stillInHero);

      if (stillInHero) {
        setBarOpen(false);
        setMobileMenuOpen(false);
      } else if (delta > 6) {
        setBarOpen(false);
        setMobileMenuOpen(false);
      } else if (delta < -10) {
        setBarOpen(true);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const heroThreshold = Math.max(420, window.innerHeight * 0.62);
      if (e.clientY <= 52 && window.scrollY >= heroThreshold) {
        setBarOpen(true);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  // Full bar shows ONLY past the Hero when summoned (or on keyboard focus / mobile menu open)
  const showFullBar = (!inHero && barOpen) || mobileMenuOpen;
  // Unified frosted obsidian corner dock shows past the Hero whenever full bar is tucked away
  const showCornerDock = !inHero && !showFullBar;

  return (
    <>
      <header
        onFocus={() => setBarOpen(true)}
        aria-hidden={!showFullBar}
        className="fixed top-0 left-0 right-0 z-[40] h-[72px] border-b"
        style={{
          transform: showFullBar ? 'translate3d(0, 0, 0)' : 'translate3d(0, -106%, 0)',
          opacity: showFullBar ? 1 : 0,
          pointerEvents: showFullBar ? 'auto' : 'none',
          backgroundColor: 'var(--bg-header)',
          backdropFilter: 'blur(20px) saturate(160%)',
          borderColor: 'var(--border-hairline)',
          transition:
            'transform 360ms cubic-bezier(0.23, 1, 0.32, 1), opacity 240ms ease-out',
        }}
      >
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 lg:px-14 flex items-center justify-between gap-2 sm:gap-6">
          {/* Complete JAGS & HARIS Wordmark (never awkwardly toggled off while bar is visible) */}
          <a
            href="#hero"
            tabIndex={showFullBar ? 0 : -1}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('hero');
            }}
            className="min-h-[44px] inline-flex items-center gap-1 sm:gap-1.5 font-display text-[17px] sm:text-[22px] tracking-[0.10em] sm:tracking-[0.16em] font-semibold leading-none shrink-0"
            style={{ color: 'var(--ink-primary)' }}
          >
            <span>JAGS</span>
            <span className="italic font-normal" style={{ color: 'var(--gold-text)' }}>
              &amp;
            </span>
            <span>HARIS</span>
          </a>

          {/* Desktop Single-Row Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-9">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                tabIndex={showFullBar ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.id);
                }}
                className="tab-underline min-h-[44px] inline-flex items-center text-[15px] font-semibold tracking-[0.08em]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Frameless Couture Actions */}
          <div className="flex items-center gap-0 sm:gap-2 shrink-0">
            <button
              type="button"
              tabIndex={showFullBar ? 0 : -1}
              onClick={onOpenWishlist}
              aria-label={`View saved editions (${wishlistCount})`}
              className="btn-tactile relative w-11 h-11 flex items-center justify-center"
              style={{
                color: wishlistCount > 0 ? 'var(--gold-accent)' : 'var(--ink-primary)',
              }}
            >
              <Heart size={19} weight={wishlistCount > 0 ? 'fill' : 'light'} aria-hidden="true" />
              {wishlistCount > 0 && (
                <span
                  className="absolute top-1.5 right-1 min-w-[16px] h-[16px] px-1 text-[11px] font-semibold tabular-nums flex items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--gold-accent)',
                    color: '#FAF7F2',
                  }}
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              tabIndex={showFullBar ? 0 : -1}
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Switch to Parisian alabaster salon'
                  : 'Switch to candlelit evening salon'
              }
              className="btn-tactile w-11 h-11 flex items-center justify-center"
              style={{ color: 'var(--ink-primary)' }}
            >
              {theme === 'dark' ? (
                <Sun size={19} weight="light" aria-hidden="true" />
              ) : (
                <Moon size={19} weight="light" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              tabIndex={showFullBar ? 0 : -1}
              onClick={onOpenBag}
              aria-label={`Open shopping bag with ${bagCount} items`}
              className="btn-tactile btn-primary ml-0.5 sm:ml-1 h-11 px-3 sm:px-5 inline-flex items-center gap-1.5 sm:gap-2 text-[14px] font-semibold tracking-[0.08em]"
            >
              <ShoppingBag size={16} weight="light" aria-hidden="true" />
              <span>Bag</span>
              <span className="tabular-nums opacity-90">({bagCount})</span>
            </button>

            <button
              type="button"
              tabIndex={showFullBar ? 0 : -1}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="btn-tactile lg:hidden w-11 h-11 flex items-center justify-center"
              style={{ color: 'var(--ink-primary)' }}
            >
              {mobileMenuOpen ? (
                <X size={20} weight="light" aria-hidden="true" />
              ) : (
                <List size={20} weight="light" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Hairline Champagne-Gold Scroll Progress Indicator */}
        {!reduce && showFullBar && (
          <motion.div
            aria-hidden="true"
            className="absolute left-0 right-0 bottom-0 h-[1.5px] origin-left pointer-events-none"
            style={{
              scaleX: scrollYProgress,
              backgroundColor: 'var(--gold-accent)',
            }}
          />
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-b px-5 py-6 flex flex-col gap-2"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.id);
                }}
                className="min-h-[44px] flex items-center text-[18px] font-medium border-b"
                style={{
                  color: 'var(--ink-primary)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Unified Frosted Deep Mineral Teal Corner Dock (appears ONLY past the Hero when bar is hidden) */}
      <div
        aria-hidden={!showCornerDock}
        className="fixed top-5 right-5 sm:right-8 z-[42] inline-flex items-center border"
        style={{
          transform: showCornerDock ? 'translate3d(0, 0, 0)' : 'translate3d(0, -18px, 0)',
          opacity: showCornerDock ? 1 : 0,
          pointerEvents: showCornerDock ? 'auto' : 'none',
          backgroundColor: 'rgba(19, 35, 34, 0.88)',
          backdropFilter: 'blur(20px) saturate(160%)',
          borderColor: 'rgba(245, 240, 232, 0.20)',
          borderRadius: 'var(--radius-control)',
          transition: 'transform 300ms cubic-bezier(0.23, 1, 0.32, 1), opacity 240ms ease-out',
        }}
      >
        <button
          type="button"
          tabIndex={showCornerDock ? 0 : -1}
          onClick={() => setBarOpen(true)}
          aria-label="Show navigation bar"
          className="btn-tactile h-11 px-4 inline-flex items-center gap-2 text-[14px] font-semibold tracking-[0.08em]"
          style={{ color: '#F5F0E8' }}
        >
          <List size={16} weight="light" aria-hidden="true" />
          <span>Menu</span>
        </button>

        <span
          aria-hidden="true"
          className="w-[1px] h-5"
          style={{ backgroundColor: 'rgba(245, 240, 232, 0.22)' }}
        />

        <button
          type="button"
          tabIndex={showCornerDock ? 0 : -1}
          onClick={onOpenBag}
          aria-label={`Open shopping bag with ${bagCount} items`}
          className="btn-tactile h-11 px-4 inline-flex items-center gap-2 text-[14px] font-semibold tracking-[0.06em]"
          style={{ color: '#DFD2BE' }}
        >
          <ShoppingBag size={15} weight="light" aria-hidden="true" />
          <span className="tabular-nums">({bagCount})</span>
        </button>
      </div>
    </>
  );
}
