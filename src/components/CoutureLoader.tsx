import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface CoutureLoaderProps {
  onRevealStart: () => void;
}

/**
 * High-craft Parisian Maison entrance curtain for JAGS & HARIS.
 * Plays swiftly (~950ms) then sweeps smoothly upward while handing off
 * directly to the live 3D bottle's weighted entrance and magnetic cap seal.
 * Skipped immediately when prefers-reduced-motion is active.
 */
export function CoutureLoader({ onRevealStart }: CoutureLoaderProps) {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(!reduce);

  useEffect(() => {
    if (reduce) {
      setVisible(false);
      onRevealStart();
      return;
    }

    const revealTimer = window.setTimeout(() => {
      onRevealStart();
      setVisible(false);
    }, 920);

    return () => window.clearTimeout(revealTimer);
  }, [reduce, onRevealStart]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="couture-loader"
          aria-hidden="true"
          initial={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.82, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 select-none"
          style={{
            backgroundColor: 'var(--bg-page)',
            color: 'var(--ink-primary)',
          }}
        >
          <div className="flex flex-col items-center">
            <div className="overflow-hidden py-1">
              <motion.p
                initial={{ y: '105%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-bold tracking-[0.14em] text-[clamp(2.2rem,5vw,4rem)] leading-none"
              >
                JAGS{' '}
                <span className="italic font-normal" style={{ color: 'var(--gold-text)' }}>
                  &amp;
                </span>{' '}
                HARIS
              </motion.p>
            </div>

            <div
              className="mt-6 w-48 sm:w-64 h-[1px] overflow-hidden"
              style={{ backgroundColor: 'var(--border-hairline)' }}
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full origin-center"
                style={{ backgroundColor: 'var(--gold-accent)' }}
              />
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.82 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="mt-4 font-display italic text-[17px] tracking-[0.06em]"
              style={{ color: 'var(--ink-muted)' }}
            >
              Haute Parfumerie
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
