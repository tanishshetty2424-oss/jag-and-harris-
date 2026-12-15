import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, Check } from '@phosphor-icons/react';
import {
  DISCOVERY_COFFRET,
  formatInr,
  type PerfumeProduct,
  type SizeOption,
} from '../data/perfumes';

// Six interactive glowing glass-elixir vials matching the open Coffret box order left-to-right
const COFFRET_ORBS = [
  {
    perfumeIndex: 0,
    name: 'AYZOR',
    subtitle: 'Turkish Oud',
    gradient: 'radial-gradient(circle at 34% 28%, #df3838 0%, #8e0d14 55%, #340306 100%)',
  },
  {
    perfumeIndex: 1,
    name: 'QAYRA',
    subtitle: 'Adae Bloom',
    gradient: 'radial-gradient(circle at 34% 28%, #ea9d3a 0%, #a8540f 58%, #471d05 100%)',
  },
  {
    perfumeIndex: 4,
    name: "SECRET D'AMOUR",
    subtitle: 'Eden Secret',
    gradient: 'radial-gradient(circle at 34% 28%, #5ca844 0%, #22541c 58%, #0c220a 100%)',
  },
  {
    perfumeIndex: 2,
    name: 'RÊVE BLANC',
    subtitle: 'Main Character',
    gradient: 'radial-gradient(circle at 34% 28%, #f8ebd0 0%, #c8ae7d 58%, #6d5836 100%)',
  },
  {
    perfumeIndex: 3,
    name: 'LUEUR BLANCHE',
    subtitle: 'Cool Water',
    gradient: 'radial-gradient(circle at 34% 28%, #e4e6e8 0%, #999b9c 58%, #4b4b4c 100%)',
  },
  {
    perfumeIndex: 5,
    name: 'VELOURS NOIR',
    subtitle: 'Marshmallow',
    gradient: 'radial-gradient(circle at 34% 28%, #94341e 0%, #4e150b 58%, #1c0503 100%)',
  },
];

interface HouseNotesSectionProps {
  perfumes: PerfumeProduct[];
  onInspect3D: (perfume: PerfumeProduct) => void;
  onAddToBag: (perfume: PerfumeProduct, size: SizeOption) => void;
  onBuyNow: (perfume: PerfumeProduct, size: SizeOption) => void;
  onAddCoffret: () => void;
}

/**
 * Editorial Raw Composition & Botanical Architecture Spread (#FAF4EE Rose-Porcelain).
 *   - Left: Sculptural bottle cutout standing on a chiseled travertine rock pedestal against
 *     flowing translucent crimson/botanical petal ribbons seamlessly blending into porcelain.
 *   - Right: Pure high-contrast display title + italic bronze subtitle (no "EDITION 01" kicker),
 *     3 floating real photographed botanical specimens separated by vertical hairlines, INR price,
 *     bespoke antique-gold-glint "ADD TO BOUTIQUE ->" CTA, and minimal italic 01..06 selector.
 */
