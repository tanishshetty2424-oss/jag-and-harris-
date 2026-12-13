import { useEffect, useRef, useState } from 'react';
import { X, Plus, ArrowCounterClockwise, Heart } from '@phosphor-icons/react';
import {
  formatInr,
  SAME_DAY_DELIVERY_NOTE,
  type PerfumeProduct,
  type SizeOption,
} from '../data/perfumes';
import type { BottleOrbitRef } from '../three/GlobalBottleCanvas';

interface InspectorModalProps {
  perfume: PerfumeProduct | null;
  allPerfumes: PerfumeProduct[];
  isSaved: boolean;
  isCapLifted: boolean;
  onToggleWishlist: (perfume: PerfumeProduct) => void;
  onSwitchPerfume: (perfume: PerfumeProduct) => void;
  onClose: () => void;
  onAddToBag: (perfume: PerfumeProduct, size: SizeOption) => void;
  onResetView: () => void;
  onCameraPreset: (preset: 'front' | 'cap' | 'base' | 'lift') => void;
  orbitRef: React.MutableRefObject<BottleOrbitRef>;
}

/**
 * Accessible 3D Product Quick-Inspector Dialog (role="dialog" aria-modal="true").
 * Layers cleanly around the single persistent <GlobalBottleCanvas>:
 *   - Studio Backdrop sits at z-[65] (below the z-[75] WebGL 3D bottle)
 *   - Live v41 3D bottle renders razor-sharp at z-[75] in the left stage
 *   - Controls, edition switcher, camera angle presets, and product details sit at z-[80]
 */
