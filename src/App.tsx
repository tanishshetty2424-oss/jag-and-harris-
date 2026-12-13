import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Toaster, toast } from 'sonner';
import {
  PERFUMES,
  DISCOVERY_COFFRET,
  type PerfumeProduct,
  type SizeOption,
} from './data/perfumes';
import type { BottleChoreographyState, BottleOrbitRef } from './three/GlobalBottleCanvas';
import { LuminaNavbar } from './components/LuminaNavbar';
import { LuminaScrollStage } from './components/LuminaScrollStage';
import { ExclusiveArchiveSection } from './components/ExclusiveArchiveSection';
import { HouseNotesSection } from './components/HouseNotesSection';
import { LuminaFooter } from './components/LuminaFooter';
import { CoutureLoader } from './components/CoutureLoader';
import type { BagItem } from './components/ShoppingBagDrawer';

const GlobalBottleCanvas = lazy(() => import('./three/GlobalBottleCanvas'));
const InspectorModal = lazy(() =>
  import('./components/InspectorModal').then((m) => ({ default: m.InspectorModal }))
);
const ShoppingBagDrawer = lazy(() =>
  import('./components/ShoppingBagDrawer').then((m) => ({ default: m.ShoppingBagDrawer }))
);

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [activePerfume, setActivePerfume] = useState<PerfumeProduct>(PERFUMES[0]);
  const [inspectedPerfume, setInspectedPerfume] = useState<PerfumeProduct | null>(null);
  const [isCapLifted, setIsCapLifted] = useState<boolean>(false);
  const [resetSignal, setResetSignal] = useState<number>(0);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem('jh-wishlist');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [bagOpen, setBagOpen] = useState(false);
  const [bagMounted, setBagMounted] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [webglReady, setWebglReady] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  const handleWebglReady = useCallback(() => {
    setWebglReady(true);
  }, []);

  const handleRevealStart = useCallback(() => {
    setRevealed(true);
  }, []);

  const openBag = useCallback(() => {
    setBagMounted(true);
    setBagOpen(true);
  }, []);

  const lenisRef = useRef<Lenis | null>(null);
  const stageRef = useRef<HTMLElement>(null);

  const choreographyRef = useRef<BottleChoreographyState>({
    posX: 0,
    posY: -0.28,
    scrollRotY: 0,
    scrollRotX: 0.02,
    cameraDist: 36.6,
    capLift: 0,
    scrollProgress: 0,
    opacity: 1,
  });

  const orbitRef = useRef<BottleOrbitRef>({
    isDragging: false,
    prevX: 0,
    prevY: 0,
    targetRotY: 0.04,
    targetRotX: 0.02,
    currRotY: 0.04,
    currRotX: 0.02,
    sloshX: 0,
    sloshZ: 0,
    sloshVelX: 0,
    sloshVelZ: 0,
    manualCapLift: 0,
    presetCamDist: null,
    presetLookY: 5.05,
  });

  useEffect(() => {
    window.localStorage.setItem('jh-wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  // Lenis Smooth Inertia Scroll + Lumina 400vh 3D Bottle, Cap-Lift & Orbiting Photo Choreography
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      choreographyRef.current.opacity = 1;
      return;
    }

    const lenis = new Lenis({
      duration: 1.18,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const choreo = choreographyRef.current;
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        if (!stageRef.current) return;

        // Smooth curtain transition strictly from Hero -> Collections (rest of page scrolls naturally)
        gsap.to(choreo, {
          posY: 0.45,
          scrollProgress: 0.12,
          ease: 'none',
          scrollTrigger: {
            trigger: '#anchor-collection',
            start: 'top 100%',
            end: 'top 0%',
            scrub: true,
          },
        });

        gsap.to(choreo, {
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '#anchor-collection',
            start: 'top 42%',
            end: 'top 6%',
            scrub: true,
          },
        });
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (!revealed || inspectedPerfume || bagOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [revealed, inspectedPerfume, bagOpen]);

  // Lock body scroll cleanly while the real-asset loading curtain is up
  useEffect(() => {
    if (!revealed) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [revealed]);

  const handleNavigateBeat = useCallback((beatIndex: number) => {
    const targetY = beatIndex * window.innerHeight;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    }
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.05 });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }
    const target =
      document.getElementById(`anchor-${sectionId}`) ?? document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'auto' });
    }
  }, []);

  const handleExploreCollectionsFromBag = useCallback(() => {
    setBagOpen(false);
    // Let Vaul close & Lenis resume cleanly, then glide directly to the Collections curtain
    window.setTimeout(() => {
      lenisRef.current?.start();
      handleNavigateSection('collection');
    }, 180);
  }, [handleNavigateSection]);

  const handleToggleCapLift = useCallback(() => {
    setIsCapLifted((prev) => {
      const next = !prev;
      orbitRef.current.manualCapLift = next ? 1.42 : 0;
      orbitRef.current.presetCamDist = next ? 30.2 : null;
      orbitRef.current.presetLookY = next ? 5.65 : 5.05;
      orbitRef.current.sloshVelX += next ? 0.22 : -0.22;
      return next;
    });
  }, []);

  const handleCameraPreset = useCallback(
    (preset: 'front' | 'cap' | 'base' | 'lift') => {
      const orbit = orbitRef.current;
      if (preset === 'lift') {
        handleToggleCapLift();
        return;
      }
      if (preset === 'front') {
        orbit.targetRotY = 0;
        orbit.targetRotX = 0.02;
        orbit.presetCamDist = null;
        orbit.presetLookY = 5.05;
        orbit.manualCapLift = 0;
        setIsCapLifted(false);
        orbit.sloshVelX += 0.22;
      } else if (preset === 'cap') {
        orbit.targetRotY += 0.55;
        orbit.targetRotX = 0.26;
        orbit.presetCamDist = 21.8;
        orbit.presetLookY = 7.45;
        orbit.sloshVelX += 0.28;
      } else {
        orbit.targetRotY -= 0.45;
        orbit.targetRotX = -0.22;
        orbit.presetCamDist = 22.6;
        orbit.presetLookY = 2.85;
        orbit.manualCapLift = 0;
        setIsCapLifted(false);
        orbit.sloshVelX -= 0.26;
      }
    },
    [handleToggleCapLift]
  );

  const handleReset3DView = useCallback(() => {
    setIsCapLifted(false);
    setResetSignal((n) => n + 1);
  }, []);

  const handleInspect3D = useCallback((perfume: PerfumeProduct) => {
    setActivePerfume(perfume);
    setInspectedPerfume(perfume);
  }, []);

  const handleToggleWishlist = useCallback((perfume: PerfumeProduct) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(perfume.id);
      if (exists) {
        toast(`Removed ${perfume.name} from saved editions.`);
        return prev.filter((id) => id !== perfume.id);
      }
      toast.success(`Saved ${perfume.name} to your shortlist.`);
      return [...prev, perfume.id];
    });
  }, []);

  const handleAddToBag = useCallback(
    (perfume: PerfumeProduct, size: SizeOption) => {
      const key = `${perfume.id}-${size.ml}`;
      setBagItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: perfume.id,
            name: perfume.name,
            subtitle: perfume.subtitle,
            sizeLabel: size.label,
            price: size.price,
            quantity: 1,
            image: perfume.image,
            imageAlt: perfume.imageAlt,
          },
        ];
      });
      toast.success(`Added ${perfume.name} (${size.label}) to your bag.`, {
        action: {
          label: 'View Bag',
          onClick: () => openBag(),
        },
      });
    },
    [openBag]
  );

  const handleBuyNow = useCallback(
    (perfume: PerfumeProduct, size: SizeOption) => {
      const key = `${perfume.id}-${size.ml}`;
      setBagItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: perfume.id,
            name: perfume.name,
            subtitle: perfume.subtitle,
            sizeLabel: size.label,
            price: size.price,
            quantity: 1,
            image: perfume.image,
            imageAlt: perfume.imageAlt,
          },
        ];
      });
      openBag();
    },
    [openBag]
  );

  const handleAddCoffret = useCallback(() => {
    const key = DISCOVERY_COFFRET.id;
    setBagItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          productId: DISCOVERY_COFFRET.id,
          name: DISCOVERY_COFFRET.name,
          subtitle: DISCOVERY_COFFRET.subtitle,
          sizeLabel: '6 x 10 mL',
          price: DISCOVERY_COFFRET.price,
          quantity: 1,
          image: DISCOVERY_COFFRET.image,
          imageAlt: DISCOVERY_COFFRET.imageAlt,
        },
      ];
    });
    toast.success('Added La Collection Coffret to your bag.', {
      action: {
        label: 'View Bag',
        onClick: () => openBag(),
      },
    });
  }, [openBag]);

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearBag = useCallback(() => {
    setBagItems([]);
  }, []);

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-[100dvh] relative bg-[#FAF4EE] text-[#241A14]">
      {/* Genuine Real-Asset Preloading Velvet Curtain (Fonts + All 29 Decoded Images + WebGL Ready) */}
      <CoutureLoader webglReady={webglReady} onRevealStart={handleRevealStart} />

      {/* Exact Lumina Paper Film Grain Overlay */}
      <div className="lumina-grain" aria-hidden="true" />

      {/* Single Persistent WebGL 3D Bottle + Orbiting Editorial Photo Gallery */}
      <Suspense fallback={null}>
        <GlobalBottleCanvas
          activePerfume={activePerfume}
          revealed={revealed}
          choreographyRef={choreographyRef}
          orbitRef={orbitRef}
          interactiveMode={inspectedPerfume ? 'modal' : 'stage'}
          resetSignal={resetSignal}
          onReady={handleWebglReady}
        />
      </Suspense>

      {/* Fixed Frosted Lumina Top Navbar */}
      <LuminaNavbar
        bagCount={totalBagCount}
        onOpenBag={openBag}
        onNavigateBeat={handleNavigateBeat}
        onNavigateSection={handleNavigateSection}
      />

      {/* Continuous Sticky Curtain Stack: Hero -> Collections -> Ingredients -> Discovery Coffret -> Footer */}
      <div className="relative">
        <main className="contents">
          {/* 100vh Sunlit Stone 3D Hero */}
          <LuminaScrollStage
            ref={stageRef}
            perfumes={PERFUMES}
            activePerfume={activePerfume}
            onSelectPerfume={setActivePerfume}
            onExploreCollection={() => handleNavigateSection('collection')}
            onBuyNow={handleBuyNow}
            orbitRef={orbitRef}
          />

          {/* Non-sticky scroll sentinel for Collections curtain */}
          <div id="anchor-collection" className="h-0 w-full pointer-events-none" aria-hidden="true" />
          <ExclusiveArchiveSection
            perfumes={PERFUMES}
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNow}
            onInspect3D={handleInspect3D}
          />

          {/* Ingredients & Discovery Coffret Sticky Curtains (with non-sticky sentinels) */}
          <HouseNotesSection
            perfumes={PERFUMES}
            onInspect3D={handleInspect3D}
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNow}
            onAddCoffret={handleAddCoffret}
          />
        </main>

        {/* Non-sticky scroll sentinel & Final Warm Espresso Footer Curtain */}
        <div id="anchor-footer" className="h-0 w-full pointer-events-none" aria-hidden="true" />
        <LuminaFooter
          onNavigateSection={handleNavigateSection}
          onOpenBag={openBag}
        />
      </div>

      {/* 360-Degree Interactive 3D Bottle Inspector */}
      {inspectedPerfume && (
        <Suspense fallback={null}>
          <InspectorModal
            perfume={inspectedPerfume}
            allPerfumes={PERFUMES}
            isSaved={wishlistIds.includes(inspectedPerfume.id)}
            isCapLifted={isCapLifted}
            onToggleWishlist={handleToggleWishlist}
            onSwitchPerfume={(p) => {
              setActivePerfume(p);
              setInspectedPerfume(p);
            }}
            onClose={() => setInspectedPerfume(null)}
            onAddToBag={handleAddToBag}
            onResetView={handleReset3DView}
            onCameraPreset={handleCameraPreset}
            orbitRef={orbitRef}
          />
        </Suspense>
      )}

      {/* Vaul Slide-Out INR Shopping Bag & Same-Day Checkout Drawer */}
      {bagMounted && (
        <Suspense fallback={null}>
          <ShoppingBagDrawer
            open={bagOpen}
            onOpenChange={setBagOpen}
            items={bagItems}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearBag={handleClearBag}
            onExploreCollections={handleExploreCollectionsFromBag}
          />
        </Suspense>
      )}

      <Toaster
        theme="light"
        position="bottom-left"
        toastOptions={{
          style: {
            borderRadius: '0px',
            border: '1px solid rgba(140, 114, 84, 0.28)',
            background: '#FAF4EE',
            color: '#241A14',
            fontFamily: 'var(--font-sans)',
          },
          actionButtonStyle: {
            minHeight: '44px',
            padding: '0 14px',
            fontSize: '11px',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            backgroundColor: '#241A14',
            color: '#FAF6F0',
            borderRadius: '0px',
          },
        }}
      />
    </div>
  );
}

export default App;
