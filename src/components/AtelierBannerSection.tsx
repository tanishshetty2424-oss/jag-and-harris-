import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';

/**
 * Sudden Luminous Warm Ivory Botanical Atelier Chapter (#atelier).
 * Pure perfume maceration and raw harvest storytelling with generous whitespace
 * and smooth opposite-axis scroll parallax (zero noisy tickers or small clutter).
 */
export function AtelierBannerSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const sanctuaryY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-26, 26]);
  const silkY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [24, -24]);

  return (
    <section
      ref={sectionRef}
      id="atelier"
      aria-label="JAGS & HARIS botanical maceration"
      className="relative z-[30] overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-end">
          {/* Primary Wide Botanical Maceration Frame */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 flex flex-col"
          >
            <div className="img-frame aspect-[16/10] w-full">
              <motion.img
                src="/images/atelier-sanctuary.jpg"
                alt="Sunlit JAGS & HARIS perfumery sanctuary where raw crimson and amber botanical infusions macerate slowly"
                loading="lazy"
                style={{ y: sanctuaryY, scale: reduce ? 1 : 1.09 }}
                className="w-full h-full object-cover object-center will-change-transform"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
              <p className="font-display italic text-[20px]" style={{ color: 'var(--gold-text)' }}>
                Eight Weeks of Cold Maceration
              </p>
              <p className="text-[14px] max-w-[44ch]" style={{ color: 'var(--ink-secondary)' }}>
                Raw petals, tree resins, and whole spice extracts steep undisturbed in cool silence
                until every sharp edge softens into silk.
              </p>
            </div>
          </motion.div>

          {/* Secondary Offset Botanical Resin & Silk Study */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 flex flex-col"
          >
            <div className="mb-7 pb-6 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
              <h2
                className="font-display font-normal leading-[1.08]"
                style={{
                  fontSize: 'clamp(2rem, 2.9vw, 2.65rem)',
                  color: 'var(--ink-primary)',
                }}
              >
                Unfiltered Raw Harvests
              </h2>
              <p
                className="mt-3.5 text-[15px] leading-[1.7]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                We never dye our extracts. Every crimson and amber nuance comes solely from
                high-altitude saffron, wild labdanum resin, and hand-picked Damask rose.
              </p>
            </div>

            <div className="img-frame aspect-[4/3] w-full">
              <motion.img
                src="/images/silk-refraction.jpg"
                alt="Champagne raw silk drapery alongside golden amber resin drops and dried crimson Damask rose petals"
                loading="lazy"
                style={{ y: silkY, scale: reduce ? 1 : 1.09 }}
                className="w-full h-full object-cover object-center will-change-transform"
              />
            </div>

            <p className="mt-5 font-display italic text-[18px]" style={{ color: 'var(--gold-text)' }}>
              Pure Resin &amp; Rose Oil
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
