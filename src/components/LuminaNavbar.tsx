import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { List, X } from '@phosphor-icons/react';
import { SAME_DAY_DELIVERY_NOTE } from '../data/perfumes';

interface LuminaNavbarProps {
  bagCount: number;
  onOpenBag: () => void;
  onNavigateBeat: (beatIndex: number) => void;
  onNavigateSection: (sectionId: string) => void;
}

/**
 * Adaptive Editorial Top Navbar for JAG & HARRY'S:
 *   - Desktop (>= 1024px): Clear section links (Collections, Ingredients, Discovery Set) + bright boxed Boutique.
 *   - Mobile & Tablet (< 1024px): Uncluttered 3-point top bar (Wordmark, Boutique, Menu) + airy full-viewport
 *     warm-espresso velvet salon menu overlay (zero tablet wrapping, zero claustrophobic dropdown slicing).
 */
export function LuminaNavbar({
  bagCount,
  onOpenBag,
  onNavigateBeat,
  onNavigateSection,
}: LuminaNavbarProps) {
  const reduce = useReducedMotion();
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

  // Close mobile salon overlay on Escape or resize to desktop
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const handleBeat = (idx: number) => {
    setMobileOpen(false);
    onNavigateBeat(idx);
  };

  const handleSection = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  const isDarkInkSurface = overDarkStage || mobileOpen;
  const inkColor = isDarkInkSurface ? '#FFFFFF' : '#241A14';
  const navLinkColor = isDarkInkSurface ? '#FAF6F0' : '#241A14';
  const borderCol = isDarkInkSurface ? 'rgba(255, 252, 247, 0.86)' : 'rgba(36, 26, 20, 0.44)';
  const navTextShadow = isDarkInkSurface && !mobileOpen ? '0 1px 14px rgba(18, 12, 8, 0.46)' : 'none';

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-[60]"
        style={{
          backgroundColor: mobileOpen
            ? 'transparent'
            : overDarkStage
            ? atVeryTop
              ? 'transparent'
              : 'rgba(28, 21, 16, 0.44)'
            : 'rgba(246, 240, 232, 0.84)',
          backdropFilter: mobileOpen
            ? 'none'
            : overDarkStage
            ? atVeryTop
              ? 'none'
              : 'blur(12px)'
            : 'blur(16px) saturate(135%)',
          borderBottom: mobileOpen
            ? '1px solid transparent'
            : overDarkStage
            ? atVeryTop
              ? '1px solid transparent'
              : '1px solid rgba(250, 246, 240, 0.12)'
            : '1px solid rgba(36, 26, 20, 0.08)',
          color: inkColor,
          transition:
            'background-color 280ms ease-out, color 240ms ease-out, border-color 240ms ease-out',
        }}
      >
        <div
          className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-3.5 lg:py-5 flex items-center justify-between gap-3"
          style={{ paddingTop: 'max(14px, env(safe-area-inset-top))' }}
        >
          {/* Left: JAG & HARRY'S Light Editorial Serif Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleBeat(0);
            }}
            className="min-h-[44px] inline-flex items-center font-serif font-light text-[16px] sm:text-[19px] lg:text-[21px] tracking-[0.20em] sm:tracking-[0.24em] lg:tracking-[0.26em] uppercase leading-none shrink-0 whitespace-nowrap"
            style={{ color: inkColor, textShadow: navTextShadow }}
          >
            JAG &amp; HARRY&apos;S
          </a>

          {/* Desktop Right Navigation (>= 1024px so tablets never wrap or clip!) */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-10 xl:gap-11">
            <button
              type="button"
              onClick={() => handleSection('collection')}
              className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[11px] font-normal tracking-[0.28em] uppercase whitespace-nowrap hover:opacity-75"
              style={{ color: navLinkColor, textShadow: navTextShadow }}
            >
              Collections
            </button>

            <button
              type="button"
              onClick={() => handleSection('notes')}
              className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[11px] font-normal tracking-[0.28em] uppercase whitespace-nowrap hover:opacity-75"
              style={{ color: navLinkColor, textShadow: navTextShadow }}
            >
              Ingredients
            </button>

            <button
              type="button"
              onClick={() => handleSection('discovery')}
              className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[11px] font-normal tracking-[0.28em] uppercase whitespace-nowrap hover:opacity-75"
              style={{ color: navLinkColor, textShadow: navTextShadow }}
            >
              Discovery Set
            </button>

            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Open boutique shopping bag with ${bagCount} items`}
              className={`btn-tactile min-h-[44px] px-7 border font-sans text-[11px] font-normal tracking-[0.28em] uppercase whitespace-nowrap ${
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

          {/* Mobile & Tablet Actions (< 1024px) */}
          <div className="flex lg:hidden items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenBag();
              }}
              aria-label={`Open boutique shopping bag with ${bagCount} items`}
              className="btn-tactile min-h-[44px] px-4 border font-sans text-[10px] sm:text-[10.5px] font-normal tracking-[0.22em] uppercase whitespace-nowrap shrink-0"
              style={{
                borderColor: borderCol,
                backgroundColor: isDarkInkSurface ? 'rgba(255, 252, 247, 0.08)' : 'transparent',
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
                <X size={21} weight="light" aria-hidden="true" />
              ) : (
                <List size={21} weight="light" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Airy Full-Viewport Mobile & Tablet Salon Navigation Overlay (< 1024px) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-salon-menu"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[55] lg:hidden flex flex-col justify-between px-7 sm:px-12 pt-28 pb-10 backdrop-blur-2xl"
            style={{
              backgroundColor: 'rgba(22, 15, 11, 0.96)',
              paddingBottom: 'max(40px, env(safe-area-inset-bottom))',
            }}
          >
            <nav aria-label="Mobile navigation" className="my-auto flex flex-col">
              {[
                { label: 'Home', action: () => handleBeat(0) },
                { label: 'Collections', action: () => handleSection('collection') },
                { label: 'Ingredients', action: () => handleSection('notes') },
                { label: 'Discovery Set', action: () => handleSection('discovery') },
              ].map((item, idx) => (
                <motion.button
                  key={item.label}
                  type="button"
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.38,
                    delay: reduce ? 0 : 0.05 + idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={item.action}
                  className="btn-tactile min-h-[68px] py-3 text-left font-serif font-light text-[34px] sm:text-[42px] leading-none tracking-[0.03em] border-b flex items-center justify-between hover:text-[#E8D2AC]"
                  style={{
                    borderColor: 'rgba(245, 239, 231, 0.10)',
                    color: '#FAF6F0',
                  }}
                >
                  <span>{item.label}</span>
                  <span
                    className="font-serif italic text-[16px] tabular-nums"
                    style={{ color: 'rgba(232, 210, 172, 0.65)' }}
                  >
                    0{idx + 1}
                  </span>
                </motion.button>
              ))}
            </nav>

            <div className="pt-8 flex flex-col gap-3">
              <p
                className="font-serif italic font-light text-[17px]"
                style={{ color: '#E8D2AC' }}
              >
                {SAME_DAY_DELIVERY_NOTE}
              </p>
              <p
                className="font-sans text-[10px] font-light tracking-[0.28em] uppercase"
                style={{ color: 'rgba(245, 239, 231, 0.48)' }}
              >
                Haute Parfumerie · Prices in INR
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
