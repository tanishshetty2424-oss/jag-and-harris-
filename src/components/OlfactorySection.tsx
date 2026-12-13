import { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import type { PerfumeProduct } from '../data/perfumes';

interface OlfactorySectionProps {
  perfumes: PerfumeProduct[];
  onInspect3D: (perfume: PerfumeProduct) => void;
}

/**
 * Grasse Apothecary Raw Materials & Formula Sheet (#olfactory).
 * Replaces stacked double-tab clutter and mismatched dual photos with:
 * - Single clean header bar (Raw Materials left, 4 fragrance tabs right)
 * - ONE monumental botanical still-life photograph on the left with subtle scroll parallax
 * - Clean horizontal Grasse perfumery formula ledger on the right (Opening / Heart / Drydown)
 */
export function OlfactorySection({ perfumes, onInspect3D }: OlfactorySectionProps) {
  const [selectedId, setSelectedId] = useState(perfumes[0].id);
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const photoParallaxY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-22, 22]);

  const current = perfumes.find((p) => p.id === selectedId) ?? perfumes[0];

  return (
    <section
      ref={sectionRef}
      id="olfactory"
      className="relative z-[30] py-24 lg:py-36"
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Clean Single-Line Editorial Header + Edition Switcher */}
        <div
          className="pb-6 border-b flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <h2
            className="font-display font-medium leading-[1.02]"
            style={{
              fontSize: 'clamp(2.6rem, 4.4vw, 4rem)',
              color: 'var(--ink-primary)',
            }}
          >
            Raw Materials
          </h2>

          <div
            role="tablist"
            aria-label="Inspect raw ingredients by perfume"
            className="flex flex-wrap items-center gap-x-6 gap-y-1"
          >
            {perfumes.map((p) => {
              const active = p.id === current.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedId(p.id)}
                  className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[14px] sm:text-[15px] font-semibold tracking-[0.07em] whitespace-nowrap"
                  style={{
                    color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  }}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced 2-Column Museum Botanical Spread */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          {/* Left: Single Monumental Botanical Still-Life Frame */}
          <figure className="lg:col-span-6 img-frame aspect-[4/4.2] max-h-[620px] w-full">
            <motion.img
              src="/images/campaign-ingredients.jpg"
              alt="Crimson damask rose petals, Kashmiri saffron strands, golden amber resin, and smoked oud wood on pale limestone"
              loading="lazy"
              style={{ y: photoParallaxY, scale: reduce ? 1 : 1.09 }}
              className="w-full h-full object-cover object-center will-change-transform"
            />
          </figure>

          {/* Right: Spacious Grasse Apothecary Formula Ledger */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="italic text-[20px]" style={{ color: 'var(--gold-text)' }}>
                  {current.concentration}, {current.longevity}
                </p>

                <h3
                  className="mt-2 font-display text-[36px] sm:text-[42px] leading-[1.06] font-medium"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {current.name}{' '}
                  <span className="italic font-normal text-[28px] sm:text-[32px]" style={{ color: 'var(--ink-secondary)' }}>
                    {current.subtitle}
                  </span>
                </h3>

                {/* Three Airy Horizontal Accord Rows (Zero Vertical Sidebars, Zero Boxes) */}
                <dl
                  className="mt-10 border-t"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  {(
                    [
                      { label: 'Opening', notes: current.notes.top },
                      { label: 'Heart', notes: current.notes.heart },
                      { label: 'Drydown', notes: current.notes.base },
                    ] as const
                  ).map((row) => (
                    <div
                      key={row.label}
                      className="py-6 border-b grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <dt
                        className="sm:col-span-4 italic text-[19px]"
                        style={{ color: 'var(--gold-text)' }}
                      >
                        {row.label}
                      </dt>
                      <dd
                        className="sm:col-span-8 text-[21px] sm:text-[23px] leading-[1.45] font-medium"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {row.notes.join(', ')}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Quiet Character Summary & View Link */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
                  <p className="italic text-[18px]" style={{ color: 'var(--ink-secondary)' }}>
                    {current.sillage} trail, composed for {current.season.toLowerCase()}.
                  </p>

                  <button
                    type="button"
                    onClick={() => onInspect3D(current)}
                    className="btn-tactile btn-secondary h-11 px-7 text-[14px] font-semibold tracking-[0.10em] uppercase"
                  >
                    View Bottle
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
