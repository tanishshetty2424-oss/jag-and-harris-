import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  formatInr,
  SAME_DAY_DELIVERY_NOTE,
  type PerfumeProduct,
  type ScentFamily,
  type SizeOption,
} from '../data/perfumes';

interface ExclusiveArchiveSectionProps {
  perfumes: PerfumeProduct[];
  onAddToBag: (perfume: PerfumeProduct, size: SizeOption) => void;
  onBuyNow: (perfume: PerfumeProduct, size: SizeOption) => void;
  onInspect3D: (perfume: PerfumeProduct) => void;
}

const FILTER_FAMILIES: Array<{ value: 'All' | ScentFamily; label: string }> = [
  { value: 'All', label: 'All Editions' },
  { value: 'Oud & Spice', label: 'Oud & Spice' },
  { value: 'Floral Bloom', label: 'Floral Bloom' },
  { value: 'Velvet Musk', label: 'Velvet Musk' },
  { value: 'Fresh Aquatic', label: 'Fresh Aquatic' },
  { value: 'Botanical Eden', label: 'Botanical Eden' },
  { value: 'Dark Gourmand', label: 'Dark Gourmand' },
];

/**
 * Refined Lumina Boutique / Exclusive Archive (#F0EBE1 Warm Linen).
 *   - Clean editorial header paired with a dedicated SINGLE-LINE full-width architectural
 *     scent-family bar with spring-sliding active state (never wraps onto 2 lines!)
 *   - Balanced 3-column x 2-row museum photography gallery for all 6 JAGS & HARIS perfumes.
 */
