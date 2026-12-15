import { forwardRef, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ArrowRight, CaretUp } from '@phosphor-icons/react';
import {
  formatInr,
  SAME_DAY_DELIVERY_NOTE,
  type PerfumeProduct,
  type SizeOption,
} from '../data/perfumes';
import type { BottleOrbitRef } from '../three/GlobalBottleCanvas';

interface LuminaScrollStageProps {
  perfumes: PerfumeProduct[];
  activePerfume: PerfumeProduct;
  onSelectPerfume: (perfume: PerfumeProduct) => void;
  onExploreCollection: () => void;
  onBuyNow: (perfume: PerfumeProduct, size: SizeOption) => void;
  orbitRef: React.MutableRefObject<BottleOrbitRef>;
}

/**
 * Unified Full-Viewport (100svh / 100vh) Sunlit Stone 3D Hero for ALL Screen Sizes (Phones, Tablets & Desktops):
 *   - Layer z-[4]: Full-bleed photographic chiseled travertine rock stage, warm plaster wall & crimson roses.
 *   - Layer z-[15]: Live 3D frosted burgundy bottle + 5 tilted archival story prints (GlobalBottleCanvas)
 *     framing responsively across phones, tablets, and desktops with touch-drag 3D spin!
 *   - Layer z-[24]: Airy Hero Floor Bar (AYZOR / TURKISH OUD | italic ₹2,899, BUY NOW, clean COLLECTIONS,
 *     and transparent bulleted scroll-up CHECK OTHER SCENTS list) that vanishes cleanly as Collections rises.
 */
