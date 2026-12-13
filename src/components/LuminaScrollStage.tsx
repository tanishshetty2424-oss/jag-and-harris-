import { forwardRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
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
  onAddToBag: (perfume: PerfumeProduct, size: SizeOption) => void;
  onBuyNow: (perfume: PerfumeProduct, size: SizeOption) => void;
  orbitRef: React.MutableRefObject<BottleOrbitRef>;
}

/**
 * Exact 400vh Sticky 3D Scroll Storytelling Stage for JAGS & HARIS.
 *   - Hero Bottom Bar (Active signature, BUY NOW, COLLECTION, & 6-perfume switcher) is fixed
 *     cleanly at the viewport floor and VANISHES smoothly in place as you begin scrolling
 *     (never scrolling upward across the 3D bottle!).
 *   - Four 100vh cinematic beats: Hero -> Mastery of Scent -> Liquid Gold -> Experience It.
 */
export const LuminaScrollStage = forwardRef<HTMLElement, LuminaScrollStageProps>(
  function LuminaScrollStage(
    {
      perfumes,
      activePerfume,
      onSelectPerfume,
      onExploreCollection,
      onAddToBag,
      onBuyNow,
      orbitRef,
    },
    ref
  ) {
    const reduce = useReducedMotion();
    const defaultSize = activePerfume.sizes[0];
    const opening = activePerfume.movements[0];
    const heart = activePerfume.movements[1];

    const { scrollY } = useScroll();
    const [dockInteractive, setDockInteractive] = useState(true);

    // Smooth vanish-in-place for Hero bottom controls (scrollY 0 -> 170px, ZERO upward drift across bottle!)
    const dockOpacity = useTransform(scrollY, [0, 160], reduce ? [1, 0] : [1, 0]);
    const dockY = useTransform(scrollY, [0, 160], reduce ? [0, 0] : [0, 16]);
    const heroTitleOpacity = useTransform(scrollY, [0, 320], reduce ? [1, 1] : [1, 0]);

    useEffect(() => {
      const unsub = scrollY.on('change', (latest) => {
        setDockInteractive(latest < 130);
      });
      return () => unsub();
    }, [scrollY]);

    const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      orbitRef.current.isDragging = true;
      orbitRef.current.prevX = e.clientX;
      orbitRef.current.prevY = e.clientY;
    };

    return (
      <section
        ref={ref}
        id="top"
        className="relative w-full lumina-stage-bg lg:h-[400vh]"
      >
        {/* Desktop Interactive 3D Drag Hitbox across central bottle column */}
        <div
          onPointerDown={handleStagePointerDown}
          role="application"
          aria-label={`Interactive 3D view of ${activePerfume.name} by JAGS & HARIS`}
          className="hidden lg:block fixed inset-x-[30%] top-[100px] bottom-[120px] z-[18] cursor-grab active:cursor-grabbing pointer-events-none"
        />

        {/* ==================== FIXED DESKTOP HERO FLOOR DOCK (VANISHES SMOOTHLY ON SCROLL!) ==================== */}
        <motion.div
          style={{
            opacity: dockOpacity,
            y: dockY,
            pointerEvents: dockInteractive ? 'auto' : 'none',
          }}
          aria-hidden={!dockInteractive}
          className="hidden lg:block fixed bottom-0 inset-x-0 z-[24] px-10 pb-8 will-change-transform"
        >
          <div className="w-full max-w-[1380px] mx-auto flex items-end justify-between gap-6">
            {/* Bottom-Left Active Signature + Instant BUY NOW */}
            <div className="flex flex-col items-start">
              <p
                className="font-serif text-[22px] font-light leading-tight"
                style={{ color: 'var(--ink-primary)' }}
              >
                {activePerfume.name}{' '}
                <span className="italic" style={{ color: 'var(--gold-text)' }}>
                  {activePerfume.subtitle}
                </span>{' '}
                <span className="font-sans text-[12px] font-bold tracking-[0.2em] ml-2 tabular-nums">
                  {formatInr(defaultSize.price)}
                </span>
              </p>
              <p
                className="mt-1 font-sans text-[10px] font-bold tracking-[0.24em] uppercase"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {SAME_DAY_DELIVERY_NOTE}
              </p>

              <div className="mt-3.5 flex items-center gap-6">
                <button
                  type="button"
                  tabIndex={dockInteractive ? 0 : -1}
                  onClick={() => onBuyNow(activePerfume, defaultSize)}
                  className="btn-tactile btn-primary min-h-[44px] px-7 font-sans text-[11px] font-bold tracking-[0.28em] uppercase"
                >
                  Buy Now
                </button>

                <button
                  type="button"
                  tabIndex={dockInteractive ? 0 : -1}
                  onClick={onExploreCollection}
                  className="btn-tactile min-h-[44px] border-b pb-1 font-sans text-[11px] font-bold tracking-[0.24em] uppercase hover:text-[#8B7355] hover:border-[#8B7355]"
                  style={{
                    color: 'var(--ink-dark)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  Collection
                </button>
              </div>
            </div>

            {/* Bottom-Right Live 6-Fragrance Switcher */}
            <div
              role="tablist"
              aria-label="Preview JAGS & HARIS fragrances on 3D bottle"
              className="flex flex-wrap items-center justify-end gap-x-6 gap-y-0"
            >
              {perfumes.map((p) => {
                const isActive = p.id === activePerfume.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    tabIndex={dockInteractive ? 0 : -1}
                    aria-selected={isActive}
                    onClick={() => onSelectPerfume(p)}
                    className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-center justify-center font-sans text-[11px] font-bold tracking-[0.22em] uppercase whitespace-nowrap"
                    style={{
                      color: isActive ? 'var(--ink-primary)' : 'var(--ink-muted)',
                    }}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* ==================== DESKTOP 400VH FOUR-BEAT SCROLL NARRATIVE ==================== */}
        <div className="hidden lg:block relative z-[20] w-full pointer-events-none">
          {/* BEAT 1: HERO (0 -> 100vh) */}
          <div className="h-screen w-full flex flex-col items-center justify-start pt-[11.5vh] px-10">
            <motion.div
              style={{ opacity: heroTitleOpacity }}
              className="text-center mix-blend-multiply select-none will-change-transform"
            >
              <p
                className="font-sans text-[12px] font-bold tracking-[0.5em] uppercase"
                style={{ color: 'var(--gold-text)' }}
              >
                The Signature Scent
              </p>
              <h1
                className="mt-3 font-serif font-light leading-[0.88] tracking-tighter uppercase"
                style={{
                  fontSize: 'clamp(5.2rem, 11.4vw, 11.2rem)',
                  color: 'var(--ink-primary)',
                }}
              >
                JAGS &amp; HARIS
              </h1>
            </motion.div>
          </div>

          {/* BEAT 2: LEFT-ALIGNED NARRATIVE (100vh -> 200vh) */}
          <div className="h-screen w-full max-w-7xl mx-auto px-12 xl:px-20 flex items-center">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md mr-auto mix-blend-multiply"
            >
              <p
                className="font-sans text-[11px] font-bold tracking-[0.42em] uppercase mb-4"
                style={{ color: 'var(--gold-text)' }}
              >
                {activePerfume.name}, {opening.stage}
              </p>
              <h2
                className="font-serif text-6xl xl:text-7xl leading-[1.08] font-light"
                style={{ color: 'var(--ink-primary)' }}
              >
                Mastery of{' '}
                <span className="italic block" style={{ color: 'var(--gold-text)' }}>
                  Scent.
                </span>
              </h2>
              <p
                className="mt-7 font-sans text-[12px] font-bold uppercase tracking-[0.2em] leading-[2.1em]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {opening.notes.join(', ')}. {opening.story}
              </p>
            </motion.div>
          </div>

          {/* BEAT 3: RIGHT-ALIGNED NARRATIVE (200vh -> 300vh) */}
          <div className="h-screen w-full max-w-7xl mx-auto px-12 xl:px-20 flex items-center justify-end">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md ml-auto text-right mix-blend-multiply"
            >
              <p
                className="font-sans text-[11px] font-bold tracking-[0.42em] uppercase mb-4"
                style={{ color: 'var(--gold-text)' }}
              >
                {activePerfume.concentration}
              </p>
              <h2
                className="font-serif text-6xl xl:text-7xl leading-[1.08] font-light"
                style={{ color: 'var(--ink-primary)' }}
              >
                Liquid{' '}
                <span className="italic block" style={{ color: 'var(--gold-text)' }}>
                  Gold.
                </span>
              </h2>
              <p
                className="mt-7 font-sans text-[12px] font-bold uppercase tracking-[0.2em] leading-[2.1em]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {heart.notes.join(', ')}. {heart.story} {SAME_DAY_DELIVERY_NOTE}
              </p>
            </motion.div>
          </div>

          {/* BEAT 4: CLIMAX CTA (300vh -> 400vh) */}
          <div className="h-screen w-full flex flex-col items-center justify-end pb-[8vh] px-6 text-center">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <h2
                className="font-serif leading-none tracking-tighter font-light uppercase mix-blend-multiply"
                style={{
                  fontSize: 'clamp(4rem, 7.8vw, 7.8rem)',
                  color: 'var(--ink-primary)',
                }}
              >
                EXPERIENCE IT.
              </h2>

              <div className="mt-8 pointer-events-auto flex items-center gap-10">
                <button
                  type="button"
                  onClick={onExploreCollection}
                  className="btn-tactile min-h-[44px] border-b pb-2 font-sans text-[12px] font-bold tracking-[0.3em] uppercase hover:text-[#8B7355] hover:border-[#8B7355]"
                  style={{
                    color: 'var(--ink-dark)',
                    borderColor: 'var(--ink-dark)',
                  }}
                >
                  Shop The Collection
                </button>

                <button
                  type="button"
                  onClick={() => onAddToBag(activePerfume, defaultSize)}
                  className="btn-tactile min-h-[44px] border-b pb-2 font-sans text-[12px] font-bold tracking-[0.26em] uppercase hover:text-[#1A1918] hover:border-[#1A1918]"
                  style={{
                    color: 'var(--gold-text)',
                    borderColor: 'var(--gold-hairline)',
                  }}
                >
                  Acquire {activePerfume.name} ({formatInr(defaultSize.price)})
                </button>
              </div>

              <p
                className="mt-5 font-serif italic text-[19px]"
                style={{ color: 'var(--gold-text)' }}
              >
                {SAME_DAY_DELIVERY_NOTE}
              </p>
            </motion.div>
          </div>
        </div>

        {/* ==================== MOBILE EDITORIAL HERO & NARRATIVE (< 1024px) ==================== */}
        <div className="lg:hidden relative z-[20] pt-24 pb-16 px-5 flex flex-col items-center text-center">
          <p
            className="font-sans text-[11px] font-bold tracking-[0.42em] uppercase"
            style={{ color: 'var(--gold-text)' }}
          >
            The Signature Scent
          </p>
          <h1
            className="mt-2 font-serif font-light leading-[0.9] tracking-tighter uppercase"
            style={{
              fontSize: 'clamp(3rem, 13.5vw, 4.5rem)',
              color: 'var(--ink-primary)',
            }}
          >
            JAGS &amp; HARIS
          </h1>

          {/* Symmetrical Floating Studio Visual Collage matching Lumina Hero mood */}
          <div className="mt-6 relative w-[310px] h-[270px] mx-auto">
            <div className="img-frame absolute left-0 top-7 w-[88px] aspect-[3/4] opacity-90 shadow-lg z-0">
              <img
                src="/images/editorial-ritual.jpg"
                alt="Editorial drapery study"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="img-frame absolute right-0 bottom-5 w-[88px] aspect-[3/4] opacity-90 shadow-lg z-0">
              <img
                src="/images/campaign-ingredients.jpg"
                alt="Raw perfumery botanicals"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="img-frame absolute left-1/2 -translate-x-1/2 top-0 w-[202px] aspect-[3/3.6] shadow-2xl z-10">
              <img
                src={activePerfume.image}
                alt={activePerfume.imageAlt}
                loading="eager"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

          <div className="mt-7">
            <p className="font-serif text-[26px] font-light" style={{ color: 'var(--ink-primary)' }}>
              {activePerfume.name}{' '}
              <span className="italic" style={{ color: 'var(--gold-text)' }}>
                {activePerfume.subtitle}
              </span>
            </p>
            <p
              className="mt-1 font-sans text-[12px] font-bold tracking-[0.22em] uppercase tabular-nums"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {defaultSize.label}, {formatInr(defaultSize.price)}
            </p>
            <p className="mt-2 font-serif italic text-[17px]" style={{ color: 'var(--gold-text)' }}>
              {SAME_DAY_DELIVERY_NOTE}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => onBuyNow(activePerfume, defaultSize)}
              className="btn-tactile btn-primary min-h-[44px] px-7 font-sans text-[11px] font-bold tracking-[0.26em] uppercase"
            >
              Buy Now
            </button>
            <button
              type="button"
              onClick={onExploreCollection}
              className="btn-tactile min-h-[44px] border-b pb-1.5 font-sans text-[11px] font-bold tracking-[0.24em] uppercase"
              style={{ color: 'var(--ink-dark)', borderColor: 'var(--ink-dark)' }}
            >
              Explore Archive
            </button>
          </div>

          {/* 6-Perfume Mobile Switcher */}
          <div
            role="tablist"
            aria-label="Preview JAGS & HARIS fragrances"
            className="mt-6 grid grid-cols-2 gap-x-5 gap-y-0 w-full max-w-[330px]"
          >
            {perfumes.map((p) => {
              const isActive = p.id === activePerfume.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectPerfume(p)}
                  className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-center justify-center font-sans text-[11px] font-bold tracking-[0.18em] uppercase whitespace-nowrap"
                  style={{ color: isActive ? 'var(--ink-primary)' : 'var(--ink-muted)' }}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }
);
