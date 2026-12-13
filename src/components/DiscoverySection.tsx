import { motion, useReducedMotion } from 'motion/react';
import { Plus } from '@phosphor-icons/react';
import {
  DISCOVERY_COFFRET,
  formatInr,
  SAME_DAY_DELIVERY_NOTE,
} from '../data/perfumes';

interface DiscoverySectionProps {
  onAddCoffret: () => void;
}

export function DiscoverySection({ onAddCoffret }: DiscoverySectionProps) {
  const reduce = useReducedMotion();

  return (
    <section
      id="discovery"
      className="relative z-[30] border-t py-24 lg:py-32"
      style={{
        backgroundColor: 'var(--bg-page)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Asymmetric Magazine Spread (12-column break) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Landscape Discovery Coffret + Shopping Block */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col"
          >
            <figure className="img-frame aspect-[16/9] w-full">
              <img
                src={DISCOVERY_COFFRET.image}
                alt={DISCOVERY_COFFRET.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </figure>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-12 gap-6 items-end">
              <div className="sm:col-span-8">
                <h2
                  className="font-display font-medium leading-[1.06]"
                  style={{
                    fontSize: 'clamp(2.1rem, 3.2vw, 3rem)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {DISCOVERY_COFFRET.name}
                </h2>
                <p
                  className="mt-3 text-[18px] leading-[1.65] max-w-[44ch]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {DISCOVERY_COFFRET.description}
                </p>
              </div>

              <div className="sm:col-span-4 flex flex-col sm:items-end gap-3">
                <div className="flex items-baseline gap-2.5">
                  <span
                    className="font-display text-[32px] font-medium tabular-nums"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {formatInr(DISCOVERY_COFFRET.price)}
                  </span>
                  <span className="text-[15px]" style={{ color: 'var(--ink-muted)' }}>
                    6 x 10 mL
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onAddCoffret}
                  className="btn-tactile btn-primary h-12 px-6 inline-flex items-center justify-center gap-2 text-[14px] font-semibold tracking-[0.10em] uppercase w-full sm:w-auto"
                >
                  <Plus size={15} weight="bold" aria-hidden="true" />
                  <span>Add to Bag</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Right Tall Editorial Portrait */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <figure className="img-frame aspect-[3/4] w-full">
              <img
                src="/images/editorial-ritual.jpg"
                alt="Editorial study in structured ivory raw silk beside sunlit cool limestone architecture"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
            </figure>
            <p className="mt-4 text-[16px] leading-[1.6]" style={{ color: 'var(--ink-secondary)' }}>
              Complimentary cap monogram personalization and a 2 mL discovery spray accompany every
              bottle order.{' '}
              <span className="italic" style={{ color: 'var(--gold-text)' }}>
                {SAME_DAY_DELIVERY_NOTE}
              </span>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
