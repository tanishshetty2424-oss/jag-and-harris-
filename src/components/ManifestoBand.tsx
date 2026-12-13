import { motion, useReducedMotion } from 'motion/react';

/**
 * Sudden High-Contrast Deep Botanical Cypress Manifesto Chapter (#15221B).
 * Zero interfering background watermark fonts — pure crisp Bodoni Moda quote
 * celebrating skin sillage and memory.
 */
export function ManifestoBand() {
  const reduce = useReducedMotion();

  return (
    <section
      aria-label="JAGS & HARIS perfumery philosophy"
      className="relative z-[30] py-28 lg:py-40"
      style={{
        backgroundColor: 'var(--contrast-cypress-bg)',
        color: 'var(--contrast-cypress-ink)',
      }}
    >
      <div className="max-w-[1040px] mx-auto px-5 sm:px-8 lg:px-14 text-center">
        <div
          aria-hidden="true"
          className="w-16 h-[1px] mx-auto mb-12"
          style={{ backgroundColor: 'var(--contrast-cypress-gold)' }}
        />

        <motion.blockquote
          initial={reduce ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-normal leading-[1.2]"
          style={{
            fontSize: 'clamp(1.85rem, 3.4vw, 3.15rem)',
            color: 'var(--contrast-cypress-ink)',
          }}
        >
          “A true extrait does not announce itself across a room. It waits on warm skin until
          someone leans closer, and never leaves their memory.”
        </motion.blockquote>

        <p
          className="mt-10 text-[12px] tracking-[0.2em] uppercase"
          style={{ color: 'var(--contrast-cypress-gold)' }}
        >
          JAGS &amp; HARIS, Haute Parfumerie
        </p>

        <div
          aria-hidden="true"
          className="w-16 h-[1px] mx-auto mt-12"
          style={{ backgroundColor: 'var(--contrast-cypress-gold)' }}
        />
      </div>
    </section>
  );
}