export function InspectorModal({
  perfume,
  allPerfumes,
  isSaved,
  isCapLifted,
  onToggleWishlist,
  onSwitchPerfume,
  onClose,
  onAddToBag,
  onResetView,
  onCameraPreset,
  orbitRef,
}: InspectorModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [selectedMl, setSelectedMl] = useState<number>(50);

  useEffect(() => {
    if (!perfume) return;

    setSelectedMl(perfume.sizes[0].ml);
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [perfume, onClose]);

  if (!perfume) return null;

  const activeSize = perfume.sizes.find((s) => s.ml === selectedMl) ?? perfume.sizes[0];

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    orbitRef.current.isDragging = true;
    orbitRef.current.prevX = e.clientX;
    orbitRef.current.prevY = e.clientY;
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="inspector-title">
      {/* Studio Backdrop strictly BELOW z-[75] WebGL 3D bottle */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-[65]"
        style={{
          backgroundColor: 'var(--bg-stage)',
          opacity: 0.98,
        }}
      />

      {/* Interactive Modal Shell ABOVE z-[75] WebGL 3D bottle */}
      <div className="fixed inset-0 z-[80] pointer-events-none flex flex-col lg:flex-row">
        {/* Left Transparent 3D Stage Window */}
        <div className="relative flex-1 min-h-[44vh] lg:min-h-full pointer-events-auto flex flex-col justify-between">
          <div
            onPointerDown={handleStagePointerDown}
            role="application"
            aria-label={`Interactive 360 degree 3D view of ${perfume.name}`}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
          />

          {/* Top Switcher Bar */}
          <div className="relative z-[85] p-5 sm:p-8 flex items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Switch 3D bottle edition"
              className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              {allPerfumes.map((p) => {
                const isSelected = p.id === perfume.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSwitchPerfume(p)}
                    className="tab-underline min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[12px] font-medium tracking-[0.06em]"
                    style={{
                      color: isSelected ? 'var(--ink-primary)' : 'var(--ink-muted)',
                    }}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onResetView}
              aria-label="Reset 3D bottle orientation"
              className="btn-tactile w-11 h-11 flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-control)',
                color: 'var(--ink-primary)',
              }}
            >
              <ArrowCounterClockwise size={18} weight="light" aria-hidden="true" />
            </button>
          </div>

          {/* Bottom Camera Angle & Magnetic Cap-Lift Preset Bar */}
          <div className="relative z-[85] p-5 sm:p-8 hidden lg:flex items-center gap-2">
            <div
              className="inline-flex items-center border px-1.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              {(
                [
                  { id: 'front', label: 'Front' },
                  { id: 'cap', label: 'Close-Up' },
                  { id: 'lift', label: isCapLifted ? 'Seal Cap' : 'Uncap' },
                ] as const
              ).map((preset) => {
                const isActiveLift = preset.id === 'lift' && isCapLifted;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={preset.id === 'lift' ? isCapLifted : undefined}
                    onClick={() => onCameraPreset(preset.id)}
                    className="btn-tactile h-11 px-4 text-[12px] font-medium tracking-[0.04em]"
                    style={{
                      color: isActiveLift ? 'var(--gold-text)' : 'var(--ink-secondary)',
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Solid Product Details Panel */}
        <div
          className="pointer-events-auto w-full lg:w-[460px] xl:w-[500px] max-h-[56vh] lg:max-h-full overflow-y-auto border-t lg:border-t-0 lg:border-l p-6 sm:p-8 lg:p-10 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium" style={{ color: 'var(--gold-text)' }}>
                  {perfume.family}
                </p>
                <h2
                  id="inspector-title"
                  className="mt-1 font-display text-[32px] leading-[1.08] font-normal"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {perfume.name}
                </h2>
                <p className="mt-1 text-[15px]" style={{ color: 'var(--ink-muted)' }}>
                  {perfume.subtitle} ({perfume.concentration})
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(perfume)}
                  aria-label={isSaved ? 'Remove from saved' : 'Save edition'}
                  aria-pressed={isSaved}
                  className="btn-tactile w-11 h-11 flex items-center justify-center border"
                  style={{
                    borderColor: isSaved ? 'var(--gold-accent)' : 'var(--border-hairline)',
                    borderRadius: 'var(--radius-control)',
                    color: isSaved ? 'var(--gold-accent)' : 'var(--ink-primary)',
                  }}
                >
                  <Heart size={18} weight={isSaved ? 'fill' : 'light'} aria-hidden="true" />
                </button>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close 3D product inspector"
                  className="btn-tactile w-11 h-11 flex items-center justify-center border"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-control)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <X size={20} weight="light" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="mt-5 text-[15px] leading-[1.65]" style={{ color: 'var(--ink-secondary)' }}>
              {perfume.description}
            </p>

            {/* Olfactory Breakdown */}
            <div
              className="mt-6 pt-5 border-t space-y-3 text-[14px]"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex justify-between gap-4">
                <span style={{ color: 'var(--ink-muted)' }}>Top</span>
                <span className="text-right" style={{ color: 'var(--ink-primary)' }}>
                  {perfume.notes.top.join(', ')}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span style={{ color: 'var(--ink-muted)' }}>Heart</span>
                <span className="text-right" style={{ color: 'var(--ink-primary)' }}>
                  {perfume.notes.heart.join(', ')}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span style={{ color: 'var(--ink-muted)' }}>Base</span>
                <span className="text-right" style={{ color: 'var(--ink-primary)' }}>
                  {perfume.notes.base.join(', ')}
                </span>
              </div>
            </div>

            {/* Volume Selector */}
            <div className="mt-7">
              <p className="text-[13px] font-medium" style={{ color: 'var(--ink-primary)' }}>
                Select Volume
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {perfume.sizes.map((size) => {
                  const active = size.ml === activeSize.ml;
                  return (
                    <button
                      key={size.ml}
                      type="button"
                      onClick={() => setSelectedMl(size.ml)}
                      aria-pressed={active}
                      className="btn-tactile h-12 px-3 border flex flex-col items-center justify-center tabular-nums"
                      style={{
                        borderRadius: 'var(--radius-control)',
                        borderColor: active ? 'var(--ink-primary)' : 'var(--border-hairline)',
                        backgroundColor: active ? 'var(--ink-primary)' : 'var(--bg-page)',
                        color: active ? 'var(--bg-page)' : 'var(--ink-primary)',
                      }}
                    >
                      <span className="text-[13px] font-medium">{size.label}</span>
                      <span className="text-[12px] opacity-85">{formatInr(size.price)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Add to Bag Footer */}
          <div
            className="mt-8 pt-5 border-t space-y-3"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-[13px] block" style={{ color: 'var(--ink-muted)' }}>
                  {activeSize.label} Flacon
                </span>
                <span
                  className="font-display text-[28px] font-medium tabular-nums"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {formatInr(activeSize.price)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToBag(perfume, activeSize);
                  onClose();
                }}
                className="btn-tactile btn-primary h-12 px-7 inline-flex items-center gap-2 text-[14px] font-semibold tracking-[0.10em] uppercase"
              >
                <Plus size={15} weight="bold" aria-hidden="true" />
                <span>Add to Bag</span>
              </button>
            </div>
            <p className="italic text-[15px]" style={{ color: 'var(--gold-text)' }}>
              {SAME_DAY_DELIVERY_NOTE}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
