import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Plus } from '@phosphor-icons/react';
import {
  formatInr,
  SAME_DAY_DELIVERY_NOTE,
  type PerfumeProduct,
  type SizeOption,
} from '../data/perfumes';

interface ScentConciergeSectionProps {
  perfumes: PerfumeProduct[];
  onInspect3D: (perfume: PerfumeProduct) => void;
  onAddToBag: (perfume: PerfumeProduct, size: SizeOption) => void;
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const;

/**
 * Refined Couture Scent Consultation (#concierge).
 * Six airy hairline mood rows driven directly by the real JAGS & HARIS lineup
 * paired beside a tall borderless editorial recommendation portrait.
 */
export function ScentConciergeSection({
  perfumes,
  onInspect3D,
  onAddToBag,
}: ScentConciergeSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(perfumes[0]?.id ?? 'turkish-ayzor');
  const reduce = useReducedMotion();

  const matched = perfumes.find((p) => p.id === selectedId) ?? perfumes[0];
  const defaultSize = matched.sizes[0];

  return (
    <section
      id="concierge"
      className="relative z-[30] py-24 lg:py-36"
      style={{ backgroundColor: 'var(--bg-stage)' }}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-center">
          {/* Left Couture Hairline Mood Ledger (All 6 Real Creations) */}
          <div className="lg:col-span-6">
            <h2
              className="font-display font-medium leading-[1.04]"
              style={{
                fontSize: 'clamp(2.5rem, 4.2vw, 3.8rem)',
                color: 'var(--ink-primary)',
              }}
            >
              Find Your Scent
            </h2>

            <div
              role="radiogroup"
              aria-label="Choose a fragrance atmosphere"
              className="mt-8 border-t"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {perfumes.map((perfume, idx) => {
                const active = matched.id === perfume.id;
                const numeral = ROMAN_NUMERALS[idx] ?? String(idx + 1);
                return (
                  <button
                    key={perfume.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedId(perfume.id)}
                    className="btn-tactile w-full py-4 border-b text-left flex items-baseline justify-between gap-5"
                    style={{
                      borderColor: active ? 'var(--gold-accent)' : 'var(--border-hairline)',
                      opacity: active ? 1 : 0.58,
                    }}
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className="italic text-[19px] w-7 shrink-0"
                        style={{ color: active ? 'var(--gold-text)' : 'var(--ink-muted)' }}
                      >
                        {numeral}.
                      </span>
                      <div>
                        <span
                          className="block font-display text-[24px] sm:text-[27px] leading-[1.1] font-medium"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {perfume.moodLabel}
                        </span>
                        <span
                          className="block mt-0.5 italic text-[16px]"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          {perfume.moodHint}
                        </span>
                      </div>
                    </div>

                    <span
                      className="hidden sm:inline text-[13px] font-semibold tracking-[0.10em] shrink-0"
                      style={{ color: active ? 'var(--gold-text)' : 'var(--ink-muted)' }}
                    >
                      {perfume.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Borderless Editorial Recommendation Portrait */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={matched.id}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col"
              >
                <div className="img-frame aspect-[4/4.3] max-h-[560px] w-full">
                  <img
                    src={matched.image}
                    alt={matched.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <div className="mt-7 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div>
                    <h3
                      className="font-display text-[32px] leading-[1.08] font-medium"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {matched.name}
                    </h3>
                    <p className="mt-0.5 italic text-[20px]" style={{ color: 'var(--gold-text)' }}>
                      {matched.subtitle}
                    </p>
                    <p
                      className="mt-1 text-[18px] tabular-nums"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {defaultSize.label}, {formatInr(defaultSize.price)}
                    </p>
                    <p className="mt-1 italic text-[15px]" style={{ color: 'var(--gold-text)' }}>
                      {SAME_DAY_DELIVERY_NOTE}
                    </p>
                  </div>

                  <div className="flex items-center gap-5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onAddToBag(matched, defaultSize)}
                      className="btn-tactile btn-primary h-12 px-7 inline-flex items-center gap-2 text-[14px] font-semibold tracking-[0.10em] uppercase"
                    >
                      <Plus size={14} weight="bold" aria-hidden="true" />
                      <span>Add to Bag</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onInspect3D(matched)}
                      className="btn-tactile tab-underline min-h-[44px] inline-flex items-center text-[16px] font-medium"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      View Bottle
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