export const LuminaScrollStage = forwardRef<HTMLElement, LuminaScrollStageProps>(
  function LuminaScrollStage(
    {
      perfumes,
      activePerfume,
      onSelectPerfume,
      onExploreCollection,
      onBuyNow,
      orbitRef,
    },
    ref
  ) {
    const reduce = useReducedMotion();
    const defaultSize = activePerfume.sizes[0];

    const { scrollY } = useScroll();
    const [dockInteractive, setDockInteractive] = useState(true);
    const [scentsOpen, setScentsOpen] = useState(false);
    const scentsMenuRef = useRef<HTMLDivElement>(null);

    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

    // Smoothly vanish Hero floor controls in place as Collections begins rising into view
    const dockOpacity = useTransform(scrollY, [0, 180], [1, 0]);
    const dockY = useTransform(scrollY, [0, 180], reduce ? [0, 0] : [0, 14]);
    const heroStageVisible = useTransform(scrollY, [vh * 0.78, vh * 1.02], [1, 0]);

    useEffect(() => {
      const unsub = scrollY.on('change', (latest) => {
        const active = latest < 130;
        setDockInteractive(active);
        if (!active) setScentsOpen(false);
      });
      return () => unsub();
    }, [scrollY]);

    // Close the expandable Other Scents list on outside click or Escape
    useEffect(() => {
      if (!scentsOpen) return;
      const onPointerDown = (e: PointerEvent) => {
        if (scentsMenuRef.current && !scentsMenuRef.current.contains(e.target as Node)) {
          setScentsOpen(false);
        }
      };
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setScentsOpen(false);
      };
      window.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('keydown', onKeyDown);
      return () => {
        window.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('keydown', onKeyDown);
      };
    }, [scentsOpen]);

    const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      orbitRef.current.isDragging = true;
      orbitRef.current.prevX = e.clientX;
      orbitRef.current.prevY = e.clientY;
    };

    const handlePickFragrance = (perfume: PerfumeProduct) => {
      onSelectPerfume(perfume);
      setScentsOpen(false);
    };

    return (
      <section
        ref={ref}
        id="top"
        className="relative w-full lumina-stage-bg h-[100svh] min-h-[660px] lg:h-screen lg:min-h-[760px]"
      >
        {/* ==================== FIXED UNIFIED 3D HERO STAGE BACKDROP (z-[4] — ALL SCREENS!) ==================== */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: heroStageVisible }}
          className="fixed inset-0 z-[4] pointer-events-none overflow-hidden bg-[#150F0B]"
        >
          {/* Desktop (>= 1024px): Original full-bleed sunlit plaster, travertine rock & corner roses */}
          <img
            src="./images/hero-stone-stage.jpg"
            alt=""
            loading="eager"
            className="hidden lg:block w-full h-full object-cover object-center"
          />

          {/* Mobile & Tablet (< 1024px): Portrait sunlit plaster wall with diagonal golden window light rays */}
          <img
            src="./images/hero-wall-mobile.jpg"
            alt=""
            loading="eager"
            className="lg:hidden w-full h-full object-cover object-center"
          />

          {/* Mobile & Tablet (< 1024px): Chiseled travertine rock pedestal locked at 66.5% viewport height
              so the live 3D frosted bottle sits physically grounded right on the sunlit stone plateau */}
          <img
            src="./images/hero-rock-mobile.png"
            alt=""
            loading="eager"
            className="lg:hidden absolute left-1/2 top-[66.5%] -translate-x-1/2 -translate-y-[22%] w-[94%] max-w-[400px] sm:max-w-[470px] md:max-w-[540px] h-auto select-none pointer-events-none"
          />

          {/* Grounded Contact Occlusion Shadow pinned right at the frosted glass foot (66.5% stone plateau) */}
          <div
            className="lg:hidden absolute left-1/2 top-[66.3%] -translate-x-1/2 -translate-y-1/2 w-[158px] sm:w-[190px] md:w-[228px] h-[18px] md:h-[22px] rounded-full blur-[5px]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(12, 7, 5, 0.78) 0%, rgba(28, 12, 9, 0.46) 54%, rgba(12, 7, 5, 0) 100%)',
            }}
          />

          {/* Editorial Vignette: crisp legibility on mobile floor & desktop edges while keeping warm sunlit wall & rock bright */}
          <div
            className="hidden lg:block absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(28, 21, 16, 0.24) 0%, rgba(28, 21, 16, 0.0) 18%, rgba(28, 21, 16, 0.0) 72%, rgba(24, 17, 12, 0.44) 86%, rgba(20, 14, 10, 0.78) 100%)',
            }}
          />
          <div
            className="lg:hidden absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(22, 15, 11, 0.34) 0%, rgba(22, 15, 11, 0.0) 16%, rgba(22, 15, 11, 0.0) 68%, rgba(18, 12, 8, 0.68) 76%, rgba(14, 9, 6, 0.94) 85%, rgba(14, 9, 6, 0.98) 100%)',
            }}
          />
        </motion.div>

        {/* ==================== UNIFIED DIAGONAL WINDOW SUNLIGHT VEIL (z-[16]) ==================== */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: heroStageVisible }}
          className="fixed inset-0 z-[16] pointer-events-none overflow-hidden"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(128deg, rgba(255, 246, 232, 0.0) 34%, rgba(255, 246, 232, 0.13) 47%, rgba(255, 246, 232, 0.02) 55%, rgba(255, 246, 232, 0.16) 66%, rgba(36, 24, 16, 0.05) 75%, rgba(255, 246, 232, 0.11) 86%, rgba(36, 24, 16, 0.08) 100%)',
              mixBlendMode: 'soft-light',
            }}
          />
        </motion.div>

        {/* ==================== MOBILE & TABLET SURROUNDING CRIMSON FOREGROUND ROSES (z-[17]) ==================== */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: heroStageVisible }}
          className="lg:hidden fixed inset-0 z-[17] pointer-events-none overflow-hidden"
        >
          <img
            src="./images/hero-rose-tl.png"
            alt=""
            loading="eager"
            className="absolute -top-1 -left-1 w-[192px] sm:w-[235px] md:w-[288px] h-auto select-none pointer-events-none"
          />
          <img
            src="./images/hero-rose-br.png"
            alt=""
            loading="eager"
            className="absolute -bottom-2 -right-2 w-[202px] sm:w-[244px] md:w-[306px] h-auto select-none pointer-events-none opacity-95"
          />
        </motion.div>

        {/* Accessible screen-reader page title (visual hero keeps the sunlit 3D bottle unobstructed) */}
        <h1 className="sr-only">JAG &amp; HARRY&apos;S Haute Parfumerie</h1>

        {/* Interactive 3D Bottle Drag Hitbox (Desktop mouse drag + Mobile horizontal touch spin preserving vertical scroll!) */}
        <div
          onPointerDown={handleStagePointerDown}
          role="application"
          aria-label={`Interactive 3D view of ${activePerfume.name} by JAG & HARRY'S`}
          className="fixed inset-x-[16%] lg:inset-x-[30%] top-[92px] bottom-[250px] lg:top-[100px] lg:bottom-[120px] z-[18] cursor-grab active:cursor-grabbing"
          style={{
            touchAction: 'pan-y',
            pointerEvents: dockInteractive ? 'auto' : 'none',
          }}
        />

        {/* Soft Mobile Focus Scrim strictly behind the transparent bulleted scent list while open */}
        <AnimatePresence>
          {scentsOpen && dockInteractive && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setScentsOpen(false)}
              className="lg:hidden fixed inset-0 z-[22]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16, 11, 8, 0.28) 0%, rgba(16, 11, 8, 0.72) 55%, rgba(14, 9, 6, 0.88) 100%)',
              }}
            />
          )}
        </AnimatePresence>

        {/* ==================== FIXED UNIFIED HERO FLOOR BAR (ALL SCREENS — VANISHES ON SCROLL) ==================== */}
        <motion.div
          style={{
            opacity: dockOpacity,
            y: dockY,
            pointerEvents: dockInteractive ? 'auto' : 'none',
            paddingBottom: 'max(22px, env(safe-area-inset-bottom))',
          }}
          aria-hidden={!dockInteractive}
          className="fixed bottom-0 inset-x-0 z-[24] px-6 sm:px-10 xl:px-14 lg:pb-8 will-change-transform"
        >
          <div className="w-full max-w-[1380px] mx-auto flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 lg:gap-6">
            {/* Primary Identity + Price + Actions (gracefully fades out on mobile while transparent scent list opens upward — zero overlap!) */}
            <div
              className={`w-full lg:w-auto flex flex-col items-start transition-all duration-300 ${
                scentsOpen
                  ? 'opacity-0 pointer-events-none translate-y-2 lg:opacity-100 lg:pointer-events-auto lg:translate-y-0'
                  : 'opacity-100 translate-y-0'
              }`}
            >
              {/* Mobile: spacious split row (Name left, italic Price right); Desktop: exact reference vertical divider lockup */}
              <div className="w-full lg:w-auto flex items-end lg:items-center justify-between lg:justify-start gap-5">
                <div>
                  <p
                    className="font-serif text-[25px] sm:text-[27px] lg:text-[25px] font-light leading-none tracking-[0.10em] uppercase"
                    style={{ color: '#FAF6F0', textShadow: '0 2px 14px rgba(14, 9, 6, 0.72)' }}
                  >
                    {activePerfume.name}
                  </p>
                  <p
                    className="mt-1.5 font-sans text-[10px] font-light tracking-[0.28em] uppercase"
                    style={{ color: 'rgba(245, 239, 231, 0.82)' }}
                  >
                    {activePerfume.subtitle}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden lg:block w-px h-9"
                  style={{ backgroundColor: 'rgba(245, 239, 231, 0.28)' }}
                />

                <span
                  className="font-serif italic text-[26px] sm:text-[28px] lg:text-[26px] font-light tracking-[0.03em] tabular-nums leading-none"
                  style={{ color: '#F5EFE7', textShadow: '0 2px 14px rgba(14, 9, 6, 0.72)' }}
                >
                  {formatInr(defaultSize.price)}
                </span>
              </div>

              <p
                className="mt-3 font-sans text-[9.5px] sm:text-[10px] font-light tracking-[0.24em] sm:tracking-[0.26em] uppercase"
                style={{ color: 'rgba(245, 239, 231, 0.78)' }}
              >
                {SAME_DAY_DELIVERY_NOTE}
              </p>

              <div className="mt-4 w-full lg:w-auto flex items-center justify-between lg:justify-start gap-5 sm:gap-7">
                <div className="flex items-center gap-5 sm:gap-7">
                  <button
                    type="button"
                    tabIndex={dockInteractive ? 0 : -1}
                    onClick={() => onBuyNow(activePerfume, defaultSize)}
                    className="btn-tactile min-h-[44px] px-6 sm:px-7 inline-flex items-center gap-2.5 font-sans text-[10.5px] font-medium tracking-[0.24em] sm:tracking-[0.26em] uppercase whitespace-nowrap hover:bg-[#FFFFFF]"
                    style={{
                      backgroundColor: '#F2E9DC',
                      color: '#241A14',
                    }}
                  >
                    <span>Buy Now</span>
                    <ArrowRight size={13} weight="regular" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    tabIndex={dockInteractive ? 0 : -1}
                    onClick={onExploreCollection}
                    className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[10.5px] font-normal tracking-[0.26em] sm:tracking-[0.28em] uppercase whitespace-nowrap hover:text-[#E8D2AC]"
                    style={{
                      color: '#FAF6F0',
                    }}
                  >
                    Collections
                  </button>
                </div>
              </div>
            </div>

            {/* Transparent Bulleted Scroll-Up "CHECK OTHER SCENTS" (Floats cleanly UPWARD on both mobile & desktop!) */}
            <div
              ref={scentsMenuRef}
              className="relative flex flex-col items-start lg:items-end self-start lg:self-end"
            >
              <AnimatePresence>
                {scentsOpen && (
                  <motion.div
                    id="hero-scents-drawer"
                    role="listbox"
                    aria-label="Choose a JAG & HARRY'S fragrance"
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={reduce ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-full left-0 lg:left-auto lg:right-0 mb-2 overflow-hidden bg-transparent"
                  >
                    <ul className="flex flex-col items-start lg:items-end py-1">
                      {perfumes.map((p, idx) => {
                        const isActive = p.id === activePerfume.id;
                        const reverseDelay = (perfumes.length - 1 - idx) * 0.04;
                        return (
                          <motion.li
                            key={p.id}
                            initial={reduce ? false : { opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={reduce ? undefined : { opacity: 0, y: 12 }}
                            transition={{
                              duration: 0.34,
                              delay: reduce ? 0 : reverseDelay,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                          >
                            <button
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onClick={() => handlePickFragrance(p)}
                              className="min-h-[44px] px-1 bg-transparent inline-flex items-center gap-3 text-left lg:text-right transition-colors duration-200 hover:text-[#E8D2AC]"
                              style={{
                                color: isActive ? '#FFFFFF' : 'rgba(250, 246, 240, 0.84)',
                                textShadow: '0 2px 16px rgba(14, 8, 5, 0.78)',
                              }}
                            >
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor: isActive
                                    ? '#E8D2AC'
                                    : 'rgba(250, 246, 240, 0.62)',
                                }}
                              />
                              <span className="font-sans text-[11px] font-normal tracking-[0.26em] uppercase whitespace-nowrap">
                                {p.name}
                              </span>
                            </button>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                tabIndex={dockInteractive ? 0 : -1}
                aria-expanded={scentsOpen}
                aria-controls="hero-scents-drawer"
                onClick={() => setScentsOpen((prev) => !prev)}
                className="btn-tactile min-h-[44px] px-0.5 bg-transparent inline-flex items-center gap-2.5 font-sans text-[10.5px] font-normal tracking-[0.26em] sm:tracking-[0.28em] uppercase hover:text-[#E8D2AC]"
                style={{
                  color: '#FAF6F0',
                  textShadow: '0 2px 14px rgba(18, 12, 8, 0.55)',
                }}
              >
                <span>Check Other Scents</span>
                <CaretUp
                  size={13}
                  weight="light"
                  aria-hidden="true"
                  className="transition-transform duration-300"
                  style={{ transform: scentsOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    );
  }
);
