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
 * Single Full-Viewport (100vh) Sunlit Stone 3D Hero for JAGS & HARIS:
 *   - Layer z-[4]: Full-bleed photographic chiseled travertine rock stage, warm plaster wall & crimson roses.
 *   - Layer z-[12]: Monumental warm-ivory "JAGS & HARIS" sitting cleanly above the live 3D bottle cap.
 *   - Layer z-[15]: Live 3D frosted burgundy bottle + 5 tilted archival story prints (GlobalBottleCanvas).
 *   - Layer z-[24]: Hero Floor Bar (AYZOR / TURKISH OUD | italic ₹2,899, BUY NOW, clean COLLECTIONS,
 *     and borderless glassmorphic CHECK OTHER SCENTS pop-up drawer) that vanishes cleanly on scroll
 *     as Collections glides smoothly up into view.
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
    const heroTitleOpacity = useTransform(scrollY, [0, vh * 0.65], reduce ? [1, 1] : [1, 0]);
    const heroStageVisible = useTransform(scrollY, [vh * 0.78, vh * 1.02], [1, 0]);

    useEffect(() => {
      const unsub = scrollY.on('change', (latest) => {
        const active = latest < 130;
        setDockInteractive(active);
        if (!active) setScentsOpen(false);
      });
      return () => unsub();
    }, [scrollY]);

    // Close the expandable glassmorphic Other Scents drawer on outside click or Escape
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
        className="relative w-full lumina-stage-bg lg:h-screen lg:min-h-[760px]"
      >
        {/* ==================== FIXED DESKTOP HERO STAGE BACKDROP (z-[4]) ==================== */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: heroStageVisible }}
          className="hidden lg:block fixed inset-0 z-[4] pointer-events-none overflow-hidden bg-[#1C1510]"
        >
          <img
            src="/images/hero-stone-stage.jpg"
            alt=""
            loading="eager"
            className="w-full h-full object-cover object-center"
          />

          {/* Soft Editorial Vignette: crisp top & bottom text legibility without muddying airy beige wall */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(28, 21, 16, 0.24) 0%, rgba(28, 21, 16, 0.0) 18%, rgba(28, 21, 16, 0.0) 72%, rgba(24, 17, 12, 0.44) 86%, rgba(20, 14, 10, 0.78) 100%)',
            }}
          />
        </motion.div>

        {/* ==================== UNIFIED DIAGONAL WINDOW SUNLIGHT VEIL (z-[16]) ==================== */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: heroStageVisible }}
          className="hidden lg:block fixed inset-0 z-[16] pointer-events-none overflow-hidden"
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

        {/* ==================== HERO TITLE LAYER CLEARLY ABOVE 3D BOTTLE CAP (z-[12]) ==================== */}
        <motion.div
          style={{ opacity: heroTitleOpacity }}
          className="hidden lg:flex fixed inset-x-0 top-[10.8vh] z-[12] flex-col items-center pointer-events-none select-none px-10 will-change-[opacity]"
        >
          <h1
            className="font-serif font-light leading-[0.88] tracking-[0.03em] uppercase text-center whitespace-nowrap"
            style={{
              fontSize: 'clamp(4.4rem, 8.1vw, 8.0rem)',
              color: '#FAF6F0',
              textShadow: '0 6px 26px rgba(36, 26, 20, 0.16)',
            }}
          >
            JAG &amp; HARRY&apos;S
          </h1>
        </motion.div>

        {/* Desktop Interactive 3D Drag Hitbox */}
        <div
          onPointerDown={handleStagePointerDown}
          role="application"
          aria-label={`Interactive 3D view of ${activePerfume.name} by JAG & HARRY'S`}
          className="hidden lg:block fixed inset-x-[30%] top-[100px] bottom-[120px] z-[18] cursor-grab active:cursor-grabbing pointer-events-none"
        />

        {/* ==================== FIXED DESKTOP HERO FLOOR BAR (VANISHES CLEANLY ON SCROLL) ==================== */}
        <motion.div
          style={{
            opacity: dockOpacity,
            y: dockY,
            pointerEvents: dockInteractive ? 'auto' : 'none',
          }}
          aria-hidden={!dockInteractive}
          className="hidden lg:block fixed bottom-0 inset-x-0 z-[24] px-10 xl:px-14 pb-8 will-change-transform"
        >
          <div className="w-full max-w-[1380px] mx-auto flex items-end justify-between gap-6">
            {/* Bottom-Left: AYZOR / TURKISH OUD | italic ₹2,899 + Same-Day Note + Cream BUY NOW + clean COLLECTIONS */}
            <div className="flex flex-col items-start">
              <div className="flex items-center gap-5">
                <div>
                  <p
                    className="font-serif text-[25px] font-light leading-none tracking-[0.10em] uppercase"
                    style={{ color: '#FAF6F0' }}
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
                  className="w-px h-9"
                  style={{ backgroundColor: 'rgba(245, 239, 231, 0.28)' }}
                />

                <span
                  className="font-serif italic text-[26px] font-light tracking-[0.03em] tabular-nums"
                  style={{ color: '#F5EFE7' }}
                >
                  {formatInr(defaultSize.price)}
                </span>
              </div>

              <p
                className="mt-3 font-sans text-[10px] font-light tracking-[0.26em] uppercase"
                style={{ color: 'rgba(245, 239, 231, 0.78)' }}
              >
                {SAME_DAY_DELIVERY_NOTE}
              </p>

              <div className="mt-4 flex items-center gap-7">
                <button
                  type="button"
                  tabIndex={dockInteractive ? 0 : -1}
                  onClick={() => onBuyNow(activePerfume, defaultSize)}
                  className="btn-tactile min-h-[44px] px-7 inline-flex items-center gap-2.5 font-sans text-[10.5px] font-medium tracking-[0.26em] uppercase hover:bg-[#FFFFFF]"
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
                  className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[10.5px] font-normal tracking-[0.28em] uppercase hover:text-[#E8D2AC]"
                  style={{
                    color: '#FAF6F0',
                  }}
                >
                  Collections
                </button>
              </div>
            </div>

            {/* Bottom-Right: Borderless Glassmorphic "CHECK OTHER SCENTS" Drawer (Hidden until clicked, glides UP) */}
            <div ref={scentsMenuRef} className="relative flex flex-col items-end">
              <AnimatePresence>
                {scentsOpen && (
                  <motion.div
                    id="hero-scents-drawer"
                    role="listbox"
                    aria-label="Choose a JAG & HARRY'S fragrance"
                    initial={reduce ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: 12 }}
                    transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                    className="mb-3 w-[280px] rounded-2xl backdrop-blur-2xl py-2.5 overflow-hidden"
                    style={{
                      backgroundColor: 'rgba(28, 20, 15, 0.56)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 252, 247, 0.22), 0 24px 52px -12px rgba(12, 8, 5, 0.58)',
                    }}
                  >
                    {perfumes.map((p, idx) => {
                      const isActive = p.id === activePerfume.id;
                      const numeral = String(idx + 1).padStart(2, '0');
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onClick={() => handlePickFragrance(p)}
                          className="w-full min-h-[44px] px-5 flex items-center justify-between gap-3 text-left transition-colors duration-200 hover:bg-[#FAF6F0]/12"
                          style={{
                            backgroundColor: isActive ? 'rgba(255, 250, 244, 0.12)' : 'transparent',
                          }}
                        >
                          <span className="flex items-baseline gap-3 min-w-0">
                            <span
                              className="font-serif italic text-[13px] tabular-nums shrink-0"
                              style={{
                                color: isActive ? '#E8D2AC' : 'rgba(245, 239, 231, 0.52)',
                              }}
                            >
                              {numeral}
                            </span>
                            <span
                              className="font-sans text-[10.5px] font-normal tracking-[0.22em] uppercase truncate"
                              style={{
                                color: isActive ? '#FFFFFF' : 'rgba(245, 239, 231, 0.88)',
                              }}
                            >
                              {p.name}
                            </span>
                          </span>
                          <span
                            className="font-serif italic text-[14px] shrink-0"
                            style={{
                              color: isActive ? '#E8D2AC' : 'rgba(245, 239, 231, 0.62)',
                            }}
                          >
                            {p.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                tabIndex={dockInteractive ? 0 : -1}
                aria-expanded={scentsOpen}
                aria-controls="hero-scents-drawer"
                onClick={() => setScentsOpen((prev) => !prev)}
                className="btn-tactile min-h-[44px] px-1 bg-transparent inline-flex items-center gap-2.5 font-sans text-[10.5px] font-normal tracking-[0.28em] uppercase hover:text-[#E8D2AC]"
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

        {/* ==================== MOBILE MOODY SUNLIT STONE HERO (< 1024px) ==================== */}
        <div className="lg:hidden relative z-[20] pt-28 pb-14 px-5 flex flex-col items-center text-center overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
            <img
              src="/images/hero-stone-stage.jpg"
              alt=""
              loading="eager"
              className="w-full h-full object-cover object-center opacity-85"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(24, 17, 13, 0.54) 0%, rgba(24, 17, 13, 0.18) 38%, rgba(24, 17, 13, 0.78) 100%)',
              }}
            />
          </div>

          <div className="relative z-10 flex flex-col items-center w-full">
            <h1
              className="font-serif font-light leading-[0.9] tracking-[0.025em] uppercase whitespace-nowrap"
              style={{
                fontSize: 'clamp(2.45rem, 10.6vw, 3.85rem)',
                color: '#FAF6F0',
              }}
            >
              JAG &amp; HARRY&apos;S
            </h1>

            {/* Layered Mobile Story Collage + Sculpted Transparent Bottle Cutout */}
            <div className="mt-6 relative w-[320px] h-[272px] mx-auto">
              <div className="img-frame absolute left-1 top-3 w-[94px] aspect-[3/4] border border-[#F2EAE0]/85 -rotate-6 shadow-2xl z-0">
                <img
                  src="/images/story-muse.jpg"
                  alt="Warm sepia editorial campaign muse"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="img-frame absolute left-0 bottom-7 w-[82px] aspect-[4/3] border border-[#F2EAE0]/90 -rotate-12 shadow-2xl z-[2]">
                <img
                  src="/images/story-rose-macro.jpg"
                  alt="Macro deep red velvet rose petals"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="img-frame absolute right-1 top-5 w-[94px] aspect-[3/4] border border-[#F2EAE0]/85 rotate-6 shadow-2xl z-0">
                <img
                  src="/images/story-archway.jpg"
                  alt="Ornate carved sandstone arched passage"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute left-1/2 -translate-x-1/2 top-0 h-[272px] flex items-end justify-center z-10 pointer-events-none">
                <img
                  src={activePerfume.cutoutImage}
                  alt={activePerfume.imageAlt}
                  loading="eager"
                  className="h-[258px] w-auto object-contain drop-shadow-[0_20px_28px_rgba(12,6,4,0.68)]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-4">
              <div className="text-left">
                <p
                  className="font-serif text-[23px] font-light leading-none tracking-[0.10em] uppercase"
                  style={{ color: '#FAF6F0' }}
                >
                  {activePerfume.name}
                </p>
                <p
                  className="mt-1 font-sans text-[9.5px] font-light tracking-[0.26em] uppercase"
                  style={{ color: 'rgba(245, 239, 231, 0.80)' }}
                >
                  {activePerfume.subtitle}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="w-px h-8"
                style={{ backgroundColor: 'rgba(245, 239, 231, 0.28)' }}
              />
              <span
                className="font-serif italic text-[24px] font-light tabular-nums"
                style={{ color: '#F5EFE7' }}
              >
                {formatInr(defaultSize.price)}
              </span>
            </div>

            <p
              className="mt-2.5 font-sans text-[9.5px] font-light tracking-[0.22em] uppercase"
              style={{ color: 'rgba(245, 239, 231, 0.78)' }}
            >
              {SAME_DAY_DELIVERY_NOTE}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-6">
              <button
                type="button"
                onClick={() => onBuyNow(activePerfume, defaultSize)}
                className="btn-tactile min-h-[44px] px-7 inline-flex items-center gap-2 font-sans text-[10.5px] font-medium tracking-[0.24em] uppercase"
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
                onClick={onExploreCollection}
                className="btn-tactile min-h-[44px] inline-flex items-center font-sans text-[10.5px] font-normal tracking-[0.26em] uppercase"
                style={{
                  color: '#FAF6F0',
                }}
              >
                Collections
              </button>
            </div>

            {/* Mobile Transparent "Check Other Scents" Toggle (Hidden until clicked) */}
            <div className="mt-4 w-full max-w-[310px] flex flex-col items-center">
              <button
                type="button"
                aria-expanded={scentsOpen}
                onClick={() => setScentsOpen((prev) => !prev)}
                className="btn-tactile min-h-[44px] px-2 bg-transparent inline-flex items-center gap-2.5 font-sans text-[10.5px] font-normal tracking-[0.26em] uppercase hover:text-[#E8D2AC]"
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

              <AnimatePresence>
                {scentsOpen && (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={reduce ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-2.5 w-full overflow-hidden rounded-2xl backdrop-blur-2xl py-1.5"
                    style={{
                      backgroundColor: 'rgba(28, 20, 15, 0.58)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 252, 247, 0.20), 0 20px 44px -10px rgba(12, 8, 5, 0.56)',
                    }}
                  >
                    {perfumes.map((p, idx) => {
                      const isActive = p.id === activePerfume.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handlePickFragrance(p)}
                          className="w-full min-h-[44px] px-4 flex items-center justify-between text-left"
                          style={{
                            backgroundColor: isActive ? 'rgba(255, 250, 244, 0.12)' : 'transparent',
                          }}
                        >
                          <span className="flex items-baseline gap-2.5">
                            <span
                              className="font-serif italic text-[13px] tabular-nums"
                              style={{ color: isActive ? '#E8D2AC' : 'rgba(245, 239, 231, 0.48)' }}
                            >
                              0{idx + 1}
                            </span>
                            <span
                              className="font-sans text-[10px] font-normal tracking-[0.20em] uppercase"
                              style={{ color: '#FAF6F0' }}
                            >
                              {p.name}
                            </span>
                          </span>
                          <span
                            className="font-serif italic text-[14px]"
                            style={{ color: isActive ? '#E8D2AC' : 'rgba(245, 239, 231, 0.62)' }}
                          >
                            {p.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    );
  }
);
