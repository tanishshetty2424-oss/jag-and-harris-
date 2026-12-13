import { useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Plus } from '@phosphor-icons/react';
import {
  formatInr,
  SAME_DAY_DELIVERY_NOTE,
  type PerfumeProduct,
  type SizeOption,
} from '../data/perfumes';
import type { BottleOrbitRef } from '../three/GlobalBottleCanvas';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  perfumes: PerfumeProduct[];
  activePerfume: PerfumeProduct;
  revealed: boolean;
  onSelectPerfume: (perfume: PerfumeProduct) => void;
  onExploreCollection: () => void;
  onAddToBag: (perfume: PerfumeProduct, size: SizeOption) => void;
  orbitRef: React.MutableRefObject<BottleOrbitRef>;
}

const ROMAN_INDEX = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const;

/**
 * Architectural Sunlit Parisian Atelier Hero for JAGS & HARIS (Zero Navbar at Top).
 * - Sculptural Roman arch alcove sweeps cleanly ABOVE the 18k gold cap crown, framing the
 *   complete unclipped 3D bottle and marble plinth with dynamic scent-tinted ambient light.
 * - Colossal JAGS & HARIS centered dead-on the bottle axis with zero font collision.
 * - Constant-height gallery floor anchors (zero layout jump when switching short/long perfume names):
 *     Left: Active fragrance signature, INR price, same-day note, & single-row primary actions.
 *     Right: Precision left-aligned 2x3 Roman fragrance ledger (I–VI) clear of the 3D plinth.
 */
