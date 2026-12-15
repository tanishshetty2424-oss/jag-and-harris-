import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import {
  formatInr,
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
 * Computes signed circular slot offset for 6 perfumes relative to centerIndex:
 *   -1 = Left Flank, 0 = Center Spotlight, +1 = Right Flank,
 *   -2 / +2 = Offstage Staging Wings, +/-3 = Back Wrap Slot (always hidden at opacity 0).
 */
function getSignedSlot(index: number, centerIndex: number, count: number, lastDir: -1 | 1): number {
  const raw = ((index - centerIndex) % count + count) % count;
  if (raw === 0) return 0;
  if (raw === 1) return 1;
  if (raw === 2) return 2;
  if (raw === count - 1) return -1;
  if (raw === count - 2) return -2;
  // Exact opposite side (raw === 3 for 6 items): park invisibly on incoming offstage side
  return lastDir > 0 ? 3 : -3;
}

/**
 * Editorial Boutique Buying Stage:
 *   - Sunlit warm travertine-linen backdrop (#ECE4D8) feathering smoothly into Raw Composition (#FAF4EE).
 *   - Single-line scent family selector (ALL EDITIONS + 01..06).
 *   - Continuous 1-at-a-time physical GPU carousel: all 6 cards stay mounted by perfume.id and glide
 *     smoothly across Left / Center / Right slots with zero remount flashing and steady non-jumping arrows.
 */
export function ExclusiveArchiveSection({
  perfumes,
  onBuyNow,
}: ExclusiveArchiveSectionProps) {
  const reduce = useReducedMotion();
  // Default center spotlight on Edition 02 (QAYRA) flanked by Edition 01 (AYZOR) & Edition 03 (RÊVE BLANC)
  const [centerIndex, setCenterIndex] = useState<number>(1);
  const [slideDir, setSlideDir] = useState<-1 | 1>(1);
  const [selectedFamily, setSelectedFamily] = useState<'All' | ScentFamily>('All');
  const prevSlotsRef = useRef<Record<string, number>>({});

  const count = perfumes.length;
  const wrapIndex = useCallback((idx: number) => ((idx % count) + count) % count, [count]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleSelectFamily = (family: 'All' | ScentFamily) => {
    setSelectedFamily(family);
    if (family === 'All') {
      setSlideDir(1);
      setCenterIndex(1);
      return;
    }
    const foundIdx = perfumes.findIndex((p) => p.family === family);
    if (foundIdx >= 0) {
      setSlideDir(foundIdx >= centerIndex ? 1 : -1);
      setCenterIndex(foundIdx);
    }
  };

  // Continuous 1-at-a-time step (never skips 3 at once)
  const handleStep = useCallback(
    (delta: -1 | 1) => {
      setSlideDir(delta);
      setCenterIndex((prev) => {
        const next = wrapIndex(prev + delta);
        setSelectedFamily((currFam) => (currFam === 'All' ? 'All' : perfumes[next].family));
        return next;
      });
    },
    [perfumes, wrapIndex]
  );

  const handleSelectIndex = (idx: number) => {
    const next = wrapIndex(idx);
    if (next === centerIndex) return;
    const diff = (next - centerIndex + count) % count;
    setSlideDir(diff > count / 2 ? -1 : 1);
    setCenterIndex(next);
    if (selectedFamily !== 'All') {
      setSelectedFamily(perfumes[next].family);
    }
  };

  // Record previous slots after commit so invisible back-wrap teleports happen cleanly with duration 0
  const currentSlots: Record<string, number> = {};
  perfumes.forEach((p, idx) => {
    currentSlots[p.id] = getSignedSlot(idx, centerIndex, count, slideDir);
  });

  useEffect(() => {
    prevSlotsRef.current = currentSlots;
  });

  const activeMobilePerfume = perfumes[centerIndex] ?? perfumes[0];
  const activeMobileEditionNo = String(centerIndex + 1).padStart(2, '0');
  const activeMobileSize = activeMobilePerfume.sizes[0];

  return (
    <section
      id="collection"
      aria-label="Boutique Collections"
      className="relative z-[25] pt-24 pb-20 md:pt-28 md:pb-24 overflow-hidden"
      style={{
        backgroundColor: '#ECE4D8',
        boxShadow: '0 -24px 64px -12px rgba(20, 13, 9, 0.24)',
      }}
    >
      {/* Dappled Sunlit Afternoon Shadows + Seamless Top/Bottom Color Continuity Feathering */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 52% 46%, rgba(252, 248, 242, 0.72) 0%, rgba(232, 222, 209, 0.45) 56%, rgba(214, 200, 184, 0.48) 100%)',
          }}
        />
        {/* Soft warm top shadow feather below Twilight Hero Stage */}
        <div
          className="absolute inset-x-0 top-0 h-20"
          style={{
            background:
              'linear-gradient(180deg, rgba(36, 26, 20, 0.14) 0%, rgba(236, 228, 216, 0) 100%)',
          }}
        />
        {/* Soft warm-sand bottom feather blending seamlessly into Raw Composition (#FAF4EE) */}
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{
            background:
              'linear-gradient(180deg, rgba(246, 239, 231, 0) 0%, rgba(246, 239, 231, 0.85) 100%)',
          }}
        />
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.15]"
        >
          <defs>
            <filter id="boutique-leaf-blur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="22" />
            </filter>
          </defs>
          <g filter="url(#boutique-leaf-blur)" fill="#3A2B20">
            <path d="M-60,-40 C160,60 320,160 540,20 C420,190 220,280 -40,260 Z" />
            <path d="M180,-80 C340,90 520,130 680,-20 C560,180 390,310 140,290 Z" />
            <path d="M-80,140 C110,240 240,340 160,520 C40,410 -40,320 -90,220 Z" />
            <path d="M1500,120 C1310,270 1190,460 1280,680 C1380,520 1480,380 1540,240 Z" />
            <path d="M1480,620 C1280,710 1090,780 940,940 C1180,910 1380,840 1520,760 Z" />
            <path d="M-40,760 C160,690 340,760 480,930 C240,920 60,890 -60,840 Z" />
          </g>
        </svg>
      </div>

      <div className="curtain-inner-collection relative z-10 w-full max-w-[1340px] mx-auto px-6 sm:px-8 md:px-12 will-change-transform">
        {/* Single-Line Architectural Scent-Family Filter Bar (True Alpha Right-Edge Fade on Mobile!) */}
        <div
          className="border-b pb-3 overflow-x-auto snap-x snap-mandatory mobile-scroll-fade"
          style={{
            borderColor: 'rgba(36, 26, 20, 0.12)',
            scrollbarWidth: 'none',
          }}
        >
          <div
            role="tablist"
            aria-label="Filter fragrances by scent family"
            className="flex flex-nowrap items-center justify-between gap-2 min-w-max pr-10 lg:pr-0"
          >
            {FILTER_FAMILIES.map((family, idx) => {
              const active = selectedFamily === family.value;
              return (
                <button
                  key={family.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectFamily(family.value)}
                  className="snap-start relative min-h-[44px] px-4 lg:px-5 inline-flex items-center justify-center gap-2 whitespace-nowrap font-sans text-[10.5px] font-normal tracking-[0.22em] uppercase transition-colors duration-200 cursor-pointer"
                  style={{
                    color: active ? '#FAF6F0' : '#3C322A',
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
                      style={{ backgroundColor: '#241A14' }}
                    />
                  )}
                  {idx > 0 && (
                    <span
                      className="relative z-10 font-serif text-[12.5px] font-light tabular-nums"
                      style={{
                        color: active ? 'rgba(245, 239, 231, 0.74)' : '#8C7254',
                      }}
                    >
                      0{idx}
                    </span>
                  )}
                  <span className="relative z-10">{family.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Continuous 1-at-a-Time Physical Carousel Showcase with Rock-Steady Flanking Arrows */}
        <div
          className="relative mt-8 md:mt-10 lg:px-14"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') handleStep(-1);
            if (e.key === 'ArrowRight') handleStep(1);
          }}
        >
          {/* Left Steady Scroll Arrow (Zero transform jump / zero moving animation!) */}
          <div className="hidden lg:flex items-center absolute inset-y-0 left-0 z-30 pointer-events-none">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous fragrance"
              className="pointer-events-auto cursor-pointer inline-flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] rounded-full backdrop-blur-md transition-colors duration-200 hover:bg-[#241A14] hover:text-[#FAF6F0] hover:border-[#241A14]"
              style={{
                backgroundColor: 'rgba(250, 246, 240, 0.90)',
                border: '1px solid rgba(36, 26, 20, 0.24)',
                color: '#241A14',
                boxShadow: '0 12px 26px -12px rgba(24, 16, 10, 0.22)',
              }}
            >
              <ArrowLeft size={17} weight="light" aria-hidden="true" />
            </button>
          </div>

          {/* Right Steady Scroll Arrow (Zero transform jump / zero moving animation!) */}
          <div className="hidden lg:flex items-center absolute inset-y-0 right-0 z-30 pointer-events-none">
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next fragrance"
              className="pointer-events-auto cursor-pointer inline-flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] rounded-full backdrop-blur-md transition-colors duration-200 hover:bg-[#241A14] hover:text-[#FAF6F0] hover:border-[#241A14]"
              style={{
                backgroundColor: 'rgba(250, 246, 240, 0.90)',
                border: '1px solid rgba(36, 26, 20, 0.24)',
                color: '#241A14',
                boxShadow: '0 12px 26px -12px rgba(24, 16, 10, 0.22)',
              }}
            >
              <ArrowRight size={17} weight="light" aria-hidden="true" />
            </button>
          </div>

          {/* DESKTOP PHYSICAL 3-SLOT GLIDE TRACK (All 6 Cards Persistently Mounted -> Silky Glide!) */}
          <div className="hidden lg:flex relative h-[505px] xl:h-[560px] max-w-[1180px] mx-auto items-center justify-center overflow-hidden">
            {perfumes.map((perfume, idx) => {
              const slot = currentSlots[perfume.id];
              const prevSlot = prevSlotsRef.current[perfume.id] ?? slot;
              const isCenter = slot === 0;
              const isVisible = Math.abs(slot) <= 1;
              const isWrappingBehind = Math.abs(slot - prevSlot) > 1 && !isVisible;
              const editionNo = String(idx + 1).padStart(2, '0');
              const defaultSize = perfume.sizes[0];

              const targetX =
                slot === 0
                  ? '0%'
                  : slot === -1
                  ? '-92%'
                  : slot === 1
                  ? '92%'
                  : slot < 0
                  ? '-168%'
                  : '168%';

              const targetScale = isCenter ? 1 : isVisible ? 0.885 : 0.78;
              const targetOpacity = isCenter ? 1 : isVisible ? 0.95 : 0;
              const zIndex = isCenter ? 20 : isVisible ? 10 : 1;

              return (
                <motion.article
                  key={perfume.id}
                  aria-hidden={!isVisible}
                  initial={false}
                  animate={{
                    x: targetX,
                    scale: targetScale,
                    opacity: targetOpacity,
                  }}
                  transition={
                    reduce || isWrappingBehind
                      ? { duration: 0 }
                      : { duration: 0.62, ease: [0.22, 1, 0.36, 1] }
                  }
                  onClick={
                    slot === -1
                      ? () => handleStep(-1)
                      : slot === 1
                      ? () => handleStep(1)
                      : undefined
                  }
                  className={[
                    'group absolute w-[36.5%] aspect-[3/3.9] overflow-hidden select-none will-change-transform',
                    isCenter ? 'rounded-[8px]' : isVisible ? 'cursor-pointer' : 'pointer-events-none',
                  ].join(' ')}
                  style={{
                    zIndex,
                    border: isCenter
                      ? '1px solid rgba(252, 248, 240, 0.90)'
                      : '1px solid rgba(252, 248, 240, 0)',
                    boxShadow: isCenter
                      ? '0 36px 76px -18px rgba(24, 16, 10, 0.38), 0 12px 28px -10px rgba(24, 16, 10, 0.22)'
                      : '0 22px 48px -24px rgba(24, 16, 10, 0.24)',
                  }}
                >
                  {/* Full-Bleed Moody Editorial Bottle Photograph (No Nested Remount Flash!) */}
                  <img
                    src={perfume.boutiqueImage}
                    alt={perfume.imageAlt}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]"
                  />

                  {/* Soft Subtle Card Framing Gradient */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: isCenter
                        ? 'linear-gradient(180deg, rgba(20, 14, 10, 0.32) 0%, rgba(20, 14, 10, 0.0) 36%, rgba(20, 14, 10, 0.0) 74%, rgba(16, 11, 8, 0.52) 100%)'
                        : 'linear-gradient(180deg, rgba(16, 12, 9, 0.38) 0%, rgba(16, 12, 9, 0.06) 38%, rgba(16, 12, 9, 0.08) 72%, rgba(14, 10, 8, 0.58) 100%)',
                    }}
                  />

                  {/* Minimal Card Overlay */}
                  <div className="relative z-10 h-full p-7 xl:p-8 flex flex-col justify-between">
                    <div>
                      <p
                        className="font-sans text-[10px] font-light tracking-[0.28em] uppercase"
                        style={{ color: 'rgba(245, 239, 231, 0.80)' }}
                      >
                        Edition {editionNo}
                      </p>
                      <h3
                        className="mt-2 font-serif font-light leading-[0.94] tracking-[0.03em] uppercase"
                        style={{
                          fontSize:
                            perfume.name.length > 10
                              ? 'clamp(2.0rem, 2.45vw, 2.65rem)'
                              : 'clamp(2.3rem, 3.1vw, 3.15rem)',
                          color: '#FAF6F0',
                        }}
                      >
                        {perfume.name}
                      </h3>
                      <p
                        className="mt-2 font-sans text-[10px] font-light tracking-[0.30em] uppercase"
                        style={{ color: 'rgba(245, 239, 231, 0.86)' }}
                      >
                        {perfume.subtitle}
                      </p>
                    </div>

                    <div className="flex items-end justify-between gap-4">
                      <div>
                        {perfume.isFlagship && (
                          <span
                            className="font-sans text-[10px] font-light tracking-[0.28em] uppercase"
                            style={{ color: 'rgba(245, 239, 231, 0.84)' }}
                          >
                            Signature
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-3.5">
                        <button
                          type="button"
                          tabIndex={isVisible ? 0 : -1}
                          onClick={(e) => {
                            e.stopPropagation();
                            onBuyNow(perfume, defaultSize);
                          }}
                          aria-label={`Buy ${perfume.name} ${perfume.subtitle} for ${formatInr(
                            defaultSize.price
                          )}`}
                          className="cursor-pointer min-w-[44px] min-h-[44px] w-11 h-11 rounded-full inline-flex items-center justify-center backdrop-blur-[4px] transition-colors duration-200 hover:bg-[#FAF6F0] hover:text-[#241A14] hover:border-[#FAF6F0]"
                          style={{
                            border: '1px solid rgba(250, 246, 240, 0.60)',
                            backgroundColor: 'rgba(20, 15, 11, 0.24)',
                            color: '#FAF6F0',
                          }}
                        >
                          <ArrowRight size={15} weight="light" aria-hidden="true" />
                        </button>

                        <span
                          className="font-serif italic font-light text-[23px] leading-none tabular-nums"
                          style={{ color: '#FAF6F0' }}
                        >
                          {formatInr(defaultSize.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* MOBILE & TABLET SINGLE-CARD SMOOTH SWIPE SHOWCASE (< 1024px) */}
          <div
            className="lg:hidden relative max-w-[368px] sm:max-w-[440px] mx-auto overflow-hidden"
            onTouchStart={(e) => {
              const t = e.touches[0];
              touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              const start = touchStartRef.current;
              touchStartRef.current = null;
              if (!start || !e.changedTouches[0]) return;
              const dx = e.changedTouches[0].clientX - start.x;
              const dy = e.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
                handleStep(dx < 0 ? 1 : -1);
              }
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={activeMobilePerfume.id}
                initial={reduce ? false : { opacity: 0, x: slideDir * 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: -slideDir * 28 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="relative aspect-[3/3.9] overflow-hidden rounded-[8px] select-none"
                style={{
                  border: '1px solid rgba(252, 248, 240, 0.88)',
                  boxShadow: '0 28px 58px -18px rgba(24, 16, 10, 0.34)',
                }}
              >
                <img
                  src={activeMobilePerfume.boutiqueImage}
                  alt={activeMobilePerfume.imageAlt}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(20, 14, 10, 0.34) 0%, rgba(20, 14, 10, 0.0) 36%, rgba(20, 14, 10, 0.0) 74%, rgba(16, 11, 8, 0.54) 100%)',
                  }}
                />
                <div className="relative z-10 h-full p-7 flex flex-col justify-between">
                  <div>
                    <p
                      className="font-sans text-[10px] font-light tracking-[0.28em] uppercase"
                      style={{ color: 'rgba(245, 239, 231, 0.80)' }}
                    >
                      Edition {activeMobileEditionNo}
                    </p>
                    <h3
                      className="mt-2 font-serif font-light leading-[0.94] tracking-[0.03em] uppercase text-[2.35rem]"
                      style={{ color: '#FAF6F0' }}
                    >
                      {activeMobilePerfume.name}
                    </h3>
                    <p
                      className="mt-2 font-sans text-[10px] font-light tracking-[0.30em] uppercase"
                      style={{ color: 'rgba(245, 239, 231, 0.86)' }}
                    >
                      {activeMobilePerfume.subtitle}
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-4">
                    <div>
                      {activeMobilePerfume.isFlagship && (
                        <span
                          className="font-sans text-[10px] font-light tracking-[0.28em] uppercase"
                          style={{ color: 'rgba(245, 239, 231, 0.84)' }}
                        >
                          Signature
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-3.5">
                      <button
                        type="button"
                        onClick={() => onBuyNow(activeMobilePerfume, activeMobileSize)}
                        aria-label={`Buy ${activeMobilePerfume.name} ${activeMobilePerfume.subtitle} for ${formatInr(
                          activeMobileSize.price
                        )}`}
                        className="cursor-pointer min-w-[44px] min-h-[44px] w-11 h-11 rounded-full inline-flex items-center justify-center backdrop-blur-[4px] transition-colors duration-200 hover:bg-[#FAF6F0] hover:text-[#241A14]"
                        style={{
                          border: '1px solid rgba(250, 246, 240, 0.60)',
                          backgroundColor: 'rgba(20, 15, 11, 0.24)',
                          color: '#FAF6F0',
                        }}
                      >
                        <ArrowRight size={15} weight="light" aria-hidden="true" />
                      </button>

                      <span
                        className="font-serif italic font-light text-[22px] leading-none tabular-nums"
                        style={{ color: '#FAF6F0' }}
                      >
                        {formatInr(activeMobileSize.price)}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* Clean Dot Paginator (Zero Flanking Long Hyphens) + Steady Mobile Arrows */}
          <div className="mt-6 lg:mt-7 flex items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous fragrance"
              className="lg:hidden cursor-pointer min-w-[44px] min-h-[44px] w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors duration-200 hover:bg-[#241A14] hover:text-[#FAF6F0]"
              style={{
                border: '1px solid rgba(36, 26, 20, 0.24)',
                color: '#241A14',
              }}
            >
              <ArrowLeft size={15} weight="light" aria-hidden="true" />
            </button>

            <div
              role="tablist"
              aria-label="Browse all six editions"
              className="flex items-center gap-0.5"
            >
              {perfumes.map((p, idx) => {
                const active = idx === centerIndex;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Focus Edition 0${idx + 1}: ${p.name}`}
                    onClick={() => handleSelectIndex(idx)}
                    className="cursor-pointer min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
                  >
                    <span
                      className="block rounded-full transition-colors duration-200"
                      style={{
                        width: active ? '7px' : '6px',
                        height: active ? '7px' : '6px',
                        backgroundColor: active ? '#241A14' : 'transparent',
                        border: active
                          ? '1px solid #241A14'
                          : '1px solid rgba(36, 26, 20, 0.36)',
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next fragrance"
              className="lg:hidden cursor-pointer min-w-[44px] min-h-[44px] w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors duration-200 hover:bg-[#241A14] hover:text-[#FAF6F0]"
              style={{
                border: '1px solid rgba(36, 26, 20, 0.24)',
                color: '#241A14',
              }}
            >
              <ArrowRight size={15} weight="light" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
