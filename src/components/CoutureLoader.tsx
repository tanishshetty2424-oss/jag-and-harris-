import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { PERFUMES } from '../data/perfumes';

interface CoutureLoaderProps {
  webglReady: boolean;
  onRevealStart: () => void;
}

// Deduplicated manifest of every real editorial photograph, cutout, and botanical plate used across the storefront
function buildAssetManifest(): string[] {
  const urls = new Set<string>([
    '/images/hero-stone-stage.jpg',
    '/images/story-muse.jpg',
    '/images/story-rose-macro.jpg',
    '/images/story-oud-wood.jpg',
    '/images/story-archway.jpg',
    '/images/story-dunes.jpg',
    '/images/raw-stone-pedestal.png',
    '/images/coffret-stage.jpg',
    '/images/silk-refraction.jpg',
  ]);

  for (const perfume of PERFUMES) {
    urls.add(perfume.boutiqueImage);
    urls.add(perfume.cutoutImage);
    for (const specimen of perfume.rawSpecimens) {
      urls.add(specimen.image);
    }
  }

  return Array.from(urls);
}

function preloadAndDecodeImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    // Individual asset safety timeout so a slow network request can never stall the site
    const safety = window.setTimeout(finish, 5000);

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .catch(() => {})
          .finally(() => {
            window.clearTimeout(safety);
            finish();
          });
      } else {
        window.clearTimeout(safety);
        finish();
      }
    };
    img.onerror = () => {
      window.clearTimeout(safety);
      finish();
    };
    img.src = url;
  });
}

function getStageLabel(pct: number, webglReady: boolean): string {
  if (pct >= 100) return 'Atelier Ready';
  if (pct < 24) return 'Preparing Typography';
  if (pct < 58) return 'Loading Editorial Plates';
  if (pct < 86) return 'Decoding Botanical Extracts';
  if (!webglReady) return 'Calibrating 3D Flacon';
  return 'Composing Light';
}

/**
 * Genuine Real-Asset Preloading Curtain for JAG & HARRY'S Haute Parfumerie.
 *   - Actually preloads & decodes every image across Hero, Collections, Ingredients & Coffret,
 *     awaits document.fonts.ready (Cormorant Garamond + Plus Jakarta Sans), and awaits the
 *     live WebGL 3D bottle's first compiled render frame before gliding upward like a heavy
 *     espresso velvet curtain into the glowing sunlit Hero.
 */