export function ExclusiveArchiveSection({
  perfumes,
  onAddToBag,
  onBuyNow,
  onInspect3D,
}: ExclusiveArchiveSectionProps) {
  const reduce = useReducedMotion();
  const [selectedFamily, setSelectedFamily] = useState<'All' | ScentFamily>('All');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>(() =>
    Object.fromEntries(perfumes.map((p) => [p.id, p.sizes[0].ml]))
  );

  const getActiveSize = (perfume: PerfumeProduct): SizeOption => {
    const ml = selectedSizes[perfume.id] ?? perfume.sizes[0].ml;
    return perfume.sizes.find((s) => s.ml === ml) ?? perfume.sizes[0];
  };

  const visiblePerfumes =
    selectedFamily === 'All'
      ? perfumes
      : perfumes.filter((p) => p.family === selectedFamily);

  return (
    <section
      id="collection"
      className="relative z-[25] py-24 md:py-32 overflow-hidden border-t"
      style={{
        backgroundColor: 'var(--bg-archive)',
        borderColor: 'var(--border-bronze)',
      }}
    >
      {/* Signature Lumina Giant Faint Serif Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-[120px] left-1/2 -translate-x-1/2 whitespace-nowrap font-serif font-light tracking-tight leading-none"
        style={{
          fontSize: 'clamp(8rem, 22vw, 23rem)',
          color: 'rgba(26, 25, 24, 0.036)',
        }}
      >
        BOUTIQUE
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 md:px-12">
        {/* Top Editorial Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p
              className="font-sans text-[12px] font-bold tracking-[0.5em] uppercase"
              style={{ color: 'var(--gold-text)' }}
            >
              Exclusive Archive
            </p>
            <h2
              className="mt-3 font-serif font-light tracking-tight leading-[0.96]"
              style={{
                fontSize: 'clamp(3.2rem, 6.2vw, 5.4rem)',
                color: 'var(--ink-primary)',
              }}
            >
              Curated{' '}
              <span className="italic" style={{ color: 'var(--gold-text)' }}>
                Excellence.
              </span>
            </h2>
          </div>

          <div className="flex flex-col md:items-end text-left md:text-right">
            <p
              className="font-sans text-[11px] font-bold tracking-[0.28em] uppercase"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Six Signature Extraits
            </p>
            <p
              className="mt-1.5 font-serif italic text-[21px]"
              style={{ color: 'var(--gold-text)' }}
            >
              {SAME_DAY_DELIVERY_NOTE}
            </p>
          </div>
        </div>

        {/* Dedicated Single-Line Full-Width Architectural Scent-Family Strip (Zero Wrapping!) */}
        <div
          className="mt-10 mb-14 border-y overflow-x-auto"
          style={{
            borderColor: 'rgba(44, 42, 38, 0.16)',
            scrollbarWidth: 'none',
          }}
        >
          <div
            role="tablist"
            aria-label="Filter fragrances by family"
            className="flex flex-nowrap items-center justify-between gap-2 min-w-max py-2"
          >
            {FILTER_FAMILIES.map((family, idx) => {
              const active = selectedFamily === family.value;
              return (
                <button
                  key={family.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedFamily(family.value)}
                  className="btn-tactile relative min-h-[44px] px-4 lg:px-5 inline-flex items-center justify-center gap-2 whitespace-nowrap font-sans text-[11px] font-bold tracking-[0.2em] uppercase"
                  style={{
                    color: active ? '#FCFAF8' : 'var(--ink-secondary)',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="boutique-family-pill"
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 36 }
                      }
                      className="absolute inset-0 z-0"
                      style={{ backgroundColor: 'var(--ink-primary)' }}
                    />
                  )}
                  <span
                    className="relative z-10 font-serif italic text-[14px] font-normal"
                    style={{
                      color: active ? '#E6D4BA' : 'var(--gold-text)',
                    }}
                  >
                    {idx === 0 ? 'All' : `0${idx}`}
                  </span>
                  <span className="relative z-10">
                    {idx === 0 ? 'Editions' : family.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean, Symmetrical 3 x 2 Parisian Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-16">
          {visiblePerfumes.map((perfume) => {
            const editionNumber = String(
              perfumes.findIndex((p) => p.id === perfume.id) + 1
            ).padStart(2, '0');
            const activeSize = getActiveSize(perfume);

            return (
              <motion.article
                key={perfume.id}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col justify-between"
              >
                <div>
                  {/* Uniform Full-Bleed Architectural Portrait Frame */}
                  <div className="relative aspect-[4/4.7] w-full overflow-hidden bg-[#E8E4D8]">
                    <img
                      src={perfume.image}
                      alt={perfume.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                    />

                    {/* Subtle Lumina Frosted Hover Overlay */}
                    <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 p-6">
                      <button
                        type="button"
                        onClick={() => onBuyNow(perfume, activeSize)}
                        className="btn-tactile min-h-[46px] bg-white text-[#2C2A26] hover:bg-[#2C2A26] hover:text-white py-3.5 px-8 font-sans text-[11px] font-bold tracking-[0.28em] uppercase shadow-xl"
                      >
                        Buy Now
                      </button>
                      <button
                        type="button"
                        onClick={() => onInspect3D(perfume)}
                        className="btn-tactile min-h-[44px] px-5 bg-[#FCFAF8]/90 text-[#1A1918] hover:bg-[#1A1918] hover:text-[#FCFAF8] font-sans text-[10px] font-bold tracking-[0.24em] uppercase"
                      >
                        Inspect 3D
                      </button>
                    </div>
                  </div>

                  {/* Clean Lumina Edition Header & INR Price */}
                  <div className="mt-6">
                    <p
                      className="font-sans text-[10px] font-bold tracking-[0.24em] uppercase flex items-center justify-between gap-2"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      <span>
                        EDITION {editionNumber}{' '}
                        <span className="ml-2 text-[#8B7355]">{perfume.subtitle}</span>
                      </span>
                      {perfume.isFlagship && (
                        <span style={{ color: 'var(--gold-text)' }}>Signature</span>
                      )}
                    </p>

                    <div className="mt-2 flex items-baseline justify-between gap-4">
                      <h3
                        className="font-serif text-[32px] sm:text-[36px] leading-[1.04] font-light transition-colors duration-300 group-hover:text-[#8B7355]"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {perfume.name}
                      </h3>

                      <span
                        className="font-sans text-[13px] font-bold tracking-[0.16em] tabular-nums shrink-0"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {formatInr(activeSize.price)}
                      </span>
                    </div>

                    <p
                      className="mt-2 font-sans text-[12px] leading-[1.7] line-clamp-2"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {perfume.tagline}
                    </p>
                  </div>
                </div>

                {/* Clean Volume Tabs & Action Hairline Footer */}
                <div
                  className="mt-5 pt-3 pb-4 border-t border-b flex flex-col gap-3"
                  style={{
                    borderTopColor: 'rgba(44, 42, 38, 0.10)',
                    borderBottomColor: 'rgba(44, 42, 38, 0.22)',
                  }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {perfume.sizes.map((size) => {
                        const active = size.ml === activeSize.ml;
                        return (
                          <button
                            key={size.ml}
                            type="button"
                            aria-pressed={active}
                            data-active={active ? 'true' : undefined}
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [perfume.id]: size.ml }))
                            }
                            className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-center justify-center font-sans text-[11px] font-bold tracking-[0.1em] uppercase tabular-nums"
                            style={{
                              color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                            }}
                          >
                            {size.label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspect3D(perfume)}
                      aria-label={`View ${perfume.name} in 3D`}
                      className="btn-tactile min-h-[44px] min-w-[44px] inline-flex items-center justify-end font-sans text-[11px] font-bold tracking-[0.18em] uppercase hover:text-[#1A1918]"
                      style={{ color: 'var(--gold-text)' }}
                    >
                      3D View
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onBuyNow(perfume, activeSize)}
                      className="btn-tactile btn-primary flex-1 min-h-[44px] px-4 font-sans text-[11px] font-bold tracking-[0.24em] uppercase"
                    >
                      Buy Now
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToBag(perfume, activeSize)}
                      className="btn-tactile btn-secondary min-h-[44px] px-4 font-sans text-[11px] font-bold tracking-[0.2em] uppercase"
                    >
                      + Bag
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
