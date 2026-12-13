import { useState } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Plus, Heart } from '@phosphor-icons/react';
import {
  formatInr,
  SAME_DAY_DELIVERY_NOTE,
  type PerfumeProduct,
  type ScentFamily,
  type SizeOption,
} from '../data/perfumes';

interface CollectionSectionProps {
  perfumes: PerfumeProduct[];
  wishlistIds: string[];
  showSavedOnly: boolean;
  onToggleShowSavedOnly: (val: boolean) => void;
  onToggleWishlist: (perfume: PerfumeProduct) => void;
  onAddToBag: (perfume: PerfumeProduct, size: SizeOption) => void;
  onInspect3D: (perfume: PerfumeProduct) => void;
}

const FILTER_FAMILIES: Array<'All' | ScentFamily> = [
  'All',
  'Oud & Spice',
  'Floral Bloom',
  'Velvet Musk',
  'Fresh Aquatic',
  'Botanical Eden',
  'Dark Gourmand',
];

/**
 * Pure Gallery-Minimalist Collection Section for all 6 JAGS & HARIS creations.
 * Symmetrical zero-orphan 1 + 2 + 3 architectural layout when viewing All:
 *   - Flagship AYZOR spans 12 columns
 *   - QAYRA & RÊVE BLANC form a balanced 6 + 6 editorial diptych
 *   - LUEUR BLANCHE, SECRET D'AMOUR & VELOURS NOIR form a clean 4 + 4 + 4 gallery row
 */
