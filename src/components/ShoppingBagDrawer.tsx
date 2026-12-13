import { useState } from 'react';
import { Drawer } from 'vaul';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import {
  X,
  Plus,
  Minus,
  Trash,
  ShoppingBag,
  Check,
  LockSimple,
  ArrowLeft,
} from '@phosphor-icons/react';
import { toast } from 'sonner';
import {
  COMPLIMENTARY_SAMPLES,
  FREE_DELIVERY_THRESHOLD,
  SAME_DAY_DELIVERY_NOTE,
  STANDARD_DELIVERY_FEE,
  formatInr,
} from '../data/perfumes';

export interface BagItem {
  key: string;
  productId: string;
  name: string;
  subtitle: string;
  sizeLabel: string;
  price: number;
  quantity: number;
  image: string;
  imageAlt: string;
}

interface ShoppingBagDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: BagItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onExploreCollections?: () => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export function ShoppingBagDrawer({
  open,
  onOpenChange,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onExploreCollections,
}: ShoppingBagDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [engraving, setEngraving] = useState('');
  const [sampleChoice, setSampleChoice] = useState(COMPLIMENTARY_SAMPLES[0]);

  // Checkout form state (with validation states)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState('');

  const [listRef] = useAutoAnimate<HTMLUListElement>({ duration: 200 });

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const total = subtotal + shippingCost;

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen && step === 'confirmed') {
      window.setTimeout(() => setStep('bag'), 260);
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!fullName.trim()) errors.fullName = 'Recipient name is required.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address for order receipt.';
    }
    if (!address.trim()) errors.address = 'Street address is required.';
    if (!city.trim()) errors.city = 'City and PIN code are required.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setSubmitting(true);

    window.setTimeout(() => {
      const code = `JH-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderRef(code);
      setSubmitting(false);
      setStep('confirmed');
      onClearBag();
      toast.success(`Order ${code} confirmed for same-day dispatch.`);
    }, 650);
  };

  return (
    <Drawer.Root open={open} onOpenChange={handleOpenChange} direction="right">
      <Drawer.Portal>
        <Drawer.Overlay
          className="fixed inset-0 z-[78]"
          style={{ backgroundColor: 'rgba(12, 12, 14, 0.56)', backdropFilter: 'blur(6px)' }}
        />
        <Drawer.Content
          aria-describedby={undefined}
          className="fixed top-0 right-0 bottom-0 z-[85] w-full max-w-[460px] flex flex-col border-l outline-none"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
            boxShadow: 'var(--shadow-drawer)',
          }}
        >
          {/* Drawer Header */}
          <div
            className="px-6 py-5 border-b flex items-center justify-between gap-4"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center gap-3">
              {step === 'checkout' && (
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  aria-label="Back to shopping bag"
                  className="btn-tactile w-11 h-11 flex items-center justify-center border"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-control)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <ArrowLeft size={16} weight="light" aria-hidden="true" />
                </button>
              )}
              <Drawer.Title
                className="font-display text-[26px] font-medium leading-none"
                style={{ color: 'var(--ink-primary)' }}
              >
                {step === 'bag'
                  ? 'Shopping Bag'
                  : step === 'checkout'
                  ? 'Same-Day Checkout'
                  : 'Order Confirmed'}
              </Drawer.Title>
            </div>

            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              aria-label="Close shopping bag"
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

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {step === 'bag' && items.length === 0 && (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center py-12">
                <ShoppingBag
                  size={36}
                  weight="light"
                  aria-hidden="true"
                  style={{ color: 'var(--ink-muted)' }}
                />
                <p
                  className="mt-4 font-display text-[24px]"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  Your bag is empty
                </p>
                <p
                  className="mt-2 text-[16px] max-w-[30ch]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  Select a fragrance from our collection or begin with the six-vial Discovery
                  Coffret.
                </p>
                <p className="mt-3 italic text-[16px]" style={{ color: 'var(--gold-text)' }}>
                  {SAME_DAY_DELIVERY_NOTE}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleOpenChange(false);
                    onExploreCollections?.();
                  }}
                  className="mt-6 btn-tactile btn-secondary h-11 px-6 font-sans text-[11px] font-medium tracking-[0.22em] uppercase"
                >
                  Explore Collections
                </button>
              </div>
            )}

            {step === 'bag' && items.length > 0 && (
              <div className="space-y-6">
                {/* Same-Day Delivery + Complimentary Shipping Notice */}
                <div
                  className="px-4 py-3 border space-y-1"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--gold-hairline)',
                    borderRadius: 'var(--radius-control)',
                  }}
                >
                  <p className="italic text-[17px] font-medium" style={{ color: 'var(--gold-text)' }}>
                    {SAME_DAY_DELIVERY_NOTE}
                  </p>
                  <p className="text-[14px]" style={{ color: 'var(--ink-secondary)' }}>
                    {subtotal >= FREE_DELIVERY_THRESHOLD
                      ? 'Complimentary same-day courier delivery unlocked.'
                      : `Add ${formatInr(FREE_DELIVERY_THRESHOLD - subtotal)} more for complimentary same-day courier delivery.`}
                  </p>
                </div>

                {/* Animated Bag Items */}
                <ul ref={listRef} className="space-y-5">
                  {items.map((item) => (
                    <li
                      key={item.key}
                      className="pb-5 border-b flex gap-4"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <div className="img-frame w-20 h-24 shrink-0">
                        <img
                          src={item.image}
                          alt={item.imageAlt}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3
                              className="font-display text-[20px] font-medium leading-tight truncate"
                              style={{ color: 'var(--ink-primary)' }}
                            >
                              {item.name}
                            </h3>
                            <p className="text-[15px] mt-0.5 italic" style={{ color: 'var(--ink-muted)' }}>
                              {item.subtitle}, {item.sizeLabel}
                            </p>
                          </div>
                          <span
                            className="tabular-nums text-[17px] font-medium shrink-0"
                            style={{ color: 'var(--ink-primary)' }}
                          >
                            {formatInr(item.price * item.quantity)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div
                            className="inline-flex items-center border"
                            style={{
                              borderColor: 'var(--border-hairline)',
                              borderRadius: 'var(--radius-control)',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="btn-tactile w-11 h-11 flex items-center justify-center"
                              style={{ color: 'var(--ink-primary)' }}
                            >
                              <Minus size={14} weight="light" aria-hidden="true" />
                            </button>
                            <span
                              className="w-8 text-center text-[15px] font-medium tabular-nums"
                              style={{ color: 'var(--ink-primary)' }}
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="btn-tactile w-11 h-11 flex items-center justify-center"
                              style={{ color: 'var(--ink-primary)' }}
                            >
                              <Plus size={14} weight="light" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.name} from bag`}
                            className="btn-tactile w-11 h-11 flex items-center justify-center"
                            style={{ color: 'var(--ink-muted)' }}
                          >
                            <Trash size={17} weight="light" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Complimentary Cap Engraving with Live Gold Crown Preview */}
                <div className="space-y-2.5">
                  <label
                    htmlFor="cap-engraving"
                    className="block text-[15px] font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    Complimentary Cap Monogram (optional)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="cap-engraving"
                      type="text"
                      maxLength={3}
                      value={engraving}
                      onChange={(e) => setEngraving(e.target.value.toUpperCase())}
                      placeholder="Up to 3 initials"
                      className="flex-1 min-h-[44px] h-11 px-3.5 text-[15px] tracking-[0.14em] border"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        color: 'var(--ink-primary)',
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-control)',
                      }}
                    />
                    <div
                      aria-label={engraving ? `Engraving preview ${engraving}` : 'Empty cap crown preview'}
                      className="w-11 h-11 rounded-full border flex items-center justify-center font-display text-[13px] tracking-[0.1em] shrink-0"
                      style={{
                        borderColor: 'var(--gold-hairline)',
                        color: 'var(--gold-text)',
                        backgroundColor: 'var(--bg-page)',
                      }}
                    >
                      {engraving || 'JH'}
                    </div>
                  </div>
                  <p className="text-[14px]" style={{ color: 'var(--ink-muted)' }}>
                    Laser-etched discreetly across the polished gold crown disc.
                  </p>
                </div>

                {/* Complimentary Vial Selector */}
                <div className="space-y-2">
                  <label
                    htmlFor="complimentary-sample"
                    className="block text-[15px] font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    Complimentary 2 mL Atelier Vial
                  </label>
                  <select
                    id="complimentary-sample"
                    value={sampleChoice}
                    onChange={(e) => setSampleChoice(e.target.value)}
                    className="w-full min-h-[44px] h-11 px-3.5 text-[15px] border"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      color: 'var(--ink-primary)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-control)',
                    }}
                  >
                    {COMPLIMENTARY_SAMPLES.map((sample) => (
                      <option key={sample} value={sample}>
                        {sample}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Same-Day Express Checkout Form */}
            {step === 'checkout' && (
              <form id="demo-checkout-form" onSubmit={handlePlaceOrder} noValidate className="space-y-5">
                <div
                  className="px-4 py-3 border space-y-1"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--gold-hairline)',
                    borderRadius: 'var(--radius-control)',
                  }}
                >
                  <p className="italic text-[16px] font-medium" style={{ color: 'var(--gold-text)' }}>
                    {SAME_DAY_DELIVERY_NOTE}
                  </p>
                  <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>
                    Boutique order preview. No live card charge is processed.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="checkout-name"
                    className="block text-[15px] font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    Full name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    aria-invalid={Boolean(formErrors.fullName)}
                    className="w-full min-h-[44px] h-11 px-3.5 text-[15px] border"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      color: 'var(--ink-primary)',
                      borderColor: formErrors.fullName ? 'var(--accent)' : 'var(--border-hairline)',
                      borderRadius: 'var(--radius-control)',
                    }}
                  />
                  {formErrors.fullName && (
                    <p role="alert" className="text-[13px]" style={{ color: 'var(--accent)' }}>
                      {formErrors.fullName}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="checkout-email"
                    className="block text-[15px] font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    Email address
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(formErrors.email)}
                    className="w-full min-h-[44px] h-11 px-3.5 text-[15px] border"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      color: 'var(--ink-primary)',
                      borderColor: formErrors.email ? 'var(--accent)' : 'var(--border-hairline)',
                      borderRadius: 'var(--radius-control)',
                    }}
                  />
                  {formErrors.email && (
                    <p role="alert" className="text-[13px]" style={{ color: 'var(--accent)' }}>
                      {formErrors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="checkout-address"
                    className="block text-[15px] font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    Delivery address
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    aria-invalid={Boolean(formErrors.address)}
                    className="w-full min-h-[44px] h-11 px-3.5 text-[15px] border"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      color: 'var(--ink-primary)',
                      borderColor: formErrors.address ? 'var(--accent)' : 'var(--border-hairline)',
                      borderRadius: 'var(--radius-control)',
                    }}
                  />
                  {formErrors.address && (
                    <p role="alert" className="text-[13px]" style={{ color: 'var(--accent)' }}>
                      {formErrors.address}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="checkout-city"
                    className="block text-[15px] font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    City and PIN code
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    aria-invalid={Boolean(formErrors.city)}
                    className="w-full min-h-[44px] h-11 px-3.5 text-[15px] border"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      color: 'var(--ink-primary)',
                      borderColor: formErrors.city ? 'var(--accent)' : 'var(--border-hairline)',
                      borderRadius: 'var(--radius-control)',
                    }}
                  />
                  {formErrors.city && (
                    <p role="alert" className="text-[13px]" style={{ color: 'var(--accent)' }}>
                      {formErrors.city}
                    </p>
                  )}
                </div>

                <div
                  className="pt-4 border-t text-[15px] space-y-2"
                  style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
                >
                  <div className="flex justify-between">
                    <span>Complimentary vial</span>
                    <span>{sampleChoice}</span>
                  </div>
                  {engraving && (
                    <div className="flex justify-between">
                      <span>Cap engraving</span>
                      <span className="font-medium tracking-[0.12em]">{engraving}</span>
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* Confirmation State */}
            {step === 'confirmed' && (
              <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center py-10">
                <div
                  className="w-12 h-12 flex items-center justify-center border"
                  style={{
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                    borderRadius: 'var(--radius-control)',
                  }}
                >
                  <Check size={22} weight="bold" aria-hidden="true" />
                </div>
                <h3
                  className="mt-5 font-display text-[30px] font-medium"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  Thank you, {fullName || 'Collector'}
                </h3>
                <p className="mt-2 text-[15px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                  Order Reference {orderRef}
                </p>
                <p
                  className="mt-4 text-[16px] leading-[1.6] max-w-[34ch]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  Your parcel with {sampleChoice}
                  {engraving ? ` and cap monogram "${engraving}"` : ''} is queued for same-day
                  courier dispatch.
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenChange(false)}
                  className="mt-8 btn-tactile btn-primary h-12 px-7 font-sans text-[11px] font-medium tracking-[0.22em] uppercase"
                >
                  Continue Browsing
                </button>
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          {step !== 'confirmed' && items.length > 0 && (
            <div
              className="px-6 py-5 border-t space-y-4"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-page)',
              }}
            >
              <div className="space-y-1.5 text-[15px]">
                <div className="flex justify-between" style={{ color: 'var(--ink-secondary)' }}>
                  <span>Same-Day Delivery</span>
                  <span className="tabular-nums">
                    {shippingCost === 0 ? 'Complimentary' : formatInr(shippingCost)}
                  </span>
                </div>
                <div
                  className="flex justify-between items-baseline text-[16px] font-normal pt-1"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  <span>Total</span>
                  <span className="font-serif italic text-[26px] font-light tabular-nums">
                    {formatInr(total)}
                  </span>
                </div>
              </div>

              {step === 'bag' ? (
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="btn-tactile btn-primary w-full h-12 font-sans text-[11px] font-medium tracking-[0.22em] uppercase"
                >
                  Proceed to Checkout
                </button>
              ) : (
                <button
                  type="submit"
                  form="demo-checkout-form"
                  disabled={submitting}
                  className="btn-tactile btn-primary w-full h-12 inline-flex items-center justify-center gap-2 font-sans text-[11px] font-medium tracking-[0.22em] uppercase"
                >
                  <LockSimple size={15} weight="light" aria-hidden="true" />
                  <span>{submitting ? 'Confirming...' : `Place Order (${formatInr(total)})`}</span>
                </button>
              )}
            </div>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
