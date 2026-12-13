import { forwardRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Plus } from '@phosphor-icons/react';
import {
  formatInr,
  SAME_DAY_DELIVERY_NOTE,
  type PerfumeProduct,
  type SizeOption,
} from '../data/perfumes';
import type { BottleOrbitRef } from '../three/GlobalBottleCanvas';

interface CraftAnatomySectionProps {
  perfumes: PerfumeProduct[];
  activePerfume: PerfumeProduct;
  activeStep: number;
  onSelectPerfume: (perfume: PerfumeProduct) => void;
  onSelectStep: (step: number) => void;
  onAddToBag: (perfume: PerfumeProduct, size: SizeOption) => void;
  orbitRef: React.MutableRefObject<BottleOrbitRef>;
}

/**
 * Reimagined Dynamic Midnight Obsidian Scent Theater (#scent).
 * - Live-synced with all 6 JAGS & HARIS fragrances: switch any perfume right inside the darkroom
 *   to morph the glowing front-facing 3D bottle, gold foil label, and 3-stage skin accord story.
 * - GPU-composited scaleX gold evolution meter (zero geometry/width animation).
 * - Direct INR ordering with same-day delivery note.
 */
export const CraftAnatomySection = forwardRef<HTMLElement, CraftAnatomySectionProps>(
  function CraftAnatomySection(
    {
      perfumes,
      activePerfume,
      activeStep,
      onSelectPerfume,
      onSelectStep,
      onAddToBag,
      orbitRef,
    },
    ref
  ) {
    const reduce = useReducedMotion();
    const movements = activePerfume.movements;
    const current = movements[activeStep] ?? movements[0];
    const defaultSize = activePerfume.sizes[0];

    const { scrollY } = useScroll();
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
    const desktopRevealOpacity = useTransform(
      scrollY,
      [vh * 0.62, vh * 0.88],
      reduce ? [1, 1] : [0, 1]
    );
    const desktopRevealY = useTransform(
      scrollY,
      [vh * 0.62, vh * 0.88],
      reduce ? [0, 0] : [22, 0]
    );

    const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      orbitRef.current.isDragging = true;
      orbitRef.current.prevX = e.clientX;
      orbitRef.current.prevY = e.clientY;
    };

    const progressScale = activeStep === 0 ? 0.3333 : activeStep === 1 ? 0.6666 : 1;

    return (
      <section
        ref={ref}
        id="scent"
        className="relative z-[15] min-h-[100dvh] flex items-center bg-[var(--contrast-obsidian-bg)] lg:bg-transparent"
        style={{
          color: 'var(--contrast-obsidian-ink)',
        }}
      >
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-14 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Live 3D Bottle Stage (Desktop transparent hitbox / Mobile portrait) */}
          <div className="relative lg:col-span-6 lg:h-[74vh]">
            <figure className="lg:hidden img-frame aspect-[3/3.6] max-w-[380px] mx-auto w-full">
              <img
                src={activePerfume.image}
                alt={activePerfume.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </figure>

            <div
              onPointerDown={handleStagePointerDown}
              role="application"
              aria-label={`Interactive 3D view of ${activePerfume.name}`}
              className="hidden lg:block absolute inset-0 cursor-grab active:cursor-grabbing touch-pan-y"
            />
          </div>

          {/* Right Dynamic High-Couture Scent Evolution Stage */}
          <motion.div
            style={{ opacity: desktopRevealOpacity, y: desktopRevealY }}
            className="relative lg:col-span-6 lg:pl-10 flex flex-col justify-center will-change-transform"
          >
            {/* Active Perfume Identity + Wear Window */}
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <p
                className="text-[17px] tracking-[0.14em] font-semibold"
                style={{ color: 'var(--contrast-obsidian-ink)' }}
              >
                {activePerfume.name}{' '}
                <span
                  className="italic font-normal tracking-normal ml-2 text-[20px]"
                  style={{ color: 'var(--contrast-obsidian-gold)' }}
                >
                  {activePerfume.subtitle}
                </span>
              </p>
              <span
                className="italic text-[16px]"
                style={{ color: 'var(--contrast-obsidian-muted)' }}
              >
                {current.window}
              </span>
            </div>

            {/* Three-Stage Horizontal Scrubber Track */}
            <div className="mt-5">
              <div
                role="tablist"
                aria-label="Explore scent stages on skin"
                className="grid grid-cols-3 gap-2"
              >
                {movements.map((step, idx) => {
                  const isCurrent = activeStep === idx;
                  return (
                    <button
                      key={step.stage}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => onSelectStep(idx)}
                      className="btn-tactile min-h-[44px] text-left flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2"
                    >
                      <span
                        className="italic text-[17px] sm:text-[19px]"
                        style={{
                          color: isCurrent
                            ? 'var(--contrast-obsidian-gold)'
                            : 'var(--contrast-obsidian-muted)',
                        }}
                      >
                        {step.numeral}.
                      </span>
                      <span
                        className="text-[14px] sm:text-[16px] font-medium whitespace-nowrap"
                        style={{
                          color: isCurrent
                            ? 'var(--contrast-obsidian-ink)'
                            : 'var(--contrast-obsidian-muted)',
                        }}
                      >
                        {step.stage}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* GPU-Composited Gold Hairline Evolution Meter */}
              <div
                aria-hidden="true"
                className="mt-2 h-[1px] w-full overflow-hidden"
                style={{ backgroundColor: 'var(--contrast-obsidian-border)' }}
              >
                <div
                  className="h-full w-full"
                  style={{
                    backgroundColor: 'var(--contrast-obsidian-gold)',
                    transform: `scaleX(${progressScale})`,
                    transformOrigin: 'left center',
                    transition: reduce ? 'none' : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              </div>
            </div>

            {/* Monumental Animated Scent Movement */}
            <div className="mt-9 min-h-[285px] flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activePerfume.id}-${current.numeral}`}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h2
                    className="font-display font-medium leading-[1.02]"
                    style={{
                      fontSize: 'clamp(2.5rem, 4.4vw, 4.15rem)',
                      color: 'var(--contrast-obsidian-ink)',
                    }}
                  >
                    <span className="block">{current.titleLine1}</span>
                    <span
                      className="block italic font-normal"
                      style={{ color: 'var(--contrast-obsidian-gold)' }}
                    >
                      {current.titleLine2}
                    </span>
                  </h2>

                  <p
                    className="mt-5 text-[20px] sm:text-[21px] leading-[1.66] max-w-[38ch] font-normal"
                    style={{ color: 'var(--contrast-obsidian-muted)' }}
                  >
                    {current.story}
                  </p>

                  {/* Three Sculpted Individual Notes Separated by Fine Vertical Hairlines */}
                  <div
                    className="mt-7 pt-5 border-t grid grid-cols-3 gap-4"
                    style={{ borderColor: 'var(--contrast-obsidian-border)' }}
                  >
                    {current.notes.map((note, nIdx) => (
                      <div
                        key={note}
                        className={nIdx > 0 ? 'pl-4 border-l' : ''}
                        style={{ borderColor: 'var(--contrast-obsidian-border)' }}
                      >
                        <span
                          className="block text-[17px] sm:text-[18px] leading-snug font-medium"
                          style={{ color: 'var(--contrast-obsidian-ink)' }}
                        >
                          {note}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Direct Same-Day INR Order Action Row */}
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onAddToBag(activePerfume, defaultSize)}
                className="btn-tactile h-12 px-7 inline-flex items-center gap-2.5 text-[14px] font-semibold tracking-[0.10em] uppercase"
                style={{
                  backgroundColor: 'var(--contrast-obsidian-ink)',
                  color: 'var(--contrast-obsidian-bg)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                <Plus size={14} weight="bold" aria-hidden="true" />
                <span>
                  Add {defaultSize.label} ({formatInr(defaultSize.price)})
                </span>
              </button>

              <p
                className="italic text-[17px]"
                style={{ color: 'var(--contrast-obsidian-gold)' }}
              >
                {SAME_DAY_DELIVERY_NOTE}
              </p>
            </div>

            {/* Quiet Live 6-Fragrance Darkroom Switcher (Balanced 2 x 3 Grid — Zero Orphans) */}
            <div
              role="tablist"
              aria-label="Switch fragrance in scent theater"
              className="mt-8 pt-4 border-t grid grid-cols-3 gap-x-4 gap-y-0"
              style={{ borderColor: 'var(--contrast-obsidian-border)' }}
            >
              {perfumes.map((p) => {
                const isSelected = p.id === activePerfume.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectPerfume(p)}
                    className="btn-tactile min-h-[44px] min-w-[44px] inline-flex items-center justify-start text-[12px] sm:text-[13px] font-semibold tracking-[0.08em] whitespace-nowrap"
                    style={{
                      color: isSelected
                        ? 'var(--contrast-obsidian-gold)'
                        : 'var(--contrast-obsidian-muted)',
                    }}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>
    );
  }
);