export function CollectionSection({
  perfumes,
  wishlistIds,
  showSavedOnly,
  onToggleShowSavedOnly,
  onToggleWishlist,
  onAddToBag,
  onInspect3D,
}: CollectionSectionProps) {
  const [selectedFamily, setSelectedFamily] = useState<'All' | ScentFamily>('All');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>(() =>
    Object.fromEntries(perfumes.map((p) => [p.id, p.sizes[0].ml]))
  );
  const [gridRef] = useAutoAnimate<HTMLDivElement>({ duration: 240, easing: 'ease-out' });

  const getActiveSize = (perfume: PerfumeProduct): SizeOption => {
    const ml = selectedSizes[perfume.id] ?? perfume.sizes[0].ml;
    return perfume.sizes.find((s) => s.ml === ml) ?? perfume.sizes[0];
  };

  let visiblePerfumes =
    selectedFamily === 'All'
      ? perfumes
      : perfumes.filter((p) => p.family === selectedFamily);

  if (showSavedOnly) {
    visiblePerfumes = visiblePerfumes.filter((p) => wishlistIds.includes(p.id));
  }

  const isUnfilteredSix =
    selectedFamily === 'All' && !showSavedOnly && visiblePerfumes.length === 6;

  return (
    <section
      id="collection"
      className="relative z-[30] py-24 lg:py-32"
      style={{ backgroundColor: 'var(--bg-page)' }}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Clean Single-Row Editorial Header + Minimalist Filters */}
        <div
          className="pb-6 border-b flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <h2
              className="font-display font-medium leading-[1.02]"
              style={{
                fontSize: 'clamp(2.6rem, 4.4vw, 4rem)',
                color: 'var(--ink-primary)',
              }}
            >
              The Collection
            </h2>
            <p className="mt-2 italic text-[19px]" style={{ color: 'var(--gold-text)' }}>
              {SAME_DAY_DELIVERY_NOTE}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter fragrances by scent family"
            className="flex flex-wrap items-center gap-x-6 gap-y-1"
          >
            {FILTER_FAMILIES.map((family) => {
              const isSelected = selectedFamily === family && !showSavedOnly;
              return (
                <button
                  key={family}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    onToggleShowSavedOnly(false);
                    setSelectedFamily(family);
                  }}
                  className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[15px] font-medium"
                  style={{
                    color: isSelected ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  }}
                >
                  {family}
                </button>
              );
            })}

            <button
              type="button"
              role="tab"
              aria-selected={showSavedOnly}
              onClick={() => onToggleShowSavedOnly(!showSavedOnly)}
              className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-center gap-1.5 text-[15px] font-medium"
              style={{
                color: showSavedOnly ? 'var(--gold-text)' : 'var(--ink-muted)',
              }}
            >
              <Heart size={16} weight={showSavedOnly ? 'fill' : 'light'} aria-hidden="true" />
              <span>Saved ({wishlistIds.length})</span>
            </button>
          </div>
        </div>

        {/* Empty Saved State */}
        {visiblePerfumes.length === 0 ? (
          <div className="mt-16 py-20 text-center flex flex-col items-center">
            <p className="font-display text-[28px]" style={{ color: 'var(--ink-primary)' }}>
              No saved fragrances yet
            </p>
            <button
              type="button"
              onClick={() => {
                onToggleShowSavedOnly(false);
                setSelectedFamily('All');
              }}
              className="mt-6 btn-tactile btn-secondary h-11 px-7 text-[15px] font-semibold tracking-[0.06em]"
            >
              View All
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-10 gap-y-16"
          >
            {visiblePerfumes.map((perfume, idx) => {
              const activeSize = getActiveSize(perfume);
              const isSaved = wishlistIds.includes(perfume.id);
              const isHeroFeature =
                perfume.isFlagship && selectedFamily === 'All' && !showSavedOnly;

              if (isHeroFeature) {
                return (
                  <article
                    key={perfume.id}
                    className="md:col-span-2 lg:col-span-12 pb-16 border-b grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="lg:col-span-6 img-frame aspect-[4/4.2] max-h-[600px] w-full">
                      <img
                        src={perfume.image}
                        alt={perfume.imageAlt}
                        loading="eager"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    <div className="lg:col-span-6 flex flex-col items-start lg:pl-4">
                      <div className="w-full flex items-start justify-between gap-4">
                        <div>
                          <h3
                            className="font-display font-medium leading-[1.02]"
                            style={{
                              fontSize: 'clamp(2.6rem, 4vw, 3.8rem)',
                              color: 'var(--ink-primary)',
                            }}
                          >
                            {perfume.name}
                          </h3>
                          <p
                            className="mt-1 italic text-[22px]"
                            style={{ color: 'var(--gold-text)' }}
                          >
                            {perfume.subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleWishlist(perfume)}
                          aria-label={
                            isSaved
                              ? `Remove ${perfume.name} from saved`
                              : `Save ${perfume.name}`
                          }
                          aria-pressed={isSaved}
                          className="btn-tactile w-11 h-11 flex items-center justify-center shrink-0"
                          style={{
                            color: isSaved ? 'var(--gold-accent)' : 'var(--ink-muted)',
                          }}
                        >
                          <Heart size={22} weight={isSaved ? 'fill' : 'light'} aria-hidden="true" />
                        </button>
                      </div>

                      <p
                        className="mt-6 text-[20px] leading-[1.68] max-w-[38ch]"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {perfume.tagline}
                      </p>

                      {/* Clean Hairline Volume Selector + INR Price */}
                      <div className="mt-9 flex flex-wrap items-center gap-8">
                        <div className="flex items-center gap-6">
                          {perfume.sizes.map((size) => {
                            const active = size.ml === activeSize.ml;
                            return (
                              <button
                                key={size.ml}
                                type="button"
                                onClick={() =>
                                  setSelectedSizes((prev) => ({ ...prev, [perfume.id]: size.ml }))
                                }
                                aria-pressed={active}
                                data-active={active ? 'true' : undefined}
                                className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[16px] font-semibold tabular-nums"
                                style={{
                                  color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                                }}
                              >
                                {size.label}
                              </button>
                            );
                          })}
                        </div>

                        <span
                          className="font-display text-[32px] font-medium tabular-nums"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {formatInr(activeSize.price)}
                        </span>
                      </div>

                      {/* Clean Actions + Same-Day Note */}
                      <div className="mt-8 flex flex-wrap items-center gap-5">
                        <button
                          type="button"
                          onClick={() => onAddToBag(perfume, activeSize)}
                          className="btn-tactile btn-primary h-12 px-8 inline-flex items-center gap-2 text-[15px] font-semibold tracking-[0.10em] uppercase"
                        >
                          <Plus size={15} weight="bold" aria-hidden="true" />
                          <span>Add to Bag</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onInspect3D(perfume)}
                          className="btn-tactile tab-underline min-h-[44px] inline-flex items-center text-[16px] font-semibold tracking-[0.04em]"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          View Bottle
                        </button>
                      </div>

                      <p
                        className="mt-4 italic text-[16px]"
                        style={{ color: 'var(--gold-text)' }}
                      >
                        {SAME_DAY_DELIVERY_NOTE}
                      </p>
                    </div>
                  </article>
                );
              }

              const isDiptychCard = isUnfilteredSix && (idx === 1 || idx === 2);
              const colSpanClass = isDiptychCard ? 'lg:col-span-6' : 'lg:col-span-4';
              const frameAspectClass = isDiptychCard
                ? 'aspect-[4/4.1] max-h-[540px]'
                : 'aspect-[3/3.6]';

              return (
                <article
                  key={perfume.id}
                  className={`${colSpanClass} flex flex-col justify-between`}
                >
                  <div>
                    <div className={`img-frame ${frameAspectClass} w-full`}>
                      <img
                        src={perfume.image}
                        alt={perfume.imageAlt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    <div className="mt-5 flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <h3
                          className="font-display text-[28px] leading-[1.1] font-medium truncate"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {perfume.name}
                        </h3>
                        <p className="mt-0.5 italic text-[18px]" style={{ color: 'var(--gold-text)' }}>
                          {perfume.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className="font-display text-[24px] font-medium tabular-nums"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {formatInr(activeSize.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(perfume)}
                          aria-label={
                            isSaved
                              ? `Remove ${perfume.name} from saved`
                              : `Save ${perfume.name}`
                          }
                          aria-pressed={isSaved}
                          className="btn-tactile w-11 h-11 flex items-center justify-center"
                          style={{
                            color: isSaved ? 'var(--gold-accent)' : 'var(--ink-muted)',
                          }}
                        >
                          <Heart size={19} weight={isSaved ? 'fill' : 'light'} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    {/* Frameless Volume Tabs */}
                    <div className="mt-3 flex items-center gap-5">
                      {perfume.sizes.map((size) => {
                        const active = size.ml === activeSize.ml;
                        return (
                          <button
                            key={size.ml}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [perfume.id]: size.ml }))
                            }
                            aria-pressed={active}
                            data-active={active ? 'true' : undefined}
                            className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-center text-[15px] font-medium tabular-nums"
                            style={{
                              color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                            }}
                          >
                            {size.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Clean Action Pair */}
                    <div className="mt-4 flex items-center gap-5">
                      <button
                        type="button"
                        onClick={() => onAddToBag(perfume, activeSize)}
                        className="btn-tactile btn-primary flex-1 h-12 px-5 inline-flex items-center justify-center gap-2 text-[14px] font-semibold tracking-[0.10em] uppercase"
                      >
                        <Plus size={14} weight="bold" aria-hidden="true" />
                        <span>Add to Bag</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onInspect3D(perfume)}
                        aria-label={`View ${perfume.name} bottle`}
                        className="btn-tactile min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[16px] font-medium"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        View
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