export function HeroSection({
  perfumes,
  activePerfume,
  revealed,
  onSelectPerfume,
  onExploreCollection,
  onAddToBag,
  orbitRef,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const defaultSize = activePerfume.sizes[0];

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const leftWordX = useTransform(scrollYProgress, [0, 0.85], reduce ? ['0%', '0%'] : ['0%', '-8%']);
  const rightWordX = useTransform(scrollYProgress, [0, 0.85], reduce ? ['0%', '0%'] : ['0%', '8%']);
  const wordmarkY = useTransform(scrollYProgress, [0, 0.85], reduce ? ['0%', '0%'] : ['0%', '-12%']);
  const wordmarkOpacity = useTransform(scrollYProgress, [0, 0.58], reduce ? [1, 1] : [1, 0]);
  const archOpacity = useTransform(scrollYProgress, [0, 0.42], reduce ? [1, 1] : [1, 0]);
  const controlsOpacity = useTransform(scrollYProgress, [0, 0.24], reduce ? [1, 1] : [1, 0]);
  const controlsY = useTransform(scrollYProgress, [0, 0.24], reduce ? [0, 0] : [0, 14]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    orbitRef.current.isDragging = true;
    orbitRef.current.prevX = e.clientX;
    orbitRef.current.prevY = e.clientY;
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative z-[15] min-h-[100dvh] flex flex-col justify-between overflow-hidden bg-[var(--bg-hero)] lg:bg-transparent"
    >
      {/* Mobile-only sunlit aura (desktop uses continuous Stage Backdrop in App) */}
      <div
        aria-hidden="true"
        className="lg:hidden hero-sunlight-aura pointer-events-none absolute inset-0 z-[10]"
      />

      {/* Desktop Architectural Gallery Arch Niche sweeping cleanly OVER the gold cap crown */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: archOpacity }}
        className="hidden lg:flex pointer-events-none select-none absolute inset-0 z-[12] items-end justify-center pb-[4vh]"
      >
        <div
          className="relative w-[min(35vw,490px)] h-[79vh] rounded-t-full border"
          style={{
            borderColor: 'var(--gold-hairline)',
            borderBottomColor: 'transparent',
            background: `radial-gradient(ellipse 72% 58% at 50% 56%, ${activePerfume.shader.causticRgbaMid} 0%, transparent 74%)`,
            transition: 'background 520ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div
            className="absolute inset-3 rounded-t-full border opacity-45"
            style={{
              borderColor: 'var(--border-hairline)',
              borderBottomColor: 'transparent',
            }}
          />
        </div>
      </motion.div>

      {/* COLOSSAL BOLD "JAGS & HARIS" — Exact Center Axis Crown Above Arch & Bottle */}
      <motion.div
        style={{ y: wordmarkY, opacity: wordmarkOpacity }}
        className="pointer-events-none select-none absolute inset-x-0 top-[3.4vh] z-[16] hidden lg:flex items-center justify-center px-8 will-change-transform"
      >
        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-bold leading-[0.86] tracking-[0.02em] grid grid-cols-[1fr_auto_1fr] items-baseline w-full max-w-[1440px]"
          style={{
            fontSize: 'clamp(4.4rem, 9vw, 8.8rem)',
            color: 'var(--ink-primary)',
          }}
        >
          <motion.span
            style={{ x: leftWordX }}
            className="text-right pr-[clamp(1rem,2vw,2.2rem)] will-change-transform"
          >
            JAGS
          </motion.span>
          <span
            className="italic font-normal text-center"
            style={{
              fontSize: 'clamp(4.6rem, 9.4vw, 9.2rem)',
              color: 'var(--gold-accent)',
            }}
          >
            &amp;
          </span>
          <motion.span
            style={{ x: rightWordX }}
            className="text-left pl-[clamp(1rem,2vw,2.2rem)] will-change-transform"
          >
            HARIS
          </motion.span>
        </motion.h1>
      </motion.div>

      {/* Mobile Full-Bleed Cinema Hero (Zero Top Navbar Bar, Complete Above-the-Fold Fit!) */}
      <div className="lg:hidden relative z-[30] px-5 pt-6 pb-2 flex flex-col items-center text-center">
        <h1
          className="font-display font-bold leading-[0.90] tracking-[0.02em]"
          style={{
            fontSize: 'clamp(2.7rem, 12.5vw, 4rem)',
            color: 'var(--ink-primary)',
          }}
        >
          JAGS{' '}
          <span className="italic font-normal" style={{ color: 'var(--gold-text)' }}>
            &amp;
          </span>{' '}
          HARIS
        </h1>

        <div className="mt-4 relative img-frame aspect-[3/3.1] w-full max-w-[255px]">
          <img
            src={activePerfume.image}
            alt={activePerfume.imageAlt}
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>

      {/* Desktop Central 3D Drag Hitbox */}
      <div
        onPointerDown={handleStagePointerDown}
        role="application"
        aria-label={`Interactive 3D view of ${activePerfume.name} by JAGS & HARIS`}
        className="hidden lg:block absolute inset-x-[32%] top-[18vh] bottom-[110px] z-[28] cursor-grab active:cursor-grabbing touch-pan-y"
      />

      {/* Balanced Gallery Floor Anchors (Constant Height, Zero Bottle Overlap) */}
      <motion.div
        style={{ opacity: controlsOpacity, y: controlsY }}
        className="relative z-[30] mt-auto w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pb-6 lg:pb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-6 will-change-transform"
      >
        {/* Left: Active Fragrance Signature, Consistent 2-Line Meta, Single-Row Actions */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.72, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center lg:items-start text-center lg:text-left lg:max-w-[420px]"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activePerfume.id}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center lg:items-start"
            >
              <div className="flex flex-wrap items-baseline justify-center lg:justify-start gap-x-2.5 gap-y-0.5">
                <span
                  className="font-display text-[25px] sm:text-[27px] leading-none font-semibold tracking-[0.05em]"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {activePerfume.name}
                </span>
                <span className="italic text-[19px]" style={{ color: 'var(--gold-text)' }}>
                  {activePerfume.subtitle}
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-baseline justify-center lg:justify-start gap-x-3 text-[16px]">
                <span
                  className="font-display text-[21px] font-medium tabular-nums"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {formatInr(defaultSize.price)}
                </span>
                <span className="italic" style={{ color: 'var(--ink-secondary)' }}>
                  {SAME_DAY_DELIVERY_NOTE}
                </span>
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-3.5 lg:mt-4 flex items-center justify-center lg:justify-start gap-5 whitespace-nowrap">
            <MagneticButton
              onClick={onExploreCollection}
              className="btn-primary h-12 px-6 sm:px-7 text-[13px] sm:text-[14px] font-semibold tracking-[0.11em] uppercase"
            >
              Explore Collection
            </MagneticButton>

            <button
              type="button"
              onClick={() => onAddToBag(activePerfume, defaultSize)}
              className="btn-tactile tab-underline min-h-[44px] inline-flex items-center gap-1.5 text-[15px] font-semibold tracking-[0.04em]"
              style={{ color: 'var(--ink-primary)' }}
            >
              <Plus size={14} weight="bold" aria-hidden="true" />
              <span>Add {defaultSize.label}</span>
            </button>
          </div>
        </motion.div>

        {/* Right: Precision Left-Aligned 2x3 Roman Fragrance Ledger */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.72, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          role="tablist"
          aria-label="Preview JAGS & HARIS perfumes"
          className="grid grid-cols-2 lg:grid-flow-col lg:grid-rows-3 gap-x-6 lg:gap-x-8 gap-y-0 mx-auto lg:mx-0"
        >
          {perfumes.map((item, idx) => {
            const isActive = item.id === activePerfume.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectPerfume(item)}
                className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-baseline justify-start gap-2 text-left whitespace-nowrap"
              >
                <span
                  className="italic text-[14px] w-5 shrink-0"
                  style={{ color: isActive ? 'var(--gold-text)' : 'var(--ink-muted)' }}
                >
                  {ROMAN_INDEX[idx]}.
                </span>
                <span
                  className="text-[13px] font-semibold tracking-[0.09em]"
                  style={{
                    color: isActive ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  }}
                >
                  {item.name}
                </span>
              </button>
            );
          })}
        </motion.div>
      </motion.div>
    </section>
  );
}
