import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  DISCOVERY_COFFRET,
  formatInr,
  SAME_DAY_DELIVERY_NOTE,
  type PerfumeProduct,
  type SizeOption,
} from '../data/perfumes';

interface HouseNotesSectionProps {
  perfumes: PerfumeProduct[];
  onInspect3D: (perfume: PerfumeProduct) => void;
  onAddToBag: (perfume: PerfumeProduct, size: SizeOption) => void;
  onBuyNow: (perfume: PerfumeProduct, size: SizeOption) => void;
  onAddCoffret: () => void;
}

/**
 * Elevated Haute-Parfumerie Raw Composition & La Collection Coffret Spread (#FCFAF8 Porcelain).
 *   - Left: Dynamic editorial photo diptych that updates LIVE for each of the 6 perfumes
 *     (active bottle portrait + layered botanical ingredients study inset + edition plate).
 *   - Right: Single-line fragrance bar, 3-column olfactory performance strip, and three sculpted
 *     wear-timeline accord bands (I. First Mist -> II. Heart on Skin -> III. Midnight Trail)
 *     with bronze evolution progress bars and individual separated botanicals.
 */
export function HouseNotesSection({
  perfumes,
  onInspect3D,
  onAddToBag,
  onBuyNow,
  onAddCoffret,
}: HouseNotesSectionProps) {
  const [selectedId, setSelectedId] = useState(perfumes[0].id);
  const reduce = useReducedMotion();

  const currentIdx = Math.max(
    0,
    perfumes.findIndex((p) => p.id === selectedId)
  );
  const current = perfumes[currentIdx] ?? perfumes[0];
  const defaultSize = current.sizes[0];
  const editionNo = String(currentIdx + 1).padStart(2, '0');

  return (
    <section
      id="notes"
      className="relative z-[25] py-24 md:py-36 border-t overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-page)',
        borderColor: 'var(--border-bronze)',
      }}
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 md:px-12">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p
              className="font-sans text-[12px] font-bold tracking-[0.5em] uppercase"
              style={{ color: 'var(--gold-text)' }}
            >
              Olfactory Architecture
            </p>
            <h2
              className="mt-3 font-serif font-light tracking-tight leading-[0.98]"
              style={{
                fontSize: 'clamp(3rem, 5.6vw, 4.8rem)',
                color: 'var(--ink-primary)',
              }}
            >
              Raw{' '}
              <span className="italic" style={{ color: 'var(--gold-text)' }}>
                Composition.
              </span>
            </h2>
          </div>

          <p
            className="font-serif italic text-[20px] max-w-[34ch] md:text-right"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Select any creation to trace its twelve-hour evolution from first mist to skin drydown.
          </p>
        </div>

        {/* Single-Line Interactive 6-Perfume Selector Strip */}
        <div
          className="mt-10 border-y overflow-x-auto"
          style={{
            borderColor: 'rgba(44, 42, 38, 0.14)',
            scrollbarWidth: 'none',
          }}
        >
          <div
            role="tablist"
            aria-label="Inspect composition by fragrance"
            className="flex flex-nowrap items-center justify-between gap-2 min-w-max py-2"
          >
            {perfumes.map((p, idx) => {
              const active = p.id === current.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedId(p.id)}
                  className="btn-tactile relative min-h-[44px] px-4 lg:px-5 inline-flex items-center justify-center gap-2 whitespace-nowrap font-sans text-[11px] font-bold tracking-[0.2em] uppercase"
                  style={{
                    color: active ? '#FCFAF8' : 'var(--ink-secondary)',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="composition-perfume-pill"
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
                    style={{ color: active ? '#E6D4BA' : 'var(--gold-text)' }}
                  >
                    0{idx + 1}
                  </span>
                  <span className="relative z-10">{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rich Visual Editorial Composition Spread */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Dynamic Layered Bottle + Macro Botanical Study Diptych */}
          <div className="lg:col-span-5 relative pb-12 sm:pb-16">
            <AnimatePresence mode="wait">
              <motion.figure
                key={current.id}
                initial={reduce ? false : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                className="img-frame aspect-[4/4.9] w-full sm:w-[90%]"
              >
                <img
                  src={current.image}
                  alt={current.imageAlt}
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </motion.figure>
            </AnimatePresence>

            {/* Layered Botanical Still-Life Inset */}
            <figure
              className="img-frame absolute right-0 bottom-0 w-[44%] aspect-square border-4 border-[#FCFAF8]"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <img
                src="/images/campaign-ingredients.jpg"
                alt="Hand-harvested damask rose petals, Kashmiri saffron threads, amber resin, and smoked oud wood"
                loading="lazy"
                className="w-full h-full object-cover object-center"
              />
            </figure>

            {/* Edition Tag Tucked Cleanly Below Main Frame */}
            <div className="mt-5 max-w-[52%]">
              <p
                className="font-sans text-[10px] font-bold tracking-[0.26em] uppercase"
                style={{ color: 'var(--gold-text)' }}
              >
                FORMULA {editionNo}
              </p>
              <p
                className="mt-1 font-serif italic text-[19px] leading-snug"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Composed for {current.season.toLowerCase()}.
              </p>
            </div>
          </div>

          {/* Right: Architectural Scent Evolution Timeline & Performance Specs */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Title + Price Row */}
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h3
                    className="font-serif text-4xl sm:text-5xl font-light leading-none"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {current.name}{' '}
                    <span className="italic" style={{ color: 'var(--gold-text)' }}>
                      {current.subtitle}
                    </span>
                  </h3>
                  <span
                    className="font-sans text-[14px] font-bold tracking-[0.2em] uppercase tabular-nums"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {formatInr(defaultSize.price)} ({defaultSize.label})
                  </span>
                </div>

                <p
                  className="mt-4 font-sans text-[13px] leading-[1.9] max-w-[58ch]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {current.description}
                </p>

                {/* 3-Column Perfumery Spec Strip */}
                <div
                  className="mt-7 py-4 border-y grid grid-cols-3 gap-4"
                  style={{ borderColor: 'rgba(44, 42, 38, 0.14)' }}
                >
                  <div>
                    <span
                      className="block font-sans text-[10px] font-bold tracking-[0.22em] uppercase"
                      style={{ color: 'var(--gold-text)' }}
                    >
                      Concentration
                    </span>
                    <span
                      className="mt-1 block font-serif text-[19px] sm:text-[21px] font-light leading-tight"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {current.concentration}
                    </span>
                  </div>
                  <div className="pl-4 border-l" style={{ borderColor: 'rgba(44, 42, 38, 0.12)' }}>
                    <span
                      className="block font-sans text-[10px] font-bold tracking-[0.22em] uppercase"
                      style={{ color: 'var(--gold-text)' }}
                    >
                      Longevity
                    </span>
                    <span
                      className="mt-1 block font-serif text-[19px] sm:text-[21px] font-light leading-tight"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {current.longevity}
                    </span>
                  </div>
                  <div className="pl-4 border-l" style={{ borderColor: 'rgba(44, 42, 38, 0.12)' }}>
                    <span
                      className="block font-sans text-[10px] font-bold tracking-[0.22em] uppercase"
                      style={{ color: 'var(--gold-text)' }}
                    >
                      Sillage
                    </span>
                    <span
                      className="mt-1 block font-serif text-[19px] sm:text-[21px] font-light leading-tight"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {current.sillage}
                    </span>
                  </div>
                </div>

                {/* Sculpted 3-Stage Wear Evolution Timeline */}
                <div className="mt-8 space-y-4">
                  {current.movements.map((movement, mIdx) => {
                    const barScale = mIdx === 0 ? 0.34 : mIdx === 1 ? 0.68 : 1;
                    return (
                      <div
                        key={movement.numeral}
                        className="p-5 sm:p-6 border"
                        style={{
                          backgroundColor: mIdx === 1 ? '#F0EBE1' : '#F7F3EC',
                          borderColor: 'rgba(139, 115, 85, 0.20)',
                        }}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-3">
                            <span
                              className="font-serif italic text-[20px]"
                              style={{ color: 'var(--gold-text)' }}
                            >
                              {movement.numeral}.
                            </span>
                            <span
                              className="font-sans text-[11px] font-bold tracking-[0.26em] uppercase"
                              style={{ color: 'var(--ink-primary)' }}
                            >
                              {movement.stage}
                            </span>
                          </div>
                          <span
                            className="font-serif italic text-[16px]"
                            style={{ color: 'var(--ink-secondary)' }}
                          >
                            {movement.window}
                          </span>
                        </div>

                        {/* Individual Botanical Trio */}
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4">
                          {movement.notes.map((note, nIdx) => (
                            <span
                              key={note}
                              className={`font-serif text-[21px] sm:text-[22px] font-light leading-snug ${
                                nIdx > 0 ? 'sm:pl-4 sm:border-l' : ''
                              }`}
                              style={{
                                color: 'var(--ink-primary)',
                                borderColor: 'rgba(44, 42, 38, 0.14)',
                              }}
                            >
                              {note}
                            </span>
                          ))}
                        </div>

                        {/* GPU-Composited Bronze Progression Hairline */}
                        <div
                          aria-hidden="true"
                          className="mt-4 h-[1.5px] w-full overflow-hidden"
                          style={{ backgroundColor: 'rgba(44, 42, 38, 0.10)' }}
                        >
                          <div
                            className="h-full w-full"
                            style={{
                              backgroundColor: 'var(--gold-accent)',
                              transform: `scaleX(${barScale})`,
                              transformOrigin: 'left center',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Action Row */}
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => onBuyNow(current, defaultSize)}
                    className="btn-tactile btn-primary min-h-[46px] px-8 font-sans text-[11px] font-bold tracking-[0.28em] uppercase"
                  >
                    Buy Now ({formatInr(defaultSize.price)})
                  </button>

                  <button
                    type="button"
                    onClick={() => onAddToBag(current, defaultSize)}
                    className="btn-tactile btn-secondary min-h-[46px] px-6 font-sans text-[11px] font-bold tracking-[0.22em] uppercase"
                  >
                    + Add to Bag
                  </button>

                  <button
                    type="button"
                    onClick={() => onInspect3D(current)}
                    className="btn-tactile min-h-[44px] font-sans text-[11px] font-bold tracking-[0.22em] uppercase hover:text-[#1A1918]"
                    style={{ color: 'var(--gold-text)' }}
                  >
                    Inspect 3D Bottle
                  </button>
                </div>

                <p
                  className="mt-4 font-serif italic text-[18px]"
                  style={{ color: 'var(--gold-text)' }}
                >
                  {SAME_DAY_DELIVERY_NOTE}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Part 2: La Collection Coffret Editorial Spread */}
        <div
          id="discovery"
          className="mt-28 md:mt-36 pt-20 border-t grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
          style={{ borderColor: 'var(--border-bronze)' }}
        >
          <div className="lg:col-span-5">
            <p
              className="font-sans text-[11px] font-bold tracking-[0.42em] uppercase"
              style={{ color: 'var(--gold-text)' }}
            >
              Six Creations, 6 x 10 mL
            </p>
            <h3
              className="mt-3 font-serif font-light leading-[1.02]"
              style={{
                fontSize: 'clamp(2.6rem, 4.4vw, 4rem)',
                color: 'var(--ink-primary)',
              }}
            >
              La Collection{' '}
              <span className="italic block" style={{ color: 'var(--gold-text)' }}>
                Coffret.
              </span>
            </h3>
            <p
              className="mt-6 font-sans text-[13px] leading-[1.9]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {DISCOVERY_COFFRET.description}
            </p>
            <p
              className="mt-4 font-serif italic text-[19px]"
              style={{ color: 'var(--gold-text)' }}
            >
              {SAME_DAY_DELIVERY_NOTE}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-8">
              <span
                className="font-sans text-[14px] font-bold tracking-[0.24em] uppercase tabular-nums"
                style={{ color: 'var(--ink-primary)' }}
              >
                {formatInr(DISCOVERY_COFFRET.price)} INR
              </span>

              <button
                type="button"
                onClick={onAddCoffret}
                className="btn-tactile btn-primary min-h-[48px] px-8 font-sans text-[11px] font-bold tracking-[0.28em] uppercase"
              >
                Acquire Coffret
              </button>
            </div>
          </div>

          <figure className="lg:col-span-7 img-frame aspect-[16/10] w-full">
            <img
              src={DISCOVERY_COFFRET.image}
              alt={DISCOVERY_COFFRET.imageAlt}
              loading="lazy"
              className="w-full h-full object-cover object-center"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