export function HouseNotesSection({
  perfumes,
  onAddToBag,
  onAddCoffret,
}: HouseNotesSectionProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [activeOrb, setActiveOrb] = useState<number | null>(null);
  const [coffretAdded, setCoffretAdded] = useState<boolean>(false);
  const reduce = useReducedMotion();

  const current = perfumes[selectedIdx] ?? perfumes[0];
  const defaultSize = current.sizes[0];
  const isConfirmed = justAddedId === current.id;

  useEffect(() => {
    if (!justAddedId) return;
    const timer = window.setTimeout(() => setJustAddedId(null), 1800);
    return () => window.clearTimeout(timer);
  }, [justAddedId]);

  useEffect(() => {
    if (!coffretAdded) return;
    const timer = window.setTimeout(() => setCoffretAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [coffretAdded]);

  const handleAddToBoutique = () => {
    onAddToBag(current, defaultSize);
    setJustAddedId(current.id);
  };

  const handleAcquireCoffret = () => {
    onAddCoffret();
    setCoffretAdded(true);
  };

  return (
    <>
      <div id="anchor-notes" className="h-0 w-full pointer-events-none" aria-hidden="true" />
      <section
        id="notes"
        aria-label="Raw Composition"
        className="relative z-[25] min-h-[720px] lg:min-h-[840px] flex items-center overflow-hidden"
        style={{
          backgroundColor: '#FAF4EE',
        }}
      >
        {/* ==================== PART 1: FULL-BLEED SCULPTURAL RAW COMPOSITION STAGE ==================== */}
        <div className="relative w-full min-h-[720px] lg:min-h-[840px] flex items-center overflow-hidden">
        {/* Flowing Translucent Photorealistic Velvety Petal & Silk Ribbon Atmosphere (Updates Live per Perfume!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 overflow-hidden"
        >
          {/* Soft warm rose-ivory porcelain ambient glow blending cleanly from Collections (#F6EFE7 -> #FAF4EE) */}
          <div
            className="absolute inset-0 transition-colors duration-700"
            style={{
              background:
                'linear-gradient(180deg, #F5EEE6 0%, #FAF4EE 14%, #FAF4EE 100%)',
            }}
          />
          <div
            className="absolute inset-0 transition-colors duration-700"
            style={{
              background:
                'radial-gradient(ellipse 64% 72% at 68% 46%, rgba(253, 249, 245, 0.72) 0%, rgba(250, 243, 236, 0.45) 52%, rgba(242, 231, 220, 0.55) 100%)',
            }}
          />

          {/* Sculpted Sweeping Translucent Botanical Petal Ribbons with Real Velvety Macro Texture */}
          <AnimatePresence mode="wait">
            <motion.svg
              key={current.id}
              viewBox="0 0 1440 860"
              preserveAspectRatio="xMidYMid slice"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block absolute inset-0 w-full h-full"
            >
              <defs>
                <linearGradient id={`petal-main-${current.id}`} x1="4%" y1="92%" x2="86%" y2="6%">
                  <stop offset="0%" stopColor={current.rawPalette.ribbonPrimary} stopOpacity="0.96" />
                  <stop offset="44%" stopColor={current.rawPalette.ribbonSecondary} stopOpacity="0.82" />
                  <stop offset="78%" stopColor={current.rawPalette.ribbonHighlight} stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#FAF4EE" stopOpacity="0" />
                </linearGradient>

                <linearGradient id={`petal-fold-${current.id}`} x1="12%" y1="100%" x2="78%" y2="14%">
                  <stop offset="0%" stopColor={current.rawPalette.ribbonPrimary} stopOpacity="0.98" />
                  <stop offset="52%" stopColor={current.rawPalette.ribbonPrimary} stopOpacity="0.78" />
                  <stop offset="100%" stopColor={current.rawPalette.ribbonSecondary} stopOpacity="0.15" />
                </linearGradient>

                <linearGradient id={`petal-echo-${current.id}`} x1="100%" y1="100%" x2="12%" y2="18%">
                  <stop offset="0%" stopColor={current.rawPalette.ribbonSecondary} stopOpacity="0.40" />
                  <stop offset="56%" stopColor={current.rawPalette.ribbonHighlight} stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#FAF4EE" stopOpacity="0" />
                </linearGradient>

                <clipPath id={`petal-clip-${current.id}`}>
                  <path d="M-70,300 C55,165 180,255 295,148 C410,42 520,-28 705,-48 C590,94 630,220 562,320 C485,438 298,472 182,605 C78,722 -12,802 -80,828 Z" />
                </clipPath>

                <clipPath id={`petal-fold-clip-${current.id}`}>
                  <path d="M-55,348 C58,266 192,292 222,438 C250,580 148,712 22,855 L-65,865 Z" />
                </clipPath>

                <filter id="raw-silk-soft" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation="8" />
                </filter>
              </defs>

              {/* Sweeping upper translucent crimson/botanical petal ribbon rising behind bottle */}
              <path
                d="M-70,300 C55,165 180,255 295,148 C410,42 520,-28 705,-48 C590,94 630,220 562,320 C485,438 298,472 182,605 C78,722 -12,802 -80,828 Z"
                fill={`url(#petal-main-${current.id})`}
              />

              {/* Real photographed velvety rose petal / silk texture softly blended inside sweeping curve */}
              <image
                href={
                  current.id === 'reve-blanc' || current.id === 'lueur-blanche'
                    ? './images/silk-refraction.jpg'
                    : './images/story-rose-macro.jpg'
                }
                x="-40"
                y="-40"
                width="780"
                height="880"
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#petal-clip-${current.id})`}
                opacity={current.id === 'turkish-ayzor' || current.id === 'adae-qayra' ? 0.56 : 0.24}
                style={{ mixBlendMode: 'multiply' }}
              />

              {/* Sculpted deep foreground velvet petal fold curving along far-left edge */}
              <path
                d="M-55,348 C58,266 192,292 222,438 C250,580 148,712 22,855 L-65,865 Z"
                fill={`url(#petal-fold-${current.id})`}
              />
              <image
                href="./images/story-rose-macro.jpg"
                x="-60"
                y="240"
                width="340"
                height="640"
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#petal-fold-clip-${current.id})`}
                opacity={current.id === 'turkish-ayzor' || current.id === 'adae-qayra' ? 0.65 : 0.22}
                style={{ mixBlendMode: 'multiply' }}
              />

              {/* Soft luminous translucent edge highlight along upper curved petal lip */}
              <path
                d="M90,222 C240,152 396,86 632,-34 C575,78 604,200 532,302 C455,410 285,445 162,562"
                fill="none"
                stroke="#FFF7F2"
                strokeOpacity="0.62"
                strokeWidth="3.5"
                filter="url(#raw-silk-soft)"
              />

              {/* Delicate lower-right translucent silk petal whisper */}
              <path
                d="M1110,880 C1230,758 1352,654 1480,478 L1480,880 Z"
                fill={`url(#petal-echo-${current.id})`}
              />
            </motion.svg>
          </AnimatePresence>
        </div>

        {/* Main 12-Column Editorial Content Stage */}
        <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 sm:px-8 md:px-12 pt-24 pb-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
            {/* LEFT COLUMN: Sculptural Bottle Cutout Resting on Chiseled Travertine Pedestal */}
            <div className="lg:col-span-5 relative flex flex-col items-center justify-end self-end min-h-[330px] sm:min-h-[460px] lg:min-h-[720px]">
              <div className="relative w-full max-w-[330px] sm:max-w-[420px] lg:max-w-[460px] flex flex-col items-center justify-end">
                {/* Floating Pixel-Exact Bottle Cutout */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={reduce ? false : { opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduce ? undefined : { opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-20 -mb-[30px] sm:-mb-[42px] lg:-mb-[46px] flex justify-center"
                  >
                    <img
                      src={current.cutoutImage}
                      alt={current.imageAlt}
                      loading="lazy"
                      className="h-[275px] sm:h-[370px] lg:h-[490px] w-auto object-contain drop-shadow-[0_18px_28px_rgba(24,14,10,0.22)]"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Grounded Contact Shadow + Colored Caustic Refraction Pool on Travertine Stone */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none relative z-10 w-[56%] h-[22px] -mb-[14px] rounded-full blur-[6px]"
                  style={{
                    background: `radial-gradient(ellipse at center, rgba(22, 12, 8, 0.56) 0%, ${current.rawPalette.causticRgba} 56%, transparent 100%)`,
                  }}
                />

                {/* Real Chiseled Travertine Rock Pedestal (Pure Cutout, Zero Rectangular Box!) */}
                <img
                  src="./images/raw-stone-pedestal.png"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="relative z-[5] w-[104%] sm:w-[106%] lg:w-[108%] max-w-[360px] sm:max-w-[440px] lg:max-w-[520px] h-auto object-contain select-none pointer-events-none"
                />
              </div>
            </div>

            {/* RIGHT COLUMN: Pure Editorial Composition (Centered & Airy on Mobile, Left-Aligned Editorial on Desktop) */}
            <div className="lg:col-span-7 pb-16 lg:pb-20 lg:pl-8 xl:pl-12">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center text-center lg:items-start lg:text-left"
                >
                  {/* Grand Editorial Title (No Edition Eyebrow Above!) */}
                  <h2
                    className="font-serif font-light uppercase leading-[0.88] tracking-[0.04em]"
                    style={{
                      fontSize: 'clamp(3.15rem, 6.8vw, 6.2rem)',
                      color: '#241A14',
                    }}
                  >
                    {current.name}
                  </h2>

                  {/* Italic Antique-Bronze Subtitle Directly Beneath */}
                  <p
                    className="mt-2 font-serif italic font-light leading-[1.08]"
                    style={{
                      fontSize: 'clamp(1.65rem, 3vw, 2.75rem)',
                      color: '#8C7254',
                    }}
                  >
                    {current.subtitle}
                  </p>

                  {/* Three Floating Real Photographed Botanical Specimens with Hairline Dividers */}
                  <div className="mt-9 sm:mt-12 w-full max-w-[660px] grid grid-cols-3 items-end">
                    {current.rawSpecimens.map((specimen, sIdx) => (
                      <div
                        key={`${current.id}-${specimen.label}`}
                        className={[
                          'group/spec flex flex-col items-center text-center px-2 sm:px-5',
                          sIdx > 0 ? 'border-l' : '',
                        ].join(' ')}
                        style={{
                          borderColor: 'rgba(36, 26, 20, 0.11)',
                        }}
                      >
                        <div className="h-[82px] sm:h-[112px] w-full flex items-center justify-center">
                          <img
                            src={specimen.image}
                            alt={specimen.label}
                            loading="lazy"
                            className="max-h-[76px] sm:max-h-[106px] max-w-[120px] sm:max-w-[140px] w-auto object-contain transition-transform duration-500 ease-out group-hover/spec:-translate-y-1.5 group-hover/spec:scale-[1.05]"
                          />
                        </div>
                        <span
                          className="mt-3 font-sans text-[9px] sm:text-[10.5px] font-normal tracking-[0.16em] sm:tracking-[0.20em] uppercase leading-snug"
                          style={{ color: '#241A14' }}
                        >
                          {specimen.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Single-Row Balanced Price + "ADD TO BOUTIQUE" Button (Zero Orphaned Divider on Mobile!) */}
                  <div className="mt-10 sm:mt-12 flex flex-nowrap items-center justify-center lg:justify-start gap-4 sm:gap-8">
                    <span
                      className="font-serif italic font-light text-[26px] sm:text-[34px] leading-none tracking-[0.03em] tabular-nums whitespace-nowrap"
                      style={{ color: '#241A14' }}
                    >
                      {formatInr(defaultSize.price)}
                    </span>

                    <span
                      aria-hidden="true"
                      className="w-px h-8 sm:h-9 shrink-0"
                      style={{ backgroundColor: 'rgba(36, 26, 20, 0.18)' }}
                    />

                    <button
                      type="button"
                      onClick={handleAddToBoutique}
                      className="btn-boutique-luxe group/cta min-h-[50px] sm:min-h-[54px] px-6 sm:px-11 inline-flex items-center justify-center gap-3 font-sans text-[10px] sm:text-[11px] font-medium tracking-[0.22em] sm:tracking-[0.26em] uppercase whitespace-nowrap cursor-pointer"
                    >
                      <span className="relative z-10 flex items-center gap-2.5 sm:gap-3">
                        <span>{isConfirmed ? 'Added to Boutique' : 'Add to Boutique'}</span>
                        {isConfirmed ? (
                          <Check
                            size={15}
                            weight="bold"
                            aria-hidden="true"
                            style={{ color: '#E5C687' }}
                          />
                        ) : (
                          <ArrowRight
                            size={15}
                            weight="light"
                            aria-hidden="true"
                            style={{ color: '#E8CE9E' }}
                          />
                        )}
                      </span>
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Minimal Numbered 01 .. 06 Italic Selector Bar */}
              <div
                role="tablist"
                aria-label="Switch raw composition fragrance"
                className="mt-11 sm:mt-16 w-full max-w-[660px] flex items-center justify-center lg:justify-start lg:pl-16 gap-1 sm:gap-3"
              >
                {perfumes.map((p, idx) => {
                  const active = idx === selectedIdx;
                  const numeral = String(idx + 1).padStart(2, '0');
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Inspect ${p.name} raw composition`}
                      onClick={() => setSelectedIdx(idx)}
                      className="btn-tactile relative w-11 h-11 shrink-0 inline-flex flex-col items-center justify-center font-serif italic text-[17px] tabular-nums"
                      style={{
                        minWidth: '44px',
                        minHeight: '44px',
                        color: active ? '#171513' : 'rgba(26, 25, 24, 0.42)',
                      }}
                    >
                      <span>{numeral}</span>
                      {active && (
                        <motion.span
                          layoutId="raw-composition-index-bar"
                          transition={
                            reduce
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 34 }
                          }
                          className="absolute bottom-2 left-2.5 right-2.5 h-[1.5px]"
                          style={{ backgroundColor: '#171513' }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* ==================== PART 2: FULL-BLEED SUNLIT LA COLLECTION COFFRET STAGE ==================== */}
      <div id="anchor-discovery" className="h-0 w-full pointer-events-none" aria-hidden="true" />
      <section
        id="discovery"
        aria-label="La Collection Coffret"
        className="relative z-[25] lg:min-h-[820px] flex flex-col lg:flex-row lg:items-center overflow-hidden"
        style={{
          backgroundColor: '#1C1510',
        }}
      >
        <div className="relative w-full lg:min-h-[820px] flex flex-col lg:flex-row lg:items-center overflow-hidden">
        {/* MOBILE & TABLET (< 1024px): Unobstructed Top Editorial Coffret Plate (Zero text colliding with vials!) */}
        <div className="lg:hidden relative w-full aspect-[4/3] sm:aspect-[16/10] overflow-hidden select-none">
          <img
            src="./images/coffret-stage.jpg"
            alt="Open JAG & HARRY'S La Collection Coffret holding six 10 mL glass vials on travertine stone"
            loading="lazy"
            className="w-full h-full object-cover object-[76%_46%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-24"
            style={{
              background:
                'linear-gradient(180deg, rgba(28, 21, 16, 0) 0%, rgba(28, 21, 16, 0.96) 100%)',
            }}
          />
        </div>

        {/* DESKTOP (>= 1024px): Full-Bleed Sunlit Espresso-Taupe Studio Coffret Photograph */}
        <motion.div
          aria-hidden="true"
          initial={reduce ? false : { scale: 1.045 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="hidden lg:block absolute inset-0 pointer-events-none select-none"
        >
          <img
            src="./images/coffret-stage.jpg"
            alt=""
            loading="lazy"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, rgba(28, 21, 16, 0.80) 0%, rgba(28, 21, 16, 0.44) 34%, rgba(28, 21, 16, 0.06) 62%, rgba(20, 14, 10, 0.14) 100%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-24"
            style={{
              background:
                'linear-gradient(180deg, rgba(28, 21, 16, 0) 0%, rgba(28, 21, 16, 0.92) 100%)',
            }}
          />
        </motion.div>

        {/* Editorial Lockup (Clean Bottom Panel on Mobile, Full-Bleed Left Lockup on Desktop) */}
        <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 sm:px-10 md:px-14 pt-4 pb-20 lg:py-28">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[440px]"
          >
            <p
              className="font-sans text-[11px] font-light tracking-[0.38em] uppercase"
              style={{ color: 'rgba(245, 239, 231, 0.88)' }}
            >
              La Collection
            </p>

            {/* Monumental Flowing Italic Serif "Coffret" */}
            <h3
              className="mt-2.5 lg:mt-3 font-serif italic font-light leading-[0.94] tracking-[-0.01em]"
              style={{
                fontSize: 'clamp(3.8rem, 7.6vw, 7.4rem)',
                color: '#FAF6F0',
                textShadow: '0 10px 34px rgba(18, 12, 8, 0.34)',
              }}
            >
              Coffret
            </h3>

            {/* SIX CREATIONS x 10 ML */}
            <p
              className="mt-5 lg:mt-6 font-sans text-[10.5px] lg:text-[11px] font-light tracking-[0.34em] uppercase"
              style={{ color: 'rgba(245, 239, 231, 0.86)' }}
            >
              Six Creations &times; 10 mL
            </p>

            {/* Six Interactive Glowing Liquid-Elixir Jewel Orbs */}
            <div className="mt-4 lg:mt-5">
              <div
                role="group"
                aria-label="Six fragrances included inside La Collection Coffret"
                className="flex items-center gap-1 sm:gap-2 -ml-2"
              >
                {COFFRET_ORBS.map((orb, idx) => {
                  const isActive = activeOrb === idx;
                  return (
                    <button
                      key={orb.name}
                      type="button"
                      onMouseEnter={() => setActiveOrb(idx)}
                      onMouseLeave={() => setActiveOrb(null)}
                      onFocus={() => setActiveOrb(idx)}
                      onBlur={() => setActiveOrb(null)}
                      onClick={() => setActiveOrb((prev) => (prev === idx ? null : idx))}
                      aria-label={`${orb.name}: ${orb.subtitle}`}
                      className="btn-tactile min-w-[44px] min-h-[44px] w-11 h-11 inline-flex items-center justify-center rounded-full"
                    >
                      <span
                        className="relative block w-[20px] h-[20px] rounded-full transition-transform duration-300"
                        style={{
                          background: orb.gradient,
                          transform: isActive ? 'scale(1.26)' : 'scale(1)',
                          boxShadow: isActive
                            ? '0 0 0 2px rgba(242, 233, 220, 0.78), 0 6px 14px rgba(0, 0, 0, 0.45)'
                            : 'inset 0 1px 2px rgba(255, 255, 255, 0.42), 0 4px 10px rgba(0, 0, 0, 0.44)',
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Whisper-quiet dynamic vial reveal when hovering/tapping any of the 6 elixir orbs */}
              <div className="h-6 mt-1">
                <AnimatePresence mode="wait">
                  {activeOrb !== null && (
                    <motion.p
                      key={COFFRET_ORBS[activeOrb].name}
                      initial={reduce ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.22 }}
                      className="font-serif italic text-[17px] leading-none"
                      style={{ color: '#E8D2AC' }}
                    >
                      {COFFRET_ORBS[activeOrb].name}{' '}
                      <span
                        className="not-italic font-sans text-[10px] font-light tracking-[0.26em] uppercase ml-2"
                        style={{ color: 'rgba(245, 239, 231, 0.80)' }}
                      >
                        {COFFRET_ORBS[activeOrb].subtitle}
                      </span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Single-Row Balanced Price + Warm Cream "ACQUIRE COFFRET ->" Luxury CTA */}
            <div className="mt-5 lg:mt-6 flex flex-nowrap items-center gap-4 sm:gap-6">
              <span
                className="font-serif italic font-light text-[26px] sm:text-[31px] leading-none tracking-[0.03em] tabular-nums whitespace-nowrap"
                style={{ color: '#FAF6F0' }}
              >
                {formatInr(DISCOVERY_COFFRET.price)}
              </span>

              <span
                aria-hidden="true"
                className="w-px h-8 sm:h-9 shrink-0"
                style={{ backgroundColor: 'rgba(245, 239, 231, 0.28)' }}
              />

              <button
                type="button"
                onClick={handleAcquireCoffret}
                className="btn-tactile relative overflow-hidden min-h-[48px] px-6 sm:px-8 inline-flex items-center gap-3 font-sans text-[10px] sm:text-[10.5px] font-medium tracking-[0.22em] sm:tracking-[0.26em] uppercase whitespace-nowrap hover:bg-[#FFFFFF]"
                style={{
                  backgroundColor: '#F2E9DC',
                  color: '#241A14',
                  boxShadow: '0 16px 34px -14px rgba(0, 0, 0, 0.56)',
                }}
              >
                <span className="relative z-10">
                  {coffretAdded ? 'Added to Bag' : 'Acquire Coffret'}
                </span>
                {coffretAdded ? (
                  <Check size={14} weight="bold" aria-hidden="true" className="relative z-10" />
                ) : (
                  <ArrowRight size={14} weight="regular" aria-hidden="true" className="relative z-10" />
                )}
              </button>
            </div>
          </motion.div>
        </div>
        </div>
      </section>
    </>
  );
}