export function CoutureLoader({ webglReady, onRevealStart }: CoutureLoaderProps) {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [displayPct, setDisplayPct] = useState(0);
  const [assetCount, setAssetCount] = useState({ loaded: 0, total: 1 });

  const realTargetRef = useRef(0);
  const webglReadyRef = useRef(webglReady);
  const assetsDoneRef = useRef(false);
  const revealedRef = useRef(false);
  const onRevealStartRef = useRef(onRevealStart);
  onRevealStartRef.current = onRevealStart;

  // Keep WebGL readiness synced into ref and recompute real target ratio
  const recomputeTargetRef = useRef<() => void>(() => {});

  useEffect(() => {
    webglReadyRef.current = webglReady;
    recomputeTargetRef.current();
  }, [webglReady]);

  // Real asset preloader: fonts + all 29 active images decoded into browser memory + WebGL 3D ready
  useEffect(() => {
    const manifest = buildAssetManifest();
    const totalUnits = manifest.length + 2; // images + web fonts + WebGL 3D scene
    let completedNonWebgl = 0;

    setAssetCount({ loaded: 0, total: totalUnits });

    const recompute = () => {
      const done = completedNonWebgl + (webglReadyRef.current ? 1 : 0);
      setAssetCount({ loaded: Math.min(done, totalUnits), total: totalUnits });
      realTargetRef.current = Math.min(100, (done / totalUnits) * 100);
      if (completedNonWebgl >= manifest.length + 1) {
        assetsDoneRef.current = true;
      }
    };
    recomputeTargetRef.current = recompute;

    const markOne = () => {
      completedNonWebgl += 1;
      recompute();
    };

    // 1. Web fonts
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(markOne).catch(markOne);
    } else {
      markOne();
    }

    // 2. All active photography, cutouts & botanical specimens decoded cleanly
    manifest.forEach((url) => {
      preloadAndDecodeImage(url).then(markOne);
    });

    // Global fail-safe cap (6.5s) in case WebGL is software-blocked on an exotic device
    const globalFailsafe = window.setTimeout(() => {
      completedNonWebgl = manifest.length + 1;
      webglReadyRef.current = true;
      assetsDoneRef.current = true;
      recompute();
    }, 6500);

    return () => {
      window.clearTimeout(globalFailsafe);
    };
  }, []);

  // Smooth 60fps progress interpolation tied strictly to realTargetRef -> lifts curtain cleanly at 100%
  useEffect(() => {
    let rafId = 0;
    let curr = 0;
    let holdTimer: number | null = null;

    const tick = () => {
      const target = realTargetRef.current;
      const step = reduce ? 100 : Math.max(0.55, (target - curr) * 0.14);
      if (curr < target) {
        curr = Math.min(target, curr + step);
        setDisplayPct(Math.round(curr));
      }

      const fullyLoaded =
        assetsDoneRef.current && webglReadyRef.current && target >= 99.9 && curr >= 99.5;

      if (fullyLoaded && !revealedRef.current) {
        revealedRef.current = true;
        setDisplayPct(100);
        holdTimer = window.setTimeout(() => {
          onRevealStartRef.current();
          setVisible(false);
        }, reduce ? 60 : 280);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
    };
  }, [reduce]);

  const stageLabel = getStageLabel(displayPct, webglReady);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="couture-loader"
          role="status"
          aria-live="polite"
          aria-label={`Loading Jag & Harry's Haute Parfumerie, ${displayPct} percent`}
          initial={{ y: '0%', opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: '-100%' }}
          transition={
            reduce
              ? { duration: 0.35, ease: 'easeOut' }
              : { duration: 0.92, ease: [0.76, 0, 0.24, 1] }
          }
          className="fixed inset-0 z-[110] flex flex-col items-center justify-center px-6 overflow-hidden select-none"
          style={{
            backgroundColor: '#160F0B',
            color: '#FAF6F0',
            boxShadow: '0 32px 84px rgba(8, 5, 3, 0.55)',
          }}
        >
          {/* Ambient Warm Diagonal Sunbeam Glow echoing the Sunlit Stone Hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 52% 46% at 50% 48%, rgba(201, 174, 130, 0.14) 0%, rgba(94, 11, 18, 0.08) 42%, rgba(22, 15, 11, 0) 76%), linear-gradient(128deg, rgba(255, 244, 226, 0) 32%, rgba(255, 244, 226, 0.06) 50%, rgba(255, 244, 226, 0) 68%)',
            }}
          />

          {/* Center Editorial Lockup: Liquid-Fill Wordmark + Real Progress Meter */}
          <div className="relative z-10 w-full max-w-[680px] flex flex-col items-center">
            <p
              className="font-sans text-[10px] font-light tracking-[0.44em] uppercase pl-[0.44em]"
              style={{ color: 'rgba(232, 210, 172, 0.78)' }}
            >
              Haute Parfumerie
            </p>

            {/* Dual-Layer Monumental Wordmark: Dim Ghost Base + Luminous Real-Progress Fill Reveal */}
            <div className="relative mt-5 py-1">
              <p
                aria-hidden="true"
                className="font-serif font-light uppercase leading-none tracking-[0.06em] whitespace-nowrap"
                style={{
                  fontSize: 'clamp(2.3rem, 6.8vw, 5.4rem)',
                  color: 'rgba(245, 239, 231, 0.16)',
                }}
              >
                JAG &amp; HARRY&apos;S
              </p>

              <p
                className="pointer-events-none absolute inset-0 py-1 font-serif font-light uppercase leading-none tracking-[0.06em] whitespace-nowrap"
                style={{
                  fontSize: 'clamp(2.3rem, 6.8vw, 5.4rem)',
                  color: '#FAF6F0',
                  clipPath: `inset(0 ${Math.max(0, 100 - displayPct)}% 0 0)`,
                  textShadow: '0 0 32px rgba(232, 210, 172, 0.28)',
                }}
              >
                JAG &amp; HARRY&apos;S
              </p>
            </div>

            {/* Hair-Thin Antique Gold Progress Bar */}
            <div
              className="mt-9 w-full max-w-[340px] sm:max-w-[400px] h-[1px] overflow-hidden"
              style={{ backgroundColor: 'rgba(245, 239, 231, 0.14)' }}
            >
              <div
                className="h-full origin-left"
                style={{
                  width: '100%',
                  transform: `scaleX(${displayPct / 100})`,
                  background:
                    'linear-gradient(90deg, rgba(201, 174, 130, 0.55) 0%, #F0D8B4 65%, #FAF6F0 100%)',
                }}
              />
            </div>

            {/* Real Asset Stage Status + Live Tabular Percentage */}
            <div className="mt-4 w-full max-w-[340px] sm:max-w-[400px] flex items-baseline justify-between gap-4">
              <span
                className="font-sans text-[10px] font-light tracking-[0.26em] uppercase"
                style={{ color: 'rgba(245, 239, 231, 0.66)' }}
              >
                {stageLabel}
              </span>

              <div className="flex items-baseline gap-3">
                <span
                  className="font-sans text-[9.5px] font-light tracking-[0.18em] tabular-nums"
                  style={{ color: 'rgba(245, 239, 231, 0.40)' }}
                >
                  {String(assetCount.loaded).padStart(2, '0')}/{String(assetCount.total).padStart(2, '0')}
                </span>
                <span
                  className="font-serif italic font-light text-[22px] leading-none tabular-nums"
                  style={{ color: '#E8D2AC' }}
                >
                  {String(displayPct).padStart(2, '0')}%
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
